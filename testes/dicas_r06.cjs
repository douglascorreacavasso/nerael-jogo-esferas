/* Real game catalog, engine and learner. Training families excluded by ID prefix from all holdout profiles. */
const fs=require('node:fs'), vm=require('node:vm'),assert=require('node:assert/strict');
const algebra=require('../js/algebra.js'), cat=require('../dados/catalogo.json');
const engine=new algebra.Motor(cat);
const read=fs.readFileSync(require.resolve('../js/aprendizado.js'),'utf8');
const TRAIN=['ARDB','ARDP','AZMB','AZMP','VEAB','VEAP','CZB','OLVB','OLVP','VLRB','VLRP'];
const TEST=['RVMB','RVMP','AZRP','AZRB','LAMP','LAMB','VVMP','VVMB','CZP','RXRP','RXRB','MRRP','MRRB'];
function rng(seed){
  let s=seed>>>0;
  return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
}
function load(seed){
  const graph={}; const m=Object.create(Math);m.random=rng(seed);
  const ctx=vm.createContext({Math:m,self:graph,setTimeout:()=>1});
  vm.runInContext(read,ctx);
  return graph.Aprendizado;
}
function items(prefixes) {
 return cat.atomos.filter(a=>prefixes.includes(a.id.split('-')[0])).map(a=>engine.itemAtomo(a.id));
}
const training=items(TRAIN), reserve=items(TEST);
const trainingIds=new Set(training.map(x=>x.id));
assert(!reserve.some(x=>trainingIds.has(x.id)));
function sample(A,count,R){
 const a=A.slice();
 for(let j=a.length-1;j>0;j--){const i=Math.floor(R()*(j+1));[a[i],a[j]]=[a[j],a[i]];}
 return a.slice(0,count);
}
function result(pair,known){
 const r=engine.fundir(pair);
 return r&&r.item&&!known.has(r.item.id)?r.item:null;
}
function seedHistory(L) {
 const rs=rng(31001), known=new Set(trainingIds);
 for(let i=0;i<400;i++){
  const pair=sample(training,2,rs), out=result(pair,known);
  L.episodio('fundir',pair,out,out?1:.05,'demonstração de bancada');
 }
}
let scores={},rows=[];
function log(method,seed,response,inventory) {
 const metric=scores[method]||(scores[method]={attempts:0,suggestions:0,verified_novel:0,probes:0,buckets:{},candidatesWithHistory:0});
 const known=new Set(inventory.map(x=>x.id)), pair=response.par, out=pair?result(pair,known):null;
 metric.attempts++;metric.suggestions+=Number(Boolean(pair));metric.verified_novel+=Number(Boolean(out));metric.probes+=response.provas;
 metric.candidatesWithHistory+=response.candidatosComMemoria||0;
 if(response.grupo) metric.buckets[response.grupo]=(metric.buckets[response.grupo]||0)+1;
 rows.push({method,seed,hadSuggestion:!!pair,novel:!!out,probes:response.provas,group:response.grupo||null});
}
const base=load(741);seedHistory(base);
const seeds=Array.from({length:50},(_,i)=>42000+i);
let testState=JSON.stringify(base._g);
for(const seed of seeds){
 const inv=sample(reserve,24,rng(seed)),known=new Set(inv.map(x=>x.id));
 const validate=(pair,action)=>action==='fundir'&&!!result(pair,known);
 const legacy=load(seed);legacy._g.nos=base._g.nos;legacy._g.arestas=base._g.arestas;legacy._g.episodios=base._g.episodios;
 log('legacy',seed,{par:legacy.dica(inv),provas:0},inv);
 for(const policy of ['energia','contextual']){
  const hint=base.dicasR06(inv,{validar:validate,politica:policy,rng:rng(seed),registrarDica:false});
  assert(hint.provas<=12,policy);
  log(policy,seed,hint,inv);
 }
}
assert.equal(JSON.stringify(base._g),testState,'test profiles cannot update training');
const cap=load(20), inv=sample(reserve,24,rng(22));
const a=inv[0],b=inv[1];
cap.episodio('fundir',[a,b],null,.05,'controle de repetição');
assert.equal(cap.dicasR06([a,b],{validar:()=>true}).par,null);
assert.equal(cap.dicasR06(inv,{validar:()=>false}).motivo,'nenhuma_descoberta_verificada_na_cota');
const first=cap.dicasR06(inv,{validar:()=>true,rng:rng(1)});
const second=cap.dicasR06(inv,{validar:()=>true,rng:rng(1)});
assert.notDeepEqual(first.par.map(x=>x.id),second.par.map(x=>x.id));
assert.equal(cap.dicasR06([{...a,nivel:2},{...b,nivel:2}],{validar:()=>true,podeEvoluir:false}).par,null);
assert.equal(cap.dicasR06([{...a,nivel:30},b],{validar:()=>true,podeEvoluir:true}).par,null);
const evItem=engine.evoluir([a,b]).item;
assert(evItem && evItem.nivel===2);
const ev=cap.dicasR06([evItem,b],{podeEvoluir:true,validar:(pair,act)=>act==='evoluir'&&engine.evoluir(pair).item?.nivel===3});
assert.equal(ev.acao,'evoluir'); assert(ev.par);
for (const k of ['energia','contextual']) assert.equal(scores[k].suggestions,scores[k].verified_novel);
console.log(JSON.stringify({trainFamilies:TRAIN,holdoutFamilies:TEST,trainEpisodeCount:400,trainSeeds:[31001],holdoutSeeds:seeds,
  holdoutScope:'synthetic inventories from authentic catalog; two level-one inputs only',
  safeguards:['no repeated pair','recent hint not repeated','native valid new result','locked evolve','level 30','abstain after 12 probes','frozen training'],
  scores,rows},null,2));
