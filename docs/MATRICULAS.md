# Entradas e trancamentos de matrícula

## Situação no cadastro — ajuste local de 11/12/2026

Em **Cadastrar aluno**, o formulário não oferece Situação: novos cadastros enviam `ativo`. Para trancar ou reativar uma matrícula, use **Editar aluno** em um cadastro existente; o aviso da data da movimentação continua disponível nessa edição. Esta mudança é da interface, sem alteração do contrato da API, migração ou conversão de registros anteriores.

Conferência de renderização do formulário confirmou ausência do seletor no cadastro e preservação das opções e da seleção atual na edição de alunos ativos/trancados. Build completo/typecheck aprovados. Sem teste visual novo em navegador ou gravação no banco online. Alteração ainda sem commit/publicação, aguardando validação do proprietário. Os registros seguintes descrevem a entrega original; a publicação da base na VPS foi concluída em 10/12/2026, conforme PUBLICACAO_VPS.md.

Implementado localmente em 05/12/2026, aguardando validação do proprietário. Não foi publicado nem aplicado ao banco online.

## Como consultar

1. Entre como professor/administrador e abra **Visão geral**.
2. Localize **Matrículas ao longo do ano** e escolha o ano.
3. Confira os novos alunos, os alunos que trancaram e os que retornaram.
4. No celular, deslize o gráfico para consultar os 12 meses. **Ver números por mês** abre uma tabela; ela começa recolhida.

O ano desse painel é independente da competência financeira do restante da Visão geral. Alterar o ano não altera cobranças, alunos ou presenças.

## O que cada número significa

| Indicador | Regra |
| --- | --- |
| Novos alunos | Data de matrícula do cadastro, incluindo quem está trancado ou é bolsista. Não é a data de criação no sistema ou do pagamento. |
| Trancamentos | Mudanças para Inativo registradas no período. Conforme decisão do proprietário, todo aluno Inativo tem matrícula trancada. |
| Retornos | Mudanças de Inativo para Ativo. Não contam como novas entradas. |
| Matrículas trancadas atualmente | Todos os cadastros que estão Inativos agora, independentemente do ano escolhido. |
| Sem data registrada | Cadastros atualmente Inativos sem um trancamento datado no histórico. Não são distribuídos artificialmente pelos meses. |

Cada aluno conta uma vez por mês e uma vez no total anual de trancamentos ou retornos. Um aluno que tranca em janeiro e março aparece nos dois meses, mas uma única vez no total anual. Portanto, o total anual de alunos distintos pode ser menor que a soma dos meses.

Os meses sem movimento aparecem com zero. Datas inválidas ou futuras não são contadas. Entradas usam os cadastros mantidos: excluir definitivamente um cadastro remove sua entrada do relatório. Para preservar a trajetória de quem parou de treinar, use Matrícula trancada. Os eventos de trancamento/retorno já gravados permanecem contáveis mesmo após uma exclusão permitida, sem conservar o nome no evento.

## Como registrar a mudança

Em **Alunos → Editar → Situação**, escolha **Matrícula trancada** e salve. A mudança é registrada com a data real de São Paulo. Para retornar, escolha **Ativo** e salve.

- Editar outros dados ou salvar novamente a mesma situação não cria novo evento.
- Cadastrar alguém já trancado registra o trancamento na data do cadastro atual, e não na data antiga informada como matrícula.
- A mudança e seu histórico são gravados na mesma transação: se um falhar, ambos são desfeitos.
- Cadastros que já estavam Inativos antes desta implementação conservam seu estado, sem data histórica inventada. A edição sem mudar a situação não preenche a data desconhecida.
- Criar um menor com responsável também segue a regra de registro. Alterar apenas o acesso familiar não gera trancamento.

Esta mudança não altera regras de mensalidades ou check-in. Não existe edição manual ou retroativa da data de trancamento nesta entrega.

## Contrato e persistência

`GET /api/matriculas/relatorio?ano=2026` exige sessão administrativa. Ano inteiro entre 1900 e 9999, com padrão no ano atual de São Paulo. O retorno `ResumoMatriculas` contém `ano`, 12 itens `meses`, `totais`, `trancadasAtualmente` e `trancadasSemData`. Não retorna nomes, e-mails ou eventos individuais. Alunos e responsáveis não acessam o relatório.

`EventoMatricula` guarda ID, vínculo opcional com Aluno, referência imutável do aluno, tipo, data civil e timestamp. A referência permite deduplicar as contagens após uma exclusão permitida; o vínculo fica null nesse caso. Não há backfill. SQLite usa migração 24; PostgreSQL usa `20261206015213_movimentacao_matriculas`, com RLS habilitada e sem concessão de acesso à Data API para anon/authenticated. O servidor continua usando o repositório Prisma com credencial privada.

Os repositórios consultam somente os campos necessários ao relatório em um snapshot consistente (transação SQLite; Repeatable Read no PostgreSQL). O cálculo é feito no servidor sobre os cadastros e eventos da academia. O frontend reaproveita a revisão do carregamento administrativo para atualizar o painel, cancela consultas antigas ao trocar ano/sair e oferece Tentar novamente em caso de falha. Números anteriores do mesmo ano são identificados como desatualizados se a atualização falhar; dados de outro ano não são exibidos como se fossem do ano escolhido.

## Validação desta entrega

- 343 testes da árvore local passaram, incluindo 11 novos sobre contagem, datas, transições, permissões, concorrência/reenvio, rollback e migração sem backfill.
- Compilação TypeScript da interface e Vite passaram. Schema Prisma validado e cliente regenerado.
- Chrome sem interface, com perfil temporário e respostas fictícias: larguras 1400 e 390, ausência de overflow horizontal da página, tabela recolhida/expandida, troca de ano e falha seguida de nova tentativa. Capturas inspecionadas; isso não substitui teste visual com os dados reais do proprietário.
- O typecheck global da API permanece bloqueado exclusivamente pelas duas pendências anteriores de `PrismaRepository`: `saveVideoTecnica` e `processarComunicadosTecnicas`, da automação de vídeos pausada. Não foi apresentado como aprovado.
- Nenhum teste PostgreSQL externo, migração online, alteração dos cadastros reais, commit, push ou publicação nesta entrega.

A migração 24 sucede as versões locais 22/23 de outros trabalhos pendentes. Não renumerá-las nem publicar o catálogo sem seus arquivos. A aprovação deste recurso não aprova automaticamente os demais conjuntos locais.
