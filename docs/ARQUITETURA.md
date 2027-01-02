# Arquitetura — Academia de Jiu-Jitsu

## Cópia externa do banco no Drive

Rotina operacional no host `scripts/backup-drive-vps.py`, separada da API/Docker, usa o dump já validado por `backup-vps.sh` e a mesma trava. Remotos rclone drive.file + crypt, credenciais privadas 0600 no host. Objetos por projeto/data/hash sem sincronização destrutiva; comprovante local só após releitura integral e comparação SHA-256/tamanho. Timers independentes 04h15/05h em São Paulo e OnFailure reaproveitam o alerta existente. Não altera o banco nem inclui mídias/configurações. Implementado localmente; OAuth e validação real externos pendentes. [Operação](BACKUP_GOOGLE_DRIVE.md).

## Parabéns pelo WhatsApp

O módulo `whatsapp/aniversarios` mantém agenda independente de mensalidades, com `WHATSAPP_ANIVERSARIOS=false` por padrão. Configuração JSON auditada em `ConfiguracaoAniversario`, autorização de número atual/vinculado e reserva atômica em `DisparoAniversario` por aluno/data. SQLite 32 e PostgreSQL 20261226090000 adicionam tabelas privadas sem alterar registros anteriores. Modelos de aniversário são Marketing, validados por texto, categoria, idioma e aprovação. Não há reenvio automático após reserva/resultado ambíguo nem endpoint de disparo manual. Rotas administrativas consultam candidatos, modelos e últimas tentativas; recibos seguem nos logs do webhook. [Contrato e operação](WHATSAPP_ANIVERSARIOS.md).

## Busca de limites nas Configurações

A página administrativa reutiliza a coleção de alunos já autorizada do Store e os editores PlanoAlunoEditor/SaldoMensalAlunoEditor, com chave por aluno para reiniciar o estado ao trocar de cadastro. Busca não grava; os PUT existentes de plano/saldo continuam sendo a única aplicação de limite. O combobox genérico SelecionarAluno atende a nova tela e a liberação da equipe técnica por um wrapper que preserva os rótulos de instrutor/professor. Estado de leitura/erro da coleção impede editar um cadastro a partir de lista indisponível. Sem novos endpoints, permissões ou migrações.


## Cobrança configurável e modelos por versão do texto

Tabelas aditivas ConfiguracaoCobranca (singleton auditado) e DisparoMensalidade (reserva por aluno/data/horário, FK/índice da mensalidade). As migrações preservam preferências e reservas legadas. Rotas administrativas GET/PUT /api/configuracoes/cobranca e GET/POST /api/configuracoes/cobranca/modelos. O prazo é lido também dentro das transações de check-in/reserva adicional nos dois repositórios. O portal retorna somente pendências próprias que atingiram o prazo e texto configurado.

O agendador consulta a configuração a cada minuto, usa Brasília e janela de cinco minutos, agrupa mensalidades por aluno e reserva cada ocorrência antes do transporte. Não há fila de disparos atrasados. Textos do WhatsApp com {link} viram modelos pt_BR com uma variável e nome derivado do SHA-256 do texto; submeter é uma ação administrativa explícita. O transporte confere aprovação, categoria UTILITY e corpo exato antes do POST de mensagem. Não usa modelo antigo/Marketing como fallback. META_WHATSAPP_CONTA_ID identifica a WABA para consulta/gestão. Credenciais continuam privadas, disparos condicionados à chave de ativação e mapa de autorização existentes.

A janela de cobrança depende de bloqueio + seção ativa (e retorno de foco/visibilidade), sem ser reaberta pelas consultas periódicas. O banner fica visível inclusive nas outras seções; fechar não altera o bloqueio do servidor. [Guia](COBRANCA_MENSALIDADES.md).


## Perfil de professor

`Usuario.perfil` admite `professor` vinculado ao próprio Aluno; contas antigas sem matrícula continuam válidas. `desativadoEm` impede identificação, login e recuperação da conta desativada; a desativação também invalida convites e remove sessões. O administrador gerencia esses cadastros em `/api/professores`, sem poder editar administradores por essa rota. A concessão atual exige faixa roxa/marrom (instrutor) ou preta (professor), além de aluno ativo com acesso próprio e senha já ativada; altera somente perfil e desativadoEm da conta, preservando identidade, senha, sessões e autoria. A retirada retorna o perfil a aluno; contas antigas sem matrícula mantêm desativação/reativação com revogação de sessões. Apenas administrador acessa `/api/professores`, incluindo candidatos e GET/PUT `/alunos/:id`. SQLite 30 e PostgreSQL `20261221120000_professor_aluno` ampliam a restrição de vínculo para professor, sem converter contas. O portal resolve exclusivamente o alunoId da sessão, verifica matrícula/acesso principal e mantém suas regras financeiras. Comunicados da equipe incluem o professor como destinatário na condição de aluno. O título deriva da faixa atual do catálogo, reconhecida pelo nome padrão completo ou legado, sem busca parcial por palavras/cor; faixas infantis com detalhe preto não são elegíveis. A API filtra candidatos e recusa POST/PUT de nova liberação fora dessas três faixas. O perfil técnico continua professor, com o mesmo conjunto de permissões; funcaoDocente na sessão e funcao na gestão determinam os rótulos. Não há promoção automática nem nova migração neste ajuste. Acessos anteriores não são apagados e podem ser retirados na equipe técnica. A UI alterna áreas sem trocar a autenticação; a sessão consulta o perfil atual na API e a tela o atualiza ao ganhar foco ou a cada 30 segundos visíveis.

`requireProfessor` admite professor e administrador nas rotas de agenda/chamada e evolução de graduação. Uma lista fechada libera ao professor somente os cadastros individuais e acessos familiares de alunos; bolsas e mensalidades são recusadas no corpo e campos financeiros não entram nas respostas cadastrais. As demais rotas continuam administrativas. O frontend abre Treinos e carrega somente alunos, aulas e turmas; o menu esconde os módulos restritos e o cadastro administrativo de professores. [Contrato e validação](PROFESSORES.md).

## Homenagem por troca de faixa

O portal autenticado devolve `trocaFaixa` com o identificador do evento e o nome da faixa atual. SQLite e PostgreSQL consultam os eventos de faixa e ajuste do aluno vinculado, em ordem de versão. A projeção ignora a graduação inicial, os ajustes que só mudam o grau e os eventos que já não correspondem à faixa atual. O navegador guarda a dispensa por evento e rota do portal. O atlas de artes faz parte dos arquivos estáticos da interface. Nenhuma migração é necessária.

## Lembretes de mensalidade pelo WhatsApp

`GET/POST /api/whatsapp/webhook` é montado antes do parser JSON e dos middlewares de sessão/CSRF. O GET valida um token próprio e devolve o desafio; o POST exige assinatura HMAC-SHA256 da Meta com a chave secreta do aplicativo sobre bytes originais, sem descompressão intermediária. Há limite de 1 MiB, validação do envelope, seleção do Phone Number ID configurado e omissão de mensagens recebidas. Registra somente referência SHA-256 da mensagem, estado, instante e códigos numéricos nos logs privados. O aceite do envio imprime a mesma referência com o ID da mensalidade. Não grava conteúdo/telefone nem altera pagamentos, bloqueios ou reservas. Deduplicação limitada em memória reduz repetição nos logs, sem pretender ser histórico durável. Sem migração nesta etapa; ausência de configuração responde 503 e mantém o envio independente. [Contrato, limites e ativação](WHATSAPP_MENSALIDADES.md#webhook-oficial-confirmação-e-falhas).

O servidor Express agenda a consulta de vencimentos em São Paulo. O repositório reserva um registro privado por mensalidade em `LembreteMensalidade` no SQLite e no PostgreSQL e mantém o resultado. O módulo confere a autorização do número e revalida cadastro e pagamento antes de chamar o adaptador selecionado. O provedor Meta recebe o telefone autorizado, o modelo oficial em português e o endereço do portal. O transporte WAHA continua disponível para instalações anteriores. O histórico e a regra do bloqueio pertencem ao Tatame. [Configuração do piloto](WHATSAPP_MENSALIDADES.md).

## Cadastro em lote e preferências da academia — 11/12/2026

`POST /api/alunos/lote` valida até 100 cadastros antes da gravação. O repositório grava o lote e as primeiras mensalidades na mesma transação em SQLite e PostgreSQL. A cobrança inicial também é opcional no cadastro individual, usa a competência do vencimento e é omitida para bolsistas. A preferência `mensagemAniversario` é texto opcional em `PreferenciasAcademia`, com o modelo padrão quando estiver vazia. O portal recebe a mensagem personalizada no dia do aniversário.

## Atualização da interface na VPS — 11/12/2026

O Express serve o `index.html` com `Cache-Control: no-store` na entrada e nas rotas da interface. A página aberta compara os nomes dos arquivos JavaScript e CSS gerados pelo Vite com o HTML publicado. A consulta usa o mesmo domínio e ignora o cache. A troca ocorre quando a pessoa aciona o botão de atualização ou recarrega a página.

## Listagem de graduandos — publicada em 11/12/2026

`GET /api/graduacoes/graduandos` usa a autorização administrativa e o cálculo de `progressoGraduacao`. A projeção devolve somente identificação do aluno ativo, faixa, grau, contagem desde o início na faixa, aptidão para grau ou faixa e pedido de revisão. A tela usa a rota existente de graduação individual para registrar promoções e ajustes, incluindo a checagem de versão, critérios e histórico. A listagem reutiliza o modelo de dados atual.

## Backup do banco de produção — 11/12/2026

A VPS executa um serviço `systemd` diário independente do deploy. A tarefa localiza o contêiner do Tatame pelas etiquetas do Compose e passa a conexão do PostgreSQL ao cliente temporário via entrada padrão. O cliente valida o certificado do Supabase, gera o dump do esquema `public` e confere o arquivo antes de gravar a cópia diária no disco privado da VPS. [Escopo, agendamento e restauração](PUBLICACAO_VPS.md#backup-diário-do-postgresql-na-vps).

## Aparência das faixas — publicada em 11/12/2026

FaixaGraduacao acrescenta `padraoVisual` opcional (lisa/listra/blocos) e `corDetalhe` opcional (hexadecimal #RRGGBB), com migrações aditivas SQLite 26/PostgreSQL e checks no banco. O contrato de escrita aceita campos opcionais; listra/blocos explícitos exigem cor de detalhe. Escritas sem os campos preservam os valores existentes. Persistência reutiliza a transação/lock do catálogo e as permissões administrativas existentes. RLS não muda.

`aparenciaFaixa` no pacote compartilhado resolve desenho, detalhe e CSS de fundo para prévia e `Belt`. Campos NULL usam a referência legada, conservando listras após renomeação; desenho explícito tem precedência sobre o nome/referência. O formulário inicializa com essa aparência efetiva e grava a escolha. Nenhum vínculo de aluno, grau, critério ou snapshot é reescrito para mudar o desenho. A migração foi aplicada no Supabase antes da reimplantação e os novos campos foram conferidos pela API publicada.

## VPS em execução — 10/12/2026

Tatame publicado em https://app.gestaotatame.com.br pelo recurso Compose existente do Coolify, fonte `3f7dc6f` da branch de trabalho. Health autenticado confirmou banco Supabase e serviço Python disponíveis; acessos de professor/aluno, bloqueios, cookies e logout passaram via HTTP. Frontend/login abriu no navegador com certificado válido. Migrações e backup conferidos na etapa anterior. E-mail de recuperação ainda desabilitado e integrações reais de vídeos não validadas. Fluxo de publicação é manual por Reimplantar, mantendo o domínio; auto-deploy Git não foi configurado. [Evidências e limites](PUBLICACAO_VPS.md#publicação-concluída-na-vps--10122026).

## Estado externo da preparação VPS — 10/12/2026

Banco brasileiro atualizado por Prisma: 26 migrações concluídas, 38 tabelas com RLS, campos anteriores preservados. Backup lógico public no notebook restaurado em PostgreSQL WASM local antes da execução externa; não é backup completo dos schemas gerenciados do Supabase. O contrato de runtime/serviços abaixo continua igual. Tatame ainda não implantado na VPS: segredo de execução aguarda salvar no Coolify e testes integrados permanecem pendentes. [Evidências](PUBLICACAO_VPS.md#banco-preparado-e-migrações-aplicadas--10122026).

## Publicação em VPS — preparação local em 10/12/2026

Compose define tatame (Node 24, frontend compilado e API em 3333) e analytics (Python 3.13, FastAPI/Pandas em 8000, rede interna). Apenas tatame deve receber domínio no proxy Coolify; nenhum serviço usa ports de host. Dockerfile multi-stage gera Prisma e frontend; runtime opera sem root, com tsx em produção. PostgreSQL continua externo; guard de entrada exige DATABASE_URL, APP_ORIGIN HTTPS e flags que impedem SQLite acidental, seed e admin local sem senha. Migração fica em Compose separado, sem execução automática. Liveness do runtime consulta a página HTML; readiness do banco/Python continua autenticada. [Contratos de execução e validação](PUBLICACAO_VPS.md).

Fixadas dependências transitivas cross-spawn 7.1.1 e effect 3.22.1 no mesmo major para sanar avisos da cadeia Prisma. Testes/build/Prisma e validação Compose passaram; imagens, proxy, DNS, certificado e integrações online ainda não validados nesta etapa. Nomes propostos para o domínio informado: app.gestaotatame.com.br e painel.gestaotatame.com.br. Sem mudança de arquitetura para múltiplas academias, transferência de banco ou escolha de armazenamento de vídeos.

## Provedores de vídeo e conexão da publicação — complemento de 10/12/2026

`modules/tecnicas/fontes.ts` contém `BibliotecaVideos` e o contrato servidor `ProvedorVideo`. As rotas autorizam sessão/aluno/acesso e cuidam dos metadados; delegam normalização, verificação e operações de arquivo à biblioteca. A implementação padrão adapta Drive, Arquivos/Storage e links externos já aceitos. Um provedor futuro é registrado na construção da API, sem alterar o modelo de domínio ou expor credenciais. Referências existentes são preservadas; transferência física de arquivos e integração com serviços novos continuam explícitas. Fotos permanecem no módulo Arquivos, sem migração nesta mudança.

POST/PUT agora chamam saveVideoTecnica, conectando a fila idempotente. Leituras autenticadas de técnicas/comunicados/lotes/histórico processam pendências pela data do domínio; sem cron nem dependência de temporizador em memória. O processador pode modificar a fila e criar comunicados durante essas leituras, antes da projeção autorizada da resposta. Nenhuma leitura pública aciona o processamento. Pagamento, direito de acesso e confirmação de leitura continuam separados da publicação e do armazenamento. Este complemento supera a descrição de rotas ainda desconectadas na seção inicial do passo 1 abaixo.

## Persistência de avisos de técnicas — 10/12/2026

Contrato `Repository` completo também em `PrismaRepository`: publicação enfileira por videoId apenas na transição para publicado; conflito só atualiza autor de fila não processada. Fila, vídeo, lote, comunicados, entregas e marca de processamento são gravados na mesma transação. Processamento filtra biblioteca ativa/publicação/data, utiliza o planejador compartilhado e mantém o lock transacional 74192501 usado nas exclusões. Alteração de configuração também usa o lock e verifica pendências elegíveis, como no SQLite. A fila processada permanece como marcador contra reenvio; excluir o vídeo a remove por cascade. Sem destinatários elegíveis, a fila é concluída sem lote, conforme o comportamento SQLite existente.

Schema `NotificacaoTecnica` já existia no rascunho; esta entrega acrescenta sua migração PostgreSQL faltante e índice do autor. RLS/revogação de acesso público e papéis da Data API mantêm a tabela interna, acessível pela conexão privada da API. Nenhum preenchimento retroativo. As rotas ainda não utilizam o novo método de publicação nem acionam o processador: a ativação funcional será outra etapa. Teste integrado usa PGlite/pg/Prisma com banco efêmero, sem `.env` ou conexão externa; o modelo de uma conexão do PGlite limita sua validade para concorrência real.

## Graduação personalizável — 06/12/2026

Esta seção substitui as descrições históricas de catálogo fixo e RegraGraduacao 1:1 com faixa. CategoriaGraduacao passa a ter identidade, nome/chave normalizada únicos, intervalos etários opcionais, ordem e situação. FaixaGraduacao recebe categoriaId opcional (FK Restrict), limiteGraus opcional e referenciaVisual preservada para listras após renomeação; ordenação usa o campo persistido, sem controle numérico no formulário. ordenarCadastro atribui a posição final a novas categorias/faixas e a faixas movidas de categoria dentro da transação; edições mantêm a posição existente. Ordem é opcional no contrato de escrita por compatibilidade e não permite reordenar manualmente os cadastros. Os vinte registros legados sem categoria continuam disponíveis em bloco recolhido e nos seletores. Categorias originais iniciam sem restrição de idade para não mudar regras vigentes por suposição.

RegraGraduacao passa a 1:N por faixa, com uma regra geral (ambas idades null) e intervalos específicos (mínima obrigatória, máxima opcional). Índices parciais garantem uma geral por faixa e início de intervalo único. Validação de sobreposição e limites da categoria ocorre sob BEGIN IMMEDIATE no SQLite e advisory lock 74192502 em transação PostgreSQL, o mesmo usado para alterações de catálogo/regras/promoções. O backend escolhe a específica pela idade completa atual, senão a geral; fora da categoria/inativa não aplica critérios. Regras sem meta não liberam promoção. A categoria orienta os critérios e não reclassifica automaticamente o aluno; seleção de faixa segue a decisão do professor. Categoria inativa bloqueia novas atribuições também na API e na transação de cadastro/família.

GET /api/graduacoes continua devolvendo o array de faixas/graus, acrescido dos metadados. GET /api/graduacoes/categorias é autenticado. CRUD /categorias e /faixas, GET /regras, PUT /faixas/:id/regra e DELETE /regras/:id são administrativos e mantêm CSRF. PUT de regra aceita regraId para editar o intervalo existente; sem ID, cria intervalo ou mantém compatibilidade com upsert da geral. Contexto React busca categorias e faixas em paralelo; seletor e filtro usam IDs de categoria. Formulário com falha de leitura de regras fica bloqueado até nova consulta, evitando gravar vazios sobre dados desconhecidos.

Renomeação atualiza Aluno.faixa na mesma transação sem alterar grau/estado/eventos. EventoGraduacao recebe faixaAnteriorId/faixaNovaId opcionais e FKs Restrict; a migração faz backfill por nome correspondente, sem alterar strings/snapshots. Faixas referenciadas por alunos, estados, eventos ou destino de regra são protegidas; inativação é a alternativa. Exclusão de faixa sem uso remove graus e regras próprias atomicamente. Excluir categoria vinculada é recusado. Redução do limite de graus abaixo dos graus/metas existentes é recusada. Limites maiores legados são preservados na migração, assim como todos os snapshots históricos.

Migrações: SQLite 25 (reconstrução apenas de RegraGraduacao para remover a unicidade antiga) e PostgreSQL 20261206032134_graduacao_personalizavel, identificador gerado pela CLI oficial do Supabase em diretório temporário e integrado ao catálogo Prisma. Nova tabela com RLS sem políticas públicas, acesso via backend privado. Nenhuma execução no banco online; schema Prisma validado e cliente regenerado. Build da API continua bloqueado pelos dois métodos anteriores de vídeos pausados; não é uma entrega global pronta para implantação.

## Referência autenticada de foto nos participantes — 06/12/2026

ParticipanteTreino, no pacote compartilhado, contém nome e fotoUrl opcional/anulável; AulaAlunoView.participantes usa esse contrato. A projeção do portal mapeia o identificador do seletor confirmadosAula somente para /api/equipe/alunos/:id/foto, sem adicionar alunoId separado, contatos, imagem base64 ou registros individuais da chamada. A URL inclui necessariamente o identificador interno usado pela rota; a afirmação histórica de ausência de identificadores da projeção de 30/11 referia-se ao contrato inicial, apenas com nomes.

ParticipantesTreino recebe objetos, reutiliza AvatarFoto e mantém disclosure nativo recolhido, lista de coluna única e rolagem. Fotos carregam como imagens lazy e seguem tratamento de erro/atualização do componente existente. A gestão constrói as referências a partir de seus dados já autorizados. A rota permanece protegida por sessão, atende somente foto de aluno ativo e responde private, no-store. Não houve mudança de schema, repositório, Storage ou permissões. Conteúdo de fotos não passa a compor as respostas da agenda/portal.

## Movimentação de matrículas — 05/12/2026

Módulo matriculas oferece GET /api/matriculas/relatorio após requireAdmin, com ano validado e retorno agregado ResumoMatriculas do pacote compartilhado. Entradas usam Aluno.dataMatricula; trancamentos e retornos usam EventoMatricula, com deduplicação mensal/anual por referência imutável do aluno. A situação Inativo existente representa matrícula trancada; nenhum terceiro estado foi introduzido. Estado atual e inativos sem data são contados separadamente, sem backfill.

saveCadastroAluno e saveFamilia registram transições na mesma transação do cadastro, nos dois repositórios. Data civil usa America/Sao_Paulo e timestamp servidor. Reenvio/edição sem mudança não gera evento. Nova tabela com FK anulável (SET NULL na exclusão), referência imutável, tipo restrito e índices de vínculo/data. SQLite 24 e migração PostgreSQL 20261206015213_movimentacao_matriculas preparadas; PostgreSQL com RLS e sem grants para anon/authenticated. Relatório lê projeções mínimas no mesmo snapshot, com Repeatable Read no Prisma. Nenhum acesso direto ao banco no frontend.

MovimentacaoMatriculas isola seleção de ano e consulta do filtro financeiro global; usa revision do store, AbortController, prazo de 15s e estados de falha/retentativa. NumerosMatriculas renderiza gráfico rolável e tabela nativa recolhível. Somente labels do contexto de alunos mudaram para Matrícula trancada; turmas continuam com Inativo. [Contrato, regras e limitações](MATRICULAS.md). PostgreSQL externo não validado; pendências Prisma da automação de vídeos permanecem fora deste escopo.

## Projeção dos participantes no portal — 30/11/2026

AulaAlunoView ganha participantes opcional, lista de objetos contendo somente nome. A API nova sempre preenche o campo; a opcionalidade permite mostrar indisponibilidade quando a interface conversa com uma API anterior. Não são expostos alunoId, check-in de terceiros, telefone, e-mail ou estados individuais da chamada. Checkin/presenca próprios e demais regras do portal permanecem iguais. A lista só é projetada para encontros atuais/futuros agendados; passado/cancelados recebem lista vazia e a interface não oferece esse painel.

confirmadosAula foi movido para packages/shared, com reexportação pelo módulo web anterior. A função deduplica por alunoId internamente, exclui ausência e previsão sem participação e inclui presença manual. O portal agrupa check-ins/chamada por aula uma vez por consulta e mapeia o resultado a nome. A gestão usa o mesmo seletor com seus dados autorizados já existentes. ParticipantesTreino é um disclosure nativo compartilhado, sem nova consulta/estado/temporizador; a atualização reutiliza o fluxo existente. Não há mudança de schema, política RLS ou endpoint de escrita.

## Materialização automática da grade — 30/11/2026

Aula.automatica é um marcador interno booleano, false por padrão para preservar todos os encontros anteriores. Não integra o contrato público de Aula; os repositórios removem o marcador das respostas. SQLite usa migração 23, após a migração 22 já existente localmente. PostgreSQL possui migração aditiva 20261130045726_agenda_grade_automatica, ainda não aplicada externamente. O arquivo foi iniciado pela CLI Supabase em diretório temporário e integrado ao catálogo Prisma do projeto; schema validado e cliente gerado, sem alterar o banco online.

O planejador compartilhado recebe turmas/horários/vínculos/alunos, encontros e IDs com atividade. Gera hoje + 59 dias, respeitando o dia da semana e a unicidade horário/data. Repositórios executam o plano em transação. SQLite usa BEGIN IMMEDIATE; Prisma usa advisory transaction lock 74192504 e trava as aulas futuras em ordem de ID antes de consultar atividade. Escritas de turma, exclusão e criação manual usam o mesmo lock. Salvar/desativar/remover turma inclui reconciliação na transação; GET autenticado de agenda/portal renova a janela. Não há cron/processo residente nem backfill de dias anteriores.

Somente automáticos futuros livres são atualizados/cancelados pela grade. Check-in, chamada, liberação e débito protegem o encontro; alterações individuais de nome/professores e cancelamento manual retiram seu gerenciamento automático. Aulas anteriores à mudança e extras ficam intactos. Cancelamentos da grade têm motivo próprio e podem ser restaurados quando o mesmo horário reativa. Publicação não gera presença ou cobrança. O modo agendaAutomatica=false existe para fixtures históricas que publicam explicitamente; a aplicação normal usa true por padrão. Testes novos exercitam o modo ativo.

As duas pendências de implementação Prisma da automação de vídeos (saveVideoTecnica/processarComunicadosTecnicas) já existiam e continuam pausadas. O typecheck global permanece bloqueado por elas; não foram ocultadas ou implementadas por este incremento.

## Navegação unificada de treinos — 30/11/2026

App mantém os identificadores internos aulas/turmas e seus recursos obrigatórios separados, mas apresenta somente Treinos nos menus lateral e móvel. O estado visual ativo é derivado da página: turmas pertence ao item aulas/Treinos, sem outro estado ou efeito de sincronização. AulasPage recebe onGerenciarGrade e TurmasPage recebe onAgenda; os callbacks alteram a navegação interna. Assim, falha de alunos continua afetando a configuração da grade sem se tornar requisito adicional da agenda. Presenças mantém seu atalho para a agenda. Nenhum contrato de API, modelo de dados ou regra de participação foi alterado.

## Diagnóstico seguro da recuperação — 28/11/2026

O adaptador Resend converte falhas em ErroEnvioRecuperacao, com código fechado para configuração, resposta do provedor, tempo esgotado ou conexão. Rejeições HTTP preservam somente o status, sem ler o corpo. A rota registra etapa e código/status; erros de outras etapas recebem apenas processamento. Mensagem/stack originais, chave, destinatário e URL de recuperação não entram no diagnóstico. Espaços nas pontas da chave ou quebras de linha na configuração são recusados no envio, sem modificar o segredo. O prazo de 1,2 segundo, a reserva por usuário e a resposta pública 202 permanecem; 202 não comprova envio ou entrega. Não há reenvio automático nem mudança de schema/autorização. Cobertura local inclui respostas HTTP, falhas de rede/tempo, configuração malformada, omissão de segredos e resposta uniforme para conta existente/desconhecida.

## Hospedagem de demonstração com entrada direta — 24/11/2026

O domínio diário aponta para um deployment Production/gru1, com as variáveis servidoras existentes também nesse alvo. PASSWORD_RESET_ORIGIN tem valor HTTPS diário próprio em Production e sentinela preview nas prévias. Standard Protection mantém Vercel Authentication em prévias e URLs geradas; domínios de produção chegam à aplicação, que continua exigindo sessão e papel para os dados. Não há bypass de automação ou link temporário. A autenticação do Tatame não foi alterada nesta liberação.

A migração de cidade descrita abaixo foi aplicada no projeto brasileiro com checksum do arquivo commitado, e a fonte `fd05301` está publicada. Colunas anteriores preservadas por hashes, novos campos null e RLS mantida. A afirmação anterior de ausência de execução externa registra a etapa de preparação. [Evidências e limites](ACESSO_DEMONSTRACAO.md#cidade-publicada-e-conferida).

## Cidade opcional de treino — 24/11/2026

`HorarioTurma.cidade` e `Aula.cidade` são textos anuláveis, limitados a 80 caracteres. O schema compartilhado da API aceita ausência, null e texto; remove espaços nas pontas e normaliza vazio para null. Os contratos TypeScript mantêm a propriedade opcional para compatibilidade com consumidores anteriores. SQLite recebe a migração 21 e PostgreSQL a migração aditiva `202611240001_cidade_treino`, sem backfill; registros existentes recebem null. As listas explícitas de colunas do repositório SQLite incluem cidade. Migração PostgreSQL preparada e schema validado, sem execução externa nesta entrega.

O agrupamento visual de dias considera também a cidade para não misturar programações em locais diferentes. A publicação da grade copia cidade para `Aula`, assim como os demais dados históricos. O reenvio idempotente de aula personalizada compara também a cidade normalizada; requisição com mesmo identificador e outra cidade retorna conflito. Alterar a grade não reescreve aulas existentes. As permissões administrativas e a consulta do portal permanecem as mesmas.

`CidadeTreino` concentra a etiqueta acessível e retorna null quando o campo está vazio. Formulários permitem texto livre sem required; não foi adicionado cadastro de cidades, filtro geográfico ou bloqueio de choque entre locais.

## Bolsa de mensalidade

`Aluno.bolsista` é um booleano, com padrão falso para cadastros antigos. A migração acrescenta somente essa coluna. SQLite e PostgreSQL leem o estado da bolsa dentro da mesma transação que grava uma mensalidade. A consulta administrativa deriva o estado `pausada` para cobranças não pagas de bolsistas. O mesmo critério mantém as cobranças pausadas fora da previsão, dos atrasos e dos indicadores. O portal e o check-in verificam a bolsa ao aplicar o bloqueio por mensalidade.

## Treinos por data e vídeo privado do Drive

O treino por data é uma `Aula` de origem `extra` vinculada a uma turma ativa, sem `origemHorarioId`. A criação reutiliza a seleção de alunos previstos e a gravação da aula em uma transação. A exclusão trava a aula no PostgreSQL ou usa uma transação de escrita no SQLite, rejeita vínculos de participação ou cobrança e remove somente os previstos junto do encontro. O esquema dos bancos permanece o mesmo.

Vídeos do Drive usam referência interna `drive://` em `VideoTecnica.url`. A conta de serviço valida tipo, tamanho e vínculo com a pasta configurada. A rota do player é autenticada no contexto do aluno ou dependente e verifica o direito de acesso a cada chamada. O servidor usa a API de mídia do Drive e responde sem cache compartilhado. Os caminhos de YouTube, Vimeo e Storage continuam disponíveis nos contratos existentes.

## Contas já ativadas e histórico de graduação

O convite de ativação exige uma conta sem senha também na gravação condicional do SQLite e do PostgreSQL. A rota de status retorna apenas um booleano para a ficha administrativa. Recuperação de conta ativa usa o fluxo por e-mail.

O campo existente `EventoGraduacao.regraSnapshot` conserva os parâmetros da regra. Ao ajustar a graduação ou mudar a faixa, o snapshot pode conter também `estadoAnterior` com data de início e as duas contagens. A projeção `historicoFaixas` usa os totais registrados nos eventos e lê os snapshots antigos sem inventar a divisão das aulas. Esses ajustes usam o esquema de banco existente.

## Chamada em lote

A tela envia os IDs dos check-ins selecionados para `POST /api/aulas/:id/chamada`. A rota administrativa grava as presenças em uma transação na tabela `PresencaAula`. O servidor ignora check-ins que perderam a elegibilidade, incluindo cancelamentos e marcações feitas depois que o professor abriu a lista.

## Instalação pelo navegador

O Vite publica `tatame.webmanifest` e os ícones do Tatame como arquivos estáticos. O navegador usa o manifesto para instalar o app e abrir a rota inicial em janela própria. A primeira versão carrega as telas e os dados pela rede, com a autenticação da aplicação.

## Check-in antecipado

O portal devolve os limites e a liberação aplicáveis a cada aula publicada, além dos resumos dos períodos atuais. SQLite e PostgreSQL validam a cota pela data da aula antes de gravar o check-in na transação existente. A gestão lê o mesmo registro em **Presenças**. A confirmação da chamada continua em `PresencaAula`, com bloqueio para datas futuras. O fluxo usa o esquema existente.

O cancelamento do aluno usa `DELETE /api/portal/aulas/:id/checkin/:checkinId`. O portal do responsável aplica a mesma regra de permissão usada para fazer check-in. SQLite e PostgreSQL conferem o vínculo com o aluno e a ausência de marcação na chamada dentro da transação. O ID do check-in evita que um reenvio antigo apague um check-in novo da mesma aula. A operação remove o aviso e recalcula o saldo. A cobrança adicional permanece vinculada à aula.

## Recuperação de senha — 05/11/2026

`RecuperacaoSenha` guarda um pedido por usuário, indexado pelo hash do token. O pedido fica vinculado ao e-mail e à credencial vigentes. A API verifica acesso ativo no pedido e no resgate. O resgate troca a senha, consome o token, encerra as sessões e revoga o convite anterior na mesma transação. O controle de reenvio por conta é compartilhado pelo banco. O limite geral de tentativas de login continua em memória por processo. O adaptador de e-mail usa a API do Resend e a origem HTTPS configurada no servidor. [Fluxo e configuração](ACESSO_ALUNO.md#recuperação-de-senha-e-senhas-comuns--05112026).

Na gestão de comunicados, a API tem rotas administrativas de exclusão para um destinatário ou para todo o envio coletivo. A camada de persistência apaga os vínculos e as mensagens juntas em uma transação, usando o esquema existente. [Contratos de comunicados](COMUNICADOS.md).

No portal, `useComunicados` compartilha consulta e confirmação entre `StudentPortal` e `Comunicados`: o cartão de pendências, o contador e a lista usam a mesma resposta por base de acesso. A confirmação atualiza a caixa apenas com a resposta persistida pela API; versões de consulta descartam respostas antigas. O hook atualiza ao entrar, no retorno à janela e a cada 30 segundos em página visível, com timeout de 15 segundos na consulta. Falha conserva dados carregados do mesmo contexto e expõe erro. O portal familiar continua usando a base do dependente e suas verificações existentes. Não há novo contrato ou tabela nesta alteração de 20/11/2026.

Em 22/11/2026, a ficha administrativa passou a reutilizar `Comunicados` com `admin` e `somenteConsulta`, com montagem por ID de aluno. Esse modo não oferece envio, exclusão ou confirmação. `GET /api/alunos/:id/comunicados`, já protegido por `requireAdmin`, acrescenta a projeção opcional `destinatario` (nome/perfil da conta atual) ao contrato `ComunicadoAlunoView`; `ComunicadoAluno` persistido permanece igual. A API projeta somente esses campos de usuário. `resposta`/`respondidoEm` existentes sustentam o estado e o primeiro horário de ciência; consulta e abertura não gravam resposta. Sem migração ou novo poder administrativo para confirmar mensagens.

## Registro de graus padrão — 05/11/2026

O seletor usa os limites compartilhados com a API. Quando o grau padrão ainda não tem registro, o ajuste administrativo envia `grauNumero` com `grauId` nulo. O servidor valida o número, reutiliza a opção existente se houver e grava o grau novo, o vínculo com o aluno e o evento na transação de evolução. Os ajustes que já enviavam `grauId` continuam aceitos. A tabela existente `GrauFaixa` comporta o fluxo sem nova migração.

## Acesso de menores simplificado — 05/11/2026

Prévia para validação: [Tatame brasileiro](https://tatame-homologacao-bomdkv0wn-cleiton-pirola.vercel.app), deployment `dpl_F43wMCTdb1PS9pp6NTq8nfgWi6vF`, READY, staging, gru1. SSO global mantido; sem links de compartilhamento. Os testes visuais são locais, não um login automatizado nessa publicação. O usuário valida esta entrega antes do commit ou da troca definitiva do banco.

Menores: checkbox Possui celular visível. Desmarcado mostra e exige responsável para aulas/check-ins; marcado oculta os controles familiares e permite acesso próprio, sem exigir responsável. Adultos não exibem o bloco. Vínculos anteriores viram contato sem acesso ao aluno, preservando histórico e outros dependentes. Sem migração. 287 testes, build/typecheck e QA visual com dados fictícios em memória aprovados. Sem commit/push; prévia protegida READY, sem troca definitiva do banco. PUT familia passou a aceitar responsável opcional quando possuiCelular=true; false continua exigindo os quatro dados familiares. Autorização no servidor exige menor ativo, sem celular, acessoPrincipal=responsavel e vínculo operacional. O planejador transacional comum mantém SQLite/PostgreSQL coerentes; nenhuma migração antiga foi reescrita. [Regras e evidências](RESPONSAVEIS.md).

## Conexão e API brasileiras verificadas — 04/11/2026

Conexão privada brasileira validada com TLS verify-full. Leitura Prisma das 33 tabelas de domínio e 24 verificações HTTP em cada pooler (5432 e 6543), total 48 aprovações, com login professor/aluno e permissões. Dados fictícios e sessões de teste desfeitos por rollback; 34 tabelas/82 registros reconferidos sem divergências. Aplicação publicada e banco original preservados. Navegador, Python e prévia Vercel brasileira não testados nesta rodada. Sem deploy, commit ou push. [Evidências e limites](REGIOES.md).

## Cópia brasileira conferida — 04/11/2026

Cópia autorizada e concluída no Supabase tatame-homologacao-br (sa-east-1). Comparadas 34 tabelas e 82 registros por quantidade e hash de conteúdo tipado, incluindo os 19 registros do histórico Prisma; destino e releitura da origem sem divergências. Corrigida a precisão de microssegundos nas datas técnicas do histórico durante a conferência. RLS mantida nas 34 tabelas, zero políticas públicas e zero restrições não validadas. A aplicação continua em iad1 usando o banco original us-east-1, preservado. Conexão brasileira e API local posteriormente verificadas; troca publicada ainda pendente. Sem deploy, commit ou push. [Evidências e próximos passos](REGIOES.md).


## Storage privado — implementação local,31/10/2026

Adicionado módulo arquivos com SDK oficial fixado2.118.0, injetado pela composição da API. Fotos novas podem ir para bucket privado e manter só referência textual no banco; fotos antigas continuam legíveis. Vídeos mantêm YouTube/Vimeo e ganham envio direto ao Storage por autorização de upload, comprovante HMAC vinculado ao usuário/tamanho e leitura por URL600s após autorização do portal. Buckets não são públicos; chave sb_secret_ somente na API. Não troca autenticação Tatame por Supabase Auth nem altera tabelas/migrações. Código local validado; buckets/configuração/publicação/ensaio remoto pendentes. [Fluxo e limites](ARMAZENAMENTO.md).

## Homologação publicada e protegida — 31/10/2026

Três serviços em Vercel Preview: web Vite, Express Node24 e FastAPI/Pandas Python3.14. API usa Supabase pelo Transaction pooler6543 com certificado público incluído e TLS verify-full; migrações usam Session5432. Autodetecção de runtime Services, sem valores versionados de Functions. Migração19 protege as23 tabelas antigas e fixa search_path da função de validação;34 tabelas incluindo histórico com RLS, sem políticas públicas, acesso pelo backend privado. Contrato de indicadores aceita nomes de faixas configurados/categorizados, limitados a texto1–80, preservando demais validações. [Verificações externas](TESTES_EXTERNOS.md). Nenhum reset/importação do SQLite nem pagamento automático.

## Estrutura aplicada na homologação — 31/10/2026

Migrações11–18 aplicadas por Prisma, após exportação privada e ensaio revertido: Supabase com33 tabelas de domínio e18 migrações concluídas. Contratos dos11 modelos novos lidos pelo repositório Prisma; dois alunos/vínculos anteriores preservados. Migração18 habilita RLS nas11 tabelas novas, sem políticas públicas, mantendo leitura pela conexão privada do backend. Tabelas anteriores continuam sem RLS; correção separada preparada, não aplicada. [Resultado](MIGRACOES_11_18.md), [proposta de segurança](SEGURANCA_HOMOLOGACAO.md). Hospedagem ainda sem fluxo completo validado. SQLite permanece inalterado nesta operação.

## Biblioteca opcional de técnicas — 31/10/2026

Três tabelas aditivas na migração18: ConfiguracaoTecnicas, VideoTecnica e AcessoTecnicas. Configuração por instalação; vídeo com data de referência, modalidade, publicação e URL canônica; autorização por aluno/validade/autor, renovada por upsert. Gestão `/api/tecnicas` fica após requireAdmin. Leitura `/api/portal/tecnicas` e rota `/:id/assistir` ficam após autorização do aluno; o portal de responsável reutiliza essas rotas após validar dependente. Catálogo sem URL, rascunhos/futuros excluídos, autorização revisada no servidor antes de entregar link; respostas no-store. Links externos podem ser compartilhados após recebidos: não equivalem a hospedagem privada. Preço mensal é proposta para validação; nenhum lançamento financeiro/webhook/repasse ou isolamento de várias academias adicionado. PostgreSQL preparado com FKs/índices/RLS, não aplicado externamente. [TECNICAS.md](TECNICAS.md).

## Preparação para Vercel Services — 31/10/2026

`vercel.json` separa web Vite, API Express/Node 24 e analytics FastAPI/Python 3.14. Rewrites públicos encaminham `/api` à API e as demais rotas à web; analytics recebe somente vínculo interno `ANALYTICS_URL`. Entrada `apps/api/src/vercel.ts` exporta Express sem listen, exige PostgreSQL/TLS e origem HTTPS, desliga seed e administrador local. A opção `serveFrontend: false` evita que essa API entregue os arquivos estáticos do serviço web; a execução local mantém o padrão anterior. Transaction pooler é preparado para a hospedagem, Session pooler é mantido para migrações. Configuração de três serviços em beta, ainda sem validação de execução remota. [Guia e verificações](VERCEL_HOMOLOGACAO.md). Supabase permanece com dez migrações concluídas; 11–17 não executadas nesta etapa.

## Catálogo de graduações e agenda por turmas — 26/10/2026

FaixaGraduacao e GrauFaixa substituem a lista fixa como fonte de seleção. Aluno recebe faixaId/grauId, mantendo o texto faixa por compatibilidade; renomear atualiza os alunos em transação. Chave normalizada impede nomes equivalentes e grau é único dentro de cada faixa. Inativação preserva atribuições, exclusão protege vínculos. SQLite usa FKs/triggers; PostgreSQL acrescenta FK composta/check e trigger para coerência do nome. Migração 10 conserva campos antigos e não presume grau dos alunos. [GRADUACOES.md](GRADUACOES.md) detalha modelos, contratos, validação e limites.

GET /api/graduacoes é leitura autenticada; manutenção é administrativa. Cadastro do aluno e transação familiar validam a graduação no servidor. GraduacoesProvider compartilha o catálogo com selects e indicadores visuais; Python aceita nomes configuráveis mantendo o algoritmo de indicadores. O perfil básico do aluno continua impedido de alterar graduação.

A agenda cria novos encontros exclusivamente por POST /api/aulas/da-grade, com origem grade e horário de turma. Rotas de criar/excluir avulsas e métodos específicos foram removidos. Origem extra continua no contrato persistido apenas para leitura e operação de históricos já existentes; não se reescrevem registros antigos. Novas reservas pagas exigem origem grade; reservas legadas já confirmadas são preservadas. Essa retirada não remove o cálculo de saldo, os débitos ou as liberações de participação. [AULAS.md](AULAS.md) registra o fluxo atual.

## Edição do perfil pelo próprio aluno — 26/10/2026

Novos contratos `GET/PUT /api/portal/perfil`, exclusivos de conta de aluno com acesso próprio. A identidade é derivada da sessão; o corpo aceita somente nome, telefone, e-mail e, para mudança de e-mail, senha atual. Não altera faixa, cadastro administrativo, plano, financeiro ou vínculo familiar. Consulta/edição do perfil continuam disponíveis durante bloqueio financeiro; check-in permanece bloqueado.

`modules/auth/perfil.ts` concentra validação, autorização e plano de alteração. `Repository.savePerfilAluno` atualiza Aluno e Usuario na mesma transação, verifica exclusividade nas duas entidades e revalida sessão/prova de senha sob a trava de gravação. SQLite usa BEGIN IMMEDIATE; PostgreSQL bloqueia Aluno e Usuario nessa ordem, consistente com as transferências familiares. E-mail novo invalida convites e outras sessões; senha e sessão atual são preservadas. Colisão ou falha de auditoria reverte tudo.

`EventoAcessoAluno` também recebe ações de perfil com o aluno como autor e somente a lista de campos alterados, sem contatos anteriores/senha. Não há alteração no modelo ou migração nova. `PerfilAluno.tsx` implementa consulta/formulário/cancelamento/confirmação; `StudentPortal.tsx` atualiza os dados após salvar. Regras, testes reais e limite da prova externa em [ACESSO_ALUNO.md](ACESSO_ALUNO.md). Confirmação de posse do novo e-mail por serviço externo continua futura.

## Acesso familiar e migração 9 — 25/10/2026

Detalhes, contratos e decisões em [RESPONSAVEIS.md](RESPONSAVEIS.md). Usuário e aluno continuam entidades distintas: novo perfil responsavel se liga a vários menores por ResponsavelAluno. Aluno recebe possuiCelular/acessoPrincipal/responsabilidadeTransferidaEm; EventoAcessoAluno registra autor/data/tipo da alteração e ComunicadoAluno registra destinatário, autor, texto e primeira resposta. Vínculo operacional, contato e arquivo são estados distintos; apenas o primeiro concede acesso, e somente durante a menoridade/cadastro ativo.

A identificação de sessão/ativação revalida acesso. O portal é reutilizado em /api/responsavel/:alunoId/portal, após verificar perfil, vínculo e idade; não confia no ID escolhido pelo cliente. Check-in e resposta a comunicado repetem a verificação dentro da transação. Menor com celular usa a própria conta para check-in; responsável pode consultar finanças, confirmar adicional com débito e responder suas autorizações, sem poderes administrativos. Ao completar 18, acesso parental é recusado imediatamente; administrador prepara conta própria e decide preservar contato. Mesmo Aluno.id e histórico são mantidos.

familia.ts monta um plano de alterações comum aos repositórios, aplicado atomicamente. SQLite reconstrói a restrição de perfil do Usuario com cópia integral, backup e verificação/restauração de FKs. PostgreSQL altera constraints e serializa operações familiares com trava transacional, evitando usuários duplicados entre irmãos. Convites continuam únicos/24h e senha é escolhida pelo destinatário. Troca para responsável ou transferência própria invalida as credenciais antigas do aluno; a conta de responsável compartilhada não é apagada.

Alunos antigos continuam com acesso próprio. Sem e-mail próprio, identificador único em cadastro.invalid mantém o contrato SQL anterior e é exibido como Sem e-mail próprio. Ativação própria exige e-mail válido; não há envio para identificador interno. Um e-mail pertence a um perfil, e cada menor tem um responsável operacional nesta entrega. Mensagens ficam dentro do Tatame, com destinatário fixado no envio; integrações externas continuam futuras. Migração 9 local/homologação e testes aprovados; validação humana pendente.

## Reservas de aulas adicionais e débitos — 25/10/2026

Migração aditiva 8 cria ConfiguracaoAcademia (singleton principal, preço em centavos, prazo e auditoria) e DebitoAula (aluno+aula únicos, motivo, condições/datas congeladas, status e baixa auditada). Aluno mantém o saldo mensal já implementado. DebitoAula ativo representa a reserva/autorização de uma aula adicional; não é check-in ou presença, não aumenta cota genérica e não altera mensalidades. Configuração começa sem preço e com prazo 3. O professor usa conta administrativa para configurar/baixar; não foi criado novo perfil.

Confirmar requer aceite explícito de preço e prazo; backend compara com configuração atual, valida alvo/limite mensal do mês da aula e grava uma única cobrança. Reserva e check-in serializam aula/aluno: BEGIN IMMEDIATE em SQLite, FOR UPDATE no PostgreSQL. A mesma aula confirmada novamente retorna o débito existente. Adicionais ativos são excluídos do consumo das cotas mensais/semanais regulares e permitem check-in daquela aula no dia, respeitando situação cadastral e financeiro. Débito pendente vencido bloqueia novas reservas/check-ins sem impedir login ou consulta de débitos próprios.

GET /api/portal/debitos filtra pelo aluno da sessão, mesmo com bloqueio de mensalidade. POST /api/portal/aulas/:id/adicional recebe somente aceite/condições esperadas, nunca aluno/valor/vencimento/status finais. /api/debitos e configuração/baixa são administrativos. Baixa bloqueia a linha do débito e é idempotente. Cancelar aula cancela pendências; pagamentos preservados recebem indicação de cancelamento para acerto manual, sem reembolso automático. FK e regras de exclusão preservam a rastreabilidade.

Menus de gestão/aluno consultam esses endpoints; confirmação abre preço/data/prazo antes de gerar débito e depois mostra a lista imediatamente. Mensalidades/receita analítica continuam separadas; não há banco/gateway/notificação externa. Migrações reais e testes de concorrência/snapshots em SQLite e Supabase registrados em [DEBITOS.md](DEBITOS.md).

## Saldo mensal armazenado no aluno — 25/10/2026

Migração aditiva 7 acrescenta limiteAulasMensal, aulasRestantesMes e mesSaldoAulas ao Aluno; null mantém ilimitado e a competência identifica o mês do saldo. AlunoInput exclui esses campos: somente a rota administrativa de saldo configura limite, nunca um cliente define o saldo resultante. O ledger CheckinAula confere consumo de aulas não canceladas por mês do calendário em São Paulo. Consultas calculam competência atual; check-in, ajuste de limite e cancelamento persistem saldo/competência na mesma transação. Não há dependência de cron ou da data de pagamento.

O módulo modules/planos/saldo-mensal.ts contém cálculo/validação. SQLite usa BEGIN IMMEDIATE; Prisma/PostgreSQL usa bloqueio da linha Aluno, compatível com o limite semanal existente. Criação do check-in e débito são atômicos, e repetição não debita novamente. Cancelamento sincroniza alunos afetados, com bloqueios em ordem; não apaga o aviso. Uma liberação semanal extra não ignora o limite mensal. A confirmação da presença não debita, e ausência após check-in não devolve crédito mensal automaticamente. Backend segue prioritário para bloqueio financeiro e demais regras.

API GET/PUT /api/alunos/:id/saldo-mensal é administrativa; portal retorna apenas o saldo próprio. A listagem de alunos mostra o saldo mensal; a ficha permite limite de 1 a 1000 ou ilimitado. Textos semanais foram ajustados para distinguir ausência de limite semanal de ausência de limite mensal. SQLite e Supabase de homologação tiveram migração, preservação e verificações reais registradas em [SALDO_MENSAL.md](SALDO_MENSAL.md), sem assumir validação completa de outras integrações.

## Formulário sem seleção de alunos — 25/10/2026

TurmaForm não edita mais os vínculos habituais. Para manter o contrato atual sem apagar dados existentes, envia alunoIds vazio na criação e a lista já cadastrada na edição. AlunoTurma e o uso dos vínculos na previsão de aulas permanecem no backend. Remoção solicitada é de interface, sem migração ou mudança de permissões.

## Administrador local temporário — 25/10/2026

`server.ts` lê a opção privada TATAME_ADMIN_LOCAL e a passa explicitamente à fábrica da aplicação; o padrão é desligado. Após tentar a sessão normal, `auth.identify` pode identificar o administrador inicial existente somente quando `modules/auth/local-admin.ts` comprova requisição e configuração locais. Não cria cookie, sessão ou usuário e não substitui uma sessão válida de aluno. Essa é uma exceção temporária solicitada pelo usuário, com efeitos administrativos completos para quem acessa localmente sem sessão; não é um método de autenticação para publicação.

Guardas: loopback no bind, hostname e socket, sem origem publicada ou modo production, sem encaminhamento por proxy nem origem externa/cross-site. Desativar a flag e reiniciar remove a exceção sem deixar sessão automática válida. Contratos HTTP, modelo de dados e senhas permanecem os mesmos. Decisão e procedimento de reversão em [ACESSO_ALUNO.md](ACESSO_ALUNO.md).

## Nome automático no formulário de turmas — 25/10/2026

Responsabilidade do frontend: `nomeAutomaticoDaTurma`, em `apps/web/src/turma-horarios.ts`, calcula uma sugestão com o início mais cedo da grade; `TurmasPage.tsx` controla checkbox e alternância manual/automática. O nome é derivado dos horários atuais, evitando guardar duas cópias que poderiam divergir durante o preenchimento. A API recebe o mesmo campo `nome` de antes e mantém suas validações. Não há novo contrato ou coluna: ao editar, o formulário compara nome salvo e sugestão para reconhecer o modo automático, preservando nomes personalizados. Essa opção é conveniência de preenchimento; o banco guarda o resultado escolhido pelo administrador. Detalhes e limite dessa inferência em [TURMAS.md](TURMAS.md).

## Planos individuais — desenho e implementação local em 22/10/2026

Modelo e regras registrados antes do código em [PLANOS.md](PLANOS.md). `PlanoAluno` guarda nome e limite semanal opcional, com aluno único; ausência de configuração mantém ilimitado. `LiberacaoAula` registra autorização nominal por aula/aluno, motivo, administrador e data. Migração SQLite 6 e equivalente Prisma/PostgreSQL adicionam somente essas duas tabelas; nenhuma alteração nas mensalidades ou migrações antigas.

O módulo `modules/planos` calcula uso semanal pela data da aula (segunda a domingo em São Paulo), une check-in e chamada por aula sem duplicar, respeita ausência/cancelamento e conta o legado presente por registro. Extras autorizadas usadas aparecem separadamente da cota regular. Alterar plano não apaga consumo. A API administrativa edita o plano/libera uma aula do dia quando a cota terminou; portal retorna somente resumo próprio e IDs próprios autorizados. Bloqueio financeiro continua prioritário.

Limite é aplicado na gravação de novo check-in: transação SQLite síncrona `BEGIN IMMEDIATE`; PostgreSQL bloqueia linha do aluno, como na chamada, para serializar aulas distintas concorrentes. Edição de plano, autorização/revogação e limpeza de chamada usam bloqueios compatíveis. Presença real pode ser registrada pela administração mesmo acima da cota; não se falsifica a frequência para impor um contrato comercial. Autorizações usadas são preservadas e impedem exclusão da aula. Não há catálogo compartilhado de planos, cobrança de excedente, cotas por turma, reserva futura ou integração externa neste incremento.

Implementação local testada e aprovada para commit/envio em 22/10/2026, após nova execução de 136 testes TypeScript, 13 Python, build/typecheck e Prisma. PostgreSQL preparado/gerado, sem execução externa. Login e fluxo de dados mantidos; check-in não vira presença Python automaticamente.

## Objetivo
Construir um sistema para cadastrar alunos e controlar mensalidades.

## Dados principais
- Aluno: guarda as informações cadastrais de uma pessoa.
- Mensalidade: guarda uma cobrança, com valor, vencimento e situação.
- Um aluno pode ter zero ou várias mensalidades.
- Cada mensalidade pertence a um único aluno.

## Identificação dos registros
- O id do aluno identifica seu cadastro e é sua chave primária.
- O id da mensalidade identifica a cobrança e é sua chave primária.
- O alunoId da mensalidade aponta para o id do aluno e é uma chave estrangeira.

## Campos de Aluno — rascunho
- id: identificador único do cadastro.
- nome: nome do aluno.
- telefone: contato telefônico do aluno.
- email: endereço de e-mail do aluno.
- dataNascimento: data em que o aluno nasceu.
- faixa: faixa atual do aluno, como branca ou azul.
- dataMatricula: data em que o aluno entrou na academia.
- situacao: indica se o aluno está ativo ou inativo.

## MVP e decisões de implementação — 09/10/2026

O usuário alterou a dinâmica da mentoria: priorizar um MVP executável e validar as telas antes das explicações. O histórico acima registra a modelagem feita pelo aluno.

### Componentes

React + TypeScript + Tailwind (apps/web) → API Express + TypeScript (apps/api) → repositório SQL.
O backend consulta FastAPI + Pandas (services/analytics) para métricas determinísticas. Somente essas métricas e nomes necessários são enviados ao modelo de IA pela API Node. Credenciais ficam no backend.

- Supabase/PostgreSQL + Prisma 7: caminho configurável com DATABASE_URL; migrations versionadas.
- SQLite nativo do Node 24: banco real persistido em data/academia.sqlite para validar o MVP sem credenciais externas. O desafio exige SQL e recomenda PostgreSQL/Supabase; a validação de PostgreSQL continua planejada por fazer parte da stack escolhida. A tela identifica o banco utilizado.
- O repositório possui o mesmo contrato nos dois bancos. Nenhuma conexão com o Supabase é presumida ou simulada.
- UUID identifica registros. Datas de calendário usam YYYY-MM-DD, sem conversão de fuso; a data atual é calculada em America/Sao_Paulo.
- Valores monetários são inteiros em centavos, evitando arredondamentos de ponto flutuante.

### Mensalidade

id, alunoId (FK), competencia (YYYY-MM), valorCentavos, dataVencimento, dataPagamento (opcional), criadoEm. Uma cobrança por aluno/competência no MVP.
O status é calculado: com pagamento = pago; sem pagamento e vencimento anterior a hoje = atrasado; demais = pendente. Vencer hoje ainda não significa atraso. Não persistimos o status, pois ele muda com o calendário.

### Presença e análises

```mermaid
erDiagram
  Aluno ||--o{ Mensalidade : possui
  Aluno ||--o{ Presenca : registra
```

Presenca: id, alunoId, dataTreino, tipoTreino e presente. Há um registro por aluno/data/tipo; editar permite corrigir a chamada.
Analise: pergunta, resposta real da IA, usuário local, modelo, data e snapshot das métricas. O MVP local tem um administrador; autenticação e perfis são uma evolução antes de qualquer publicação com dados reais.

### Regras e erros

A API valida todos os payloads com Zod, rejeita datas inexistentes/futuras quando inadequadas, relacionamentos inválidos, e-mails e cobranças duplicados. Alunos com cobranças não podem ser excluídos: devem ser inativados para preservar o histórico. HTTP 400 = entrada inválida; 404 = inexistente; 409 = conflito; 503 = integração indisponível. Mensagens da interface vêm da API. Consultas SQLite parametrizadas e Prisma evitam SQL concatenado.

### Dashboard e analytics

Receita do mês usa dataPagamento. Valor a receber usa vencimentos no mês sem pagamento; parcelas pendentes e atrasadas permanecem distinguíveis. Risco: atraso +30, pelo menos 14 dias sem presença +30, queda acima de 50% +40. Baixo 0–30, médio 31–60, alto 61–100. A frequência do mês corrente é comparada com os mesmos dias do mês anterior, evitando comparar um mês parcial com um completo.

### Revisão arquitetural antes da implementação

Codex revisou o rascunho e adotou: status derivado, centavos inteiros, restrição de exclusão financeira, períodos comparáveis e identificação explícita das integrações. Rejeitada a necessidade de XAMPP: a stack é Node/PostgreSQL. DBeaver é opcional. Não há resposta simulada apresentada como IA.

## Correções de evolução e integração — 19/10/2026

Primeira extração gradual: `modules/analytics/service.ts` concentra a consulta dos dados e a chamada HTTP ao Python; `schema.ts` valida sua resposta com Zod. `http-error.ts` compartilha o erro HTTP entre a composição da API e esse serviço. As rotas anteriores continuam em `app.ts`; a modularização completa ainda não foi realizada. A nova entrega de turmas usa módulo próprio desde sua criação, conforme a seção abaixo.

O contrato TypeScript descreve os tipos durante o desenvolvimento. A validação Zod verifica os valores recebidos pela rede: datas, mês solicitado, inteiros não negativos, listas e níveis de risco. Campos adicionais são aceitos e descartados; campos obrigatórios ausentes ou incompatíveis geram HTTP 503. Isso evita repassar uma string onde a tela espera uma lista. Essa checagem não prova, sozinha, que toda fórmula financeira está correta: os testes determinísticos e a conferência dos períodos continuam necessários.

No Python, StudentInput, PaymentInput e AttendanceInput substituem os dicionários genéricos de entrada. Datas impossíveis, valores fracionados de centavos e presença em texto são rejeitados antes do cálculo. Telefone, e-mail e nascimento não são enviados pelo Node ao Python. A fórmula e os limites de risco não mudaram.

O React mantém dados e estados separados por recurso em `data.ts`; `load-data.ts` publica cada resultado assim que chega, com Promise.allSettled. Cada página depende apenas dos recursos necessários. Histórico e indicadores possuem mensagens e tentativas próprias; erro não é apresentado como lista vazia ou total zero. Recargas em segundo plano preservam a página montada quando seus dados já estão disponíveis; uma falha invalida os dados do recurso afetado.

O SQLite usa o runner em `database/sqlite/migrate.ts` e os arquivos SQL de `database/sqlite/migrations/`. A versão inicial reproduz as quatro tabelas anteriores; registra a adoção de um banco 1.0 compatível sem recriar seus registros. O runner verifica histórico e checksum, faz backup antes de alterações pendentes em arquivos com tabelas e aplica as migrações em transação. Compara colunas, chaves estrangeiras e unicidade com a estrutura conhecida e confere vínculos. Estrutura desconhecida exige uma migração explícita; não se atribui uma faixa presumida ao aluno.

O histórico `_tatame_migrations` descreve o schema local, independentemente da versão do pacote npm. Migrações Prisma/PostgreSQL são outro caminho, mantido em `prisma/migrations/`; trocar DATABASE_URL não transfere registros. Procedimento e limites: [MIGRACOES_SQLITE.md](MIGRACOES_SQLITE.md).

Ao mudar o mês, o dashboard é invalidado até chegar o novo resumo; indicadores também limpam o contexto anterior durante a consulta. Isso impede atribuir números do período anterior ao mês recém-selecionado, sem invalidar os cadastros que não dependem do mês.

## Desenho da entrega 1A — turmas e grade fixa — 19/10/2026

Registrado antes da implementação, após o usuário autorizar começar pelas pequenas entregas. Escopo: cadastrar, editar, consultar e desativar turmas; grade semanal com vários horários por dia; vínculos habituais dos alunos. Aula extra, encontro datado, nova chamada, planos e login permanecem nas entregas seguintes. O professor responsável é um nome cadastral nesta etapa, não uma conta autenticada.

- Turma: UUID, nome, professor responsável, situação ativo/inativo e datas de criação/atualização.
- HorarioTurma: UUID, turmaId, diaSemana (0 = domingo a 6 = sábado), horaInicio/horaFim em HH:mm. Vários horários no mesmo dia são permitidos; repetição e sobreposição dentro da mesma turma são rejeitadas. Nesta entrega, um intervalo não atravessa a meia-noite.
- AlunoTurma: UUID, turmaId, alunoId e criadoEm; unicidade por turma/aluno. O vínculo é habitual e não define ainda um direito comercial ou uma presença.

As tabelas novas usam chaves estrangeiras e não alteram as quatro tabelas de negócio anteriores. Novos vínculos exigem aluno ativo; um aluno posteriormente inativado pode permanecer vinculado até a remoção explícita. Exclusão de aluno vinculado é impedida, com orientação para retirar o vínculo ou inativar. Desativar a turma preserva horários e vínculos.

O desenho inicial não expunha exclusão de turma. Após conferir a interface, o usuário pediu a remoção definitiva, além da desativação. Foi acrescentado DELETE /api/turmas/:id e `removeTurma` no repositório, removendo horários, vínculos e turma em uma transação SQLite/Prisma. Não exclui alunos, mensalidades ou as presenças existentes. Não foi necessária outra migração. A interface exige confirmação e explica que recriar uma turma gera um cadastro novo. Na futura etapa de aulas, a preservação do histórico de encontros e presenças também deverá ser mantida ao definir a relação com turmas.

Implementado em `modules/turmas/`: schema Zod, serviço e rotas. O método `saveTurma` do repositório salva turma, horários e vínculos na mesma transação: síncrona, sem awaits intercalados no SQLite, e por `$transaction` no Prisma. A grade define programação, sem gerar encontros ou presenças automaticamente. Os horários usam a referência local da academia, America/Sao_Paulo nesta entrega.

Contratos implementados: GET/POST /api/turmas, GET/PUT/DELETE /api/turmas/:id e PATCH /api/turmas/:id/situacao. A edição completa recebe nome, professor, situação, lista de horários e alunoIds; a resposta inclui identificadores e datas. O React possui recurso próprio de turmas, com falha isolada das demais áreas, filtros, cartões, detalhes, formulário e grade semanal. A versão de schema SQLite avança pela nova migração `002_turmas`; `001_initial.sql` permanece intacta. O caminho PostgreSQL recebe migração equivalente, sem presumir validação externa.

Validação executada: migração sobre arquivo temporário da versão anterior sem alterar seus registros, persistência após reabrir, gravação atômica com rollback, horários inválidos/sobrepostos, vínculos inexistentes/repetidos/inativos, aluno em várias turmas, desativação sem perda e navegador com base fictícia isolada. A atualização da base local também preservou os registros anteriores. Resultados e limites em [TURMAS.md](TURMAS.md) e [REVISAO_IA.md](REVISAO_IA.md).

```mermaid
erDiagram
  Turma ||--o{ HorarioTurma : possui
  Turma ||--o{ AlunoTurma : organiza
  Aluno ||--o{ AlunoTurma : participa
```

Horários mantidos preservam seus IDs por dia/início; vínculos mantidos preservam ID e data de criação. A substituição da grade e dos vínculos ocorre como uma unidade. Nesta fase, não há histórico completo de remoção de vínculos nem bloqueio otimista de edições simultâneas: a última edição completa prevalece. A geração de aulas futuras deverá guardar seus próprios dados e participantes esperados, sem reconstruir encontros antigos a partir da grade atual. Aulas, planos, login e isolamento entre academias continuam planejados.

## Desenho da entrega 1B — aulas datadas — 19/10/2026

Registrado antes de implementar, após o usuário aprovar começar com “bora”. Aula guarda data, início/fim, título, professor, origem (grade/extra), situação (agendada/cancelada), turma opcional e cópia do nome da turma. Criar da grade recebe horário e data, exige turma ativa e dia da semana compatível; usa cópias dos horários/professor atuais, sem gerar calendário inteiro. Extra recebe campos livres, com turma ativa opcional. Datas futuras são permitidas; horários não atravessam meia-noite. Não há confirmação automática de realização ou presença.

`AulaAlunoPrevisto` guarda a lista de alunos habituais ativos no momento da criação e uma cópia dos nomes. Previsão não é presença/inscrição nem limita participação futura. Essa fotografia prepara a chamada 1C sem aplicar mudanças atuais de vínculo ao passado. As duas tabelas são salvas numa transação. A turma e o aluno são referências opcionais com ON DELETE SET NULL: excluir o cadastro desvincula a referência, preservando a aula e seus nomes históricos. Nenhuma presença anterior é convertida ou inventada.

A origem do horário é uma chave histórica sem FK, porque a edição da grade substitui seus registros. A combinação origemHorarioId/dataAula é única: repetir a criação retorna a aula existente, inclusive cancelada, sem reativar ou sobrescrever dados. Cancelar exige motivo e preserva o registro; repetição mantém o primeiro cancelamento. Não há rota de exclusão nem edição de aula nesta entrega. Correções usam cancelamento e nova aula extra, com histórico explícito. Sobreposição entre aulas/professores não é bloqueada, pois ainda não há cadastro de locais e contas de professores.

Serão acrescentados módulo de aulas, contratos compartilhados, migração SQLite 3 e equivalente PostgreSQL, navegação própria e carregamento isolado. A edição/exclusão de turmas permanece disponível, com suas aulas preservadas. Fluxo administrativo local, sem login, cobrança automática, nova chamada ou mudança nos cálculos Python. Aprovação para implementar não é aprovação para commit/push desta entrega.

**Estado após implementação:** o desenho acima foi implementado em `modules/aulas`, `AulasPage.tsx`, migração 003 e modelos Prisma. Rotas: GET /api/aulas (filtros opcionais), GET /api/aulas/:id, POST /api/aulas/da-grade, POST /api/aulas/extras e PATCH /api/aulas/:id/cancelamento. Criação da grade responde 201 ou 200 para repetição; a chave única também protege concorrência. Cancelamento usa UPDATE condicionado a agendada, preservando o primeiro motivo/timestamp. Agenda e formulários possuem recurso de carregamento próprio; os sete destinos móveis ficam em duas linhas. Lista por dia na interface; consultas ainda carregam todas as aulas, sem paginação.

Foram aprovados 61 testes TypeScript, 12 Python, build/typecheck e schema Prisma; navegador fictício e preservação das sete tabelas locais conferidos. Não houve validação externa PostgreSQL/IA. Sem conversão de presenças antigas, marcação de realização, edição ou reativação de aula; alunos previstos não são presenças. Guia e evidências em [AULAS.md](AULAS.md). A entrega 1B permanece local para validação antes de commit/push.

```mermaid
erDiagram
  Turma o|--o{ Aula : referencia_opcional
  Aula ||--o{ AulaAlunoPrevisto : guarda
  Aluno o|--o{ AulaAlunoPrevisto : referencia_opcional
```

### Incremento 1B solicitado: excluir aulas extras

Após conferir os testes, o usuário pediu “adicione um botão de exclusão das aulas extras também”. Desenho anterior à implementação do incremento: DELETE /api/aulas/:id permitido somente para origem extra, agendada ou cancelada; aulas da grade retornam 409. Remover a extra e seus alunos previstos numa transação, preservando cadastros, turmas/grade, finanças, presenças atuais e outras aulas. A confirmação diferencia excluir definitivamente de cancelar com histórico; cancelar continua disponível. O repositório também confere a origem antes de remover os previstos, evitando perda parcial se for chamado diretamente com uma aula da grade.

Não é necessária nova migração. Nesta fase as presenças antigas ainda não apontam para aulas. Antes da entrega 1C, a política de exclusão deverá considerar as presenças vinculadas, sem apagá-las por consequência. O incremento permanece no conjunto local da entrega 1B, aguardando validação antes de commit/push.

Implementado em serviço/rota, repositórios e tela de aulas. DELETE retorna 204; ID inválido/inexistente retorna 404, grade fixa 409. Os dois repositórios fazem a remoção transacional somente após conferir origem extra; SQLite sem awaits durante a transação e Prisma por `$transaction`. Botão nos cartões/detalhes, confirmação explícita e opção de voltar. Nova execução: 65 testes TypeScript e build/typecheck aprovados. Navegador verificou a confirmação e seu cancelamento; exclusão efetiva e rollback validados em HTTP/SQL. A comparação das nove tabelas no reinício preservou inclusive a aula já criada pelo usuário. Sem alteração de SQL aplicado ou validação externa do Prisma.

**Aprovação posterior — 20/10/2026:** o usuário autorizou commit/envio do conjunto 1B, incluindo exclusão de extras, com “pode commitar”. As pendências de aprovação descritas nesta seção registram a apresentação anterior. Não houve nova alteração de arquitetura ou testes nesta etapa de registro; não inclui autorização para implementar a chamada 1C ou publicar tag/release.

## Desenho da entrega 1C — chamada por aula — 21/10/2026

Após a discussão de funcionalidades, o usuário autorizou começar as alterações. Primeiro incremento: chamada administrativa ligada a uma aula específica, acessível pela agenda e por Presenças. Alunos previstos começam sem marcação; outros alunos cadastrados ativos podem participar sem mudar o vínculo habitual. Cada aluno pode ter uma marcação por aula e participar de várias aulas no mesmo dia. Presença, ausência e limpar marcação são ações explícitas; não existe falta automática, reserva, limite de plano ou cobrança adicional nesta entrega.

Decisão de migração: adicionar `PresencaAula` (id, aulaId, alunoId, nome histórico, presente, criadoEm, atualizadoEm), com unicidade aula/aluno e FKs RESTRICT. Manter a tabela `Presenca` e todos os seus registros sem conversão: uma data/modalidade antiga não informa em qual horário o aluno treinou. Isso evita inventar a ligação com uma aula. A migração SQLite 4 é aditiva, com backup pelo runner; PostgreSQL recebe SQL/modelo equivalente, sem afirmar validação externa. A tela antiga continua disponível como registro por modalidade, identificada como sem aula vinculada.

O serviço Python recebe uma projeção de ambas as fontes: cada marcação explícita por aula vira um treino na data da aula. Não agrupar por dia, pois duas aulas efetivamente frequentadas são dois treinos. A origem antiga não é reconciliada automaticamente com a nova: não registrar o mesmo treino nas duas formas. Não há mudança na fórmula de risco; testes devem comprovar múltiplos treinos, ausências e registros antigos.

Gravação/limpeza bloqueia aula futura ou cancelada; gravação também rejeita treino anterior à matrícula. Novas marcações exigem aluno ativo; uma marcação existente pode ser corrigida/limpa após inativação. Aula com qualquer marcação não pode ser cancelada ou excluída; aluno com marcação por aula não pode ser excluído (inativar preserva seu histórico). Os repositórios devem garantir verificações/gravação na mesma transação; no Prisma, bloquear a linha da aula para serializar chamada, cancelamento e exclusão concorrentes. Interface com marcação individual, confirmação para limpar, contagem de presentes/ausentes/sem marcação, seleção de outros alunos e indicação de limitações. Nenhum commit/push antes da validação do usuário.

**Estado após implementação:** migração 004, modelo Prisma e módulo de chamada implementados. `AulaView` inclui `chamada`; PUT /api/aulas/:id/chamada/:alunoId responde 201/200 e DELETE limpa com 204. SQLite usa transação síncrona; Prisma usa transação e bloqueio de linha, sem validação externa. O React compartilha `ChamadaAula` entre agenda e Presenças, preservando o formato antigo em aba própria. Falha na consulta de aulas é apresentada separadamente do formato anterior. O Node projeta ambos os formatos para o Python sem mudar sua fórmula. Não há reconciliação automática de um mesmo evento lançado nos dois formatos.

81 testes TypeScript, 13 Python, build/typecheck e schema Prisma aprovados; integração real local com Python e conferência de navegador fictício executadas. Na revisão final, analytics passou a rejeitar com 503 o contexto inconsistente de consultas separadas que observam aula/chamada em instantes diferentes, antes de enviá-lo ao Python. Base local atualizada para v4 com backup, nove tabelas anteriores preservadas por contagem/hash e nova tabela vazia. A chamada, seus bloqueios e limites estão em [CHAMADA.md](CHAMADA.md). Login, planos, inscrições e validação externa permanecem pendentes; conjunto local aguarda validação do usuário antes de commit/push.

## Agrupamento de dias no formulário de turmas — 21/10/2026

Após pedido do usuário, O primeiro incremento agrupou dias para um intervalo; a ampliação de 21–22/10 passou a representar uma combinação como diasSemana[] e intervalos[] (horaInicio/horaFim). O helper `apps/web/src/turma-horarios.ts` só agrupa dias com o mesmo conjunto completo de intervalos e expande dias × intervalos para o payload atual antes de salvar. Isso evita inventar quarta à noite quando apenas segunda tinha esse intervalo. O contrato TurmaInput, as rotas, o serviço de turmas e o modelo HorarioTurma não foram alterados por esse incremento. A API continua validando conflitos e preservando IDs por dia/início; horários antigos e aulas datadas não são reconstruídos pelo formulário.

Checkboxes nomeados por dia/combinação permitem seleção múltipla e teclado. Toda combinação precisa de um dia e um intervalo; o limite de 100 considera o produto expandido. Adicionar horário inclui outro intervalo nos mesmos dias; adicionar outra combinação permite dias com uma programação diferente, respeitando a validação de sobreposição já existente. A implementação/testes desta melhoria são locais e preservam a entrega 1C pendente. Guia e evidências em [TURMAS.md](TURMAS.md).


## Login, portal e aniversário — 21–22/10/2026

**Incremento solicitado em 22/10 — bloqueio financeiro (desenho anterior ao código):** o aluno continua podendo se identificar, mas uma mensalidade cadastrada, não paga e com vencimento anterior ao dia atual de São Paulo restringe o portal a uma tela de débito em aberto. Vencimento hoje não bloqueia. A API devolve apenas os próprios débitos necessários para entender o bloqueio, sem liberar aulas, perfil ou histórico, e o check-in revalida a regra dentro da transação. Registrar o pagamento de todos os vencidos libera automaticamente na próxima consulta, sem alterar senha, situação cadastral ou histórico. A administração continua acessível para receber e registrar o pagamento. Regra derivada das mensalidades existentes, sem flag persistida, nova migração, tarefa agendada, multa ou envio de e-mail. Nenhum cadastro/cobrança real será alterado pelos testes.

O desenho de acesso foi registrado em [ACESSO_ALUNO.md](ACESSO_ALUNO.md) antes do código. O usuário autorizou começar o portal depois das melhorias de horários e aniversário. A ordem adotada foi identidade/permissões, portal e check-in ligado à chamada existente. Não houve troca de provedor de banco, publicação ou aprovação para commit/push.

AuthGate consulta a sessão antes de montar o App administrativo ou StudentPortal. O servidor usa cookie HttpOnly e não confia em perfil/alunoId enviados pela tela. auth.identify verifica sessão, validade, impressão da credencial e situação atual do aluno; requireLogin/requireAdmin protegem as rotas. O módulo do portal filtra os dados pelo aluno da sessão. Tipos públicos compartilhados excluem hashes, convites e tokens de sessão.

Migração 005 aditiva: Usuario possui e-mail único, perfil admin/aluno, alunoId opcional único, senhaHash e conviteHash/expiração; Sessao guarda verificador do token, impressão da credencial e validade; CheckinAula possui chave única aula/aluno. Primeiro administrador recebe um ID fixo, garantindo configuração única mesmo em concorrência, sem senha padrão. Conta inicial é configurada pessoalmente em acesso local antes de APP_ORIGIN para hospedagem. Convite de aluno é gerado pelo administrador, temporário e consumido atomicamente; redefinição revoga sessões anteriores. A impressão da credencial também invalida sessão criada por um login antigo que termine depois da redefinição.

O check-in é um aviso distinto de PresencaAula. Aluno ativo pode avisar em várias aulas no mesmo dia, uma vez por aula, sem mudar turmas habituais ou finanças. Dia atual é conferido no servidor em São Paulo; futuro, passado, cancelamento, data anterior à matrícula e chamada já registrada sem aviso anterior são rejeitados. A transação coordena check-in com cancelamento/exclusão. Uma extra com check-ins não é excluída; cancelamento preserva os avisos, desde que não haja chamada. Previsto, aviso pendente e presença confirmada são registros diferentes, não três formas de contar frequência.

AulaView passa a incluir checkins para o administrador. AulaAlunoView expõe somente o próprio checkin/presenca do aluno, sem listas de colegas. ChamadaAula reúne previstos, check-ins e marcações por identificador. O responsável confirma presença/ausência explicitamente; só a chamada e o legado seguem para o Python. Agenda sinaliza avisos pendentes, e as duas áreas recarregam a cada 30 segundos enquanto visíveis e ao retornar à janela. A consulta ainda usa conjuntos inteiros no repositório; paginação/consultas filtradas ficam para escala maior.

O aniversário usa dataNascimento já existente. O helper frontend seleciona ativos por mês/dia de São Paulo para o dashboard, e o portal mostra uma mensagem para o próprio aniversariante. A referência é o dia atual, independente do mês financeiro. Não há IA gerando o texto, envio externo ou tarefa agendada. Atualização de data ocorre enquanto a interface está aberta; a data exibida depende do relógio do dispositivo.

```mermaid
erDiagram
  Aluno o|--o| Usuario : acesso_individual
  Usuario ||--o{ Sessao : autentica
  Aluno ||--o{ CheckinAula : avisa
  Aula ||--o{ CheckinAula : recebe
  Aluno ||--o{ PresencaAula : possui
  Aula ||--o{ PresencaAula : confirma_responsavel
```

Validação retomada em 22/10: 112 testes TypeScript, 13 Python, build/typecheck aprovados e Prisma Client gerado. HTTP real Node→Python na base fictícia conferiu dois check-ins e apenas uma presença confirmada nos indicadores. Migração v4→v5 possui teste com as dez tabelas preenchidas; banco local comparado ao backup v4 sem alteração dos dez conjuntos de linhas. Sem validação externa Supabase/IA, MFA, perfil separado de professor, multiacademia, planos ou pagamentos online. Guia de uso e limites em [ACESSO_ALUNO.md](ACESSO_ALUNO.md).


### Bloqueio financeiro — estado após implementação em 22/10/2026

Implementado o desenho registrado antes do código: financial-access.ts reutiliza statusOf/data de São Paulo; o contrato RespostaPortalAluno discrimina resposta normal bloqueado=false e resposta restrita bloqueado=true/mensagem/pendencias mínimas. A consulta com débito não carrega aulas/histórico, e o check-in revalida mensalidades na transação SQLite/Prisma. Nenhuma flag persistida ou nova migração; schema continua 5. A tela substitui o portal pelo aviso, consulta liberação e limpa dados anteriores se houver falha de consulta. Login e gestão administrativa permanecem acessíveis.

121 testes TypeScript e build/typecheck aprovados; navegador em base de memória verificou bloqueio, tela estreita, pagamento fictício registrado pela API e liberação da mesma sessão, seguida de check-in. Os 13 testes Python anteriores não foram reexecutados neste incremento. Banco real preservado no reinício em treze tabelas por contagem/hash. O usuário pediu deixar confirmação automática de pagamento e banner de paga/a vencer para a etapa final, separados da integração de e-mail. Guia: [BLOQUEIO_FINANCEIRO.md](BLOQUEIO_FINANCEIRO.md).

## Nome individual da aula — 26/10/2026

Contrato administrativo PATCH /api/aulas/:id/nome, schema estrito {titulo}, 2–120 caracteres após trim. Serviço verifica existência e chama update parcial de Aula, já suportado por SQLite e Prisma/PostgreSQL. Nenhuma migração. A identidade, a grade e os registros dependentes permanecem iguais; título no débito é snapshot financeiro e não é reescrito. Frontend oferece formulário em Detalhes, recarrega recursos ao salvar e preserva rascunho em falha; Voltar descarta. Inclui aulas canceladas e legadas para correção de metadado, sem reabrir aula ou habilitar criação de avulsas.

## Confirmados, retirada de check-in e máscara — 26/10/2026

Confirmados são projeção de CheckinAula e PresencaAula presente, excluindo chamada ausente. AulaAlunoPrevisto permanece como histórico, sem alimentar a lista visível. DELETE administrativo /aulas/:id/checkins/:alunoId chama removeCheckin do repositório. SQLite usa BEGIN IMMEDIATE; Prisma trava Aula e Aluno na ordem dos fluxos de check-in/chamada, grava ausência por upsert, exclui check-in e sincroniza saldo na mesma transação. Repetição é idempotente. Financeiro continua independente; não há cancelamento de débito por não comparecimento. Sem migração.

TelefoneInput centraliza apresentação, formato completo e cursor; telefone.ts contém funções puras. Não altera modelo de persistência nem autorização do perfil. Modais usam useId para rótulos distintos ao abrir confirmação sobre os detalhes.

## Professores de uma aula — 26/10/2026

Aula tem relação 1:N com AulaProfessor(id,aulaId,nome,ordem), ordem 0–7 e unicidade por aula/ordem e aula/nome. Migração 11 copia o texto anterior como uma linha, sem dividir nomes históricos. Aula.professor continua como resumo de leitura, unido por separador; AulaView acrescenta professores:string[]. Publicar herda o professor padrão da turma. saveProfessoresAula grava lista/resumo em transação SQLite/Prisma, com trava da aula no PostgreSQL. PATCH administrativo /aulas/:id/professores usa schema estrito e valida de 1 a 8 nomes únicos normalizados, mantendo a ordem. Fallback de leitura de fixture/importação sem linhas usa o texto antigo como um nome.

Nenhuma alteração em autenticação de professores, turma, presença, check-in ou cobrança. SQLite local v11 preservado/validado; PostgreSQL com migração preparada, sem execução externa deste incremento. Guia: PROFESSORES_AULA.md.

## Evolução da graduação — 27/10/2026

RegraGraduacao (por faixa), EstadoGraduacao (por aluno) e EventoGraduacao (histórico) foram adicionados na migração 12, sem preencher estados/datas/regras antigos. Regra possui metas cumulativas de aulas/meses por grau, total de graus, permanência mínima e destino. Estado guarda data explícita, crédito reconhecido e marco de IDs de aulas já utilizadas, não de marcações substituíveis. Evento guarda snapshot, autor, motivo, contagem e versão. Índice parcial impede duas solicitações na mesma versão.

Módulo modules/graduacoes/evolucao.ts centraliza cálculo determinístico, schemas e planejamento para os dois bancos. Apenas PresencaAula validada e elegível entra; não soma check-ins/Presenca antiga. Transação salva graduação/estado/evento e regras/graus novos. PostgreSQL usa trava do catálogo e do aluno; SQLite BEGIN IMMEDIATE. Versão de estado e hash da regra conferem concorrência e configuração exibida. Histórico não é recalculado como se uma promoção tivesse usado a regra atual.

API administrativa de evolução separada do cadastro comum; repositório preserva graduação ao editar dados comuns sob trava. Portal recebe apenas trajetória do aluno autenticado e registra pedido interno sem auto promoção. Administração lista aptos/pedidos. Ajuste é explícito, justificado e auditado; sem data inventada a partir da matrícula. Guia: EVOLUCAO_GRADUACAO.md. SQLite v12 preservado; Supabase v10 mantido sem alteração por ordem do usuário.

## Catálogo padrão e paleta fixa — 27/10/2026

Faixas de apresentação são definidas em packages/shared/src/faixas.ts: vinte nomes, ordem, cor e padrões kids/corais. A migração 13 atualiza apenas metadados padrão e inclui ausentes; mantém IDs, nomes, chaves, datas originais, graus, alunos, regras e eventos. Legadas fora do padrão permanecem ao final, sem mesclagem. Cor/ordem/situacao continuam no modelo por compatibilidade, sem controles administrativos públicos. POST de faixa e PUT/DELETE de faixa retornam 409; autenticação e autorização continuam aplicadas. GET e default do novo aluno usam ordem canônica, sem deixar ordem antiga de faixa personalizada substituir Branca. Graus e evolução seguem contratos próprios. A ordem visual não impõe próxima faixa nem idade. SQLite local v13 preservado com backup; migrações PostgreSQL 11/12/13 aguardam autorização no Supabase v10.

## Evolução por aulas, sem critérios temporais — 27/10/2026

Retirados meses por grau e permanência mínima da configuração e cálculo a pedido do usuário. RegraGraduacaoInput expõe aulas/total/destino; compatibilidade aceita campos antigos somente em null/0 ou omitidos. Regra armazenada mantém colunas para dados e snapshots anteriores; salvamento normaliza os valores neutros, sem nova migração. Progresso não exige espera mesmo que regra antiga ainda guarde meses. Meta.dataMinima permanece vazia por compatibilidade e não aparece na trajetória. Data de início continua delimitando as presenças elegíveis. Assinatura da regra usa versão aulas-v1 e os critérios efetivos, impedindo confirmação com tela anterior à mudança de semântica. Confirmação humana, autorização, marco de aulas e histórico preservados.

## Configuração só de aulas e graus na ficha — 27/10/2026

GraduacoesPage/RegraGraduacaoEditor exibem somente aulasPorGrau e Salvar; a lista de CRUD de graus e seleção de total/destino foram retiradas. GraduacaoAluno administrativo oferece Adicionar próximo grau com confirmação, validação de meta/versão/assinatura e auditoria já existentes. limiteGrausPadrao compartilhado define quatro para Branca, kids e coloridas até Marrom; não força quatro em Preta/corais/legadas. Progresso usa limite efetivo, mesmo para configuração antiga diferente. API parcial preserva proximaFaixaId anterior quando omitido; saveRegra cria graus faltantes 0..4 sem reativar inativos/alterar alunos. Não rebaixa graduações antigas. Validadores bloqueiam novos graus/atribuições >4 nessas faixas, preservando atribuições legadas iguais. Rotas técnicas antigas de graus permanecem por compatibilidade, sem controles visíveis no fluxo normal. Sem nova migração ou acesso externo.

## Ajuste sem motivo digitado e histórico visual reduzido — 27/10/2026

Schema de ajuste permite omitir motivo e preenche descrição automática no servidor. Campo permanece no EventoGraduacao para compatibilidade/histórico; inputs antigos explicitamente informados seguem validação. UI removeu textarea, valor enviado e complemento do botão. A lista Graus recebidos filtra exclusivamente eventos tipo grau e mostra faixa/grau e criadoEm em São Paulo, sem converter ajustes ou pedidos em concessões. API mantém eventos originais; não houve migração nem perda de auditoria. A retirada do campo não muda autorização administrativa, versão, limites ou transações.

## Categorias de faixa e central de comunicados — 27/10/2026

FAIXAS_CATEGORIA define vinte nomes completos, agrupados em Infantil 13, Juvenil 2 e Adulto 5, até Preta. FaixaGraduacao existente representa cada categoria/cor por ID distinto; RegraGraduacao já é 1:1 com essa identidade, sem compartilhar metas entre cores iguais de categorias distintas. Migração 14 aditiva somente INSERT; registros antigos e seus vínculos permanecem, sem inferir idade, renomear aluno ou apagar snapshots. Novo aluno usa Branca legada neutra até classificação explícita. FAIXAS_PADRAO permanece como paleta/compatibilidade histórica, incluindo vermelhas antigas, sem exibi-las no catálogo atual. Ordem, cores, listras e limite de graus reconhecem os novos nomes; Preta continua fora da imposição de quatro. Seletor/filtro agrupam categorias e preservam opção legada atual/em uso.

ComunicadosPage oferece seleção explícita e reutiliza o componente/API existentes. ControleParental deixa de embutir Comunicados. Navegação administrativa ganhou Comunicados sem seletor financeiro de mês. Formulário é recriado por ID de aluno, sem herdar rascunho de outro destinatário. Contratos/tabela/autorização de avisos intactos; portal mantém Avisos e autorizações. Não implementa lote/WhatsApp/e-mail.

## Preferência de exibição e portal direto — 27/10/2026

PreferenciasAcademia(id,exibirControlePlanos,atualizadoEm,atualizadoPorId) criada na migração 15, sem mudanças nas tabelas existentes. GET/PUT /configuracoes/academia sob requireAdmin; schema estrito, booleano, upsert SQLite/Prisma e autoria FKUsuario. Provider administrativo separado carrega preferência e exibe falhas. Ficha mostra controles somente com preferência ativa, e expande automaticamente apenas quem tem limite; demais têm entrada opcional. Coluna de saldo e formulário de preço adicional acompanham preferência. NÃO é flag de aplicação de regras: check-in/saldo/financeiro ignoram essa preferência e preservam todos os limites, como o usuário confirmou.

ResumoPlano retorna nulo sem limite semanal; ResumoSaldoMensal retorna nulo sem limite mensal. Portal ilimitado conta Aulas realizadas em Meus treinos, por IDs de aulas com presença confirmada, até hoje, não canceladas. Reservas/ausências/futuro excluídos. Limitados continuam vendo consumo de sua cota mesmo com controles administrativos ocultos. Cadastros anteriores removido da página de graduação, mantendo registros/associações existentes. Guia CONFIGURACOES_ACADEMIA.md.

## Incremento local de equipe — 27/10/2026

Comunicados coletivos reutilizam ComunicadoAluno, acrescentando LoteComunicado e EntregaComunicado (migração16) em transação, UUID idempotente e resumo de destinatários/pendências. Respostas continuam individuais e restritas por sessão. FotoPerfil (migração17) guarda JPEG compacto ligado exclusivamente a Aluno ou Usuario, com rotas próprias/dependente e consulta de imagem autenticada. Ranking é projeção de PresencaAula + Aula, apenas confirmadas elegíveis, sem materializar contador. Não expõe dados financeiros/contatos. UI reutiliza DiasAulas nos dois perfis e ChamadaAula na gestão. Guias COMUNICADOS.md e RANKING_FOTOS_PRESENCAS.md detalham contratos, decisões e limites. SQLite v17 validado localmente; scripts PostgreSQL preparados e não aplicados no Supabase (v10, usuário pediu aguardar).

## Ranking mensal e anual — ajuste de 27/10/2026

GET /api/equipe/ranking aceita mes=AAAA-MM ou ano=AAAA, mutuamente exclusivos; sem filtro assume mês atual em São Paulo. UI Mensal padrão e Anual substituem Geral. A projeção filtra dataAula pelo período; não zera tabelas nem precisa cron/migração. Página acompanha a mudança de mês/ano (focus, visibilitychange e verificação30s), conservando consultas históricas. Total anual soma presenças confirmadas do ano civil, não posições mensais. Mesmas exclusões, permissões e regra de empate.267testes/build aprovados localmente; Supabase sem acesso.


## Publicação do aviso do backup — 30/12/2026

Usuário aprovou publicar o aviso específico da integração para concluir a configuração permanente no Google. Criadas páginas estáticas públicas /backup/index.html e /backup/privacidade.html, sem scripts, login ou dados privados. Texto limita-se ao acesso drive.file, finalidade, criptografia, retenção cumulativa e revogação. Build/typecheck e teste existente do servidor frontend passaram; smoke local dos dois HTML retornou 200 sem autenticação. Nenhuma migração ou alteração de permissões da aplicação. Publicação, OAuth e timers serão confirmados separadamente; não se apresenta o build como ativação do agendamento.


## WhatsApp: foco nas mensalidades — 30/12/2026

O proprietário decidiu manter parabéns privados preparados, mas desativados nesta academia; mensagens de aniversário no grupo continuam manuais. Consulta nova ao contêiner confirmou WHATSAPP_ANIVERSARIOS=false e WHATSAPP_LEMBRETES=false. Código e modelos de aniversário preservados para uso futuro, sem habilitar contatos ou disparar mensagens.

Acrescentado pré-vencimento com antecedência editável entre 0 e 365 dias; zero desliga e é o padrão. Texto próprio editável, mesmos horários da cobrança e aprovação UTILITY exata pela Meta. Seleção usa apenas o dia configurado, preserva prioridade das pendências antigas e uma ocorrência por aluno/dia/horário. Revalida contato, vencimento e pagamento antes do envio; não cria cobrança nem baixa pagamentos. Migração SQLite 33 e PostgreSQL 20261230100000 somente adicionam duas colunas, sem alterar dados existentes ou RLS.

Validação: 434 testes passaram e build/typecheck aprovado, incluindo cenários SQLite/PostgreSQL de pré-vencimento desativado, antecedência personalizada, virada de ano, concorrência e baixa durante a resolução do contato. Não houve mensagem real nem teste de entrega na Meta. Publicação e migração reais serão registradas separadamente.


## Aniversariantes da semana e aviso diário — 31/12/2026

Pedido do proprietário: semana completa de domingo a sábado para professores, sem retirar quem já aniversariou antes do domingo seguinte; no portal, modal pequeno com nome/foto dos aniversariantes do dia e Estou ciente, sem repetição naquele dia. Áudio transcrito localmente sugeriu visibilidade fácil e aviso para a equipe; implementado o formato explícito do pedido, sem criar chat nem mensagem de WhatsApp.

Implementados cálculo semanal compartilhado, painel em Visão geral administrativa e início de Treinos dos instrutores/professores, endpoint autenticado mínimo para dia/semana e modal com foto existente ou iniciais. Visão semanal restrita a administrador/professor; aluno/responsável recebe somente o dia. Não são retornados nascimento completo, idade, telefone ou e-mail. Ciência persistida por conta/dia do servidor (Brasília), idempotente, rejeita data antiga e não permite confirmar por outro usuário. A confirmação vale entre recargas/dispositivos; dia seguinte é independente. Modal espera avisos prioritários de bloqueio, faixa e reserva adicional.

SQLite 34 e PostgreSQL 20270101020000 acrescentam CienciaAniversariantes privada, com FK para Usuario e chave única por conta/dia. API não envia WhatsApp, não altera mensalidades e não cria aniversários fictícios em produção.

Validação: 440 testes completos e build/typecheck passaram. Cobertos domingo/sábado, virada de ano, 29/02, ativos, lista mínima, login/perfis, ciência por conta, concorrência, dia seguinte e migração SQLite/PostgreSQL/RLS. Prévia fictícia confirmou modal com foto/iniciais, Estou ciente, recarga e navegação sem repetir, além da semana na área técnica. Não houve aniversário real reconhecido ou mensagem enviada. Publicação e migração reais serão conferidas separadamente.


### Artes das faixas vinculadas à graduação

`Belt` resolve o número do grau pelo catálogo de `GraduacoesProvider` ou pelo `grauNumero` explícito, e consulta `imagens-faixas.ts` usando a referência visual da faixa. O módulo seleciona uma das 87 peças dos nove atlas JPEG originais em `public/graduacao/faixas`; a interface recorta a exibição por CSS sem modificar os arquivos enviados. Imagens têm carregamento tardio e decodificação assíncrona. Nome e grau continuam como texto acessível. Sem grau informado, apenas a arte sem marcas é exibida, sem presumir um grau no rótulo. Faixas/graus sem imagem usam o desenho CSS anterior. A mudança é visual, sem migração ou escrita nas graduações dos alunos; acompanha a atualização existente das consultas.


### Projeção de graduação no portal

`historico-graduacao.ts` projeta somente concessões explícitas de grau/faixa e datas de início conhecidas em uma linha do tempo recolhível. Ajustes e solicitações permanecem no banco, fora dessa apresentação. Não fabrica data de entrega para cadastros legados, não insere promoções e não altera contratos da API.


### Autorizações específicas de instrutor

Usuario.permissoesInstrutor armazena JSON textual opcional com alunos, graduacoes e treinos. O normalizador compartilhado aceita somente booleanos true explícitos; legado nulo e conteúdo inválido resultam em todos os extras desligados. A resposta pública da conta de instrutor expõe somente os três booleanos. Função docente sem faixa reconhecida em conta vinculada segue o acesso restrito de instrutor; contas legadas de professor sem matrícula preservam seu papel.

O middleware restringirInstrutor executa após identificação e antes dos roteadores, inclusive dos convites de aluno. Sua lista fechada permite a própria área de aluno, catálogo de faixas, consulta mínima de chamada e registro de presenças; permissões adicionais só abrem os grupos indicados, mantendo as restrições administrativas posteriores. Gerenciar alunos não permite mudar a graduação existente sem graduacoes; gerenciar treinos não concede ficha de alunos ou financeiro. Apenas a administração altera permissões por PUT /api/professores/:id/permissoes. As sessões são preservadas e a decisão é reavaliada no servidor a cada chamada.

GET /api/aulas/alunos-chamada retorna AlunoChamada (id, nome, situacao, dataMatricula). ChamadaAula usa essa consulta em vez da ficha completa. O carregamento de recursos e as páginas são filtrados pelas permissões atuais, e dados de recursos revogados são removidos do estado da interface. AttendancePage sem acesso à gestão não oferece atalhos para criar aulas ou abrir a agenda. SQLite 35 e Prisma 20270101090000_permissoes_instrutor só acrescentam a coluna opcional, sem alterar permissões existentes para valores positivos.

Instrutor vinculado ao aluno entra no próprio portal e expande a chamada no cartão de Aulas e check-in, sem Presenças no menu. RecursosInstrutor em modo somenteChamada carrega somente aulas e reutiliza ChamadaAula no encontro selecionado. Liberações opcionais aparecem no mesmo menu e conservam os bloqueios da API; professores e administradores mantêm sua navegação.

WhatsApp financeiro: personalizacao-cobranca centraliza validação de marcadores únicos nome/data/link, corpo posicional e preenchimento literal. O agendador usa o aluno e a mensalidade selecionados, com data DD/MM/AAAA; o transporte envia parâmetros na ordem do corpo aprovado e recusa dados ausentes. Modelos antigos de link único permanecem compatíveis; nenhum contrato de banco muda.

O contrato AulaAlunoView acrescenta professores opcional (nome/fotoUrl), mantendo compatibilidade com respostas anteriores. O portal agrupa AulaProfessor por aula e resolve nomes normalizados (espaços e caixa) contra usuários professores ativos e nomes do aluno vinculado. Homônimos não geram foto. GET /api/equipe/professores/:id/foto exige sessão e verifica função/ativação, usando a foto do aluno vinculado ou a foto própria de conta legada; respostas private/no-store, sem expor e-mail ou cadastro. Sem migração ou nova permissão de edição.

## Arquivamento de alunos sem exclusão física

DELETE /api/alunos/:id passou a executar saveArquivoAluno em transação. Marca a matrícula inativa, registra o trancamento quando necessário, revoga sessões e convites próprios e desativa usuário professor vinculado. Preserva todos os registros do aluno. PATCH /api/alunos/:id/restaurar, restrito à administração, registra restauração e mantém a matrícula inativa. Repetir a mesma operação é idempotente.

O estado é derivado de eventos cadastro_arquivado/cadastro_restaurado na tabela existente EventoAcessoAluno, com autoria, data e ordem temporal monotônica por cadastro. GET de alunos acrescenta arquivadoEm opcional; somente a projeção de leitura contém esse campo, sem nova coluna ou migração. SQLite usa BEGIN IMMEDIATE e PostgreSQL bloqueia a linha do aluno; atualização cadastral verifica o último evento dentro da transação, impedindo reativação por edição concorrente. A lista principal esconde arquivos e os distingue de matrículas apenas trancadas. Não se removem registros financeiros, não se libera novamente a função docente e não se recriam sessões ao restaurar.


## Enquadramento de foto no navegador

FotoPerfilEditor decodifica a imagem original localmente e abre EnquadrarFoto antes de criar o rascunho. retanguloFoto centraliza a geometria proporcional usada na prévia e no canvas: zoom inicial mostra a fonte inteira, afastamento até 0,5 e deslocamentos alcançam topo/laterais mesmo com zoom alto. Arraste, controles por eixo, setas do teclado e gesto de dois ponteiros atualizam o mesmo ajuste. A guia circular corresponde ao avatar; áreas sem imagem são brancas. Usar foto gera JPEG quadrado de 256 px, mantendo o contrato existente de PUT da foto e a confirmação explícita de salvamento. Nenhuma imagem original adicional é enviada ou persistida. Fotos antigas já recortadas exigem nova seleção do original para recuperar áreas ausentes. Sem alteração de API, banco ou permissões.


GraduacaoAluno apresenta um único Histórico recolhível em linha do tempo, sem separar aulas e graduação. historicoGraduacao projeta somente eventos explícitos grau/faixa como concessões e usa a data civil de início do estado atual e do primeiro período anterior conhecido para os marcos de início. Não usa a gravação de ajustes como data de entrega de grau. Início com mesma faixa/data de uma concessão não se repete; concessões distintas no mesmo dia permanecem. Datas dos eventos usam America/Sao_Paulo, enquanto datas civis de início não sofrem conversão. Ajustes e snapshots de aulas continuam preservados no banco/API, mas saem da linha do tempo. Sem contrato novo ou migração.


A agenda de StudentPortal mantém a mesma seleção/consulta e ações de check-in, mas apresenta o calendário sob Aulas e os cartões sob Check-in, com a data escolhida. DiasAulas aceita titulo ReactNode opcional no cabeçalho compacto; as demais instâncias mantêm a interface anterior. CSS restrito a portal-checkin define uma coluna até 760 px e três colunas acima, preservando ParticipantesTreino e chamada inline em largura total. Rótulos de origem de aula não aparecem nos cartões do portal; o modelo permanece intacto. Sem mudança na API, permissões ou regras de frequência/cobrança.
