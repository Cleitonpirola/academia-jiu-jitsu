# Publicação do Tatame na VPS com Coolify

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
