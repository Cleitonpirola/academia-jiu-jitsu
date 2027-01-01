# Lembretes e bloqueio por mensalidade

Em **Configurações → Mensalidades e check-in**, o administrador pode salvar:

- De 0 a 24 horários diários distintos, em Brasília. Zero horários pausa os lembretes; dois horários, como 09:00 e 18:00, geram até duas tentativas por aluno no dia.
- O dia de atraso que inicia o bloqueio, entre 1 e 365. Vencimento dia 10 e prazo 3 bloqueiam a partir do dia 13. O padrão 1 mantém a regra anterior; não altera cobranças nem pagamentos.
- A antecedência do pré-vencimento entre 0 e 365 dias: zero desativa. O aviso ocorre exatamente no dia escolhido e usa os mesmos horários diários. Ex.: 3 avisa três dias antes.
- As mensagens de pré-vencimento, vencimento, pendência após o vencimento e bloqueio dentro do aplicativo.

O aviso vermelho não pode ser dispensado. A janela pode ser fechada por Entendi, X, Escape ou clique externo, mas reaparece ao entrar/recarregar o app, voltar à janela/aba e trocar de seção, incluindo Ranking, Financeiro e check-in. Consultas periódicas em segundo plano não reabrem a janela. Fechar o aviso não libera check-in. Pagamento registrado ou ajuste do prazo são considerados na próxima consulta; a regra também é conferida na transação de check-in/reserva adicional. Bolsistas continuam isentos do bloqueio por mensalidade. Débitos de aula adicional mantêm suas regras próprias.

## Mensagens editáveis na API oficial

Cada texto do WhatsApp precisa conter **{link}** uma única vez. **{nome}** e **{data}** são opcionais, uma vez cada: recebem o primeiro nome do aluno e o vencimento da mensalidade selecionada em DD/MM/AAAA. O endereço do Tatame substitui {link}; pagamento externo e valor não são incorporados. O modelo numera os parâmetros na ordem dos marcadores no texto, preservando os modelos antigos somente com link. Exemplos enviados à Meta são fictícios. Salvar o aviso interno tem efeito imediato. Salvar textos do WhatsApp cria um rascunho local, sem envio externo.

Após salvar, **Enviar para análise** consulta os modelos correspondentes e submete somente os que ainda não existem. O nome é determinístico pelo texto. **Consultar aprovação** mostra o estado retornado. Editar o texto produz outro nome/modelo; os modelos anteriores são preservados, mas não são usados como alternativa para o novo texto.

O servidor só usa o novo texto se o modelo em pt_BR tiver o corpo exato, somente o componente BODY, status APPROVED e categoria UTILITY. PENDING, rejeitado, pausado ou reclassificado para MARKETING não liberam o envio. A conta comercial e as permissões devem ser configuradas no servidor; análise/aprovação, cobrança da Meta e entrega real não são comprovadas pelos testes locais. [Contrato oficial de modelos](https://developers.facebook.com/docs/graph-api/reference/whats-app-business-account/message_templates).

## Agendamento e privacidade

O servidor consulta os horários a cada minuto e considera somente o horário atual ou até quatro minutos de atraso. Não acumula disparos perdidos após indisponibilidade. Mensalidades do dia, atrasadas e do dia exato de pré-vencimento configurado entram na seleção; o aluno recebe uma tentativa por horário/dia, mesmo com várias mensalidades abertas. Pagas, inativos, bolsistas e contatos sem autorização válida do piloto são ignorados. O contato e a pendência são conferidos novamente antes de chamar o transporte.

A reserva durável `DisparoMensalidade` impede duplicatas do mesmo aluno/data/horário entre processos e reinícios. Uma resposta ambígua não é repetida naquele horário. O próximo horário é uma nova ocorrência prevista na configuração. O histórico legado `LembreteMensalidade` é preservado e evita repetição no dia da transição. Aceite do provedor não equivale a entrega; os retornos continuam nos logs privados do webhook.

Salvar horários/textos não liga `WHATSAPP_LEMBRETES`, não autoriza novos números e não registra pagamento. O piloto permanece sujeito à ativação explícita e à configuração descrita em [WhatsApp](WHATSAPP_MENSALIDADES.md).

## Banco e permissões

Migrações SQLite 31 e PostgreSQL `20261224090000_configuracao_cobranca`: tabelas aditivas `ConfiguracaoCobranca` e `DisparoMensalidade`, sem alteração dos registros anteriores. Configuração com autor/data; reserva com FK da mensalidade e índice. RLS habilitada e acesso direto das funções públicas revogado no PostgreSQL. GET/PUT da configuração e GET/POST de modelos ficam restritos ao administrador. Alunos/responsáveis recebem somente a mensagem e as próprias pendências quando bloqueados.


SQLite 33 e PostgreSQL `20261230100000_pre_vencimento` acrescentam somente `diasPreVencimento` (padrão zero) e `mensagemPreVencimento`, preservando as demais regras e proteções. Os três textos exigem aprovação própria; parabéns privados são independentes e permanecem pausados por decisão do proprietário.
