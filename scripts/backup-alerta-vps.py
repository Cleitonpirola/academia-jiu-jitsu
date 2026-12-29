"""Verifica a cópia diária e envia alerta operacional pelo Resend."""

import argparse
import json
import os
import re
import sys
import time
from datetime import datetime, timedelta
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener
from zoneinfo import ZoneInfo


DIRETORIO = Path("/var/lib/tatame-backup")


class SemRedirecionamento(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


abrir_https = build_opener(SemRedirecionamento()).open


def verificar_copia(diretorio, agora):
    data = agora.date()
    if (agora.hour, agora.minute) < (4, 30):
        data -= timedelta(days=1)
    arquivo = diretorio / f"tatame-{data.isoformat()}.dump"
    try:
        # O script de backup só publica este nome depois de validar o dump.
        with arquivo.open("rb") as copia:
            valido = copia.read(5) == b"PGDMP"
    except OSError:
        valido = False
    if not valido:
        print(f"Cópia diária do Tatame ausente ou ilegível para {data.isoformat()}.", file=sys.stderr)
        return 1
    print(f"Cópia diária do Tatame encontrada para {data.isoformat()}.")
    return 0


def notificar(projeto, data, ambiente):
    chave = ambiente.get("TATAME_BACKUP_RESEND_KEY", "")
    remetente = ambiente.get("TATAME_BACKUP_EMAIL_FROM", "")
    destino = ambiente.get("TATAME_BACKUP_EMAIL_TO", "")
    if not all((chave, remetente, destino)) or not re.fullmatch(r"re_[A-Za-z0-9_-]+", chave):
        print("Configuração de e-mail do backup inválida ou incompleta.", file=sys.stderr)
        return 1

    payload = {
        "from": remetente,
        "to": [destino],
        "subject": "Tatame | Atenção ao backup diário",
        "text": (
            f"O backup do Tatame ou sua cópia externa falhou, ou a verificação não confirmou a cópia esperada.\n"
            f"Data do aviso em São Paulo: {data.isoformat()}.\n"
            "Consulte os registros do backup e da verificação no servidor."
        ),
    }
    pedido = Request(
        "https://api.resend.com/emails",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {chave}",
            "Content-Type": "application/json",
            "User-Agent": "Tatame-Backup/1.0",
            "Idempotency-Key": f"tatame-backup/{projeto}/{data.isoformat()}",
        },
        method="POST",
    )
    for tentativa in range(3):
        try:
            with abrir_https(pedido, timeout=8) as resposta:
                if 200 <= resposta.status < 300:
                    print("Alerta de backup aceito pelo provedor de e-mail.")
                    return 0
                motivo = f"HTTP {resposta.status}"
                break
        except HTTPError as erro:
            motivo = f"HTTP {erro.code}"
            if erro.code != 429 and erro.code < 500:
                break
        except (URLError, TimeoutError, OSError):
            motivo = "conexão indisponível ou tempo esgotado"
        if tentativa < 2:
            time.sleep(2 ** tentativa)
    print(f"Falha ao enviar alerta de backup: {motivo}.", file=sys.stderr)
    return 1


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("acao", choices=("verificar", "notificar"))
    parser.add_argument("projeto")
    argumentos = parser.parse_args()
    if not re.fullmatch(r"[a-z0-9][a-z0-9_-]{0,199}", argumentos.projeto):
        parser.error("Nome de projeto Docker Compose inválido.")
    agora = datetime.now(ZoneInfo("America/Sao_Paulo"))
    if argumentos.acao == "verificar":
        return verificar_copia(DIRETORIO, agora)
    return notificar(argumentos.projeto, agora.date(), os.environ)


if __name__ == "__main__":
    sys.exit(main())
