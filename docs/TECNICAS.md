# Técnicas da semana

## Biblioteca independente do armazenamento — 10/12/2026

Depois da entrega do passo 1, o usuário pediu deixar a biblioteca preparada e decidir onde guardar os vídeos posteriormente. Este complemento substitui a pendência de conexão das rotas descrita no registro do passo 1 abaixo. Não escolhe provedor, cria conta/pasta/bucket ou envia arquivos reais.

`BibliotecaVideos` resolve provedores registrados no servidor por referência e oferece normalização, verificação, preparação de upload, abertura do player, reprodução e limpeza de arquivo substituído. `ProvedorVideo` é o contrato para integração futura. Drive, Storage e links externos existentes ficam em adaptadores; cadastro, publicação, direitos de acesso e comunicados não dependem de um deles. Provedores podem ser injetados na construção da API para testes; não há seletor público de implementação nem modo fictício em produção. Referências já persistidas continuam válidas, inclusive drive:// na edição. Nenhuma nova coluna/migração além da preparada no passo 1.

POST/PUT de vídeos agora usam a gravação transacional com fila. Rascunhos e falhas de validação do provedor não geram aviso; a publicação disponível gera um único comunicado para os destinatários elegíveis, mantendo a confirmação Estou ciente, o contador existente e a consulta administrativa. Edição, republicação e exclusão do comunicado não o reenviam. A publicação não concede acesso pago nem cria cobrança. O catálogo do aluno não expõe a referência de origem; abertura e reprodução verificam a sessão/permissão antes de chamar o provedor.

Publicações futuras são processadas **sob demanda**, na primeira consulta autenticada elegível ao catálogo, aos comunicados do aluno/responsável, aos lotes da gestão ou ao histórico da ficha, após a data. Biblioteca desativada continua suspendendo os avisos. Não existe execução em horário exato sem acesso ao sistema, cron externo ou envio de push/WhatsApp/e-mail nesta entrega.

### O que resta quando escolher o armazenamento

1. Escolher/configurar ou implementar o adaptador do serviço, com credenciais privadas, permissões e limites de arquivo adequados. O contrato reduz o acoplamento; um serviço ainda não suportado pode exigir código próprio.
2. Fazer upload e reprodução reais; conferir conteúdo privado, expiração, busca de trechos, limites de hospedagem, CORS/CSP quando aplicáveis, custos, backup e retirada de acesso. Simulação não comprova essas condições do serviço.
3. Aplicar a migração preparada e publicar a versão, com validação autorizada do ambiente online. Trocar o adaptador não transfere arquivos automaticamente entre serviços.
4. Definir separadamente modelo de cobrança/provedor de Pix para integrar confirmação e liberação automática. Não foi implementado pagamento fictício ou liberação por clique em “paguei”.

Validação nova do conjunto: 370 testes e build completo aprovados. Cinco testes HTTP novos utilizam um provedor apenas de QA e comprovam troca de implementação preservando cadastro/acesso, autorização antes do armazenamento, falha segura, aviso sem duplicação, Estou ciente e processamento por data na consulta. Os sete testes Prisma/PGlite da etapa anterior também passaram nesta execução completa. Drive real, outros serviços externos, navegador e concorrência entre processos PostgreSQL não foram validados nesta etapa. Sem alteração visual, commit, push, implantação ou migração externa.

## Correção da API PostgreSQL — 10/12/2026

Retomado somente o passo 1: corrigir a compilação da API. `PrismaRepository` implementa `saveVideoTecnica` e `processarComunicadosTecnicas`, com os mesmos critérios do repositório SQLite. Gravação do vídeo, fila e eventual lote/entregas são transacionais; o lock 74192501 também serializa as exclusões de comunicados. Cada vídeo pode gerar no máximo um aviso, mesmo se editado, despublicado/republicado ou se seu comunicado for excluído. Rascunhos, vídeos futuros e biblioteca desativada não emitem avisos. A ativação da biblioteca processa os itens elegíveis da fila. Isso não libera acesso pago, não cria cobrança e não considera publicação como confirmação de leitura.

Migração PostgreSQL `20261210174448_notificacoes_tecnicas` gerada a partir de nome criado pela CLI Supabase, com FKs, índice do autor, RLS e revogação para PUBLIC/anon/authenticated/service_role. Não cria fila para vídeos existentes nem altera seu conteúdo. A API utiliza conexão privada ao banco; nenhuma política pública de leitura foi criada.

**Limite desta entrega:** as rotas POST/PUT ainda utilizam a persistência anterior e não chamam `saveVideoTecnica`; também não foi conectado um disparador periódico/de consulta. Logo, o comunicado automático completo permanece pendente do passo 2. Migração não aplicada em banco do proprietário, sem envio de mensagens, implantação ou mudança de infraestrutura.

Verificações novas: 365 testes e build completo aprovados, Prisma gerado/schema validado. Sete testes novos usam Prisma/adapter-pg contra PGlite descartável em memória, via TCP restrito a 127.0.0.1, aplicando o histórico SQL e a nova migração. Cobrem preservação, permissões, idempotência, datas, ativação, autor inválido, exclusão e rollback provocado por falha de entrega. PGlite e socket agora são dependências explícitas de desenvolvimento, nas mesmas versões já presentes no lock. Não substitui teste no Supabase real nem comprova concorrência entre processos PostgreSQL. Sem alteração visual; sem nova inspeção de navegador. Aguardando validação humana para commit/push.

## Próxima etapa adiada — comunicado de vídeo novo e Pix (22/11/2026)

O usuário pediu **para depois**: quando houver um vídeo novo publicado, o aluno recebe um comunicado no Tatame. Abaixo do nome da técnica, aparece a contratação por Pix, e o acesso é liberado automaticamente após confirmação real do pagamento pelo provedor no servidor. Reutilizar o contador e a confirmação **Estou ciente** dos comunicados. Integração de pagamentos, modelo de cobrança, preço/validade e vínculo da liberação serão definidos na retomada. A mensalidade demonstrativa da captura não aprova cobrança avulsa nem recorrência. **Planejado, não implementado.** [Requisitos futuros](PLANO_FUNCIONAL.md#vídeo-novo-com-comunicado-e-pix--planejado-para-depois-22112026).

## Player do Tatame com Google Drive privado

Em 13/12/2026, a pasta de técnicas ficou restrita no Drive da conta dedicada, com acesso de Leitor para a conta de serviço. O Coolify reimplantou o commit `1fcdbbd` com as variáveis do Drive disponíveis no contêiner e a tela de gestão confirmou a conexão. A chave fica em variável literal de execução, indisponível durante o build.

O MP4 de teste foi validado no Drive real. Em uma base descartável em memória, a API do player devolveu HTTP 206 para o aluno liberado e HTTP 403 antes da liberação e depois da revogação. Os 13 testes locais da biblioteca passaram. No site publicado, a biblioteca foi ativada com autorização para o aviso. Na sessão Aluno de teste externo, foram conferidos o comunicado, a liberação até 13/12/2026 e o avanço da reprodução do MP4 de 18 segundos pelo player interno do Tatame.

O piloto usa o Google Drive. O proprietário adiou a integração com o Cloudflare Stream.

1. Na conta Google exclusiva do Tatame, crie uma pasta para os vídeos. Mantenha **Acesso geral → Restrito** na pasta e em cada arquivo. Compartilhe a pasta apenas com quem administra o conteúdo e com a conta de serviço do Tatame como **Leitor**. [Permissões no Google Drive](https://support.google.com/drive/answer/7166529?hl=pt-BR).
2. No Google Cloud, habilite a Drive API e crie uma conta de serviço para a leitura. Configure `GOOGLE_DRIVE_FOLDER_ID` e `GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON` somente na API, em variáveis privadas. A conta de serviço usa OAuth de leitura. [Conta de serviço](https://docs.cloud.google.com/iam/docs/service-accounts-create) · [Chave JSON](https://docs.cloud.google.com/iam/docs/keys-create-delete).
3. Coloque um MP4 diretamente na pasta e, em **Técnicas da semana → Novo vídeo**, cole o link desse arquivo e publique na data desejada. Libere o acesso ao aluno após confirmar o pagamento. A liberação continua sendo registrada pela gestão.
4. Na área do aluno, **Assistir técnica** abre o player na própria página. Cada pedido de vídeo verifica a sessão e a validade da liberação. O endereço do Drive e a credencial ficam no servidor. O endereço do player copiado sozinho exige uma sessão com acesso válido. Gravação de tela e cópia por quem consegue assistir continuam tecnicamente possíveis.

A implementação local foi testada com respostas simuladas do Drive. A reprodução real aguarda a configuração da pasta e da conta de serviço. O vídeo permanece no Drive. A API envia trechos autenticados de até 4 MiB para requisições por intervalo. [Download parcial no Drive](https://developers.google.com/workspace/drive/api/guides/manage-downloads) · [Limites de resposta na Vercel](https://vercel.com/docs/functions/limitations).

## Direção proposta — envio ao YouTube pelo Tatame (01/11/2026)

Usuário prefere manter vídeos no YouTube e quer evitar o trabalho de abrir o YouTube Studio, enviar e copiar links manualmente. Consulta confirmou viabilidade com **YouTube Data API v3**, `videos.insert`, OAuth2 e biblioteca oficial Google para Node.js (`googleapis`). **Estado: proposta documentada; integração, conexão de canal e envio real não implementados.** A opção de link já existente continua funcionando. O upload privado em Supabase permanece adiado; não remover o código preparado nem ativá-lo por este planejamento.

Fluxo proposto: professor conecta o canal com autorização Google; seleciona arquivo e título/descrição no Tatame; confirma o envio e visibilidade; acompanha Enviando/Processando/Disponível. O aplicativo registra o ID/link após confirmação da API e só disponibiliza ao aluno quando o vídeo estiver pronto. O arquivo fica no YouTube; o banco do Tatame guarda referência e metadados. Envio não faz automaticamente cortes, tratamento de áudio ou edição pedagógica; esses recursos seriam outra etapa.

Antes de implementar: configurar projeto no Google Cloud e OAuth com escopo mínimo de upload, consentimento e retorno HTTPS estável; proteger tokens no servidor e oferecer desconexão; respeitar cotas e visibilidade escolhida; confirmar o canal destinatário antes de qualquer envio. Usar upload retomável e arquitetura que evite passar arquivos grandes pelo corpo da função da Vercel. Conferir o canal/projeto de teste antes de prometer funcionamento de não listado, notificações ou publicação final. Nenhuma senha Google será solicitada ou armazenada pelo Tatame.

**Ponto pendente para a monetização:** as políticas da API, seção III.F.3, proíbem cobrar para assistir conteúdo em player YouTube incorporado. Também há restrições comerciais em III.G. Não apresentar esse desenho como biblioteca paga aprovada, nem usar uma abertura externa como suposto contorno. Vídeo não listado pode ser compartilhado por qualquer pessoa com o link. A estratégia de cobrança/hospedagem precisa ser revista antes de vender acesso aos vídeos. Não há escolha comercial final nem implementação de pagamento autorizada por esta consulta.

Fontes oficiais consultadas em01/11/2026:

- [Envio de vídeo e autorização](https://developers.google.com/youtube/data/reference/rest/v3/videos/insert?hl=en).
- [OAuth no servidor e bibliotecas oficiais](https://developers.google.com/youtube/data/guides/auth/server-side-web-apps).
- [Cliente oficial Node.js](https://github.com/googleapis/google-api-nodejs-client).
- [Políticas da API](https://developers.google.com/youtube/terms/developer-policies).
- [Privacidade de vídeos não listados](https://support.google.com/youtube/answer/157177?hl=pt-BR).

**Decisão mais recente —31/10/2026:** upload privado de vídeos adiado pelo usuário para definir tamanho, qualidade e duração posteriormente, sem bloquear a atualização atual. Código local preservado; buckets e chaves não ativados. Links externos da versão publicada continuam disponíveis. [Ponto de retomada](ARMAZENAMENTO.md).

## Envio privado adicionado localmente —31/10/2026

Editor agora permite link externo ou arquivo MP4 de até50 MiB, com upload direto e URLs temporárias após autorização. Código e testes locais aprovados; envio real no Supabase ainda não ativado. A descrição anterior de “somente links” registra a primeira implementação e é superada por esta extensão local. Modelo/preço continuam adiados, sem novas cobranças. [Configuração e limitações](ARMAZENAMENTO.md).

**Atualização externa — 31/10/2026:** migração18 aplicada no Supabase junto com11–17, com autorização, exportação lógica privada e preservação verificadas. Onze modelos novos lidos pelo Prisma; biblioteca externa continua sem conteúdo ou acessos liberados. [Relatório](MIGRACOES_11_18.md). Modelo/preço seguem adiados. Registros de QA e estados anteriores abaixo são históricos; não houve publicação da aplicação.

## Objetivo e proposta inicial

O usuário pediu uma área com explicações em vídeo das técnicas da semana. A participação é opcional: inicialmente a receita ajudará a custear o aplicativo da academia; posteriormente, a intenção é monetizar o conteúdo e a plataforma em outras filiais/equipes.

O usuário decidiu em 31/10/2026 **deixar o modelo de cobrança para depois**. Mensalidade da biblioteca, vídeo avulso e pacote semanal continuam sem escolha aprovada; não solicitar novamente essa decisão até retomar o assunto. A prévia já construída demonstra mensalidade opcional, valor editável e liberação manual por validade, apenas como proposta. R$ 10,00 é um exemplo, não um preço aprovado. Não há cobrança, repasse ou destinação automática de receita. Validar a área de vídeos independentemente da definição comercial.

## Como conferir

No painel administrativo, entre em **Técnicas da semana**:

1. Em **Configurar acesso e mensalidade opcional**, habilite a biblioteca, defina o valor mensal e escreva como o aluno pode contratar.
2. Em **Novo vídeo**, informe título, data da semana, Com kimono/Sem kimono, link e explicação. Salve como rascunho ou publique. Uma data futura adia a exibição ao aluno até essa data.
3. Após conferir o pagamento fora da plataforma, selecione o aluno e informe **Acesso até (inclusive)**. Liberar novamente atualiza a validade, sem duplicar o registro.
4. **Remover acesso** encerra a autorização dentro do Tatame. Desativar a biblioteca oculta o catálogo e bloqueia a entrega de links, preservando os cadastros e as validades.

Aluno e responsável vinculado encontram a aba na área do aluno. Podem consultar as técnicas publicadas, filtrar pela data de referência e ver as condições de contratação. **Assistir técnica** consulta o servidor; com acesso vigente, aparece **Abrir vídeo**, que leva ao provedor em outra aba. O responsável usa a autorização específica do dependente; pagar/liberar para um aluno não libera outros.

O bloqueio financeiro de check-in não concede nem revoga esta contratação separada. Não são criados débitos de aula adicional, mensalidades de treino ou limites de presença pela biblioteca.

## Limitação importante dos vídeos por link

Esta primeira versão cadastra links HTTPS de vídeos YouTube e Vimeo; não faz upload, streaming próprio ou consulta desses provedores. A lista entregue ao aluno nunca inclui URLs; a rota de assistir só entrega o link após verificar sessão, vínculo, biblioteca habilitada, validade, publicação e data. Rascunhos e semanas futuras não entram no catálogo do aluno.

Esse controle protege a entrega pelo Tatame, **não impede repassar um link já recebido**. O próprio [YouTube explica que vídeos não listados podem ser vistos e compartilhados por quem tem o link](https://support.google.com/youtube/answer/157177). Não chamar essa solução de hospedagem privada ou proteção contra cópia. Para comercialização com controle no próprio provedor, integrar hospedagem com autorização/URLs temporárias antes do lançamento pago. Conteúdo, privacidade e reprodução dependem das configurações do provedor; o teste usou um link fictício e não comprovou reprodução de um vídeo real.

## Arquivos e responsabilidades

| Parte | Responsabilidade |
| --- | --- |
| `apps/web/src/pages/TecnicasPage.tsx` | Gestão administrativa, editor de vídeo e biblioteca do aluno |
| `apps/api/src/modules/tecnicas/routes.ts` | Validação e regras de publicação, autorização e entrega do link |
| `packages/shared/src/tecnicas.ts` | Contratos usados por tela e API |
| `repository.ts` | Persistência SQLite/Prisma; upsert de configuração e liberação |
| Migração SQLite 18 / Prisma `202610310001_tecnicas` | Três tabelas novas, sem modificar os registros anteriores |

`ConfiguracaoTecnicas` guarda ativação/preço/instruções desta instalação. `VideoTecnica` guarda os conteúdos. `AcessoTecnicas` usa o ID do aluno como chave, validade e autor da última liberação. FKs impedem perda silenciosa de vínculos; índices cobrem semana e autor. Migração PostgreSQL preparada com RLS nas três tabelas, sem políticas públicas; o backend continua usando sua conexão privada. **Não executada no Supabase.**

Upsert significa “crie se ainda não existe; atualize se já existe”. Evita autorizações duplicadas quando o professor renova o mesmo aluno. Não é comprovante financeiro e não mantém histórico completo das renovações ou pagamentos; isso pertence à futura integração financeira.

O modelo atual configura uma academia por instalação/banco. **Isolamento de várias academias no mesmo banco, vendas entre filiais, comissões e repasses não estão implementados.** Antes dessa expansão, definir titularidade dos conteúdos e separar academia/contratante/direitos de acesso na arquitetura.

## Verificações de 31/10/2026

276 testes TypeScript aprovados; build/typecheck, geração e validação Prisma aprovados. Casos novos cobrem link inválido/host disfarçado, acesso sem autorização, validade inclusive/vencida, rascunho/futuro, desativação, aluno inativo, renovação única, responsável correto, isolamento entre alunos e migração aditiva preservadora.

Após os índices/RLS finais, os sete testes específicos de biblioteca/migrações e a validação Prisma foram executados novamente e passaram. Após acrescentar atualização por botão/foco e a cada 30 segundos, novo build/typecheck passou; navegador confirmou **Atualizar vídeos → Assistir técnica → Abrir vídeo**. Essa atualização permite ao aluno conferir uma liberação recente sem sair da aba.

Navegador com banco fictício em memória: configuração salva, vídeo cadastrado/publicado, aluno sem acesso recebeu botão bloqueado, professor liberou a validade e aluno recebeu o link após **Assistir técnica**. O primeiro salvamento da QA falhou por origem não permitida na porta de teste; corrigido somente o `APP_ORIGIN` do script de QA, sem enfraquecer a proteção da aplicação.

Prévia administrativa `http://127.0.0.1:3352/`, aluno `http://127.0.0.1:3353/`. Dados dessa prévia são fictícios e somem quando o processo é encerrado. Banco principal permanece v17 nesta entrega; migração18 testada somente em bases de teste. Reiniciar o servidor habitual com o código novo aplicará a migração SQLite pelo mecanismo existente, com backup. Supabase permanece com dez migrações concluídas; 11–18 pendentes. Sem commit/push/deploy nesta entrega.

![Gestão da biblioteca](screenshots/tecnicas-gestao.png)

![Biblioteca do aluno liberada](screenshots/tecnicas-aluno-liberado.png)

## Para a defesa oral

- **Por que bloquear no servidor?** Esconder um botão não impede alguém de chamar a API diretamente. O servidor é quem decide se entrega o link.
- **Por que não reconhecer pagamento automaticamente agora?** Precisamos de um provedor e de confirmação verificável do pagamento; clicar em “paguei” não comprova recebimento. Por enquanto a academia confere e libera a validade.
- **O que precisará mudar para vender a várias academias?** Definir e aplicar o isolamento de cada academia e os direitos de conteúdo em todas as consultas; o preço editável sozinho não resolve isso.
