import {test} from 'node:test';
import assert from 'node:assert/strict';
import {textoCobrancaValido,corpoModeloCobranca,preencherCobranca,dadosCobranca,marcadoresCobranca} from './modules/whatsapp/personalizacao-cobranca.js';
import {submeterModeloCobranca,nomeModeloCobranca} from './modules/whatsapp/modelos.js';
import {transporteMeta} from './modules/whatsapp/mensalidades.js';
const texto='Oi, {nome}! Sua mensalidade vence em {data}. Veja os detalhes no Tatame: {link}';
const cfg={versao:'v27.0',contaId:'123456789',telefoneId:'987654321',token:'ficticio',modelo:'legado',origemApp:'https://tatame.test'};
test('personalização usa primeiro nome e data brasileira, sem interpretar marcadores dentro do nome',()=>{
 const dados=dadosCobranca('  Ana {data} Souza ','2027-02-10',cfg.origemApp);
 assert.equal(preencherCobranca(texto,dados),'Oi, Ana! Sua mensalidade vence em 10/02/2027. Veja os detalhes no Tatame: https://tatame.test');
 assert.equal(preencherCobranca('{nome}: {link}',{...dados,nome:'{data}'}),'{data}: https://tatame.test');
 assert.equal(corpoModeloCobranca(texto),'Oi, {{1}}! Sua mensalidade vence em {{2}}. Veja os detalhes no Tatame: {{3}}');
 assert.equal(corpoModeloCobranca('Veja: {link}'),'Veja: {{1}}');
 for(const invalido of ['{nome}','{link} {valor}','{link} {nome} {nome}','{link} {data} {data}','{{link}}','{link} {link}'])assert.equal(textoCobrancaValido(invalido),false,invalido);
 assert.equal(textoCobrancaValido(texto),true);
});
test('Meta recebe exemplos e parâmetros na ordem de cada modelo; bloqueia envio sem personalização',async()=>{
 for(const modelo of [texto,'Oi, {nome}! Sua mensalidade vence hoje. Veja: {link}','Veja {link}, {nome}, vencimento {data}']){
  const chamadas:unknown[]=[];let criado=false;
  const request:typeof fetch=async(input,init)=>{
   if(String(input).endsWith('/messages')){chamadas.push(JSON.parse(String(init?.body)));return Response.json({messages:[{id:'wamid.teste'}]});}
   if(init?.method==='POST'){const body=JSON.parse(String(init.body));assert.equal(body.components[0].text,corpoModeloCobranca(modelo));assert.deepEqual(body.components[0].example.body_text,[marcadoresCobranca(modelo).map(c=>({nome:'Ana',data:'10/02/2027',link:cfg.origemApp})[c])]);criado=true;return Response.json({id:'12345'});}
   return Response.json({data:criado?[{name:nomeModeloCobranca(modelo),language:'pt_BR',status:'APPROVED',category:'UTILITY',components:[{type:'BODY',text:corpoModeloCobranca(modelo)}]}]:[]});
  };
  await submeterModeloCobranca(cfg,modelo,cfg.origemApp,request);
  const transporte=transporteMeta(cfg,request);
  assert.equal((await transporte.enviar('5511999999999','',false,modelo)).motivo,'personalizacao_ausente');assert.equal(chamadas.length,0);
  assert.equal((await transporte.enviar('5511999999999','',false,modelo,async()=>true,dadosCobranca('Bruno Lima','2027-03-15',cfg.origemApp))).situacao,'aceito');
  assert.deepEqual((chamadas[0] as any).template.components[0].parameters,marcadoresCobranca(modelo).map(c=>({type:'text',text:({nome:'Bruno',data:'15/03/2027',link:cfg.origemApp})[c]})));
 }
});
