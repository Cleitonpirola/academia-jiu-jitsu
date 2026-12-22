# Professores

O administrador abre **Alunos → Ver ficha → Acesso de professor → Liberar acesso de professor**. Também pode usar **Equipe técnica → Liberar acesso** e selecionar um aluno da equipe em um único campo com busca integrada: digite parte do nome e toque no resultado ou use as setas e Enter. A busca ignora diferenças de acento e maiúsculas; só digitar o nome não libera acesso, é preciso selecionar uma opção. O aluno precisa estar ativo e já ter ativado seu acesso próprio. Não há novo cadastro, convite ou envio de e-mail. Faixas **roxa e marrom** mostram **instrutor**; faixa **preta** mostra **professor**. Nas demais faixas a opção não aparece e a API recusa a liberação. A concessão é sempre manual. As permissões de instrutor e professor são as mesmas da tabela abaixo.

A conta continua com a mesma senha, foto, matrícula e histórico. No menu da conta do professor, **Área do aluno** abre seu próprio check-in e perfil; no menu do aluno, **Área do instrutor** ou **Área do professor** retorna aos treinos e cadastros, conforme a faixa atual. Receber a preta atualiza o título de quem já foi liberado, sem criar outra conta. Acessos antigos fora dessas faixas não são removidos automaticamente; podem ser retirados em Equipe técnica. O perfil exibido se atualiza ao retornar à aba ou em até 30 segundos com a página visível; recarregar também atualiza. As permissões da API mudam já na próxima requisição.

| Função | Professor | Administrador |
| --- | --- | --- |
| Agenda, turmas e treinos | Sim | Sim |
| Chamada e presenças | Sim | Sim |
| Graduandos, alteração de graus/faixas | Sim | Sim |
| Cadastro, edição e exclusão de alunos | Sim | Sim |
| Convites do aluno e acesso familiar | Sim | Sim |
| Financeiro, bolsas e planos | Não | Sim |
| Regras e catálogo de graduação | Não | Sim |
| Técnicas e comunicados | Não | Sim |
| Configurações, análises e cadastro de professores | Não | Sim |

O professor recebe os dados cadastrais dos alunos sem campos de bolsa/saldo/limite financeiro. O cadastro pelo professor não cria uma mensalidade. As restrições de exclusão por histórico financeiro, graduação, família, chamadas ou outros vínculos continuam valendo. As autorizações são conferidas pela API e pelo menu; rotas novas permanecem administrativas por padrão.

O administrador pode **Retirar acesso de professor**. A conta volta a aluno e mantém sua senha e acesso à própria área; a API imediatamente recusa as operações de professor. Professores antigos sem vínculo com aluno mantêm a desativação/reativação original, com revogação de sessões. Nenhum administrador existente é convertido automaticamente. Não existe criação pública de professor nem seleção de perfil no formulário.

## Banco e validação

O ajuste de rótulos e elegibilidade por faixa passou em 411 testes e build/typecheck. Inclui chamadas diretas recusadas fora de roxa/marrom/preta e conferência da interface com dados fictícios. Sem migração adicional.

O fluxo atual usa SQLite 30 e PostgreSQL `20261221120000_professor_aluno` para permitir professor com alunoId, mantendo FK e unicidade. Não cria contas nem altera senhas na migração. Validação atual: 409 testes da aplicação e build/typecheck aprovados; teste integrado de conceder/retirar na mesma sessão, impedimento de autopromoção, acesso somente ao próprio portal e restrições administrativas. PostgreSQL WASM e SQLite verificam preservação e vínculo. Navegador em base descartável confirmou seleção de aluno, botão na ficha e alternância professor → aluno. Nenhuma pessoa real recebeu permissões durante esses testes.

### Registro da entrega anterior (superado pelo fluxo acima)

A migração SQLite 29 reconstrói `Usuario` preservando as colunas e vínculos antigos. A migração PostgreSQL `20261221090000_professores` acrescenta `desativadoEm` anulável e inclui `professor` nas restrições existentes de perfil e vínculo. Não cria tabela nem altera nomes, senhas, sessões ou graduações existentes. Aplicar com backup conferido antes de publicar a imagem cujo cliente Prisma inclui o novo campo.

Validação local: 408 testes da aplicação, cinco da VPS e build aprovados. Inclui permissões por API, criação/ativação/desativação, preservação de bolsas, autoria da graduação/chamada e migrações em SQLite e PostgreSQL WASM descartáveis. No navegador, em base fictícia, foram conferidos o menu restrito do professor, o cadastro de aluno sem financeiro e o cadastro administrativo de professor com geração de convite. A primeira prévia tinha origem local incorreta e recusou o formulário; a origem do auxiliar foi corrigida e o fluxo passou sem relaxar as proteções da aplicação.
