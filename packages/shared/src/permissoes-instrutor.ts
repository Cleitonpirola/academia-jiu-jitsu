export interface PermissoesInstrutor { alunos:boolean; graduacoes:boolean; treinos:boolean }
export const permissoesInstrutorPadrao:Readonly<PermissoesInstrutor> = Object.freeze({alunos:false,graduacoes:false,treinos:false});

export function lerPermissoesInstrutor(valor:unknown):PermissoesInstrutor {
  if(typeof valor==='string') { try { valor=JSON.parse(valor); } catch { return {...permissoesInstrutorPadrao}; } }
  const dados=valor&&typeof valor==='object'?valor as Record<string,unknown>:{};
  return {alunos:dados.alunos===true,graduacoes:dados.graduacoes===true,treinos:dados.treinos===true};
}
