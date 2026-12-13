# Guia de funcionalidades do Tatame

**Complemento local de 10/12/2026:** [Biblioteca independente do armazenamento](TECNICAS.md#biblioteca-independente-do-armazenamento--10122026) corrigiu a API PostgreSQL e conectou os comunicados automáticos, inclusive datas futuras na primeira consulta autenticada elegível. Serviço de arquivos continua a decidir/configurar/testar; Pix permanece planejado separadamente. Sem migração/publicação online; a tabela de pendências de 30/11 abaixo é histórica. PDF não regenerado nesta etapa.

**Complemento local de 05/12/2026:** [Controle de matrículas por mês e ano](MATRICULAS.md), incluindo trancamentos/retornos e datas desconhecidas dos inativos antigos. A edição em PDF continua sendo a de 30/11/2026; este complemento ainda não foi publicado no endereço diário.

Consulta para o proprietário e os professores da academia. Atualizado em **30/11/2026**. As mudanças de navegação e grade automática de 30/11 estão locais, em validação, e ainda não foram publicadas no endereço diário.

O Tatame reúne cadastro de alunos, agenda, check-ins, chamada, mensalidades, graduação e comunicados. Cada pessoa entra com o perfil correspondente às suas permissões. A biblioteca de técnicas tem controles próprios de acesso e ainda depende da configuração real do Google Drive para os vídeos privados.

**Endereço de uso diário:** [Abrir o Tatame](https://tatame-test-diario.vercel.app/).

## 1. Como o sistema fica online

| Serviço | Papel no Tatame | Quem precisa da conta do serviço |
| --- | --- | --- |
| Vercel | Hospeda o aplicativo e executa sua API, que atende às ações das telas. | O proprietário e quem administra a hospedagem. |
| Supabase | Guarda o banco PostgreSQL no Brasil: cadastros, presenças, cobranças e outros registros. | O proprietário e quem administra o banco. |
| Resend | Envia o e-mail de recuperação de senha solicitado no Tatame. | O proprietário e quem configura o envio. |
| GitHub | Guarda o código e seu histórico de versões. | Quem desenvolve e mantém o projeto. |

**O aluno e o professor entram no Tatame. Eles não precisam criar contas na Vercel, no Supabase ou no Resend.**

Exemplo: o aluno faz check-in; a API confere sua sessão e as regras da aula; o registro é salvo no banco do Supabase; o professor consulta a lista no Tatame. O Resend só participa de operações que enviam e-mail, como a recuperação de senha.

### Por que às vezes aparece a Vercel

A Vercel é a hospedagem, por isso aparece no endereço terminado em `vercel.app`. Uma tela exigindo conta da Vercel é outra situação: é a proteção da publicação. As prévias de desenvolvimento podem ter essa proteção. Na conferência de 29/11/2026, o endereço diário acima abriu o Tatame sem login da Vercel.

O notebook pode ficar desligado: a versão publicada continua na nuvem. Para os dados e operações do sistema, é necessário acesso à internet. Um domínio próprio poderá mudar o endereço visível, mantendo a hospedagem na Vercel.

<!-- pagebreak -->

## 2. Perfis e cadastro de alunos

### Professor e administrador

O acesso administrativo permite gerenciar alunos, turmas, aulas, chamada, mensalidades, faixas, comunicados e biblioteca. Por ter esses poderes, deve ser entregue somente a quem pode administrar a academia. Para uma demonstração, use cadastros fictícios e combine previamente quais dados poderão ser alterados.

### Aluno

O aluno consulta sua agenda, faz ou cancela check-ins permitidos, acompanha aulas e graduação, consulta sua situação financeira e confirma comunicados. A biblioteca depende de liberação específica. Em **Meu perfil**, pode editar os dados básicos permitidos; a troca de e-mail pede a senha atual. Dados administrativos continuam sob controle da gestão.

### Menores de idade e responsável

A ficha possui a opção **Possui celular** para definir o controle do acesso de menores:

- **Marcada:** o menor pode usar acesso próprio para cuidar dos check-ins. Os controles de responsável ficam ocultos nesse fluxo.
- **Desmarcada:** o responsável vinculado cuida do acesso às aulas e dos check-ins do menor.
- **Aluno adulto:** os controles específicos de menor não são exibidos. Um responsável anterior pode permanecer como contato, conforme o vínculo registrado.

O responsável acessa os dependentes vinculados à sua conta. Essa escolha de interface e acesso não substitui eventuais documentos ou consentimentos da academia.

### Primeiro acesso e recuperação

A gestão pode preparar o convite de primeiro acesso para a pessoa definir sua senha. Para uma conta já ativa, a própria pessoa usa **Recupere seu acesso** na tela de login. O botão administrativo de redefinir a senha de contas ativas foi retirado.

As senhas exigem pelo menos **8 caracteres**, rejeitam combinações comuns e aceitam espaços apenas entre palavras. O visualizador permite conferir o texto digitado. A recuperação envia um link de uso único, válido por **15 minutos**; após o vencimento ou uso, é necessário pedir outro.

**Não anote senhas neste guia.** Contas pessoais, senha do banco, chaves de API e códigos de recuperação devem ficar no gerenciador de senhas do proprietário.

<!-- pagebreak -->

## 3. Agenda, horários extras e presença

### Grade fixa e encontros por data

Na versão local de 30/11, a área **Treinos** reúne agenda e configuração. Em **Gerenciar grade**, a gestão define dias, horários e professores. Salvar uma turma ativa já disponibiliza os encontros dos próximos 60 dias, e a consulta da agenda renova o período. Não há botão separado de publicação. **Adicionar horário extra** cria um encontro específico sem alterar a grade recorrente.

Exemplo: um aluno só pode treinar na quarta quinta-feira do mês. A gestão pode adicionar um encontro naquela data, com horário e professor próprios, preservando os treinos fixos das outras semanas.

**Cidade é opcional** nos horários fixos e extras. Pode escrever São João, Aguaí ou outra cidade, ou deixar vazio. Quando preenchida, aparece como identificação do treino. A cidade é copiada para a aula publicada, preservando o local dos encontros anteriores quando a grade for alterada.

A exclusão de encontros possui verificações para proteger registros vinculados, como check-ins e presenças. Se houver impedimento, consulte os vínculos antes de tentar alterar a aula.

### Check-in do aluno

- **Aula futura publicada:** permite check-in antecipado, respeitando as regras do aluno e da aula.
- **Aula de hoje:** apresenta o check-in padrão.
- **Aula passada ou cancelada:** não fica disponível para novo check-in pelo aluno.
- **Desistência:** o aluno ou responsável autorizado pode cancelar o check-in pendente de hoje ou futuro. Depois de uma marcação na chamada, o cancelamento pelo aluno fica bloqueado.

Alterações da grade acompanham encontros automáticos futuros livres. Aulas antigas, ajustes individuais e encontros com check-in, chamada, liberação ou débito são preservados; mudanças nesses encontros devem ser tratadas na agenda.

O check-in ajuda o professor a prever quem pretende ir. **Ele não registra presença automaticamente.** Limites do plano, saldo de aulas e bloqueios financeiros podem interferir na disponibilidade.

### Chamada do professor

Na chamada, o professor verifica quem compareceu e confirma as presenças. Pode usar **Selecionar todos** nos check-ins pendentes, desmarcar quem faltou e registrar o conjunto de uma vez. Deve conferir a seleção antes de confirmar.

**Sequência de uso na versão local:** salvar a grade ou adicionar um horário extra, receber check-ins, realizar o treino e conferir a chamada. As presenças confirmadas alimentam os históricos e a contagem de graduação.

<!-- pagebreak -->

## 4. Financeiro, planos e graduação

### Mensalidades e bolsistas

A gestão acompanha mensalidades, valores pagos, valores em aberto e indicadores financeiros. O recebimento é registrado manualmente: o sistema não confirma sozinho um Pix ou depósito bancário.

Na ficha, **Aluno bolsista** identifica quem não paga mensalidade. As mensalidades em aberto ficam pausadas durante a bolsa, e a gestão acompanha esses alunos na visão de não pagantes e no indicador de bolsistas ativos. Pagamentos históricos são preservados. Marcar a bolsa não deve ser interpretado como apagar o histórico financeiro.

### Limites de aulas e extras

O aluno pode ter plano ilimitado ou limites de uso, incluindo cota semanal e saldo mensal quando configurados. Esses limites são controles de aulas e não equivalem, por si só, a uma cobrança.

A gestão também pode conceder liberações e registrar contratação de aula extra, com débito quando aplicável. A baixa desse débito é manual. O bloqueio financeiro pode impedir novos check-ins, mantendo disponíveis as áreas de consulta previstas pelo sistema.

### Faixas, graus e histórico

A ficha registra faixa, grau, data de início e aulas anteriores reconhecidas pelo professor. As presenças confirmadas no Tatame complementam essa contagem. O registro de aulas anteriores deve evitar contar novamente aulas que já estão no sistema.

- Nas faixas básicas até a marrom, o registro manual oferece **1º a 4º grau**.
- Na faixa preta, o registro manual atual oferece **1º a 6º grau**. As faixas posteriores têm tratamento próprio.
- **Sem graus** representa o ponto inicial; **Não informado** indica informação ainda não conferida.
- As metas de aulas ajudam a acompanhar a evolução. **A promoção continua sendo uma decisão do professor.**

O histórico por faixa conserva os parâmetros anteriores de ajustes e promoções, ajudando a consultar a trajetória mesmo após uma alteração acidental. Esse histórico complementa a proteção dos dados; não substitui uma rotina de backup nem um procedimento de restauração.

<!-- pagebreak -->

## 5. Comunicados e confirmação de ciência

### Envio e destaque para o aluno

A gestão envia comunicados individuais ou para a equipe. Os envios dependem de uma conta destinatária preparada: aluno com acesso próprio ou responsável vinculado. Um cadastro sem acesso preparado pode aparecer como pendência antes do envio.

Na área do aluno, o contador de comunicados pendentes e o destaque no topo ajudam a chamar atenção. A pendência só sai depois que a conta destinatária marca **Estou ciente** e a confirmação é salva.

**Abrir a página ou visualizar a mensagem não equivale a confirmar ciência.** Se a confirmação falhar, a pendência deve permanecer para nova tentativa.

### Histórico na ficha administrativa

O professor pode consultar o histórico de comunicados no perfil do aluno. O bloco começa recolhido, com um resumo, e permite expandir as mensagens para ver conteúdo, envio, conta destinatária e confirmação, quando existente. Isso evita uma sequência de recados abertos ocupando toda a ficha.

O registro permite dizer: **a conta destinatária confirmou ciência neste horário**. Ele não prova quem estava segurando o aparelho nem que a pessoa compreendeu o conteúdo. Da mesma forma, sem confirmação não é possível concluir que a pessoa nunca abriu o recado.

### Exclusão e canais de entrega

A gestão pode excluir comunicados que perderam a utilidade. Como a exclusão afeta a consulta posterior, mantenha as mensagens cujo histórico ainda precisa acompanhar.

Os comunicados atuais aparecem **dentro do Tatame**. O contador não é uma notificação da barra do celular. Enviar automaticamente pelo WhatsApp, por e-mail ou por push exige integrações adicionais.

### Exemplo para revisar

1. O professor envia um comunicado para o aluno fictício.
2. O aluno vê o aviso e o número de pendências.
3. O aluno abre o texto e marca **Estou ciente**.
4. O professor abre a ficha e consulta a confirmação registrada.

Esse roteiro usa os dois perfis e ajuda a explicar a diferença entre envio e ciência confirmada.

<!-- pagebreak -->

## 6. Técnicas, vídeos e outros recursos

### Biblioteca de técnicas

A gestão cadastra título, descrição, tipo de conteúdo e data de disponibilização. Pode manter um conteúdo como rascunho ou publicá-lo. Conteúdos com data futura respeitam essa programação no catálogo.

A biblioteca possui acesso opcional, separado do acesso normal às aulas. Na configuração atual, a gestão orienta o pagamento por fora do sistema, confere o recebimento e libera o acesso com a validade correspondente. Não há confirmação automática de cobrança.

### Player privado do Google Drive

O código de reprodução autenticada pelo Google Drive já foi preparado. Para o uso real, ainda falta configurar a conta exclusiva, a pasta e as credenciais adequadas, além de testar a reprodução com vídeos reais e os bloqueios de acesso.

O objetivo é reproduzir no Tatame para contas liberadas, sem expor um link público do arquivo. Esse controle limita acesso e compartilhamento direto; não impede gravação da tela por alguém autorizado a assistir.

### Aviso de vídeo novo e Pix

**Aviso automático em Comunicados:** a implementação foi iniciada localmente e ficou pausada. Está incompleta e não foi publicada. O professor ainda não deve contar com o envio automático ao colocar um vídeo novo.

**Pix abaixo da técnica e liberação automática:** recurso planejado. Será necessário definir se o pagamento compra uma técnica, um pacote ou uma assinatura; integrar um provedor de cobrança; validar a confirmação no servidor; e tratar vencimentos, estornos e falhas.

### Ranking, aniversários e aplicativo instalável

O sistema também possui ranking de presenças, fotos de perfil e consulta de aniversariantes. A integração para enviar parabéns automaticamente pelo WhatsApp ainda não existe.

O Tatame tem manifesto e ícones para instalação pelo navegador, como aplicativo web instalável. A disponibilidade e o caminho de instalação variam por celular e navegador. A instalação não transforma o sistema em um aplicativo nativo de loja nem garante funcionamento sem internet.

<!-- pagebreak -->

## 7. Uso diário e atualizações

### Para apresentar ao mestre

1. Abra o [endereço diário](https://tatame-test-diario.vercel.app/) no celular dele e entre com o acesso administrativo de teste.
2. No outro celular, abra o mesmo endereço e entre com o aluno fictício.
3. Consulte uma aula futura, faça um check-in pelo aluno e confira a lista pelo professor.
4. Demonstre a chamada e os comunicados usando somente dados de teste combinados.
5. Confira os dados alterados e encerre as sessões ao terminar, principalmente em aparelhos compartilhados.

As senhas dos dois acessos ficam guardadas separadamente. Este guia pode ser compartilhado sem incluir credenciais administrativas.

### Quando uma mudança aparece para todos

| Etapa | O que significa |
| --- | --- |
| Editar e salvar no VS Code | A mudança está no computador de desenvolvimento. |
| Criar um commit | A mudança ganhou um registro no histórico local. |
| Enviar ao GitHub | O código foi sincronizado com o repositório remoto. |
| Publicar e atualizar o endereço diário | A versão fica disponível para quem usa esse endereço. |

Um commit ou push, isoladamente, não garante que o endereço diário já recebeu a nova versão. A publicação precisa terminar corretamente e estar associada ao endereço utilizado. No fluxo do projeto, o proprietário valida cada conjunto antes do commit e envio; publicar é uma etapa com escopo próprio.

Depois que a nova versão está publicada no endereço diário, as pessoas continuam usando o mesmo link. Normalmente basta atualizar a página ou reabrir o aplicativo. Se a tela parecer antiga, confirme primeiro qual versão e qual endereço foram abertos.

### E-mails que não chegam

Confira spam e destinatário. O remetente de teste `onboarding@resend.dev` está restrito ao e-mail da própria conta Resend. Para enviar recuperação aos alunos em geral, falta um domínio próprio verificado e a configuração do remetente. A entrega confirmada no e-mail do proprietário não demonstra envio liberado para todos os alunos.

<!-- pagebreak -->

## 8. Pendências e referências

### Próximas implementações e configurações

Esta é uma ordem prática de retomada, da menor mudança até integrações maiores. As implementações continuam pausadas até a retomada solicitada pelo proprietário.

| Ordem | Item | Situação em 30/11/2026 |
| --- | --- | --- |
| 1 | Comunicado automático de vídeo novo | Iniciado localmente, incompleto e pausado. Sem publicação. |
| 2 | Google Drive privado real | Código preparado; falta configurar e validar vídeos reais. |
| 3 | Remetente de e-mail para alunos | Falta domínio próprio verificado. Etapa adiada pelo proprietário. |
| 4 | Limite de tentativas compartilhado entre instâncias | Evolução pendente do controle atual por processo. |
| 5 | Notificações na barra do celular | Requer push, inscrição por aparelho e permissão do usuário. |
| 6 | Pix e liberação automática de vídeos | Planejado; modelo de cobrança e provedor a definir. |
| 7 | WhatsApp e parabéns automáticos | Integração pendente, com prevenção de duplicidade, até cinco tentativas em falhas transitórias e aviso à gestão. |

### Documentação detalhada no projeto

- [Acesso diário e demonstração](ACESSO_DEMONSTRACAO.md).
- [Área do aluno](ACESSO_ALUNO.md) e [responsáveis](RESPONSAVEIS.md).
- [Turmas](TURMAS.md), [aulas](AULAS.md) e [chamada](CHAMADA.md).
- [Planos](PLANOS.md), [saldo mensal](SALDO_MENSAL.md) e [débitos](DEBITOS.md).
- [Graduações](GRADUACOES.md) e [evolução por faixa](EVOLUCAO_GRADUACAO.md).
- [Comunicados](COMUNICADOS.md) e [técnicas](TECNICAS.md).
- [Organização dos acessos sigilosos](ORGANIZACAO_ACESSOS.md), sem valores de segredos.

### Fontes dos serviços

- [Vercel: proteção de publicações](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication).
- [Supabase: banco PostgreSQL](https://supabase.com/docs/guides/database/overview).
- [Resend: restrição do remetente de teste](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain).

**Ao revisar:** confira primeiro o endereço diário e a data deste guia. Recursos planejados ou ainda em configuração não devem ser apresentados como disponíveis. As descrições refletem o estado documentado do projeto nesta data; esta edição não representa uma nova rodada de testes funcionais do sistema.
