import hashlib
import json
import os
import runpy
import subprocess
import unittest
from datetime import date, datetime
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch


rotinas = runpy.run_path(str(Path(__file__).with_name('backup-drive-vps.py')))
copiar = rotinas['copiar']
verificar = rotinas['verificar']
conferir_configuracao = rotinas['conferir_configuracao']
executar_rclone = rotinas['executar_rclone']
DATA = date(2026, 12, 28)
CONTEUDO = b'PGDMP-copia-ficticia-sem-cadastros'


class BackupDriveTeste(unittest.TestCase):
    def test_prazo_da_copia_e_da_verificacao_compensatoria(self):
        esperado = rotinas['data_esperada']
        self.assertEqual(esperado(datetime(2026, 12, 28, 4, 14), 4, 15), date(2026, 12, 27))
        self.assertEqual(esperado(datetime(2026, 12, 28, 4, 15), 4, 15), DATA)
        self.assertEqual(esperado(datetime(2026, 12, 28, 4, 59), 5, 0), date(2026, 12, 27))
        self.assertEqual(esperado(datetime(2026, 12, 28, 5, 0), 5, 0), DATA)

    def test_exige_crypt_drive_restrito_e_segredos_privados(self):
        with TemporaryDirectory() as pasta:
            config = Path(pasta) / 'rclone.conf'
            texto = ('[tatame-drive]\ntype = drive\nscope = drive.file\ntoken = ficticio\n'
                     '[tatame-drive-crypt]\ntype = crypt\nremote = tatame-drive:Backups-Tatame\n'
                     'filename_encryption = standard\ndirectory_name_encryption = true\n'
                     'password = ficticia\npassword2 = outra-ficticia\n')
            config.write_text(texto, encoding='utf-8')
            config.chmod(0o600)
            conferir_configuracao(config)
            for original, alterado in [('drive.file', 'drive'), ('type = crypt', 'type = local'),
                                      ('Backups-Tatame', 'pasta-aleatoria'), ('password2 = outra-ficticia', '')]:
                config.write_text(texto.replace(original, alterado), encoding='utf-8')
                with self.assertRaises(ValueError):
                    conferir_configuracao(config)
            if os.name == 'posix':
                config.write_text(texto, encoding='utf-8')
                config.chmod(0o644)
                with self.assertRaises(ValueError):
                    conferir_configuracao(config)

    def test_somente_marca_sucesso_apos_reler_conteudo_e_reutiliza_objeto(self):
        with TemporaryDirectory() as pasta:
            diretorio = Path(pasta)
            (diretorio / f'tatame-{DATA}.dump').write_bytes(CONTEUDO)
            objetos = {}
            chamadas = []

            def transporte(config, argumentos, saida=None):
                chamadas.append(argumentos)
                if argumentos[0] == 'copyto':
                    objetos[argumentos[2]] = Path(argumentos[1]).read_bytes()
                else:
                    saida.write(objetos[argumentos[1]])

            with patch.dict(copiar.__globals__, {'executar_rclone': transporte}):
                copiar('tatame', DATA, diretorio)
                copiar('tatame', DATA, diretorio)
                verificar('tatame', DATA, diretorio)
            registro = json.loads((diretorio / 'drive' / f'tatame-{DATA}.json').read_text())
            self.assertEqual(registro['sha256'], hashlib.sha256(CONTEUDO).hexdigest())
            self.assertEqual(len(objetos), 1)
            self.assertIn('--immutable', chamadas[0])
            self.assertEqual([c[0] for c in chamadas], ['copyto', 'cat', 'copyto', 'cat', 'cat'])

    def test_copia_corrompida_ou_falha_de_rede_nao_publica_comprovante(self):
        with TemporaryDirectory() as pasta:
            diretorio = Path(pasta)
            (diretorio / f'tatame-{DATA}.dump').write_bytes(CONTEUDO)
            for recebido in (b'PGDMP-outro-conteudo'.ljust(len(CONTEUDO), b'x'), b'curto'):
                def transporte(config, argumentos, saida=None):
                    if argumentos[0] == 'cat':
                        saida.write(recebido)
                with patch.dict(copiar.__globals__, {'executar_rclone': transporte}):
                    with self.assertRaises(ValueError):
                        copiar('tatame', DATA, diretorio)
                self.assertFalse((diretorio / 'drive').exists())
            with patch.dict(copiar.__globals__, {'executar_rclone': lambda *args: (_ for _ in ()).throw(RuntimeError('rede'))}):
                with self.assertRaises(RuntimeError):
                    copiar('tatame', DATA, diretorio)
            self.assertFalse((diretorio / 'drive').exists())

    def test_recusa_dump_invalido_antes_da_transmissao(self):
        with TemporaryDirectory() as pasta:
            diretorio = Path(pasta)
            (diretorio / f'tatame-{DATA}.dump').write_bytes(b'invalido')
            with patch.dict(copiar.__globals__, {'executar_rclone': None}):
                with self.assertRaises(ValueError):
                    copiar('tatame', DATA, diretorio)

    def test_verificacao_nao_aceita_somente_arquivo_local_ou_registro_adulterado(self):
        with TemporaryDirectory() as pasta:
            diretorio = Path(pasta)
            (diretorio / f'tatame-{DATA}.dump').write_bytes(CONTEUDO)
            with self.assertRaises(OSError):
                verificar('tatame', DATA, diretorio)
            (diretorio / 'drive').mkdir()
            (diretorio / 'drive' / f'tatame-{DATA}.json').write_text(json.dumps({
                'projeto': 'tatame', 'data': str(DATA), 'sha256': 'a' * 64,
                'bytes': 10, 'destino': 'outro-drive:arquivo',
            }))
            with self.assertRaises(ValueError):
                verificar('tatame', DATA, diretorio)

    def test_transporte_nao_expoe_saida_privada_e_ignora_overrides(self):
        with patch('subprocess.run') as executar, patch.dict(os.environ, {'RCLONE_CONFIG': 'outro', 'RCLONE_CONFIG_TATAME_DRIVE_TYPE': 'local'}):
            executar_rclone(Path('/privado/config'), ['cat', 'tatame-drive-crypt:objeto'])
        args, kwargs = executar.call_args
        self.assertEqual(args[0][:3], ['/usr/bin/rclone', '--config', str(Path('/privado/config'))])
        self.assertFalse(any(k.startswith('RCLONE_') for k in kwargs['env']))
        self.assertEqual(kwargs['stderr'], subprocess.DEVNULL)
        with patch('subprocess.run', side_effect=subprocess.CalledProcessError(1, ['segredo'], stderr='token-secreto')):
            with self.assertRaisesRegex(RuntimeError, '^Falha no Drive:') as erro:
                executar_rclone(Path('/privado/config'), ['cat', 'objeto'])
            self.assertNotIn('token-secreto', str(erro.exception))


if __name__ == '__main__':
    unittest.main()
