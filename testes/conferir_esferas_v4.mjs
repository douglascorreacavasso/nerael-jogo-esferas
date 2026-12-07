// Confere se as esferas V4 (modelo medido da abertura) estão desenhando de verdade em cada tela:
// conta pixels acesos nos canvas de malha e de órbitas, e mede a cor média (a cor trocada tem de bater com a do item).
// Uso: node testes/conferir_esferas_v4.mjs [url]
import { abrirNavegador } from './cdp.mjs';
const URL0 = process.argv[2] || 'http://127.0.0.1:8770/';
const nav = await abrirNavegador();
await nav.tamanho(1600, 900);
await nav.ir(URL0);
await nav.js("localStorage.clear(); localStorage.setItem('nerael_esferas_estado_v1', JSON.stringify({config:{leve:'nao'}})); true");
await nav.ir(URL0);
await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 30000);
const medir = `(function(sel){ var out=[]; document.querySelectorAll(sel).forEach(function(cv){ if(!cv.width) return; var g=cv.getContext('2d'), d=g.getImageData(0,0,cv.width,cv.height).data, n=0, r=0, gg=0, b=0;
  for (var i=0;i<d.length;i+=16){ if(d[i+3]>20){ n++; r+=d[i]; gg+=d[i+1]; b+=d[i+2]; } }
  out.push({cls: cv.className, w: cv.width, acesos: n, cor: n ? [Math.round(r/n), Math.round(gg/n), Math.round(b/n)] : null}); }); return out; })`;
const telas = [];
async function tela(nome, js, sel) {
  await nav.js(js + '; true'); await nav.espera(1800);
  const r = await nav.js(`${medir}(${JSON.stringify(sel)})`);
  telas.push({ nome, canvas: r });
  console.log(nome, JSON.stringify(r).slice(0, 600));
}
await tela('bancada (3 primárias)', `__jogo.mostrar('bancada')`, '.pl-prim-v4 canvas');
await tela('resultado (Roxo Puro)', `__jogo.porNaFila('VRM-00'); __jogo.porNaFila('AZL-00'); document.getElementById('bt-fundir-b').click()`, '.pl-res-esf canvas');
await tela('branco e preto (só luz)', `__jogo.mostrar('bancada'); ['AML-00','VRM-00','AZL-00'].forEach(function(i){__jogo.porNaFila(i)}); document.getElementById('bt-fundir-b').click()`, '.pl-anim-esf canvas');
const spr = await nav.js(`(function(){ __jogo.mostrar('tabuleiro'); var it=__jogo.lista()[0]; var c=Esfera.sprite(it, 20, false); return new Promise(function(ok){ setTimeout(function(){ var d=c.getContext('2d').getImageData(0,0,c.width,c.height).data, n=0; for(var i=0;i<d.length;i+=4) if(d[i+3]>20) n++; ok({w:c.width, acesos:n}); }, 1500); }); })()`);
console.log('sprite do tabuleiro', JSON.stringify(spr));
console.log('erros', nav.erros.length, nav.erros.slice(0, 5));
await nav.fechar();
