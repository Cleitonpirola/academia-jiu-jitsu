# Piloto de lembretes de mensalidade pelo WhatsApp

O piloto consulta as mensalidades que vencem no dia entre 9h e 12h no horário de São Paulo. A consulta roda a cada cinco minutos. Mensalidades pagas e alunos inativos ou bolsistas são ignorados. Cada número precisa estar autorizado para o cadastro correspondente e coincidir com o telefone atual. Para menores ou alunos cujo acesso principal é o responsável, o telefone deve pertencer a um responsável vinculado.

O Tatame usa WAHA para resolver o destinatário e enviar um lembrete com o endereço do portal. A mensagem orienta o aluno a consultar o Financeiro. O agendamento roda no servidor do Tatame e o bloqueio financeiro continua seguindo o vencimento registrado na mensalidade. O piloto usa a sessão de um número de teste. [Documentação do WAHA](https://waha.devlike.pro/docs/overview/introduction/)

## Preparar na VPS

1. Publicar o Tatame com `WHATSAPP_LEMBRETES=false`. Aplicar a migração PostgreSQL `20261212090000_lembretes_mensalidade` pelo procedimento de backup e migração do [guia da VPS](PUBLICACAO_VPS.md). A versão 28 local é aplicada na abertura do SQLite.
2. Na VPS, identificar a rede de aplicação do contêiner `tatame` criada pelo Coolify. Usar essa rede como `TATAME_REDE_APLICACAO`. Em um env privado do serviço WAHA, com acesso restrito, definir `WAHA_API_KEY` aleatória com pelo menos 24 caracteres e `WAHA_DASHBOARD_PASSWORD` exclusiva.
3. Subir o serviço isolado com `docker compose --env-file /caminho/privado/waha.env -p tatame-whatsapp -f deploy/compose.whatsapp.yaml up -d`. O painel fica ligado a `127.0.0.1:3301` da VPS e o Tatame o alcança na rede Docker em `http://tatame-waha:3000`.
4. Pelo túnel SSH `ssh -N -L 3301:127.0.0.1:3301 usuario@servidor`, abrir `http://127.0.0.1:3301/dashboard` no computador e parear a sessão `default` com o QR no WhatsApp do número de teste. Aguardar a sessão ficar operacional. O volume do serviço guarda os dados de pareamento.
5. No Coolify, adicionar `WAHA_URL=http://tatame-waha:3000` e `WAHA_API_KEY` com o mesmo valor da configuração privada do WAHA, apenas no ambiente de execução. Preencher `WHATSAPP_DESTINATARIOS` com um JSON que associa o identificador de um cadastro fictício ao telefone de teste autorizado, usando apenas dígitos com DDI 55. Conferir que esse número pertence ao cadastro fictício ou ao responsável do cadastro. Depois definir `WHATSAPP_LEMBRETES=true` e reimplantar.
6. Criar uma mensalidade fictícia com vencimento no dia de teste, na janela de 9h a 12h. Conferir uma única mensagem no celular, o acesso ao Financeiro e o estado gravado. Para pausar, definir `WHATSAPP_LEMBRETES=false` e reimplantar. Desvincular o dispositivo no WhatsApp encerra a sessão do WAHA.

## Conferir os envios

O histórico privado `LembreteMensalidade` usa o ID da mensalidade como chave. `aceito` indica resposta de aceite do WAHA. `falhou` cobre uma rejeição explícita ou falha na consulta do número. `indeterminado` cobre a perda de resposta ou respostas que deixam dúvida sobre o envio. Uma reserva interrompida permanece `reservado`. Um novo disparo para um resultado ambíguo requer conferência no WhatsApp. Falhas ficam registradas no banco e nos logs da API por motivo técnico, sem telefone, chave ou conteúdo.

O cadastro de autorização neste piloto é a variável `WHATSAPP_DESTINATARIOS` do servidor. Para revogar, retirar a entrada e reimplantar. Se a integração for trocada, a seleção das mensalidades e o histórico continuam no Tatame. O próximo provedor entra pelo mesmo contrato de envio.
