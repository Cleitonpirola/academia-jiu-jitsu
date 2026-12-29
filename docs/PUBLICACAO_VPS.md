# Publicação do Tatame na VPS com Coolify

## Status de check-in no cartão — 11/12/2026

Coolify concluiu a implantação `oymvvjjcscocrarsjh5nyvru` do commit `ce89b3479d5618e37a90f6c4f23801b0790ac873`. A aplicação iniciou, a API de estado do login respondeu em HTTPS e os arquivos publicados coincidiram com o build validado por SHA-256. A agenda e o histórico com check-in pendente foram conferidos na prévia local.

## Histórico de treinos mais compacto — 11/12/2026

Coolify concluiu a implantação `zcmjzz6wxdysta6fdphh0sg3` do commit `71c103a2aa6b3a9af43c677baa559c622c9026fe`. A aplicação iniciou e a página pública serviu os arquivos do build validado, conferidos por SHA-256. A API de estado do login respondeu normalmente. O histórico com uma aula fictícia foi conferido na prévia local.

## Arraste contínuo do carrossel — 11/12/2026

Coolify concluiu a implantação `nejb1jwngfpaft0wjh2s5f7w` do commit `8553371cf4ec17e95cf610173ec3e06ade8bb33c`, da branch `codex/evolucao-tatame`. A página HTTPS serviu JavaScript e CSS iguais ao build local por SHA-256. O estado do login respondeu normalmente. O comportamento do carrossel foi conferido em prévia com dados fictícios, usando mouse e largura de celular. O toque físico fica para teste no aparelho.

## Atualização no mesmo endereço — 11/12/2026

Coolify concluiu a implantação `talkykywteizhlt5pdcib7dj` do commit `f41d04e106a67ec4922d026ad344b8db03aaaa66`. Em HTTPS, a entrada respondeu com `Cache-Control: no-store` e status 200 ao receber o ETag anterior. JavaScript e CSS coincidiram com o build local por SHA-256. A recarga da aba online trouxe os novos arquivos e o login respondeu normalmente. O aviso e a sessão foram conferidos na prévia com duas versões simuladas.

## Telas compactas e resumo de mensalidades — 11/12/2026

Coolify concluiu a implantação `qfi2ii05aiq0wibitmb9dag7` do commit `35259ef7fcfa8b8e708f7e49c081f328c9c0d14c`, da branch `codex/evolucao-tatame`. O Tatame ficou em execução e o serviço de análises ficou saudável. A página HTTPS serviu o JavaScript e o CSS com SHA-256 igual ao build validado, e a API de estado do login respondeu normalmente. O resumo de mensalidades e os fluxos com login foram conferidos em ambiente local, com dados fictícios.

## Seleção de dia no mesmo lugar publicada em 11/12/2026

O Coolify concluiu a implantação `s1lvss0hgqtdp06p5yu9o5aa` do commit `1af3bd64eb7d741110d624c2bb893a7071e2c965`. O [Tatame online](https://app.gestaotatame.com.br/) serviu os arquivos JavaScript e CSS esperados com SHA-256 igual ao build local. A API de estado do login respondeu por HTTPS. A prova de posição do cartão e do deslize foi feita antes da publicação, em largura de celular com dados fictícios.

## Carrossel com deslize suave publicado em 11/12/2026

O commit `8120ed9ffd666bbd9f5952e4134c301bccedbd02` foi implantado no mesmo [endereço do Tatame](https://app.gestaotatame.com.br/). Coolify registrou a implantação `kapug7xzziv8ck1gl9g5atlu` como concluída e o contêiner como Running. A página em HTTPS apontou para os arquivos JavaScript e CSS esperados, com SHA-256 igual ao build que passou na validação local. A API pública de estado do login respondeu com a configuração inicial encerrada.

## Graduandos e área do aluno publicados em 11/12/2026

Coolify reimplantou o commit `b604e5e6fa155f925ada4e2c91625c8e4363d37b` da branch `codex/evolucao-tatame`, implantação `xu8maijbuaryqxtj9zsqldj8`. O endereço [app.gestaotatame.com.br](https://app.gestaotatame.com.br/) atende ao teste solicitado fora do ambiente local. A versão usa o esquema já implantado.

Os 382 testes e o build passaram antes do envio. O site abriu em HTTPS e os arquivos publicados foram comparados por SHA-256 com o build local. Foram conferidos login e logout dos perfis de demonstração, a consulta administrativa a Graduandos, a agenda do aluno e a saúde do banco e do serviço de análises. Os registros de graduação foram exercitados na prévia com base fictícia.

## Correções publicadas em 11/12/2026

Coolify reimplantou o commit `a36defd9f82d05847c220c9b70f21d54efb31c52` da branch `codex/evolucao-tatame`, com identificador `wc0mefi1lhpwnrzmufcsifws`. O endereço continua [app.gestaotatame.com.br](https://app.gestaotatame.com.br/). O serviço de análises ficou saudável e a aplicação iniciou.

Antes da reimplantação, a rotina gerou e validou uma cópia atualizada de 136.039 bytes às 06h10 de São Paulo. O Supabase tinha apenas `20261211010000_aparencia_faixas` pendente. `prisma migrate deploy` aplicou os dois campos opcionais. A inspeção posterior confirmou 27 migrações concluídas, RLS na tabela e preservação dos valores anteriores das 40 faixas.

O login público abriu no navegador com HTTPS. JavaScript e CSS publicados coincidiram por SHA-256 com o build local validado. Login e logout foram testados nos dois perfis de demonstração. O professor consultou o catálogo com os novos campos e o status do Supabase e das análises. O aluno abriu sua agenda. Os ensaios de escrita em check-ins, treinos e graduações foram realizados na prévia com dados fictícios. A segunda cópia externa do banco permanece adiada.

## Backup diário do PostgreSQL na VPS

Cópia extra no Google Drive preparada em rotina separada; ainda exige conexão Google e validação real antes da ativação. [Instalar, autorizar e recuperar](BACKUP_GOOGLE_DRIVE.md). O agendamento local descrito abaixo permanece independente.

Rotina ativa na VPS, implementada em `scripts/backup-vps.sh` com unidades `systemd` em `scripts/deploy/`. O agendamento é diário às 03h30 de São Paulo, com execução compensatória se a VPS estiver desligada no horário. A cópia abrange o esquema `public` do PostgreSQL do Tatame, incluindo o histórico de migrações. Arquivos ficam em `/var/lib/tatame-backup`, com permissões privadas e retenção de cerca de 14 dias. Mídias em provedores externos e outros esquemas estão fora desse escopo.

O script localiza um único contêiner em execução pelo projeto Compose e serviço `tatame`. Usa a conexão de execução do aplicativo com certificado do Supabase e `verify-full`, sem gravar a senha no script ou nos arquivos de backup. `pg_restore` confere o catálogo e lê o arquivo inteiro antes de o tornar a cópia do dia. Isso verifica o arquivo, enquanto um ensaio de restauração em banco descartável confirma a recuperação. A cópia na VPS não cobre a perda do disco da própria VPS.

### Instalação e primeira verificação

No terminal administrativo da VPS, a partir de uma cópia dos três arquivos desta entrega, identifique o `com.docker.compose.project` do contêiner do Tatame e atribua seu valor a `projeto`. A instalação é independente de publicar o frontend.

```bash
docker ps --filter label=com.docker.compose.service=tatame --format '{{.Names}} {{.Label "com.docker.compose.project"}}'
sudo install -m 0755 scripts/backup-vps.sh /usr/local/sbin/tatame-backup
sudo install -m 0644 scripts/deploy/tatame-backup@.service /etc/systemd/system/
sudo install -m 0644 scripts/deploy/tatame-backup@.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl start "tatame-backup@$projeto.service"
sudo journalctl -u "tatame-backup@$projeto.service" -n 20 --no-pager
sudo systemctl enable --now "tatame-backup@$projeto.timer"
systemctl list-timers "tatame-backup@$projeto.timer"
```

Habilite o timer após a primeira execução retornar sucesso. Para ensaiar uma restauração, use um PostgreSQL 17 descartável, sem rede, com um banco vazio. Remova o esquema `public` vazio criado pela inicialização **somente dentro desse banco descartável**, pois o arquivo contém a criação do esquema. Restaure com `pg_restore --exit-on-error --no-owner --no-acl` e confira as tabelas esperadas. Para interromper o agendamento, use `sudo systemctl disable --now "tatame-backup@$projeto.timer"`.

### Alerta de falha do backup

Ativado em 18/12/2026 no console web da VPS. A cópia diária foi encontrada, o monitor das 04h30 de São Paulo está habilitado e o backup das 03h30 conserva seu agendamento. O gatilho de falha foi acrescentado por `/etc/systemd/system/tatame-backup@.service.d/alerta.conf`. O envio de teste foi aceito pelo Resend com HTTP 200 após acrescentar `User-Agent: Tatame-Backup/1.0`; a primeira tentativa sem esse cabeçalho retornou 403. Recebimento na caixa de entrada e disparo causado por falha real não foram confirmados. Destinatário e credenciais permanecem somente na configuração privada do host.

O `systemd` chama o serviço de alerta quando o backup termina em falha. Às 04h30 de São Paulo, um timer independente verifica se o arquivo esperado existe e pode ser lido. A verificação usa a assinatura do formato PostgreSQL e o nome publicado pelo script de backup depois que o `pg_restore` valida o arquivo. Se a verificação compensatória rodar antes das 04h30, usa a última data cujo prazo já venceu. Ela não substitui o ensaio de restauração.

O envio pelo Resend é independente do processo web. O aviso não inclui dados do banco, credenciais ou trechos do journal. A chave de idempotência é a mesma para os dois gatilhos no mesmo dia de aviso e nas retentativas. Se a VPS inteira ou a rede estiver indisponível, o envio depende do retorno do servidor e da conexão. A segunda cópia fora da VPS continua adiada. [Unidades do systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.unit) · [Idempotência do Resend](https://resend.com/docs/dashboard/emails/idempotency-keys)

Instale o script e as unidades na VPS a partir da raiz do repositório. Use em `projeto` a mesma instância do timer de backup existente.

```bash
sudo install -m 0755 scripts/backup-alerta-vps.py /usr/local/sbin/tatame-backup-alerta
sudo install -m 0644 scripts/deploy/tatame-backup@.service scripts/deploy/tatame-backup-alerta@.service \
  scripts/deploy/tatame-backup-verificacao@.service scripts/deploy/tatame-backup-verificacao@.timer /etc/systemd/system/
sudo install -d -m 0700 /etc/tatame-backup
sudo touch /etc/tatame-backup/alerta.env
sudo chown root:root /etc/tatame-backup/alerta.env
sudo chmod 0600 /etc/tatame-backup/alerta.env
sudoedit /etc/tatame-backup/alerta.env
```

Preencha o arquivo protegido com a chave de envio do Resend, o remetente verificado e o e-mail administrativo aprovado. Guarde esses valores fora do Git.

```dotenv
TATAME_BACKUP_RESEND_KEY=
TATAME_BACKUP_EMAIL_FROM="Tatame <conta@avisos.gestaotatame.com.br>"
TATAME_BACKUP_EMAIL_TO=
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now "tatame-backup-verificacao@$projeto.timer"
sudo systemctl list-timers "tatame-backup*@${projeto}.timer"
sudo journalctl -u "tatame-backup@$projeto.service" \
  -u "tatame-backup-verificacao@$projeto.service" -u "tatame-backup-alerta@$projeto.service" -n 40 --no-pager
```

Para testar com envio real, combine o horário com o destinatário e inicie `tatame-backup-alerta@$projeto.service`. Confira a caixa de entrada e o journal. O teste usa a mesma chave do alerta daquele dia, portanto faça-o após confirmar a cópia do dia e antes de depender do agendamento regular.

Em 11/12/2026, após o login no Coolify, os três arquivos foram instalados pelo terminal administrativo. SHA-256, sintaxe Bash e unidades `systemd` foram verificados. Primeira execução concluída às 05h56 de São Paulo. O arquivo `tatame-2026-12-11.dump` tem 136.039 bytes, pertence a `root` e tem modo `0600` em diretório `0700`. Timer confirmado `enabled` e `active`, com primeira execução automática prevista para 12/12/2026 às 03h30 de São Paulo.

Ensaio em contêiner PostgreSQL 17 sem rede ou portas publicadas concluído com 38 tabelas e 4 registros em `Aluno`. A tentativa inicial encontrou o esquema `public` preexistente do PostgreSQL novo. A repetição começou com o esquema vazio removido apenas do banco descartável. O ensaio usou `--no-owner --no-acl` e não comprova restauração dos papéis e dos privilégios gerenciados do Supabase. O aplicativo seguiu na implantação existente.

## Publicação concluída na VPS — 10/12/2026

[Acesso diário ao Tatame](https://app.gestaotatame.com.br/). O endereço abre o login próprio e serve para professor e aluno com seus acessos existentes; senhas não foram alteradas. Não depende do notebook ligado, VS Code, conta na Vercel ou link de compartilhamento. A VPS continua usando o PostgreSQL brasileiro externo no Supabase; não houve transferência do banco para disco local nem escolha do armazenamento de vídeos.

DATABASE_URL foi observado salvo no Coolify, como literal, disponível na execução e indisponível no build, sem revelar valor. A tentativa de colar pela API de navegador retornou clipboard virtual vazio; uma observação posterior mostrou o campo protegido preenchido e depois a variável salva. Não foi lido o conteúdo da área de transferência nem contornada a proteção do campo. APP_ORIGIN reaberta após carregar e conferida como origem HTTPS definitiva. Não salvar credenciais de execução no gerenciador de senhas do navegador.

Primeiro Deploy manual autorizado: `rodhmnl5t6becdg7czkhqhhk`, fonte `3f7dc6f10587225cb6a91b02890b0442e5c76004`, branch `codex/evolucao-tatame`, localhost. Coolify registrou Success/Executando em cerca de 65 segundos; analytics saudável antes de iniciar tatame. Contêineres criados pelo próprio Coolify/Compose, sem app paralelo no Docker Manager. O nome do recurso ainda contém main, mas o log confirma a branch e o commit corretos. Novos commits posteriores de documentação não mudam o código funcional desta implantação.

Verificações novas: HTTPS público retornou 200 com certificado validado, sem ignorar TLS. HTTP e www retornaram 302 para a origem HTTPS canônica. A consulta HTTPS inicial durante o build recebeu o certificado padrão não confiável; nenhuma exceção adicionada e nenhum aviso do navegador contornado. Após iniciar o proxy/aplicação, a validação passou. Navegador abriu o login real e a aba foi mantida como entrega.

Roteiro HTTP com os acessos privados existentes de demonstração passou: estado anônimo sem usuário/configuração inicial, dados protegidos 401, criação remota de primeiro admin 403 e origem estrangeira 403. Professor entrou como admin e consultou alunos e health; health confirmou Supabase e analyticsAvailable=true. Aluno entrou no portal e recebeu 403 em administração/configurações. Cookies Secure/HttpOnly/SameSite=Strict conferidos. Logout de ambos invalidou a sessão, com novo 401. Evidências privadas em `.test-output/deploy-vps-20261210/acessos-http/verificacao-api.json`; sem escrever aulas, check-ins, presenças, cobranças ou mensagens. Não foi feita nova navegação autenticada visual de ambos os perfis, nem repetida a suíte local inteira.

Limites: recuperação por e-mail retorna recuperacaoDisponivel=false nesta VPS; falta configurar a chave atual do provedor e remetente adequado, validar origem do link e executar teste autorizado de entrega. Não recuperar a Secret da Vercel por contorno nem criar/rotacionar chave sem autorização correspondente. Pix, WhatsApp e armazenamento/Drive reais continuam no escopo pendente já documentado. Backup lógico do banco está no notebook e teve restauração local ensaiada; rotina automática externa e recuperação completa da VPS não foram implementadas por esta publicação. Nenhum serviço antigo foi apagado.

### Atualizar mantendo o mesmo link

1. Para mudanças solicitadas na aplicação, executar os testes adequados, conferir build e execução, e então criar o commit e enviá-lo conforme o fluxo autorizado em AGENTS.
2. Na aplicação deste projeto no Coolify, usar **Reimplantar** para buscar a branch `codex/evolucao-tatame` e acompanhar o resultado. Não fazer merge em main por causa do nome antigo do recurso.
3. Depois de o deploy terminar e passar nas verificações, atualizar a página em `https://app.gestaotatame.com.br/`. O endereço permanece igual. Não há integração de auto-deploy por Git configurada nesta entrega; um commit sozinho não significa publicação.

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
