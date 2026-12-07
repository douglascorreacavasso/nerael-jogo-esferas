// Fotos das telas novas de 01/12 (árvore da receita, histórico, modo queda), PC escuro e claro.
// Uso: node testes/prints_extra.mjs [url] [claro]
import { abrirNavegador } from './cdp.mjs';
const URL0 = process.argv[2] || 'http://127.0.0.1:8770/';
const CLARO = process.argv[3] === 'claro';
const D = new URL('./prints/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const nav = await abrirNavegador();
await nav.tamanho(1600, 900);
await nav.ir(URL0);
await nav.js(`localStorage.clear(); localStorage.setItem('nerael_esferas_estado_v1', JSON.stringify({config:{leve:'nao'${CLARO ? ",tema:'claro'" : ''}}})); true`);
await nav.ir(URL0);
await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 30000);
const P = 'extra_' + (CLARO ? 'claro_' : '');
// joga um pouco: desbloqueia e cria itens de várias faixas
await nav.js(`(function(){ var J=__jogo; J.mostrar('bancada'); ['AML-00','VRM-00','AZL-00'].forEach(function(i){J.porNaFila(i)}); J.combinar('fundir');
  [['VRM-00','AML-00'],['AZL-00','AML-00'],['VRM-00','AZL-00'],['BRC-00','VRM-00']].forEach(function(x){ J.estado().fila=[]; J.porNaFila(x[0]); J.porNaFila(x[1]); J.combinar('fundir'); });
  for (var i=0;i<14;i++){ var l=J.lista(); J.estado().fila=[]; J.porNaFila(l[(i*5+2)%l.length].id); J.porNaFila(l[(i*3+1)%l.length].id); J.combinar('evoluir'); }
  var l=J.lista(); J.estado().fila=[]; J.porNaFila(l[l.length-1].id); J.porNaFila(l[l.length-2].id); J.combinar('evoluir'); return J.lista().length })()`);
const alto = await nav.js(`(function(){ var l=__jogo.lista().slice().sort(function(a,b){return b.nivel-a.nivel}); return l[0].id })()`);
await nav.js(`TelasExtra.abrirArvore(${JSON.stringify(alto)}); true`); await nav.espera(1800); await nav.foto(D + P + '01_arvore.png');
await nav.js(`__jogo.mostrar('historico'); true`); await nav.espera(1800); await nav.foto(D + P + '02_historico.png');
await nav.js(`__jogo.mostrar('queda'); true`); await nav.espera(900);
// solta 26 esferas em lugares diferentes (pelo próprio jogo) e espera a física assentar
await nav.js(`(async function(){ var cv=document.getElementById('queda-canvas'), r=cv.getBoundingClientRect();
  for (var i=0;i<26;i++){ var x=r.left+r.width*(0.15+0.7*((i*37)%100)/100), y=r.top+20; cv.dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y,bubbles:true}));
    cv.dispatchEvent(new PointerEvent('pointerup',{clientX:x,clientY:y,bubbles:true})); await new Promise(function(ok){setTimeout(ok,420)}); } return true })()`);
await nav.espera(2500); await nav.foto(D + P + '03_queda.png');
const q = await nav.js(`(function(){ var Q=TelasExtra.queda(); return { bolas:Q.bolas.length, pts:Q.pts, faixas:Q.bolas.map(function(b){return b.it.nivel}).sort().join(',') } })()`);
console.log('árvore de', alto, '· queda', JSON.stringify(q), '· erros', nav.erros.length, nav.erros.slice(0, 4));
await nav.fechar();
