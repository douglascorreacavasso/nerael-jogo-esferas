// Fotos das telas no padrão novo (imagem original de fundo + partes vivas), jogando pelos botões.
// Uso: node testes/prints_placas.mjs [pc|celular] [url]
import { abrirNavegador } from './cdp.mjs';
const AP = process.argv[2] || 'pc';
const URL0 = process.argv[3] || 'http://127.0.0.1:8770/';
const D = new URL('./prints/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const nav = await abrirNavegador();
if (AP === 'pc') await nav.tamanho(1600, 900); else await nav.tamanho(844, 390, true, 2);
await nav.ir(URL0); await nav.js("localStorage.setItem('x','1'); true"); await nav.js(process.argv[4] === 'claro' ? "localStorage.clear(); localStorage.setItem('nerael_esferas_estado_v1', JSON.stringify({config:{tema:'claro',leve:'" + (process.argv[5]==='leve'?'sim':'nao') + "'}})); true" : "localStorage.clear(); localStorage.setItem('nerael_esferas_estado_v1', JSON.stringify({config:{leve:'" + (process.argv[5]==='leve'?'sim':'nao') + "'}})); true"); await nav.ir(URL0);
await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 30000);
const P = (AP === 'pc' ? 'placa_pc' : 'placa_celular') + (process.argv[4] === 'claro' ? '_claro' : '');
const f = async (n) => { await nav.espera(1300); await nav.foto(D + `${P}_${n}.png`); };
await f('01_inicio');
await nav.js(`__jogo.mostrar('como'); true`); await f('02_como_jogar');
await nav.js(`__jogo.mostrar('bancada'); __jogo.porNaFila('VRM-00'); __jogo.porNaFila('AZL-00'); true`); await f('03_bancada_fila');
await nav.js(`document.getElementById('bt-fundir-b').click(); true`); await f('04_resultado_roxo');
await nav.js(`__jogo.mostrar('bancada'); ['AML-00','VRM-00','AZL-00'].forEach(function(i){__jogo.porNaFila(i)}); document.getElementById('bt-fundir-b').click(); true`); await f('05_desbloqueio');
await nav.js(`(function(){ var p=[['VRM-00','AML-00'],['AZL-00','AML-00'],['BRC-00','PRT-00'],['VRM-00','BRC-00']]; p.forEach(function(x){__jogo.estado().fila=[]; __jogo.porNaFila(x[0]); __jogo.porNaFila(x[1]); __jogo.combinar('fundir');});
  for (var i=0;i<16;i++){ var l=__jogo.lista(); __jogo.estado().fila=[]; __jogo.porNaFila(l[(i*7)%l.length].id); __jogo.porNaFila(l[(i*13+3)%l.length].id); __jogo.combinar(i%3?'evoluir':'fundir'); }
  __jogo.mostrar('tabuleiro'); var l=__jogo.lista(); __jogo.estado().fila=[]; __jogo.porNaFila(l[l.length-1].id); __jogo.porNaFila('VRM-00'); return true })()`);
await f('06_tabuleiro');
await nav.js(`document.getElementById('bt-evoluir').click(); true`); await f('07_resultado_evoluir');
await nav.js(`__jogo.mostrar('catalogo'); var c=document.querySelectorAll('#cat-grade .cartao'); c[3]&&c[3].click(); true`); await f('08_catalogo');
await nav.js(`__jogo.mostrar('config'); true`); await f('09_configuracoes');
console.log('erros', nav.erros.length, nav.erros.slice(0, 5));
await nav.fechar();
