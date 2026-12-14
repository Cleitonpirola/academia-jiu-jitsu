# Faixas padrão e graus da academia

## Graduandos — publicado em 11/12/2026

Na gestão, abra **Graduandos**. **Para graduar** mostra quem atende aos critérios do próximo grau ou faixa e quem pediu revisão. **Todos os ativos** também inclui alunos cuja graduação precisa ser informada ou ajustada. A busca filtra pelo nome, com ou sem acentos.

Cada cartão mostra foto ou iniciais, faixa, grau e aulas na faixa quando há data de início registrada. **Graduar** abre as promoções disponíveis e **Alterar faixa ou grau** usa o registro existente. Toda promoção precisa de confirmação e a operação grava o histórico. **Regras de graduação** continua sendo a área de configuração do catálogo e dos critérios.

Na gestão, **Alunos → Editar aluno → Alterar faixa ou grau** abre o registro da graduação. Use **Registrar graduação** para gravar a faixa, o grau, a data de início e o histórico. Ao trocar de faixa, informe a data real da nova faixa e os créditos anteriores que se aplicam a ela. Os cartões do catálogo mantêm as ações alinhadas e o nome completo disponível pelo rótulo. As combinações padrão preservam as listras branca e preta mesmo com grafias legadas reconhecidas.

## Aparência configurável — alteração local de 11/12/2026

Em **Regras de graduação → Nova faixa** ou no lápis **Editar faixa**, qualquer professor administrador pode definir **Cor principal**, **Desenho da faixa** (Lisa ou Listra central) e **Cor do detalhe** (quando há listra). A prévia reflete cores e desenho antes de salvar. Branco e preto são opções do seletor de cor; detalhes também aceitam outras cores. Essas configurações são da faixa e ficam disponíveis aos demais administradores da mesma instalação.

**Simplificação posterior, 11/12/2026:** a pedido do proprietário, Blocos alternados foi retirado das opções de cadastro/edição. Desenhos anteriores desse tipo continuam sendo lidos; ao editar, aparecem como Manter desenho anterior, sem permitir escolher esse padrão para novas faixas. É possível substituí-los explicitamente por Lisa ou Listra central.

Nome, categoria, limite de graus e situação continuam independentes da aparência. Renomear uma faixa não troca seu desenho; escolher Lisa remove visualmente a listra mesmo que o nome contenha “Branca” ou “Preta”. Os cartões e as fichas usam o mesmo gerador visual da prévia. Isso configura a aparência das faixas do catálogo; a atribuição de faixa a um aluno continua em sua ficha de graduação.

Faixas anteriores mantêm `referenciaVisual` e sua aparência até uma escolha explícita no editor. As novas colunas opcionais `padraoVisual` e `corDetalhe` não alteram alunos, graus, regras ou histórico. Migrações SQLite 26 e PostgreSQL `20261211010000_aparencia_faixas` preparadas e verificadas em bancos descartáveis; não aplicadas no banco online nem no SQLite do proprietário nesta entrega.

Verificação nova: 376 testes aprovados, build/typecheck e Prisma generate/validate aprovados. PostgreSQL WASM/PGlite com Prisma verificou gravação transacional e preservação/RLS. Chrome com API real local/SQLite em memória e autenticação ativa confirmou criar faixa com listra, salvar/reabrir e editar nome/desenho para blocos. Sem nova prova em dispositivo móvel ou Supabase externo. Sem commit/push/deploy, aguardando validação do proprietário. As seções anteriores abaixo são históricas.

## Catálogo personalizável — implementação local em 06/12/2026

Esta seção substitui o fluxo fixo descrito nos registros históricos abaixo. A mudança foi implementada e testada localmente, sem migração no Supabase, implantação, commit ou push.

1. Em **Regras de graduação → Nova categoria**, escolha nome, idades mínima/máxima opcionais e situação. Novas categorias entram no final automaticamente; o campo Ordem de exibição foi retirado. É possível editar e excluir categorias vazias. Categorias diferentes podem atender as mesmas idades; o professor escolhe a faixa do aluno.
2. Use **Nova faixa** ou **Faixa**, dentro da categoria, para adicionar uma faixa. Informe um nome completo único (ex.: Mirim Faixa Branca), categoria, cor, situação e limite de graus. A faixa nova entra no final da categoria automaticamente; edição mantém sua posição, e mudar de categoria coloca a faixa no final do grupo de destino. Nome e cor são editáveis; nomes iguais após normalização são recusados. O limite é independente do nome: renomear uma preta não a transforma em faixa de quatro graus.
3. Em **Configurar aulas**, salve a regra geral e/ou escolha **Adicionar intervalo de idade**. Exemplo configurável: 6–9 anos com 20 aulas por grau; 10–15 anos com 30. Os intervalos da mesma faixa não podem se sobrepor e devem caber na categoria. A idade é calculada em anos completos pela data de nascimento, no dia da consulta/confirmacão. A regra específica tem prioridade; a geral atende as lacunas dentro das idades permitidas. Sem meta de aulas ou fora da categoria, não há promoção por critérios.
4. Edite/exclua regras na mesma janela. Excluir um intervalo pode fazer a regra geral voltar a valer para aquelas idades. Promoções/ajustes anteriores conservam seus snapshots e contagens. O professor continua confirmando os graus na ficha; nenhuma regra promove ou rebaixa alunos automaticamente.
5. Editar uma faixa atualiza seu nome nos cadastros vinculados, mantendo IDs, grau, estado e histórico. Faixas com alunos, estados, eventos ou usadas como destino não podem ser excluídas: use **Inativo**. Uma faixa sem uso pode ser excluída junto de seus graus e regras próprias, após confirmação. Categoria com faixas vinculadas não pode ser excluída; pode ser inativada. Cadastros anteriores ficam em uma seção recolhida, para permitir manutenção sem duplicar visualmente a grade principal.

Categorias existentes recebem intervalos livres inicialmente; não foram impostas idades da federação. A migração preserva faixas, regras, alunos e snapshots; limites maiores já registrados são conservados. As faixas coloridas padrão começam com 4 graus, a preta com 6, e o professor pode configurar outros limites de 0 a 99. Um limite menor que os graus/metas cadastrados é recusado. As definições de graus não são apagadas por renomeação.

Validação desta entrega: suíte com 357 testes, build web, schema Prisma e navegador com API real de teste/SQLite em memória em 1440/390px. PostgreSQL tem migração preparada e schema validado, sem execução externa. O typecheck da API ainda apresenta somente os dois erros anteriores dos métodos de vídeos pausados. A prévia sem senha usa dados fictícios e não grava alterações.

### Histórico anterior ao catálogo personalizável

As afirmações abaixo sobre catálogo fixo, cores não editáveis e ausência de intervalos de idade descrevem entregas anteriores, superadas pela seção de 06/12/2026.

No registro manual da ficha, as opções padrão aparecem mesmo sem metas configuradas. O limite é de quatro graus até a marrom e seis na preta. [Registro manual e referência da IBJJF](EVOLUCAO_GRADUACAO.md#registro-manual-de-graus--05112026).

**Simplificação final:** a tela mostra somente Infantil, Juvenil e Adulto. O bloco Cadastros anteriores foi removido; não houve exclusão dos registros preservados. As referências antigas a essa seção recolhida estão superadas. Validação atual conjunta: 256 testes TypeScript, build/typecheck e UI fictícia aprovados.

## Fluxo vigente — categorias independentes (27/10/2026)

Esta seção substitui a sequência antiga sem categoria descrita mais abaixo. Em **Regras de graduação → Configurar aulas**, cada opção possui sua própria meta editável:

| Categoria | Opções |
|---|---|
| Infantil | Branca; Cinza / Branca; Cinza; Cinza / Preta; Amarela / Branca; Amarela; Amarela / Preta; Laranja / Branca; Laranja; Laranja / Preta; Verde / Branca; Verde; Verde / Preta |
| Juvenil | Branca; Azul |
| Adulto | Branca; Azul; Roxa; Marrom; Preta |

São **20 opções**, com nomes como Infantil Faixa Branca e Adulto Faixa Branca. Coral/vermelha e preta, vermelha e branca e vermelha inteira não fazem parte das opções atuais, conforme pedido. Não foram criados limites numéricos de idade nem classificação automática pela data de nascimento.

Configurar apenas aulas e Salvar continua sendo o fluxo. Branca infantil pode usar 20 aulas e branca adulta 30, sem compartilhar a mesma RegraGraduacao. Esses números foram usados somente na cópia fictícia para provar independência; não foram impostos ao banco principal.

**Preservação:** migração 14 acrescenta as categorias com IDs novos; não renomeia/apaga/reclassifica alunos, faixas, graus, regras ou histórico anteriores. No banco há também as vinte definições anteriores preservadas. A seção **Cadastros anteriores foi retirada da tela** a pedido do usuário. Os registros continuam no banco, sem alteração de graduações ou metas antigas. No seletor da ficha, uma faixa antiga atual permanece marcada como cadastro anterior até o professor escolher explicitamente a categoria correta. Novo cadastro mantém Branca neutra inicial, sem presumir Infantil/Adulto. Cores/listras continuam fixas.

252 testes TypeScript e build/typecheck passaram. Local e QA persistida migrados para v14, com backup e preservação das outras 25 tabelas e de todas as 20 faixas anteriores, FKs válidas. UI conferiu categorias até preta, metas infantil 20/adulta 30 independentes e seletor da ficha. PostgreSQL preparado, sem execução no Supabase (aguarda autorização).

![Categorias juvenil e adulta até preta](screenshots/faixas-categorias-juvenil-adulto.png)

Estado local de 27/10/2026, aguardando validação humana antes de commit/push. O Supabase continua aguardando autorização; nenhum acesso ou migração externa nesta entrega.

## Como usar agora

1. Abra **Regras de graduação**. Todas as faixas padrão kids e adultas já aparecem na ordem definida, com cores fixas um pouco mais escuras e listras brancas/pretas quando aplicáveis.
2. Clique em **Configurar aulas** na faixa desejada. Edite somente **Aulas confirmadas por grau** e clique em **Salvar**. Não há seleção de total de graus, destino ou lista para cadastrar/editar/excluir graus nessa tela.
3. Salvar a quantidade cria os graus faltantes de 0 a 4 nas faixas branca, kids e coloridas até a marrom, conforme a decisão de produto do usuário. **Sem graus** é o número 0; **Não informado** é uma graduação ainda não conferida. Faixa preta, corais e registros personalizados anteriores não são convertidos automaticamente para quatro graus; seus dados prévios são preservados.
4. Abra **Alunos → Ver ficha → Evolução da graduação** para registrar o ponto de partida, registrar correções e usar **Adicionar próximo grau**, um de cada vez até o 4º nas faixas coloridas, com confirmação e histórico. O botão só libera quando a meta é atingida; correções seguem em Ajustar graduação. O formulário comum de aluno cuida dos dados cadastrais e não altera graduação.
5. O aluno acompanha **Meu perfil → Minha trajetória**, vê metas e pode sinalizar o professor quando elegível. Só contam presenças confirmadas; o mestre confirma a promoção.

Não existem mais controles de cadastrar/excluir/renomear faixa, escolher cor, ordem ou ativação. Meses por grau e permanência mínima também foram removidos; valores temporais antigos não criam exigências ocultas. A data de início na ficha permanece apenas para delimitar quais presenças entram na contagem. Todas as faixas padrão ficam disponíveis, mesmo se a academia ainda não tiver aulas kids. As categorias são descritivas: não foi implementado bloqueio por idade a partir da imagem enviada. A ordem visual não escolhe automaticamente o destino de uma promoção. Editar aulas preserva um destino já configurado; novos destinos não são escolhidos nessa tela. Não há alteração automática da faixa do aluno ao atingir quatro graus.

## Sequência fixa

Branca → Cinza e Branca → Cinza → Cinza e Preta → Amarela e Branca → Amarela → Amarela e Preta → Laranja e Branca → Laranja → Laranja e Preta → Verde e Branca → Verde → Verde e Preta → Azul → Roxa → Marrom → Preta → Vermelha e Preta → Vermelha e Branca → Vermelha.

Uma faixa personalizada cadastrada anteriormente permanece identificada como registro anterior preservado, ao final do catálogo. Não foi apagada, renomeada ou mesclada com outra. Seus vínculos, graus, regras e histórico continuam existentes.

## Modelo e preservação

- `FaixaGraduacao`: mantém os campos técnicos de identidade, nome, chave, cor, ordem e situação por compatibilidade. Os controles públicos desses metadados foram encerrados.
- `GrauFaixa`: pertence a uma faixa, com número único dentro dela, de 0 a 99. O intervalo é uma validação do aplicativo, não uma norma de federação.
- `Aluno.faixaId/grauId`: preservam a associação; o texto faixa permanece compatível com relatórios e analytics. Trigger e chaves estrangeiras impedem associação incompatível.
- Migração **10** criou catálogo e vínculos; **12** acrescentou regras, estado e eventos de graduação; **13** completa o catálogo padrão e atualiza apenas seus metadados visuais/ativação, preservando IDs, nomes, chaves e datas originais. Migrações anteriores não foram reescritas.
- `packages/shared/src/faixas.ts` centraliza paleta, sequência e padrões de listras usados pela interface. As migrações contêm uma fotografia explícita desses valores, conferida por teste.
- Regras de evolução são independentes da apresentação. Alterar a meta não muda a cor nem promove alunos automaticamente.

## Contratos públicos

| Método/rota | Permissão | Uso |
| --- | --- | --- |
| GET /api/graduacoes | Pessoa autenticada | Catálogo em ordem fixa e graus para consulta. |
| POST /api/graduacoes/faixas | Administração | Encerrado: responde 409 e explica o catálogo fixo. |
| PUT/DELETE /api/graduacoes/faixas/:id | Administração | Encerrado: responde 409, sem alterar dados. |
| POST /api/graduacoes/faixas/:id/graus | Administração | Criar grau. |
| PUT/DELETE /api/graduacoes/graus/:id | Administração | Ajustar grau ou excluir apenas sem vínculos. |
| PUT /api/graduacoes/faixas/:id/regra | Administração | Salvar critérios editáveis. |
| GET/POST /api/alunos/:id/graduacao | Administração | Consultar trajetória e registrar ações auditadas. |

Operações internas antigas do repositório permanecem por compatibilidade e testes de dados legados; não constituem uma opção pública para mudar o catálogo.

## Verificação desta entrega

- **248 testes TypeScript passaram**, incluindo preservação da migração 13, catálogo completo, bloqueio dos antigos comandos de faixa, regras kids editáveis e listras.
- Build/typecheck passaram. Navegador com dados fictícios confirmou o formulário com apenas aulas/Salvar e concessão do primeiro grau no perfil, com histórico e bloqueio da próxima meta. Prova focada de 16 testes confirmou também a recusa de um quinto grau. As capturas antigas de configurações maiores são históricas.
- SQLite local na versão **13**, com backup, dados das outras **25 tabelas preservados**, identidade das nove faixas anteriores mantida e chaves estrangeiras válidas. Nenhum aluno real foi graduado para demonstrar.
- Scripts PostgreSQL preparados, **sem execução externa**. Python não foi alterado nem retestado neste incremento. Testes anteriores de Prisma pertencem à evolução da graduação, conforme registro de processo.

![Faixas kids com cores e sequência fixas](screenshots/faixas-padrao-kids.png)

Guia da trajetória, regras e defesa oral: [EVOLUCAO_GRADUACAO.md](EVOLUCAO_GRADUACAO.md).

## Para explicar na avaliação

**Por que cores e ordem são fixas, mas as metas são editáveis?** Porque o usuário pediu uma apresentação padronizada e regras de ensino livres para cada academia. Essas responsabilidades ficam separadas.

**Por que guardar faixaId e grauId?** Porque um grau pertence a uma faixa específica. O nome exibido pode ser parecido, mas o identificador preserva o vínculo correto.

**Por que uma nova migração?** Porque instalações que já têm alunos não podem perder seus vínculos. A atualização modifica o catálogo com backup e preservação; não recria o banco.

**Check-in dá grau?** Não. O professor confirma a presença; o sistema calcula as metas, e o mestre confirma a graduação.

## Tela atual da configuração

![Somente aulas por grau e Salvar](screenshots/graduacao-configurar-aulas.png)

![Adicionar próximo grau fica na ficha do aluno](screenshots/graduacao-proximo-grau-perfil.png)

## Apresentação atual da ficha

Ajustar graduação não pede justificativa. Registros internos de autoria, data e graduação anterior/nova são automáticos. A lista **Graus recebidos** exibe só grau/faixa e data de concessão; ponto de partida e ajustes não aparecem como graus recebidos. Nenhum evento antigo foi apagado. O fluxo foi validado em navegador fictício, com 249 testes de backend/funcionalidades e build/typecheck aprovados; a lista em si foi conferida visualmente.
## Homenagem por troca de faixa

Depois da graduação inicial, uma troca de faixa registrada gera uma homenagem no portal do aluno e do responsável. Ao continuar ou fechar, a pessoa dispensa aquele evento no navegador atual. Mudanças apenas de grau atualizam as marcas brancas na tarja e mantêm a homenagem anterior dispensada.

A homenagem mostra o título centralizado acima do troféu e a mensagem “Uma nova faixa, um novo capítulo” abaixo dele. A placa identifica a faixa nas artes da coleção. Quando a homenagem usa o ícone genérico, o nome da faixa aparece abaixo do ícone.

As artes usam a coleção aprovada de 20 faixas. O portal usa a arte da branca à preta, incluindo as infantis com listra. As três faixas acima da preta ficam em reserva. Faixas personalizadas sem arte equivalente usam um ícone de troféu.
