# Parabéns pelo WhatsApp

**Decisão desta academia (30/12/2026): manter o envio privado desativado.** Implementação preservada para academias que optarem por esse recurso no futuro. Parabéns no grupo continuam manuais; não há automação de grupo nesta mudança. A pausa é independente dos lembretes financeiros.

Implementado com a Cloud API oficial. Em **Configurações → Parabéns pelo WhatsApp**, prepare o horário de Brasília e os contatos que autorizaram receber a mensagem. O texto é o mesmo de **Mensagem de aniversário**, salvo acima; use `{nome}` exatamente uma vez para o WhatsApp. Em branco, usa o texto padrão. Salvar não envia mensagens.

## Preparação

1. Salve o texto e use **Enviar parabéns para análise** e **Consultar aprovação dos parabéns**. A análise envia apenas o modelo com exemplo fictício à Meta. Aniversários usam **Marketing**, não Utilidade. Só um modelo aprovado em `pt_BR`, Marketing e com corpo exato pode ser usado; cada texto gera outro nome.
2. Busque o aluno, escolha o telefone e confirme a autorização para receber parabéns. Adicione e salve. Para menores/acesso de responsável, só aparecem responsáveis vinculados. Remova e salve quando houver pedido para interromper mensagens. Telefone trocado, matrícula inativa ou vínculo removido deixam de ser elegíveis.
3. Defina o horário e marque **Agendar parabéns**. O servidor verifica a cada minuto, na janela de cinco minutos após o horário de Brasília, sem acumular envios perdidos. 29/02 só é elegível em 29/02. Bolsistas podem receber, independentemente da situação financeira.
4. Configure no runtime `META_WHATSAPP_VERSAO`, `META_WHATSAPP_CONTA_ID`, `META_WHATSAPP_TELEFONE_ID`, `META_WHATSAPP_TOKEN` e `WHATSAPP_ANIVERSARIOS=true`. Segredos somente no servidor. O Compose usa `false` por padrão. A preferência e a ativação do servidor são independentes; cobrança continua sob `WHATSAPP_LEMBRETES`.
5. Antes de ativar, conferir número, aprovação, autorização do contato de teste, forma de pagamento e requisitos da conta Meta. Explicar custos ao proprietário e começar com um único contato de teste autorizado. Implementação local não comprova entrega no celular.

## Registro e acesso

SQLite 32 e PostgreSQL `20261226090000_whatsapp_aniversarios` acrescentam `ConfiguracaoAniversario` e `DisparoAniversario`, com RLS e acesso público revogado no PostgreSQL. Configuração guarda preferências, autorizações, autor e data da última alteração; não é um histórico completo das versões de consentimento. O disparo conserva referência do aluno/data e hash do destino, sem telefone ou corpo da mensagem nesse histórico. Referências históricas não têm FK de exclusão, preservando a prevenção de duplicação após remoções.

A reserva atômica por aluno/data antecede o envio, inclusive entre processos e reinícios. Cadastro, vínculo, texto e autorização são revistos antes da chamada. Aceite não comprova entrega; webhook existente registra entrega/leitura/falha nos logs privados. O painel mostra 30 tentativas, não recibos persistentes de entrega. Falhas, reservas e respostas ambíguas não são reenviadas automaticamente; exigem conferência operacional. Não há botão de disparo manual.

Rotas `/api/configuracoes/whatsapp/aniversarios` e subrotas `candidatos`, `modelo`, `historico` são administrativas. Professores, alunos e responsáveis não consultam destinatários nem alteram a programação.

## Cobrança e validação externa

Meta cobra por mensagem entregue, conforme categoria, país e moeda. No cartão, cobra ao atingir o limite de pagamento e o saldo restante na data mensal; pode haver várias cobranças no mês. Conferir tarifa, limite e data na conta antes de ativar. Não há preço fixo codificado nem promessa de gratuidade. Na tabela BRL oficial efetiva em 01/10/2026, consultada em 26/12/2026, Brasil/Marketing custa R$ 0,3217 por mensagem: 150 parabéns anuais equivalem a R$ 48,26 antes de eventuais tributos. A moeda da conta deve ser confirmada antes de usar essa estimativa.

[Preços](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) · [Categorias](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization) · [Calendário de cobrança](https://www.facebook.com/business/help/535561817791563)

Testes usam Meta simulada, SQLite e PostgreSQL descartável. Na preparação de 26/12/2026, a conta Tatame não tinha forma de pagamento e os disparos reais permaneceram pausados. Aprovação e entrega externa são etapas separadas.
