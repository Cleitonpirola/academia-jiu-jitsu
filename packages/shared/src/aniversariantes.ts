export type Aniversariante = {id:string;nome:string;dataAniversario:string};
export type PainelAniversariantes = {usuarioId:string;dia:string;inicio:string;fim:string;aniversariantes:Aniversariante[];ciente:boolean};
type Cadastro = {id:string;nome:string;dataNascimento:string;situacao:string};
export function semanaAniversariantes(dia:string) {
 const data=new Date(dia+'T00:00:00Z');
 const inicio=new Date(data);inicio.setUTCDate(data.getUTCDate()-data.getUTCDay());
 const fim=new Date(inicio);fim.setUTCDate(inicio.getUTCDate()+6);
 return {inicio:inicio.toISOString().slice(0,10),fim:fim.toISOString().slice(0,10)};
}
export function listarAniversariantes(alunos:readonly Cadastro[],inicio:string,fim=inicio):Aniversariante[] {
 const rows:Aniversariante[]=[];
 for(let data=new Date(inicio+'T00:00:00Z');data.toISOString().slice(0,10)<=fim;data.setUTCDate(data.getUTCDate()+1)){
  const dia=data.toISOString().slice(0,10);
  for(const aluno of alunos)if(aluno.situacao==='ativo'&&aluno.dataNascimento<=dia&&aluno.dataNascimento.slice(5)===dia.slice(5))rows.push({id:aluno.id,nome:aluno.nome,dataAniversario:dia});
 }
 return rows.sort((a,b)=>a.dataAniversario.localeCompare(b.dataAniversario)||a.nome.localeCompare(b.nome,'pt-BR')||a.id.localeCompare(b.id));
}
