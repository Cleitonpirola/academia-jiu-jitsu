# Piloto de lembretes de mensalidade pelo WhatsApp

Parabéns têm programação, autorizações e ativação independentes: [guia](WHATSAPP_ANIVERSARIOS.md). Nome e vencimento podem ser personalizados com {nome} e {data}, além do {link} obrigatório para o portal. Valor, chave Pix e link de cobrança da InfinitePay continuam para uma etapa posterior. A baixa continua manual, sem integração bancária nesta entrega.

O piloto consulta vencimentos do dia e mensalidades atrasadas nos horários definidos em **Configurações → Mensalidades e check-in** (Brasília), com verificação a cada minuto. O padrão é 09:00; sem horários, não envia. Os textos de vencimento e atraso são editáveis, e cada versão exige modelo aprovado como Utilidade na Meta. [Configuração completa](COBRANCA_MENSALIDADES.md). Mensalidades pagas e alunos inativos ou bolsistas são ignorados. Cada número precisa estar autorizado para o cadastro correspondente e coincidir com o telefone atual. Para menores ou alunos cujo acesso principal é o responsável, o telefone deve pertencer a um responsável vinculado.

O Tatame oferece o provedor oficial WhatsApp Cloud API da Meta para enviar o lembrete com o endereço do portal. O agendamento roda no servidor do Tatame e o bloqueio financeiro segue o vencimento registrado e o dia de atraso configurado. A conexão com a API depende da conta comercial, do número e de um modelo aprovado pela Meta.

## Configurar a API oficial da Meta

1. Abra o [painel de aplicativos da Meta](https://developers.facebook.com/apps/) com sua conta e crie um aplicativo Tatame com o caso de uso de conexão com clientes pelo WhatsApp. Vincule o portfólio comercial e a conta do WhatsApp Business (WABA).
2. Use o número de teste disponibilizado pela plataforma ou registre o número exclusivo do Tatame seguindo a verificação da Meta. Se o número já estiver em uso no WhatsApp, confira as opções de migração ou coexistência antes de prosseguir.
3. Para o agendamento atual, salve os textos em Configurações e use **Enviar para análise** e **Consultar aprovação**. O token precisa de `whatsapp_business_management` para gerir/consultar modelos, além de `whatsapp_business_messaging` para enviar. A implementação anterior usava o modelo fixo `lembrete_mensalidade_tatame`, idioma Português (Brasil), categoria Utilidade, com uma variável posicional no corpo. Texto sugerido para aprovação:

   > Olá! Uma mensalidade da academia vence hoje. Consulte o Financeiro no Tatame: {{1}}. Se já realizou o pagamento, desconsidere este lembrete.

   Exemplo do parâmetro `{{1}}`: `https://app.gestaotatame.com.br/`.

4. Aguarde a aprovação do modelo e confira também a categoria atribuída pela Meta. Solicitar Utilidade não comprova que essa categoria foi mantida: se o painel/API indicar Marketing, mantenha o piloto pausado e revise o modelo/categoria antes de liberar os envios. Obtenha o ID do número de telefone comercial (Phone Number ID) e um token de acesso de usuário de sistema com a permissão `whatsapp_business_messaging`. Configure o token apenas no ambiente de execução do Coolify, indisponível durante o build.
5. Use as variáveis abaixo. O mapa de destinatários deve conter somente cadastros fictícios e números de teste previamente autorizados durante o piloto.

```dotenv
WHATSAPP_LEMBRETES=false
WHATSAPP_PROVEDOR=meta
META_WHATSAPP_VERSAO=v27.0
META_WHATSAPP_CONTA_ID=
META_WHATSAPP_TELEFONE_ID=
META_WHATSAPP_TOKEN=
META_WHATSAPP_MODELO=lembrete_mensalidade_tatame
WHATSAPP_DESTINATARIOS=
```

6. Com as migrações de lembretes e configuração de cobrança aplicadas, revise a versão selecionada da Graph API, a autorização do destinatário, a aprovação dos modelos e a conta de cobrança. Habilite `WHATSAPP_LEMBRETES=true` para o piloto, reimplante e confira uma única mensagem recebida no celular com uma mensalidade fictícia, em um dos horários configurados. A resposta de aceite do Graph API não confirma a entrega ao aparelho. Configure o webhook abaixo para conferir os retornos nos logs privados.

## Webhook oficial: confirmação e falhas

O callback é `https://app.gestaotatame.com.br/api/whatsapp/webhook`. Antes de verificar o callback na Meta, configure **somente no ambiente de execução privado** do Tatame:

```dotenv
META_WHATSAPP_WEBHOOK_TOKEN=
META_APP_SECRET=
META_WHATSAPP_TELEFONE_ID=
```

- `META_WHATSAPP_WEBHOOK_TOKEN`: gere um valor aleatório de 32 a 128 caracteres (letras, números, `_` ou `-`). É o mesmo valor do campo **Verificar token** na Meta.
- `META_APP_SECRET`: a **Chave secreta do aplicativo**, em Configurações do app → Básico na Meta (32 caracteres hexadecimais). É diferente do token de acesso usado para enviar mensagens. Não cole no chat, não versione e não compartilhe com alunos.
- `META_WHATSAPP_TELEFONE_ID`: o Phone Number ID do número comercial que deve ser acompanhado. Não é o número com DDD. O webhook só registra retornos desse ID.

Reimplante o Tatame. A falta ou invalidade de qualquer um desses valores mantém o endpoint desativado com HTTP 503. O webhook funciona independentemente de `WHATSAPP_LEMBRETES`, permitindo receber retornos mesmo com o agendamento pausado.

Na Etapa 2 da Meta, preencha a URL e o token, clique em **Verificar e salvar** e assine o campo **messages**. O GET devolve somente o desafio após validar o token. O POST confere `X-Hub-Signature-256` sobre o corpo original, usando a chave secreta do app, antes de interpretar qualquer evento. O campo de certificado de cliente é outra opção (mTLS) e não substitui essa assinatura.

Nos logs privados do Coolify, `WhatsApp retorno Meta` registra `sent`, `delivered`, `read` ou `failed`, data do evento e códigos de erro. `WhatsApp aceite Meta` associa a mensalidade ao mesmo identificador SHA-256 da mensagem. Telefones, texto da mensagem, identificador original e segredos não são impressos. Eventos fora de ordem são registrados com sua data original, sem substituir outro evento. Mensagens recebidas são ignoradas; não há chatbot nem resposta automática.

Limites desta etapa: os recibos ficam nos **logs do contêiner**, sujeitos à retenção/rotação da infraestrutura; ainda não há histórico persistente de entrega no banco nem painel de recibos. O registro `LembreteMensalidade` continua descrevendo o resultado da tentativa de envio, não a entrega. A deduplicação de logs é limitada a 10 mil eventos por processo por até sete dias; após reinício pode haver repetição, sem efeito financeiro ou reenvio de lembrete. O webhook não registra pagamentos nem libera check-in.

A validação local usa eventos assinados fictícios. A validação externa depende das credenciais privadas e do evento enviado pela Meta. O erro `130497` indica restrição da conta para enviar ao país do destinatário; criar o webhook não remove essa restrição. Aceite do envio, verificação do callback e entrega ao celular são verificações distintas. Confira também os requisitos de publicação do app no painel da Meta.

[Contrato oficial do webhook](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/create-webhook-endpoint) · [Códigos de erro](https://developers.facebook.com/documentation/business-messaging/whatsapp/support/error-codes)

[Primeiros passos da Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started) · [Preços da Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)

## Configuração legada do WAHA

Instalações anteriores podem selecionar `WHATSAPP_PROVEDOR=waha` para manter o mesmo transporte. A configuração oficial não faz fallback automático para WAHA. O procedimento abaixo registra o piloto anterior.

## Preparar na VPS

1. Publicar o Tatame com `WHATSAPP_LEMBRETES=false`. Aplicar a migração PostgreSQL `20261212090000_lembretes_mensalidade` pelo procedimento de backup e migração do [guia da VPS](PUBLICACAO_VPS.md). A versão 28 local é aplicada na abertura do SQLite.
2. Na VPS, identificar a rede de aplicação do contêiner `tatame` criada pelo Coolify. Usar essa rede como `TATAME_REDE_APLICACAO`. Em um env privado do serviço WAHA, com acesso restrito, definir `WAHA_API_KEY` aleatória com pelo menos 24 caracteres e `WAHA_DASHBOARD_PASSWORD` exclusiva.
3. Subir o serviço isolado com `docker compose --env-file /caminho/privado/waha.env -p tatame-whatsapp -f deploy/compose.whatsapp.yaml up -d`. O painel fica ligado a `127.0.0.1:3301` da VPS e o Tatame o alcança na rede Docker em `http://tatame-waha:3000`.
4. Pelo túnel SSH `ssh -N -L 3301:127.0.0.1:3301 usuario@servidor`, abrir `http://127.0.0.1:3301/dashboard` no computador e parear a sessão `default` com o QR no WhatsApp do número de teste. Aguardar a sessão ficar operacional. O volume do serviço guarda os dados de pareamento.
5. No Coolify, adicionar `WAHA_URL=http://tatame-waha:3000` e `WAHA_API_KEY` com o mesmo valor da configuração privada do WAHA, apenas no ambiente de execução. Preencher `WHATSAPP_DESTINATARIOS` com um JSON que associa o identificador de um cadastro fictício ao telefone de teste autorizado, usando apenas dígitos com DDI 55. Conferir que esse número pertence ao cadastro fictício ou ao responsável do cadastro. Depois definir `WHATSAPP_LEMBRETES=true` e reimplantar.
6. Criar uma mensalidade fictícia com vencimento no dia de teste, na janela de 9h a 12h. Conferir uma única mensagem no celular, o acesso ao Financeiro e o estado gravado. Para pausar, definir `WHATSAPP_LEMBRETES=false` e reimplantar. Desvincular o dispositivo no WhatsApp encerra a sessão do WAHA.

## Conferir os envios

O histórico privado `LembreteMensalidade` usa o ID da mensalidade como chave e guarda o provedor utilizado. `aceito` indica resposta de aceite do provedor com identificador da mensagem. `falhou` cobre uma rejeição explícita ou falha na validação do número. `indeterminado` cobre a perda de resposta ou respostas que deixam dúvida sobre o envio. Uma reserva interrompida permanece `reservado`. Um novo disparo para um resultado ambíguo requer conferência no WhatsApp. Falhas ficam registradas no banco e nos logs da API por motivo técnico, sem telefone, chave ou conteúdo.

O cadastro de autorização neste piloto é a variável `WHATSAPP_DESTINATARIOS` do servidor. Para revogar, retirar a entrada e reimplantar. Se a integração for trocada, a seleção das mensalidades e o histórico continuam no Tatame. O próximo provedor entra pelo mesmo contrato de envio.
