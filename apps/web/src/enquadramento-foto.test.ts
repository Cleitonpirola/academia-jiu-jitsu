import {it} from 'node:test';
import assert from 'node:assert/strict';
import {ajusteInicial,retanguloFoto} from './enquadramento-foto';
it('foto inteira preserva topo, laterais e proporção em retrato ou paisagem',()=>{
 assert.deepEqual(retanguloFoto(400,800,ajusteInicial),{x:64,y:0,largura:128,altura:256});
 assert.deepEqual(retanguloFoto(800,400,ajusteInicial),{x:0,y:64,largura:256,altura:128});
 assert.deepEqual(retanguloFoto(400,400,ajusteInicial),{x:0,y:0,largura:256,altura:256});
});
it('zoom e deslocamento usam o mesmo enquadramento no preview e na exportação',()=>{
 const ajuste={zoom:2,x:.1,y:-.25},salvo=retanguloFoto(400,800,ajuste),previa=retanguloFoto(400,800,ajuste,320);
 assert.deepEqual(salvo,{x:25.6,y:-192,largura:256,altura:512});
 for(const key of ['x','y','largura','altura'] as const)assert.ok(Math.abs(previa[key]-salvo[key]*1.25)<1e-9);
 assert.equal(retanguloFoto(400,800,{zoom:1,x:2,y:-2}).x,192);
});
it('preencher mantém a proporção, permite voltar à foto inteira e rejeita dimensões inválidas',()=>{
 const r=retanguloFoto(300,900,{zoom:3,x:0,y:0});assert.ok(Math.abs(r.largura-256)<1e-9);assert.ok(Math.abs(r.altura-768)<1e-9);
 assert.equal(retanguloFoto(300,900,ajusteInicial).y,0);
 for(const [w,h] of [[0,100],[100,-1],[NaN,200],[Infinity,200]])assert.throws(()=>retanguloFoto(w,h,ajusteInicial));
});

it('pan alcança topo e laterais mesmo com zoom alto, e afastar cria espaço sem cortar a fonte',()=>{
 const topo=retanguloFoto(400,800,{zoom:5,x:0,y:.5});assert.equal(topo.y,0);
 const lateral=retanguloFoto(800,400,{zoom:5,x:.5,y:0});assert.equal(lateral.x,0);
 const longe=retanguloFoto(400,800,{zoom:.5,x:0,y:0});assert.deepEqual(longe,{x:96,y:64,largura:64,altura:128});
});
