-- NULL mantém a referência visual anterior, sem reclassificar faixas ou alunos.
ALTER TABLE "FaixaGraduacao" ADD COLUMN "padraoVisual" TEXT
 CHECK ("padraoVisual" IN ('lisa', 'listra', 'blocos'));
ALTER TABLE "FaixaGraduacao" ADD COLUMN "corDetalhe" TEXT
 CHECK (length("corDetalhe") = 7 AND "corDetalhe" GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]');
