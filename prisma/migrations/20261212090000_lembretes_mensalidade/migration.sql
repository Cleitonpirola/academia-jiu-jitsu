CREATE TABLE "LembreteMensalidade" (
  "id" UUID NOT NULL PRIMARY KEY REFERENCES "Mensalidade"("id") ON DELETE CASCADE,
  "provedor" TEXT NOT NULL,
  "situacao" TEXT NOT NULL CHECK ("situacao" IN ('reservado', 'aceito', 'falhou', 'indeterminado')),
  "motivo" TEXT,
  "atualizadoEm" TEXT NOT NULL
);

ALTER TABLE "LembreteMensalidade" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "LembreteMensalidade" FROM PUBLIC, anon, authenticated, service_role;
