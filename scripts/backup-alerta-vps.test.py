import json
import runpy
import unittest
from datetime import date, datetime
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import MagicMock, patch
from urllib.error import HTTPError, URLError


rotinas = runpy.run_path(str(Path(__file__).with_name("backup-alerta-vps.py")))
verificar = rotinas["verificar_copia"]
notificar = rotinas["notificar"]
CONFIG = {
    "TATAME_BACKUP_RESEND_KEY": "re_chave_ficticia",
    "TATAME_BACKUP_EMAIL_FROM": "Tatame <backup@teste.invalid>",
    "TATAME_BACKUP_EMAIL_TO": "gestao@teste.invalid",
}


class BackupAlertaTeste(unittest.TestCase):
    def test_distingue_copia_esperada_de_ausencia_e_arquivo_invalido(self):
        with TemporaryDirectory() as pasta:
            diretorio = Path(pasta)
            (diretorio / "tatame-2026-12-12.dump").write_bytes(b"PGDMP-exemplo")
            self.assertEqual(verificar(diretorio, datetime(2026, 12, 13, 4, 29)), 0)
            self.assertEqual(verificar(diretorio, datetime(2026, 12, 13, 4, 30)), 1)
            copia = diretorio / "tatame-2026-12-13.dump"
            copia.write_bytes(b"invalido")
            self.assertEqual(verificar(diretorio, datetime(2026, 12, 13, 4, 30)), 1)
            copia.write_bytes(b"PGDMP-exemplo")
            self.assertEqual(verificar(diretorio, datetime(2026, 12, 13, 4, 30)), 0)

    def test_envio_repete_falha_transitoria_com_a_mesma_chave(self):
        resposta = MagicMock()
        resposta.__enter__.return_value.status = 200
        rede = MagicMock(side_effect=[URLError("falha fictícia"), resposta, resposta])
        with patch.dict(notificar.__globals__, {"abrir_https": rede}), patch("time.sleep"):
            self.assertEqual(notificar("tatame", date(2026, 12, 13), CONFIG), 0)
            self.assertEqual(notificar("tatame", date(2026, 12, 13), CONFIG), 0)
        pedidos = [chamada.args[0] for chamada in rede.call_args_list]
        self.assertEqual(len(pedidos), 3)
        for pedido in pedidos:
            self.assertEqual(pedido.get_header("User-agent"), "Tatame-Backup/1.0")
            self.assertEqual(pedido.get_header("Idempotency-key"), "tatame-backup/tatame/2026-12-13")
            self.assertEqual(json.loads(pedido.data)["to"], ["gestao@teste.invalid"])
            self.assertEqual(pedido.data, pedidos[0].data)

    def test_chave_recusada_nao_e_reenviada_nem_exposta(self):
        erro = HTTPError("https://api.resend.com/emails", 401, "re_chave_ficticia", {}, None)
        rede = MagicMock(side_effect=erro)
        with patch.dict(notificar.__globals__, {"abrir_https": rede}), patch("sys.stderr") as log:
            self.assertEqual(notificar("tatame", date(2026, 12, 13), {}), 1)
            rede.assert_not_called()
            self.assertEqual(notificar("tatame", date(2026, 12, 13), CONFIG), 1)
        rede.assert_called_once()
        self.assertNotIn(CONFIG["TATAME_BACKUP_RESEND_KEY"], str(log.mock_calls))


if __name__ == "__main__":
    unittest.main()
