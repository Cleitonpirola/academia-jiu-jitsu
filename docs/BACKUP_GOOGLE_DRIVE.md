# Cópia extra do banco no Google Drive

Conta escolhida: **gestaotatame@gmail.com**. Destino exclusivo `Backups-Tatame`, privado. Estado: conexão própria, instalação na VPS, cópia real e restauração isolada confirmadas em 30/12/2026. **Agendamento externo ativo**, com OAuth em produção, autorização renovada e teste real de renovação do token aprovado em 30/12/2026.

## Conferência externa — 30/12/2026

Google Cloud: projeto `tatame-backups`, número 175360558913, API Drive ativada, app `Tatame Backups`, cliente para computador `Tatame Backup VPS` e somente escopo `drive.file`. O proprietário autorizou aceitar a política de dados e criar a credencial própria. Conta escolhida incluída como único usuário de teste. Drive conferido nessa conta: 19 KB usados de 15 GB. A tentativa anterior com cliente compartilhado havia retornado `rate_limit_exceeded`; ela não foi reaproveitada.

Cliente rclone 1.76.1 oficial baixado, checksum conferido e executado; credencial/configuração guardadas em diretório local privado ignorado pelo Git. JSON de download não foi confirmado pelo navegador, então a credencial exibida na tela foi salva diretamente em arquivo privado, sem incluí-la na documentação. Token com renovação recebido. Envio e recuperação de arquivo fictício de 68 bytes pelo remoto crypt passaram, com SHA-256 idêntico. Evidência sem segredos em `.test-output/backup-drive-teste-real.json`. Nenhum cadastro real foi enviado e nenhum dump foi restaurado nessa prova de transporte.

Na primeira prova, o app estava em **Testando**. Nesse modo o token de renovação expira em sete dias, conforme [Google OAuth](https://developers.google.com/identity/protocols/oauth2#expiration). Publicação está indisponível até concluir branding; não ativar agendamento permanente com esse token. O proprietário aprovou a publicação do [aviso de privacidade da integração](PRIVACIDADE_BACKUP.md). As páginas estáticas /backup/index.html e /backup/privacidade.html estão preparadas para concluir o branding. Publicação online e mudança do estado OAuth precisam de conferência externa.

Após entrada do proprietário no Coolify HTTPS, o terminal da VPS confirmou backup local ativo e dump de 30/12 com 169.086 bytes. Ubuntu 24.04.5 recebeu rclone do repositório oficial Ubuntu (`1.60.1+dfsg-3ubuntu0.24.04.6`; o executável reporta `v1.60.1-DEV`). Nenhum serviço ou contêiner precisou reiniciar. Scripts/unidades do commit c7adade foram instalados e compilados; `systemd-analyze verify` não apontou erro. Configuração privada transferida pelo terminal HTTPS com histórico/eco desativados e arquivo root 0600. Uma cópia do script anterior de alerta foi preservada, sem acessar a configuração privada de e-mail.

Cópia real enviada pelo script da VPS e lida integralmente; download independente do objeto criptografado confirmou tamanho e SHA-256. Restauração com `pg_restore --exit-on-error --no-owner --no-acl` em PostgreSQL 17 descartável, sem rede, recuperou 43 tabelas e 5 alunos. O banco de produção não foi usado como destino. Os dois serviços `tatame-backup-drive@...` e `tatame-backup-drive-verificacao@...` executaram com `Result=success` e `ExecMainStatus=0`. Na primeira prova, ambos os timers externos permaneceram `disabled`; foram ativados somente após a etapa de produção abaixo. Não houve teste novo de entrega de e-mail nem falha provocada. Página pública e `/health` retornaram HTTP 200 após o ensaio. Banco e agenda local existentes preservados; nenhuma nova suíte/build foi apresentada como executada nesta operação.

O backup existente gera e valida o dump `public` às 03h30 de São Paulo e mantém cerca de 14 dias na VPS. A nova rotina copia às 04h15 usando `rclone crypt`, recupera o arquivo e compara SHA-256/tamanho antes de publicar um comprovante privado. Às 05h verifica novamente o objeto externo. Falhas acionam o alerta de backup existente. O notebook não participa da execução diária.

Não inclui `.env`, credenciais, vídeos, Storage ou outros esquemas. O arquivo `rclone.conf` contém acesso OAuth e chaves de recuperação: nunca versionar, enviar no chat ou registrar em logs. Guardar uma cópia privada fora da VPS e fora do próprio destino criptografado. Perder a chave impede recuperar os dados.

## Autorizar e configurar

Instalar `rclone` de fonte oficial/gerenciador da distribuição e conferir a versão. Não executar instalador remoto por pipe para shell. Como root:

```bash
install -d -m 0700 /etc/tatame-backup
umask 077
rclone --config /etc/tatame-backup/rclone.conf config
```

Criar dois remotos pelo assistente:

1. `tatame-drive`: tipo `drive`, escopo **`drive.file`**, OAuth na conta escolhida, Meu Drive. Esse escopo permite acesso aos arquivos/pastas criados pelo cliente; não concede acesso geral aos documentos existentes. Não reutilizar credencial da biblioteca de vídeos.
2. `tatame-drive-crypt`: tipo `crypt`, `remote = tatame-drive:Backups-Tatame`, `filename_encryption = standard`, `directory_name_encryption = true`. Gerar senha e salt fortes no assistente (`password` e `password2`) e guardar privadamente. Não trocar essas senhas depois de enviar arquivos sem um plano para preservar a recuperação dos anteriores.

No servidor sem navegador, usar a [autorização remota oficial](https://rclone.org/remote_setup/) com escopo `drive.file` também no cliente de autorização. Conferir a conta na tela Google e solicitar autorização persistente ao proprietário. Não deixar token no histórico de comandos ou em gravação de tela.

Antes do primeiro envio, o proprietário precisa guardar a configuração/chaves de recuperação em local independente da VPS, como arquivo protegido ou gerenciador de senhas. Não guardar junto dos próprios backups criptografados no Drive.

```bash
chmod 0600 /etc/tatame-backup/rclone.conf
chown root:root /etc/tatame-backup/rclone.conf
```

## Instalar na VPS

A partir do checkout validado da branch de trabalho. Esta instalação no host é separada do deploy Docker e preserva a rotina de dump existente:

```bash
projeto=tk3dagsefnvwllbn2t7dj0w2
install -m 0755 scripts/backup-drive-vps.py /usr/local/sbin/tatame-backup-drive
install -m 0755 scripts/backup-alerta-vps.py /usr/local/sbin/tatame-backup-alerta
install -m 0644 scripts/deploy/tatame-backup-drive@.service scripts/deploy/tatame-backup-drive@.timer scripts/deploy/tatame-backup-drive-verificacao@.service scripts/deploy/tatame-backup-drive-verificacao@.timer /etc/systemd/system/
systemctl daemon-reload
systemd-analyze verify /etc/systemd/system/tatame-backup-drive@.service /etc/systemd/system/tatame-backup-drive-verificacao@.service
systemctl start "tatame-backup@$projeto.service"
systemctl start "tatame-backup-drive@$projeto.service"
journalctl -u "tatame-backup-drive@$projeto.service" -n 15 --no-pager
```

Fazer o primeiro ensaio depois das 05h de São Paulo para que envio e verificação usem a mesma data. Antes das 04h15 o envio compensatório usa a data anterior; antes das 05h a verificação usa a data anterior. Trava compartilhada com o backup local impede ler durante substituição/retenção. Concorrência gera falha identificável sem apagar cópias.

Somente depois da primeira cópia e recuperação confirmadas:

```bash
systemctl start "tatame-backup-drive-verificacao@$projeto.service"
systemctl enable --now "tatame-backup-drive@$projeto.timer" "tatame-backup-drive-verificacao@$projeto.timer"
systemctl list-timers "tatame-backup-drive*@$projeto.timer"
```

Sem configuração, autorização ou espaço, o serviço falha e aciona `tatame-backup-alerta@`. O alerta compartilha a idempotência por projeto/dia já existente; uma segunda falha no mesmo dia pode não gerar outro e-mail. Detalhes ficam no journal. A entrega real do e-mail não foi retestada nesta preparação.

## Recuperação e retenção

Objetos usam projeto/data/SHA-256 no remoto criptografado. Repetir o mesmo conteúdo reutiliza o objeto; outro dump no mesmo dia cria objeto novo. Não usa `sync`, não apaga no Drive e não replica exclusões locais. Retenção externa inicial cumulativa; acompanhar espaço e combinar política antes de limpeza. A conta Google comum oferece até 15 GB compartilhados com Gmail/Fotos; espaço real ainda precisa ser conferido.

Comprovantes em `/var/lib/tatame-backup/drive` contêm metadados sem credenciais. A verificação sempre relê o remoto; comprovante sozinho não indica sucesso. Após perda da VPS, usar a configuração guardada pelo proprietário:

```bash
rclone --config /caminho/privado/rclone.conf lsf tatame-drive-crypt:tk3dagsefnvwllbn2t7dj0w2 --recursive
# Escolher objeto listado e usar copyto para diretório privado.
# Conferir o SHA-256 recuperado contra o nome do objeto.
```

Ensaiar `pg_restore` em PostgreSQL 17 descartável, sem conexão com produção, conforme [backup local](PUBLICACAO_VPS.md#backup-diário-do-postgresql-na-vps). Leitura/hash não substituem restauração completa. Mídias e configurações do aplicativo exigem recuperação separada.

Referências: [Drive/escopos](https://rclone.org/drive/#scopes), [crypt/recuperação](https://rclone.org/crypt/), [espaço Google](https://support.google.com/googleone/answer/9004014?hl=pt-BR).


## Produção e agendamento confirmados — 30/12/2026

Aviso e apresentação publicados no commit 710d07fc4e8f90ee3593a82bfc48a0b1d246d6e6, branch codex/evolucao-tatame, implantação Coolify wlw3kfapz6uxwcdvsmhpuyvj concluída com Success. Páginas /backup/index.html e /backup/privacidade.html conferidas sem login e HTTP 200. Build/typecheck, teste existente de frontend e smoke das duas páginas passaram. Contêineres Tatame e analytics saudáveis. /health retornou HTML de fallback da SPA, portanto esse endereço não constitui prova de saúde da API.

Branding salvo com domínio gestaotatame.com.br e URLs públicas; Google exibiu Em produção. Autorização renovada para gestaotatame@gmail.com com somente drive.file; configuração instalada root 0600 sem regenerar as chaves crypt. Serviços de cópia e verificação passaram antes da ativação dos timers. Cópia às 04h15 e verificação às 05h America/Sao_Paulo; ambos enabled/active e próximos disparos em 31/12. Para validar renovação, expiry do access token foi antecipado na configuração privada; nova leitura integral passou e a configuração recebeu expiry futuro, confirmando refresh OAuth. Nenhum teste novo de entrega de e-mail foi realizado. Estes registros operacionais são posteriores ao commit publicado.
