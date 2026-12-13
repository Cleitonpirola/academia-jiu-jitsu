-- Não há backfill: o estado Inativo antigo não informa a data do trancamento.
CREATE TABLE "EventoMatricula" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "alunoId" TEXT,
  "referenciaAluno" TEXT NOT NULL,
  "tipo" TEXT NOT NULL CHECK ("tipo" IN ('trancamento', 'reativacao')),
  "dataEvento" TEXT NOT NULL,
  "criadoEm" TEXT NOT NULL,
  FOREIGN KEY ("alunoId") REFERENCES "Aluno"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "EventoMatricula_alunoId_idx" ON "EventoMatricula"("alunoId");
CREATE INDEX "EventoMatricula_dataEvento_tipo_idx" ON "EventoMatricula"("dataEvento", "tipo");
