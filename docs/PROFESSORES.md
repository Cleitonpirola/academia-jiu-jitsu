# Professores

O administrador usa **Professores → Cadastrar professor**, informa nome e e-mail e copia o convite de primeiro acesso. O link pode ser enviado individualmente pelo WhatsApp. O professor escolhe a própria senha; o convite vence em 24 horas e só funciona uma vez. Não há envio automático de e-mail no cadastro. Para contas já ativadas, a recuperação é pelo login.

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

O administrador pode desativar ou reativar o professor. A desativação invalida convites e impede uso das sessões; contas, autoria e históricos são preservados. Reativar exige novo login. Nenhum administrador existente é convertido automaticamente. Não existe criação pública de professor nem seleção de perfil no formulário.

## Banco e validação

A migração SQLite 29 reconstrói `Usuario` preservando as colunas e vínculos antigos. A migração PostgreSQL `20261221090000_professores` acrescenta `desativadoEm` anulável e inclui `professor` nas restrições existentes de perfil e vínculo. Não cria tabela nem altera nomes, senhas, sessões ou graduações existentes. Aplicar com backup conferido antes de publicar a imagem cujo cliente Prisma inclui o novo campo.

Validação local: 408 testes da aplicação, cinco da VPS e build aprovados. Inclui permissões por API, criação/ativação/desativação, preservação de bolsas, autoria da graduação/chamada e migrações em SQLite e PostgreSQL WASM descartáveis. No navegador, em base fictícia, foram conferidos o menu restrito do professor, o cadastro de aluno sem financeiro e o cadastro administrativo de professor com geração de convite. A primeira prévia tinha origem local incorreta e recusou o formulário; a origem do auxiliar foi corrigida e o fluxo passou sem relaxar as proteções da aplicação.
