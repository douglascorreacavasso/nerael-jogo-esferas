/* Service worker: guarda o jogo no aparelho para jogar sem internet (GitHub Pages / servidor local).
 * Ao mudar qualquer arquivo, suba a VERSAO para o celular pegar a nova. */
var VERSAO = 'esferas-v1.17.0-queda-segura';
var ARQUIVOS = ['./', 'index.html', 'css/jogo.css', 'js/algebra.js', 'js/desempenho.js', 'js/simbolos.js', 'js/modelo_esferas.js', 'js/esfera.js', 'js/esfera3d.js', 'js/sons.js', 'js/aprendizado.js', 'js/tabuleiro.js', 'js/placas.js', 'dados/estrelas_placas.js', 'js/telas_extra.js', 'js/jogo.js', 'js/teste_celular.js', 'css/placas.css',
  'dados/catalogo.json', 'manifest.webmanifest', 'img/icone.svg', 'img/portal_exato.webp', 'img/portal_trilho.webp', 'img/portal_plasma.webp'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSAO; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(function (r) {
    var rede = fetch(e.request).then(function (resp) {
      if (resp && resp.ok) { var cp = resp.clone(); caches.open(VERSAO).then(function (c) { c.put(e.request, cp); }); }
      return resp;
    }).catch(function () { return r; });
    return r || rede;
  }));
});
