#!/usr/bin/env python3
"""Copia o dump já validado para um remoto rclone crypt e verifica a leitura."""

import argparse
import configparser
import hashlib
import json
import os
import re
import stat
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo


DIRETORIO = Path('/var/lib/tatame-backup')
CONFIG = Path('/etc/tatame-backup/rclone.conf')
REMOTO = 'tatame-drive-crypt:'


def data_esperada(agora, hora, minuto):
    return (agora - timedelta(days=int((agora.hour, agora.minute) < (hora, minuto)))).date()


def conferir_configuracao(config):
    if config.is_symlink() or not config.is_file():
        raise ValueError('Configuração privada do Drive ausente.')
    dados = config.stat()
    if os.name == 'posix' and (stat.S_IMODE(dados.st_mode) != 0o600 or dados.st_uid != os.geteuid()):
        raise ValueError('Configuração do Drive exige proprietário atual e permissão 0600.')
    leitor = configparser.ConfigParser(interpolation=None)
    leitor.read(config, encoding='utf-8')
    crypt = leitor['tatame-drive-crypt']
    drive = leitor['tatame-drive']
    if not (crypt.get('type') == 'crypt'
            and crypt.get('remote') == 'tatame-drive:Backups-Tatame'
            and crypt.get('filename_encryption') == 'standard'
            and crypt.get('directory_name_encryption') == 'true'
            and crypt.get('password') and crypt.get('password2')
            and drive.get('type') == 'drive' and drive.get('scope') == 'drive.file'
            and drive.get('token')):
        raise ValueError('Drive exige autorização restrita e remoto criptografado configurado.')


def resumo(arquivo):
    hash_arquivo = hashlib.sha256()
    with arquivo.open('rb') as entrada:
        if entrada.read(5) != b'PGDMP':
            raise ValueError('Dump local ausente ou inválido; não será enviado.')
        entrada.seek(0)
        for bloco in iter(lambda: entrada.read(1024 * 1024), b''):
            hash_arquivo.update(bloco)
    return hash_arquivo.hexdigest(), arquivo.stat().st_size


def executar_rclone(config, argumentos, saida=subprocess.DEVNULL):
    # Nunca propagar stdout/stderr do provedor ao journal ou aceitar overrides do ambiente.
    ambiente = {k: v for k, v in os.environ.items() if not k.upper().startswith('RCLONE_')}
    comando = ['/usr/bin/rclone', '--config', str(config), '--stats', '0',
               '--log-level', 'ERROR', '--contimeout', '20s', '--timeout', '1m',
               '--retries', '3', '--low-level-retries', '5', *argumentos]
    try:
        subprocess.run(comando, check=True, timeout=1200, stdout=saida,
                       stderr=subprocess.DEVNULL, stdin=subprocess.DEVNULL, env=ambiente)
    except (OSError, subprocess.SubprocessError):
        raise RuntimeError('Falha no Drive: confira autorização, espaço e conectividade.') from None


def verificar_remoto(config, destino, hash_esperado, tamanho):
    # A leitura pelo remoto crypt também comprova que a configuração consegue descriptografar.
    # Arquivo temporário anônimo na VPS; nunca exporta cadastros para o notebook.
    with tempfile.TemporaryFile() as retorno:
        executar_rclone(config, ['cat', destino], retorno)
        if retorno.tell() != tamanho:
            raise ValueError('Tamanho da cópia externa diverge do dump validado.')
        retorno.seek(0)
        hash_recebido = hashlib.sha256()
        for bloco in iter(lambda: retorno.read(1024 * 1024), b''):
            hash_recebido.update(bloco)
        if hash_recebido.hexdigest() != hash_esperado:
            raise ValueError('Conteúdo da cópia externa diverge do dump validado.')


def copiar(projeto, data, diretorio=DIRETORIO, config=CONFIG):
    arquivo = diretorio / f'tatame-{data.isoformat()}.dump'
    hash_arquivo, tamanho = resumo(arquivo)
    # Novo conteúdo gera objeto novo, inclusive se o backup for repetido no mesmo dia.
    destino = f'{REMOTO}{projeto}/{data.isoformat()}/{hash_arquivo}.dump'
    executar_rclone(config, ['copyto', str(arquivo), destino, '--immutable', '--no-traverse'])
    verificar_remoto(config, destino, hash_arquivo, tamanho)
    comprovante = {'projeto': projeto, 'data': data.isoformat(), 'sha256': hash_arquivo,
                   'bytes': tamanho, 'destino': destino}
    pasta = diretorio / 'drive'
    pasta.mkdir(mode=0o700, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=pasta, delete=False) as temp:
        pendente = Path(temp.name)
        json.dump(comprovante, temp)
    try:
        pendente.replace(pasta / f'{projeto}-{data.isoformat()}.json')
    finally:
        pendente.unlink(missing_ok=True)
    print(f'Cópia externa do Tatame enviada e lida integralmente: {data.isoformat()} ({tamanho} bytes).')


def verificar(projeto, data, diretorio=DIRETORIO, config=CONFIG):
    registro = json.loads((diretorio / 'drive' / f'{projeto}-{data.isoformat()}.json').read_text('utf-8'))
    hash_arquivo = registro.get('sha256', '')
    tamanho = registro.get('bytes')
    destino = f'{REMOTO}{projeto}/{data.isoformat()}/{hash_arquivo}.dump'
    if not (registro.get('projeto') == projeto and registro.get('data') == data.isoformat()
            and isinstance(hash_arquivo, str) and re.fullmatch(r'[a-f0-9]{64}', hash_arquivo)
            and type(tamanho) is int and tamanho > 5 and registro.get('destino') == destino):
        raise ValueError('Registro da cópia externa inválido.')
    verificar_remoto(config, destino, hash_arquivo, tamanho)
    print(f'Cópia externa do Tatame disponível e íntegra: {data.isoformat()}.')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('acao', choices=('copiar', 'verificar'))
    parser.add_argument('projeto')
    args = parser.parse_args()
    if not re.fullmatch(r'[a-z0-9][a-z0-9_-]{0,199}', args.projeto):
        parser.error('Nome do projeto inválido.')
    os.umask(0o077)
    try:
        import fcntl
        conferir_configuracao(CONFIG)
        with (DIRETORIO / 'backup.lock').open('a') as trava:
            # Compartilha a trava do dump: não copia durante sua substituição/retenção.
            fcntl.flock(trava, fcntl.LOCK_EX | fcntl.LOCK_NB)
            agora = datetime.now(ZoneInfo('America/Sao_Paulo'))
            if args.acao == 'copiar':
                copiar(args.projeto, data_esperada(agora, 4, 15))
            else:
                verificar(args.projeto, data_esperada(agora, 5, 0))
    except (OSError, ValueError, KeyError, RuntimeError, configparser.Error):
        print('Cópia externa falhou ou não foi confirmada. Confira configuração, arquivo, autorização e espaço no Drive.', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
