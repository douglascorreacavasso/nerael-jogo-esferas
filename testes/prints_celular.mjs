// Fotos do celular: em pé (aviso "vire o celular") e deitado (o jogo). Uso: node testes/prints_celular.mjs [escuro|claro] [leve]
import { abrirNavegador } from './cdp.mjs';
const TEMA=process.argv[2]||'escuro', LEVE=process.argv[3]==='leve'; const PREF=TEMA+'_celular-deitado'+(LEVE?'-leve':''), PREF0=TEMA+'_celular-em-pe';
const D=new URL('./prints/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1');
const nav = await abrirNavegador();
await nav.tamanho(390, 844, true, 2); await nav.ir('http://127.0.0.1:8770/'); await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`);
await nav.js('localStorage.clear(); true'); await nav.ir('http://127.0.0.1:8770/'); await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`);
await nav.espera(900); await nav.foto(D+''+PREF0+'_00_vire_o_celular.png');
const v = await nav.js(`({vire: document.body.classList.contains('vire'), visivel: getComputedStyle(document.getElementById('vire')).display})`);
console.log('em pé:', JSON.stringify(v));
await nav.tamanho(844, 390, true, 2); await nav.espera(600); await nav.js(`document.querySelector('.seg[data-cfg=tema] [data-v=${TEMA}]').click(); document.querySelector('.seg[data-cfg=leve] [data-v=${LEVE?'sim':'nao'}]').click(); true`);
const h = await nav.js(`({vire: document.body.classList.contains('vire'), retrato: document.body.classList.contains('retrato'), U: document.documentElement.style.fontSize})`);
console.log('deitado:', JSON.stringify(h));
const telas=[['01','inicio',`__jogo.mostrar('inicio',true)`],['03','bancada',`__jogo.mostrar('bancada')`],['05','resultado',`['VRM-00','AZL-00'].forEach(function(i){__jogo.porNaFila(i)}); __jogo.combinar('fundir')`],
 ['07','desbloqueio',`__jogo.mostrar('bancada'); ['VRM-00','AZL-00','AML-00'].forEach(function(i){__jogo.porNaFila(i)}); __jogo.combinar('fundir')`],
 ['09','tabuleiro',`for(var i=0;i<20;i++){var l=__jogo.lista(); __jogo.estado().fila=[]; __jogo.porNaFila(l[(i*7)%l.length].id); __jogo.porNaFila(l[(i*3+1)%l.length].id); __jogo.combinar(i%2?'evoluir':'fundir');} __jogo.mostrar('tabuleiro')`],
 ['12','catalogo',`__jogo.mostrar('catalogo'); document.querySelectorAll('#cat-grade .cartao')[1].click()`],['13','configuracoes',`__jogo.mostrar('config')`],['02','como_jogar',`__jogo.mostrar('como')`]];
for (const [n,nome,js] of telas) { await nav.js(js+'; true'); await nav.espera(1000); await nav.foto(D+`${PREF}_${n}_${nome}.png`); }
console.log('erros', nav.erros.length, nav.erros.slice(0,3)); await nav.fechar();
