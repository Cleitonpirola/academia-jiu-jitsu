# Migrações do banco local

**Matrículas — 05/12/2026:** versão 24 cria EventoMatricula com tipos trancamento/reativacao, data civil, timestamp e referência imutável. FK para Aluno é opcional, SET NULL ao excluir, com índices de vínculo e data/tipo. Não altera os cadastros e não cria datas/eventos para inativos antigos. Teste v23→v24 conferiu preservação integral dos alunos, histórico vazio, índices, integridade e reaplicação sem mudanças. Versões 22/23 locais preservadas, sem renumeração. PostgreSQL equivalente preparado, com RLS; nenhuma aplicação no banco online. [Detalhes](MATRICULAS.md).

**Agenda automática — 30/11/2026:** migração 23 acrescenta somente Aula.automatica, booleano interno com padrão falso. A versão 22 já existe localmente no trabalho pausado de vídeos e foi preservada. Registros anteriores não passam a ser gerenciados automaticamente. Novos encontros da grade recebem o marcador no repositório, na mesma transação de seus professores/previstos. Migrações verificadas em bancos temporários; a migração PostgreSQL correspondente permanece preparada, sem execução externa. Não renumerar a versão 22 já aplicada no banco local do proprietário.

**Planos — 22/10/2026:** schema atual 6. `006_planos.sql` acrescenta PlanoAluno e LiberacaoAula, sem modificar as treze tabelas anteriores nem atribuir limites aos alunos. Backup antes da evolução; teste v5→v6 compara as treze tabelas e reabre plano/liberação persistidos. As menções a schema 5 ou anteriores abaixo são históricas. PostgreSQL equivalente preparado, ainda sem aplicação externa. Guia: [PLANOS.md](PLANOS.md).

Implementado em 19/10/2026. O SQLite continua sendo o banco local do MVP. Não há transferência automática para Supabase nesta alteração.

**Atualização de 22/10/2026:** schema atual 5. `004_chamada.sql` acrescentou PresencaAula; `005_acesso_aluno.sql` acrescenta Usuario, Sessao e CheckinAula sem modificar as dez tabelas de negócio anteriores. As referências abaixo a versões anteriores são registros históricos. Número do produto e tag v1.0.0 permanecem preservados.

## O que é uma migração

É uma instrução versionada para mudar a estrutura do banco que já existe. Pense em uma reforma: acrescentar um cômodo à academia preservando as pessoas e os registros que já estão lá. Criar outra academia vazia e mudar o endereço da conexão é um trabalho diferente de transportar os registros.

## Arquivos e funcionamento

- `apps/api/src/database/sqlite/migrations/001_initial.sql`: estrutura inicial das quatro tabelas, equivalente à versão 1.0.
- `apps/api/src/database/sqlite/migrations/002_turmas.sql`: acrescenta Turma, HorarioTurma e AlunoTurma, sem modificar registros das tabelas anteriores.
- `apps/api/src/database/sqlite/migrations/003_aulas.sql`: acrescenta Aula e AulaAlunoPrevisto, com referências opcionais que preservam o histórico ao excluir cadastros.
- `apps/api/src/database/sqlite/migrations/004_chamada.sql`: acrescenta PresencaAula, única por aula/aluno, sem converter ou modificar presenças antigas.
- `apps/api/src/database/sqlite/migrations/005_acesso_aluno.sql`: acrescenta identidade de acesso, sessões com validade/versão da credencial e avisos de check-in únicos por aula/aluno. Não cria contas ou senhas padrão.
- `apps/api/src/database/sqlite/migrate.ts`: lista ordenada de versões, checksum, backup, transação e verificação da estrutura.
- `apps/api/src/repository.ts`: executa o runner ao abrir SQLite e fecha a conexão se a migração falhar.
- `apps/api/src/sqlite-migrations.test.ts`: testes de adoção, evolução, preservação e falhas.

Ao iniciar `npm run dev` ou `npm start`, o repositório abre o arquivo definido por SQLITE_PATH ou `data/academia.sqlite`. O runner compara os arquivos com o histórico `_tatame_migrations` e aplica somente versões pendentes. O console informa a versão aplicada e o backup criado.

| Situação | Comportamento |
| --- | --- |
| Banco novo | Aplica todas as versões conhecidas, atualmente 1 a 6; não precisa de backup de registros inexistentes |
| Banco 1.0 compatível, sem histórico | Faz backup, adota a versão 1 e aplica as versões posteriores, atualmente até 6, conservando seus registros |
| Banco já atualizado | Confere histórico e estrutura; não reaplica as instruções nem cria cópias a cada início |
| Nova versão registrada no código | Cria backup e executa as versões pendentes em uma transação |
| Erro de SQL ou estrutura incompatível | Reverte a transação e interrompe a abertura; a versão não avança |
| Arquivo aplicado posteriormente alterado, ou banco mais novo que o código | Recusa a abertura para evitar evolução com um histórico divergente |

O checksum normaliza finais de linha CRLF/LF e espaços externos ao texto. Alterar o SQL de uma versão aplicada deve ser substituído pela criação de uma nova migração; não se edita o histórico para silenciar a divergência.

## Preservação e backup

Antes de uma migração pendente sobre um arquivo que contém tabelas, o runner usa `VACUUM INTO` para criar uma cópia consistente, incluindo dados presentes no WAL. O [SQLite documenta esse mecanismo](https://www.sqlite.org/lang_vacuum.html). Se o backup falhar, a migração não começa.

Local padrão: `data/backups/academia.sqlite.antes-v<próxima-versão>-<identificador>.sqlite`. Para a atualização de turmas em uma base já na versão 1, o nome contém `antes-v2`. Com SQLITE_PATH personalizado, a pasta `backups/` fica ao lado desse arquivo. Banco em memória não gera arquivo de backup. Os bancos e seus arquivos auxiliares estão excluídos do Git; backups devem ser guardados conforme a necessidade do usuário, não publicados no repositório. Não há remoção automática de cópias nesta implementação.

O backup é anterior à migração, não uma cópia contínua de alterações futuras. Para restaurar: primeiro parar todos os processos que usam o arquivo, preservar uma cópia do banco atual e de seus auxiliares, escolher e conferir o backup correto e substituir o conjunto local de maneira controlada. Não substituir um `.sqlite` enquanto o servidor estiver aberto nem deixar arquivos WAL/SHM do banco anterior associados à restauração. Conferir tabelas, vínculos e totais antes de retomar o uso; esse procedimento deve ser acompanhado, sem apagar o original.

## Como acrescentar uma alteração futura

1. Descrever a necessidade, a transformação dos registros existentes e como conferir o resultado. Se um campo novo for obrigatório, definir a origem legítima do valor dos registros antigos.
2. Criar o próximo arquivo SQL, por exemplo `005_<descricao>.sql`, sem alterar os arquivos já aplicados.
3. Acrescentá-lo a `sqliteMigrations` em `migrate.ts`, com número consecutivo, nome e leitura do novo SQL.
4. Manter o SQL compatível com a transação do runner: não incluir BEGIN, COMMIT, VACUUM ou comandos que desativem a proteção transacional. Para mudanças que exijam reconstruir tabela, copiar e conferir os registros explicitamente.
5. Atualizar os contratos TypeScript, validações, mapa de colunas do repositório e telas envolvidos. Se o campo também existir no caminho PostgreSQL, atualizar o schema e criar sua migration Prisma correspondente; SQL SQLite não é intercambiável com PostgreSQL.
6. Testar tanto banco vazio quanto uma cópia da versão anterior com registros. Conferir valores, vínculos, unicidade, rollback e reabertura sem reaplicação.
7. Rodar os testes e o build; apresentar o resultado ao usuário antes de commit/push, conforme PROCESSO.md.

As migrações da aplicação agora contêm as versões 1 (inicial), 2 (turmas) e 3 (aulas). O cenário que acrescenta `endereco` usa uma lista de versões independente, apenas em banco temporário de teste; não adiciona esse campo ao cadastro real.

## Limites

O runner verifica metadados das colunas, chaves estrangeiras e índices únicos, além de `foreign_key_check`. Não compara todas as expressões CHECK, gatilhos ou índices comuns de uma estrutura arbitrária. É uma proteção para as migrações conhecidas, não um conversor universal de bancos antigos.

Um banco desconhecido sem `faixa`, por exemplo, é recusado com backup: não há informação suficiente para inventar a graduação dos alunos. É necessária uma migração específica com transformação definida. Alterações manuais em tabelas e versões devem ser evitadas.

O código não suporta migração automática para uma versão anterior. Restaurar código antigo pode exigir restaurar seu backup correspondente; nunca mover a tag v1.0.0 para contornar uma incompatibilidade.

`npm run db:migrate` continua sendo o comando Prisma/PostgreSQL; as migrações SQLite executam na abertura do repositório. Não foram aplicadas migrações em Supabase/PostgreSQL nesta etapa. Para uma futura transferência, definir exportação/importação, preservação dos IDs e conferência de vínculos e totais separadamente.

## Evidência da entrega inicial do runner

`npm test`: oito cenários específicos do runner aprovados, além dos testes da API e da interface. Na abertura do arquivo local existente, a versão 1 foi registrada e um backup foi criado. As quatro tabelas de negócio mantiveram exatamente os mesmos registros, conferidos por contagem e SHA-256 das linhas ordenadas: 20 alunos, 110 mensalidades, 425 presenças e zero análises. Nenhum vínculo inválido foi encontrado.

## Evolução para turmas — 19/10/2026

Nova execução: nove testes de migração aprovados, incluindo atualização de arquivo na versão 1 para a versão 2, preservação de registros nas quatro tabelas anteriores, backup e persistência das novas tabelas após reabrir. A suíte TypeScript completa passou a conter 44 testes aprovados após o incremento de exclusão; esse incremento não exigiu outra migração.

Na base local, imediatamente antes de aplicar a versão 2, havia 20 alunos, 110 mensalidades, 432 presenças e zero análises. Após a atualização, contagens e hashes SHA-256 permaneceram iguais; `foreign_key_check` não encontrou inconsistências. As três tabelas novas ficaram vazias. Foi criado um backup `antes-v2`; nenhum registro das turmas fictícias usadas na conferência visual foi inserido nessa base. O número de presenças difere do retrato anterior porque este é um novo estado observado do banco, não uma alteração feita pelo teste de turmas.

## Evolução para aulas — 19/10/2026

Nova execução: dez testes de migração aprovados, incluindo arquivo v2 com registros nas sete tabelas, evolução para v3, backup da versão anterior e persistência de aula, previstos e cancelamento após reabrir. A suíte completa passou a 61 testes TypeScript aprovados. Os arquivos SQL das versões 1 e 2 não foram alterados.

O servidor real aplicou somente a versão 3 e gerou `data/backups/academia.sqlite.antes-v3-e9728ccb-27a4-465b-ac19-870f4e83bcf6.sqlite`. Antes/depois, as sete tabelas mantiveram contagens e hashes: 20 alunos, 110 mensalidades, 432 presenças, zero análises, turmas, horários e vínculos. As duas novas tabelas ficaram vazias e não houve vínculo inválido. Esse estado zero das turmas já existia antes do reinício; não foi produzido por teste destrutivo. Conferências temporárias estão em data/, fora do Git. Guia da entrega: [AULAS.md](AULAS.md).


## Evolução v4→v5 — 22/10/2026

005_acesso_aluno.sql acrescenta Usuario, Sessao e CheckinAula. Não altera as dez tabelas anteriores nem inventa credenciais/check-ins. Check-in e chamada são registros separados; somente a chamada alimenta frequência. Sessões possuem validade e impressão da credencial para impedir reuso após redefinição. O SQL PostgreSQL correspondente está em prisma/migrations/202610210002_acesso_aluno, ainda sem execução externa.

O teste acesso-migration.test.ts preenche as dez tabelas da versão 4, abre com a versão atual e verifica backup anterior, igualdade das linhas, tabelas novas vazias e persistência após reabrir com registros de acesso/check-in. A suíte atual possui 112 casos TypeScript aprovados.

Na retomada, a base local já havia sido aberta com o código novo e estava em v5. O backup automático v4 é data/backups/academia.sqlite.antes-v5-007fadd2-a0d2-4505-a297-3a14ac28e2df.sqlite. Comparação de hashes SHA-256 das linhas ordenadas com o banco atual: dez tabelas iguais, 20 alunos, 110 mensalidades, 433 presenças antigas, uma turma, três horários e demais tabelas anteriores vazias; zero vínculos inválidos. Usuario, Sessao e CheckinAula vazias, aguardando configuração pessoal do administrador. Reinício adicional também preservou esses dados.

As diferentes contagens de turmas/horários em registros históricos pertencem a observações anteriores: a turma já existia no backup v4. Nenhum dado fictício da conferência visual foi inserido na base do usuário. Esta evolução altera o schema, não o número de versão do produto ou a tag v1.0.0.
