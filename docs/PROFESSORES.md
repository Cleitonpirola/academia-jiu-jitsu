# Professores

O administrador abre **Alunos → Ver ficha → Acesso de professor → Liberar acesso de professor**. Também pode usar **Equipe técnica → Liberar acesso** e selecionar um aluno da equipe em um único campo com busca integrada: digite parte do nome e toque no resultado ou use as setas e Enter. A busca ignora diferenças de acento e maiúsculas; só digitar o nome não libera acesso, é preciso selecionar uma opção. O aluno precisa estar ativo e já ter ativado seu acesso próprio. Não há novo cadastro, convite ou envio de e-mail. Faixas **roxa e marrom** mostram **instrutor**; faixa **preta** mostra **professor**. Nas demais faixas a opção não aparece e a API recusa a liberação. A concessão é sempre manual. Instrutores começam somente com chamada e presenças. O administrador libera os acessos extras por pessoa em **Equipe técnica → Permissões**.

A conta continua com a mesma senha, foto, matrícula e histórico. O instrutor entra diretamente na área do aluno: **Fazer chamada** na aula abre a confirmação de presenças no mesmo portal, e **Presenças** fica no menu habitual. Não existe troca para uma Área do instrutor. Alunos, Graduandos e Gerenciar treinos aparecem nesse mesmo menu somente quando liberados. Professores continuam com a área de gestão e podem alternar para sua própria área de aluno. Receber a preta atualiza o título de quem já foi liberado, sem criar outra conta. Acessos antigos fora dessas faixas não são removidos automaticamente; podem ser retirados em Equipe técnica. O perfil exibido se atualiza ao retornar à aba ou em até 30 segundos com a página visível; recarregar também atualiza. As permissões da API mudam já na próxima requisição.

| Função | Instrutor por padrão | Professor | Administrador |
| --- | --- | --- | --- |
| Chamada e presenças | Sim | Sim | Sim |
| Agenda, turmas e treinos | Liberação de treinos | Sim | Sim |
| Graduandos, alteração de graus/faixas | Liberação de graduações | Sim | Sim |
| Cadastro, edição e exclusão de alunos | Liberação de alunos | Sim | Sim |
| Convites do aluno e acesso familiar | Liberação de alunos | Sim | Sim |
| Financeiro, bolsas e planos | Não | Não | Sim |
| Editar regras e catálogo de graduação | Não | Não | Sim |
| Técnicas e comunicados da equipe | Não | Não | Sim |
| Configurações, análises e cadastro de professores | Não | Não | Sim |

As três liberações são independentes e começam desmarcadas, inclusive para instrutores já cadastrados. A revogação vale na próxima requisição; a interface atualiza ao retornar à aba ou em até 30 segundos. Gerenciar alunos não libera alteração da graduação existente. A consulta da chamada retorna somente identificação, nome, situação e data de matrícula. A área pessoal de aluno continua disponível.

O professor recebe os dados cadastrais dos alunos sem campos de bolsa/saldo/limite financeiro. O cadastro pelo professor não cria uma mensalidade. As restrições de exclusão por histórico financeiro, graduação, família, chamadas ou outros vínculos continuam valendo. As autorizações são conferidas pela API e pelo menu; rotas novas permanecem administrativas por padrão.

O administrador pode **Retirar acesso de professor**. A conta volta a aluno e mantém sua senha e acesso à própria área; a API imediatamente recusa as operações de professor. Professores antigos sem vínculo com aluno mantêm a desativação/reativação original, com revogação de sessões. Nenhum administrador existente é convertido automaticamente. Não existe criação pública de professor nem seleção de perfil no formulário.

## Banco e validação

Permissões opcionais usam SQLite 35 e PostgreSQL `20270101090000_permissoes_instrutor`, acrescentando `Usuario.permissoesInstrutor` anulável. Nulo ou inválido desliga os extras. Geração Prisma, build/typecheck e 452 testes completos passaram nesta entrega; navegador confirmou chamada, liberação e revogação em conta fictícia. A migração real preservou os 43 conjuntos de dados anteriores e iniciou com zero liberações extras; RLS foi preservada e a consulta anônima não retornou contas.


Na entrega anterior, o ajuste de rótulos e elegibilidade por faixa passou em 411 testes e build/typecheck. Inclui chamadas diretas recusadas fora de roxa/marrom/preta e conferência da interface com dados fictícios. Sem migração adicional.

A entrega anterior usa SQLite 30 e PostgreSQL `20261221120000_professor_aluno` para permitir professor com alunoId, mantendo FK e unicidade. Não cria contas nem altera senhas na migração. Validação daquela entrega: 409 testes da aplicação e build/typecheck aprovados; teste integrado de conceder/retirar na mesma sessão, impedimento de autopromoção, acesso somente ao próprio portal e restrições administrativas. PostgreSQL WASM e SQLite verificam preservação e vínculo. Navegador em base descartável confirmou seleção de aluno, botão na ficha e alternância professor → aluno. Nenhuma pessoa real recebeu permissões durante esses testes.

### Registro da entrega anterior (superado pelo fluxo acima)

A migração SQLite 29 reconstrói `Usuario` preservando as colunas e vínculos antigos. A migração PostgreSQL `20261221090000_professores` acrescenta `desativadoEm` anulável e inclui `professor` nas restrições existentes de perfil e vínculo. Não cria tabela nem altera nomes, senhas, sessões ou graduações existentes. Aplicar com backup conferido antes de publicar a imagem cujo cliente Prisma inclui o novo campo.

Validação local: 408 testes da aplicação, cinco da VPS e build aprovados. Inclui permissões por API, criação/ativação/desativação, preservação de bolsas, autoria da graduação/chamada e migrações em SQLite e PostgreSQL WASM descartáveis. No navegador, em base fictícia, foram conferidos o menu restrito do professor, o cadastro de aluno sem financeiro e o cadastro administrativo de professor com geração de convite. A primeira prévia tinha origem local incorreta e recusou o formulário; a origem do auxiliar foi corrigida e o fluxo passou sem relaxar as proteções da aplicação.
