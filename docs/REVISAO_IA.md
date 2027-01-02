# Revisão de IA

## Parabéns pelo WhatsApp

Revisão de autorização, menores/responsáveis, número alterado, concorrência, reinício, categoria Marketing e resultado ambíguo. A suíte final passou com 433 testes; build/typecheck aprovado. Os novos testes de preservação inicialmente usaram valor zero em uma fixture de técnicas que exige valor positivo; corrigida somente a fixture. SQLite e PostgreSQL descartável validam reservas e preservação. Chrome confirmou busca Álvaro, confirmação exigida, adicionar/salvar/remover contato e apresentação em 390×844, sempre em base fictícia, sem Meta real. A primeira prévia não abriu dentro do sandbox; a prévia autorizada fora do sandbox funcionou. Backup da VPS validado antes da migração real; 40 tabelas anteriores preservadas por resumos calculados no banco, duas novas com RLS/acesso público revogado. Não se considera confirmação de entrega externa.

## Textos diretos nas Configurações

Alteração restrita a textos de apresentação e guias com os novos rótulos. Conferidos o aviso de que marcar só mostra controles, a necessidade de salvar quantidade por aluno, a manutenção dos limites ocultos e a aprovação das mensagens. A frase sobre administradores saiu da tela, sem mudar as permissões da API. Build/typecheck aprovados nesta tarefa. No Chrome com base fictícia, Configurações abriu com os textos curtos; marcar/salvar mostrou a busca com a nova orientação. Nenhum aluno real foi alterado. A suíte completa não foi repetida neste ajuste exclusivamente textual; os testes anteriores não são apresentados como uma execução nova.


## Exibição e edição de limites por aluno

425 testes da aplicação passaram e build/typecheck aprovado nesta tarefa. No Chrome, prévia com banco em memória confirmou: opção desmarcada sem busca; marcação antes de salvar apenas com explicação; após salvar, busca alvaro encontrou Álvaro; Enter selecionou sem aplicar limite; gravação explícita de 2 aulas semanais e 8 mensais; outro aluno continuou sem limites; texto sem resultado desfez a seleção; reabrir Álvaro manteve suas cotas. Em 390×844, a busca e os resultados ficaram legíveis. Após desmarcar/salvar a exibição, o portal fictício manteve as cotas de 2/8. A busca da equipe técnica preservou o rótulo Instrutor. A alteração não muda backend nem banco, e não houve aplicação de limite a aluno real.


## Cobrança e lembretes configuráveis

Revisados prazo em dias corridos/virada de mês, transação de check-in e reserva adicional, perfis sem permissão administrativa, agrupamento de várias mensalidades e duplicação entre processos/reinícios. Mensagens são texto, sem HTML. O novo modelo oficial é consultado por nome derivado do conteúdo e só pode enviar com corpo exato, idioma pt_BR, categoria UTILITY e status APPROVED. Textos antigos e mensagens "vence hoje" não são usados para o novo rascunho de atraso. Pagamento e autorização do contato são conferidos antes do transporte; o webhook não dá baixa.

Validação desta tarefa: 425 testes da aplicação passaram, build/typecheck e cinco testes VPS aprovados. Integração sintética SQLite/PostgreSQL e transporte Meta simulado; nenhuma mensagem real. No Chrome com banco em memória, tela 390×844 confirmou gravação de texto/horário, texto personalizado no aluno, fechar a janela mantendo o banner, reaparecimento em Ranking, Financeiro e retorno ao check-in. Backup real da VPS executado e validado em 25/12 antes da migração externa. Análise dos novos modelos pela Meta, pagamento e entrega real seguem externos.


## Webhook oficial do WhatsApp

A IA conferiu o contrato oficial de GET/POST da Meta e implementou validação sobre bytes originais antes do JSON, sem compartilhar o token de envio com a verificação. Apenas o Phone Number ID configurado gera recibos técnicos; telefone, conteúdo, identificador original e textos arbitrários dos erros não entram nos logs. Revisados lote, falha no registro e repetição: recibos não alteram financeiro nem provocam novos envios, e duplicação após reinício é uma limitação documentada dos logs. Sem migração nem histórico durável de recibos nesta etapa. Seis testes específicos passaram, incluindo integração com a autorização da API. Suíte completa: 417 testes passaram; build/typecheck e cinco testes do inicializador VPS aprovados. Credenciais reais e validação pela Meta são verificações externas separadas.

## Login no celular — 13/12/2026

A revisão confirmou que a alteração se limita à apresentação da autenticação e que a página preserva as opções de zoom do navegador. Conferidos no Chrome o foco, a largura em telas estreitas, o acesso ao botão com pouca altura, a alternância da visibilidade da senha e o login com conta fictícia. Safari e teclado físico de iPhone ficaram fora deste teste.

## Cancelamento direto do check-in — 13/12/2026

O portal reutiliza as operações e as permissões existentes para registrar e cancelar. Validados no Chrome com dados fictícios os fluxos da aula do dia e da aula futura, incluindo a lista de confirmados. O retorno de cobrança para aula adicional foi revisado no código.

## Revisão da data e horários na agenda — 12/12/2026

O teste no navegador com aluno fictício confirmou a seleção pelo calendário, as setas do carrossel, Voltar para hoje e o registro de um check-in antecipado. A apresentação com o título, a data por extenso e dois cartões coube na largura de 320 px.

## Revisão dos lembretes pelo WhatsApp — 12/12/2026

A integração foi conferida com transporte simulado. Os cenários incluem pagamento durante a consulta, autorização do telefone, responsável vinculado, duas execuções para a mesma mensalidade e perda de resposta do WAHA.

## Revisão do espaçamento da agenda — 12/12/2026

O ajuste foi conferido em largura de celular com duas aulas fictícias e na largura de desktop.

## Revisão do check-in por dia — 12/12/2026

No navegador com dados fictícios, conferidos a seleção pelo calendário, o avanço por um dia e o registro de check-in antecipado.

## Revisão do menu e do Financeiro do aluno — 12/12/2026

Conferidos em base fictícia os caminhos do aluno ativo e do aluno com mensalidade vencida. O navegador confirmou a separação entre os tipos de cobrança e o acesso à saída pelo perfil.

## Revisão dos ícones gerados do PNG original — 12/12/2026

Conferidos tamanhos de 180, 192 e 512 pixels, transparência nos cantos dos ícones padrão e preenchimento nos ícones para instalação. O navegador confirmou o carregamento do novo arquivo do símbolo nas telas.

## Revisão da imagem de marca — 12/12/2026

Os ícones foram exportados a partir da imagem anexada. A versão adaptável recebeu margem para o recorte do iniciador. O navegador confirmou o carregamento da imagem no login, na gestão e na área do aluno.

## Revisão dos contornos da faixa — 12/12/2026

O cruzamento foi simplificado, com separação entre as pontas para facilitar a leitura do nó em tamanho pequeno. A imagem foi conferida nas telas de login, gestão e aluno com a base fictícia.

## Revisão da marca com nó de faixa — 12/12/2026

A versão em produção deriva do símbolo escolhido na apresentação de ideias. A geometria foi ajustada para manter os recortes do nó legíveis em tamanho pequeno, incluindo a versão com margem interna para o ícone adaptável.

## Revisão das melhorias de gestão — 12/12/2026

No navegador, clicar em Revisar alunos chegava a confirmar o lote no mesmo clique. O formulário agora trata cada envio como uma etapa e só grava após a confirmação final. O novo teste manual verificou a revisão separada da gravação, a isenção de bolsista, a rejeição de ponto e sinal no valor e a preservação da altura de Técnicas da semana ao selecionar o menu.

## Prévia da agenda do aluno — 11/12/2026

No navegador, a prévia abriu o calendário, mostrou o check-in antecipado ao selecionar outra data e manteve a data de cada cartão na lista de próximas aulas. A tela coube na largura de celular usada no teste.

## Status de check-in no cartão — 11/12/2026

A prévia com uma aula fictícia confirmou o status visível na agenda e no histórico após a retirada da contagem.

## Histórico de treinos mais compacto — 11/12/2026

A prévia mostrou o status no registro da aula e a contagem de aulas realizadas após a retirada da frase.

## Arraste contínuo do carrossel — 11/12/2026

Na prévia, o arraste passou de 11 para 12 e um arraste curto preservou a seleção. O cartão tocado em largura de celular manteve posição e dimensões. A lista de próximas aulas ficou na mesma faixa ao abrir e recolher, e a tela Presenças acompanhou a data escolhida. A verificação de arraste utilizou o mouse.

## Atualização da versão no navegador — 11/12/2026

Nenhum aviso apareceu antes da troca. A prévia simulou uma publicação que alterava apenas o CSS. O botão apareceu na aba que continuou aberta, aplicou o novo arquivo no mesmo endereço e desapareceu após a recarga. O painel continuou autenticado com a conta fictícia.

## Telas com menos texto decorativo — 11/12/2026

A revisão no navegador conferiu os botões após a retirada dos subtítulos. A contagem de cadastros em Alunos, o contexto de aulas adicionais em Débitos, a regra de presença no Ranking e a orientação de primeiro acesso no login apareceram na prévia.

## Resumo de alunos ativos e avisos da gestão — 11/12/2026

A barra representa os dois grupos com as contagens já calculadas no painel. No navegador, os segmentos preencheram a largura na proporção dos grupos e a barra saiu quando as duas contagens eram zero. A simulação de falha confirmou que o aviso aparece durante a indisponibilidade e sai após a recuperação.

## Dia selecionado na posição tocada — 11/12/2026

A prova antes e depois confirmou que o cartão escolhido permanece na mesma posição e que o trilho só anima quando muda a janela. Acrescentados casos de regressão para datas visíveis, navegação fora do centro e virada de mês. Confirmadas a filtragem de aulas, a ação Hoje e a versão da tela Presenças em largura de celular.

## Carrossel sem salto vertical — 11/12/2026

Em largura de celular, os sete cartões mediram 72 px de altura antes e durante o deslize. A verificação confirmou mudança gradual da posição horizontal, foco nos dias visíveis e ausência de transbordamento da página. A navegação por data e o filtro das aulas passaram na prévia. A política de movimento reduzido está aplicada ao trilho e às cores; não foi alternada no aparelho durante o teste.

## Graduandos e cabeçalho móvel — 11/12/2026

A projeção dos graduandos usa o cálculo de progresso e as permissões existentes. O teste de API cobre aluno apto, aluno sem data de início, exclusão de trancados, acesso restrito e atualização após grau e faixa. No navegador, a confirmação de graduação e o ajuste manual foram exercitados com dados fictícios. Confirmados mostrou apenas a frase pedida e o cabeçalho móvel abriu com o menu recolhido.

## Recolher próximas aulas — 11/12/2026

Confirmado que o controle fica antes dos cartões também com a lista aberta e que o estado expandido é informado ao navegador. A conferência com dados fictícios cobriu reabertura, retorno à data selecionada e check-in antecipado seguido de cancelamento. O mesmo portal usa a mudança na visão do responsável. A validação no navegador usou o perfil de aluno.

## Agenda, menu e graduação — 11/12/2026

Verificados os fluxos reais com banco fictício no navegador e 381 testes locais. O novo atalho usa o salvamento de graduação já existente, com atualização da lista e histórico. Validadas variantes dos nomes do catálogo e precedência de escolhas explícitas. A rotina de backup é independente da publicação web. Depois da autenticação, foram conferidos na VPS os arquivos instalados, a execução inicial, o agendamento e a restauração em PostgreSQL descartável. [Detalhes operacionais](PUBLICACAO_VPS.md#backup-diário-do-postgresql-na-vps).

## Menos informação redundante em Presenças — 11/12/2026

Retirada apenas a interface administrativa de marcação por modalidade e os textos destacados pelo usuário. Persistência/endpoints/histórico/indicadores anteriores conservados. Sem estados ou imports mortos do formulário antigo. Removidos o cabeçalho e CSS de data duplicada, preservando destaque central e rótulos acessíveis das datas. Build web/typecheck aprovado. Sem nova validação visual final, escrita externa, commit ou publicação.

## Destaque central da data — 11/12/2026

Pedido posterior mudou a direção do carrossel: a seleção agora determina a janela, com três dias de cada lado e ajuste nos extremos. Retirado estado redundante do início da janela; prop de data é a fonte de seleção. Cabeçalho usa data completa em UTC e anuncia a seleção; filtro vazio mostra Próximas aulas sem inventar seleção. Cartão ativo maior, animação/movimento reduzido e setas de um dia preservados.

Quatro testes de datas atualizados passaram; build web/typecheck e conferência desktop no Chrome aprovados. Sem nova prova de toque/tela móvel, backend, banco ou publicação. Preservadas as mudanças locais anteriores.

## Ações compactas dos treinos — 11/12/2026

Revisão visual local: reduzidas dimensões e textos dos cartões, conservando nomes acessíveis, área clicável e disposição em uma coluna em telas estreitas. Apenas CSS e descrições da agenda; handlers e regras mantidos. Build web/typecheck aprovado, sem repetição de suítes de backend ou publicação.

## Ações da agenda com propósito explícito — 11/12/2026

Revisão pelo Codex: cartões são botões nativos com nomes acessíveis e foco visível, em duas colunas com quebra para uma coluna em telas estreitas. Explicações distinguem repetição semanal de data única; abertura dos formulários chama os mesmos handlers anteriores. Textos da página de configuração, breadcrumb e estados vazios alinhados. Sem mudança de comportamento de recorrência/check-in, permissões ou dados. Build/typecheck e navegação local de ambos os caminhos conferidos, sem criar turma/aula. Sem teste móvel novo, commit ou publicação.

## Carrossel diário — 11/12/2026

Revisão pelo Codex: datas calculadas em UTC ao meio-dia, com janela de sete dias limitada ao intervalo aceito. Setas ±1 dia mantêm a posição relativa do destaque; clicar em outro cartão não recentraliza. Seleção externa traz a data à janela sem alterar aulas/check-ins. Gesto horizontal exige deslocamento mínimo e predominância horizontal, preservando rolagem vertical; animação respeita movimento reduzido.

Build/typecheck e quatro testes novos passaram. Chrome autenticado na base fictícia confirmou setas, clique sem recentralizar, campo de data, virada de ano e Hoje. Sem teste físico de toque no celular, teste visual novo do portal do aluno, alteração de dados online, commit/push ou publicação. Presenças e portal compartilham o mesmo componente.

## Seletor somente com lisa/listra — 11/12/2026

Retirada a seleção de blocos sem alterar registros ou contratos de leitura existentes. Um cadastro anterior desse tipo pode ser mantido ou substituído explicitamente; não é convertido ao abrir/salvar outra informação. Build/typecheck aprovados e seletor de Nova faixa conferido no Chrome com a base fictícia. A suíte 376/376 pertence à etapa anterior, sem repetição nesta simplificação visual. Sem publicação ou commit.

## Aparência configurável de faixas — 11/12/2026

Revisão pelo Codex: somente enums e cores hexadecimais entram na aparência; CSS é gerado por função compartilhada, sem CSS arbitrário. Novo desenho tem precedência explícita e NULL preserva padrões legados. Migrações só adicionam colunas com checks, sem renomear/reclassificar registros ou alterar permissões/RLS. As rotas mantêm requireAdmin e transações existentes; edição por cliente anterior conserva detalhes já salvos. Campos opcionais do contrato de escrita não aceitam NULL; NULL no modelo permanece para compatibilidade de leitura legada.

376 testes passaram após corrigir as fixtures de verificação, sem reduzir garantias de preservação. Incluem Prisma/PGlite, API e migração SQLite. A revisão de tipos posterior também exigiu tipar os registros retornados por PGlite no teste novo; correção somente da fixture. Build/typecheck, geração/validação Prisma e UI autenticada local de criação/edição passaram. Nenhum teste de concorrência entre processos PostgreSQL, Supabase externo ou dispositivo móvel novo. Prévia em memória não grava dados reais. Não houve commit/push, migração online ou publicação; validação humana pendente.

## Cadastro sem trancamento inicial — 11/12/2026

Revisão pelo Codex: seletor e aviso condicionados à existência de aluno; payload do cadastro fixa ativo, enquanto edição mantém situação escolhida. Não houve mudança no contrato da API, permissões, histórico ou estrutura do banco. Build/typecheck aprovados e renderização estática confirmou seletor ausente no novo cadastro e seleção preservada para ativo/inativo na edição. Esse teste não comprova navegação visual nem gravação online. Mudança local aguardando validação; sem commit/push/deploy.

## Preparação VPS/Coolify — 10/12/2026

Revisão pelo Codex: Dockerfile separa build, dependências/runtime e ferramenta de migração; arquivos privados/QA/portfólio excluídos do contexto. Runtime sem root, login normal e seed desligado, guard exige conexão PostgreSQL e origem HTTPS. Compose não instala PostgreSQL, não publica portas de host e isola Python em rede interna; banco segue no Supabase. Migrador é arquivo separado, não serviço automático. Healthcheck do Node comprova somente liveness/frontend, sem afirmar banco disponível.

Correções transitivas do mesmo major substituíram cross-spawn/effect vulneráveis, com Prisma generate/validate e build aprovados depois. Nova suíte: 370 TS, cinco inicializador e 15 Python aprovados. Compose 5.8.1 validou configuração sem daemon; auditoria de produção final zero. Sem build/run de imagem por ausência de Engine, teste de proxy/HTTPS, revisão humana ou integração externa inventada. Domínio real informado só entrou em documentação; consulta DNS não trouxe resolução, sem alteração externa. Aguardar validação para commits coesos da API/biblioteca e infraestrutura, sem incluir portfólio ou executar deploy/migração automaticamente.

## Biblioteca sem escolha de armazenamento — complemento de 10/12/2026

Revisão pelo Codex: normalização/seleção de origem saiu das rotas e foi centralizada no contrato de provedores. Implementações registradas no servidor; protocolos/hosts desconhecidos recusados; sem modo simulado exposto no aplicativo real. Referência drive:// existente pode ser editada sem exigir nova URL externa. Identidade, permissões e catálogo não dependem do provedor; chamadas de player/reprodução só ocorrem após autorização. Publicação transacional e consultas autenticadas ligadas à fila, sem timers ou inferência de pagamento/leitura.

Nova execução completa com 370 testes aprovados e build completo aprovado. Cinco provas HTTP verificam dois provedores de QA, falta de configuração, falha antes da gravação, aviso idempotente, Estou ciente e chegada da data por consulta autenticada. Adaptadores anteriores continuam cobertos pela suíte existente. Sem revisão humana inventada, teste real de armazenamento ou nova prova visual/concorrência externa. Limites registrados: serviço escolhido ainda pode exigir adaptador/configuração, transferência de arquivos, teste real e definição separada de Pix. Conjunto ampliado não commitado/publicado.

## API Prisma de técnicas — 10/12/2026

Revisão pelo Codex: métodos ausentes implementados efetivamente, sem stubs, tipos opcionais ou supressão dos erros TypeScript. Mesmos critérios SQLite, lock compartilhado com exclusão, conflito não reabre fila processada e toda falha de persistência desfaz o lote. Migração aditiva corresponde ao schema e protege tabela interna por RLS/revogação; mantém vídeos antigos sem notificações retroativas. Rotas continuam no fluxo anterior para manter o escopo do passo 1.

Verificações novas: Prisma generate/validate, build completo e 365 testes aprovados. Sete testes Prisma/pg/PGlite verificam SQL histórico, acesso negado aos papéis públicos, autoria/destinatário, publicação futura/desativada, idempotência, rollback com trigger de falha e exclusão. Dependências de QA declaradas explicitamente com as versões do lock existente. Sem evidência externa de Supabase, concorrência entre processos ou inspeção visual nova. Sem revisão humana inventada; entrega aguardando validação antes de commit/push.

## Revisão do catálogo personalizável — 06/12/2026

Revisão feita pelo Codex, sem revisão humana externa nem subagentes. Conferidos autorização administrativa/CSRF, regras por idade sem ambiguidade, data de aniversário, mudanças de assinatura, proteção contra exclusão de faixa histórica, atualização transacional do nome e manutenção de snapshots. Metadados de grau independentes do nome evitam alterar limites da preta por renomeação; migração conserva limites maiores legados. Sem meta de aulas não libera promoção; nenhuma alteração rebaixa ou promove automaticamente.

Revisão React: hooks no nível superior, efeitos com descarte de resposta após unmount, busca de categorias/faixas em paralelo, keys por IDs estáveis, formulários com labels/disabled/busy, erros visíveis e retry para leitura de regras. Dialogs usam o componente acessível existente; confirmações para exclusão e layout flex com quebra em celular. Testes HTTP/migração e navegador com persistência fictícia passaram; a checagem global da API continua reprovada exclusivamente pelos dois erros antigos de vídeos, explicitados na entrega.

Limitações: PostgreSQL tem migração/constraints/FKs/índices/RLS preparados e schema validado; não executado nem auditado em um banco externo. Nomes completos de faixas continuam únicos globalmente por compatibilidade do modelo Aluno.faixa e consultas existentes. Intervalos de categorias podem se sobrepor (professor escolhe a faixa); intervalos de regras da mesma faixa não. Categorias existentes não recebem limites presumidos. Posteriormente o usuário autorizou retirar Ordem de exibição e commitar fotos. Revisão adicional: o campo saiu dos dois formulários; o servidor acrescenta novos itens ao final sem reordenar antigos, inclusive em criações concorrentes. Fotos recebem commit próprio; portfólio permanece fora.

## Revisão de fotos nos confirmados — 06/12/2026

Revisão pelo Codex do DTO/projeção e dos três componentes TSX afetados: AvatarFoto existente reutilizado, sem novas consultas de metadados ou hooks no disclosure; loading lazy e fallback já existentes; linha flexível com nome quebrável e avatar fixo em coluna única. URL emitida pelo servidor é relativa e autenticada. Seu identificador interno serve à referência da foto; não se alega ausência absoluta de identificadores. Contatos e marcações detalhadas de terceiros seguem fora da projeção.

344 testes e build web aprovados; nova cobertura HTTP confirma leitura autenticada, minimização e remoção da foto. Duas pendências anteriores no typecheck da API permanecem fora do escopo. Chrome com fixtures em desktop/390px confirmou disclosure e geometria dos avatares nos dois perfis; captura móvel inspecionada. Sem revisão humana inventada, teste de PostgreSQL externo ou gravação em ambiente real. Sem commit/publicação até validação específica.

## Revisão do checkpoint autorizado — 05/12/2026

Revisão pelo Codex do conjunto local solicitado para sincronização: menus, Treinos, agenda automática transacional, matrículas, testes, migrações e documentação. Nenhuma nova funcionalidade implementada nessa etapa. Seleção explícita dos arquivos do Tatame, índice inicialmente vazio, remoto sem divergência e varredura de padrões de credenciais sem ocorrências. Materiais de portfólio e arquivos locais privados excluídos. Preservada a ordem das migrações SQLite 22/23/24.

Executados agora 343 testes, build web e validação Prisma com sucesso. Build da API continua com somente duas pendências anteriores dos métodos Prisma de comunicados de vídeos. O commit é checkpoint de trabalho com limitação declarada, não atestado de prontidão para produção. Sem teste externo, revisão humana inventada, nova renderização do PDF ou alteração de dados/hospedagem. O pedido de sincronização autoriza preservar o rascunho pausado, não retomá-lo ou ocultar seus erros.

## Revisão de matrículas — 05/12/2026

Código e documentação produzidos pelo Codex a partir dos pedidos e da escolha explícita do proprietário. Revistos transação cadastro/evento, concorrência/reenvios, tipos restritos, data de São Paulo, preservação de históricos sem backfill, autorização administrativa e exposição somente de agregados. Estados de aluno mantidos no contrato; rótulos de turmas preservados. Referência imutável conserva deduplicação se a exclusão de um cadastro for permitida. Entradas continuam dependentes dos cadastros mantidos, limitação documentada.

343 testes locais aprovados, incluindo 11 novos; interface compilada, Prisma validado/gerado. Chrome com dados fictícios conferiu largura desktop/390px, ausência de overflow da página, tabela, mudança de ano e falha/retentativa; capturas revisadas. Typecheck global da API mantém somente duas pendências anteriores da automação de vídeos pausada. Sem validação PostgreSQL externa, mudança de banco online ou autoria/revisão humana inventada. Código anterior preservado; aguardando validação do proprietário, sem commit/push/publicação.

## Revisão da seleção aprovada de confirmados — 30/11/2026

Conjunto isolado mantém a navegação e a publicação de aulas da base 502649d, acrescentando somente Confirmados. Portal expõe nome em treinos atuais/futuros não cancelados; contatos, IDs e marcações individuais de terceiros ficam fora da projeção. Regra compartilhada inclui check-in/presença sem duplicação, exclui ausências e previsão isolada. Painel nativo inicia recolhido, expande/recolhe por acionador e lista nomes em coluna única com limite de altura/rolagem. Nenhuma nova migração, permissão administrativa ou consulta periódica adicionada.

Nova validação da seleção: 322 testes aprovados, typecheck API/web e build Vite aprovados. Código/estilos da agenda automática e menu compacto, além da interface Prisma incompleta de vídeos, foram excluídos sem alterar a árvore local do proprietário. Não houve nova validação interativa nem PostgreSQL externo. A aprovação visual é a manifestação do usuário, não uma conferência de navegador feita pelo Codex nesta seleção.

## Lista compartilhada de confirmados — 30/11/2026

Validação executada: 332 testes, compilação web e conferência estática do disclosure passaram. Renderização verificou resumo/nomes, início recolhido, lista vazia e informação indisponível distinta de zero. O erro anterior da API referente a saveVideoTecnica/processarComunicadosTecnicas permanece; sem novos erros TypeScript observados além desses dois. Resultado não equivale a validação interativa ou externa.

Revisados exposição mínima e escopo autorizado: usuário escolheu visibilidade para alunos/professores. Projeção do aluno contém só nome, preservando dados próprios e restrições existentes; sem histórico nominal de terceiros em aulas passadas/canceladas. Seleção é compartilhada, exclui ausências/previstos e não duplica check-in com presença. Componente usa details/summary, lista semântica, foco visível, nomes escapados pelo React e estado de indisponibilidade separado de vazio. Sem novo efeito, pedido, contador persistido ou polling. Checklist React aplicado; nenhuma alteração de autenticação ou função bancária. Conferência de navegador e PostgreSQL externo não executadas nesta rodada.

## Recorrência automática da grade — 30/11/2026

Revisados limite de 60 dias, datas civis em São Paulo, ausência de backfill passado, idempotência por horário/data e preservação de cancelamento manual. Planejamento compartilhado evita divergência entre adaptadores; gravação de turma e agenda reverte em conjunto. PostgreSQL serializa edições/criações/reconciliação pelo mesmo advisory lock e trava aulas futuras antes de consultar participação. Nenhuma política RLS, credencial, permissão ou schema público novo foi criado; apenas coluna com padrão falso. Encontros com atividade ou ajustes individuais são preservados; alteração da grade não move reservas.

Checklist React: formulário de publicação removido junto de estado/ícone obsoletos, callbacks de agenda/grade preservados, sem novo efeito de navegação. 327 testes locais, build web, schema Prisma e renderização estática passaram. Typecheck da API acusa exclusivamente as duas implementações Prisma pendentes da tarefa de vídeos já pausada; não foram corrigidas por esta entrega. PostgreSQL, disponibilidade online e layout em navegador não foram validados externamente. Migração 22 existente foi preservada e precisa ser tratada explicitamente na seleção de um futuro commit, sem incorporar automaticamente a implementação de vídeos incompleta.

## Treinos com agenda e configuração interna — 30/11/2026

Aplicado checklist React: item ativo derivado, navegação em callbacks de evento, sem novo efeito/consulta/estado de sincronização; ícone importado estaticamente; botões nativos e aria-current nas duas navegações. Grade continua exigindo turmas/alunos; agenda exige aulas/turmas, sem acoplar nova falha de consulta à agenda. A chamada permanece no cartão, e a estrutura de turma/encontro é preservada. Compilação web, 27 testes existentes e conferência estática de renderização passaram. Essa conferência não executa cliques, layout responsivo ou permissões no navegador; validação visual ainda pendente. Nenhuma alteração de API/banco ou retomada de vídeos.

## Menu compacto do aluno — 30/11/2026

Revisão local de StudentPortal e CSS: navegação preserva as mesmas condições do bloqueio financeiro, destinos e contador; disclosure nativo começa fechado, tem associação ao painel e retorno de foco por Escape/seleção. Clique e foco fora recolhem o painel; ouvintes são removidos ao desmontar. Em telas estreitas, rótulos continuam acessíveis quando o texto visual é substituído pelo ícone. Alteração não afeta API, banco, autenticação ou regras de presença. Build web final (TypeScript da interface e Vite) e git diff --check aprovados; conferência visual/interativa não concluída por interrupção do controle de navegador. Não há resultados de teste de navegador aprovados para este incremento. Código de vídeos anterior permanece pausado e não foi corrigido ou validado por esta tarefa.

## Conferência final da cidade publicada — 24/11/2026

Commit aprovado `fd05301` enviado; DDL aditivo aplicado com checksum conferido, históricos preservados por hash, RLS mantida e novos campos null. Pacote final contém exatamente 180 fontes aprovadas, sem segredos/fixtures/portfólio. Publicação Production/gru1 READY e alias diário correto. Ambos os acessos e bloqueios HTTP passaram na nova versão. Navegador confirmou required=false, limite 80 e campos vazios em grade/extra, fechando sem salvar. O teste de escrita sintética externa foi rejeitado pela revisão automática, não executado; cobertura de escrita permanece local. Advisor somente informativo para RLS sem políticas, conforme arquitetura privada. Nenhuma política permissiva adicionada. [Evidências](ACESSO_DEMONSTRACAO.md#cidade-publicada-e-conferida).

## Acesso direto de demonstração — 24/11/2026

Publicação com a mesma fonte aprovada, 177 hashes conferidos e sem novo código na primeira liberação direta. Revisados alvo de variáveis, origem HTTPS, proteção Standard em vez de desativação global, permanência de login/roles e ausência de bypass. Testes HTTP reais passaram para página pública, dados 401, aluno 403, professor 200, origem estrangeira 403, configuração inicial remota bloqueada e logout. Cookie Secure/HttpOnly/SameSite=Strict conferido. Ambas as URLs geradas redirecionam à Vercel sem sessão. Navegador estreito confirmou professor e aluno. Limite por processo continua uma limitação conhecida; não afirmar auditoria completa nem prontidão para dados reais. A inclusão da cidade já apresentada foi aprovada em seguida.

## Cidade opcional — 24/11/2026

Revisados normalização de vazio/null, limite de 80 caracteres na API e interface, preservação de IDs dos horários, cidade no agrupamento de dias, snapshot de aula e conflito em reenvio de personalizada com outra cidade. Migração aditiva não reescreve os dados anteriores. O componente de etiqueta é compartilhado, tem rótulo acessível e não renderiza vazio; campos têm rótulos e não exigem preenchimento. Checklist React da Vercel aplicado: sem novos efeitos, consultas ou estado derivado redundante.

Execuções novas: build/typecheck, 311 testes TypeScript (zero falhas) e validação Prisma aprovados. A primeira suíte encontrou seis expectativas de snapshots antigos incompatíveis com as novas colunas null; corrigidas para comparar as colunas originais, com teste novo verificando explicitamente cidade null e migração idempotente. Quatro testes novos de API/migração cobrem persistência, limites, extras, snapshot, consulta autenticada do aluno e bloqueio de escrita por aluno; um teste novo do helper cobre cidades diferentes e remoção independente.

Navegador real com SQLite em memória: grade com São João, Aguaí e campo vazio; edição apagando uma cidade salvou com sucesso e manteve a outra; aula publicada manteve a cidade anterior. Portal do aluno exibiu duas etiquetas e nenhuma na aula sem cidade; tela estreita com clientWidth/scrollWidth iguais a 417 px. Capturas em screenshots/cidade-opcional-*.jpg; viewport restaurado. Não foi teste em aparelho físico. Python, Drive, mensagens, Supabase e versão online não foram retestados neste incremento.

## Revisão do conjunto atualizado — 24/11/2026

Revisado o conjunto pendente do sistema após autorização explícita para atualização, commit e publicação de teste. Testes executados nesta rodada: 306 TypeScript, 15 Python, cinco de configuração/conexão, build/typecheck e schema Prisma, todos aprovados. A revisão considera controles de sessão e papéis, cotas na data da aula, cancelamento por ID para não apagar nova reserva, transações de bolsa/cobrança e snapshots de graduação. Arquivos privados e portfólio excluídos da seleção. A disponibilidade do Drive real e a entrega de mensagens não são comprovadas por testes simulados. A conferência externa desta versão ainda será registrada após a publicação.

Conferência externa concluída: 177 fontes do pacote final iguais ao commit `9ba3873`, READY/Preview/gru1, alias diário correto, SSO global preservado e migração aditiva com RLS/contagens preservados. Dois logins, refresh, saída e limites de papéis passaram no navegador; novas telas e seleção de semana conferidas em leitura, sem criar dados de negócio. As duas capturas finais não mostram senhas. Runtime consultado sem entradas error/fatal na janela de dez minutos. Advisors continuaram apenas com o INFO preexistente de 35 tabelas com RLS sem políticas, coerente com dados privados acessados pelo backend: [descrição do aviso](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy). Não foi alegada validação externa de check-in futuro, bolsa com cobrança real, Drive, Pix, WhatsApp ou instalação em aparelho físico nesta rodada; esses limites não substituem os testes locais aprovados.

## Publicação e limite da validação externa — 23/11/2026

Conferidos pacote derivado só de `18ce58e`, 167 hashes remotos idênticos, READY/Preview/gru1, alias fixo e APP_ORIGIN. Segredos continuam em Preview, e origem de recuperação segue o endereço configurado. Banco foi retomado com dados/migrações preservados. A ferramenta de teste da CLI criou bypass persistente; após rejeição da revisão automática, a credencial foi revogada por API, sem regeneração. Consulta confirmou `all` e zero bypasses; navegação anônima exige autenticação.

Após o proprietário autenticar a aba in-app, os dois logins passaram no endereço fixo. Verificados carregamento dos dados, sessão após atualizar, bloqueio do aluno na rota administrativa, exigência de login após sair e consulta administrativa da ficha/histórico recolhido. O histórico estava vazio; este teste externo não comprova envio ou confirmação de mensagens, nem substitui os testes locais anteriores desses fluxos. Corrigidos arquivos privados que continham senhas antigas usando os registros atuais, sem mudar senhas do sistema. Capturas novas registradas. Não houve nova suíte local, e-mail, cobrança ou alteração de cadastro. Após esse resultado, o usuário aprovou o registro e as duas capturas para commit/push; as demais mudanças pendentes ficam fora da seleção.

## Revisão da seleção para commit — 22/11/2026

Separados trechos de arquivos que também continham alterações de bolsa, agenda, convites e graduação. A cópia isolada contém somente HEAD mais os comunicados aprovados; usa seu próprio pacote compartilhado. Build/typecheck e suíte de 295 testes passaram nessa seleção, após corrigir um vínculo de dependências inicialmente negado pelo ambiente. A consulta administrativa continua limitada a nome/perfil do destinatário, com primeira confirmação preservada. Sem migração, segredos, artefatos privados ou publicação. A aprovação do usuário para commit/push foi explícita.

## Terminologia de Comunicados — 22/11/2026

Revisados o nome da área e os links entre os documentos do futuro fluxo de vídeo com Pix: usar **Comunicados**. Registros históricos de falas anteriores foram preservados. Nenhuma alteração na aplicação ou integração; verificação limitada ao diff documental.

## Registro futuro de vídeo com Pix — 22/11/2026

Conferida a separação entre o pedido adiado e o que existe: hoje há contratação/liberação manual; aviso de novo vídeo com Pix e liberação automática continuam planejados. O registro exige confirmação do provedor vinculada ao aluno e evita tratar abertura do Pix como pagamento. Preço e modelo não foram inferidos da captura. Nesta rodada houve somente documentação, sem testes, build ou validação externa. Sem commit/push.

## Recolhimento do histórico — 22/11/2026

Revisado uso de `details`/`summary` nativos somente no modo de consulta da ficha, preservando o fluxo de confirmação do portal. Totais continuam vindos da mesma consulta e o estado de erro permanece acessível. Títulos longos têm quebra; o estado não depende apenas de cor. Build/typecheck aprovado. Navegador confirmou histórico fechado inicialmente, expansão individual, datas preservadas, atualização mantendo expansão e fechamento pelo teclado. Sem mudança na API, banco ou permissões. Não foi alegada nova execução dos 22 testes HTTP da entrega anterior. Captura fictícia registrada; commit/push pendentes de validação.

## Consulta administrativa de leitura — 22/11/2026

Revisados modo de consulta sem ações de envio/exclusão/ciência, chave por aluno, uso do contrato protegido existente e projeção limitada a nome/perfil do destinatário. Nenhum campo sensível de `Usuario` é espalhado na resposta. Primeiro horário de confirmação é conservado; abrir a caixa não grava leitura. Build/typecheck e 22 testes HTTP passaram; teste novo cobre status antes/depois, mesmo horário em repetição, histórico preservado, isolamento por aluno e bloqueios 401/403. Teste familiar ampliado confere a conta responsável no histórico administrativo. No navegador com SQLite em memória, confirmado o fluxo aluno → Estou ciente → ficha administrativa com horário. Captura fictícia registrada. Não houve teste PostgreSQL externo ou publicação nesta entrega. Sem commit/push.

## Histórico por aluno — 22/11/2026

Revisado que a listagem mantém mensagens confirmadas, a API conserva a primeira resposta e o contador considera somente pendências. A data de confirmação usa `respondidoEm`, sem fabricar horário para histórico legado sem esse valor. Datas exibidas em São Paulo. Build/typecheck passou nesta rodada; navegador com dados fictícios confirmou datas, redução de contador somente após salvar, permanência dos recados após nova consulta e tratamento de erros. Não foi repetida a suíte HTTP nem validado banco externo nesta rodada. Sem commit/push.

## Destaque dos comunicados — 20/11/2026

Revisado o compartilhamento de consulta entre banner, contador e lista, sem busca duplicada ao abrir a aba. Pendências são retiradas após resposta da API; falhas mantêm os dados carregados. Confirmar não apaga o histórico. Base de acesso e montagem por dependente preservam o isolamento familiar existente. Build/typecheck passou; navegador com dados fictícios aprovou contador, foco, ordem, falha e sucesso de confirmação, histórico, troca de contexto, bloqueio financeiro e falha de consulta. Passaram 17 testes HTTP de acesso familiar e quatro de comunicados coletivos nesta rodada. Não houve conferência externa em Supabase ou publicação. Sem commit/push antes da validação do usuário.

## Bolsa de mensalidade

O teste SQLite de migração confirmou o padrão pagante e a preservação integral das mensalidades anteriores. O teste HTTP cobriu bloqueio de novas cobranças, pausa, preservação da receita recebida, check-in e retorno das pendências ao retirar a bolsa. O Chrome confirmou o cadastro, a exclusão do bolsista do seletor de cobrança, a consulta da cobrança pausada e o indicador. A suíte local teve 305 testes aprovados. O esquema Prisma foi validado. A migração PostgreSQL permanece sem aplicação externa.

## Horário extra com check-in

O teste HTTP publicou horários fora da grade para hoje e amanhã, autenticou o aluno, registrou os dois check-ins e confirmou a presença do encontro do dia na chamada. A grade foi comparada antes e depois. A UI usa as mesmas permissões e cotas da agenda existente. Build e 303 testes locais passaram.

## Treinos por data e Google Drive privado

O teste HTTP publicou um treino numa quinta-feira fora da grade, repetiu a publicação sem criar outra aula, protegeu os registros de participação e verificou a grade após excluir o treino. O teste do player confirmou o bloqueio de sessão sem liberação, a revalidação depois da revogação, a ausência do ID do Drive no catálogo e a entrega de intervalos com limite de 4 MiB. A conta de serviço e a validação de pasta foram testadas com respostas simuladas. Build, 302 testes locais e verificação dos componentes no Chrome passaram. Google Drive e PostgreSQL hospedados não foram alterados.

## Recuperação de senha e histórico de graduação

A verificação HTTP local confirmou que contas ativas não recebem novo convite administrativo, tokens anteriores de redefinição deixam de funcionar e a ativação de novas contas continua funcionando. A alteração de contato familiar preserva a conta já ativada. Os testes de graduação conferiram a recuperação dos valores anteriores ao ajuste e a contagem da faixa concluída após marcar aulas na faixa nova. A suíte local teve 298 testes aprovados e o build passou.

## Atalho para link de teste — 15/11/2026

Foram simulados a escolha da prévia mais recente com a produção fora da seleção, uma nova prévia ainda em construção, um link vencido e a indisponibilidade do login. A validação com a conta do proprietário identificou que o invólucro `.cmd` da CLI separava a consulta no `&` e que a Vercel manteve um link já vencido. A chamada direta ao Node preservou os argumentos. Após revogar o link vencido da prévia, o atalho gerou e validou um link real e o copiou.

A validação simulada do armazenamento local confirmou a reutilização sem chamada de escrita, a revogação restrita ao link vencido registrado pelo atalho e a recusa de substituir um link desconhecido. A chave de compartilhamento é criptografada para o usuário atual do Windows e guardada em `.test-output`, fora do Git.

## Seleção de dia na agenda — 15/11/2026

A faixa compartilhada é calculada a partir da segunda-feira da data selecionada. As setas verificam os limites da data de destino. O teste do componente no Chrome confirmou a posição da seleção, o indicador de aula, a virada de mês e ano, os limites, o filtro vazio e o botão **Hoje**. O build e os 297 testes locais passaram.

## Chamada em lote

A revisão cobriu reenvio da confirmação, check-ins cancelados ou de outra aula e marcações já registradas. A verificação HTTP passou com SQLite em memória. O caminho PostgreSQL foi verificado pelo TypeScript e ainda aguarda execução em ambiente de testes.

## Cancelamento de check-in pelo aluno — 07/11/2026

A remoção administrativa registra ausência. O cancelamento pelo aluno tem uma operação própria e só retira o aviso pendente. A rota recebe o ID do check-in para proteger uma nova reserva contra reenvio do cancelamento anterior. A suíte local e o build passaram.

## Check-in antecipado — 07/11/2026

A revisão identificou que remover a trava de data faria o check-in futuro consultar a cota do dia do pedido. O servidor e o portal passaram a usar os períodos da aula. O teste de regressão enche as cotas atuais, agenda um treino no próximo mês e verifica que a gestão vê o check-in antes de poder marcar presença. A suíte local passou com 294 testes e o build passou. A verificação HTTP usou SQLite em memória.

## Senhas comuns e recuperação por e-mail — 05/11/2026

Testada a separação entre tokens de convite e recuperação, o bloqueio de senha comum, a resposta genérica, a deduplicação de pedidos simultâneos, a recusa de link expirado ou ligado a e-mail anterior e a troca concorrente com um único aceite. A suíte passou com 291 testes e o navegador abriu o formulário pelo link simulado. A verificação de migração foi feita no SQLite e por validação do schema Prisma. A entrega real e a execução da migração no PostgreSQL hospedado ainda precisam ser validadas. A lista de senhas é local e cobre exemplos comuns. [Fluxo e configuração](ACESSO_ALUNO.md).

## Mínimo de senha — 05/11/2026

Uma constante compartilhada define o mínimo de oito caracteres na interface e na API. O build e 45 testes de autenticação e acesso familiar passaram. Os testes cobrem a recusa de sete caracteres e o aceite de oito na criação da conta e na ativação por convite. O NIST indica 15 caracteres quando a senha é o único fator de autenticação e admite oito com autenticação multifator. [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html#passwordver).

## Excluir comunicado — 05/11/2026

O botão usa confirmação e aparece na gestão. Os dois repositórios removem os vínculos e as mensagens em uma transação. O build passou após ajustar a consulta à versão do Prisma. Os 21 testes direcionados passaram em SQLite, incluindo permissão, escopo da remoção e rollback em caso de falha. O navegador local confirmou o cancelamento e que as mensagens excluídas saíram da caixa de entrada do aluno fictício. A operação de exclusão no PostgreSQL publicado fica para validação na prévia.

## Simplificar comunicados — 05/11/2026

Os dois formulários usam o tipo `aviso` internamente. As telas filtram pedidos de autorização antigos para manter o histórico no banco. A aba do aluno e do responsável passou a se chamar **Comunicados**. Build aprovado. No navegador local, os envios individual e coletivo chegaram ao aluno fictício, a confirmação **Estou ciente** foi registrada e o pedido antigo ficou fora da lista.

## Clique fora da ficha — 05/11/2026

O fechamento anterior dependia das coordenadas do clique no diálogo. A ficha agora tem uma camada clicável em volta do painel rolável. O teste no navegador também revelou que Esc no formulário de graduação fechava a ficha. O tratamento agora aplica Esc somente à janela que recebeu o evento. O build passou. No navegador local, foram conferidos o clique fora após rolar, o retorno ao topo ao reabrir, o clique interno, o botão de fechar e Esc na janela sobreposta. A tela estreita foi simulada com dados fictícios.

## Ficha e graus de graduação — 05/11/2026

O seletor dependia dos graus previamente gravados, por isso as 120 aulas não preenchiam a lista. A revisão separou os dados de frequência da graduação registrada e manteve a escrita no servidor na mesma transação da ficha. A suíte passou com 288 testes e o build passou. No navegador local com dados fictícios, foram conferidas as opções de branca antiga, infantil, juvenil, marrom e preta, o salvamento do 6º grau e a seleção persistida ao reabrir. Também foi conferido o fechamento pelo fundo e a reabertura da ficha no topo.

## Acesso de menores simplificado — 05/11/2026

Prévia para validação: [Tatame brasileiro](https://tatame-homologacao-bomdkv0wn-cleiton-pirola.vercel.app), deployment `dpl_F43wMCTdb1PS9pp6NTq8nfgWi6vF`, READY, staging, gru1. SSO global mantido; sem links de compartilhamento. Os testes visuais são locais, não um login automatizado nessa publicação. O usuário valida esta entrega antes do commit ou da troca definitiva do banco.

Menores: checkbox Possui celular visível. Desmarcado mostra e exige responsável para aulas/check-ins; marcado oculta os controles familiares e permite acesso próprio, sem exigir responsável. Adultos não exibem o bloco. Vínculos anteriores viram contato sem acesso ao aluno, preservando histórico e outros dependentes. Sem migração. 287 testes, build/typecheck e QA visual com dados fictícios em memória aprovados. Sem commit/push; prévia protegida READY, sem troca definitiva do banco. Detectada diferença entre booleano nativo e 0/1 bruto do SQLite no verificador de acesso; normalização corrigida e suíte repetida. Novo teste respeita o valor true omitido pelo contrato legado. Teste preexistente de foto/ranking fixava aula de outubro mas consultava o mês atual: passou a consultar explicitamente outubro, sem alterar produto. A execução interrompida por limite da revisão automática não foi contada como teste executado; retomada em05/11 passou. Revisão React: hooks antes de retornos, requisição familiar só para menor, campos ocultos desmontados e checkbox com rótulo acessível. [Regras e evidências](RESPONSAVEIS.md).

## Conexão e API brasileiras verificadas — 04/11/2026

Conexão privada brasileira validada com TLS verify-full. Leitura Prisma das 33 tabelas de domínio e 24 verificações HTTP em cada pooler (5432 e 6543), total 48 aprovações, com login professor/aluno e permissões. Dados fictícios e sessões de teste desfeitos por rollback; 34 tabelas/82 registros reconferidos sem divergências. Aplicação publicada e banco original preservados. Navegador, Python e prévia Vercel brasileira não testados nesta rodada. Sem deploy, commit ou push. Corrigido erro do verificador privado: pg_stat_ssl mede o backend atrás do pooler; passou a conferir TLSSocket autorizado/criptografado do cliente, preservando verificação de certificado/hostname. A credencial atual foi aceita; não classificar a falha de medição como nova senha inválida. [Evidências e limites](REGIOES.md).

## Cópia brasileira conferida — 04/11/2026

Cópia autorizada e concluída no Supabase tatame-homologacao-br (sa-east-1). Comparadas 34 tabelas e 82 registros por quantidade e hash de conteúdo tipado, incluindo os 19 registros do histórico Prisma; destino e releitura da origem sem divergências. Corrigida a precisão de microssegundos nas datas técnicas do histórico durante a conferência. RLS mantida nas 34 tabelas, zero políticas públicas e zero restrições não validadas. A aplicação continua em iad1 usando o banco original us-east-1, preservado. Conexão brasileira e API local posteriormente verificadas; troca publicada ainda pendente. Sem deploy, commit ou push. [Evidências e próximos passos](REGIOES.md).


## Refresh e prévia de segurança —01/11/2026

Condição inicial do AuthGate foi revisada: state=null não indica falha. Corrigida apresentação do botão sem alterar autenticação, senha ou permissões. QA local controlada3355 comprovou carregamento sem botão,503 com botão e recuperação pelo clique. Build/typecheck aprovados. Fontes da publicação anterior recompostas por hash porque a ferramenta de leitura de arquivos Vercel truncava base64; conteúdo incompleto foi rejeitado, não publicado. Ensaios da cópia inicial falharam por auxiliar de teste ausente; incluído somente no overlay local,279 testes passaram. Primeira criação remota recusou target preview; usada nomenclatura staging aceita pela API, sem Production. Código de segurança comitado; correção visual/documentação aguarda validação.

## Revisão da correção de dependências —31/10/2026

Conferidos npm audit e comunicados dos mantenedores. Corrigidas quatro bibliotecas dentro das versões compatíveis. A IA acrescentou teste de requisição comprimida inválida; a primeira execução identificou resposta500, corrigida especificamente no tratamento de erros de descompressão400. A expectativa não foi relaxada. Auditoria completa sem alertas; suíte isolada228 e workspace285 aprovados, build/typecheck aprovados. Seleção do commit usa conteúdo isolado para não misturar Storage ou outras funcionalidades pendentes. Sem alegar auditoria completa ou atualização da Preview. [Evidências e limitações](SEGURANCA_DEPENDENCIAS.md).

## Revisão do Storage —31/10/2026

Validados limites/MIME dos buckets, autorização administrativa, dono da foto, comprovante HMAC de upload, usuário/caminho/tamanho e cabeçalho MP4, catálogo sem URLs e link temporário somente após autorização. Fotos antigas preservadas; falha no provedor mantém a anterior. Arquivos e bytes não são passados por SQL, e chave nunca chega ao cliente. SDK oficial fixado e lock atualizado. Teste de tamanho inicialmente falhou porque a fixture tinha acidentalmente24 bytes; mudada para23 para representar divergência real. Suíte final284 e build passaram. Revisão React: hooks incondicionais, inputs rotulados, fieldset bloqueado durante envio, andamento com role=status, upload no evento, sem SDK/segredo no bundle web. Limites: sem DRM/transcodificação, links válidos até expirar e possíveis objetos órfãos; ensaio remoto pendente. Não apresentar testes simulados como upload Supabase real.

## Acesso direto à homologação — 31/10/2026

A primeira tentativa de exceção foi recusada pela revisão automática por falta de autorização específica. Após confirmação explícita, a chamada foi aceita. Teste novo sem cookies comprovou acesso à página200 e bloqueio401 nas APIs privadas. Configuração do projeto reconferida: SSO global habilitado. Sem expiração automática para a exceção; não confundir com o prazo do link temporário anterior. Suíte278 é da etapa anterior, não foi reexecutada para esta mudança de configuração.

## Verificação final publicada — 31/10/2026

Encontrada incompatibilidade entre catálogo por categoria e enum legado de analyticsResponseSchema. Teste novo falhou antes da correção, passou após aceitar stringtrim1–80 e continuar recusando vazios/excesso. Suíte278 aprovada; aplicação reconstruída e chamada real ao Python com aluno fictício Adulto Faixa Branca aprovada, sem mascarar a falha com outro nome de faixa.

Preview final READY, perfis/auth401/403, cadastro/convite/ativação, turma/aula, check-in/chamada, presença persistida e cálculos externos conferidos. Navegador sem erros de console na prova, login/perfil/categoria/presença visíveis. Tokens de proteção/cookies e senhas gerados para fixtures mantidos em arquivos privados; não trocar por bypass global. Ferramenta de share genérica falhou em localizar deployment; endpoint específico com team/ID criou link temporário. RLS todas34 tabelas,0 tabelas antigas desprotegidas; advisors sóINFO sempolíticas públicas.62 registros anteriores integralmente preservados após testes. Não confundir essa prova com cobertura exaustiva de todos os planos/perfis ou IA externa ativada. Sem commit/push.

## Segurança19, certificado e primeiro build — 31/10/2026

Migração19 protegem somente acesso, sem alterar registros; backup/ensaio/rollback e comparação final aprovados. Leitura Prisma permanece; anon/authenticated não recebem dados das34 tabelas. Advisors restantes INFO sem políticas é negação pública intencional, não política permissiva.

Identificada referência de certificado do computador na conexão hospedada. Em vez de reduzir verificação TLS, certificado público validado foi incluído e apontado por referência estática newURL/readFileSync para rastreamento no bundle; prova real pooler6543/TLS aprovado. Novo teste e suíte277 aprovados. Primeiro buildServices rejeitou nodejs24.x; JSON Schema tinha aceitado string, mas isso não validava semântica do runtime. Corrigida autodetecção, publicação remota ainda em verificação. Fonte de upload exclui ambientes/bancos/testes; retornos vazios de upload sem erro são deduplicação, não exigir URLs. Não declarar teste online concluído apenas por upload ou build.

## Migrações externas11–18 — 31/10/2026

Revisados alvo privado/TLS, checksums aplicados, SQL pendente e preservação. Sem pg_dump disponível, gerada exportação lógica privada do schema public com dados/metadados; não chamar de backup integral do Supabase nem afirmar restauração testada. Ensaio transacional e rollback conferidos antes da aplicação real. Resultado:18 migrações/33 tabelas de domínio,20 tabelas anteriores integrais, antigos registros de faixas/graus e dois alunos/vínculos preservados. Oito faixas receberam alterações visuais previstas, por isso não afirmar que todas as tabelas tiveram hashes idênticos.

Verificação adicional inicial falhou ao comparar NULL do banco com campo omitido por limparSaldoNulo; ajustado somente o verificador e repetida leitura com sucesso. Onze modelos novos lidos via Prisma, vínculos e restrições validados; leitura pública não recebeu registros das tabelas novas. Nenhuma alteração de cadastro para fazer o teste passar. Advisors apontaram ausência de políticas nas11 novas (negação pública intencional) e search_path mutável da função antiga; SQL também confirmou23 tabelas anteriores sem RLS. Migração18 protege apenas as11 novas do conjunto; correção das antigas preparada em SEGURANCA_HOMOLOGACAO.md para aprovação separada. Sem teste HTTP de exposição da Data API, não afirmar vazamento. Sem nova execução dos276 testes locais, deploy, commit/push ou testes de login externo nesta operação.

## Técnicas semanais — 31/10/2026

Revisada autorização no servidor, sem expor URL no catálogo; aluno/dependente derivados de sessão/vínculo; não confiar em IDs enviados pelo cliente. Testes confirmam que acesso de um aluno não beneficia outro, responsável não acessa cadastro não vinculado e aluno não se libera. Ativação, validade inclusive, publicação e data verificadas na entrega do link. Validação recusa protocolos/hosts disfarçados/playlists; React renderiza descrições como texto, links abrem com noopener/noreferrer. Revisão React verificou estados, limpeza de efeitos/AbortController, campos rotulados e ausência de importação de módulos privados no cliente.

276 testes aprovados, build/typecheck e Prisma gerado/validado; teste de migração verifica preservação e ausência de cobranças/liberações iniciais. Capturas de QA fictícia comprovam cadastro, bloqueio e entrega do link após liberação. Ajustada apenas a origem da QA após falha visual403. Não há prova de reprodução de vídeo real nem execução PostgreSQL da migração18. Links recebidos podem ser repassados; proteção no provedor, pagamentos automáticos, histórico financeiro, repasses e isolamento de várias academias permanecem futuros. Não declarar monetização completa implementada. Guia TECNICAS.md.

## Preparação de hospedagem — 31/10/2026

Revisada separação web/API/Python, origem HTTPS exata, cookie seguro, autenticação obrigatória e recusa de fallback SQLite/seed/administrador local. Atalho transforma a conexão privada em Transaction pooler sem mudar o Session pooler original nem enfraquecer TLS; valida o projeto/destino e não mostra credenciais. Testes usam valores fictícios, sem chamadas ao banco externo. A configuração foi comparada com documentação/JSON Schema atuais porque Services está em beta; esquemas não comprovam build remoto. Acesso do plugin ao espaço exigiu autorização adicional do usuário e foi confirmado depois dela. Dez migrações remotas existentes foram verificadas por SELECT, sem confundir versão do motor PostgreSQL com versão do schema do Tatame.

Resultados novos: 270 testes TypeScript, dois do atalho, 15 Python, typecheck e build web aprovados. Proteção da Vercel preservada, sem deploy ou envio ao Git. Pendentes: variável privada, validação humana do conjunto, migrações 11–17 e teste completo do endereço publicado. Não declarar PostgreSQL, Python remoto ou sessões publicadas validados. [Guia](VERCEL_HOMOLOGACAO.md).

## Faixas/graus e fluxo de aulas por turma — 26/10/2026

Revisados vínculos por ID, normalização/unicidade, situação/inativação e proteção de exclusão. Texto de faixa mantido sincronizado para compatibilidade; grau antigo fica não informado. Migração 10 não reescreve anteriores. Validação de estrutura foi antecipada antes de migração consultar colunas legadas, mantendo mensagem clara/backup para schema desconhecido. SQLite protege associação por trigger e PostgreSQL por FK composta/check; renomeação tem transação e rollback testado. Perfil do aluno continua sem permissão de graduação.

Retirada de avulsas removeu criação/exclusão da interface, serviço, schema e repositório. Tipo persistido extra mantido para histórico. Testes de aulas foram reescritos para turma coringa e legado, e fixtures de chamada/analytics publicam por turma. Corrigidos remanescentes de JSX/linhas CRLF, expectativas de rota removida, adaptação da fixture que precisava respeitar turma/vínculos existentes e expectativas da migração 10. Uma substituição inicial também alterou a expectativa de revogar liberação na mesma linha de uma exclusão; foi corrigida para manter a regra 409 de liberação usada. A redução das falhas até a suíte verde foi conferida; não se declarou sucesso na primeira execução parcial.

Validação final: 206 TypeScript, 15 Python, 3 de configuração, build/typecheck e Prisma aprovados. SQLite e Supabase migraram com preservação de campos antigos de 20 tabelas; teste externo restrito, sem login/ativação, passou e foi limpo com hashes das 22 tabelas iguais ao início. Navegador confirmou faixa/grau/atribuição e publicação por turma sem botões de avulsas. Não há validação física em celular, regras de federação ou histórico completo de promoções. Usuário autorizou commit/envio após os testes; edição individual do nome da aula, pedida depois, permanece separada para validação.

## Edição de perfil e coerência do login — 26/10/2026

Revisados campos permitidos, identidade obtida da sessão, exclusividade entre Aluno/Usuario, reautenticação para e-mail, revogação de convites/outras sessões e transação com auditoria. Dados administrativos não são aceitos pelo schema. Permissões e credencial conferidas novamente na gravação para evitar alteração após troca de acesso ou senha. Eventos registram autor/campos, sem senha, token ou contatos anteriores. Nome em check-in/chamada antigo preservado como histórico; novos registros usam o cadastro atualizado. Endpoint/formulário de perfil é exclusivo do aluno com acesso próprio, inclusive menor; responsável permanece em consulta nessa área.

Nova suíte: 12 testes específicos aprovados; 195 TypeScript na suíte completa aprovados. Build detectou unknown passado a send na fixture, corrigido para Record<string,unknown>; build/typecheck depois aprovados. Navegador em memória validou formulário, salvamento de nome/telefone, cancelamento e edição em bloqueio financeiro. Ajustado o texto do bloqueio para não sugerir que todas as áreas de consulta estão indisponíveis. Troca de e-mail verificada pela API; campo de confirmação de senha no navegador permanece para validação humana. Python não repetido neste incremento.

Primeira prova no Supabase passou nas operações de perfil, concorrência, login novo e revogação, mas falhou na comparação integral: login executou sua limpeza preexistente de sessões expiradas, alterando Sessao; demais 19 tabelas permaneceram iguais. Repetição foi bloqueada pela revisão automática pelo risco de escrever fora dos IDs sintéticos. Alternativa realmente restrita retirou chamadas de login/ativação, manteve somente escritas/exclusões nos IDs gerados e foi executada com sucesso; hashes das 20 tabelas iguais ao início dessa nova prova após limpeza. Não foi contornado o bloqueio por execução indireta do mesmo teste, nem restaurada sessão expirada. Essa diferença está registrada em ACESSO_ALUNO.md e PROCESSO.md. Sem alteração de cadastro/histórico real, envio externo, migração ou commit/push. Conjunto aguarda validação humana.

## Horários extras opcionais — 26/10/2026

Revisão do formulário: controles de inclusão e remoção de extras ocultos no modo simples; somente grade visível participa de contagem, nome automático e envio. Rascunho oculto não é apagado ao alternar a opção e não mantém campos required escondidos bloqueando o envio. Edição com grade múltipla começa marcada para não apagar horários ao salvar sem mudança. Vínculos e IDs mantidos conferidos pela API após salvamento na interface. Mudanças de código limitadas a TurmasPage.tsx e CSS, sem migração ou alteração de autorização.

Build/typecheck e oito testes existentes de combinação aprovados nesta execução. Teste visual em memória confirmou criação simples, ativação, segundo intervalo, ocultação/restauração, edição e preservação dos cinco horários/vínculo; redução explícita a Seg/Qua 12h–13h com IDs existentes preservados e campo extra vazio excluído. Captura somente fictícia. Suíte completa/Python/Supabase não repetidos por não haver mudança nesses componentes. Documentação atualizada e pendências anteriores preservadas. Sem commit/push antes de validação.

## Planejamento de e-mail — 25/10/2026

Revisão documental separou três situações: e-mail cadastrado, convite gerado e entrega real ao destinatário. As duas primeiras existem; a terceira exige integração ainda não implementada. Registrados critérios de destinatário, endereço público, credenciais privadas, reenvio/idempotência, expiração/uso único e testes de falha/entrega. Mensagem ao provedor não será confundida com leitura, nem e-mail de pagamento com reconhecimento bancário. Nenhum envio externo foi executado. A primeira tentativa de patch falhou por usar um título diferente do arquivo de acesso; os arquivos foram conferidos, sem alteração parcial, e o patch corrigido. Verificação desta etapa limitada a documentação/links/diff; testes funcionais anteriores não reexecutados por não haver mudança de código. Conjunto aguarda validação; alterações pendentes anteriores preservadas.

## Acesso familiar — 25/10/2026

Revisão concentrou-se em separar identidade de aluno/usuário, evitar perfil administrativo para responsáveis, isolar cada dependente e preservar referências. Regras comuns geram plano aplicado em transação pelos dois repositórios. Check-in e resposta revalidam vínculo/idade dentro da gravação; UI não é a única barreira. Novos convites, revogação por troca de acesso, perda de permissão aos 18 e contato sem privilégio foram verificados. Mensagens mantêm destinatário original e primeira resposta; dados de histórico não são apagados.

Primeira execução da suíte dentro do sandbox encontrou EACCES para conexões HTTP locais e expectativas antigas de versão 8; os testes foram executados com permissão para loopback e as expectativas passaram a 9, conservando as comparações dos campos anteriores. Um teste novo esperava acessoPrincipal explícito, mas o normalizador mantém o formato legado omitindo defaults; a asserção passou a verificar o valor efetivo, sem remover a checagem de acesso. No teste visual, fill de data nativa não disparou mudança de React; a data foi inserida por teclado e o cadastro foi concluído. Corrigida exibição de data de comunicado para o fuso de São Paulo, pois fatiar ISO mostrava o dia UTC seguinte. Nenhum erro inicial foi relatado como sucesso.

Validação final: 183 testes TypeScript, 13 Python, 3 de configuração, build/typecheck e Prisma aprovados. Migração SQLite/Supabase v9 preservou 17 tabelas anteriores; rollback/FKs e todas as tabelas foram testados. Prova externa sintética e concorrente confirmou as operações familiares, foi repetida após checagem transacional da resposta e limpa com hashes de 20 tabelas idênticos. Capturas em RESPONSAVEIS.md contêm somente dados fictícios em memória. Não houve envio externo, teste físico de celular ou publicação pública. Limitações explícitas: um responsável operacional por aluno e um perfil por e-mail. Aguardando validação humana; sem commit/push.

## Registro futuro de WhatsApp — 25/10/2026

Alteração somente documental, conforme alternativa explícita do usuário. Código de aniversários seleciona ativos e gera texto interno; não foi encontrado módulo de envio WhatsApp no código/configuração de exemplo conferidos. Planejamento distingue homenagem já existente de envio externo ainda não implementado e registra preferências, telefone/fuso, prevenção de duplicação, registro de resultados e validação em destino autorizado. Sem executar mensagens ou automatismos e sem afirmar preço, política de provedor ou entrega real não conferidos. Links/diff verificados; testes funcionais anteriores não reexecutados para este registro. Sem commit/push.

## Aulas adicionais e débitos — 25/10/2026

Modelo/migração 8 aditivos: configuração singleton sem preço padrão e prazo 3, débito único por aula/aluno, condições financeiras congeladas, baixa com autor/data. API administrativa separada da consulta própria do aluno. Reserva exige confirmação explícita de preço/prazo vigentes, quota mensal esgotada no mês-alvo e aula válida; não cria presença. Confirmações concorrentes serializadas; check-in adicional excluído de cota regular. Atraso bloqueia novas reservas/check-ins, conforme autorização explícita. Cancelamento cancela pendente e preserva pago com indicação de acerto manual. Exclusão de aula/aluno preserva dívida e auditoria.

Validação nova: 166 testes TypeScript aprovados, 13 Python, Prisma gerado/validado, build/typecheck. A primeira compilação detectou fechamento de componente JSX ausente, corrigido; outra detectou tipo unknown amplo na fixture, corrigido para Record. Primeiro conjunto novo teve comparação de objeto SQLite com protótipo nulo versus objeto literal; comparação normalizada sem retirar conferência dos campos/autor/data, suíte repetida com 166 aprovados. Treze testes direcionados passaram novamente com aulas incluídas/passadas/canceladas. Provas incluem idempotência, prazo/valor preservados, forja, isolamento, baixa, rollback e migração/backup/reabertura.

SQLite local v8: backup anterior v7, 15 tabelas anteriores iguais por hash, FK check vazio, nenhum preço real/debito criado. Supabase: TLS autorizado e migração 8 concluída; fixture externa verificou concorrência sem duplicação, extra sem crédito duplicado, atraso, baixa, cotação alterada, cancelamentos e preço preservado. Removidos configuração/operador sem login/aluno/aulas/check-ins/débitos sintéticos; hashes das 15 tabelas anteriores preservados, oito migrações concluídas.

Conferência visual isolada: menu administrativo e do aluno, configuração 25/3 fictícia, oferta, seleção de aula futura, aceite com valor/prazo, ausência de débito antes do clique final, lista imediata e baixa espelhada. Ajustados seletores a partir do estado visível após atualização; capturas não contêm dados reais. Sem teste físico de celular, integração bancária, emissão de PIX, reembolso automático ou implantação pública. Relatórios de mensalidades/analytics não incorporam adicionais nesta entrega e a UI/documentação explicam a separação. Conjunto aguarda validação antes de commit/push; pendências anteriores preservadas.

## Saldo mensal transacional — 25/10/2026

Revisão: Aluno recebe limite mensal, saldo restante e competência, opcionais para manter alunos atuais ilimitados. Campos de saldo não entram em AlunoInput nem payload comum; somente endpoint administrativo configura limite. Novo check-in verifica saldo/semana/financeiro e grava aviso+saldo atomicamente; repetição retorna existente sem débito. Cancelamento recalcula com histórico preservado. Uso mensal exclui canceladas, mas não devolve por mera ausência após check-in; isso é documentado separadamente da cota semanal. Renovação lógica por mês em São Paulo, com persistência na próxima operação relevante, dispensa cron. Limite reduzido abaixo do uso mantém zero, nunca saldo negativo.

Nova execução: 152 testes TypeScript aprovados (11 novos de saldo, concorrência SQLite, rollback, autorização/forja, cancelamento, confirmação/ausência, configuração, integração de cotas/financeiro, virada de período e migração), 13 Python aprovados, Prisma gerado/validado e build/typecheck final aprovado. Testes de migração antigos foram adaptados para comparar explicitamente as colunas legadas em vez de falhar pela inclusão legítima de colunas; defaults e backup da nova migração têm verificação própria. Nenhuma migração antiga reescrita.

SQLite real: migrador 7 com backup; hashes das colunas antigas das 15 tabelas iguais, todos os alunos anteriores ilimitados, FK check vazio. Supabase: TLS autorizado, migração 7 concluída; aluno/aulas sintéticos verificaram dois check-ins concorrentes em última vaga (somente um aceito), repetição, devolução, novo desconto e edição/remoção de limite. Todos os registros sintéticos removidos, hashes anteriores das 15 tabelas preservados, sete migrações concluídas. Não se extrapola isso para todos os fluxos externos.

Navegador com SQLite em memória: formulário mensal salvou limite 2; portal mostrou 2/2→1/2→0/2, aviso mensal e bloqueio de terceira aula; gestão mostrou coluna zero. Seletor de participação ajustado após nova observação da árvore, sem apresentar tentativa intermediária como resultado final. Capturas somente fictícias. Sem teste em dispositivo físico ou versão publicada. Documentação atualizada; aguardando validação antes de commit/envio, mantendo pendências anteriores.

## Formulário sem Alunos habituais — 25/10/2026

Alteração limitada a TurmaForm e documentação: removidos lista, busca, seleção e estados não utilizados; descrição do modal atualizada. Atenção ao payload: zerar alunoIds na edição apagaria vínculos; a implementação mantém turma.alunoIds e usa lista vazia somente na criação. Modelo e API preservados.

Build/typecheck aprovados. Conferência visual e DOM em servidor exclusivo/SQLite em memória: seção e busca ausentes em Nova turma e Editar turma; professor alterado e salvo em uma turma fictícia com um aluno vinculado. Consulta posterior confirmou professor atualizado e alunoIds exatamente iguais aos anteriores. Não foi executada novamente a suíte completa de 141 testes; esse número pertence à alteração de acesso local anterior. Nenhuma escrita em banco real/Supabase. Evidência em docs/screenshots/turma-sem-alunos-habituais.png. Aguardando validação antes de commit/envio.

## Entrada local sem senha — 25/10/2026

Adicionada exceção temporária explícita em auth.identify, após a sessão normal, com helper de guardas local-admin.ts e configuração passada por server.ts/createApp. Fallback somente para administrador inicial existente com senha já configurada, sem criar conta/sessão/cookie. Caso contrário, fluxo normal. Perfil de aluno autenticado preservado. Proteções verificam configuração HOST, hostname, endereço remoto, APP_ORIGIN, NODE_ENV, origem, cross-site e cabeçalhos de proxy. Exemplo false; flag true somente no novo .env privado local, ignorado. Definido false explicitamente no .env.homologacao para impedir herança por dotenv; DATABASE_URL/DIRECT_URL conferidos como idênticos antes e depois, sem imprimir valores.

Cinco testes novos cobrem habilitação/padrão, bloqueios de origem/host/proxy, ambiente publicado/produção/bind aberto, aluno sem promoção e desligamento retornando ao login por senha. Primeira execução isolada falhou em conexões Supertest por EACCES; repetição com permissão para rede local concluiu suíte completa com 141 aprovados, zero falhas/cancelamentos/ignorados. Build/typecheck aprovados. Conferência real sem cookie: perfil admin e turmas 200 em 3333/5173; X-Forwarded-For recusado com 401. Python /health 200; suíte Python não repetida. Senhas, usuários e migrações não foram alterados nesta etapa. Toda mudança de privilégio foi solicitada pelo usuário, mas o novo conjunto ainda aguarda validação antes de commit/push.

## Nome automático de turmas — 25/10/2026

Alteração em TurmasPage.tsx, turma-horarios.ts e styles.css: nome derivado da grade no modo automático, checkbox inicialmente marcado na criação, nome manual preservado durante alternância e ao editar cadastros personalizados. Referência estável: menor início válido, independentemente de agrupamento ou ordem. Nenhuma migração/rota alterada. Inferência na reabertura por comparação nome/sugestão documentada (não é preferência persistida).

Nova execução: build/typecheck aprovados, oito testes existentes de turma-horarios aprovados. Navegador com servidor exclusivo em 3336, identidade fictícia e SQLite em memória: nova turma marcada/readonly, 13h/13h30, manual independente do horário, texto manual restaurado ao alternar, segundo horário 9h30 tomando referência e remoção retornando 13h, gravação/reabertura automática, edição de nome personalizado sem renomeá-lo ao mudar o horário. Evidência salva com dados fictícios em docs/screenshots/turma-nome-automatico.png. Preenchimento inicial por fill no controle nativo de hora não surtiu efeito; usado teclado e conferido valor visível. Um seletor de botão de edição foi corrigido após inspecionar o cartão. Não são falhas da aplicação apresentadas como sucesso. Sem escrita em dados reais/Supabase nesses testes; Python, Prisma e suíte completa não repetidos. Aprovação de commit/envio ainda pendente.

## Verificação real de permissões de aluno — 23/10/2026

Conta fictícia criada exclusivamente em homologação com perfil aluno e FK para o próprio Aluno; administrador existente preservado. Dezesseis verificações HTTP aprovadas: login 200/perfil aluno, portal 200 com cadastro próprio e sem bloqueio, nove GET administrativos e quatro escritas administrativas recusadas com 403, logout 204. A senha randômica transitória não foi exibida e foi removida após o teste, junto com as sessões geradas. Estado entregue: senha ainda não definida, perfil aluno, convite de uso único válido por 24h, para ativação pessoal. Não houve alteração em regras de autenticação ou bypass administrativo. O convite inicialmente montado com fragmento #convite foi corrigido para #ativar antes da entrega, conforme AuthGate existente. Link completo somente em arquivo ignorado; testes completos da aplicação e ativação visual não repetidos nesta etapa.

## Supabase autenticado e migrado — 23/10/2026

Nova senha informada pessoalmente pelo usuário: autenticação aceita. Preflight e conferência final mostraram socket cliente encrypted/authorized=true. pg_stat_ssl via pooler representa outro trecho da conexão e não foi tratado como comprovação do TLS cliente. Banco público vazio confirmado antes da migração; CLI Prisma existente aplicou seis migrações, saída 0. Consulta posterior confirmou seis entradas concluídas e 16 tabelas (15 domínio + histórico), nenhum usuário. Não houve reset, seed ou cópia do SQLite. Nenhum arquivo de migração ou lógica funcional foi alterado.

API local iniciada com env-file de homologação, sem editar .env. GET / e GET /api/auth/estado retornaram 200 em 3333, com configuração inicial pendente e usuário nulo. Porta 5173 indisponível nessa etapa; frontend servido pelo build existente. Isso comprova leitura do repositório Prisma pela API, mas não substitui testes funcionais completos, Python ou hospedagem pública. Administrador será criado pelo usuário. Sem novo commit/push.

## Certificado e nova tentativa — 23/10/2026

Instalada a CA Supabase baixada pelo usuário em data/certificados (ignorado) e referenciada por sslrootcert na URI privada, com verify-full. Certificado CA e validade conferidos. A nova conexão ultrapassou TLS e foi recusada com 28P01; não se afirmou autenticação bem-sucedida e nenhuma migração/escrita ocorreu. Solicitada nova entrada privada da senha do banco. Teste existente de preservação ampliado para incluir sslrootcert ao alterar a senha; três testes do configurador aprovados nesta execução. Testes funcionais da aplicação não repetidos.

## Teste externo da conexão — 23/10/2026

Após a entrada privada da senha pelo usuário, foi realizada tentativa real com pg.Client e verificação TLS completa. Resultado: SELF_SIGNED_CERT_IN_CHAIN, antes de confirmação de autenticação/consulta. Nenhuma migração ou escrita no banco. Próximo passo: CA oficial do Supabase, mantendo verify-full. Corrigida a mensagem do configurador para “verificação TLS habilitada”, pois o utilitário não faz conexão nem comprova o certificado remoto. Senha e URI não foram impressas.

## Configuração privada da homologação — 23/10/2026

Adicionados comando de configuração, três testes de codificação/validação/preservação e guia HOMOLOGACAO.md. Testes finais: três aprovados, zero falhas; execução interativa Windows com senha fictícia, caracteres mascarados, gravação esperada e saída 0. A primeira fixture trocava uma parte do usuário em vez do nome do banco e foi corrigida. As tentativas de leitura direta de stdin no terminal Windows gravaram a fixture, mas aguardavam entrada adicional; substituídas por Read-Host/AsSecureString nativo, com senha encaminhada por pipe ao Node e memória BSTR liberada no finally. Não se apresentou terminal pendente como execução concluída. Interação não-Windows ainda não conferida.

O script não acessa a rede. Arquivo real .env.homologacao continua ignorado pelo Git, separado de .env e SQLite. Conferência inicial da URI real foi limitada a indicadores de protocolo/host/porta/projeto e marcador de senha, sem imprimir credenciais. Supabase ainda não autenticado/migrado; Render não configurado. Não foram repetidos os 136 testes da aplicação ou 13 Python nesta preparação; os resultados anteriores são históricos. Sem aprovação de commit/push para este novo conjunto.

## Nova verificação dos planos antes de commit — 22/10/2026

Autorização explícita: “testa e commita”. Nova execução concluída com 136 testes TypeScript e 13 Python aprovados, zero falhas; build/typecheck, geração do Prisma Client e validação de schema aprovados. Revisão do diff e arquivos novos: regras, transações, permissões, UI, migrações aditivas, testes e documentação correspondem ao conjunto apresentado. Não houve mudança de lógica nesta etapa de envio.

Pendências de aprovação abaixo passam a ser históricas. Conferências visuais e preservação dos dados da implementação não foram repetidas nesta etapa; PostgreSQL/Supabase, IA e hospedagem externos continuam não validados. Commit/envio autorizado somente à branch de trabalho, sem merge, nova tag ou implantação.

## Planos e liberações — 22/10/2026

Nova entrega local, após commit 32dcd35. **136 testes TypeScript aprovados**, zero falhas; 15 casos novos de regra/HTTP/migração. **13 Python aprovados** em nova execução; build/typecheck, geração de Prisma Client e schema aprovados. Execuções intermediárias tiveram 134/135 (fixture de cancelamento inválida) e 135/136 (consulta/fechamento da fixture de migração); testes corrigidos conforme o banco, sem alterar restrições do produto, e suíte completa repetida com sucesso.

Revisados: cota derivada da semana/data da aula, check-in e chamada unidos por aula, exclusão de ausências/cancelamentos, registros antigos presentes, contagem extra separada, idempotência, disputa HTTP pela última vaga e isolamento de dados/permissões. O servidor valida na transação de check-in; SQLite BEGIN IMMEDIATE sem awaits na gravação; Prisma bloqueia aluno e usa bloqueios compatíveis para configuração/liberação/limpeza. PostgreSQL gerado, mas concorrência/SQL externo não executados.

Navegador com banco em memória verificou cota 1/1, mudança para três preservando uso, retorno para um, autorização administrativa da aula das 15h e check-in do aluno nessa aula; outra aula permaneceu restrita. Resumo mostrou 1/1 mais uma extra. Tela estreita sem overflow: ficha/documento 390/390, diálogo 343/343, cartão 302/302; portal 375/375, cartão 342/342 px. Override restaurado. Capturas fictícias em PLANOS.md; sem telefone físico.

Migração real 5→6 criou backup academia.sqlite.antes-v6-3ae53d88-c3c2-4988-915a-343b777562d8.sqlite. Treze hashes/contagens iguais antes/depois, duas tabelas novas vazias, zero violações de FK. Nenhum plano/cota/cobrança/senha foi atribuído aos alunos reais. Servidores locais reiniciados para carregar backend atualizado após identificar instância anterior na porta 5173.

Limites: administração pode registrar presença real acima da cota; alteração de plano afeta a semana atual sem reset; pendentes antigos da semana ocupam vaga até resolução. Não há catálogo de planos, cobrança/valor de excedente, limite por turma, reserva futura, pagamento/e-mail/hospedagem ou validação externa de Supabase/IA. Consultas ainda percorrem coleções completas. Código e docs aguardam validação do usuário antes de commit/push; aprovação anterior não cobre esta entrega.

## Verificação final autorizada — 22/10/2026

O usuário autorizou commit/envio se os testes passassem. Nova execução concluída: 121 testes TypeScript aprovados, zero falhas/cancelamentos/ignorados; 13 testes Python aprovados; typecheck das duas aplicações e build Vite aprovados; Prisma Client gerado e schema válido. Verificação documental: 16 documentos, 82 links locais, nenhum destino ausente. Escopo: chamada, horários combinados, aniversários, login/portal e bloqueio financeiro. Sem alteração de lógica nesta etapa de envio.

Revisão inclui arquivos modificados e novos, migrações aditivas, isolamento de acesso, restrição financeira no servidor e documentação dos recursos futuros. Evidências de navegador e comparação dos dados reais abaixo são anteriores, sem nova execução nesta etapa. Nenhuma validação externa PostgreSQL/Supabase, IA, e-mail ou serviço de pagamentos foi realizada.

Uma tentativa de patch documental não encontrou o título exato de TURMAS.md e foi recusada antes de gravar; os títulos e arquivos foram conferidos, o patch foi corrigido e aplicado. A falha de edição não foi tratada como validação de produto. Aprovação atual supera as pendências históricas abaixo; envio limitado à branch de trabalho, sem alterar main ou tag v1.0.0.

## Revisão inicial
- Risco: status atrasado armazenado pode ficar incorreto ao virar o dia. Correção: calcular pelas datas.
- Risco: apagar aluno com cobranças elimina rastreabilidade. Correção: restrição de exclusão e opção de inativação.
- Risco: comparar frequência de mês parcial com mês completo. Correção: comparar janelas equivalentes.
- Risco: valores monetários como float. Correção: centavos inteiros.
- Sugestão rejeitada: adicionar XAMPP ao ambiente. Motivo: não integra a stack Node/PostgreSQL escolhida.

## Limites conhecidos
- Supabase e IA precisam das credenciais do usuário; configuração não equivale a teste de integração externa.
- MVP local com administrador único; autenticação e autorização precedem publicação com dados reais.
- O desafio exige SQL e recomenda PostgreSQL/Supabase. PostgreSQL faz parte da stack escolhida, mas sua conexão e as operações externas ainda precisam de validação.

## Erros encontrados e corrigidos durante a execução
- O helper de criação de cobranças nos testes estava marcado async e devolvia Promise em vez do objeto Supertest. Typecheck encontrou o problema; retirado async e executados os testes novamente.
- Preflight do Tailwind zerou a margem padrão do dialog, posicionando o formulário no canto. Detectado na inspeção visual; restaurada margin:auto.
- Auditoria inicial encontrou quatro alertas altos em dependências transitivas do CLI Prisma (deepmerge-ts e mysql2). Overrides para versões corrigidas mantiveram Prisma 7. A reinstalação retornou zero vulnerabilidades.

## Validação final — 09/10/2026
- TypeScript estrito: API e frontend verificados.
- Build Vite: concluído com sucesso.
- 12 testes Node/Supertest aprovados: CRUD, buscas, duplicidades, datas inválidas, valores, vínculos, proteção do histórico, transição de status, presença, IA não configurada e persistência após reabrir o banco.
- 8 testes Python aprovados: banco vazio, limite de vencimento, regras de risco, janelas equivalentes, pagamento posterior à referência, receita por data do pagamento, ausência de divisão por zero e inativos.
- Aplicação local iniciada com Vite, Express e Uvicorn. UI mostrou 20 alunos, 17 ativos e métricas calculadas pelo Python. Conferidas navegação, listagem e formulário de alunos, presenças e indicadores.
- Supabase/PostgreSQL e chamadas externas de OpenAI permanecem sem validação ponta a ponta porque nenhuma credencial foi fornecida. A UI identifica banco local e assistente aguardando ativação.

## Averiguação de arquitetura e migrações — 19/10/2026

Após apontamentos trazidos pelo usuário, foram reproduzidos três cenários isolados: tabela SQLite antiga sem atualização de coluna, falha do histórico independente do cadastro e resposta analytics incompatível aceita sem validação de runtime. O efeito do Promise.all na recarga do frontend foi analisado pelo código; não houve teste de navegador desses cenários.

Nesta execução, typecheck, os 12 testes da API, os 8 testes Python e Prisma validate passaram. Isso confirma a base atual, mas não elimina as lacunas de evolução/integração reproduzidas. A migration inicial PostgreSQL existe; não foram aplicadas migrations em servidor externo e não existe transferência automática de dados SQLite/PostgreSQL.

Evidências, limites dos testes e recomendações estão em [REVISAO_ARQUITETURA_MIGRACOES.md](REVISAO_ARQUITETURA_MIGRACOES.md). Nenhum código da aplicação ou cadastro real foi alterado na averiguação.

## Correções e nova validação — 19/10/2026

Implementadas após autorização do usuário: migrações SQLite, isolamento do carregamento React e validação do contrato Python/Node. Foi extraído o serviço de analytics; as outras rotas permanecem na composição atual. As regras de cobrança, datas e risco foram preservadas.

| Verificação executada | Resultado |
| --- | --- |
| npm test | 30 aprovados: 12 anteriores, 8 de migração, 6 de contrato HTTP com Python substituto e 4 de carregamento |
| npm run test:analytics | 12 aprovados: 8 cálculos anteriores e 4 cenários de entrada inválida |
| npm run build | Typecheck API/frontend e compilação Vite aprovados |
| Banco local após iniciar a API corrigida | Backup criado, versão 1 registrada, mesmas linhas e hashes nas quatro tabelas de negócio; foreign_key_check vazio |
| GET health/alunos/mensalidades/presencas/dashboard/analytics/analises | Sete respostas 200; analytics calculado pelo Python real, com 17 ativos e 7 alunos em risco no mês observado |
| Navegador com falha de histórico e Python incompatível | Dashboard e cadastro carregaram; indicadores e histórico mostraram erros próprios |
| Recuperação dos serviços de teste | Tentar novamente recuperou histórico e indicadores sem recarregar a página |
| Cadastro fictício no navegador de teste | Aluno criado; filtro de busca mantido após a atualização dos dados |

Os testes de falha no navegador usaram um processo separado, SQLite em memória e registros fictícios. Não alteraram o banco local do usuário. Na sua base local, somente o controle de migrações foi acrescentado: 20 alunos, 110 mensalidades, 425 presenças e zero análises permaneceram idênticos por comparação SHA-256 das linhas ordenadas antes/depois. Evidências e capturas desta conversa foram salvas na pasta externa `correcoes_2026-10-19`, sem credenciais.

Escolha revisada: não preencher automaticamente uma faixa ausente em schema desconhecido. Isso inventaria um dado cadastral. O runner interrompe, preserva o backup e exige uma transformação explícita; o teste de evolução de versão 2 usa campo opcional apenas na base temporária de teste.

Durante a validação visual, o preenchimento automatizado de data precisou de eventos de teclado para atualizar o formulário React; a mensagem de data inválida foi conferida antes de repetir o envio. O cadastro posterior foi concluído no ambiente isolado. O controle de atualização da tela foi verificado pelo filtro mantido, não apenas pelo status HTTP.

Limites: não houve chamada a provedor externo de IA nem execução PostgreSQL/Supabase. O teste HTTP real Node/Python é uma conferência manual desta execução; não foi criado um teste automático que inicia os dois processos. As migrações não convertem qualquer schema antigo, e a modularização completa da API permanece futura. O usuário aprovou a finalização do conjunto para commit e envio ao GitHub com “pode finalizar as alterações”.

Na revisão final foi acrescentada invalidação do dashboard ao trocar o mês, conservando os cadastros carregados, e limpeza do contexto dos indicadores durante a consulta. Um teste adicional verifica que a troca exige novos totais sem descartar alunos; por isso o total final é 30 testes TypeScript e 12 Python.

## Entrega 1A — turmas e grade fixa — 19/10/2026

Implementada após o usuário autorizar começar as pequenas entregas. Código, tabelas e fluxo descritos em [TURMAS.md](TURMAS.md). As evidências abaixo são desta execução, posteriores às correções anteriores.

| Verificação | Resultado observado |
| --- | --- |
| npm test | 42 aprovados: base anterior, dez novos de turmas, um de migração/persistência e um de isolamento de carregamento |
| npm run test:analytics | 12 aprovados; fórmulas não modificadas |
| npm run build | Typecheck da API/frontend e build Vite aprovados |
| npm run db:generate e Prisma validate | Cliente gerado e schema válido; não comprovam execução no PostgreSQL |
| Migração sobre arquivo temporário v1 | Atualiza para v2, preserva as quatro tabelas, gera backup e mantém turmas/grade/vínculos após reabrir |
| Falha intencional de FK na gravação transacional | Reverte metadados, horários e vínculos da turma; nenhum estado parcial persistido |
| Banco local antes/depois de aplicar v2 | Mesmos hashes e contagens: 20 alunos, 110 mensalidades, 432 presenças e zero análises; backup anterior criado; foreign_key_check vazio |
| Cadastros de turmas no banco local | Zero turmas, horários e vínculos após a migração; nenhuma turma de teste inserida |
| HTTP local: health/alunos/mensalidades/presencas/dashboard/analytics/analises/turmas | Oito respostas 200; Python real disponível; IA não configurada |
| Navegador com SQLite em memória e seed fictício | Cadastro de duas turmas, aluno em ambas, dois horários no mesmo dia, edição/vínculos, erro de sobreposição e correção, filtro mantido, detalhes, desativação/reativação e grade semanal conferidos |
| Tela estreita | Grade e formulário conferidos, sem transbordamento horizontal; dimensões e limites em TURMAS.md; override removido ao terminar |

Revisão de desenho: grade fixa não gera presenças nem altera a grade antiga de chamada; os vínculos não equivalem a permissões de um plano. A gravação precisa ser atômica e os novos módulos ficam separados da composição principal. Os arquivos já aplicados de migração não foram reescritos.

Na automação visual, preencher os campos de horário sem evento de teclado não mantinha o valor após a renderização seguinte. Foi conferida a validação do formulário e repetido o preenchimento com teclado antes de aceitar o cadastro. Isso é uma limitação do preenchimento automatizado observado; não foi ocultada como um teste de sucesso da primeira tentativa. O servidor inicial ainda executava o código anterior; foram identificados seus processos antes do reinício e usados servidores de teste separados.

Limites: as verificações de navegador são desta sessão, não uma suíte de CI. PostgreSQL/Supabase e IA externa continuam sem validação. Professor é um nome cadastral, sem autenticação; não há aulas datadas, aula extra, nova chamada, limite comercial ou portal implementados. A edição completa ainda usa última gravação sem controle de versão concorrente. Na apresentação, a aprovação do usuário para commit/push ainda estava pendente.

A revisão final encontrou uma orientação ambígua gerada por Codex: a mensagem de exclusão podia sugerir que inativar um aluno permitiria apagá-lo mesmo com vínculos. Foi corrigida para explicar que inativar é uma alternativa de preservação; excluir exige remover os vínculos e não ter cobranças. O teste agora também confere que aluno inativo vinculado continua protegido. A suíte TypeScript foi reexecutada após esse ajuste.

### Incremento de exclusão definitiva, após pedido do usuário

- `npm test` reexecutado: **44 aprovados**. Os dois novos testes conferem exclusão de turma ativa/inativa, preservação de aluno/cobrança/presença, recriação com ID novo e rollback se a remoção da turma falhar. Casos de DELETE inexistente/inválido também conferidos.
- `npm run build` reexecutado após o incremento e ajuste de layout: typecheck e Vite aprovados. Os 12 testes Python anteriores desta entrega não foram apresentados como reexecução após esse incremento; Python não mudou.
- Navegador fictício: botão nos cartões, confirmação explícita e cancelamento mantendo as duas turmas; lista estreita sem transbordamento. A exclusão efetiva foi validada nos testes HTTP/SQL, sem executar exclusão no banco do usuário.
- Reinício do servidor: as sete tabelas permaneceram idênticas por contagens e hashes. A base já continha uma turma, três horários e três vínculos, que foram preservados, além dos 20 alunos, 110 mensalidades, 432 presenças e zero análises.
- Não foi necessária migração adicional; SQLite e Prisma possuem método transacional de remoção. A execução PostgreSQL continua não comprovada. Na apresentação, commit, push e novo marco de versão ainda aguardavam validação/aprovação correspondentes.

### Revisão para commit, após aprovação

O usuário autorizou o conjunto com “pode commitar”. Codex revisou os diffs de implementação, migrações, testes e documentação, conferiu a branch `codex/reestruturacao` e confirmou que o remoto ainda apontava para `fb7600a` antes do envio. A tag remota `v1.0.0` permaneceu na referência inicial. Foram atualizados somente os registros de aprovação, sem mudança adicional de comportamento ou nova execução dos testes da aplicação. A aprovação não inclui novo marco de versão, merge ou implantação.

## Entrega 1B — aulas datadas — 19/10/2026

Autorizada pelo usuário com “bora”, após a proposta da próxima etapa. Desenho registrado antes do código em ARQUITETURA.md; uso e contratos em [AULAS.md](AULAS.md).

| Verificação nova | Resultado observado |
| --- | --- |
| npm test, execução final | 61 aprovados, zero falhas: 44 anteriores, 15 de aulas, um de migração e um de carregamento |
| npm run test:analytics | Nova execução com 12 aprovados; Python/fórmulas não mudaram |
| npm run build | Typecheck e Vite aprovados; repetido após ajuste de textos da interface |
| npm run db:generate e Prisma validate | Cliente gerado e schema válido; não comprovam execução PostgreSQL |
| Grade, extras, filtros, datas | 12h/18h + extra 15h, dia da semana, futuro/bissexto, horários inválidos, turmas inativas e filtros conferidos |
| Repetição/concorrência | Mesma origem/data não duplica; cancelamento conserva o primeiro motivo/timestamp, inclusive em requisições concorrentes |
| Fotografia histórica | Mudar grade, professor, vínculos ou nome do aluno não altera aulas/previstos anteriores; excluir cadastro deixa referência null, conservando nomes |
| Transações | Falha na previsão não deixa aula parcial; falha após DELETE da turma reverte grade, vínculos e desvínculo das aulas |
| Migração v2→v3 em arquivo temporário | Sete tabelas com registros preservadas, backup v2 e reabertura mantendo aula/previstos/cancelamento |
| Banco local | Mesmos hashes/contagens nas sete tabelas anteriores; 20 alunos, 110 cobranças, 432 presenças e zero análises/turmas/horários/vínculos; duas novas vazias; backup antes-v3 e FK check sem inconsistências |
| HTTP real local | Nove rotas da API e frontend 200; analytics disponível; IA sem chave |
| Navegador fictício | Criação de duas fixas + extra, rejeição de intervalo errado, correção, busca/filtros, dia/Hoje, detalhes dos previstos, retorno sem cancelar e cancelamento com motivo |
| Responsividade | Agenda/cartões/formulário/nav sem transbordamento; sete destinos em duas linhas; medidas e capturas em AULAS.md; viewport restaurado |

Uma execução em paralelo ao build no ambiente restrito retornou EACCES nas conexões HTTP de loopback (17 testes locais passaram e 43 dependentes de rede falharam). Após permitir as conexões locais, os 60 testes daquele momento e os 12 Python passaram. Foi acrescentada a conferência de rollback das referências históricas e fortalecida a base do teste de migração; a execução final passou com 61 testes TypeScript. Esse bloqueio de ambiente não foi apresentado como erro de regra corrigido no produto ou como execução aprovada.

Decisão revisada: apontar uma FK diretamente da aula ao horário da grade seria incompatível com a substituição de horários usada pela edição de turmas. A origem ficou como chave histórica, com unicidade por origem/data, e os dados relevantes foram copiados para a aula. Turma/aluno têm referências opcionais SET NULL e nomes históricos próprios. Isso preserva a exclusão definitiva solicitada pelo usuário sem apagar os encontros. A explicação da confirmação de turma foi atualizada para esse comportamento.

Limites na apresentação inicial da entrega 1B, antes do incremento abaixo: não havia PostgreSQL/Supabase/IA externa validados, autenticação, nova chamada, marcação de realização, edição/reativação/exclusão de aula ou cobrança por extras. Agendada não comprova aula realizada. Não há paginação nem bloqueio global de conflito entre professores/locais. A lista prevista não é presença ou inscrição. Os testes de navegador são verificações desta sessão, não suíte automática de CI ou teste em telefone físico. Não foram executadas exclusões, cancelamentos ou criação de aulas de teste na base do usuário. O Git desta entrega permanece aguardando sua validação.

### Incremento: exclusão definitiva de extras, após pedido do usuário

- `npm test` reexecutado: **65 aprovados, zero falhas**, incluindo os quatro testes adicionais de exclusão. Cobrem extras avulsas/vinculadas e agendadas/canceladas, retorno 204 e 404 após remoção, preservação dos demais registros, recriação com ID novo, proteção de grade fixa na API/repositório, falha após remover a aula com rollback dos previstos e duas exclusões simultâneas com uma remoção e um 404.
- `npm run build` reexecutado: typecheck e Vite aprovados. Python não foi modificado nem reexecutado no incremento; os 12 testes citados acima pertencem à execução anterior. PostgreSQL/Supabase e IA externa continuam sem validação.
- A revisão confirmou checagem da origem antes de remover os previstos nos dois repositórios e operação transacional; não foi necessário alterar schema ou SQL aplicado. Nova rota DELETE /api/aulas/:id permite somente extras. Confirmar remoção apaga seu histórico/lista prevista, enquanto cancelar preserva o encontro.
- Navegador em memória: extras agendada/cancelada com Excluir, fixa sem botão; abertura pelos cartões e detalhes, confirmação e Voltar preservando três encontros. Não foi pressionado Excluir definitivamente pelo navegador; a remoção efetiva foi verificada nos testes HTTP/SQL. Capturas fictícias em AULAS.md.
- Tela estreita: documento 341/341 px, cartões 304/304, ações 270/270, diálogo 323/323 (client/scroll); três botões acessíveis com quebra de linha, sem transbordamento. Override removido após conferência.
- Atualização dos servidores: nove tabelas com contagens e hashes iguais, incluindo uma aula existente do usuário, 20 alunos, 110 mensalidades e 432 presenças. Nenhuma aula real foi removida. Seis rotas de consulta e interface responderam 200. SQLite permanece versão 3, sem migração adicional.

Limite para a próxima implementação: as presenças atuais ainda não têm aulaId. Ao implementar 1C, preservar histórico e definir proteção de exclusão para encontros com presenças, antes de permitir remoções nesse novo modelo. A entrega 1B, incluindo este incremento, permanece local aguardando validação para commit/push.

### Revisão para commit da entrega 1B — 20/10/2026

O usuário aprovou com “pode commitar” após os esclarecimentos sobre a exclusão. Revisados os diffs de código, migrações, testes e documentação do conjunto apresentado; Git/remoto conferidos em `507d260` antes do envio, tag v1.0.0 preservada. Apenas registros de aprovação foram atualizados nesta etapa, sem nova mudança de comportamento ou reexecução da aplicação/testes. Os resultados de 65 TypeScript, build e 12 Python permanecem associados às execuções identificadas acima. PostgreSQL/Supabase/IA externa continuam sem validação. A aprovação não inclui tag/release, merge ou implantação; os registros de pendência anteriores são históricos.

## Revisão da renomeação de branch — 21/10/2026

Após o usuário escolher `codex/evolucao-tatame`, Codex conferiu o estado local e remoto e utilizou a renomeação nativa do GitHub (HTTP 201), seguida da atualização da branch/acompanhamento local. As conferências comprovaram HEAD `dd3212e` e árvore de arquivos idênticos, main local/remota em `618c1b3`, mesma tag inicial e ausência de alterações em arquivos ao concluir a renomeação. Não havia PR aberto associado; a consulta do nome antigo passou a retornar redirecionamento HTTP 301.

Revisão documental: as instruções atuais passam a usar o nome novo, enquanto registros datados de entregas anteriores mantêm o nome usado na época. Os pacotes de estudo são fotografias dos commits originais; o usuário precisa informar o novo nome na conversa que consulta o GitHub, sem regenerar o manual. Os ajustes ficam locais para validação antes de commit/push.

Não foram modificados código, dependências, configuração de execução ou banco, nem executados novamente os testes TypeScript/Python/build. Esta conferência verifica a renomeação e a coerência documental; não representa um novo teste funcional ou validação de integrações externas. Não foram criadas develop, PR, release, nova tag ou implantação.

Após a validação do conjunto apresentado, o usuário autorizou seu commit/push com “pode commitar”. A revisão para registro abrange os sete documentos relacionados e os registros dessa aprovação; não altera a aplicação nem reapresenta resultados históricos de testes como execução nova. O resultado remoto será confirmado após o envio.

## Revisão da chamada por aula — 21/10/2026

O conjunto 1C começou após nova autorização do usuário. Git limpo em `1778e67` na branch `codex/evolucao-tatame`; desenho anterior ao código. Nova tabela preserva os registros antigos e evita atribuir horários que não foram informados. A unicidade aula/aluno permite vários treinos no dia e impede repetição dentro da mesma aula. A lista prevista não cria marcações automaticamente.

- **Execuções novas aprovadas:** npm test (81 TypeScript), npm run test:analytics (13 Python), npm run build (inclui typecheck), npm run db:generate e prisma validate. Dezesseis cenários adicionais TypeScript: 13 de chamada, um de migração v3→v4, dois de analytics. Python recebeu um caso de vários treinos no mesmo dia, sem alterar a fórmula. A revisão final identificou possibilidade de consultas separadas de aula/chamada observarem instantes diferentes durante limpeza/exclusão: substituído o acesso presumido à aula por erro 503 controlado e teste que comprova não enviar dados inconsistentes ao Python. TypeScript e build repetidos e aprovados; os 13 Python foram executados antes desse ajuste Node, sem mudança posterior no Python.
- **Correções durante implementação:** dois erros TypeScript de variável possivelmente indefinida foram corrigidos normalizando o valor antes da asserção. Roteiro fictício ajustado de `create` para o método real `save` do serviço de turmas. Nenhuma regra do produto foi enfraquecida para ocultar esses erros. Primeiro processo fictício com rede restrita não respondeu no navegador; reiniciado com acesso local autorizado. Datas nativas exigiram eventos de teclado na automação para atualizar o estado React.
- **Revisão das transações:** criação/correção/limpeza, cancelamento e exclusão se coordenam no SQLite por transações síncronas; no Prisma, bloqueio da linha de aula dentro da transação e bloqueio do aluno na marcação. HTTP/SQL SQLite conferem concorrência com marcação, cancelamento e exclusão, repetição sem duplicação e falha SQL com rollback. O caminho PostgreSQL foi gerado/validado, não executado externamente.
- **Histórico protegido:** presença ou ausência bloqueia excluir/cancelar aula; aluno com marcação não pode ser excluído. Excluir turma preserva os registros. Corrigir/limpar permite lidar com marcação existente após inativação. Limpar é exclusão explícita com confirmação; ainda não há lixeira ou trilha completa de edições/autor autenticado.
- **Navegador isolado:** Ana nas aulas 12h/15h/18h, Bruno ausente às 12h, Carla incluída pontualmente; busca, totais, seletor, agenda/modal e página Presenças, avisos futuro/cancelado e registro legado conferidos. Limpar/Voltar mantém o registro; remoção efetiva validada por HTTP/SQL, não confirmada no navegador. Console dessa conferência sem erros. Nenhuma marcação de teste na base do usuário.
- **Responsividade:** após ajuste do seletor para ocupar uma linha no celular, documento 355/355 e ações 285/285 px (client/scroll). Prévia de computador também conferida em 1280×900, documento 1150/1150 px. Dados fictícios reconstituídos em memória para a captura final, sem tocar na base do usuário. Overrides restaurados. Capturas em CHAMADA.md; não é teste em aparelho físico.
- **Node → FastAPI/Pandas real local:** base fictícia resultou em cinco presenças (quatro novas por aula, uma antiga), Ana com quatro no mês e ausência não contada. Não agrupar por dia é deliberado; lançar o mesmo evento no formato antigo e novo pode contar duas vezes, pois não há horário no histórico antigo para reconciliar automaticamente. A interface e o guia avisam essa limitação.
- **Preservação local v3→v4:** antes/depois com nove hashes/contagens iguais, 20 alunos, 110 mensalidades, 433 presenças antigas e seis tabelas vazias. Backup `academia.sqlite.antes-v4-f5f2789d-8355-4f96-9fe4-db95126efaba.sqlite`; PresencaAula vazia e nenhum vínculo inválido. As tabelas de turmas/aulas já estavam vazias antes da migração. Oito GETs API e interface HTTP 200 após reinício.

Não houve IA externa, PostgreSQL/Supabase real, autenticação, plano, envio automático de mensagem ou implantação. Código, testes e registros foram escritos por Codex; o usuário definiu as regras e validará a entrega. **Aguardando validação antes de commit/push**, sem alteração da main, versão do produto ou tag v1.0.0.

## Revisão do agrupamento de dias em Turmas — 21/10/2026

Estado inicial: branch `codex/evolucao-tatame`, HEAD `1778e67`, conjunto 1C modificado e não aprovado para commit. As pendências foram preservadas. Escopo novo: facilitar seleção de dias no formulário sem mudar API, banco ou regras financeiras/chamada.

- `npm test`: **87 aprovados, zero falhas**. Seis novos testes do helper conferem Seg/Qua/Sex, agrupamento de horários existentes sem enviar IDs extras, edição sem mutar a origem, bloco sem dia, limite de 100 após expansão e dias inválidos/repetidos. Os testes HTTP anteriores também passaram nesta execução.
- `npm run build`: typecheck e Vite aprovados. Python e Prisma não foram modificados nem reexecutados no incremento. Os 13 testes Python e generate/validate anteriores pertencem à entrega 1C.
- Navegador/SQLite em memória: a turma existente com quatro horários abriu em dois blocos e salvar preservou seus quatro IDs e o aluno habitual. Nova turma criada com Seg/Qua/Sex 12h–13h e segunda 18h–19h. Sem dia exibiu erro antes da requisição; sobreposição foi rejeitada pela API, mantendo o formulário, e a correção permitiu salvar. Troca de sexta por terça preservou os três intervalos mantidos e removeu/adicionou apenas os dias escolhidos. Nenhuma turma fictícia foi criada na base local do usuário.
- Responsividade: viewport solicitado 390×844; documento 341/341, modal 309/309, seleção de dias 242/242 px (client/scroll), sete checkboxes disponíveis. Overrides restaurados. Capturas fictícias no guia TURMAS.md; não equivale a teste em telefone físico.
- Não houve nova migração, mudança na main/tag, alteração de versão do produto ou publicação. Incremento e chamada 1C aguardam validação antes de commit/push.


## Horários combinados, aniversário, login e portal — revisão final de 22/10/2026

Estado: branch codex/evolucao-tatame, HEAD 1778e67, chamada 1C e demais incrementos anteriores preservados como pendências locais. Implementação autorizada; nenhuma aprovação de commit/push para este conjunto.

- **TypeScript/HTTP:** npm test executado em 22/10, 112 aprovados, zero falhas. Cobre chamadas/migrações anteriores, oito casos do helper de combinações, quatro de aniversário e autenticação/portal: API sem sessão, separação admin/aluno, dados próprios, tentativa de alunoId alheio, senha inválida, cookies, expiração/logout, convite expirado/usado, redefinição, concorrência e check-in múltiplo sem duplicar.
- **Python:** npm run test:analytics reexecutado na retomada, 13 aprovados. Mantida fórmula de risco. Integração real local Node→FastAPI/Pandas em base fictícia: dois check-ins, uma confirmação de presença, indicador com um treino. O aviso pendente não foi contado como presença/falta.
- **Build e Prisma:** typecheck e Vite aprovados; Prisma Client gerado com Usuario/Sessao/CheckinAula. O SQL PostgreSQL equivalente está preparado, mas não foi aplicado em servidor externo. Nenhuma chamada ao provedor de IA foi validada.
- **Segurança revisada:** sessão em cookie HttpOnly/Strict, token aleatório e somente verificador no banco, validade de oito horas, impressão da credencial para invalidar login tardio com senha antiga; scrypt com sal próprio, erro genérico e limite de tentativas/concorrência. API faz a autorização e deriva alunoId da sessão. Escritas exigem cabeçalho e origem permitida, sem CORS liberado; hospedagem exige APP_ORIGIN HTTPS. Conta inicial só no computador local e sem senha padrão.
- **Concorrência e histórico:** chave única de check-in por aula/aluno e transações; PostgreSQL usa bloqueio de linha, ainda sem execução externa. Extra com aviso não é excluída, pode ser cancelada se não tiver chamada. Qualquer chamada mantém o bloqueio de cancelamento/exclusão. Convite é consumido condicionalmente e redefine a credencial/revoga sessões numa transação. O token de acesso não aparece no JSON do login.
- **Migração e preservação:** teste v4→v5 preenche dez tabelas, compara backup/dados e reabre com acesso/check-in persistidos. Na retomada, o servidor real já havia aplicado v5 e criado academia.sqlite.antes-v5-007fadd2-a0d2-4505-a297-3a14ac28e2df.sqlite. Comparação desse backup v4 com a base atual preservou os dez hashes/contagens: 20 alunos, 110 mensalidades, 433 presenças antigas, uma turma, três horários e demais anteriores vazias. Sem violações de FK; três tabelas novas vazias. Reinício adicional sem alteração desses dados. Não foi criada credencial real pelo agente.
- **Navegador:** contas/alunos fictícios em banco de memória. Ana fez check-in em duas aulas; futura indisponível; gestão mostrou avisos e confirmou presença, portal refletiu a confirmação. Consulta própria de mensalidade/perfil/histórico conferida em 21/10; fluxo principal repetido em 22/10 com o código final. Grade antiga de quatro horários manteve IDs/vínculo ao salvar; nova combinação com três dias e dois intervalos gerou seis itens. Aniversário ativo do dia aparece no dashboard/portal; amanhã e inativo ficam fora. As capturas atuais usam dados fictícios.
- **Responsividade:** viewport solicitado 390×844; portal/documento 341/341 px, modal de turma 309/309 e dias 242/242 px (client/scroll). Visual de computador também conferido; overrides restaurados. Não houve teste em aparelho físico. Uma API de captura recortava o lado direito apesar dos limites DOM corretos; capturas refeitas com getScreenshot e extensão JPEG correspondente.
- **Erros reais durante desenvolvimento:** execução inicial sem permissão de rede falhou com EACCES, depois passou com execução HTTP local autorizada. Teste de cancelamento tentou omitir campos obrigatórios de cancelada; fixture corrigida sem enfraquecer a restrição. Duas aplicações de patch documental foram recusadas por contexto inválido antes de gravar; os arquivos foram conferidos e atualizados de forma explícita. Revisão automática de aprovação de uma tentativa posterior ficou indisponível por limite de uso; aquela suíte não foi executada. Após a retomada, execução completa passou. Nenhuma dessas tentativas é contada como sucesso.

Limites: recuperação automática do administrador, perfil separado de professor, MFA, multiacademia, reservas futuras, planos/cotas, pagamentos online e mensagens externas continuam pendentes. Limitador em memória por processo; consultas ainda percorrem conjuntos inteiros. Autenticação local testada não equivale a implantação pública ou auditoria externa. Conjunto aguarda validação, sem commit/push e sem mudança de versão/tag/main.


## Bloqueio por atraso — 22/10/2026

- Estado inicial: codex/evolucao-tatame em 1778e67, pendências anteriores preservadas. Usuário autorizou implementar bloqueio e, depois, pediu registrar a integração automática de pagamento/banner para uma etapa futura. Nenhum commit/push autorizado neste conjunto.
- npm test: 121 aprovados, zero falhas. Nove casos novos: quatro determinísticos do helper e cinco HTTP de login restrito, payload mínimo próprio, vencimento hoje/futuro/alheio, atraso após abrir agenda, proteção direta do repositório, pagamento de todos os vencidos, mesma sessão, reversão e preservação de histórico/senha/cadastro. A execução anterior deste incremento teve 120/121 por teste que enviava null ao PATCH de pagamento; corrigido para PUT de edição já existente e repetido com sucesso. Nenhuma validação do produto foi relaxada.
- npm run build: typecheck e Vite aprovados. Sem mudança de schema ou migração; Prisma recebe verificação financeira na transação existente, ainda sem execução externa. Não houve mudança no serviço Python ou fórmula de risco; os 13 testes Python anteriores não foram reexecutados nem apresentados como execução nova.
- Navegador com banco em memória e aluna fictícia: aviso de mensalidade vencida em 10/10, dados privados do portal indisponíveis, check-in recusado por HTTP 403. Pagamento fictício via API administrativa; botão de consulta liberou a mesma sessão e um novo check-in funcionou. Mensagem e cartão em tela estreita: documento 375/375 e cartão 342/342 px (client/scroll), sem transbordamento. Viewport restaurado. Capturas em BLOQUEIO_FINANCEIRO.md; não é teste em aparelho físico.
- O servidor calcula a restrição a partir de cobranças existentes, não de uma flag nem de informação do navegador. GET do portal restrito fornece somente mensagem e campos financeiros mínimos próprios; PUT de check-in revalida na transação. Login permanece disponível para orientação e saída, administração para confirmar pagamentos, e qualquer histórico permanece guardado. Dados são descartados da tela se a consulta falhar. Estornos/correções de vencidos podem voltar a restringir.
- Base real antes/depois do reinício: treze tabelas com hashes/contagens iguais, schema 5, zero violações de FK. 21 alunos, 110 cobranças, 433 presenças antigas, uma turma, três horários, uma conta, uma sessão e demais vazias. Novos registros de aluno/acesso já estavam presentes no snapshot anterior ao reinício. Nenhum pagamento, check-in, aluno ou credencial fictícia foi inserido nessa base.
- Não há integração bancária, confirmação de pagamento por provedor, multa, carência configurável, liberação manual de exceção ou novo aviso destacado de paga/a vencer. O usuário deixou integração/banner para etapa final; status financeiro já pode ser consultado no portal quando regular. E-mail permanece separado. O incremento está local para validação antes de commit/push.

## Edição individual de nome — 26/10/2026

Revisado update parcial: somente titulo pode ser enviado; ID inválido/inexistente retorna 404, nome inválido/campos extras retornam 400, sem sessão 401 e aluno 403. Não exige migração; permite correção de nome de cancelada sem apagar motivo/data. Não reescreve turma/grade/outras aulas nem snapshot financeiro. Testes verificam chamada, check-in, débito, republicação e novas datas. Quatro novos testes e suíte completa (210), build/typecheck e UI de salvar/Voltar aprovados. Sem nova prova PostgreSQL/Python deste incremento. Implementação feita pela IA e aguardando validação humana antes de commit; não atribuir autoria manual ao usuário.

## Confirmados, remoção e telefone — 26/10/2026

Revisão: não contar previsão como confirmação; preservar ausência e impedir repetição simples de check-in; saldo recalculado na mesma transação da exclusão; manter financeiro separado; rejeitar não administrador. Repetições concorrentes e rollback testados em SQLite, incluindo proteção de outro encontro e débito pago/pendente. Máscara compartilhada com cursor e exclusão junto à pontuação; validação do formulário sem trocar contrato do backend. Modais receberam IDs únicos para rótulos de confirmações sobrepostas. Resultado: 222 testes TypeScript, build/typecheck e conferência visual fictícia aprovados. Sem nova prova externa Prisma/PostgreSQL nem teste físico no celular. Botão duplicado retirado conforme esclarecimento da posição já pedida; vários professores é novo incremento.

## Lista de professores — 26/10/2026

Revisados migração aditiva sem reescrever histórico, nomes ordenados, rejeição de duplicados normalizados, autorização administrativa e transação de lista/resumo. Cinco testes novos cobrem rollback/concorrência, migração e isolamento do encontro. Ajustes nos testes anteriores consideram nova versão/campo sem apagar assert de preservação. Corrigida fixture de horários sobrepostos e uso de objeto SQLite sem protótipo; regras de produção não foram relaxadas. Resultado: 227 testes TypeScript, build/typecheck, geração/validação Prisma e UI fictícia passaram. SQLite v11 com backup/preservação real, PostgreSQL ainda v10. Não afirmar validação externa por tipagem/configuração. Implementação pela IA, pendente de validação humana/commit.

## Revisão de evolução da graduação — 27/10/2026

Revisados contagem exclusiva de PresencaAula confirmada, aulas únicas/elegíveis, crédito manual explícito, datas de início não inferidas, regras por faixa sem obrigatoriedade por cor e aprovação humana. Corrigido marco para guardar IDs de aula, impedindo recontagem ao recriar presença antiga. A regra e o estado são revalidados em transação; versão evita duplicar promoção, assinatura impede confirmar critério desatualizado. Histórico registra ajustes/exceções com motivo e snapshot. Troca fora da ficha bloqueada, inclusive contra edição comum concorrente. Aluno consulta só a própria trajetória e apenas sinaliza; responsável segue vínculos; financeiro não é liberado por consultar trajetória. Pedidos idempotentes por versão e listagem restrita ao administrador.

Falhas de migração/versionamento e fixtures foram corrigidas preservando os testes de dados antigos. 16 testes novos, suíte final 243, build/typecheck, Prisma e UI fictícia passaram. SQLite v12 com backup/preservação de 23 tabelas; nenhuma validação externa PostgreSQL nem alteração no Supabase, que aguarda autorização. Sem autoria manual inventada e sem afirmar validação no celular. Implementação pendente de avaliação humana/commit.

## Revisão do catálogo padrão — 27/10/2026

Conferidos catálogo completo de vinte faixas, contraste moderado, listras kids/corais, nomes/IDs legados preservados, graus e regras independentes. Antigas rotas de metadados retornam 409, sem permitir contornar a retirada de controles pela interface. GET usa ordem fixa e novo aluno inicia pelo padrão. Não inferir restrições de idade ou progressão automática do gráfico fornecido. Migração 13 é nova; teste separado verifica mudança de metadados sem perda de alunos/graus/regras.

246 testes TypeScript e build/typecheck passaram. UI fictícia salvou e reabriu meta kids. SQLite local preservou 25 tabelas e identidades das nove faixas com backup/FKs. Tentativa inicial de HTTP sob restrição do ambiente falhou por EACCES; execução local autorizada passou. Não há nova execução PostgreSQL externa/Python, nem autorização de Supabase/commit.

## Revisão da retirada de tempo — 27/10/2026

Não bastava esconder inputs: configurações antigas poderiam continuar bloqueando promoções. Cálculo agora ignora meses/permanência, e API rejeita novas exigências de tempo; aceita campos omitidos ou neutros. Colunas/snapshots antigos preservados, sem migração desnecessária. Data inicial ainda filtra presenças elegíveis, sem espera mínima. Assinatura versionada impede confirmação com a tela da regra anterior. Testes verificam liberação por aulas/graus, recusa de novos meses e preservação de histórico antigo; 246 testes e build/typecheck passaram. UI fictícia de salvamento confirmada. Não houve validação externa PostgreSQL ou commit.

## Revisão da simplificação final — 27/10/2026

Conferida separação entre configurar aulas da faixa e conceder grau do aluno. Pedido reduzido {aulasPorGrau} não pode limpar destino anterior. Quatro graus efetivos nas faixas cobertas, sem permitir quinto por promoção ou associação nova, sem rebaixar legado. Preta/corais não recebem automaticamente a regra de quatro. Permissões, presenças confirmadas e histórico continuam exigidos. UI não expõe CRUD de graus. 248 testes e build/typecheck passaram; prova focada adicional de 16 testes passou após assert de recusa do quinto. UI fictícia confirmou concessão e próximo grau bloqueado até mais aulas. Nenhuma migração nova, validação externa ou commit.

## Revisão sem justificativa e lista de datas — 27/10/2026

Retirada de justificativa não pode abrir permissão ao aluno ou apagar o histórico. Default no servidor mantém evento automático; teste permite correção para cima/baixo pelo administrador e recusa aluno, verifica autor/data/antes/depois e evento anterior intacto. Lista filtra somente grau para não apresentar ajuste como recebimento; datas são registros de concessão no sistema. 249 testes aprovados, build/typecheck final aprovados e UI fictícia validada. Preservação da base de QA confirmada após reinício sem ressemear. Integração WhatsApp apenas planejada, sem provedor/enviado real ou garantia de leitura. Sem nova migração/validação externa/commit.

## Revisão de categorias e Comunicados — 27/10/2026

Conferida identidade distinta para mesma cor em categorias diferentes, 13/2/5 opções somente até preta e ausência de idade inferida. Migração 14 somente acrescenta; campos/vínculos/graduações anteriores preservados, dados legados atuais continuam selecionáveis sem reclassificação silenciosa. Regra por ID garante metas independentes; limites reconhecem nomes completos, sem impor quatro à preta. Comunicação reutiliza autorização existente e separa seleção de aluno da ficha; chave evita manter rascunho entre destinatários. Portal e resposta mantidos; nada externo enviado.

252 testes, build/typecheck e UI fictícia passaram. Migração local/QA com backup, 25 tabelas fora do catálogo preservadas e vinte faixas antigas idênticas; scripts externos preparados sem execução. Estado de leitura apenas explícito Ciente, sem prometer compreensão. Código/documentação aguardam validação humana; nenhum commit/push.

## Revisão de planos opcionais — 27/10/2026

Conferida preferência apenas visual, padrão oculto e administrativa. Salvar/desativar não altera planos, saldos, check-ins ou débitos; teste mantém bloqueio de cota. Modelo separado evita misturar visibilidade com consumo. Aluno não pode mudar configuração. Aulas realizadas não conta reserva, ausência, cancelamento/futuro nem duplica encontro. UI sem cartões ilimitados, sem bloco de cadastros anteriores e com débitos acessíveis. Novo banco/migração aditivos, histórico de 11–14 preservado.

256 testes, build/typecheck e geração/validação Prisma aprovados; UI com dois alunos fictícios conferida. Migração local/QA preservou 26 tabelas com backup; Supabase não acessado. Nova conta limitada criada apenas na QA depois da prova de preservação. Preferência da QA retornou a false após testar ambos os estados. Sem novos testes Python ou validação PostgreSQL externa. Commit/push continua pendente de validação humana.

## 27/10/2026 — revisão de comunicados, ranking e fotos

Revisados: aluno/responsável como destinatário principal; não prometer entrega sem conta; uma confirmação por cadastro; lote atômico e repetição sem duplicação; aluno não envia lote nem altera foto alheia; responsável restrito ao dependente; ranking sem contatos/finanças; confirmação/datas/cancelamento/duplicação e empate; limites de arquivo, JPEG e contrato estrito; preservação dos dados anteriores.

Erro identificado em teste visual: prévia de foto criada com blob URL foi bloqueada pela política de imagens do servidor. Correção: FileReader + data URL e normalização canvas, mantendo CSP existente, sem liberar blob nem scripts. Reteste visual de seleção e salvamento aprovado, foto apareceu no ranking. Ajustada atualização do avatar após salvar/remover e removido botão Hoje duplicado.

264 testes TypeScript aprovados; geração/validação Prisma e build/typecheck aprovados. UI distinta da suíte, conferida com fictícios. Migrações locais16/17 preservaram27 tabelas anteriores com backup. SQL PostgreSQL e lógica Prisma preparados, sem execução externa. Supabase permanece v10 por pedido explícito. Conjunto ainda não commitado; revisão humana pendente.

## Ranking renovável — 27/10/2026

Revisada diferença entre iniciar a contagem de um novo período e apagar o histórico. Implementação filtra registros por mês/ano civil; não usa contador acumulado nem agenda de reset. Evita misturar anos e mantém consulta a período anterior. Em ano corrente exclui futuro. API rejeita mes+ano simultâneos; a página acompanha a virada, preservando consulta histórica. Testes atravessam dezembro/janeiro, mês vazio e ano encerrado. Nova suíte267pass/0fail e build/typecheck aprovados; UI dos dois perfis conferida. Nenhuma alteração no schema, PostgreSQL ou Supabase. Sem commit/push.


## Revisão do enquadramento de fotos

Conferida geometria única entre prévia e JPEG, preservação de proporção, afastamento com fundo branco e alcance do topo/laterais em zoom alto. Uma asserção inicial foi corrigida para tolerar arredondamento de ponto flutuante. Dez testes direcionados passaram: quatro da geometria e seis existentes de fotos/ranking, incluindo autorização por aluno/dependente. Chrome com imagem sintética confirmou ajuste, arraste, aplicação, salvamento e persistência após recarregar, sem fotos reais alteradas. Gesto de pinça implementado, sem ensaio físico em celular. Suíte completa não repetida nesta alteração de interface.


## Revisão da apresentação dos históricos

Preservada a projeção e todos os eventos de graduação; não foi deduzida duplicação física pela captura. Quatro testes existentes de histórico passaram, cobrindo ajustes, promoção, cadastro legado sem data e preservação dos eventos. Build/typecheck aprovados, com aviso conhecido de bundle acima de 500 kB. Chrome com SQLite fictício confirmou dois cartões inicialmente recolhidos, abertura e fechamento independentes pelo teclado, ajustes no mesmo dia com horários diferentes e contagens preservadas. Conferência visual em 390x844, viewport restaurado. Nenhum cadastro real alterado; suíte completa não repetida para esta mudança de interface.


## Revisão do histórico único

Correção de escopo após o proprietário considerar a versão anterior dividida demais. Seis testes novos da projeção passaram, cobrindo início real, exclusão de ajustes/solicitações, ausência de datas legadas, período anterior, fuso e duas concessões no mesmo dia, sem mutar eventos. Build/typecheck aprovados, com aviso conhecido do bundle. Chrome em SQLite fictício mostrou somente Histórico, com dois graus e início na faixa, em ordem, e recolhimento por teclado. Conferido em 390x844 e viewport restaurado. Nenhum cadastro real alterado, sem migração; suíte completa não repetida.


## Revisão do botão duplicado de saída

Removida somente a instância do rodapé de perfil. Build/typecheck aprovados com aviso conhecido do bundle acima de 500 kB. Chrome com SQLite fictício confirmou zero botões Sair da conta no conteúdo do perfil, uma opção no menu e retorno efetivo ao login ao acioná-la. Nenhum cadastro ou sessão real alterado. Não foram criados testes que espelham a remoção de uma linha; suíte automatizada não repetida para esta alteração de interface.


## Revisão visual da agenda do aluno

Sete testes existentes de datas/calendário passaram; build/typecheck aprovados com aviso conhecido do bundle acima de 500 kB. Chrome com SQLite fictício conferiu calendário/título em uma linha, separação Aulas/Check-in, cartões em 390x844 e 1440x900, cancelamento e novo registro de check-in com contador atualizado e dia sem aulas. Viewport restaurado. Identificado aviso com ícone em linha separada e fonte pequena; aplicada regra flex/fonte de 12 px restrita à ação da agenda e novo build aprovado. Nenhuma presença, cobrança ou sessão real alterada. Suíte completa não repetida para esta alteração de apresentação.
