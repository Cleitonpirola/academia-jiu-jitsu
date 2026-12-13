import {today} from './lib';

const dataIso = (data: string) => /^(\d{2})\/(\d{2})\/(\d{4})$/.test(data) ? data.split('/').reverse().join('-') : data;

export function lerAlunosDaPlanilha(texto: string, dataMatricula = today()) {
  const linhas = texto.replace(/^\uFEFF/,'').split(/\r?\n/).filter(linha=>linha.trim());
  const separar = (linha: string) => linha.split(linha.includes('\t') ? '\t' : ';').map(celula=>celula.trim());
  if (linhas.length && /^nome( completo)?$/i.test(separar(linhas[0])[0])) linhas.shift();
  if (linhas.length<1 || linhas.length>100) throw new Error('Cole de 1 a 100 alunos por vez.');
  return linhas.map((linha,indice)=>{
    const colunas = separar(linha);
    const [nome, email, telefone, nascimento, bolsa=''] = colunas;
    if (colunas.length<4 || colunas.length>5 || !nome || !email || !telefone || !nascimento) {
      throw new Error(`Aluno ${indice+1}. Preencha nome, e-mail, telefone e nascimento.`);
    }
    if (!/^(sim|n[aã]o)?$/i.test(bolsa)) throw new Error(`Aluno ${indice+1}. Na coluna Bolsista, use Sim ou Não.`);
    const dataNascimento = dataIso(nascimento);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dataNascimento)) throw new Error(`Aluno ${indice+1}. Use DD/MM/AAAA ou AAAA-MM-DD para o nascimento.`);
    return {nome,email,telefone,dataNascimento,dataMatricula,bolsista:/^sim$/i.test(bolsa)};
  });
}
