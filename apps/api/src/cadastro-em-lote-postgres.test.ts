import {it} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {PGLiteSocketServer} from '@electric-sql/pglite-socket';
import {PrismaRepository} from './repository.js';
import {today} from './domain.js';
import {ADMIN_INICIAL_ID} from './modules/auth/routes.js';

it('PostgreSQL aplica a preferência e cadastra o lote e a cobrança em uma transação', {timeout:90000}, async t => {
  const db=await PGlite.create();
  let limpar=()=>db.close();
  t.after(()=>limpar());
  await db.exec('CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE TABLE "_prisma_migrations" (id TEXT PRIMARY KEY);');
  const base=new URL('../../../prisma/migrations/',import.meta.url);
  for(const nome of readdirSync(base).filter(item=>/^\d/.test(item)).sort()) {
    await db.exec(readFileSync(new URL(`${nome}/migration.sql`,base),'utf8'));
  }
  const servidor=new PGLiteSocketServer({db,host:'127.0.0.1',port:0,maxConnections:1});
  await servidor.start();
  const repo=new PrismaRepository(`postgresql://postgres@${servidor.getServerConn()}/postgres`);
  limpar=async()=>{await repo.close();await servidor.stop();await db.close();};
  const criadoEm=new Date().toISOString(), dataMatricula=today();
  await repo.insert('Usuario',{id:ADMIN_INICIAL_ID,nome:'Professor fictício',email:'professor@teste.invalid',perfil:'admin',alunoId:null,senhaHash:null,conviteHash:null,conviteExpiraEm:null,criadoEm});
  const mensagem='Parabéns, {nome}!';
  await repo.savePreferenciasAcademia(true,ADMIN_INICIAL_ID,criadoEm,mensagem);
  assert.equal((await repo.savePreferenciasAcademia(false,ADMIN_INICIAL_ID,criadoEm)).mensagemAniversario,mensagem);
  const faixa=(await repo.list('FaixaGraduacao')).find(item=>item.nome==='Adulto Faixa Branca')!;
  const aluno={id:randomUUID(),nome:'Aluno fictício',email:'pagante@teste.invalid',telefone:'11900000000',dataNascimento:'2000-01-01',dataMatricula,faixa:faixa.nome,situacao:'ativo' as const,criadoEm};
  const mensalidade={id:randomUUID(),alunoId:aluno.id,competencia:dataMatricula.slice(0,7),valorCentavos:30000,dataVencimento:dataMatricula,dataPagamento:null,criadoEm};
  await repo.saveNovosAlunos([{aluno,mensalidade},{aluno:{...aluno,id:randomUUID(),email:'bolsista@teste.invalid',bolsista:true}}]);
  assert.equal((await repo.list('Aluno')).length,2);
  assert.equal((await repo.list('Mensalidade'))[0].valorCentavos,30000);
  await assert.rejects(repo.saveNovosAlunos([{aluno:{...aluno,id:randomUUID(),email:'rollback@teste.invalid'}},{aluno:{...aluno,id:randomUUID()}}]));
  assert.equal((await repo.list('Aluno')).length,2);
});
