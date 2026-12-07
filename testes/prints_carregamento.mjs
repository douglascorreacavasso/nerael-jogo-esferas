// Fotos da tela de carregamento (esfera girando) no PC e no celular, e confere o modo detectado em cada aparelho.
// Uso: node testes/prints_carregamento.mjs [url]
import { abrirNavegador } from './cdp.mjs';
const URL0 = process.argv[2] || 'http://127.0.0.1:8770/';
const D = new URL('./prints/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const nav = await abrirNavegador();
const saida = [];
for (const [nome, w, h, movel] of [['pc', 1600, 900, false], ['celular-deitado', 844, 390, true]]) {
  await nav.tamanho(w, h, movel, movel ? 2 : 1);
  await nav.enviar('Network.enable');
  await nav.enviar('Network.emulateNetworkConditions', { offline: false, latency: 300, downloadThroughput: 120000, uploadThroughput: 60000 }); // internet lenta: dá tempo de ver a esfera
  await nav.enviar('Page.navigate', { url: URL0 });
  await nav.espera(900);
  await nav.foto(D + `escuro_${nome}_00_carregando.png`);
  await nav.enviar('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 60000);
  const r = await nav.js(`({modo: document.body.classList.contains('movel') ? 'celular' : 'computador', leve: __jogo.leve(), carregandoSumiu: !document.getElementById('carregando')})`);
  saida.push({ aparelho: nome, ...r });
}
console.log(JSON.stringify(saida), 'erros:', nav.erros.length, nav.erros.slice(0, 3));
await nav.fechar();
