import { DatabaseSync } from 'node:sqlite';
import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

export interface SqliteMigration { version: number; name: string; sql: string; rebuildForeignKeys?: boolean }
export interface MigrationResult { version: number; applied: number[]; backupPath: string | null }

export const sqliteMigrations: readonly SqliteMigration[] = [
  { version: 1, name: '001_initial', sql: readFileSync(new URL('./migrations/001_initial.sql', import.meta.url), 'utf8') },
  { version: 2, name: '002_turmas', sql: readFileSync(new URL('./migrations/002_turmas.sql', import.meta.url), 'utf8') },
  { version: 3, name: '003_aulas', sql: readFileSync(new URL('./migrations/003_aulas.sql', import.meta.url), 'utf8') },
  { version: 4, name: '004_chamada', sql: readFileSync(new URL('./migrations/004_chamada.sql', import.meta.url), 'utf8') },
  { version: 5, name: '005_acesso_aluno', sql: readFileSync(new URL('./migrations/005_acesso_aluno.sql', import.meta.url), 'utf8') },
  { version: 6, name: '006_planos', sql: readFileSync(new URL('./migrations/006_planos.sql', import.meta.url), 'utf8') },
  { version: 7, name: '007_saldo_mensal', sql: readFileSync(new URL('./migrations/007_saldo_mensal.sql', import.meta.url), 'utf8') },
  { version: 8, name: '008_debitos_aulas', sql: readFileSync(new URL('./migrations/008_debitos_aulas.sql', import.meta.url), 'utf8') },
  { version: 9, name: '009_responsaveis', sql: readFileSync(new URL('./migrations/009_responsaveis.sql', import.meta.url), 'utf8'), rebuildForeignKeys: true },
  { version: 10, name: '010_graduacoes', sql: readFileSync(new URL('./migrations/010_graduacoes.sql', import.meta.url), 'utf8') },
  { version: 11, name: '011_professores_aula', sql: readFileSync(new URL('./migrations/011_professores_aula.sql', import.meta.url), 'utf8') },
  { version: 12, name: '012_evolucao_graduacao', sql: readFileSync(new URL('./migrations/012_evolucao_graduacao.sql', import.meta.url), 'utf8') },
  { version: 13, name: '013_faixas_padrao', sql: readFileSync(new URL('./migrations/013_faixas_padrao.sql', import.meta.url), 'utf8') },
  { version: 14, name: '014_categorias_faixa', sql: readFileSync(new URL('./migrations/014_categorias_faixa.sql', import.meta.url), 'utf8') },
  { version: 15, name: '015_preferencias_academia', sql: readFileSync(new URL('./migrations/015_preferencias_academia.sql', import.meta.url), 'utf8') },
  { version: 16, name: '016_comunicados_equipe', sql: readFileSync(new URL('./migrations/016_comunicados_equipe.sql', import.meta.url), 'utf8') },
  { version: 17, name: '017_fotos_perfil', sql: readFileSync(new URL('./migrations/017_fotos_perfil.sql', import.meta.url), 'utf8') },
  { version: 18, name: '018_tecnicas', sql: readFileSync(new URL('./migrations/018_tecnicas.sql', import.meta.url), 'utf8') },
  { version: 19, name: '019_recuperacao_senha', sql: readFileSync(new URL('./migrations/019_recuperacao_senha.sql', import.meta.url), 'utf8') },
  { version: 20, name: '020_bolsistas', sql: readFileSync(new URL('./migrations/020_bolsistas.sql', import.meta.url), 'utf8') },
  { version: 21, name: '021_cidade_treino', sql: readFileSync(new URL('./migrations/021_cidade_treino.sql', import.meta.url), 'utf8') },
  { version: 22, name: '022_notificacoes_tecnicas', sql: readFileSync(new URL('./migrations/022_notificacoes_tecnicas.sql', import.meta.url), 'utf8') },
  { version: 23, name: '023_agenda_automatica', sql: readFileSync(new URL('./migrations/023_agenda_automatica.sql', import.meta.url), 'utf8') },
  { version: 24, name: '024_movimentacao_matriculas', sql: readFileSync(new URL('./migrations/024_movimentacao_matriculas.sql', import.meta.url), 'utf8') },
  { version: 25, name: '025_graduacao_personalizavel', sql: readFileSync(new URL('./migrations/025_graduacao_personalizavel.sql', import.meta.url), 'utf8') },
  { version: 26, name: '026_aparencia_faixas', sql: readFileSync(new URL('./migrations/026_aparencia_faixas.sql', import.meta.url), 'utf8') },
  { version: 27, name: '027_mensagem_aniversario', sql: readFileSync(new URL('./migrations/027_mensagem_aniversario.sql', import.meta.url), 'utf8') },
  { version: 28, name: '028_lembretes_mensalidade', sql: readFileSync(new URL('./migrations/028_lembretes_mensalidade.sql', import.meta.url), 'utf8') },
  { version: 29, name: '029_professores', sql: readFileSync(new URL('./migrations/029_professores.sql', import.meta.url), 'utf8'), rebuildForeignKeys: true },
  { version: 30, name: '030_professor_aluno', sql: readFileSync(new URL('./migrations/030_professor_aluno.sql', import.meta.url), 'utf8'), rebuildForeignKeys: true },
  { version: 31, name: '031_configuracao_cobranca', sql: readFileSync(new URL('./migrations/031_configuracao_cobranca.sql', import.meta.url), 'utf8') },
  { version: 32, name: '032_whatsapp_aniversarios', sql: readFileSync(new URL('./migrations/032_whatsapp_aniversarios.sql', import.meta.url), 'utf8') },
  { version: 33, name: '033_pre_vencimento', sql: readFileSync(new URL('./migrations/033_pre_vencimento.sql', import.meta.url), 'utf8') },
  { version: 34, name: '034_ciencia_aniversariantes', sql: readFileSync(new URL('./migrations/034_ciencia_aniversariantes.sql', import.meta.url), 'utf8') },
  { version: 35, name: '035_permissoes_instrutor', sql: readFileSync(new URL('./migrations/035_permissoes_instrutor.sql', import.meta.url), 'utf8') },
];

const checksum = (sql: string) => createHash('sha256').update(sql.replace(/\r\n/g, '\n').trim()).digest('hex');
const quote = (identifier: string) => '"' + identifier.replaceAll('"', '""') + '"';

function structure(db: DatabaseSync, table: string) {
  const columns = db.prepare(`PRAGMA table_info(${quote(table)})`).all().map(row => ({
    name: row.name, type: row.type, notnull: row.notnull, default: row.dflt_value, pk: row.pk,
  }));
  const foreignKeys = db.prepare(`PRAGMA foreign_key_list(${quote(table)})`).all().map(row =>
    JSON.stringify([row.table, row.from, row.to, row.on_update, row.on_delete]),
  ).sort();
  const uniqueKeys = db.prepare(`PRAGMA index_list(${quote(table)})`).all()
    .filter(row => row.unique === 1)
    .map(row => JSON.stringify(db.prepare(`PRAGMA index_info(${quote(String(row.name))})`).all().map(column => column.name)))
    .sort();
  return JSON.stringify({ columns, foreignKeys, uniqueKeys });
}

function assertKnownStructure(db: DatabaseSync, migrations: readonly SqliteMigration[]) {
  const expected = new DatabaseSync(':memory:');
  try {
    expected.exec('PRAGMA foreign_keys = ON');
    for (const migration of migrations) expected.exec(migration.sql);
    const tables = expected.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all();
    for (const { name } of tables) {
      if (structure(db, String(name)) !== structure(expected, String(name))) {
        throw new Error(`A tabela ${name} não corresponde às migrações conhecidas. É necessária uma migração explícita para essa estrutura; nenhum cadastro foi preenchido ou apagado automaticamente.`);
      }
    }
    if (db.prepare('PRAGMA foreign_key_check').all().length) {
      throw new Error('Existem vínculos inválidos no banco. Corrija-os antes de aplicar a migração.');
    }
  } finally { expected.close(); }
}

/** Aplica somente versões pendentes, em uma transação. Uma falha não marca a versão como aplicada. */
export function migrateSqlite(
  db: DatabaseSync,
  databasePath?: string,
  migrations: readonly SqliteMigration[] = sqliteMigrations,
): MigrationResult {
  if (!migrations.length || migrations.some((migration, index) => migration.version !== index + 1)) {
    throw new Error('As migrações SQLite devem ter versões consecutivas, iniciando em 1.');
  }
  const hasHistory = Boolean(db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='_tatame_migrations'").get());
  const history = hasHistory ? db.prepare('SELECT version, name, checksum FROM _tatame_migrations ORDER BY version').all() : [];
  for (let index = 0; index < history.length; index++) {
    const row = history[index];
    const migration = migrations[index];
    if (!migration || row.version !== migration.version || row.name !== migration.name || row.checksum !== checksum(migration.sql)) {
      throw new Error('O histórico SQLite diverge dos arquivos de migração. Preserve os arquivos já aplicados e use uma nova migração.');
    }
  }

  const pending = migrations.slice(history.length);
  let backupPath: string | null = null;
  if (pending.length && databasePath && databasePath !== ':memory:' && db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' LIMIT 1").get()) {
    const directory = join(dirname(resolve(databasePath)), 'backups');
    mkdirSync(directory, { recursive: true });
    backupPath = join(directory, `${basename(databasePath)}.antes-v${pending[0].version}-${randomUUID()}.sqlite`);
    // O próprio SQLite inclui dados ainda presentes no WAL em uma cópia consistente.
    db.prepare('VACUUM INTO ?').run(backupPath);
  }

  if (!pending.length) {
    assertKnownStructure(db, migrations);
    return { version: migrations.length, applied: [], backupPath };
  }

  // Rejeitar estrutura desconhecida antes de uma migração consultar colunas legadas.
  if (db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='Aluno'").get()) {
    assertKnownStructure(db, migrations.slice(0, Math.max(1, history.length)));
  }

  const restoreForeignKeys = pending.some(item => item.rebuildForeignKeys) && db.prepare('PRAGMA foreign_keys').get()?.foreign_keys === 1;
  if (restoreForeignKeys) db.exec('PRAGMA foreign_keys=OFF');
  let began = false;
  try {
    db.exec('BEGIN IMMEDIATE'); began = true;
    db.exec('CREATE TABLE IF NOT EXISTS _tatame_migrations (version INTEGER PRIMARY KEY, name TEXT NOT NULL, checksum TEXT NOT NULL, appliedAt TEXT NOT NULL)');
    for (const migration of pending) {
      db.exec(migration.sql);
      db.prepare('INSERT INTO _tatame_migrations (version, name, checksum, appliedAt) VALUES (?, ?, ?, ?)')
        .run(migration.version, migration.name, checksum(migration.sql), new Date().toISOString());
    }
    assertKnownStructure(db, migrations);
    db.exec('COMMIT');
  } catch (error) {
    if (began) db.exec('ROLLBACK');
    const message = error instanceof Error ? error.message : 'Falha desconhecida.';
    throw new Error(`Migração SQLite interrompida: ${message}${backupPath ? ` Cópia anterior preservada em: ${backupPath}` : ''}`, { cause: error });
  }
  finally { if (restoreForeignKeys) db.exec('PRAGMA foreign_keys=ON'); }
  return { version: migrations.length, applied: pending.map(migration => migration.version), backupPath };
}
