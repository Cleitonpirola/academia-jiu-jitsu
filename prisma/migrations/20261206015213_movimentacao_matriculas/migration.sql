-- Nome gerado com Supabase CLI; sem inventar datas para alunos já inativos.
CREATE TABLE "EventoMatricula" (
  "id" UUID NOT NULL,
  "alunoId" UUID,
  "referenciaAluno" UUID NOT NULL,
  "tipo" TEXT NOT NULL,
  "dataEvento" VARCHAR(10) NOT NULL,
  "criadoEm" TEXT NOT NULL,
  CONSTRAINT "EventoMatricula_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "EventoMatricula_tipo_check" CHECK ("tipo" IN ('trancamento', 'reativacao')),
  CONSTRAINT "EventoMatricula_alunoId_fkey" FOREIGN KEY ("alunoId") REFERENCES "Aluno"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "EventoMatricula_alunoId_idx" ON "EventoMatricula"("alunoId");
CREATE INDEX "EventoMatricula_dataEvento_tipo_idx" ON "EventoMatricula"("dataEvento", "tipo");
ALTER TABLE "EventoMatricula" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "EventoMatricula" FROM anon, authenticated;
