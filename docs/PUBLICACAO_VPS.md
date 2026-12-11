# Publicação do Tatame na VPS com Coolify

## Banco preparado e migrações aplicadas — 10/12/2026

Proprietário informou ter colocado a conexão no auxiliar privado. Arquivo ignorado confirmado, conexão ao Session pooler brasileiro com TLS verify-full aprovada. Backup lógico do schema public salvo no notebook, fora da VPS e do Git: 35 tabelas, 154 registros, colunas/proteções e histórico Prisma. Não é pg_dump completo nem cópia dos schemas gerenciados do Supabase.

Restauração do backup ensaiada em PostgreSQL WASM local descartável: recriado histórico SQL, importadas as 35 tabelas e comparado o conteúdo de todos os registros, preservando microssegundos. No auxiliar de QA, primeira execução usou a ordem física das linhas do histórico e falhou; corrigida a ordenação por nome da migração. Segunda detectou somente representação de fuso nas datas técnicas; definido UTC no ensaio, sem arredondar timestamps ou mudar dados. Restauração e ensaio das quatro migrações passaram com hashes de todos os campos anteriores preservados.

Antes da execução online, releitura do banco confirmou igualdade com o backup. Prisma migrate deploy aplicou agenda automática, movimentação de matrículas, graduação personalizável e notificações de técnicas. Verificação final: 26 migrações concluídas, 38 tabelas com RLS e campos anteriores das 34 tabelas de domínio preservados; nenhuma conta, senha, presença ou matrícula recriada. Não houve seed ou envio de mensagem. Exportação, conexão e logs privados permanecem ignorados.

Conector Hostinger passou a disponibilizar ferramentas nesta etapa. Consulta confirmou a mesma VPS KVM2 em execução; busca de Docker mostra operações para projetos com imagens prontas, sem substituir o recurso existente do Coolify nem criar uma publicação paralela. Imagens construídas na etapa anterior continuam sendo a preparação disponível, sem afirmar novo build.

Aplicação ainda não implantada. No Coolify foi aberto DATABASE_URL: comentário de autofill removido/substituído por finalidade técnica, valor vazio preparado, modo literal e indisponível no build selecionados, execução habilitada. Essas alterações do modal aguardam salvar junto ao valor. A conexão validada não foi revelada ou colada automaticamente: auxiliar local de transferência foi minimizado, e o controle da janela não conseguiu restaurá-lo. Proprietário deve restaurar o auxiliar, copiar a conexão autorizada e colar no Value do modal DATABASE_URL, mantendo o valor oculto, depois atualizar a variável. Depois conferir valor/configuração sem revelar senha, origens efetivamente persistidas, iniciar deploy e validar HTTPS/login/health e permissões. Não clicar Deploy antes de a variável estar salva.

## Domínio ativo e origem configurada — 10/12/2026

Proprietário informou domínio ativo e login no Coolify; sessão autenticada confirmada no hostname HTTPS da VPS. Zona inicial conferida no hPanel: CNAME www para o domínio raiz (TTL 300), A @ de estacionamento (2.57.91.91, TTL 50), TXT @ SPF `v=spf1 -all`, TXT _dmarc `v=DMARC1; p=reject` e MX nulo @ (prioridade 0, destino ponto), esses três com TTL 3600. Sem DKIM/verificações adicionais apresentados. Histórico DNS inicialmente vazio, sem snapshot anterior disponível. Nenhum registro existente editado/removido, nem nameserver trocado.

Adicionados somente A `app` para a VPS e CNAME `www.app` para `app.gestaotatame.com.br`, TTL 300. DNS público confirmou ambos; SPF/DMARC/MX relidos sem mudança. Coolify recebeu domínio HTTPS do serviço tatame, porta interna 3333 e redirecionamento www para não-www. `APP_ORIGIN` e `PASSWORD_RESET_ORIGIN` configurados para `https://app.gestaotatame.com.br`; não houve envio de e-mail. A origem APP_ORIGIN foi reaberta e conferida no formulário após salvar. Campos de comentário preenchidos automaticamente pelo navegador foram limpos antes de salvar. Não inferir sucesso de um formulário ainda carregando nem de textos traduzidos reutilizados: hPanel recarregado confirmou o registro real.

Segredo DATABASE_URL da Vercel confirmado somente por metadados como sensitive/secret, sem valor recuperável. Também existe RESEND_API_KEY secreta. Nenhuma tentativa de extrair sessão/tokens ou resetar senha. Preparado e testado com credencial fictícia um auxiliar local ignorado para receber senha atual ou URI do pooler brasileiro, codificar símbolos e salvar conexão privada para backup/publicação, com certificado local/no contêiner. O auxiliar não usa rede nem altera senha; pergunta enviada ao proprietário sobre o que tem guardado, sem solicitar o valor no chat.

Aplicação ainda Exited, sem clique em Deploy nesta rodada. Certificado e tráfego HTTPS do aplicativo só poderão ser validados após configuração real do banco, backup, migrações e implantação. DNS correto e campo de domínio salvo não comprovam aplicação disponível. As pendências do banco do registro anterior permanecem.

## Resultado parcial na VPS — 10/12/2026

Conjunto aprovado enviado ao GitHub na branch `codex/evolucao-tatame`, commit `1587d4afd163a4b63490825939e01b75b828e05c`. Coolify ajustado da branch main/Railpack para essa branch/Docker Compose, base `/` e arquivo `/compose.yaml`, carregado com sucesso. Nenhum merge em main ou implantação automática habilitada nesta rodada.

Código clonado em `/opt/tatame-deploy-20261210` na VPS. Builds Linux reais concluídos para as imagens locais `tatame:1587d4a` e `tatame-analytics:1587d4a`, sem credenciais no contexto. Teste da imagem Tatame sem DATABASE_URL recusou a inicialização, como previsto. Imagem Python executada com rede none, sem portas publicadas, respondeu `status: ok` no healthcheck interno; contêiner de QA encerrado e removido ao final. A primeira consulta do healthcheck teve erro de aspas no comando de teste; corrigida a consulta, sem alteração na imagem.

Painel configurado em [HTTPS da VPS](https://srv2262591.hstgr.cloud), usando o hostname já atribuído pela Hostinger e DNS A conferido. Verificação externa retornou HTTP 302 e validação TLS 0 (sem ignorar certificado); navegador chegou ao login HTTPS. Novo login do proprietário solicitado, pois a sessão HTTP por IP não acompanha o novo hostname. Não houve reset de credenciais. Porta HTTP antiga não foi fechada nesta etapa; endurecimento final do acesso administrativo ainda deve ser conferido.

Supabase `tatame-test`, região sa-east-1, estava INACTIVE e foi retomado; estado ACTIVE_HEALTHY conferido. Histórico Prisma contém 22 migrações concluídas, até cidade do treino. Quatro migrações locais continuam pendentes: agenda automática, movimentação de matrículas, graduação personalizável e notificações de técnicas. Nenhuma foi aplicada. Leitura de metadados confirmou RLS nas 35 tabelas existentes; as contagens estimadas da ferramenta não foram tratadas como ausência de dados.

A tentativa de backup lógico privado com a conexão brasileira antiga falhou com PostgreSQL `28P01` (autenticação recusada), após uma primeira tentativa bloqueada pelo sandbox. Nenhum backup novo obtido e nenhum dado alterado. É necessário fornecer a conexão atual de forma privada, obter backup fora da VPS e conferir as migrações antes de iniciar o Tatame com dados reais. O arquivo local de homologação da região americana não foi usado. Nenhum segredo copiado para o painel HTTP ou para o Git.

Domínio `gestaotatame.com.br` passou a **Registrando** na captura do proprietário. DNS público ainda retornou NXDOMAIN nesta rodada. Não foi comprado outro domínio nem alterado DNS. A documentação oficial do Coolify alerta para limites de certificados na zona compartilhada sslip.io; não foi usado como solução HTTPS de produção. Tatame ainda não está disponível para uso na VPS: faltam conexão atual, backup/migrações, ambiente/proxy do aplicativo e validação completa com aluno/professor. Builds e HTTPS do painel não equivalem a aplicação publicada.

## Autorização de execução — 10/12/2026

Após a entrega da preparação, proprietário aprovou a API/biblioteca e pediu “coloque na vps para rodar e commitar”, incluindo Docker e publicação. Implantação em andamento; a preparação abaixo é o registro do estado anterior, não comprovação de imagens/servidor publicados. Domínio exibido como Não registrado no painel; verificar endereço HTTPS temporário sem nova compra. Resultado real será acrescentado após verificação.

## Estado da preparação — 10/12/2026

Arquivos preparados localmente; não houve commit, push, construção de imagens, implantação, alteração de DNS, cadastro de credenciais no painel ou migração do banco nesta etapa. Preservadas as mudanças anteriores da biblioteca/API, ainda aguardando validação, e o portfólio alheio. A VPS e o recurso criados pelo proprietário não foram alterados pelo Codex.

O domínio informado pelo proprietário é `gestaotatame.com.br`. Nomes propostos: `app.gestaotatame.com.br` para o Tatame e `painel.gestaotatame.com.br` para o Coolify. Consultas públicas NS/A desta etapa ainda retornaram nome inexistente no resolvedor utilizado, e a consulta RDAP do Registro.br retornou HTTP 404. O registro/ativação ainda não foi confirmado; solicitada confirmação ao proprietário sobre a conclusão e a empresa registradora. Antes de apontar os nomes, conferir o estado no registrador e a zona autoritativa, preservando MX, SPF, DKIM, DMARC e verificações existentes. Não foi registrado ou comprado outro domínio.

## O que os arquivos executam

| Arquivo | Responsabilidade |
| --- | --- |
| `Dockerfile` | Node 24 em Debian slim, geração Prisma e build do frontend; imagem runtime com dependências de produção, frontend e API na porta interna 3333; usuário node sem root. |
| `services/analytics/Dockerfile` | FastAPI/Pandas com Python 3.13, usuário sem root e porta interna 8000. |
| `compose.yaml` | Serviço tatame e analytics; sem portas publicadas no host; análises em rede interna. O proxy do Coolify publica somente tatame. |
| `deploy/compose.migrations.yaml` | Execução isolada/voluntária das migrações; não incluída na inicialização nem no Compose normal. |
| `scripts/start-vps.mjs` | Recusa ausência de PostgreSQL/HTTPS e modos de seed/admin sem senha antes de iniciar a API. |
| `.dockerignore` | Exclui segredos, dependências locais, bancos, resultados de QA, portfólio e artefatos do contexto de construção. |

Não há banco PostgreSQL local neste Compose: DATABASE_URL aponta para o banco atual no Supabase. A imagem não recebe credenciais em build arguments. `tsx` passou às dependências de produção porque o inicializador existente executa TypeScript. O estágio de migração mantém o CLI Prisma; a imagem runtime também pode receber esse peer opcional de @prisma/client pelo npm, sem utilizá-lo para migrar automaticamente.

Foram fixadas substituições compatíveis de cross-spawn 7.1.1 e effect 3.22.1 para corrigir avisos da cadeia Prisma, preservando suas versões principais. Nenhum downgrade/atualização principal forçada. A regeneração do lock também registrou metadados dos pacotes opcionais já distribuídos com Tailwind. Auditoria final de produção: zero avisos; isso é uma checagem de dependências, não garantia absoluta de segurança.

## Configuração prevista no Coolify

1. Manter implantação automática desligada durante a preparação e verificar o campo real de branch. O nome visto na captura contém main, enquanto o trabalho local está em `codex/evolucao-tatame`. Não fazer merge em main nem publicar um estado antigo por inferência.
2. Validar as mudanças locais e autorizar os commits/envio. A aprovação para Git não autoriza automaticamente migrações/implantação. Usar somente o repositório Tatame na instalação do aplicativo GitHub.
3. Configurar DNS e HTTPS do painel antes de cadastrar segredos. O acesso inicial HTTP pelo IP não é o endereço definitivo para administração. Conferir o certificado válido no navegador.
4. No recurso Git, selecionar a estratégia **Docker Compose**, diretório base `/` e localização `/compose.yaml`. Conferir o conteúdo carregado do commit aprovado. O checkout deve incluir as migrações anteriores e a nova fila de notificações.
5. No serviço `tatame`, configurar domínio HTTPS com porta interna 3333, por exemplo `https://app.gestaotatame.com.br:3333`. A porta informa ao proxy o destino interno; o usuário acessa `https://app.gestaotatame.com.br` sem porta. Não criar domínio para analytics nem publicar 8000/3333 diretamente no host.
6. Nas variáveis de execução, preencher DATABASE_URL e APP_ORIGIN=`https://app.gestaotatame.com.br`. Nunca colar segredos no Git/chat. O Compose fixa NODE_ENV=production, HOST=0.0.0.0, PORT=3333, SEED_LOCAL=false, TATAME_ADMIN_LOCAL=false e ANALYTICS_URL=http://analytics:8000.
7. Recuperação opcional usa RESEND_API_KEY, RESEND_FROM e PASSWORD_RESET_ORIGIN com a origem HTTPS aprovada. OPENAI_API_KEY/OPENAI_MODEL são opcionais; ausência não deve ser confundida com IA validada. Storage e Drive continuam opcionais e sem contratação/configuração nova.
8. Construir e testar as imagens na VPS antes da publicação final; acompanhar logs e verificar a topologia efetivamente gerada pelo Coolify. O estado local não comprova compatibilidade da imagem Linux nem configuração do proxy.
9. Antes de migrar o banco, conferir versões pendentes, obter backup fora da VPS e validar o procedimento de restauração. Mostrar o plano real de alterações e obter autorização específica. Somente então executar o Compose de manutenção com a conexão autorizada, usando DIRECT_URL quando necessário. Não semear/recriar usuários ou dados reais.
10. Após autorização da publicação, implantar e verificar HTTPS, login/logout de professor e aluno, bloqueios, dados preservados, `/api/health` autenticado com banco/análises disponíveis, agenda, check-in, comunicados e recuperação conforme provedores configurados. Ativar auto-deploy apenas com o fluxo aprovado e testes de regressão definidos.

Comandos de verificação local, sem banco externo:

```sh
npm run build
npm test
npm run test:vps
npm run test:analytics
docker compose --env-file /caminho/privado/ambiente-de-teste -f compose.yaml config --quiet
```

O teste de configuração pode usar conexão/origem fictícias. Ele não faz build nem conecta ao banco. O healthcheck da imagem Node é de liveness e confirma HTML servido; readiness de banco/análises exige o teste autenticado, não um simples HTTP 200 na página de login.

## Validação executada e limitações

Nova execução: 370 testes TypeScript, cinco do inicializador VPS e 15 Python aprovados; build completo e Prisma generate/validate aprovados. Docker Compose oficial 5.8.1, baixado em pasta ignorada com SHA-256 conferido, validou as duas configurações sem iniciar serviços; a configuração renderizada foi conferida para ausência de portas de host, rede interna, porta 3333 e ausência de migrador automático. O binário e os resultados gerados não serão versionados.

Este notebook não dispõe de Docker Engine/Podman: não foi feito build/run real das imagens. Também não houve teste novo em navegador, certificado, serviço externo, Supabase ou VPS. Essas validações e a rotina de backup continuam pendentes antes de uso diário com dados importantes.

Referências oficiais: [Docker multi-stage](https://docs.docker.com/build/building/multi-stage/), [Compose no Coolify](https://coolify.io/docs/applications/builds/docker-compose), [Effect corrigido](https://github.com/advisories/GHSA-7589-6fvf-x4pw) e [avisos cross-spawn](https://github.com/advisories/GHSA-w3gc-668g-rf8f).
