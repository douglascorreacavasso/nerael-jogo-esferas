/* Service worker: guarda o jogo no aparelho para jogar sem internet (GitHub Pages / servidor local).
 * 20/12/2026 — v1.18.0:
 *   • REDE PRIMEIRO: com internet, sempre busca a versão nova (o cache só entra sem rede). Acabou o "atualizei e o
 *     celular continua mostrando a versão velha".
 *   • DENTRO DO APLICATIVO (https://localhost, Capacitor) ele se autodestrói: apaga os caches, sai e recarrega a página.
 *     O APK já tem todos os arquivos; o service worker antigo servia a cópia velha do Modo Queda.
 * Ao mudar a lista de arquivos, suba a VERSAO. */
var VERSAO = 'esferas-v1.22.0-queda-v5-r06-dicas';
var NO_APP = self.location.protocol === 'https:' && self.location.hostname === 'localhost' && !self.location.port;
var ARQUIVOS = ['./', 'index.html', 'css/jogo.css', 'js/algebra.js', 'js/desempenho.js', 'js/simbolos.js', 'js/modelo_esferas.js', 'js/esfera.js', 'js/esfera3d.js', 'js/sons.js', 'js/aprendizado.js', 'js/tabuleiro.js', 'js/placas.js', 'dados/estrelas_placas.js', 'js/telas_extra.js', 'js/jogo.js', 'js/teste_celular.js', 'css/placas.css',
  'dados/catalogo.json', 'manifest.webmanifest', 'img/icone.svg', 'img/icone-192.png', 'img/icone-512.png', 'telas/inicio/quadro_escuro.webp', 'img/portal_exato.webp', 'img/portal_trilho.webp', 'img/portal_plasma.webp'];
self.addEventListener('install', function (e) {
  if (NO_APP) { self.skipWaiting(); return; }
  e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(ARQUIVOS); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  if (NO_APP) {
    e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.registration.unregister(); })
      .then(function () { return self.clients.matchAll({ type: 'window' }); })
      .then(function (cs) { cs.forEach(function (c) { try { c.navigate(c.url); } catch (er) { } }); }));
    return;
  }
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSAO; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (NO_APP || e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (resp) {
    if (resp && resp.ok) { var cp = resp.clone(); caches.open(VERSAO).then(function (c) { c.put(e.request, cp); }); }
    return resp;
  }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match('index.html'); }); }));
});
