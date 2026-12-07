// Sonda: quanto tempo o motor das esferas gasta por segundo em cada tela (main thread).
import { abrirNavegador } from './cdp.mjs';
const URL0 = process.argv[2] || 'http://127.0.0.1:8770/';
const nav = await abrirNavegador();
await nav.tamanho(1600, 900);
await nav.ir(URL0); await nav.js("localStorage.clear(); localStorage.setItem('nerael_esferas_estado_v1', JSON.stringify({config:{leve:'nao'}})); true"); await nav.ir(URL0);
await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 30000);
async function medir(nome, js) {
  await nav.js(js + '; true'); await nav.espera(1500);
  await nav.js('Esfera3D.medida.n=0; Esfera3D.medida.ms=0; true'); await nav.espera(3000);
  const m = await nav.js('({n:Esfera3D.medida.n, ms:Math.round(Esfera3D.medida.ms), v4:document.querySelectorAll(".tela.ativa .esf-v4, .quadro .esf-v4").length})');
  console.log(nome, 'quadros em 3 s:', m.n, '· ms gastos:', m.ms, '· por quadro:', (m.ms / Math.max(1, m.n)).toFixed(1), '· esferas na tela:', m.v4);
}
await medir('bancada', `__jogo.mostrar('bancada')`);
await medir('resultado', `__jogo.porNaFila('VRM-00'); __jogo.porNaFila('AZL-00'); document.getElementById('bt-fundir-b').click()`);
await medir('branco e preto', `__jogo.mostrar('bancada'); ['AML-00','VRM-00','AZL-00'].forEach(function(i){__jogo.porNaFila(i)}); document.getElementById('bt-fundir-b').click()`);
await medir('tabuleiro', `__jogo.mostrar('tabuleiro')`);
await medir('catalogo', `__jogo.mostrar('catalogo'); var c=document.querySelectorAll('#cat-grade .cartao'); c[1]&&c[1].click()`);
console.log('erros', nav.erros.length, nav.erros.slice(0, 3));
await nav.fechar();
