// Prints das correções pedidas em 02/12 (anel roxo, desenhos neon, árvore, cérebro da abertura, Modo Queda na tela inicial).
// Uso: node testes/prints_02dez.mjs <pasta_saida> [url]
import { abrirNavegador } from './cdp.mjs';
const D = (process.argv[2] || '.') + '/';
const URL0 = process.argv[3] || 'http://127.0.0.1:8790/';
const nav = await abrirNavegador();
await nav.tamanho(1600, 900);
await nav.ir(URL0);
await nav.js(`localStorage.clear(); localStorage.setItem('nerael_esferas_estado_v1', JSON.stringify({config:{leve:'nao'}})); true`);
await nav.ir(URL0);
await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 30000);
await nav.espera(3500); await nav.foto(D + '01_tela_inicial.png');
await nav.js(`(function(){ var J=__jogo; J.mostrar('bancada'); ['AML-00','VRM-00','AZL-00'].forEach(function(i){J.porNaFila(i)}); J.combinar('fundir');
  [['VRM-00','AML-00'],['AZL-00','AML-00'],['VRM-00','AZL-00'],['BRC-00','VRM-00']].forEach(function(x){ J.estado().fila=[]; J.porNaFila(x[0]); J.porNaFila(x[1]); J.combinar('fundir'); });
  for (var i=0;i<14;i++){ var l=J.lista(); J.estado().fila=[]; J.porNaFila(l[(i*5+2)%l.length].id); J.porNaFila(l[(i*3+1)%l.length].id); J.combinar('evoluir'); }
  J.estado().fila=[]; return J.lista().length })()`);
await nav.js(`__jogo.mostrar('tabuleiro'); true`); await nav.espera(2500); await nav.foto(D + '02_tabuleiro.png');
const alto = await nav.js(`(function(){ var l=__jogo.lista().slice().sort(function(a,b){return b.nivel-a.nivel}); return l[0].id })()`);
await nav.js(`TelasExtra.abrirArvore(${JSON.stringify(alto)}); true`); await nav.espera(1800); await nav.foto(D + '04_arvore.png');
await nav.js(`__jogo.mostrar('inicio'); true`); await nav.espera(2500);
const temBt = await nav.js(`!!document.querySelector('.pl-inicio-queda')`);
if (temBt) { await nav.js(`document.querySelector('.pl-inicio-queda').click(); true`); } else { await nav.js(`__jogo.mostrar('queda'); true`); }
await nav.espera(900);
await nav.js(`(async function(){ var cv=document.getElementById('queda-canvas'), r=cv.getBoundingClientRect();
  for (var i=0;i<24;i++){ var x=r.left+r.width*(0.15+0.7*((i*37)%100)/100), y=r.top+20; cv.dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y,bubbles:true}));
    cv.dispatchEvent(new PointerEvent('pointerup',{clientX:x,clientY:y,bubbles:true})); await new Promise(function(ok){setTimeout(ok,380)}); } return true })()`);
await nav.espera(2500); await nav.foto(D + '05_modo_queda.png');
console.log('botão queda na inicial:', temBt, '· tela:', await nav.js(`__jogo.tela()`), '· erros', nav.erros.length, nav.erros.slice(0, 4));
await nav.fechar();
