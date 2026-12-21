CREATE TABLE Usuario_novo (
 id TEXT PRIMARY KEY NOT NULL, nome TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
 perfil TEXT NOT NULL CHECK(perfil IN ('admin','professor','aluno','responsavel')),
 alunoId TEXT UNIQUE REFERENCES Aluno(id) ON DELETE RESTRICT,
 senhaHash TEXT, conviteHash TEXT UNIQUE, conviteExpiraEm TEXT, criadoEm TEXT NOT NULL,
 desativadoEm TEXT,
 CHECK((perfil IN ('admin','professor','responsavel') AND alunoId IS NULL) OR (perfil='aluno' AND alunoId IS NOT NULL))
);
INSERT INTO Usuario_novo(id,nome,email,perfil,alunoId,senhaHash,conviteHash,conviteExpiraEm,criadoEm)
 SELECT id,nome,email,perfil,alunoId,senhaHash,conviteHash,conviteExpiraEm,criadoEm FROM Usuario;
DROP TABLE Usuario;
ALTER TABLE Usuario_novo RENAME TO Usuario;
