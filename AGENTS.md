# Instruções de trabalho do projeto Tatame

## Fluxo de mudanças e publicação definido em 11/12/2026

O usuário autorizou publicar as mudanças solicitadas na aplicação assim que os testes passarem e o Tatame rodar sem erro, para poder testar no endereço online. Para essas mudanças, a aprovação inclui commit, push na branch de trabalho e reimplantação no Coolify depois da validação. Pedidos de prévia ou pausa seguem o limite indicado pelo usuário. Mudanças exclusivamente de documentação seguem para aprovação explícita antes de commit e push.

1. Consultar o estado do Git e as instruções existentes antes de trabalhar. Preservar alterações prévias do usuário ou de outras tarefas.
2. Implementar o que foi solicitado e atualizar a documentação afetada, mantendo código e documentação local coerentes.
3. Executar as verificações adequadas à mudança. Informar o que foi realmente testado, o resultado e limitações relevantes; não apresentar resultados históricos como uma execução nova.
4. Conferir build e execução da aplicação. Se houver falha, investigar e corrigir dentro do escopo antes da publicação.
5. Revisar o diff, selecionar somente as alterações solicitadas e validadas, criar um commit descritivo e enviar esse commit ao GitHub.
6. Publicar no recurso existente do Tatame no Coolify e conferir o commit implantado, a saúde do aplicativo e o endereço online. Em caso de falha, distinguir o estado do GitHub do estado da implantação.
7. Informar o que mudou, as verificações e suas limitações, o link para o teste, o hash do commit, a branch e o link do GitHub.

Se a alteração sair do escopo solicitado, alinhar a diferença antes de incluí-la no commit. Operações irreversíveis seguem para confirmação específica.

## Commits e sincronização

- Usar título claro em português, com prefixo adequado, por exemplo `feat:`, `fix:`, `refactor:` ou `docs:`.
- Descrever no corpo do commit todas as mudanças relevantes do conjunto aprovado, o motivo e a validação executada. Mencionar limitações quando afetarem a avaliação do resultado.
- Manter commits coesos. Não incluir arquivos pendentes de outra tarefa apenas porque estão modificados ou não rastreados.
- Conferir a branch e o remoto antes do envio. Usar a branch de trabalho correspondente à alteração aprovada e informar qual branch foi atualizada. A publicação autorizada se refere ao recurso existente do Tatame no Coolify. Merge em outra branch ou criação de release precisa de autorização própria.
- Usar push normal. Não usar force push, apagar histórico ou substituir versões publicadas para contornar divergências. Resolver com preservação do trabalho existente e comunicar qualquer bloqueio real.
- Nunca versionar `.env` reais, credenciais, banco local, `node_modules`, `.venv` ou arquivos gerados excluídos pelo `.gitignore`.
- Preservar a tag `v1.0.0`. Não mover, substituir ou apagar essa referência. Mudanças futuras não devem reescrever a versão inicial.
- Não criar tags ou alterar o número de versão a cada commit automaticamente. Versionamento de uma nova entrega deve corresponder ao escopo efetivamente combinado.

Modelo de corpo de commit, adaptável ao tamanho da mudança:

```text
Alterações:
- Descrever as mudanças relevantes aprovadas.

Motivo:
- Explicar o problema resolvido ou o objetivo atendido.

Validação:
- Informar verificações executadas e resultados reais.
- Registrar limitações relevantes, se houver.
```

## Documentação do processo

- Atualizar o README quando execução, configuração ou funcionalidades mudarem.
- Atualizar `docs/ARQUITETURA.md` quando responsabilidades, contratos ou modelo de dados mudarem.
- Registrar prompts relevantes, revisão, correções e decisões nos documentos de processo e IA existentes, sem inventar etapas anteriores ou autoria manual.
- Diferenciar uma funcionalidade planejada, implementada e validada. Em especial, não afirmar validação externa de Supabase ou IA apenas pela existência de código/configuração.
- Seguir o fluxo detalhado em `docs/PROCESSO.md`.
