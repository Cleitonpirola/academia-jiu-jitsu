CREATE TABLE "ConfiguracaoAniversario" (
 "id" TEXT PRIMARY KEY NOT NULL CHECK ("id"='principal'),
 "dados" TEXT NOT NULL,
 "atualizadoEm" TEXT NOT NULL,
 "atualizadoPorId" UUID NOT NULL
);
CREATE TABLE "DisparoAniversario" (
 "id" TEXT PRIMARY KEY NOT NULL,
 "referenciaAluno" UUID NOT NULL,
 "data" TEXT NOT NULL,
 "modelo" TEXT NOT NULL,
 "destinoHash" TEXT NOT NULL,
 "situacao" TEXT NOT NULL CHECK ("situacao" IN ('reservado','aceito','falhou','indeterminado')),
 "motivo" TEXT,
 "atualizadoEm" TEXT NOT NULL
);
CREATE UNIQUE INDEX "DisparoAniversario_aluno_data" ON "DisparoAniversario"("referenciaAluno","data");
ALTER TABLE "ConfiguracaoAniversario" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DisparoAniversario" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "ConfiguracaoAniversario", "DisparoAniversario" FROM PUBLIC, anon, authenticated, service_role;
