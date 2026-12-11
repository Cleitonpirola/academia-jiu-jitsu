-- Identificador gerado pela CLI Supabase. Fila interna; não gera avisos retroativos.
CREATE TABLE "NotificacaoTecnica" (
  "videoId" UUID NOT NULL,
  "autorId" UUID NOT NULL,
  "criadoEm" TEXT NOT NULL,
  "processadoEm" TEXT,
  CONSTRAINT "NotificacaoTecnica_pkey" PRIMARY KEY ("videoId"),
  CONSTRAINT "NotificacaoTecnica_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "VideoTecnica"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "NotificacaoTecnica_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "NotificacaoTecnica_autorId_idx" ON "NotificacaoTecnica"("autorId");
ALTER TABLE "NotificacaoTecnica" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "NotificacaoTecnica" FROM PUBLIC, anon, authenticated, service_role;
