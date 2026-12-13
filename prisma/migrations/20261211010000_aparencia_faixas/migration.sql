-- Colunas opcionais: as faixas existentes conservam cores, nomes e referências.
ALTER TABLE "FaixaGraduacao" ADD COLUMN "padraoVisual" TEXT
 CHECK ("padraoVisual" IN ('lisa', 'listra', 'blocos'));
ALTER TABLE "FaixaGraduacao" ADD COLUMN "corDetalhe" VARCHAR(7)
 CHECK ("corDetalhe" ~ '^#[0-9A-Fa-f]{6}$');
-- Tabela existente com RLS preservada; nenhuma política pública adicionada.
