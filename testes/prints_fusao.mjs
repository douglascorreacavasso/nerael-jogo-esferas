// Fotos da animação de fusão "derretendo" (01/12): 3 momentos depois do Fundir (Vermelho + Azul).
// Uso: node testes/prints_fusao.mjs [url]
import { abrirNavegador } from './cdp.mjs';
const URL0 = process.argv[2] || 'http://127.0.0.1:8770/';
const D = new URL('./prints/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const nav = await abrirNavegador();
await nav.tamanho(1600, 900);
await nav.ir(URL0);
await nav.js("localStorage.clear(); localStorage.setItem('nerael_esferas_estado_v1', JSON.stringify({config:{leve:'nao'}})); true");
await nav.ir(URL0);
await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 30000);
await nav.js(`__jogo.mostrar('bancada'); __jogo.porNaFila('VRM-00'); __jogo.porNaFila('AZL-00'); true`);
await nav.espera(800);
await nav.js(`document.getElementById('bt-fundir-b').click(); true`);
const n = await nav.js(`document.querySelectorAll('.fusao-ov .fusao-goo i').length`);
// a foto do Edge sem janela demora mais que a animação: congela a animação em 3 momentos e fotografa cada um
await nav.js(`(function(){ var ov=document.querySelector('.fusao-ov'); if (ov) ov.remove=function(){}; return true })()`);
for (const [ms, nome] of [[250, 'a'], [600, 'b'], [900, 'c']]) {
  await nav.js(`(function(){ document.getAnimations().forEach(function(a){ var t=a.effect&&a.effect.target; if (t && t.closest && t.closest('.fusao-ov')) { a.pause(); a.currentTime=${ms}; } }); return true })()`);
  await nav.espera(200); await nav.foto(D + `fusao_${nome}.png`);
}
console.log('esferas na animação:', n, '· erros', nav.erros.length, nav.erros.slice(0, 3));
await nav.fechar();
