CREATE TABLE "LembreteMensalidade" (
  "id" TEXT NOT NULL PRIMARY KEY REFERENCES "Mensalidade"("id") ON DELETE CASCADE,
  "provedor" TEXT NOT NULL,
  "situacao" TEXT NOT NULL CHECK ("situacao" IN ('reservado', 'aceito', 'falhou', 'indeterminado')),
  "motivo" TEXT,
  "atualizadoEm" TEXT NOT NULL
);
