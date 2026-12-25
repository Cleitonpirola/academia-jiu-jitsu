CREATE TABLE "ConfiguracaoCobranca" (
  "id" TEXT PRIMARY KEY NOT NULL CHECK ("id" = 'principal'),
  "diasBloqueio" INTEGER NOT NULL DEFAULT 1 CHECK ("diasBloqueio" BETWEEN 1 AND 365),
  "horarios" TEXT NOT NULL DEFAULT '["09:00"]',
  "mensagemBloqueio" TEXT NOT NULL,
  "mensagemVencimento" TEXT NOT NULL,
  "mensagemPendencia" TEXT NOT NULL,
  "atualizadoEm" TEXT NOT NULL,
  "atualizadoPorId" UUID NOT NULL REFERENCES "Usuario"("id") ON DELETE RESTRICT
);
CREATE TABLE "DisparoMensalidade" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "mensalidadeId" UUID NOT NULL REFERENCES "Mensalidade"("id") ON DELETE CASCADE,
  "provedor" TEXT NOT NULL,
  "situacao" TEXT NOT NULL CHECK ("situacao" IN ('reservado','aceito','falhou','indeterminado')),
  "motivo" TEXT,
  "atualizadoEm" TEXT NOT NULL
);
CREATE INDEX "DisparoMensalidade_mensalidade" ON "DisparoMensalidade"("mensalidadeId");
ALTER TABLE "ConfiguracaoCobranca" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DisparoMensalidade" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "ConfiguracaoCobranca", "DisparoMensalidade" FROM PUBLIC, anon, authenticated, service_role;
