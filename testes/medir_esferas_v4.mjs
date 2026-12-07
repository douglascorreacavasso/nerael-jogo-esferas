// Mede quanto custa montar as esferas V4 numa tela cheia delas (catálogo) e no tabuleiro.
// Uso: node testes/medir_esferas_v4.mjs [url]
import { abrirNavegador } from './cdp.mjs';
const URL0 = process.argv[2] || 'http://127.0.0.1:8770/';
const nav = await abrirNavegador();
await nav.tamanho(1600, 900);
await nav.ir(URL0);
await nav.js("localStorage.clear(); localStorage.setItem('nerael_esferas_estado_v1', JSON.stringify({config:{leve:'nao'}})); true");
await nav.ir(URL0);
await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 30000);
const r = await nav.js(`(async function(){
  var J=__jogo; for (var i=0;i<40;i++){ var L=J.lista(); J.estado().fila=[]; J.porNaFila(L[(i*7)%L.length].id); J.porNaFila(L[(i*13+3)%L.length].id); J.combinar(i%3?'evoluir':'fundir'); }
  var t0=performance.now(); J.mostrar('catalogo'); await new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r)})}); var t1=performance.now();
  var n=document.querySelectorAll('.esf-v4').length;
  var t2=performance.now(); for (var k=0;k<20;k++){ J.mostrar('bancada'); J.mostrar('catalogo'); } await new Promise(function(r){setTimeout(r,50)}); var t3=performance.now();
  return { itens: J.lista().length, esferasV4: n, catalogo_ms: Math.round(t1-t0), troca20_ms: Math.round(t3-t2) };
})()`);
console.log(JSON.stringify(r));
console.log('erros', nav.erros.length, nav.erros.slice(0, 3));
await nav.fechar();
