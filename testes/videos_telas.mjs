// VÍDEOS das telas (07/12/2026, doug: "a imagem que eu precisava é animada; preciso ver a animação de cada uma das páginas").
// Grava alguns segundos de cada tela, no escuro e no claro, jogando pelos botões do jogo (mesma ordem do prints_placas.mjs).
// Uso: node testes/videos_telas.mjs [escuro|claro|ambos] [segundos] [url]   → testes/videos/<tema>_<nn>_<tela>.mp4
import { mkdirSync } from 'node:fs';
import { abrirNavegador } from './cdp.mjs';
const QUAIS = process.argv[2] || 'ambos';
const SEG = +(process.argv[3] || 6);
const URL0 = process.argv[4] || 'http://127.0.0.1:8770/';
const D = new URL('./videos/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(D, { recursive: true });

async function tema(nome) {
  const nav = await abrirNavegador();
  await nav.tamanho(1600, 900);
  await nav.ir(URL0);
  const cfg = nome === 'claro' ? "{config:{tema:'claro',leve:'nao'}}" : "{config:{leve:'nao'}}";
  await nav.js(`localStorage.clear(); localStorage.setItem('nerael_esferas_estado_v1', JSON.stringify(${cfg})); true`);
  const v = async (n, s = SEG, fotos = false) => { const q = await nav.video(D + `${nome}_${n}.mp4`, s, 1280, 720, fotos); console.log(nome, n, q, 'quadros'); };
  // 00 carregamento: grava logo depois de abrir (o céu de estrelas vindo em 3D)
  await nav.enviar('Page.navigate', { url: URL0 });
  await v('00_carregando', 4);
  await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 30000);
  await nav.espera(1500); if (nome !== 'claro') await v('01_inicio');
  await nav.js(`__jogo.mostrar('como'); true`); await nav.espera(900); await v('02_como_jogar');
  await nav.js(`__jogo.mostrar('bancada'); __jogo.porNaFila('VRM-00'); __jogo.porNaFila('AZL-00'); true`); await nav.espera(900); await v('03_bancada');
  await nav.js(`document.getElementById('bt-fundir-b').click(); true`); await nav.espera(400); await v('04_resultado', SEG + 1);
  await nav.js(`__jogo.mostrar('bancada'); ['AML-00','VRM-00','AZL-00'].forEach(function(i){__jogo.porNaFila(i)}); document.getElementById('bt-fundir-b').click(); true`);
  await nav.espera(400); await v('05_desbloqueio', SEG + 1);
  await nav.js(`(function(){ var p=[['VRM-00','AML-00'],['AZL-00','AML-00'],['BRC-00','PRT-00'],['VRM-00','BRC-00']]; p.forEach(function(x){__jogo.estado().fila=[]; __jogo.porNaFila(x[0]); __jogo.porNaFila(x[1]); __jogo.combinar('fundir');});
    for (var i=0;i<16;i++){ var l=__jogo.lista(); __jogo.estado().fila=[]; __jogo.porNaFila(l[(i*7)%l.length].id); __jogo.porNaFila(l[(i*13+3)%l.length].id); __jogo.combinar(i%3?'evoluir':'fundir'); }
    __jogo.mostrar('tabuleiro'); return true })()`);
  await nav.espera(900); await v('06_tabuleiro');
  await nav.js(`__jogo.mostrar('catalogo'); var c=document.querySelectorAll('#cat-grade .cartao'); c[3]&&c[3].click(); true`); await nav.espera(900); await v('07_catalogo');
  await nav.js(`__jogo.mostrar('config'); true`); await nav.espera(900); await v('08_configuracoes');
  // abertura clara: dentro do jogo (iframe com mix-blend-mode) o screencast do headless sai escuro; gravada abrindo a página direto
  if (nome === 'claro') { await nav.ir(new URL('telas/inicio/index.html?claro=1', URL0).href); await nav.espera(2500); await v('01_inicio'); }
  console.log(nome, 'erros', nav.erros.length, nav.erros.slice(0, 5));
  await nav.fechar();
}
if (QUAIS !== 'claro') await tema('escuro');
if (QUAIS !== 'escuro') await tema('claro');
