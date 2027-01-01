ALTER TABLE "ConfiguracaoCobranca" ADD COLUMN "diasPreVencimento" INTEGER NOT NULL DEFAULT 0 CHECK ("diasPreVencimento" BETWEEN 0 AND 365);
ALTER TABLE "ConfiguracaoCobranca" ADD COLUMN "mensagemPreVencimento" TEXT NOT NULL DEFAULT 'Olá! Sua mensalidade está próxima do vencimento. Consulte a data e o valor no Financeiro do Tatame: {link}. Se já realizou o pagamento, desconsidere este lembrete.';
