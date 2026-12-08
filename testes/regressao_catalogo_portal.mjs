import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url), A=require('../js/algebra.js'), cat=require('../dados/catalogo.json');
const m=new A.Motor(cat), arr=Object.keys(m.atomos).map(x=>m.itemAtomo(x));
const total=100000, ids=new Map(), nomes=new Map(), antigos=new Map();let antigosRepetidos=0, laranjas=0, novas=0, canonicas=0, erroEsperado=0, s=123456789;
const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
assert.equal(arr.length,1000);assert.equal(new Set(arr.map(a=>a.id)).size,1000);
const l=m.itemAtomo('LRJ-00'), v=m.itemAtomo('VRM-00'), am=m.itemAtomo('AML-00');
assert.equal(m.fundir([v,am]).item.id,l.id);assert.equal(m.fundir([am,v]).item.id,l.id);
for(let n=2;n<=7;n++){assert(m.fundir(Array(n).fill(l)).erro);assert(!m.evoluir(Array(n).fill(l)).erro);}
for(let i=0;i<total;i++){
 const n=2+(i%6), f=Array.from({length:n},()=>arr[Math.floor(rnd()*arr.length)]);
 if(i%4===0) f[0]=l;
 if(i%10===0) f[1]=f[0];
 const r=m.fundir(f); if(r.erro){assert.equal(new Set(f.map(x=>x.id)).size,1);erroEsperado++;continue;}
 assert.equal(r.item.nivel,1);assert(/^#[0-9A-F]{6}$/.test(r.item.hex));
 if(i%20===0) assert.equal(m.fundir(f.slice().reverse()).item.id,r.item.id);
 if(r.canonico){canonicas++;continue;} novas++;
 const a=r.item, old=a.nome.split(' · ')[0];
 if(antigos.has(old)&&antigos.get(old)!==r.assinatura) antigosRepetidos++;antigos.set(old,r.assinatura);
 if(old.startsWith('Laranja')) laranjas++;
 if(ids.has(a.id))assert.equal(ids.get(a.id),r.assinatura,'colisão de ID');else ids.set(a.id,r.assinatura);
 if(nomes.has(a.nome))assert.equal(nomes.get(a.nome),a.id,'nome duplicado');else nomes.set(a.nome,a.id);
}
const resultado={simulacoes:total,novas,canonicas,erroEsperado,nomesGenericosRepetidosAntes:antigosRepetidos,laranjasNovas:laranjas,idsNovosUnicos:ids.size,nomesNovosUnicos:nomes.size,colisoesIds:0,colisoesNomes:0,receitasComOrdemInvertida:'verificadas a cada 20 ciclos quando válidas',regras:'fusões homogêneas rejeitadas; evolução homogênea original preservada'};
writeFileSync(new URL('./resultado_regressao_catalogo_portal.json',import.meta.url),JSON.stringify(resultado,null,2));console.log(resultado);
