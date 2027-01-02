import { planejarEventoMatricula, resumirMatriculas } from './modules/matriculas/service.js';
import type { EventoMatricula, ResumoMatriculas } from '@tatame/shared';
import type {FotoPerfil} from '@tatame/shared';
import { planejarAgenda, MOTIVO_GRADE, type AulaAutomatica } from './modules/aulas/agenda-automatica.js';
import type {ConfiguracaoTecnicas,VideoTecnica,AcessoTecnicas} from './modules/tecnicas/models.js';
import { planejarAvisoTecnica } from './modules/tecnicas/comunicados.js';
import {planejarEnvioEquipe,type EnvioEquipe} from './modules/comunicados/equipe.js';
import type {LoteComunicado,EntregaComunicado} from '@tatame/shared';
import { contextoEvolucao, planejarRegra, planejarEvolucao, type ContextoEvolucao, type EntradaEvolucao } from './modules/graduacoes/evolucao.js';
import type { PreferenciasAcademia, RegraGraduacao, EstadoGraduacao, EventoGraduacao } from '@tatame/shared';
import { graduacaoValida, validarCatalogo, ordenarCadastro, type AcaoGraduacao } from './modules/graduacoes/rules.js';
import type { CategoriaGraduacao, FaixaGraduacao,GrauFaixa,AulaProfessor } from '@tatame/shared';
import { planejarPerfilAluno } from './modules/auth/perfil.js';
import type { PerfilBasicoAluno } from '@tatame/shared';
import type { ResponsavelAluno, EventoAcessoAluno, ComunicadoAluno, UsuarioView } from '@tatame/shared';
import { planejarFamilia, assertAcessoPortal, emailProprio, usuarioHabilitado, type AcaoFamiliar } from './modules/auth/familia.js';
import { tokenHash } from './modules/auth/password.js';
import { INTERVALO_RECUPERACAO_MS, VALIDADE_RECUPERACAO_MS, type RecuperacaoSenha } from './modules/auth/recuperacao.js';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { PrismaClient, Prisma } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import type { Aluno, Mensalidade, MensalidadeInput, Presenca, Analise, Turma, HorarioTurma, AlunoTurma, Aula, AulaAlunoPrevisto, PresencaAula, CheckinAula, PlanoAluno, LiberacaoAula } from '@tatame/shared';
import { today, validarMensalidade } from './domain.js';
import type { Usuario, Sessao } from './modules/auth/models.js';
import { validateCheckin } from './modules/auth/checkin-rules.js';
import { assertFinanceiroRegular } from './modules/auth/financial-access.js';
import { migrateSqlite, type MigrationResult } from './database/sqlite/migrate.js';
import { assertSemChamada, validateAlunoChamada, validateAulaChamada } from './modules/chamada/rules.js';
import { HttpError } from './http-error.js';
import { assertCotaCheckin, assertPodeLiberar, type ContextoPlano } from './modules/planos/rules.js';
import { assertSaldoMensal, camposSaldo, limparSaldoNulo, saldoMensal } from './modules/planos/saldo-mensal.js';
import type { AceiteAulaAdicional, CondicoesAulaAdicional, ConfiguracaoAcademia, DebitoAula } from '@tatame/shared';
import { adicionalAtivo, assertDebitosEmDia, condicoesPadrao, novoDebito, validarDataBaixa } from './modules/planos/debitos.js';

export type LembreteMensalidade = {
  id: string;
  provedor: string;
  situacao: 'reservado' | 'aceito' | 'falhou' | 'indeterminado';
  motivo: string | null;
  atualizadoEm: string;
};
export type ConfiguracaoCobranca = { diasPreVencimento:number; mensagemPreVencimento:string; id: string; diasBloqueio: number; horarios: string; mensagemBloqueio:string; mensagemVencimento:string; mensagemPendencia:string; atualizadoEm: string; atualizadoPorId: string };
export type DisparoMensalidade = LembreteMensalidade & { mensalidadeId: string };
export type ConfiguracaoAniversario={id:string;dados:string;atualizadoEm:string;atualizadoPorId:string};
export type DisparoAniversario=Omit<LembreteMensalidade,'provedor'>&{referenciaAluno:string;data:string;modelo:string;destinoHash:string};
export type CienciaAniversariantes = {id:string;usuarioId:string;dia:string;criadoEm:string};
export type Tables = { CienciaAniversariantes:CienciaAniversariantes; ConfiguracaoAniversario:ConfiguracaoAniversario; DisparoAniversario:DisparoAniversario; ConfiguracaoCobranca: ConfiguracaoCobranca; DisparoMensalidade: DisparoMensalidade; LembreteMensalidade: LembreteMensalidade; CategoriaGraduacao:CategoriaGraduacao; EventoMatricula: EventoMatricula; ConfiguracaoTecnicas:ConfiguracaoTecnicas; VideoTecnica:VideoTecnica; AcessoTecnicas:AcessoTecnicas; FotoPerfil:FotoPerfil; LoteComunicado:LoteComunicado; EntregaComunicado:EntregaComunicado; PreferenciasAcademia:PreferenciasAcademia; RegraGraduacao:RegraGraduacao; EstadoGraduacao:EstadoGraduacao; EventoGraduacao:EventoGraduacao; AulaProfessor:AulaProfessor; FaixaGraduacao:FaixaGraduacao; GrauFaixa:GrauFaixa; ResponsavelAluno: ResponsavelAluno; EventoAcessoAluno: EventoAcessoAluno; ComunicadoAluno: ComunicadoAluno; ConfiguracaoAcademia: ConfiguracaoAcademia; DebitoAula: DebitoAula; Aluno: Aluno; Mensalidade: Mensalidade; Presenca: Presenca; Analise: Analise; Turma: Turma; HorarioTurma: HorarioTurma; AlunoTurma: AlunoTurma; Aula: Aula; AulaAlunoPrevisto: AulaAlunoPrevisto; PresencaAula: PresencaAula; Usuario: Usuario; Sessao: Sessao; CheckinAula: CheckinAula; PlanoAluno: PlanoAluno; LiberacaoAula: LiberacaoAula };
export type Table = keyof Tables;
export type NovaMatricula = {aluno: Aluno; mensalidade?: Mensalidade};
type AlteracaoMensalidade = { tipo: 'criar'; registro: Mensalidade }
  | { tipo: 'editar'; id: string; dados: MensalidadeInput }
  | { tipo: 'pagar'; id: string; dados: { dataPagamento: string } };
export interface Repository {
  resumoMatriculas(ano: number, hoje: string): Promise<ResumoMatriculas>;
  sincronizarAgendaGrade(inicio: string, fim: string, timestamp: string): Promise<void>;
  reservarRecuperacao(email: string, hash: string, agora: string): Promise<boolean>;
  validarRecuperacao(hash: string, agora: string): Promise<boolean>;
  redefinirSenha(hash: string, senhaHash: string, agora: string): Promise<boolean>;
  saveConfiguracaoTecnicas(row:ConfiguracaoTecnicas):Promise<ConfiguracaoTecnicas>;
  saveVideoTecnica(row: VideoTecnica, autorId: string, criar: boolean): Promise<VideoTecnica>;
  processarComunicadosTecnicas(hoje: string, timestamp: string): Promise<void>;
  saveAcessoTecnicas(row:AcessoTecnicas):Promise<AcessoTecnicas>;
  kind: 'sqlite' | 'supabase';
  saveFotoPerfil(foto:FotoPerfil):Promise<void>;
  saveComunicadoEquipe(input:EnvioEquipe,autorId:string,timestamp:string):Promise<LoteComunicado>;
  excluirComunicado(id: string, alunoId: string): Promise<void>;
  excluirComunicadoEquipe(id: string): Promise<void>;
  saveCatalogoGraduacao(acao: AcaoGraduacao): Promise<void>;
  saveRegraGraduacao(faixaId:string,body:unknown,timestamp:string):Promise<RegraGraduacao>;
  saveEvolucaoGraduacao(alunoId:string,autorId:string,input:EntradaEvolucao,timestamp:string):Promise<void>;
  listarTrocasFaixa(alunoId: string): Promise<EventoGraduacao[]>;
  saveCadastroAluno(aluno: Aluno, create: boolean): Promise<Aluno>;
  saveArquivoAluno(id:string,autorId:string,arquivar:boolean):Promise<void>;
  saveNovosAlunos(registros: NovaMatricula[]): Promise<Aluno[]>;
  salvarMensalidade(alteracao: AlteracaoMensalidade): Promise<Mensalidade>;
  saveCienciaAniversariantes(row:CienciaAniversariantes):Promise<void>;
  saveAniversarios(row:ConfiguracaoAniversario):Promise<ConfiguracaoAniversario>;
  reservarAniversario(row:DisparoAniversario):Promise<boolean>;
  saveCobranca(row: ConfiguracaoCobranca): Promise<ConfiguracaoCobranca>;
  reservarDisparo(row: DisparoMensalidade): Promise<boolean>;
  mensalidadesParaLembrete(data: string, alunoIds: string[], agendado?: boolean, preVencimento?: string): Promise<Mensalidade[]>;
  reservarLembrete(registro: LembreteMensalidade): Promise<boolean>;
  savePerfilAluno(usuarioId: string, sessaoId: string, input: PerfilBasicoAluno, senhaHashVerificada?: string): Promise<Aluno>;
  responderComunicado(id: string, usuarioId: string, resposta: NonNullable<ComunicadoAluno['resposta']>, timestamp: string): Promise<ComunicadoAluno>;
  saveFamilia(acao: AcaoFamiliar): Promise<{aluno: Aluno; usuarioId: string}>;
  list<K extends Table>(table: K): Promise<Tables[K][]>;
  get<K extends Table>(table: K, id: string): Promise<Tables[K] | null>;
  insert<K extends Table>(table: K, row: Tables[K]): Promise<Tables[K]>;
  update<K extends Table>(table: K, id: string, row: Partial<Tables[K]>): Promise<Tables[K]>;
  remove(table: Table, id: string): Promise<void>;
  saveTurma(turma: Turma, horarios: HorarioTurma[], alunos: AlunoTurma[], create: boolean, agenda?: {inicio:string;fim:string;timestamp:string}): Promise<void>;
  removeTurma(id: string, agenda?: {inicio:string;fim:string;timestamp:string}): Promise<void>;
  createAula(aula: Aula, alunos: AulaAlunoPrevisto[]): Promise<void>;
  deleteAulaPersonalizada(id: string): Promise<void>;
  saveProfessoresAula(aulaId: string, nomes: string[]): Promise<void>;
  cancelAula(id: string, motivo: string, timestamp: string): Promise<void>;
  savePresencaAula(aulaId: string, alunoId: string, presente: boolean, timestamp: string): Promise<{ registro: PresencaAula; created: boolean }>;
  confirmarCheckins(aulaId: string, checkinIds: string[], timestamp: string): Promise<number>;
  removePresencaAula(aulaId: string, alunoId: string): Promise<void>;
  activateUsuario(id: string, conviteHash: string, senhaHash: string, timestamp: string): Promise<boolean>;
  saveCheckin(aulaId: string, alunoId: string, timestamp: string, ator?: Pick<UsuarioView, 'id'|'perfil'>): Promise<CheckinAula>;
  cancelCheckin(aulaId: string, alunoId: string, checkinId: string, ator: Pick<UsuarioView, 'id'|'perfil'>): Promise<void>;
  removeCheckin(aulaId: string, alunoId: string, timestamp: string): Promise<void>;
  saveSaldoMensalAluno(alunoId: string, limiteMensal: number | null): Promise<ReturnType<typeof saldoMensal>>;
  savePreferenciasAcademia(exibirControlePlanos:boolean,usuarioId:string,timestamp:string,mensagemAniversario?:string|null):Promise<PreferenciasAcademia>;
  saveConfiguracaoAdicionais(input: CondicoesAulaAdicional, usuarioId: string, timestamp: string): Promise<ConfiguracaoAcademia>;
  confirmarAulaAdicional(alunoId: string, aulaId: string, aceite: AceiteAulaAdicional, timestamp: string, ator?: Pick<UsuarioView, 'id'|'perfil'>): Promise<DebitoAula>;
  baixarDebito(id: string, usuarioId: string, dataPagamento: string): Promise<DebitoAula>;
  savePlanoAluno(alunoId: string, input: Pick<PlanoAluno, 'nome' | 'limiteSemanal'>, timestamp: string): Promise<PlanoAluno>;
  saveLiberacaoAula(aulaId: string, alunoId: string, usuarioId: string, motivo: string, timestamp: string): Promise<LiberacaoAula>;
  removeLiberacaoAula(aulaId: string, alunoId: string): Promise<void>;
  close(): Promise<void>;
}
const columns: Record<Table, string[]> = {
  CienciaAniversariantes:['id','usuarioId','dia','criadoEm'],
  ConfiguracaoAniversario:['id','dados','atualizadoEm','atualizadoPorId'],
  DisparoAniversario:['id','referenciaAluno','data','modelo','destinoHash','situacao','motivo','atualizadoEm'],
  ConfiguracaoCobranca: ['diasPreVencimento','mensagemPreVencimento','id','diasBloqueio','horarios','mensagemBloqueio','mensagemVencimento','mensagemPendencia','atualizadoEm','atualizadoPorId'],
  DisparoMensalidade: ['id','mensalidadeId','provedor','situacao','motivo','atualizadoEm'],
  LembreteMensalidade: ['id','provedor','situacao','motivo','atualizadoEm'],
  CategoriaGraduacao:['id','nome','chave','idadeMinima','idadeMaxima','ordem','situacao','criadoEm','atualizadoEm'],
  EventoMatricula: ['id','alunoId','referenciaAluno','tipo','dataEvento','criadoEm'],
  ConfiguracaoTecnicas:['id','ativa','valorMensalCentavos','instrucoes','atualizadoEm'],
  VideoTecnica:['id','titulo','descricao','semana','tipoTreino','url','publicado','criadoEm','atualizadoEm'],
  AcessoTecnicas:['id','validoAte','liberadoPorId','atualizadoEm'],
  FotoPerfil:['id','alunoId','usuarioId','imagem','atualizadoEm'],
  LoteComunicado:['id','tipo','titulo','mensagem','autorId','criadoEm','pendencias'],
  EntregaComunicado:['id','loteId','comunicadoId','nome'],
  PreferenciasAcademia:['id','exibirControlePlanos','mensagemAniversario','atualizadoEm','atualizadoPorId'],
  RegraGraduacao:['id','faixaId','idadeMinima','idadeMaxima','aulasPorGrau','mesesPorGrau','grausParaFaixa','mesesMinimosFaixa','proximaFaixaId','atualizadoEm'],
  EstadoGraduacao:['id','alunoId','faixaId','dataInicioFaixa','aulasAnteriores','marcoAulas','versao','atualizadoEm'],
  EventoGraduacao:['id','alunoId','tipo','faixaAnterior','faixaNova','faixaAnteriorId','faixaNovaId','grauAnterior','grauNovo','aulasConsideradas','motivo','autorId','versaoEstado','regraSnapshot','criadoEm'],
  AulaProfessor:['id','aulaId','nome','ordem'],
  FaixaGraduacao:['id','nome','chave','cor','ordem','situacao','categoriaId','limiteGraus','referenciaVisual','padraoVisual','corDetalhe','criadoEm','atualizadoEm'],
  GrauFaixa:['id','faixaId','numero','situacao','criadoEm','atualizadoEm'],
  ResponsavelAluno: ['id','alunoId','usuarioId','telefone','parentesco','tipoVinculo','criadoEm','atualizadoEm'],
  EventoAcessoAluno: ['id','alunoId','usuarioId','tipo','detalhes','criadoEm'],
  ComunicadoAluno: ['id','alunoId','destinatarioId','autorId','tipo','titulo','mensagem','resposta','respondidoEm','criadoEm'],
  Aluno: ['id','nome','telefone','email','dataNascimento','faixa','dataMatricula','situacao','criadoEm','limiteAulasMensal','aulasRestantesMes','mesSaldoAulas','possuiCelular','acessoPrincipal','responsabilidadeTransferidaEm','faixaId','grauId','bolsista'],
  Mensalidade: ['id','alunoId','competencia','valorCentavos','dataVencimento','dataPagamento','criadoEm'],
  Presenca: ['id','alunoId','dataTreino','tipoTreino','presente'],
  Analise: ['id','pergunta','resposta','modelo','usuario','metricas','criadoEm'],
  Turma: ['id','nome','professor','situacao','criadoEm','atualizadoEm'],
  HorarioTurma: ['id','turmaId','diaSemana','horaInicio','horaFim','cidade'],
  AlunoTurma: ['id','turmaId','alunoId','criadoEm'],
  Aula: ['id','titulo','dataAula','horaInicio','horaFim','cidade','professor','origem','origemHorarioId','turmaId','turmaNome','situacao','motivoCancelamento','canceladaEm','criadoEm'],
  AulaAlunoPrevisto: ['id','aulaId','alunoId','nome'],
  PresencaAula: ['id','aulaId','alunoId','nome','presente','criadoEm','atualizadoEm'],
  Usuario: ['id','nome','email','perfil','alunoId','senhaHash','conviteHash','conviteExpiraEm','criadoEm','desativadoEm','permissoesInstrutor'],
  Sessao: ['id','usuarioId','tokenHash','credencialHash','expiraEm','criadoEm'],
  CheckinAula: ['id','aulaId','alunoId','nome','criadoEm'],
  PlanoAluno: ['id','alunoId','nome','limiteSemanal','criadoEm','atualizadoEm'],
  LiberacaoAula: ['id','aulaId','alunoId','motivo','usuarioId','criadoEm'],
  ConfiguracaoAcademia: ['id','valorAulaAdicionalCentavos','prazoPagamentoDias','atualizadoEm','atualizadoPorId'],
  DebitoAula: ['id','alunoId','aulaId','motivo','aulaTitulo','dataAula','horaInicio','valorCentavos','prazoPagamentoDias','criadoEm','dataVencimento','statusPagamento','dataPagamento','baixadoPorId','canceladoEm','motivoCancelamento'],
};

function novoPedidoRecuperacao(usuario: Usuario, hash: string, agora: string): RecuperacaoSenha {
  return {
    id: usuario.id, email: usuario.email, tokenHash: hash, credencialHash: tokenHash(usuario.senhaHash!),
    solicitadoEm: agora, expiraEm: new Date(Date.parse(agora) + VALIDADE_RECUPERACAO_MS).toISOString(),
  };
}
function semMarcadorAgenda<T>(row:T):T {
  if(row && typeof row==='object' && 'automatica' in row){const {automatica,...dados}=row;return dados as T;}
  return row;
}

function pedidoRecente(pedido: RecuperacaoSenha | null | undefined, agora: string) {
  return Boolean(pedido && Date.parse(agora) - Date.parse(pedido.solicitadoEm) < INTERVALO_RECUPERACAO_MS);
}

function credencialRecuperavel(usuario: Usuario | null | undefined): usuario is Usuario & { senhaHash: string } {
  return Boolean(usuario?.senhaHash && emailProprio(usuario.email));
}

function credencialDoPedido(pedido: RecuperacaoSenha, usuario: Usuario | null | undefined): usuario is Usuario & { senhaHash: string } {
  return credencialRecuperavel(usuario) && usuario.email === pedido.email && tokenHash(usuario.senhaHash) === pedido.credencialHash;
}
export class SqliteRepository implements Repository {
  kind = 'sqlite' as const;
  async saveCienciaAniversariantes(row:CienciaAniversariantes){this.db.prepare('INSERT INTO CienciaAniversariantes(id,usuarioId,dia,criadoEm) VALUES(?,?,?,?) ON CONFLICT DO NOTHING').run(row.id,row.usuarioId,row.dia,row.criadoEm);}
  async saveAniversarios(row:ConfiguracaoAniversario){
    this.db.prepare('INSERT INTO ConfiguracaoAniversario(id,dados,atualizadoEm,atualizadoPorId) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET dados=excluded.dados,atualizadoEm=excluded.atualizadoEm,atualizadoPorId=excluded.atualizadoPorId').run(row.id,row.dados,row.atualizadoEm,row.atualizadoPorId);return row;
  }
  async reservarAniversario(row:DisparoAniversario){
    return this.db.prepare('INSERT INTO DisparoAniversario(id,referenciaAluno,data,modelo,destinoHash,situacao,motivo,atualizadoEm) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING').run(row.id,row.referenciaAluno,row.data,row.modelo,row.destinoHash,row.situacao,row.motivo,row.atualizadoEm).changes===1;
  }
  async saveCobranca(row: ConfiguracaoCobranca) {
    this.db.prepare(`INSERT INTO ConfiguracaoCobranca(diasPreVencimento,mensagemPreVencimento,id,diasBloqueio,horarios,mensagemBloqueio,mensagemVencimento,mensagemPendencia,atualizadoEm,atualizadoPorId) VALUES(?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET diasPreVencimento=excluded.diasPreVencimento,mensagemPreVencimento=excluded.mensagemPreVencimento,diasBloqueio=excluded.diasBloqueio,horarios=excluded.horarios,mensagemBloqueio=excluded.mensagemBloqueio,mensagemVencimento=excluded.mensagemVencimento,mensagemPendencia=excluded.mensagemPendencia,atualizadoEm=excluded.atualizadoEm,atualizadoPorId=excluded.atualizadoPorId`)
      .run(row.diasPreVencimento,row.mensagemPreVencimento,row.id,row.diasBloqueio,row.horarios,row.mensagemBloqueio,row.mensagemVencimento,row.mensagemPendencia,row.atualizadoEm,row.atualizadoPorId);
    return row;
  }
  async reservarDisparo(row: DisparoMensalidade) {
    return this.db.prepare(`INSERT INTO DisparoMensalidade(id,mensalidadeId,provedor,situacao,motivo,atualizadoEm)
      VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING`).run(row.id,row.mensalidadeId,row.provedor,row.situacao,row.motivo,row.atualizadoEm).changes === 1;
  }
  async mensalidadesParaLembrete(data: string, alunoIds: string[], agendado = false, preVencimento?: string) {
    if (agendado) return this.db.prepare(`SELECT * FROM Mensalidade WHERE (dataVencimento<=? OR dataVencimento=?) AND dataPagamento IS NULL
      AND alunoId IN (SELECT value FROM json_each(?)) ORDER BY dataVencimento,id`).all(data,preVencimento??null,JSON.stringify(alunoIds)) as unknown as Mensalidade[];
    return this.db.prepare(`
      SELECT m.* FROM Mensalidade m
      WHERE m.dataVencimento = ? AND m.dataPagamento IS NULL
      AND m.alunoId IN (SELECT value FROM json_each(?))
      AND NOT EXISTS (SELECT 1 FROM LembreteMensalidade l WHERE l.id = m.id)
      ORDER BY m.id
    `).all(data, JSON.stringify(alunoIds)) as unknown as Mensalidade[];
  }
  async reservarLembrete(registro: LembreteMensalidade) {
    return this.db.prepare(`
      INSERT INTO LembreteMensalidade (id, provedor, situacao, motivo, atualizadoEm)
      VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING
    `).run(registro.id, registro.provedor, registro.situacao, registro.motivo, registro.atualizadoEm).changes === 1;
  }
  db: DatabaseSync;
  fresh: boolean;
  migration: MigrationResult;
  constructor(path = resolve(process.env.SQLITE_PATH || 'data/academia.sqlite')) {
    this.fresh = path !== ':memory:' && !existsSync(path);
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
    this.db = new DatabaseSync(path);
    try {
      this.db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
      this.migration = migrateSqlite(this.db, path);
    } catch (error) {
      this.db.close();
      throw error;
    }
  }
  async saveComunicadoEquipe(input:EnvioEquipe,autorId:string,timestamp:string){
    this.db.exec('BEGIN IMMEDIATE');
    try{
      const read=<K extends Table>(table:K)=>this.db.prepare(`SELECT * FROM "${table}"`).all().map(r=>this.decode(table,r));
      const anterior=this.db.prepare('SELECT * FROM LoteComunicado WHERE id=?').get(input.id) as unknown as LoteComunicado|undefined;
      const plano=planejarEnvioEquipe({alunos:read('Aluno'),usuarios:read('Usuario'),vinculos:read('ResponsavelAluno')},input,autorId,timestamp,anterior);
      if(plano.novo){this.insertRow('LoteComunicado',plano.lote);for(const c of plano.comunicados)this.insertRow('ComunicadoAluno',c);for(const e of plano.entregas)this.insertRow('EntregaComunicado',e);}
      this.db.exec('COMMIT');return plano.lote;
    }catch(e){this.db.exec('ROLLBACK');throw e;}
  }
  async excluirComunicado(id: string, alunoId: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const comunicado = this.db.prepare("SELECT id FROM ComunicadoAluno WHERE id=? AND alunoId=? AND tipo='aviso'").get(id, alunoId);
      if (!comunicado) throw new HttpError(404, 'Comunicado não encontrado.');
      this.db.prepare('DELETE FROM EntregaComunicado WHERE comunicadoId=?').run(id);
      this.db.prepare('DELETE FROM ComunicadoAluno WHERE id=?').run(id);
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
  async excluirComunicadoEquipe(id: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const lote = this.db.prepare("SELECT id FROM LoteComunicado WHERE id=? AND tipo='aviso'").get(id);
      if (!lote) throw new HttpError(404, 'Comunicado não encontrado.');
      const entregas = this.db.prepare('DELETE FROM EntregaComunicado WHERE loteId=? RETURNING comunicadoId').all(id);
      const excluir = this.db.prepare('DELETE FROM ComunicadoAluno WHERE id=?');
      for (const entrega of entregas) excluir.run(entrega.comunicadoId);
      this.db.prepare('DELETE FROM LoteComunicado WHERE id=?').run(id);
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
  async saveFotoPerfil(foto:FotoPerfil){
    this.db.prepare('INSERT INTO FotoPerfil(id,alunoId,usuarioId,imagem,atualizadoEm) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET imagem=excluded.imagem,atualizadoEm=excluded.atualizadoEm').run(foto.id,foto.alunoId,foto.usuarioId,foto.imagem,foto.atualizadoEm);
  }
  async saveConfiguracaoTecnicas(row:ConfiguracaoTecnicas){
    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.db.prepare('INSERT INTO ConfiguracaoTecnicas(id,ativa,valorMensalCentavos,instrucoes,atualizadoEm) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET ativa=excluded.ativa,valorMensalCentavos=excluded.valorMensalCentavos,instrucoes=excluded.instrucoes,atualizadoEm=excluded.atualizadoEm').run(row.id,Number(row.ativa),row.valorMensalCentavos,row.instrucoes,row.atualizadoEm);
      this.emitirAvisosTecnicas(today(), row.atualizadoEm);
      this.db.exec('COMMIT');
      return row;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async saveVideoTecnica(row: VideoTecnica, autorId: string, criar: boolean) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const registro = this.db.prepare('SELECT * FROM VideoTecnica WHERE id=?').get(row.id);
      const anterior = registro ? this.decode('VideoTecnica', registro) : null;
      if (!criar && !anterior) throw new HttpError(404, 'Vídeo não encontrado.');
      if (criar) this.insertRow('VideoTecnica', row);
      else this.updateRow('VideoTecnica', row.id, row);
      if (row.publicado && !anterior?.publicado) {
        this.db.prepare('INSERT INTO NotificacaoTecnica(videoId,autorId,criadoEm) VALUES(?,?,?) ON CONFLICT(videoId) DO UPDATE SET autorId=excluded.autorId WHERE NotificacaoTecnica.processadoEm IS NULL').run(row.id, autorId, row.atualizadoEm);
      }
      this.emitirAvisosTecnicas(today(), row.atualizadoEm);
      this.db.exec('COMMIT');
      return row;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  private emitirAvisosTecnicas(hoje: string, timestamp: string) {
    if (!this.db.prepare("SELECT 1 FROM ConfiguracaoTecnicas WHERE id='principal' AND ativa=1").get()) return;
    const pendentes = this.db.prepare('SELECT v.*, n.autorId FROM NotificacaoTecnica n JOIN VideoTecnica v ON v.id=n.videoId WHERE n.processadoEm IS NULL AND v.publicado=1 AND v.semana<=? ORDER BY v.semana,v.id').all(hoje);
    if (!pendentes.length) return;
    const read = <K extends Table>(table: K) => this.db.prepare(`SELECT * FROM "${table}"`).all().map(r => this.decode(table, r));
    const ctx = { alunos: read('Aluno'), usuarios: read('Usuario'), vinculos: read('ResponsavelAluno') };
    for (const registro of pendentes) {
      const video = this.decode('VideoTecnica', registro);
      const plano = planejarAvisoTecnica(ctx, video, String(registro.autorId), timestamp);
      if (plano) {
        this.insertRow('LoteComunicado', plano.lote);
        for (const comunicado of plano.comunicados) this.insertRow('ComunicadoAluno', comunicado);
        for (const entrega of plano.entregas) this.insertRow('EntregaComunicado', entrega);
      }
      this.db.prepare('UPDATE NotificacaoTecnica SET processadoEm=? WHERE videoId=?').run(timestamp, video.id);
    }
  }
  async processarComunicadosTecnicas(hoje: string, timestamp: string) {
    if (!this.db.prepare("SELECT 1 FROM NotificacaoTecnica n JOIN VideoTecnica v ON v.id=n.videoId WHERE n.processadoEm IS NULL AND v.publicado=1 AND v.semana<=? AND EXISTS(SELECT 1 FROM ConfiguracaoTecnicas WHERE id='principal' AND ativa=1) LIMIT 1").get(hoje)) return;
    this.db.exec('BEGIN IMMEDIATE');
    try { this.emitirAvisosTecnicas(hoje, timestamp); this.db.exec('COMMIT'); }
    catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async saveAcessoTecnicas(row:AcessoTecnicas){
    this.db.prepare('INSERT INTO AcessoTecnicas(id,validoAte,liberadoPorId,atualizadoEm) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET validoAte=excluded.validoAte,liberadoPorId=excluded.liberadoPorId,atualizadoEm=excluded.atualizadoEm').run(row.id,row.validoAte,row.liberadoPorId,row.atualizadoEm);return row;
  }
  private decode<K extends Table>(table: K, row: unknown): Tables[K] {
    const record = { ...(row as Record<string, unknown>) };
    if(table==='Aula')delete record.automatica;
    return limparSaldoNulo({ ...record, ...(table==='ConfiguracaoTecnicas'?{ativa:Boolean(record.ativa)}:{}), ...(table==='VideoTecnica'?{publicado:Boolean(record.publicado)}:{}), ...(table==='PreferenciasAcademia'?{exibirControlePlanos:Boolean(record.exibirControlePlanos)}:{}), ...(table === 'Aluno' ? {possuiCelular:Boolean(record.possuiCelular),bolsista:Boolean(record.bolsista)} : {}), ...(['Presenca', 'PresencaAula'].includes(table) ? { presente: Boolean(record.presente) } : {}) }) as unknown as Tables[K];
  }
  async list<K extends Table>(table: K) { return this.db.prepare(`SELECT * FROM "${table}"`).all().map(row => this.decode(table, row)); }
  async listarTrocasFaixa(alunoId: string) {
    return this.db.prepare(`SELECT * FROM "EventoGraduacao" WHERE "alunoId" = ? AND tipo IN ('faixa', 'ajuste')
      ORDER BY "versaoEstado" DESC, "criadoEm" DESC, id DESC`).all(alunoId).map(row => this.decode('EventoGraduacao', row));
  }
  async get<K extends Table>(table: K, id: string) { const row = this.db.prepare(`SELECT * FROM "${table}" WHERE id=?`).get(id); return row ? this.decode(table, row) : null; }
  private contextoPlano(alunoId: string): ContextoPlano {
    const list = <K extends Table>(table: K) => this.db.prepare(`SELECT * FROM "${table}"${table === 'Aula' ? '' : ' WHERE alunoId=?'}`).all(...(table === 'Aula' ? [] : [alunoId])).map(row => this.decode(table, row));
    return { plano: list('PlanoAluno')[0] ?? null, aulas: list('Aula'), checkins: list('CheckinAula'), chamada: list('PresencaAula'), antigas: list('Presenca'), liberacoes: list('LiberacaoAula'), debitos: list('DebitoAula') };
  }
  private insertRow<K extends Table>(table: K, row: Tables[K]) {
    const fields = columns[table].filter(key => key in row);
    const values = fields.map(key => { const v = (row as unknown as Record<string, unknown>)[key]; return typeof v === 'boolean' ? Number(v) : v as string | number | null; });
    this.db.prepare(`INSERT INTO "${table}" (${fields.map(f=>`"${f}"`).join(',')}) VALUES (${fields.map(()=>'?').join(',')})`).run(...values);
    return row;
  }
  async insert<K extends Table>(table: K, row: Tables[K]) { return this.insertRow(table, row); }
  private updateRow<K extends Table>(table: K, id: string, row: Partial<Tables[K]>) {
    const fields = columns[table].filter(key => key !== 'id' && key in row);
    if (fields.length) {
      const values = fields.map(key => { const v = (row as Record<string, unknown>)[key]; return typeof v === 'boolean' ? Number(v) : v as string | number | null; });
      this.db.prepare(`UPDATE "${table}" SET ${fields.map(f=>`"${f}"=?`).join(',')} WHERE id=?`).run(...values, id);
    }
  }
  async update<K extends Table>(table: K, id: string, row: Partial<Tables[K]>) {
    if(table==='Aula' && ('titulo' in row || 'professor' in row)){
      this.db.exec('BEGIN IMMEDIATE');
      try{this.updateRow(table,id,row);this.db.prepare('UPDATE Aula SET automatica=0 WHERE id=?').run(id);this.db.exec('COMMIT');}
      catch(error){this.db.exec('ROLLBACK');throw error;}
    }else this.updateRow(table, id, row);
    const updated = await this.get(table, id);
    if (!updated) throw new Error('Registro inexistente.');
    return updated;
  }
  async salvarMensalidade(alteracao: AlteracaoMensalidade) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const id = alteracao.tipo === 'criar' ? alteracao.registro.id : alteracao.id;
      const atual = alteracao.tipo === 'criar' ? undefined : this.db.prepare('SELECT * FROM Mensalidade WHERE id=?').get(id) as unknown as Mensalidade | undefined;
      if (alteracao.tipo !== 'criar' && !atual) throw new HttpError(404, 'Registro não encontrado.');
      const dados = alteracao.tipo === 'criar' ? alteracao.registro : alteracao.dados;
      const alunoId = 'alunoId' in dados ? dados.alunoId : atual!.alunoId;
      const aluno = this.db.prepare('SELECT bolsista, dataMatricula FROM Aluno WHERE id=?').get(alunoId) as unknown as Aluno | undefined;
      validarMensalidade(aluno, 'competencia' in dados ? dados.competencia : undefined);
      const salvo = alteracao.tipo === 'criar' ? this.insertRow('Mensalidade', alteracao.registro) : { ...atual!, ...alteracao.dados };
      if (alteracao.tipo !== 'criar') this.updateRow('Mensalidade', id, alteracao.dados);
      this.db.exec('COMMIT');
      return salvo;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async remove(table: Table, id: string) { this.db.prepare(`DELETE FROM "${table}" WHERE id=?`).run(id); }
  async saveTurma(turma: Turma, horarios: HorarioTurma[], alunos: AlunoTurma[], create: boolean, agenda?: {inicio:string;fim:string;timestamp:string}) {
    // Sem awaits dentro desta transação síncrona: outra requisição não pode intercalar gravações.
    this.db.exec('BEGIN IMMEDIATE');
    try {
      if (create) this.insertRow('Turma', turma);
      else this.db.prepare('UPDATE Turma SET nome=?, professor=?, situacao=?, atualizadoEm=? WHERE id=?')
        .run(turma.nome, turma.professor, turma.situacao, turma.atualizadoEm, turma.id);
      this.db.prepare('DELETE FROM HorarioTurma WHERE turmaId=?').run(turma.id);
      this.db.prepare('DELETE FROM AlunoTurma WHERE turmaId=?').run(turma.id);
      for (const horario of horarios) this.insertRow('HorarioTurma', horario);
      for (const aluno of alunos) this.insertRow('AlunoTurma', aluno);
      if(agenda)this.sincronizarAgendaSqlite(agenda.inicio,agenda.fim,agenda.timestamp);
      this.db.exec('COMMIT');
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async removeTurma(id: string, agenda?: {inicio:string;fim:string;timestamp:string}) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.db.prepare('DELETE FROM HorarioTurma WHERE turmaId=?').run(id);
      this.db.prepare('DELETE FROM AlunoTurma WHERE turmaId=?').run(id);
      this.db.prepare('DELETE FROM Turma WHERE id=?').run(id);
      if(agenda)this.sincronizarAgendaSqlite(agenda.inicio,agenda.fim,agenda.timestamp);
      this.db.exec('COMMIT');
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async createAula(aula: Aula, alunos: AulaAlunoPrevisto[]) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.insertRow('Aula', aula);
      this.insertRow('AulaProfessor', { id: randomUUID(), aulaId: aula.id, nome: aula.professor, ordem: 0 });
      for (const aluno of alunos) this.insertRow('AulaAlunoPrevisto', aluno);
      this.db.exec('COMMIT');
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  private sincronizarAgendaSqlite(inicio:string,fim:string,timestamp:string){
      const rows=<T>(table: string)=>this.db.prepare(`SELECT * FROM "${table}"`).all() as unknown as T[];
      const protegidas=new Set(['CheckinAula','PresencaAula','LiberacaoAula','DebitoAula'].flatMap(table=>rows<{aulaId:string}>(table).map(r=>r.aulaId)));
      const plano=planejarAgenda({turmas:rows<Turma>('Turma'),horarios:rows<HorarioTurma>('HorarioTurma'),vinculos:rows<AlunoTurma>('AlunoTurma'),alunos:rows<Aluno>('Aluno'),aulas:rows<AulaAutomatica>('Aula'),protegidas},inicio,fim,timestamp);
      for(const item of plano.criar){
        this.insertRow('Aula',item.aula);
        this.db.prepare('UPDATE Aula SET automatica=1 WHERE id=?').run(item.aula.id);
        this.insertRow('AulaProfessor',{id:randomUUID(),aulaId:item.aula.id,nome:item.aula.professor,ordem:0});
        for(const aluno of item.alunos)this.insertRow('AulaAlunoPrevisto',aluno);
      }
      for(const item of plano.atualizar){
        this.updateRow('Aula',item.id,item.dados);
        this.db.prepare('DELETE FROM AulaProfessor WHERE aulaId=?').run(item.id);
        this.insertRow('AulaProfessor',{id:randomUUID(),aulaId:item.id,nome:item.dados.professor,ordem:0});
      }
      for(const id of plano.cancelar)this.updateRow('Aula',id,{situacao:'cancelada',motivoCancelamento:MOTIVO_GRADE,canceladaEm:timestamp});
  }
  async sincronizarAgendaGrade(inicio:string,fim:string,timestamp:string){
    this.db.exec('BEGIN IMMEDIATE');
    try{this.sincronizarAgendaSqlite(inicio,fim,timestamp);this.db.exec('COMMIT');}
    catch(error){this.db.exec('ROLLBACK');throw error;}
  }
  async deleteAulaPersonalizada(id: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const aula = this.db.prepare('SELECT origem FROM Aula WHERE id=?').get(id);
      if (!aula) throw new HttpError(404, 'Aula não encontrada.');
      if (aula.origem !== 'extra') throw new HttpError(409, 'Aulas da grade devem ser canceladas na agenda.');
      const atividade = this.db.prepare(`SELECT
        EXISTS(SELECT 1 FROM PresencaAula WHERE aulaId=?) OR EXISTS(SELECT 1 FROM CheckinAula WHERE aulaId=?) OR
        EXISTS(SELECT 1 FROM LiberacaoAula WHERE aulaId=?) OR EXISTS(SELECT 1 FROM DebitoAula WHERE aulaId=?) AS registrada`).get(id, id, id, id);
      if (atividade?.registrada) throw new HttpError(409, 'Esta aula já tem registros de participação ou cobrança. Use o cancelamento quando estiver disponível.');
      this.db.prepare('DELETE FROM AulaAlunoPrevisto WHERE aulaId=?').run(id);
      this.db.prepare('DELETE FROM Aula WHERE id=?').run(id);
      this.db.exec('COMMIT');
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async saveProfessoresAula(aulaId: string, nomes: string[]) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      if (!this.db.prepare('SELECT id FROM Aula WHERE id=?').get(aulaId)) throw new HttpError(404, 'Aula não encontrada.');
      this.db.prepare('DELETE FROM AulaProfessor WHERE aulaId=?').run(aulaId);
      nomes.forEach((nome, ordem) => this.insertRow('AulaProfessor', { id: randomUUID(), aulaId, nome, ordem }));
      this.db.prepare('UPDATE Aula SET professor=? WHERE id=?').run(nomes.join(' · '), aulaId);
      this.db.prepare('UPDATE Aula SET automatica=0 WHERE id=?').run(aulaId);
      this.db.exec('COMMIT');
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async cancelAula(id: string, motivo: string, timestamp: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      assertSemChamada(Boolean(this.db.prepare('SELECT id FROM PresencaAula WHERE aulaId=? LIMIT 1').get(id)));
      this.db.prepare("UPDATE Aula SET situacao='cancelada', motivoCancelamento=?, canceladaEm=?, automatica=0 WHERE id=? AND situacao='agendada'").run(motivo, timestamp, id);
      this.db.prepare("UPDATE DebitoAula SET statusPagamento=CASE WHEN statusPagamento='pendente' THEN 'cancelado' ELSE statusPagamento END, canceladoEm=?, motivoCancelamento=? WHERE aulaId=? AND canceladoEm IS NULL").run(timestamp, motivo, id);
      for (const row of this.db.prepare('SELECT alunoId FROM CheckinAula WHERE aulaId=? ORDER BY alunoId').all(id)) this.sincronizarSaldoMensal(String(row.alunoId));
      this.db.exec('COMMIT');
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async savePresencaAula(aulaId: string, alunoId: string, presente: boolean, timestamp: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const aula = (this.db.prepare('SELECT * FROM Aula WHERE id=?').get(aulaId) as unknown as Aula | undefined) ?? null;
      validateAulaChamada(aula);
      const existing = this.db.prepare('SELECT * FROM PresencaAula WHERE aulaId=? AND alunoId=?').get(aulaId, alunoId);
      const aluno = (this.db.prepare('SELECT * FROM Aluno WHERE id=?').get(alunoId) as unknown as Aluno | undefined) ?? null;
      validateAlunoChamada(aluno, aula.dataAula, Boolean(existing));
      const registro: PresencaAula = existing ? { ...this.decode('PresencaAula', existing), presente, atualizadoEm: timestamp }
        : { id: randomUUID(), aulaId, alunoId, nome: aluno.nome, presente, criadoEm: timestamp, atualizadoEm: timestamp };
      if (existing) this.db.prepare('UPDATE PresencaAula SET presente=?, atualizadoEm=? WHERE id=?').run(Number(presente), timestamp, registro.id);
      else this.insertRow('PresencaAula', registro);
      this.db.exec('COMMIT');
      return { registro, created: !existing };
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async confirmarCheckins(aulaId: string, checkinIds: string[], timestamp: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const aula = (this.db.prepare('SELECT * FROM Aula WHERE id=?').get(aulaId) as unknown as Aula | undefined) ?? null;
      validateAulaChamada(aula);
      const pendente = this.db.prepare(`
        SELECT aluno.id, aluno.nome FROM CheckinAula AS checkin
        JOIN Aluno AS aluno ON aluno.id = checkin.alunoId
        LEFT JOIN PresencaAula AS chamada ON chamada.aulaId = checkin.aulaId AND chamada.alunoId = aluno.id
        WHERE checkin.id = ? AND checkin.aulaId = ? AND chamada.id IS NULL
          AND aluno.situacao = 'ativo' AND aluno.dataMatricula <= ?
      `);
      let confirmados = 0;
      for (const id of checkinIds) {
        const aluno = pendente.get(id, aulaId, aula.dataAula) as { id: string; nome: string } | undefined;
        if (!aluno) continue;
        this.insertRow('PresencaAula', { id: randomUUID(), aulaId, alunoId: aluno.id, nome: aluno.nome, presente: true, criadoEm: timestamp, atualizadoEm: timestamp });
        confirmados++;
      }
      this.db.exec('COMMIT');
      return confirmados;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async removePresencaAula(aulaId: string, alunoId: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const aula = (this.db.prepare('SELECT * FROM Aula WHERE id=?').get(aulaId) as unknown as Aula | undefined) ?? null;
      validateAulaChamada(aula);
      const result = this.db.prepare('DELETE FROM PresencaAula WHERE aulaId=? AND alunoId=?').run(aulaId, alunoId);
      if (!result.changes) throw new HttpError(404, 'Marcação não encontrada. Atualize a chamada.');
      this.db.exec('COMMIT');
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async activateUsuario(id: string, conviteHash: string, senhaHash: string, timestamp: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const usuario=this.db.prepare('SELECT * FROM Usuario WHERE id=?').get(id) as unknown as Usuario | undefined;
      if(!usuario || !usuarioHabilitado(usuario,this.db.prepare('SELECT * FROM Aluno').all() as unknown as Aluno[],this.db.prepare('SELECT * FROM ResponsavelAluno').all() as unknown as ResponsavelAluno[])){this.db.exec('COMMIT');return false;}
      const result = this.db.prepare('UPDATE Usuario SET senhaHash=?, conviteHash=NULL, conviteExpiraEm=NULL WHERE id=? AND senhaHash IS NULL AND conviteHash=? AND conviteExpiraEm>?').run(senhaHash, id, conviteHash, timestamp);
      if (result.changes) this.db.prepare('DELETE FROM Sessao WHERE usuarioId=?').run(id);
      this.db.exec('COMMIT'); return result.changes === 1;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async reservarRecuperacao(email: string, hash: string, agora: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const usuario = this.db.prepare('SELECT * FROM Usuario WHERE email=?').get(email) as unknown as Usuario | undefined;
      let reservou = false;
      if (credencialRecuperavel(usuario) && usuarioHabilitado(usuario, this.db.prepare('SELECT * FROM Aluno').all() as unknown as Aluno[], this.db.prepare('SELECT * FROM ResponsavelAluno').all() as unknown as ResponsavelAluno[])) {
        const anterior = this.db.prepare('SELECT * FROM RecuperacaoSenha WHERE id=?').get(usuario.id) as unknown as RecuperacaoSenha | undefined;
        if (!pedidoRecente(anterior, agora)) {
          const pedido = novoPedidoRecuperacao(usuario, hash, agora);
          this.db.prepare(`INSERT INTO RecuperacaoSenha (id,tokenHash,email,credencialHash,solicitadoEm,expiraEm) VALUES (?,?,?,?,?,?)
            ON CONFLICT(id) DO UPDATE SET tokenHash=excluded.tokenHash,email=excluded.email,credencialHash=excluded.credencialHash,solicitadoEm=excluded.solicitadoEm,expiraEm=excluded.expiraEm`)
            .run(pedido.id, pedido.tokenHash, pedido.email, pedido.credencialHash, pedido.solicitadoEm, pedido.expiraEm);
          reservou = true;
        }
      }
      this.db.exec('COMMIT');
      return reservou;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  private pedidoDeRecuperacao(hash: string, agora: string) {
    return this.db.prepare('SELECT * FROM RecuperacaoSenha WHERE tokenHash=? AND expiraEm>?').get(hash, agora) as unknown as RecuperacaoSenha | undefined;
  }
  async validarRecuperacao(hash: string, agora: string) {
    const pedido = this.pedidoDeRecuperacao(hash, agora);
    return !!pedido && credencialDoPedido(pedido, await this.get('Usuario', pedido.id));
  }
  async redefinirSenha(hash: string, senhaHash: string, agora: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const pedido = this.pedidoDeRecuperacao(hash, agora);
      const usuario = pedido ? this.db.prepare('SELECT * FROM Usuario WHERE id=?').get(pedido.id) as unknown as Usuario | undefined : undefined;
      const valido = Boolean(pedido && credencialDoPedido(pedido, usuario)
        && usuarioHabilitado(usuario, this.db.prepare('SELECT * FROM Aluno').all() as unknown as Aluno[], this.db.prepare('SELECT * FROM ResponsavelAluno').all() as unknown as ResponsavelAluno[]));
      if (valido && pedido) {
        this.db.prepare('UPDATE Usuario SET senhaHash=?, conviteHash=NULL, conviteExpiraEm=NULL WHERE id=?').run(senhaHash, pedido.id);
        this.db.prepare('DELETE FROM Sessao WHERE usuarioId=?').run(pedido.id);
        this.db.prepare('DELETE FROM RecuperacaoSenha WHERE id=?').run(pedido.id);
      }
      this.db.exec('COMMIT');
      return valido;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async saveCheckin(aulaId: string, alunoId: string, timestamp: string, ator?: Pick<UsuarioView,'id'|'perfil'>) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const aula = this.db.prepare('SELECT * FROM Aula WHERE id=?').get(aulaId) as unknown as Aula | undefined;
      const aluno = this.db.prepare('SELECT * FROM Aluno WHERE id=?').get(alunoId) as unknown as Aluno | undefined;
      validateCheckin(aula, aluno);
      assertAcessoPortal(aluno!, this.db.prepare('SELECT * FROM ResponsavelAluno WHERE alunoId=?').all(alunoId) as unknown as ResponsavelAluno[], ator, true);
      const mensalidades = this.db.prepare('SELECT * FROM Mensalidade WHERE alunoId=?').all(alunoId) as unknown as Mensalidade[];
      const politica = this.db.prepare("SELECT * FROM ConfiguracaoCobranca WHERE id='principal'").get() as ConfiguracaoCobranca | undefined;
      if (!aluno!.bolsista) assertFinanceiroRegular(mensalidades, alunoId, today(), politica?.diasBloqueio ?? 1, politica?.mensagemBloqueio);
      let row = this.db.prepare('SELECT * FROM CheckinAula WHERE aulaId=? AND alunoId=?').get(aulaId, alunoId) as unknown as CheckinAula | undefined;
      if (!row) {
        if (this.db.prepare('SELECT id FROM PresencaAula WHERE aulaId=? AND alunoId=?').get(aulaId, alunoId)) throw new HttpError(409, 'Esta aula já foi avaliada pelo responsável.');
        const contexto = this.contextoPlano(alunoId);
        assertDebitosEmDia(contexto.debitos ?? [], alunoId);
        const adicional = contexto.debitos?.some(item => item.aulaId === aulaId && adicionalAtivo(item));
        if (!adicional) {
          assertSaldoMensal(saldoMensal(aluno!, contexto.aulas, contexto.checkins, aula.dataAula, contexto.debitos));
          assertCotaCheckin(contexto, alunoId, aula);
        }
        row = { id: randomUUID(), aulaId, alunoId, nome: aluno!.nome, criadoEm: timestamp };
        this.insertRow('CheckinAula', row);
        this.sincronizarSaldoMensal(alunoId);
      }
      this.db.exec('COMMIT'); return row;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async cancelCheckin(aulaId: string, alunoId: string, checkinId: string, ator: Pick<UsuarioView, 'id'|'perfil'>) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const aula = this.db.prepare('SELECT * FROM Aula WHERE id=?').get(aulaId) as unknown as Aula | undefined;
      const aluno = this.db.prepare('SELECT * FROM Aluno WHERE id=?').get(alunoId) as unknown as Aluno | undefined;
      validateCheckin(aula, aluno);
      const vinculos = this.db.prepare('SELECT * FROM ResponsavelAluno WHERE alunoId=?').all(alunoId) as unknown as ResponsavelAluno[];
      assertAcessoPortal(aluno!, vinculos, ator, true);
      const checkin = this.db.prepare('SELECT id FROM CheckinAula WHERE id=? AND aulaId=? AND alunoId=?').get(checkinId, aulaId, alunoId);
      if (checkin) {
        if (this.db.prepare('SELECT id FROM PresencaAula WHERE aulaId=? AND alunoId=?').get(aulaId, alunoId)) {
          throw new HttpError(409, 'O professor já marcou a chamada desta aula.');
        }
        this.db.prepare('DELETE FROM CheckinAula WHERE id=?').run(checkinId);
        this.sincronizarSaldoMensal(alunoId);
      }
      this.db.exec('COMMIT');
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async removeCheckin(aulaId: string, alunoId: string, timestamp: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const aula = this.db.prepare('SELECT * FROM Aula WHERE id=?').get(aulaId) as unknown as Aula | undefined;
      validateAulaChamada(aula ?? null);
      const checkin = this.db.prepare('SELECT * FROM CheckinAula WHERE aulaId=? AND alunoId=?').get(aulaId, alunoId) as unknown as CheckinAula | undefined;
      if (checkin) {
        // A ausência impede refazer o check-in automaticamente e mantém o histórico da chamada.
        const registro = this.db.prepare('SELECT id FROM PresencaAula WHERE aulaId=? AND alunoId=?').get(aulaId, alunoId);
        if (registro) this.db.prepare('UPDATE PresencaAula SET presente=0, atualizadoEm=? WHERE id=?').run(timestamp, String(registro.id));
        else this.insertRow('PresencaAula', { id: randomUUID(), aulaId, alunoId, nome: checkin.nome, presente: false, criadoEm: timestamp, atualizadoEm: timestamp });
        this.db.prepare('DELETE FROM CheckinAula WHERE id=?').run(checkin.id);
        this.sincronizarSaldoMensal(alunoId);
      }
      this.db.exec('COMMIT');
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async savePlanoAluno(alunoId: string, input: Pick<PlanoAluno, 'nome' | 'limiteSemanal'>, timestamp: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      if (!this.db.prepare('SELECT id FROM Aluno WHERE id=?').get(alunoId)) throw new HttpError(404, 'Aluno não encontrado.');
      const old = this.db.prepare('SELECT * FROM PlanoAluno WHERE alunoId=?').get(alunoId) as unknown as PlanoAluno | undefined;
      const row: PlanoAluno = { id: old?.id ?? randomUUID(), alunoId, ...input, criadoEm: old?.criadoEm ?? timestamp, atualizadoEm: timestamp };
      if (old) this.db.prepare('UPDATE PlanoAluno SET nome=?, limiteSemanal=?, atualizadoEm=? WHERE id=?').run(row.nome, row.limiteSemanal, timestamp, row.id);
      else this.insertRow('PlanoAluno', row);
      this.db.exec('COMMIT'); return row;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  private sincronizarSaldoMensal(alunoId: string, limiteMensal?: number | null) {
    const aluno = this.db.prepare('SELECT * FROM Aluno WHERE id=?').get(alunoId) as unknown as Aluno | undefined;
    if (!aluno) throw new HttpError(404, 'Aluno não encontrado.');
    if (limiteMensal !== undefined) aluno.limiteAulasMensal = limiteMensal;
    const ctx = this.contextoPlano(alunoId), saldo = saldoMensal(aluno, ctx.aulas, ctx.checkins, undefined, ctx.debitos), fields = camposSaldo(saldo);
    this.db.prepare('UPDATE Aluno SET limiteAulasMensal=?, aulasRestantesMes=?, mesSaldoAulas=? WHERE id=?')
      .run(fields.limiteAulasMensal, fields.aulasRestantesMes, fields.mesSaldoAulas, alunoId);
    return saldo;
  }
  async saveSaldoMensalAluno(alunoId: string, limiteMensal: number | null) {
    this.db.exec('BEGIN IMMEDIATE');
    try { const saldo = this.sincronizarSaldoMensal(alunoId, limiteMensal); this.db.exec('COMMIT'); return saldo; }
    catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async savePreferenciasAcademia(exibirControlePlanos:boolean,usuarioId:string,timestamp:string,mensagemAniversario?:string|null){
    this.db.prepare(`INSERT INTO PreferenciasAcademia(id,exibirControlePlanos,mensagemAniversario,atualizadoEm,atualizadoPorId) VALUES(?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET exibirControlePlanos=excluded.exibirControlePlanos,
      mensagemAniversario=CASE WHEN ? THEN excluded.mensagemAniversario ELSE PreferenciasAcademia.mensagemAniversario END,
      atualizadoEm=excluded.atualizadoEm,atualizadoPorId=excluded.atualizadoPorId`)
      .run('principal',Number(exibirControlePlanos),mensagemAniversario??null,timestamp,usuarioId,Number(mensagemAniversario!==undefined));
    return (await this.get('PreferenciasAcademia','principal'))!;
  }
  async saveConfiguracaoAdicionais(input: CondicoesAulaAdicional, usuarioId: string, timestamp: string) {
    const row: ConfiguracaoAcademia = { id: 'principal', ...input, atualizadoPorId: usuarioId, atualizadoEm: timestamp };
    this.db.prepare('INSERT INTO ConfiguracaoAcademia(id,valorAulaAdicionalCentavos,prazoPagamentoDias,atualizadoEm,atualizadoPorId) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET valorAulaAdicionalCentavos=excluded.valorAulaAdicionalCentavos,prazoPagamentoDias=excluded.prazoPagamentoDias,atualizadoEm=excluded.atualizadoEm,atualizadoPorId=excluded.atualizadoPorId')
      .run(row.id,row.valorAulaAdicionalCentavos,row.prazoPagamentoDias,row.atualizadoEm,row.atualizadoPorId);
    return row;
  }
  async confirmarAulaAdicional(alunoId: string, aulaId: string, aceite: AceiteAulaAdicional, timestamp: string, ator?: Pick<UsuarioView,'id'|'perfil'>) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const aluno = this.db.prepare('SELECT * FROM Aluno WHERE id=?').get(alunoId) as unknown as Aluno | undefined;
      if (!aluno || aluno.situacao !== 'ativo') throw new HttpError(403, 'Cadastro indisponível.');
      assertAcessoPortal(aluno, this.db.prepare('SELECT * FROM ResponsavelAluno WHERE alunoId=?').all(alunoId) as unknown as ResponsavelAluno[], ator);
      const existing = this.db.prepare('SELECT * FROM DebitoAula WHERE alunoId=? AND aulaId=?').get(alunoId,aulaId) as unknown as DebitoAula | undefined;
      if (existing) { if (!adicionalAtivo(existing)) throw new HttpError(409, 'A reserva desta aula foi cancelada.'); this.db.exec('COMMIT'); return existing; }
      const politica = this.db.prepare("SELECT * FROM ConfiguracaoCobranca WHERE id='principal'").get() as ConfiguracaoCobranca | undefined;
      if (!aluno.bolsista) assertFinanceiroRegular(this.db.prepare('SELECT * FROM Mensalidade WHERE alunoId=?').all(alunoId) as unknown as Mensalidade[],alunoId,today(),politica?.diasBloqueio ?? 1,politica?.mensagemBloqueio);
      if (this.db.prepare('SELECT id FROM PresencaAula WHERE alunoId=? AND aulaId=?').get(alunoId,aulaId)) throw new HttpError(409,'Esta aula já foi avaliada pelo responsável.');
      const contexto = this.contextoPlano(alunoId), aula = this.db.prepare('SELECT * FROM Aula WHERE id=?').get(aulaId) as unknown as Aula | undefined;
      const config = this.db.prepare("SELECT * FROM ConfiguracaoAcademia WHERE id='principal'").get() as unknown as ConfiguracaoAcademia | undefined;
      const debito = novoDebito(aluno,aula,contexto.aulas,contexto.checkins,contexto.debitos ?? [],config ?? condicoesPadrao,aceite,timestamp);
      this.insertRow('DebitoAula',debito); this.db.exec('COMMIT'); return debito;
    } catch(error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async baixarDebito(id: string, usuarioId: string, dataPagamento: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const row = this.db.prepare('SELECT * FROM DebitoAula WHERE id=?').get(id) as unknown as DebitoAula | undefined;
      if (!row) throw new HttpError(404,'Débito não encontrado.');
      if (row.statusPagamento === 'pago') { this.db.exec('COMMIT'); return row; }
      if (!adicionalAtivo(row)) throw new HttpError(409,'O débito desta aula foi cancelado.');
      validarDataBaixa(row,dataPagamento);
      this.db.prepare("UPDATE DebitoAula SET statusPagamento='pago', dataPagamento=?, baixadoPorId=? WHERE id=?").run(dataPagamento,usuarioId,id);
      this.db.exec('COMMIT'); return { ...row, statusPagamento:'pago' as const, dataPagamento, baixadoPorId:usuarioId };
    } catch(error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async saveLiberacaoAula(aulaId: string, alunoId: string, usuarioId: string, motivo: string, timestamp: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const aula = this.db.prepare('SELECT * FROM Aula WHERE id=?').get(aulaId) as unknown as Aula | undefined;
      const aluno = this.db.prepare('SELECT * FROM Aluno WHERE id=?').get(alunoId) as unknown as Aluno | undefined;
      validateCheckin(aula, aluno, { somenteNoDia: true });
      const old = this.db.prepare('SELECT * FROM LiberacaoAula WHERE aulaId=? AND alunoId=?').get(aulaId, alunoId) as unknown as LiberacaoAula | undefined;
      if (old) { this.db.exec('COMMIT'); return old; }
      assertPodeLiberar(this.contextoPlano(alunoId), alunoId, aulaId);
      const row = { id: randomUUID(), aulaId, alunoId, usuarioId, motivo, criadoEm: timestamp };
      this.insertRow('LiberacaoAula', row); this.db.exec('COMMIT'); return row;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async removeLiberacaoAula(aulaId: string, alunoId: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      if (this.db.prepare('SELECT id FROM CheckinAula WHERE aulaId=? AND alunoId=?').get(aulaId, alunoId) || this.db.prepare('SELECT id FROM PresencaAula WHERE aulaId=? AND alunoId=?').get(aulaId, alunoId)) throw new HttpError(409, 'Liberação com check-in ou chamada deve ser preservada.');
      const result = this.db.prepare('DELETE FROM LiberacaoAula WHERE aulaId=? AND alunoId=?').run(aulaId, alunoId);
      if (!result.changes) throw new HttpError(404, 'Liberação não encontrada.');
      this.db.exec('COMMIT');
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async saveFamilia(acao: AcaoFamiliar) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const aluno = this.db.prepare('SELECT * FROM Aluno WHERE id=?').get(acao.alunoId) as unknown as Aluno | undefined;
      const plano = planejarFamilia({aluno:aluno??null, usuarios:this.db.prepare('SELECT * FROM Usuario').all() as unknown as Usuario[], vinculos:this.db.prepare('SELECT * FROM ResponsavelAluno').all() as unknown as ResponsavelAluno[], alunos:this.db.prepare('SELECT * FROM Aluno').all() as unknown as Aluno[],faixas:this.db.prepare('SELECT * FROM FaixaGraduacao').all() as unknown as FaixaGraduacao[],graus:this.db.prepare('SELECT * FROM GrauFaixa').all() as unknown as GrauFaixa[],categorias:this.db.prepare('SELECT * FROM CategoriaGraduacao').all() as unknown as CategoriaGraduacao[]},acao);
      for(const item of plano.mutacoes){
        if(!item.update)this.insertRow(item.table,item.row);
        else { const keys=columns[item.table].filter(key=>key!=='id'&&key in item.row);const data=item.row as unknown as Record<string,unknown>;this.db.prepare('UPDATE "'+item.table+'" SET '+keys.map(key=>'"'+key+'"=?').join(',')+' WHERE id=?').run(...keys.map(key=>typeof data[key]==='boolean'?Number(data[key]):data[key]) as (string|number|null)[],item.row.id); }
      }
      for(const id of plano.revogarSessoes)this.db.prepare('DELETE FROM Sessao WHERE usuarioId=?').run(id);
      const evento = planejarEventoMatricula(aluno, plano.aluno, acao.timestamp);
      if (evento) this.insertRow('EventoMatricula', evento);
      if (acao.mensalidadeInicial) this.insertRow('Mensalidade', acao.mensalidadeInicial);
      this.db.exec('COMMIT');return {aluno:plano.aluno,usuarioId:plano.usuarioId};
    }catch(error){this.db.exec('ROLLBACK');throw error;}
  }
  async responderComunicado(id: string, usuarioId: string, resposta: NonNullable<ComunicadoAluno['resposta']>, timestamp: string) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const row=this.db.prepare('SELECT * FROM ComunicadoAluno WHERE id=? AND destinatarioId=?').get(id,usuarioId) as unknown as ComunicadoAluno | undefined;
      const usuario=this.db.prepare('SELECT * FROM Usuario WHERE id=?').get(usuarioId) as unknown as Usuario | undefined;
      if(!row||!usuario||usuario.perfil==='admin')throw new HttpError(404,'Comunicado não encontrado.');
      const aluno=this.db.prepare('SELECT * FROM Aluno WHERE id=?').get(row.alunoId) as unknown as Aluno;
      if(aluno.situacao!=='ativo'||(usuario.perfil==='aluno'&&usuario.alunoId!==aluno.id))throw new HttpError(403,'Cadastro indisponível.');
      assertAcessoPortal(aluno,this.db.prepare('SELECT * FROM ResponsavelAluno WHERE alunoId=?').all(aluno.id) as unknown as ResponsavelAluno[],usuario);
      if(row.resposta&&row.resposta!==resposta)throw new HttpError(409,'Este comunicado já recebeu outra resposta.');
      if(!row.resposta){this.db.prepare('UPDATE ComunicadoAluno SET resposta=?,respondidoEm=? WHERE id=?').run(resposta,timestamp,id);row.resposta=resposta;row.respondidoEm=timestamp;}
      this.db.exec('COMMIT');return row;
    }catch(error){this.db.exec('ROLLBACK');throw error;}
  }
  async savePerfilAluno(usuarioId: string, sessaoId: string, input: PerfilBasicoAluno, senhaHashVerificada?: string) {
    if(!sessaoId)throw new HttpError(401,'Sua sessão terminou. Entre novamente.');
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const usuario=this.db.prepare('SELECT * FROM Usuario WHERE id=?').get(usuarioId) as unknown as Usuario | undefined;
      const aluno=usuario?.alunoId?this.db.prepare('SELECT * FROM Aluno WHERE id=?').get(usuario.alunoId) as unknown as Aluno | undefined:undefined;
      const sessao=this.db.prepare('SELECT * FROM Sessao WHERE id=?').get(sessaoId) as unknown as Sessao | undefined;
      const plano=planejarPerfilAluno(usuario??null,aluno??null,sessao??null,input,this.db.prepare('SELECT * FROM Usuario').all() as unknown as Usuario[],this.db.prepare('SELECT * FROM Aluno').all() as unknown as Aluno[],senhaHashVerificada);
      this.db.prepare('UPDATE Aluno SET nome=?,telefone=?,email=? WHERE id=?').run(plano.aluno.nome,plano.aluno.telefone,plano.aluno.email,plano.aluno.id);
      this.db.prepare('UPDATE Usuario SET nome=?,email=?,conviteHash=?,conviteExpiraEm=? WHERE id=?').run(plano.usuario.nome,plano.usuario.email,plano.usuario.conviteHash,plano.usuario.conviteExpiraEm,usuarioId);
      if(plano.emailMudou)this.db.prepare('DELETE FROM Sessao WHERE usuarioId=? AND id<>?').run(usuarioId,sessaoId);
      if(plano.evento)this.insertRow('EventoAcessoAluno',plano.evento);
      this.db.exec('COMMIT');return this.decode('Aluno',plano.aluno);
    }catch(error){this.db.exec('ROLLBACK');throw error;}
  }
  private contextoEvolucaoSync():ContextoEvolucao {
    const rows=<K extends Table>(table:K)=>this.db.prepare(`SELECT * FROM "${table}"`).all().map(row=>this.decode(table,row));
    return {categorias:rows('CategoriaGraduacao'),alunos:rows('Aluno'),faixas:rows('FaixaGraduacao'),graus:rows('GrauFaixa'),regras:rows('RegraGraduacao'),estados:rows('EstadoGraduacao'),eventos:rows('EventoGraduacao'),aulas:rows('Aula'),chamada:rows('PresencaAula'),usuarios:rows('Usuario'),vinculos:rows('ResponsavelAluno')};
  }
  async saveRegraGraduacao(faixaId:string,body:unknown,timestamp:string){
    this.db.exec('BEGIN IMMEDIATE');try{
      const ctx=this.contextoEvolucaoSync(),plano=planejarRegra(ctx,faixaId,body,timestamp);
      for(const g of plano.graus)this.insertRow('GrauFaixa',g);
      if(ctx.regras.some(r=>r.id===plano.row.id)){
        const keys=columns.RegraGraduacao.filter(k=>k!=='id'),r=plano.row as unknown as Record<string,string|number|null>;
        this.db.prepare('UPDATE RegraGraduacao SET '+keys.map(k=>'"'+k+'"=?').join(',')+' WHERE id=?').run(...keys.map(k=>r[k]),plano.row.id);
      }else this.insertRow('RegraGraduacao',plano.row);
      this.db.exec('COMMIT');return plano.row;
    }catch(error){this.db.exec('ROLLBACK');throw error;}
  }
  async saveEvolucaoGraduacao(alunoId:string,autorId:string,input:EntradaEvolucao,timestamp:string){
    this.db.exec('BEGIN IMMEDIATE');try{
      const ctx=this.contextoEvolucaoSync(),plano=planejarEvolucao(ctx,alunoId,autorId,input,timestamp);
      if(plano.novoGrau)this.insertRow('GrauFaixa',plano.novoGrau);
      if(plano.aluno)this.db.prepare('UPDATE Aluno SET faixa=?,faixaId=?,grauId=? WHERE id=?').run(plano.aluno.faixa,plano.aluno.faixaId!,plano.aluno.grauId??null,alunoId);
      if(plano.estado){if(ctx.estados.some(e=>e.id===plano.estado!.id)){const keys=columns.EstadoGraduacao.filter(k=>k!=='id'),r=plano.estado as unknown as Record<string,string|number>;this.db.prepare('UPDATE EstadoGraduacao SET '+keys.map(k=>'"'+k+'"=?').join(',')+' WHERE id=?').run(...keys.map(k=>r[k]),plano.estado.id);}else this.insertRow('EstadoGraduacao',plano.estado);}
      if(plano.evento)this.insertRow('EventoGraduacao',plano.evento);
      this.db.exec('COMMIT');
    }catch(error){this.db.exec('ROLLBACK');throw error;}
  }
  async saveCatalogoGraduacao(acao: AcaoGraduacao) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const ctx=this.contextoEvolucaoSync();
      acao=ordenarCadastro(acao,ctx.faixas,ctx.categorias??[]);
      const old=validarCatalogo(acao,ctx.faixas,ctx.graus,ctx.alunos,ctx.categorias,ctx.regras,ctx.estados,ctx.eventos);
      if(acao.tipo==='excluir'){
        if(acao.tabela==='FaixaGraduacao')this.db.prepare('DELETE FROM GrauFaixa WHERE faixaId=?').run(acao.id);
        this.db.prepare('DELETE FROM "'+acao.tabela+'" WHERE id=?').run(acao.id);
      } else {
        const tabela=acao.tipo==='categoria'?'CategoriaGraduacao':acao.tipo==='faixa'?'FaixaGraduacao':'GrauFaixa';
        if(acao.create)this.insertRow(tabela,acao.row);else this.updateRow(tabela,acao.row.id,acao.row);
        if(acao.tipo==='faixa'&&old&&old.nome!==acao.row.nome)this.db.prepare('UPDATE Aluno SET faixa=?,faixaId=? WHERE faixaId=? OR (faixaId IS NULL AND faixa=?)').run(acao.row.nome,acao.row.id,acao.row.id,old.nome);
        if(acao.tipo==='faixa'&&acao.create)for(let numero=0;numero<=(acao.row.limiteGraus??0);numero++)this.insertRow('GrauFaixa',{id:randomUUID(),faixaId:acao.row.id,numero,situacao:'ativo',criadoEm:acao.row.criadoEm,atualizadoEm:acao.row.atualizadoEm});
      }
      this.db.exec('COMMIT');
    }catch(error){this.db.exec('ROLLBACK');throw error;}
  }
  async saveArquivoAluno(id:string,autorId:string,arquivar:boolean){
    this.db.exec('BEGIN IMMEDIATE');
    try{
      const aluno=this.db.prepare('SELECT * FROM Aluno WHERE id=?').get(id) as unknown as Aluno|undefined;
      if(!aluno)throw new HttpError(404,'Aluno não encontrado.');
      const anterior=this.db.prepare("SELECT tipo,criadoEm FROM EventoAcessoAluno WHERE alunoId=? AND tipo IN ('cadastro_arquivado','cadastro_restaurado') ORDER BY criadoEm DESC LIMIT 1").get(id);
      const arquivado=anterior?.tipo==='cadastro_arquivado';
      if(arquivar===arquivado){this.db.exec('COMMIT');return;}
      const timestamp=new Date(Math.max(Date.now(),Date.parse(String(anterior?.criadoEm??''))+1||0)).toISOString();
      this.db.prepare("UPDATE Aluno SET situacao='inativo' WHERE id=?").run(id);
      const evento=planejarEventoMatricula(aluno,{...aluno,situacao:'inativo'},timestamp);if(evento)this.insertRow('EventoMatricula',evento);
      if(arquivar){
        this.db.prepare('DELETE FROM Sessao WHERE usuarioId IN (SELECT id FROM Usuario WHERE alunoId=?)').run(id);
        this.db.prepare('UPDATE Usuario SET conviteHash=NULL,conviteExpiraEm=NULL WHERE alunoId=?').run(id);
        this.db.prepare("UPDATE Usuario SET desativadoEm=? WHERE alunoId=? AND perfil='professor'").run(timestamp,id);
      }
      this.insertRow('EventoAcessoAluno',{id:randomUUID(),alunoId:id,usuarioId:autorId,tipo:arquivar?'cadastro_arquivado':'cadastro_restaurado',detalhes:'Histórico preservado; cadastro inativo.',criadoEm:timestamp});
      this.db.exec('COMMIT');
    }catch(error){this.db.exec('ROLLBACK');throw error;}
  }
  async saveCadastroAluno(aluno: Aluno, create: boolean) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const old=this.db.prepare('SELECT * FROM Aluno WHERE id=?').get(aluno.id) as unknown as Aluno | undefined;
      if(!create&&!old)throw new HttpError(404,'Aluno não encontrado.');
      const arquivo=this.db.prepare("SELECT tipo FROM EventoAcessoAluno WHERE alunoId=? AND tipo IN ('cadastro_arquivado','cadastro_restaurado') ORDER BY criadoEm DESC LIMIT 1").get(aluno.id);
      if(arquivo?.tipo==='cadastro_arquivado')throw new HttpError(409,'Restaure o cadastro arquivado antes de editar.');
      const dados=create?aluno:{...aluno,bolsista:aluno.bolsista??Boolean(old!.bolsista),faixa:old!.faixa,faixaId:old!.faixaId,grauId:old!.grauId};
      const row={...dados,...graduacaoValida(dados,this.db.prepare('SELECT * FROM FaixaGraduacao').all() as unknown as FaixaGraduacao[],this.db.prepare('SELECT * FROM GrauFaixa').all() as unknown as GrauFaixa[],old,this.db.prepare('SELECT * FROM CategoriaGraduacao').all() as unknown as CategoriaGraduacao[])};
      if(create)this.insertRow('Aluno',row);
      else {const keys=columns.Aluno.filter(k=>k!=='id'&&k in row),data=row as unknown as Record<string,unknown>;this.db.prepare('UPDATE Aluno SET '+keys.map(k=>'"'+k+'"=?').join(',')+' WHERE id=?').run(...keys.map(k=>typeof data[k]==='boolean'?Number(data[k]):data[k]) as (string|number|null)[],row.id);}
      const evento = planejarEventoMatricula(old, row, new Date().toISOString());
      if (evento) this.insertRow('EventoMatricula', evento);
      this.db.exec('COMMIT');return this.decode('Aluno',row);
    }catch(error){this.db.exec('ROLLBACK');throw error;}
  }
  async saveNovosAlunos(registros: NovaMatricula[]) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const faixas = this.db.prepare('SELECT * FROM FaixaGraduacao').all() as unknown as FaixaGraduacao[];
      const graus = this.db.prepare('SELECT * FROM GrauFaixa').all() as unknown as GrauFaixa[];
      const categorias = this.db.prepare('SELECT * FROM CategoriaGraduacao').all() as unknown as CategoriaGraduacao[];
      const alunos = registros.map(({aluno,mensalidade}) => {
        const row={...aluno,...graduacaoValida(aluno,faixas,graus,null,categorias)};
        this.insertRow('Aluno',row);
        const evento = planejarEventoMatricula(undefined,row,row.criadoEm);
        if (evento) this.insertRow('EventoMatricula',evento);
        if (mensalidade) this.insertRow('Mensalidade',mensalidade);
        return this.decode('Aluno',row);
      });
      this.db.exec('COMMIT');
      return alunos;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
  async resumoMatriculas(ano: number, hoje: string) {
    this.db.exec('BEGIN');
    try {
      const alunos = this.db.prepare('SELECT id, dataMatricula, situacao FROM Aluno').all() as Pick<Aluno, 'id' | 'dataMatricula' | 'situacao'>[];
      const eventos = this.db.prepare('SELECT referenciaAluno, tipo, dataEvento FROM EventoMatricula').all() as Pick<EventoMatricula, 'referenciaAluno' | 'tipo' | 'dataEvento'>[];
      const resumo = resumirMatriculas(ano, alunos, eventos, hoje);
      this.db.exec('COMMIT');
      return resumo;
    } catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  async close() { this.db.close(); }
}

async function contextoPlanoPrisma(client: Prisma.TransactionClient, alunoId: string): Promise<ContextoPlano> {
  const [plano, aulas, checkins, chamada, antigas, liberacoes, debitos] = await Promise.all([
    client.planoAluno.findUnique({ where: { alunoId } }), client.aula.findMany(), client.checkinAula.findMany({ where: { alunoId } }),
    client.presencaAula.findMany({ where: { alunoId } }), client.presenca.findMany({ where: { alunoId } }), client.liberacaoAula.findMany({ where: { alunoId } }),
    client.debitoAula.findMany({ where: { alunoId } }),
  ]);
  return { plano, aulas: aulas as Aula[], checkins, chamada, antigas, liberacoes, debitos:debitos as DebitoAula[] };
}
type Delegate = {
  findMany(args?: unknown): Promise<unknown[]>;
  findUnique(args: unknown): Promise<unknown>;
  create(args: unknown): Promise<unknown>;
  update(args: unknown): Promise<unknown>;
  delete(args: unknown): Promise<unknown>;
};
async function sincronizarSaldoPrisma(client: Prisma.TransactionClient, alunoId: string, limiteMensal?: number | null) {
  const [aluno] = await client.$queryRaw<Aluno[]>`SELECT * FROM "Aluno" WHERE id=${alunoId}::uuid FOR UPDATE`;
  if (!aluno) throw new HttpError(404, 'Aluno não encontrado.');
  if (limiteMensal !== undefined) aluno.limiteAulasMensal = limiteMensal;
  const [aulas, checkins, debitos] = await Promise.all([client.aula.findMany(), client.checkinAula.findMany({ where: { alunoId } }), client.debitoAula.findMany({ where: { alunoId } })]);
  const saldo = saldoMensal(aluno, aulas as Aula[], checkins, undefined, debitos as DebitoAula[]);
  await client.aluno.update({ where: { id: alunoId }, data: camposSaldo(saldo) });
  return saldo;
}
export class PrismaRepository implements Repository {
  kind = 'supabase' as const;
  async saveCienciaAniversariantes(row:CienciaAniversariantes){await this.client.cienciaAniversariantes.upsert({where:{id:row.id},create:row,update:{}});}
  async saveAniversarios(row:ConfiguracaoAniversario){return this.client.configuracaoAniversario.upsert({where:{id:row.id},create:row,update:row});}
  async reservarAniversario(row:DisparoAniversario){return (await this.client.disparoAniversario.createMany({data:row,skipDuplicates:true})).count===1;}
  async saveCobranca(row: ConfiguracaoCobranca) {
    return this.client.configuracaoCobranca.upsert({where:{id:row.id},create:row,update:row});
  }
  async reservarDisparo(row: DisparoMensalidade) {
    return (await this.client.disparoMensalidade.createMany({data:row,skipDuplicates:true})).count === 1;
  }
  async mensalidadesParaLembrete(data: string, alunoIds: string[], agendado = false, preVencimento?: string) {
    if (agendado) return this.client.mensalidade.findMany({where:{OR:[{dataVencimento:{lte:data}},...(preVencimento?[{dataVencimento:preVencimento}]:[])],dataPagamento:null,alunoId:{in:alunoIds}},orderBy:[{dataVencimento:'asc'},{id:'asc'}]});
    return this.client.mensalidade.findMany({
      where: { dataVencimento: data, dataPagamento: null, alunoId: { in: alunoIds }, lembrete: null },
      orderBy: { id: 'asc' },
    });
  }
  async reservarLembrete(registro: LembreteMensalidade) {
    return (await this.client.lembreteMensalidade.createMany({ data: registro, skipDuplicates: true })).count === 1;
  }
  private client: PrismaClient;
  constructor(url: string) { this.client = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) }); }
  async saveComunicadoEquipe(input:EnvioEquipe,autorId:string,timestamp:string){
    return this.client.$transaction(async client=>{
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192501)`;
      const anterior=await client.loteComunicado.findUnique({where:{id:input.id}});
      const [alunos,usuarios,vinculos]=await Promise.all([client.aluno.findMany(),client.usuario.findMany(),client.responsavelAluno.findMany()]);
      const plano=planejarEnvioEquipe({alunos:alunos as Aluno[],usuarios:usuarios as Usuario[],vinculos:vinculos as ResponsavelAluno[]},input,autorId,timestamp,anterior as LoteComunicado|null);
      if(plano.novo){await client.loteComunicado.create({data:plano.lote});await client.comunicadoAluno.createMany({data:plano.comunicados});await client.entregaComunicado.createMany({data:plano.entregas});}
      return plano.lote;
    });
  }
  async excluirComunicado(id: string, alunoId: string) {
    await this.client.$transaction(async client => {
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192501)`;
      const comunicado = await client.comunicadoAluno.findFirst({where:{id, alunoId, tipo:'aviso'},select:{id:true}});
      if (!comunicado) throw new HttpError(404, 'Comunicado não encontrado.');
      await client.entregaComunicado.deleteMany({where:{comunicadoId:id}});
      await client.comunicadoAluno.delete({where:{id}});
    });
  }
  async excluirComunicadoEquipe(id: string) {
    await this.client.$transaction(async client => {
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192501)`;
      const lote = await client.loteComunicado.findFirst({where:{id,tipo:'aviso'},select:{id:true}});
      if (!lote) throw new HttpError(404, 'Comunicado não encontrado.');
      const entregas = await client.entregaComunicado.findMany({where:{loteId:id},select:{comunicadoId:true}});
      await client.entregaComunicado.deleteMany({where:{loteId:id}});
      await client.comunicadoAluno.deleteMany({where:{id:{in:entregas.map(entrega=>entrega.comunicadoId)}}});
      await client.loteComunicado.delete({where:{id}});
    });
  }
  async saveFotoPerfil(foto:FotoPerfil){await this.client.fotoPerfil.upsert({where:{id:foto.id},create:foto,update:{imagem:foto.imagem,atualizadoEm:foto.atualizadoEm}});}
  async saveConfiguracaoTecnicas(row:ConfiguracaoTecnicas){
    return this.client.$transaction(async client => {
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192501)`;
      const salvo = await client.configuracaoTecnicas.upsert({where:{id:row.id},create:row,update:row});
      await this.emitirAvisosTecnicasPrisma(client, today(), row.atualizadoEm);
      return salvo;
    });
  }
  async saveVideoTecnica(row: VideoTecnica, autorId: string, criar: boolean) {
    return this.client.$transaction(async client => {
      // Mesmo lock dos comunicados: publicação, processamento e exclusão não se intercalam.
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192501)`;
      const anterior = await client.videoTecnica.findUnique({where:{id:row.id}});
      if (!criar && !anterior) throw new HttpError(404, 'Vídeo não encontrado.');
      const salvo = criar
        ? await client.videoTecnica.create({data:row})
        : await client.videoTecnica.update({where:{id:row.id},data:row});
      if (row.publicado && !anterior?.publicado) {
        await client.$executeRaw`
          INSERT INTO "NotificacaoTecnica" ("videoId", "autorId", "criadoEm")
          VALUES (${row.id}::uuid, ${autorId}::uuid, ${row.atualizadoEm})
          ON CONFLICT ("videoId") DO UPDATE SET "autorId"=EXCLUDED."autorId"
          WHERE "NotificacaoTecnica"."processadoEm" IS NULL`;
      }
      await this.emitirAvisosTecnicasPrisma(client, today(), row.atualizadoEm);
      return salvo as VideoTecnica;
    });
  }
  private async emitirAvisosTecnicasPrisma(client: Prisma.TransactionClient, hoje: string, timestamp: string) {
    const config = await client.configuracaoTecnicas.findUnique({where:{id:'principal'}});
    if (!config?.ativa) return;
    const pendentes = await client.notificacaoTecnica.findMany({
      where:{processadoEm:null,video:{publicado:true,semana:{lte:hoje}}},
      include:{video:true}, orderBy:[{video:{semana:'asc'}},{videoId:'asc'}],
    });
    if (!pendentes.length) return;
    const [alunos, usuarios, vinculos] = await Promise.all([
      client.aluno.findMany(), client.usuario.findMany(), client.responsavelAluno.findMany(),
    ]);
    for (const pendente of pendentes) {
      const plano = planejarAvisoTecnica({alunos:alunos as Aluno[],usuarios:usuarios as Usuario[],vinculos:vinculos as ResponsavelAluno[]}, pendente.video as VideoTecnica, pendente.autorId, timestamp);
      if (plano) {
        await client.loteComunicado.create({data:plano.lote});
        await client.comunicadoAluno.createMany({data:plano.comunicados});
        await client.entregaComunicado.createMany({data:plano.entregas});
      }
      await client.notificacaoTecnica.update({where:{videoId:pendente.videoId},data:{processadoEm:timestamp}});
    }
  }
  async processarComunicadosTecnicas(hoje: string, timestamp: string) {
    await this.client.$transaction(async client => {
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192501)`;
      await this.emitirAvisosTecnicasPrisma(client, hoje, timestamp);
    });
  }
  async saveAcessoTecnicas(row:AcessoTecnicas){return this.client.acessoTecnicas.upsert({where:{id:row.id},create:row,update:row});}
  private delegate(table: Table): Delegate { const name = table[0].toLowerCase() + table.slice(1); return (this.client as unknown as Record<string, Delegate>)[name]; }
  async list<K extends Table>(table: K) { return (await this.delegate(table).findMany() as Tables[K][]).map(row=>limparSaldoNulo(semMarcadorAgenda(row))); }
  async listarTrocasFaixa(alunoId: string) {
    return await this.client.eventoGraduacao.findMany({
      where: { alunoId, tipo: { in: ['faixa', 'ajuste'] } },
      orderBy: [{ versaoEstado: 'desc' }, { criadoEm: 'desc' }, { id: 'desc' }],
    }) as EventoGraduacao[];
  }
  async get<K extends Table>(table: K, id: string) { return limparSaldoNulo(semMarcadorAgenda(await this.delegate(table).findUnique({ where: { id } }) as Tables[K] | null)); }
  async insert<K extends Table>(table: K, row: Tables[K]) { return limparSaldoNulo(semMarcadorAgenda(await this.delegate(table).create({ data: row }) as Tables[K])); }
  async update<K extends Table>(table: K, id: string, row: Partial<Tables[K]>) { return limparSaldoNulo(semMarcadorAgenda(await this.delegate(table).update({ where: { id }, data: {...row,...(table==='Aula'&&('titulo' in row||'professor' in row)?{automatica:false}:{})} }) as Tables[K])); }
  async salvarMensalidade(alteracao: AlteracaoMensalidade) {
    return this.client.$transaction(async client => {
      const atual = alteracao.tipo === 'criar' ? undefined : (await client.$queryRaw<Mensalidade[]>`SELECT * FROM "Mensalidade" WHERE id=${alteracao.id}::uuid FOR UPDATE`)[0];
      if (alteracao.tipo !== 'criar' && !atual) throw new HttpError(404, 'Registro não encontrado.');
      const dados = alteracao.tipo === 'criar' ? alteracao.registro : alteracao.dados;
      const alunoId = 'alunoId' in dados ? dados.alunoId : atual!.alunoId;
      const [aluno] = await client.$queryRaw<Aluno[]>`SELECT bolsista, "dataMatricula" FROM "Aluno" WHERE id=${alunoId}::uuid FOR UPDATE`;
      validarMensalidade(aluno, 'competencia' in dados ? dados.competencia : undefined);
      return alteracao.tipo === 'criar' ? client.mensalidade.create({ data: alteracao.registro })
        : client.mensalidade.update({ where: { id: alteracao.id }, data: alteracao.dados });
    });
  }
  async remove(table: Table, id: string) {
    if (table === 'Sessao') { await this.client.sessao.deleteMany({ where: { id } }); return; }
    await this.delegate(table).delete({ where: { id } });
  }
  async saveTurma(turma: Turma, horarios: HorarioTurma[], alunos: AlunoTurma[], create: boolean, agenda?: {inicio:string;fim:string;timestamp:string}) {
    await this.client.$transaction(async client => {
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192504)`;
      if (create) await client.turma.create({ data: turma });
      else await client.turma.update({ where: { id: turma.id }, data: turma });
      await client.horarioTurma.deleteMany({ where: { turmaId: turma.id } });
      await client.alunoTurma.deleteMany({ where: { turmaId: turma.id } });
      if (horarios.length) await client.horarioTurma.createMany({ data: horarios });
      if (alunos.length) await client.alunoTurma.createMany({ data: alunos });
      if(agenda)await this.sincronizarAgendaPrisma(client,agenda.inicio,agenda.fim,agenda.timestamp);
    },{timeout:30000,maxWait:10000});
  }
  async removeTurma(id: string, agenda?: {inicio:string;fim:string;timestamp:string}) {
    await this.client.$transaction(async client => {
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192504)`;
      await client.horarioTurma.deleteMany({ where: { turmaId: id } });
      await client.alunoTurma.deleteMany({ where: { turmaId: id } });
      await client.turma.delete({ where: { id } });
      if(agenda)await this.sincronizarAgendaPrisma(client,agenda.inicio,agenda.fim,agenda.timestamp);
    },{timeout:30000,maxWait:10000});
  }
  async createAula(aula: Aula, alunos: AulaAlunoPrevisto[]) {
    await this.client.$transaction(async client => {
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192504)`;
      await client.aula.create({ data: aula });
      await client.aulaProfessor.create({ data: { id: randomUUID(), aulaId: aula.id, nome: aula.professor, ordem: 0 } });
      if (alunos.length) await client.aulaAlunoPrevisto.createMany({ data: alunos });
    });
  }
  private async sincronizarAgendaPrisma(client:Prisma.TransactionClient,inicio:string,fim:string,timestamp:string){
      const aulas=await client.$queryRaw<AulaAutomatica[]>`SELECT * FROM "Aula" WHERE "dataAula">=${inicio} ORDER BY id FOR UPDATE`;
      const [turmas,horarios,vinculos,alunos,checkins,chamada,liberacoes,debitos]=await Promise.all([
        client.turma.findMany(),client.horarioTurma.findMany(),client.alunoTurma.findMany(),client.aluno.findMany(),
        client.checkinAula.findMany({select:{aulaId:true}}),client.presencaAula.findMany({select:{aulaId:true}}),client.liberacaoAula.findMany({select:{aulaId:true}}),client.debitoAula.findMany({select:{aulaId:true}}),
      ]);
      const protegidas=new Set([...checkins,...chamada,...liberacoes,...debitos].map(r=>r.aulaId));
      const plano=planejarAgenda({aulas,turmas:turmas as Turma[],horarios,vinculos,alunos:alunos as Aluno[],protegidas},inicio,fim,timestamp);
      if(plano.criar.length){
        await client.aula.createMany({data:plano.criar.map(i=>({...i.aula,automatica:true}))});
        await client.aulaProfessor.createMany({data:plano.criar.map(i=>({id:randomUUID(),aulaId:i.aula.id,nome:i.aula.professor,ordem:0}))});
        const previstos=plano.criar.flatMap(i=>i.alunos);
        if(previstos.length)await client.aulaAlunoPrevisto.createMany({data:previstos});
      }
      for(const item of plano.atualizar){
        await client.aula.update({where:{id:item.id},data:item.dados});
        await client.aulaProfessor.deleteMany({where:{aulaId:item.id}});
        await client.aulaProfessor.create({data:{id:randomUUID(),aulaId:item.id,nome:item.dados.professor,ordem:0}});
      }
      if(plano.cancelar.length)await client.aula.updateMany({where:{id:{in:plano.cancelar}},data:{situacao:'cancelada',motivoCancelamento:MOTIVO_GRADE,canceladaEm:timestamp}});
  }
  async sincronizarAgendaGrade(inicio:string,fim:string,timestamp:string){
    await this.client.$transaction(async client=>{
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192504)`;
      await this.sincronizarAgendaPrisma(client,inicio,fim,timestamp);
    },{timeout:30000,maxWait:10000});
  }
  async deleteAulaPersonalizada(id: string) {
    await this.client.$transaction(async client => {
      await client.$queryRaw`SELECT id FROM "Aula" WHERE id=${id}::uuid FOR UPDATE`;
      const aula = await client.aula.findUnique({ where: { id }, select: {
        origem: true, _count: { select: { chamada: true, checkins: true, liberacoes: true, debitos: true } },
      } });
      if (!aula) throw new HttpError(404, 'Aula não encontrada.');
      if (aula.origem !== 'extra') throw new HttpError(409, 'Aulas da grade devem ser canceladas na agenda.');
      if (Object.values(aula._count).some(Boolean)) throw new HttpError(409, 'Esta aula já tem registros de participação ou cobrança. Use o cancelamento quando estiver disponível.');
      await client.aulaAlunoPrevisto.deleteMany({ where: { aulaId: id } });
      await client.aula.delete({ where: { id } });
    });
  }
  async saveProfessoresAula(aulaId: string, nomes: string[]) {
    await this.client.$transaction(async client => {
      const rows = await client.$queryRaw`SELECT id FROM "Aula" WHERE id=${aulaId}::uuid FOR UPDATE`;
      if (!(rows as unknown[]).length) throw new HttpError(404, 'Aula não encontrada.');
      await client.aulaProfessor.deleteMany({ where: { aulaId } });
      await client.aulaProfessor.createMany({ data: nomes.map((nome, ordem) => ({ id: randomUUID(), aulaId, nome, ordem })) });
      await client.aula.update({ where: { id: aulaId }, data: { professor: nomes.join(' · ') } });
      await client.$executeRaw`UPDATE "Aula" SET automatica=false WHERE id=${aulaId}::uuid`;
    });
  }
  async cancelAula(id: string, motivo: string, timestamp: string) {
    await this.client.$transaction(async client => {
      await client.$queryRaw`SELECT id FROM "Aula" WHERE id=${id}::uuid FOR UPDATE`;
      assertSemChamada(Boolean(await client.presencaAula.findFirst({ where: { aulaId: id }, select: { id: true } })));
      await client.aula.updateMany({ where: { id, situacao: 'agendada' }, data: { situacao: 'cancelada', motivoCancelamento: motivo, canceladaEm: timestamp, automatica:false } });
      await client.debitoAula.updateMany({ where: { aulaId:id, statusPagamento:'pendente', canceladoEm:null }, data:{statusPagamento:'cancelado',canceladoEm:timestamp,motivoCancelamento:motivo} });
      await client.debitoAula.updateMany({ where: { aulaId:id,canceladoEm:null }, data:{canceladoEm:timestamp,motivoCancelamento:motivo} });
      const checkins = await client.checkinAula.findMany({ where: { aulaId: id }, orderBy: { alunoId: 'asc' } });
      for (const item of checkins) await sincronizarSaldoPrisma(client, item.alunoId);
    });
  }
  async savePresencaAula(aulaId: string, alunoId: string, presente: boolean, timestamp: string) {
    return this.client.$transaction(async client => {
      const [aula] = await client.$queryRaw<Aula[]>`SELECT * FROM "Aula" WHERE id=${aulaId}::uuid FOR UPDATE`;
      validateAulaChamada(aula ?? null);
      const [aluno] = await client.$queryRaw<Aluno[]>`SELECT * FROM "Aluno" WHERE id=${alunoId}::uuid FOR UPDATE`;
      const existing = await client.presencaAula.findUnique({ where: { aulaId_alunoId: { aulaId, alunoId } } });
      validateAlunoChamada(aluno ?? null, aula.dataAula, Boolean(existing));
      const registro = existing ? await client.presencaAula.update({ where: { id: existing.id }, data: { presente, atualizadoEm: timestamp } })
        : await client.presencaAula.create({ data: { id: randomUUID(), aulaId, alunoId, nome: aluno.nome, presente, criadoEm: timestamp, atualizadoEm: timestamp } });
      return { registro, created: !existing };
    });
  }
  async confirmarCheckins(aulaId: string, checkinIds: string[], timestamp: string) {
    return this.client.$transaction(async client => {
      const [aula] = await client.$queryRaw<Aula[]>`SELECT * FROM "Aula" WHERE id=${aulaId}::uuid FOR UPDATE`;
      validateAulaChamada(aula ?? null);
      const alunos = await client.$queryRaw<Array<{ id: string; nome: string }>>`
        SELECT aluno.id, aluno.nome FROM "CheckinAula" AS checkin
        JOIN "Aluno" AS aluno ON aluno.id = checkin."alunoId"
        LEFT JOIN "PresencaAula" AS chamada ON chamada."aulaId" = checkin."aulaId" AND chamada."alunoId" = aluno.id
        WHERE checkin.id IN (${Prisma.join(checkinIds.map(id => Prisma.sql`${id}::uuid`))})
          AND checkin."aulaId" = ${aulaId}::uuid AND chamada.id IS NULL
          AND aluno.situacao = 'ativo' AND aluno."dataMatricula" <= ${aula.dataAula}
        ORDER BY aluno.id FOR UPDATE OF aluno
      `;
      const { count } = await client.presencaAula.createMany({
        data: alunos.map(aluno => ({
          id: randomUUID(), aulaId, alunoId: aluno.id, nome: aluno.nome,
          presente: true, criadoEm: timestamp, atualizadoEm: timestamp,
        })),
      });
      return count;
    });
  }
  async removePresencaAula(aulaId: string, alunoId: string) {
    await this.client.$transaction(async client => {
      const [aula] = await client.$queryRaw<Aula[]>`SELECT * FROM "Aula" WHERE id=${aulaId}::uuid FOR UPDATE`;
      validateAulaChamada(aula ?? null);
      await client.$queryRaw`SELECT id FROM "Aluno" WHERE id=${alunoId}::uuid FOR UPDATE`;
      const result = await client.presencaAula.deleteMany({ where: { aulaId, alunoId } });
      if (!result.count) throw new HttpError(404, 'Marcação não encontrada. Atualize a chamada.');
    });
  }
  async activateUsuario(id: string, conviteHash: string, senhaHash: string, timestamp: string) {
    return this.client.$transaction(async client => {
      const usuario=await client.usuario.findUnique({where:{id}});
      if(!usuario||!usuarioHabilitado(usuario as Usuario,await client.aluno.findMany() as Aluno[],await client.responsavelAluno.findMany() as ResponsavelAluno[]))return false;
      const result = await client.usuario.updateMany({ where: { id, senhaHash: null, conviteHash, conviteExpiraEm: { gt: timestamp } }, data: { senhaHash, conviteHash: null, conviteExpiraEm: null } });
      if (result.count) await client.sessao.deleteMany({ where: { usuarioId: id } });
      return result.count === 1;
    });
  }
  async reservarRecuperacao(email: string, hash: string, agora: string) {
    return this.client.$transaction(async client => {
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192501)`;
      const usuario = await client.usuario.findUnique({where:{email}}) as Usuario | null;
      if (!credencialRecuperavel(usuario) || !usuarioHabilitado(usuario, await client.aluno.findMany() as Aluno[], await client.responsavelAluno.findMany() as ResponsavelAluno[])) return false;
      const anterior = await client.recuperacaoSenha.findUnique({where:{id:usuario.id}});
      if (pedidoRecente(anterior, agora)) return false;
      const pedido = novoPedidoRecuperacao(usuario, hash, agora);
      await client.recuperacaoSenha.upsert({where:{id:usuario.id},create:pedido,update:pedido});
      return true;
    });
  }
  async validarRecuperacao(hash: string, agora: string) {
    const pedido = await this.client.recuperacaoSenha.findUnique({where:{tokenHash:hash},include:{usuario:true}});
    return !!pedido && pedido.expiraEm > agora && credencialDoPedido(pedido, pedido.usuario as Usuario);
  }
  async redefinirSenha(hash: string, senhaHash: string, agora: string) {
    return this.client.$transaction(async client => {
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192501)`;
      const pedido = await client.recuperacaoSenha.findUnique({where:{tokenHash:hash},include:{usuario:true}});
      if (!pedido || pedido.expiraEm <= agora) return false;
      const usuario = pedido.usuario as Usuario;
      if (!credencialDoPedido(pedido, usuario)
        || !usuarioHabilitado(usuario, await client.aluno.findMany() as Aluno[], await client.responsavelAluno.findMany() as ResponsavelAluno[])) return false;
      const updated = await client.usuario.updateMany({where:{id:usuario.id,email:pedido.email,senhaHash:usuario.senhaHash},data:{senhaHash,conviteHash:null,conviteExpiraEm:null}});
      if (!updated.count) return false;
      await client.sessao.deleteMany({where:{usuarioId:usuario.id}});
      await client.recuperacaoSenha.delete({where:{id:usuario.id}});
      return true;
    });
  }
  async saveCheckin(aulaId: string, alunoId: string, timestamp: string, ator?: Pick<UsuarioView,'id'|'perfil'>) {
    return this.client.$transaction(async client => {
      const [aula] = await client.$queryRaw<Aula[]>`SELECT * FROM "Aula" WHERE id=${aulaId}::uuid FOR UPDATE`;
      const [aluno] = await client.$queryRaw<Aluno[]>`SELECT * FROM "Aluno" WHERE id=${alunoId}::uuid FOR UPDATE`;
      validateCheckin(aula, aluno);
      assertAcessoPortal(aluno, await client.responsavelAluno.findMany({where:{alunoId}}) as ResponsavelAluno[], ator, true);
      const politica = await client.configuracaoCobranca.findUnique({where:{id:'principal'}});
      if (!aluno!.bolsista) assertFinanceiroRegular(await client.mensalidade.findMany({ where: { alunoId } }), alunoId, today(), politica?.diasBloqueio ?? 1, politica?.mensagemBloqueio);
      const existing = await client.checkinAula.findUnique({ where: { aulaId_alunoId: { aulaId, alunoId } } });
      if (existing) return existing;
      if (await client.presencaAula.findUnique({ where: { aulaId_alunoId: { aulaId, alunoId } } })) throw new HttpError(409, 'Esta aula já foi avaliada pelo responsável.');
      const contexto = await contextoPlanoPrisma(client, alunoId);
      assertDebitosEmDia(contexto.debitos ?? [],alunoId);
      const adicional = contexto.debitos?.some(item => item.aulaId === aulaId && adicionalAtivo(item));
      if (!adicional) {
        assertSaldoMensal(saldoMensal(aluno, contexto.aulas, contexto.checkins, aula.dataAula, contexto.debitos));
        assertCotaCheckin(contexto, alunoId, aula);
      }
      const checkin = await client.checkinAula.create({ data: { id: randomUUID(), aulaId, alunoId, nome: aluno.nome, criadoEm: timestamp } });
      await sincronizarSaldoPrisma(client, alunoId);
      return checkin;
    });
  }
  async cancelCheckin(aulaId: string, alunoId: string, checkinId: string, ator: Pick<UsuarioView, 'id'|'perfil'>) {
    await this.client.$transaction(async client => {
      const [aula] = await client.$queryRaw<Aula[]>`SELECT * FROM "Aula" WHERE id=${aulaId}::uuid FOR UPDATE`;
      const [aluno] = await client.$queryRaw<Aluno[]>`SELECT * FROM "Aluno" WHERE id=${alunoId}::uuid FOR UPDATE`;
      validateCheckin(aula, aluno);
      assertAcessoPortal(aluno, await client.responsavelAluno.findMany({ where: { alunoId } }) as ResponsavelAluno[], ator, true);
      if (!await client.checkinAula.findUnique({ where: { id: checkinId, aulaId, alunoId } })) return;
      if (await client.presencaAula.findUnique({ where: { aulaId_alunoId: { aulaId, alunoId } } })) {
        throw new HttpError(409, 'O professor já marcou a chamada desta aula.');
      }
      await client.checkinAula.delete({ where: { id: checkinId } });
      await sincronizarSaldoPrisma(client, alunoId);
    });
  }
  async removeCheckin(aulaId: string, alunoId: string, timestamp: string) {
    await this.client.$transaction(async client => {
      const [aula] = await client.$queryRaw<Aula[]>`SELECT * FROM "Aula" WHERE id=${aulaId}::uuid FOR UPDATE`;
      validateAulaChamada(aula ?? null);
      await client.$queryRaw`SELECT id FROM "Aluno" WHERE id=${alunoId}::uuid FOR UPDATE`;
      const checkin = await client.checkinAula.findUnique({ where: { aulaId_alunoId: { aulaId, alunoId } } });
      if (!checkin) return;
      await client.presencaAula.upsert({ where: { aulaId_alunoId: { aulaId, alunoId } },
        create: { id: randomUUID(), aulaId, alunoId, nome: checkin.nome, presente: false, criadoEm: timestamp, atualizadoEm: timestamp },
        update: { presente: false, atualizadoEm: timestamp } });
      await client.checkinAula.delete({ where: { id: checkin.id } });
      await sincronizarSaldoPrisma(client, alunoId);
    });
  }
  async savePlanoAluno(alunoId: string, input: Pick<PlanoAluno, 'nome' | 'limiteSemanal'>, timestamp: string) {
    return this.client.$transaction(async client => {
      const rows = await client.$queryRaw<Aluno[]>`SELECT * FROM "Aluno" WHERE id=${alunoId}::uuid FOR UPDATE`;
      if (!rows.length) throw new HttpError(404, 'Aluno não encontrado.');
      return client.planoAluno.upsert({ where: { alunoId }, create: { id: randomUUID(), alunoId, ...input, criadoEm: timestamp, atualizadoEm: timestamp }, update: { ...input, atualizadoEm: timestamp } });
    });
  }
  async saveSaldoMensalAluno(alunoId: string, limiteMensal: number | null) {
    return this.client.$transaction(client => sincronizarSaldoPrisma(client, alunoId, limiteMensal));
  }
  async savePreferenciasAcademia(exibirControlePlanos:boolean,usuarioId:string,timestamp:string,mensagemAniversario?:string|null){
    const data={exibirControlePlanos,atualizadoEm:timestamp,atualizadoPorId:usuarioId,...(mensagemAniversario===undefined?{}:{mensagemAniversario})};
    return this.client.preferenciasAcademia.upsert({where:{id:'principal'},create:{id:'principal',...data},update:data});
  }
  async saveConfiguracaoAdicionais(input: CondicoesAulaAdicional, usuarioId: string, timestamp: string) {
    const data = { ...input, atualizadoPorId:usuarioId, atualizadoEm:timestamp };
    return this.client.configuracaoAcademia.upsert({where:{id:'principal'},create:{id:'principal',...data},update:data});
  }
  async confirmarAulaAdicional(alunoId: string, aulaId: string, aceite: AceiteAulaAdicional, timestamp: string, ator?: Pick<UsuarioView,'id'|'perfil'>) {
    return this.client.$transaction(async client => {
      const [aula] = await client.$queryRaw<Aula[]>`SELECT * FROM "Aula" WHERE id=${aulaId}::uuid FOR UPDATE`;
      const [aluno] = await client.$queryRaw<Aluno[]>`SELECT * FROM "Aluno" WHERE id=${alunoId}::uuid FOR UPDATE`;
      if (!aluno || aluno.situacao !== 'ativo') throw new HttpError(403,'Cadastro indisponível.');
      assertAcessoPortal(aluno, await client.responsavelAluno.findMany({where:{alunoId}}) as ResponsavelAluno[], ator);
      const existing = await client.debitoAula.findUnique({where:{alunoId_aulaId:{alunoId,aulaId}}});
      if (existing) {if(!adicionalAtivo(existing as DebitoAula))throw new HttpError(409,'A reserva desta aula foi cancelada.');return existing as DebitoAula;}
      const politica = await client.configuracaoCobranca.findUnique({where:{id:'principal'}});
      if (!aluno.bolsista) assertFinanceiroRegular(await client.mensalidade.findMany({where:{alunoId}}),alunoId,today(),politica?.diasBloqueio ?? 1,politica?.mensagemBloqueio);
      if(await client.presencaAula.findUnique({where:{aulaId_alunoId:{aulaId,alunoId}}}))throw new HttpError(409,'Esta aula já foi avaliada pelo responsável.');
      const contexto = await contextoPlanoPrisma(client,alunoId), config = await client.configuracaoAcademia.findUnique({where:{id:'principal'}});
      const debito = novoDebito(aluno,aula,contexto.aulas,contexto.checkins,contexto.debitos ?? [],config ?? condicoesPadrao,aceite,timestamp);
      return await client.debitoAula.create({data:debito}) as DebitoAula;
    });
  }
  async baixarDebito(id: string, usuarioId: string, dataPagamento: string) {
    return this.client.$transaction(async client => {
      const [row] = await client.$queryRaw<DebitoAula[]>`SELECT * FROM "DebitoAula" WHERE id=${id}::uuid FOR UPDATE`;
      if(!row)throw new HttpError(404,'Débito não encontrado.');
      if(row.statusPagamento==='pago')return row;
      if(!adicionalAtivo(row))throw new HttpError(409,'O débito desta aula foi cancelado.');
      validarDataBaixa(row,dataPagamento);
      return await client.debitoAula.update({where:{id},data:{statusPagamento:'pago',dataPagamento,baixadoPorId:usuarioId}}) as DebitoAula;
    });
  }
  async saveLiberacaoAula(aulaId: string, alunoId: string, usuarioId: string, motivo: string, timestamp: string) {
    return this.client.$transaction(async client => {
      const [aula] = await client.$queryRaw<Aula[]>`SELECT * FROM "Aula" WHERE id=${aulaId}::uuid FOR UPDATE`;
      const [aluno] = await client.$queryRaw<Aluno[]>`SELECT * FROM "Aluno" WHERE id=${alunoId}::uuid FOR UPDATE`;
      validateCheckin(aula, aluno, { somenteNoDia: true });
      const old = await client.liberacaoAula.findUnique({ where: { aulaId_alunoId: { aulaId, alunoId } } });
      if (old) return old;
      assertPodeLiberar(await contextoPlanoPrisma(client, alunoId), alunoId, aulaId);
      return client.liberacaoAula.create({ data: { id: randomUUID(), aulaId, alunoId, usuarioId, motivo, criadoEm: timestamp } });
    });
  }
  async removeLiberacaoAula(aulaId: string, alunoId: string) {
    await this.client.$transaction(async client => {
      await client.$queryRaw`SELECT id FROM "Aula" WHERE id=${aulaId}::uuid FOR UPDATE`;
      await client.$queryRaw`SELECT id FROM "Aluno" WHERE id=${alunoId}::uuid FOR UPDATE`;
      if (await client.checkinAula.findUnique({ where: { aulaId_alunoId: { aulaId, alunoId } } }) || await client.presencaAula.findUnique({ where: { aulaId_alunoId: { aulaId, alunoId } } })) throw new HttpError(409, 'Liberação com check-in ou chamada deve ser preservada.');
      const result = await client.liberacaoAula.deleteMany({ where: { aulaId, alunoId } });
      if (!result.count) throw new HttpError(404, 'Liberação não encontrada.');
    });
  }
  async saveFamilia(acao: AcaoFamiliar) {
    return this.client.$transaction(async client=>{
      // Serializa alterações familiares, inclusive quando irmãos compartilham o mesmo e-mail de responsável.
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192501)`;
      const [aluno]=await client.$queryRaw<Aluno[]>`SELECT * FROM "Aluno" WHERE id=${acao.alunoId}::uuid FOR UPDATE`;
      const [usuarios,vinculos,alunos]=await Promise.all([client.usuario.findMany(),client.responsavelAluno.findMany(),client.aluno.findMany()]);
      const plano=planejarFamilia({aluno:aluno??null,usuarios:usuarios as Usuario[],vinculos:vinculos as ResponsavelAluno[],alunos:alunos as Aluno[],faixas:await client.faixaGraduacao.findMany() as FaixaGraduacao[],graus:await client.grauFaixa.findMany() as GrauFaixa[],categorias:await client.categoriaGraduacao.findMany() as CategoriaGraduacao[]},acao);
      for(const item of plano.mutacoes){const delegate=(client as unknown as Record<string,Delegate>)[item.table[0].toLowerCase()+item.table.slice(1)];if(item.update)await delegate.update({where:{id:item.row.id},data:item.row});else await delegate.create({data:item.row});}
      if(plano.revogarSessoes.length)await client.sessao.deleteMany({where:{usuarioId:{in:plano.revogarSessoes}}});
      const evento = planejarEventoMatricula(aluno, plano.aluno, acao.timestamp);
      if (evento) await client.eventoMatricula.create({ data: evento });
      if (acao.mensalidadeInicial) await client.mensalidade.create({data:acao.mensalidadeInicial});
      return {aluno:plano.aluno,usuarioId:plano.usuarioId};
    });
  }
  async responderComunicado(id: string, usuarioId: string, resposta: NonNullable<ComunicadoAluno['resposta']>, timestamp: string) {
    return this.client.$transaction(async client=>{
      const [row]=await client.$queryRaw<ComunicadoAluno[]>`SELECT * FROM "ComunicadoAluno" WHERE id=${id}::uuid AND "destinatarioId"=${usuarioId}::uuid FOR UPDATE`;
      const usuario=await client.usuario.findUnique({where:{id:usuarioId}});
      if(!row||!usuario||usuario.perfil==='admin')throw new HttpError(404,'Comunicado não encontrado.');
      const [aluno]=await client.$queryRaw<Aluno[]>`SELECT * FROM "Aluno" WHERE id=${row.alunoId}::uuid FOR UPDATE`;
      if(aluno.situacao!=='ativo'||(usuario.perfil==='aluno'&&usuario.alunoId!==aluno.id))throw new HttpError(403,'Cadastro indisponível.');
      assertAcessoPortal(aluno,await client.responsavelAluno.findMany({where:{alunoId:aluno.id}}) as ResponsavelAluno[],usuario as Usuario);
      if(row.resposta){if(row.resposta!==resposta)throw new HttpError(409,'Este comunicado já recebeu outra resposta.');return row;}
      return await client.comunicadoAluno.update({where:{id},data:{resposta,respondidoEm:timestamp}}) as ComunicadoAluno;
    });
  }
  async savePerfilAluno(usuarioId: string, sessaoId: string, input: PerfilBasicoAluno, senhaHashVerificada?: string) {
    if(!sessaoId)throw new HttpError(401,'Sua sessão terminou. Entre novamente.');
    return this.client.$transaction(async client=>{
      const inicial=await client.usuario.findUnique({where:{id:usuarioId}});
      const [aluno]=inicial?.alunoId?await client.$queryRaw<Aluno[]>`SELECT * FROM "Aluno" WHERE id=${inicial.alunoId}::uuid FOR UPDATE`:[];
      const [usuario]=await client.$queryRaw<Usuario[]>`SELECT * FROM "Usuario" WHERE id=${usuarioId}::uuid FOR UPDATE`;
      const sessao=await client.sessao.findUnique({where:{id:sessaoId}});
      const [usuarios,alunos]=await Promise.all([client.usuario.findMany(),client.aluno.findMany()]);
      const plano=planejarPerfilAluno(usuario??null,aluno??null,sessao,input,usuarios as Usuario[],alunos as Aluno[],senhaHashVerificada);
      await client.aluno.update({where:{id:plano.aluno.id},data:{nome:plano.aluno.nome,telefone:plano.aluno.telefone,email:plano.aluno.email}});
      await client.usuario.update({where:{id:usuarioId},data:{nome:plano.usuario.nome,email:plano.usuario.email,conviteHash:plano.usuario.conviteHash,conviteExpiraEm:plano.usuario.conviteExpiraEm}});
      if(plano.emailMudou)await client.sessao.deleteMany({where:{usuarioId,id:{not:sessaoId}}});
      if(plano.evento)await client.eventoAcessoAluno.create({data:plano.evento});
      return limparSaldoNulo(plano.aluno);
    });
  }
  async saveRegraGraduacao(faixaId:string,body:unknown,timestamp:string){
    return this.client.$transaction(async client=>{
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192502)`;
      const ctx=await contextoEvolucao({list:async<K extends Table>(table:K)=>(await (client as unknown as Record<string,Delegate>)[table[0].toLowerCase()+table.slice(1)].findMany()) as Tables[K][]});
      const plano=planejarRegra(ctx,faixaId,body,timestamp);
      if(plano.graus.length)await client.grauFaixa.createMany({data:plano.graus});
      return await client.regraGraduacao.upsert({where:{id:plano.row.id},create:plano.row,update:plano.row}) as RegraGraduacao;
    });
  }
  async saveEvolucaoGraduacao(alunoId:string,autorId:string,input:EntradaEvolucao,timestamp:string){
    await this.client.$transaction(async client=>{
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192502)`;
      await client.$queryRaw`SELECT id FROM "Aluno" WHERE id=${alunoId}::uuid FOR UPDATE`;
      const ctx=await contextoEvolucao({list:async<K extends Table>(table:K)=>(await (client as unknown as Record<string,Delegate>)[table[0].toLowerCase()+table.slice(1)].findMany()) as Tables[K][]});
      const plano=planejarEvolucao(ctx,alunoId,autorId,input,timestamp);
      if(plano.novoGrau)await client.grauFaixa.create({data:plano.novoGrau});
      if(plano.aluno)await client.aluno.update({where:{id:alunoId},data:{faixa:plano.aluno.faixa,faixaId:plano.aluno.faixaId,grauId:plano.aluno.grauId}});
      if(plano.estado)await client.estadoGraduacao.upsert({where:{alunoId},create:plano.estado,update:plano.estado});
      if(plano.evento)await client.eventoGraduacao.create({data:plano.evento});
    });
  }
  async saveCatalogoGraduacao(acao: AcaoGraduacao) {
    await this.client.$transaction(async client=>{
      await client.$executeRaw`SELECT pg_advisory_xact_lock(74192502)`;
      const ctx=await contextoEvolucao({list:async<K extends Table>(table:K)=>(await (client as unknown as Record<string,Delegate>)[table[0].toLowerCase()+table.slice(1)].findMany()) as Tables[K][]});
      acao=ordenarCadastro(acao,ctx.faixas,ctx.categorias??[]);
      const old=validarCatalogo(acao,ctx.faixas,ctx.graus,ctx.alunos,ctx.categorias,ctx.regras,ctx.estados,ctx.eventos);
      const tabela=acao.tipo==='excluir'?acao.tabela:acao.tipo==='categoria'?'CategoriaGraduacao':acao.tipo==='faixa'?'FaixaGraduacao':'GrauFaixa';
      const d=(client as unknown as Record<string,Delegate>)[tabela[0].toLowerCase()+tabela.slice(1)];
      if(acao.tipo==='excluir'){
        if(acao.tabela==='FaixaGraduacao')await client.grauFaixa.deleteMany({where:{faixaId:acao.id}});
        await d.delete({where:{id:acao.id}});
      } else {
        if(acao.create)await d.create({data:acao.row});else await d.update({where:{id:acao.row.id},data:acao.row});
        if(acao.tipo==='faixa'&&old&&old.nome!==acao.row.nome)await client.aluno.updateMany({where:{OR:[{faixaId:acao.row.id},{faixaId:null,faixa:old.nome}]},data:{faixa:acao.row.nome,faixaId:acao.row.id}});
        if(acao.tipo==='faixa'&&acao.create){const row=acao.row;await client.grauFaixa.createMany({data:Array.from({length:(row.limiteGraus??0)+1},(_,numero)=>({id:randomUUID(),faixaId:row.id,numero,situacao:'ativo',criadoEm:row.criadoEm,atualizadoEm:row.atualizadoEm}))});}
      }
    });
  }
  async saveArquivoAluno(id:string,autorId:string,arquivar:boolean){
    await this.client.$transaction(async client=>{
      const [aluno]=await client.$queryRaw<Aluno[]>`SELECT * FROM "Aluno" WHERE id=${id}::uuid FOR UPDATE`;
      if(!aluno)throw new HttpError(404,'Aluno não encontrado.');
      const anterior=await client.eventoAcessoAluno.findFirst({where:{alunoId:id,tipo:{in:['cadastro_arquivado','cadastro_restaurado']}},orderBy:{criadoEm:'desc'}});
      if(arquivar===(anterior?.tipo==='cadastro_arquivado'))return;
      const timestamp=new Date(Math.max(Date.now(),Date.parse(anterior?.criadoEm??'')+1||0)).toISOString();
      await client.aluno.update({where:{id},data:{situacao:'inativo'}});
      const evento=planejarEventoMatricula(aluno,{...aluno,situacao:'inativo'},timestamp);if(evento)await client.eventoMatricula.create({data:evento});
      if(arquivar){
        const usuarios=await client.usuario.findMany({where:{alunoId:id},select:{id:true}});
        await client.sessao.deleteMany({where:{usuarioId:{in:usuarios.map(u=>u.id)}}});
        await client.usuario.updateMany({where:{alunoId:id},data:{conviteHash:null,conviteExpiraEm:null}});
        await client.usuario.updateMany({where:{alunoId:id,perfil:'professor'},data:{desativadoEm:timestamp}});
      }
      await client.eventoAcessoAluno.create({data:{id:randomUUID(),alunoId:id,usuarioId:autorId,tipo:arquivar?'cadastro_arquivado':'cadastro_restaurado',detalhes:'Histórico preservado; cadastro inativo.',criadoEm:timestamp}});
    });
  }
  async saveCadastroAluno(aluno: Aluno, create: boolean) {
    return this.client.$transaction(async client=>{
      const [old]=await client.$queryRaw<Aluno[]>`SELECT * FROM "Aluno" WHERE id=${aluno.id}::uuid FOR UPDATE`;
      if(!create&&!old)throw new HttpError(404,'Aluno não encontrado.');
      const arquivo=await client.eventoAcessoAluno.findFirst({where:{alunoId:aluno.id,tipo:{in:['cadastro_arquivado','cadastro_restaurado']}},orderBy:{criadoEm:'desc'}});
      if(arquivo?.tipo==='cadastro_arquivado')throw new HttpError(409,'Restaure o cadastro arquivado antes de editar.');
      const [faixas,graus]=await Promise.all([client.faixaGraduacao.findMany(),client.grauFaixa.findMany()]);
      const dados=create?aluno:{...aluno,bolsista:aluno.bolsista??old!.bolsista,faixa:old!.faixa,faixaId:old!.faixaId,grauId:old!.grauId};const row={...dados,...graduacaoValida(dados,faixas as FaixaGraduacao[],graus as GrauFaixa[],old,await client.categoriaGraduacao.findMany() as CategoriaGraduacao[])};
      const salvo = limparSaldoNulo(await (create?client.aluno.create({data:row}):client.aluno.update({where:{id:row.id},data:row})) as Aluno);
      const evento = planejarEventoMatricula(old, salvo, new Date().toISOString());
      if (evento) await client.eventoMatricula.create({ data: evento });
      return salvo;
    });
  }
  async saveNovosAlunos(registros: NovaMatricula[]) {
    return this.client.$transaction(async client => {
      const [faixas,graus,categorias] = await Promise.all([client.faixaGraduacao.findMany(),client.grauFaixa.findMany(),client.categoriaGraduacao.findMany()]);
      const novos = registros.map(({aluno}) => ({...aluno,...graduacaoValida(aluno,faixas as FaixaGraduacao[],graus as GrauFaixa[],null,categorias as CategoriaGraduacao[])}));
      const salvos = await client.aluno.createManyAndReturn({data:novos});
      const eventos = salvos.flatMap(row => {
        const evento=planejarEventoMatricula(undefined,row as Aluno,row.criadoEm);
        return evento ? [evento] : [];
      });
      const mensalidades = registros.flatMap(({mensalidade}) => mensalidade ? [mensalidade] : []);
      if (eventos.length) await client.eventoMatricula.createMany({data:eventos});
      if (mensalidades.length) await client.mensalidade.createMany({data:mensalidades});
      return salvos.map(row => limparSaldoNulo(row as Aluno));
    });
  }

  async resumoMatriculas(ano: number, hoje: string) {
    return this.client.$transaction(async client => {
      const [alunos, eventos] = await Promise.all([
        client.aluno.findMany({ select: { id: true, dataMatricula: true, situacao: true } }),
        client.eventoMatricula.findMany({ select: { referenciaAluno: true, tipo: true, dataEvento: true } }),
      ]);
      return resumirMatriculas(ano, alunos as Pick<Aluno, 'id' | 'dataMatricula' | 'situacao'>[], eventos as Pick<EventoMatricula, 'referenciaAluno' | 'tipo' | 'dataEvento'>[], hoje);
    }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  }
  async close() { await this.client.$disconnect(); }
}
export function createRepository(): Repository { return process.env.DATABASE_URL ? new PrismaRepository(process.env.DATABASE_URL) : new SqliteRepository(); }
