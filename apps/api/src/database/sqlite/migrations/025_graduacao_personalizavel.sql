-- Categorias e regras por idade sem reatribuir alunos nem reescrever snapshots.
CREATE TABLE "CategoriaGraduacao" (
 "id" TEXT PRIMARY KEY NOT NULL, "nome" TEXT NOT NULL UNIQUE, "chave" TEXT NOT NULL UNIQUE,
 "idadeMinima" INTEGER CHECK ("idadeMinima" BETWEEN 0 AND 150),
 "idadeMaxima" INTEGER CHECK ("idadeMaxima" BETWEEN 0 AND 150),
 "ordem" INTEGER NOT NULL CHECK ("ordem" BETWEEN 0 AND 9999),
 "situacao" TEXT NOT NULL CHECK ("situacao" IN ('ativo','inativo')),
 "criadoEm" TEXT NOT NULL, "atualizadoEm" TEXT NOT NULL,
 CHECK ("idadeMinima" IS NULL OR "idadeMaxima" IS NULL OR "idadeMinima" <= "idadeMaxima")
);
ALTER TABLE "FaixaGraduacao" ADD COLUMN "categoriaId" TEXT REFERENCES "CategoriaGraduacao"("id") ON DELETE RESTRICT;
ALTER TABLE "FaixaGraduacao" ADD COLUMN "limiteGraus" INTEGER CHECK ("limiteGraus" BETWEEN 0 AND 99);
ALTER TABLE "FaixaGraduacao" ADD COLUMN "referenciaVisual" TEXT;
CREATE INDEX "FaixaGraduacao_categoriaId_idx" ON "FaixaGraduacao"("categoriaId");
UPDATE "FaixaGraduacao" SET "referenciaVisual"="nome", "limiteGraus"=CASE
 WHEN "nome" IN ('Preta','Adulto Faixa Preta') THEN 6
 WHEN "nome" IN ('Branca','Cinza e Branca','Cinza','Cinza e Preta','Amarela e Branca','Amarela','Amarela e Preta','Laranja e Branca','Laranja','Laranja e Preta','Verde e Branca','Verde','Verde e Preta','Azul','Roxa','Marrom','Infantil Faixa Branca','Infantil Faixa Cinza / Branca','Infantil Faixa Cinza','Infantil Faixa Cinza / Preta','Infantil Faixa Amarela / Branca','Infantil Faixa Amarela','Infantil Faixa Amarela / Preta','Infantil Faixa Laranja / Branca','Infantil Faixa Laranja','Infantil Faixa Laranja / Preta','Infantil Faixa Verde / Branca','Infantil Faixa Verde','Infantil Faixa Verde / Preta','Juvenil Faixa Branca','Juvenil Faixa Azul','Adulto Faixa Branca','Adulto Faixa Azul','Adulto Faixa Roxa','Adulto Faixa Marrom') THEN 4 ELSE NULL END;
INSERT INTO "CategoriaGraduacao" VALUES ('00000000-0000-4000-8500-000000000001','Infantil','infantil',NULL,NULL,1,'ativo','2026-12-06T00:00:00.000Z','2026-12-06T00:00:00.000Z');
UPDATE "FaixaGraduacao" SET "categoriaId"='00000000-0000-4000-8500-000000000001' WHERE "nome" LIKE 'Infantil Faixa %';
INSERT INTO "CategoriaGraduacao" VALUES ('00000000-0000-4000-8500-000000000002','Juvenil','juvenil',NULL,NULL,2,'ativo','2026-12-06T00:00:00.000Z','2026-12-06T00:00:00.000Z');
UPDATE "FaixaGraduacao" SET "categoriaId"='00000000-0000-4000-8500-000000000002' WHERE "nome" LIKE 'Juvenil Faixa %';
INSERT INTO "CategoriaGraduacao" VALUES ('00000000-0000-4000-8500-000000000003','Adulto','adulto',NULL,NULL,3,'ativo','2026-12-06T00:00:00.000Z','2026-12-06T00:00:00.000Z');
UPDATE "FaixaGraduacao" SET "categoriaId"='00000000-0000-4000-8500-000000000003' WHERE "nome" LIKE 'Adulto Faixa %';
CREATE TABLE RegraGraduacao_nova (
 id TEXT PRIMARY KEY NOT NULL, faixaId TEXT NOT NULL REFERENCES FaixaGraduacao(id) ON DELETE CASCADE,
 aulasPorGrau INTEGER CHECK(aulasPorGrau BETWEEN 1 AND 100000), mesesPorGrau INTEGER CHECK(mesesPorGrau BETWEEN 1 AND 1200),
 grausParaFaixa INTEGER NOT NULL CHECK(grausParaFaixa BETWEEN 0 AND 99), mesesMinimosFaixa INTEGER NOT NULL CHECK(mesesMinimosFaixa BETWEEN 0 AND 1200),
 proximaFaixaId TEXT REFERENCES FaixaGraduacao(id) ON DELETE RESTRICT, atualizadoEm TEXT NOT NULL,
 idadeMinima INTEGER, idadeMaxima INTEGER,
 CHECK(proximaFaixaId IS NULL OR proximaFaixaId<>faixaId),
 CHECK((idadeMinima IS NULL AND idadeMaxima IS NULL) OR
 (idadeMinima IS NOT NULL AND idadeMinima BETWEEN 0 AND 150 AND (idadeMaxima IS NULL OR idadeMaxima BETWEEN idadeMinima AND 150)))
);
INSERT INTO RegraGraduacao_nova (id,faixaId,aulasPorGrau,mesesPorGrau,grausParaFaixa,mesesMinimosFaixa,proximaFaixaId,atualizadoEm)
 SELECT id,faixaId,aulasPorGrau,mesesPorGrau,grausParaFaixa,mesesMinimosFaixa,proximaFaixaId,atualizadoEm FROM RegraGraduacao;
DROP TABLE RegraGraduacao;
ALTER TABLE RegraGraduacao_nova RENAME TO RegraGraduacao;
CREATE UNIQUE INDEX "RegraGraduacao_geral_unica" ON "RegraGraduacao"("faixaId") WHERE "idadeMinima" IS NULL;
CREATE UNIQUE INDEX "RegraGraduacao_idade_unica" ON "RegraGraduacao"("faixaId","idadeMinima") WHERE "idadeMinima" IS NOT NULL;
CREATE INDEX "RegraGraduacao_proximaFaixaId_idx" ON "RegraGraduacao"("proximaFaixaId");
ALTER TABLE "EventoGraduacao" ADD COLUMN "faixaAnteriorId" TEXT REFERENCES "FaixaGraduacao"("id") ON DELETE RESTRICT;
ALTER TABLE "EventoGraduacao" ADD COLUMN "faixaNovaId" TEXT REFERENCES "FaixaGraduacao"("id") ON DELETE RESTRICT;
UPDATE "EventoGraduacao" SET "faixaAnteriorId"=(SELECT "id" FROM "FaixaGraduacao" WHERE "nome"="EventoGraduacao"."faixaAnterior"),
 "faixaNovaId"=(SELECT "id" FROM "FaixaGraduacao" WHERE "nome"="EventoGraduacao"."faixaNova");
CREATE INDEX "EventoGraduacao_faixaAnteriorId_idx" ON "EventoGraduacao"("faixaAnteriorId");
CREATE INDEX "EventoGraduacao_faixaNovaId_idx" ON "EventoGraduacao"("faixaNovaId");

-- Graus/metas legados maiores continuam disponíveis, inclusive após renomeação.
UPDATE "FaixaGraduacao" SET "limiteGraus"=MAX("limiteGraus",
 COALESCE((SELECT MAX("numero") FROM "GrauFaixa" WHERE "faixaId"="FaixaGraduacao"."id"),0),
 COALESCE((SELECT MAX("grausParaFaixa") FROM "RegraGraduacao" WHERE "faixaId"="FaixaGraduacao"."id"),0))
 WHERE "limiteGraus" IS NOT NULL;
