ALTER TABLE "Usuario" DROP CONSTRAINT "Usuario_check";
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_check" CHECK (
 perfil='professor' OR (perfil IN ('admin','responsavel') AND "alunoId" IS NULL) OR (perfil='aluno' AND "alunoId" IS NOT NULL)
);
