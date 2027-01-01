ALTER TABLE "Usuario" ADD COLUMN "desativadoEm" TEXT;
ALTER TABLE "Usuario" DROP CONSTRAINT "Usuario_perfil_check";
ALTER TABLE "Usuario" DROP CONSTRAINT "Usuario_check";
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_perfil_check" CHECK("perfil" IN ('admin','professor','aluno','responsavel'));
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_check" CHECK(("perfil" IN ('admin','professor','responsavel') AND "alunoId" IS NULL) OR ("perfil"='aluno' AND "alunoId" IS NOT NULL));
