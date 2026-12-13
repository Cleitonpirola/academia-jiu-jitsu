# Organização dos acessos do Tatame

Inventário atualizado em 28/11/2026. Este arquivo contém somente nomes, destinos e estado da conferência. Senhas, chaves completas, conexões completas, códigos de recuperação e segredos do autenticador ficam no gerenciador pessoal do proprietário, sem cópias no chat ou Git. O histórico das etapas está em [PROCESSO.md](PROCESSO.md).

## Estado atual

- Banco brasileiro: senha substituída pelo proprietário, conexão codificada salva como Secret em Production/Preview e acessos de professor/aluno validados após a publicação.
- Resend: chave nova com Sending access validada por entrega ao endereço permitido da conta. Chave antiga Tatame/Full access excluída com aprovação específica.
- Vercel: Google conectado ao e-mail de contato, uma passkey, TOTP ativo e códigos de recuperação guardados segundo confirmação do proprietário. A localização privada da passkey e do autenticador também foi confirmada pelo proprietário.
- Conta Supabase: senha atual conhecida e mantida; proprietário confirmou que está guardada no gerenciador. Nenhuma troca dessa senha foi executada.
- Conta Resend: Authentication confirmou Google conectado ao e-mail de desenvolvimento informado pelo proprietário. GitHub não conectado como método de entrada e nenhum app OAuth autorizado. A tela oferece Enable MFA; nenhuma configuração de segundo fator foi alterada. Guardar a referência à conta Google usada, sem inventar uma senha separada do Resend.
- Conta GitHub: após entrada manual, Security confirmou Cleitonpirola com senha configurada, Google conectado e segundo fator Enabled, preferindo Authenticator app/Configured. Emails confirmou o e-mail de contato como Primary/Verified/Private/Connected to Google. Recovery codes consta Viewed e o proprietário confirmou separadamente que os códigos estão guardados. Nenhum código visualizado pelo Codex, senha/método alterado ou recuperação consumida.
- Tokens pessoais: lista Vercel completa mostrou somente sessões e apps, sem token pessoal manual identificado; Supabase mostrou No access tokens found. Nenhum token novo precisa ser criado para preencher o inventário.

O proprietário confirmou os itens de guarda e autorizou verificar Resend/GitHub e commitar o diagnóstico de e-mail com a documentação. Commit 81029cbc6cb52576033167eefe93f808db6bf005 enviado à branch codex/evolucao-tatame. A verificação de métodos/segundo fator GitHub foi concluída pela interface após login; o proprietário confirmou a guarda dos códigos e aprovou especificamente o commit/envio dos três documentos dessa conferência. A organização solicitada está concluída, com os limites de validação descritos abaixo.

## Nomes sugeridos no gerenciador

| Registro | O que guardar privadamente | Estado |
| --- | --- | --- |
| Tatame — Vercel — conta | Site, conta Google/e-mail e métodos usados para entrar | Métodos conferidos; preservar os atuais |
| Tatame — Vercel — chave de acesso | Referência à passkey e ao dispositivo/cofre que a guarda | Uma cadastrada; localização confirmada pelo proprietário |
| Tatame — Vercel — autenticador | Referência ao app/dispositivo de TOTP | Ativo; localização confirmada pelo proprietário |
| Tatame — Vercel — recuperação | Códigos de uso único | Guarda confirmada após etapa manual; valores não lidos nem testados pelo Codex |
| Tatame — Vercel — token pessoal | Token e permissões, somente se houver uso real | Nenhum token pessoal manual identificado; não criar sem necessidade |
| Tatame — Supabase — conta | E-mail da conta e sua senha própria | Senha conhecida, preservada e guarda confirmada pelo proprietário |
| Tatame — Supabase Brasil — Banco | Senha do banco brasileiro | Substituída pelo proprietário e validada pelos acessos do aplicativo |
| Tatame — Supabase Brasil — DATABASE_URL | Conexão completa com a senha codificada | Atualizada como Secret; publicação e acessos validados, valor não lido |
| Tatame — Supabase — token pessoal | Token e permissões, se houver uso real | Nenhum token pessoal criado |
| Tatame — Resend — conta | Referência à conta Google de desenvolvimento usada para entrar | Google conectado confirmado na interface |
| Tatame — Resend — chave de envio | Valor completo da chave guardado pelo proprietário | Tatame - envio - 2026-11-28, Sending access; entrega validada e antiga excluída |
| Tatame — GitHub — conta | Usuário, senha/método de entrada e referência à conta Google | Cleitonpirola, senha configurada, Google conectado ao e-mail de contato verificado; métodos conferidos sem alterar valores |
| Tatame — GitHub — autenticador | Referência ao app/dispositivo de segundo fator | Ativo e preferido na interface; segredo não lido |
| Tatame — GitHub — recuperação | Códigos de uso único | Guarda confirmada pelo proprietário; valores não lidos nem consumidos pelo Codex |
| Tatame — demonstração — professor | Login e senha do professor/admin do aplicativo | Separar das contas proprietárias dos serviços |
| Tatame — demonstração — aluno | Login e senha do aluno fictício | Separar da conta de professor |

Não confundir a senha da conta Supabase, a senha do banco e a senha de uma conta do Tatame. A redefinição de senha do Tatame não altera a senha da caixa de e-mail. A anotação antiga chamada Vercel Account não teve seu tipo identificado; não presumir que seja senha, token ou recuperação apenas pelo formato.

## Configurações que não são senhas

- Endereço diário: https://tatame-test-diario.vercel.app/.
- Projeto Vercel: tatame-test.
- Projeto Supabase brasileiro: tatame-test, referência yptdxyjqgvzmkoizavmj, São Paulo.
- APP_ORIGIN, PASSWORD_RESET_ORIGIN e RESEND_FROM são configurações; DATABASE_URL e RESEND_API_KEY são segredos do servidor.
- Google/Chrome e o gerenciador pessoal são os destinos escolhidos pelo proprietário para a guarda; este inventário não comprova a configuração de sincronização ou recuperação desses gerenciadores.

## Limites e pendências

1. Guarda dos códigos GitHub confirmada pelo proprietário; nenhum foi lido ou consumido para teste. A confirmação privada e o estado Viewed têm fontes distintas.
2. Não revogar sessões, apps, tokens ou métodos de entrada sem identificar uso e obter a autorização aplicável.
3. Códigos de recuperação Vercel foram guardados segundo relato do proprietário; nenhum foi consumido para teste.
4. O Resend com remetente resend.dev limita envio ao endereço da conta Resend. Domínio próprio verificado para enviar aos alunos ficou adiado e não bloqueia a organização do cofre.
5. Drive e demais integrações planejadas não exigem criar chaves por antecipação.
6. A fonte de diagnóstico publicada é a base fd05301 com alterações em recuperacao.ts e routes.ts, conferida por 180 hashes em dpl_GsfKnZ24GtT7V7kscMMki9f1uvhR. Diagnóstico e documentação versionados/enviados em 81029cb; nenhuma nova publicação foi executada na conferência das contas.

## Verificações

Na rodada de consolidação aprovada foram reexecutados 317 testes TypeScript e a verificação de tipos, com sucesso. As verificações anteriores de HTTP dos dois perfis e de entrega do Resend ocorreram nas etapas da rotação e não foram repetidas nessa rodada. Nenhum novo e-mail foi disparado ao conferir os métodos de conta.

A conferência GitHub posterior ao commit foi somente de leitura. Não foram repetidos os testes de aplicação nessa etapa documental e nenhum fluxo de recuperação foi testado consumindo códigos reais.

Artefatos privados de validação estão em .test-output/rotacao-20261128, .test-output/diagnostico-email-20261128 e nas pastas intermediárias da rotação. Esses arquivos e auxiliares locais continuam excluídos do Git.

## Referências

- [Vercel — configurações e segredos](https://vercel.com/docs/environment-variables/sensitive-environment-variables).
- [Supabase — conexão e senha do banco](https://supabase.com/docs/guides/database/connecting-to-postgres).
- [Resend — gerenciamento das chaves](https://resend.com/docs/dashboard/api-keys/introduction).
