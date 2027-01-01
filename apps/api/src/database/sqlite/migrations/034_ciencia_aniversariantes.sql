CREATE TABLE "CienciaAniversariantes" (
 "id" TEXT PRIMARY KEY NOT NULL,
 "usuarioId" TEXT NOT NULL REFERENCES "Usuario"("id") ON DELETE CASCADE,
 "dia" TEXT NOT NULL,
 "criadoEm" TEXT NOT NULL,
 UNIQUE ("usuarioId","dia")
);
