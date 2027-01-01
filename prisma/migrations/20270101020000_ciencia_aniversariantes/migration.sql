CREATE TABLE "CienciaAniversariantes" (
 "id" TEXT PRIMARY KEY NOT NULL,
 "usuarioId" UUID NOT NULL REFERENCES "Usuario"("id") ON DELETE CASCADE,
 "dia" TEXT NOT NULL,
 "criadoEm" TEXT NOT NULL,
 UNIQUE ("usuarioId","dia")
);
ALTER TABLE "CienciaAniversariantes" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "CienciaAniversariantes" FROM PUBLIC, anon, authenticated, service_role;
