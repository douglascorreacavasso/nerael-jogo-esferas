/* TELAS NOVAS do Jogo das Esferas (01/12/2026, pedido do doug pelo coordenador; ideias da pesquisa profunda do item 41,
 * PESQUISA_PROFUNDA_DOMINGO\41_ESFERAS.md, seção 4, itens 7 e 8):
 *   1. ÁRVORE DA RECEITA: de onde o item veio, nível por nível, até as cores-base (desenhado à mão, sem biblioteca;
 *      a pesquisa citou litegraph.js só como modelo visual).
 *   2. HISTÓRICO: as descobertas em linha do tempo, na ordem em que foram feitas, com data, faixa e selo
 *      (vis-timeline foi só referência de organização; nada copiado).
 *   3. MODO QUEDA (com física): soltar esferas num pote de vidro; duas IGUAIS que se tocam se juntam e EVOLUEM para o
 *      item da faixa seguinte (o mesmo motor de regras do jogo). Física própria (verlet + colisão de círculos), sem
 *      Matter.js nem Planck.js. Formato inspirado nos jogos de "soltar e juntar" (gênero do Suika); nada da marca,
 *      das frutas ou do código deles. É um modo À PARTE: não mexe nas descobertas nem no XP do jogo principal; o recorde
 *      fica em localStorage 'nerael_esferas_queda'.
 * Visual: mesmas esferas da abertura (js/esfera.js, V4 parada nas listas; sprites V4 na física), vidro, neon suave.
 * Autoria: infraestrutura do Claude. */
(function () {
  'use strict';
  var J = null, E = window.Esfera, A = window.Algebra;
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(t) { return E.esc(t); }
  function U() { var w = innerWidth, h = innerHeight; return Math.min(w, h * 16 / 9) / 100; }
  function it(id) { var M = J.motor(); return J.item(id) || (M.atomos[id] ? M.itemAtomo(id) : null); }
  function corDe(x) { var m = E.modelo && E.modelo(x); return m ? 'rgb(' + m.cfg.cor.join(',') + ')' : (x.tela || '#88f'); }

  /* ================= 1. ÁRVORE DA RECEITA ================= */
  var raizArv = null;
  function abrirArvore(id) { raizArv = id || raizArv; J.mostrar('arvore'); }
  function renderArvore() {
    var t = $('#t-arvore'), raiz = it(raizArv) || J.lista()[J.lista().length - 1];
    if (!raiz) return;
    raizArv = raiz.id;
    $('.ex-tit b', t).textContent = raiz.nome;
    $('.ex-tit small', t).textContent = J.motor().codNivel(raiz.nivel) + ' · ' + J.motor().nomeNivel(raiz.nivel) + (raiz.tipo === 'novo' ? ' · nova descoberta' : ' · canônico');
    // níveis: raiz no alto, componentes embaixo, até as cores-base (no máximo 5 níveis e 40 esferas)
    var niveis = [[{ id: raiz.id, pai: null }]], vistos = {}, total = 1;
    vistos[raiz.id] = 1;
    for (var n = 0; n < 5; n++) {
      var prox = [];
      niveis[n].forEach(function (no) {
        var x = it(no.id); if (!x || !x.comps) return;
        x.comps.forEach(function (c) { if (total >= 40) return; prox.push({ id: c, pai: no, rep: !!vistos[c] }); vistos[c] = 1; total++; });
      });
      if (!prox.length) break;
      niveis.push(prox);
    }
    var area = $('.arv-area', t); area.innerHTML = '';
    var W = area.clientWidth || innerWidth * .8, H = area.clientHeight || innerHeight * .6, u = U();
    var dy = H / (niveis.length + 0.2), svg = '<svg class="arv-linhas" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">';
    var raioDe = function (nv) { return Math.max(2.2, 4.6 - nv * 0.55) * u; };
    niveis.forEach(function (lin, n) { lin.forEach(function (no, k) { no.x = W * (k + 0.5) / lin.length; no.y = dy * (n + 0.6); }); });
    niveis.forEach(function (lin, n) {
      lin.forEach(function (no) {
        var x = it(no.id); if (!x) return;
        if (no.pai) {
          var c = corDe(x), my = (no.pai.y + no.y) / 2;
          svg += '<path d="M' + no.pai.x.toFixed(1) + ' ' + (no.pai.y + raioDe(n - 1) * .9).toFixed(1) + ' C' + no.pai.x.toFixed(1) + ' ' + my.toFixed(1) + ' ' + no.x.toFixed(1) + ' ' + my.toFixed(1) + ' ' + no.x.toFixed(1) + ' ' + (no.y - raioDe(n) * .9).toFixed(1) +
            '" stroke="' + c + '" />';
        }
        var r = raioDe(n), d = document.createElement('button');
        d.type = 'button'; d.className = 'arv-no' + (no.rep ? ' rep' : '') + (n === 0 ? ' raiz' : '');
        d.style.cssText = 'left:' + (no.x - r * 1.6) + 'px;top:' + (no.y - r) + 'px;width:' + (r * 3.2) + 'px;';
        d.innerHTML = '<span class="esfz" style="width:' + 2 * r + 'px;height:' + 2 * r + 'px">' + E.html(x, r, { v4: true, parada: n > 0, orbitas: n === 0 ? 2 : 0, semPulso: n > 0 }) + '</span>' +
          '<b>' + esc(x.nome) + '</b><small>' + J.motor().codNivel(x.nivel) + (x.tipo === 'novo' ? ' · novo' : '') + '</small>';
        d.title = n === 0 ? x.nome : 'Ver a árvore de ' + x.nome;
        if (n > 0) d.addEventListener('click', function () { window.Sons && Sons.tocar('por'); raizArv = x.id; renderArvore(); });
        area.appendChild(d);
      });
    });
    area.insertAdjacentHTML('afterbegin', svg + '</svg>');
    var base = niveis.length === 1 ? 'É uma cor-base: não se decompõe.' : 'Toque numa esfera de baixo para ver a árvore dela.';
    $('.arv-dica', t).textContent = base + (total >= 40 ? ' (mostrando as 40 primeiras.)' : '');
  }

  /* ================= 2. HISTÓRICO ================= */
  function renderHistorico() {
    var t = $('#t-historico'), L = J.lista().slice();
    var ordem = {}; (J.estado().ordem || []).forEach(function (id, i) { ordem[id] = i; });
    L.sort(function (a, b) { return (a.quando || 0) - (b.quando || 0) || (ordem[a.id] || 0) - (ordem[b.id] || 0); });
    var nov = L.filter(function (x) { return x.tipo === 'novo'; }).length, maxF = L.reduce(function (m, x) { return Math.max(m, x.nivel); }, 0);
    $('.hist-num', t).innerHTML = '<span><b>' + L.length + '</b> descobertas</span><span><b>' + (L.length - nov) + '</b> canônicas</span><span><b>' + nov + '</b> novas</span><span>faixa máxima <b>' + String(maxF).padStart(2, '0') + '</b></span>';
    var tr = $('.hist-trilho', t); tr.innerHTML = '';
    var dia = '', u = U();
    L.forEach(function (x, i) {
      var q = x.quando ? new Date(x.quando) : null, d = q ? q.toLocaleDateString('pt-BR') : 'antes do histórico';
      if (d !== dia) { dia = d; tr.insertAdjacentHTML('beforeend', '<div class="hist-dia"><span>' + esc(d) + '</span></div>'); }
      var b = document.createElement('button'); b.type = 'button'; b.className = 'hist-no' + (x.tipo === 'novo' ? ' novo' : '');
      b.style.setProperty('--c', corDe(x));
      b.innerHTML = '<span class="esfz">' + E.html(x, 3.1 * u, { v4: true, parada: true, semPulso: true }) + '</span>' +
        '<b>' + esc(x.nome) + '</b><small>' + J.motor().codNivel(x.nivel) + (q ? ' · ' + q.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '') + '</small>' +
        '<em>' + (x.tipo === 'novo' ? '✦ NOVA' : '✦ CANÔNICA') + '</em><i class="n">' + (i + 1) + '</i>';
      b.title = 'Ver a árvore da receita de ' + x.nome;
      b.addEventListener('click', function () { abrirArvore(x.id); });
      tr.appendChild(b);
    });
    setTimeout(function () { tr.scrollLeft = tr.scrollWidth; }, 30);     // começa na descoberta mais recente
  }

  /* ================= 3. MODO QUEDA (física) ================= */
  var Q = null;
  var CHAVE_Q = 'nerael_esferas_queda';
  // 08/12 (doug 02/12): Modo Queda é modo de jogo próprio (botão na tela inicial), com progresso e histórico só dele
  function lerQ() { try { var d = JSON.parse(localStorage.getItem(CHAVE_Q) || '{}'); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function gravarQ(d) { try { localStorage.setItem(CHAVE_Q, JSON.stringify(d)); } catch (e) { } }
  function melhor() { return +(lerQ().melhor || 0); }
  function gravarPartida(p, faixa) {
    var d = lerQ(), L = Array.isArray(d.partidas) ? d.partidas : [];
    L.unshift({ pts: p, faixa: faixa, quando: Date.now() }); d.partidas = L.slice(0, 12);
    d.jogos = (+d.jogos || 0) + 1; d.maiorFaixa = Math.max(+d.maiorFaixa || 0, faixa);
    if (p > (+d.melhor || 0)) { d.melhor = p; d.quando = Date.now(); }
    gravarQ(d);
  }
  function desenharHistQ() {
    var ol = document.querySelector('#t-queda .q-hist ol'); if (!ol) return;
    var d = lerQ(), L = Array.isArray(d.partidas) ? d.partidas : [];
    ol.innerHTML = L.length ? L.slice(0, 6).map(function (x) {
      var q = new Date(x.quando); return '<li><b>' + (+x.pts || 0).toLocaleString('pt-BR') + '</b> pts · faixa ' + (x.faixa || 1) + '<small>' + q.toLocaleDateString('pt-BR') + ' ' + q.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '</small></li>';
    }).join('') : '<li class="vazio">Nenhuma partida ainda.</li>';
    var tt = document.querySelector('#t-queda .q-hist .tt'); if (tt) tt.textContent = 'Suas partidas' + (d.jogos ? ' (' + d.jogos + ')' : '');
  }
  function raioQ(nv, base) { return base * (0.62 + 0.16 * Math.min(nv - 1, 9)); }     // cresce até a faixa 10 e para (30 faixas não cabem num pote)
  function sorteio() {      // o que cai: as cores da faixa 1 que o jogador já tem (no começo, as 3 primárias)
    var L = J.lista().filter(function (x) { return x.nivel === 1; }); if (!L.length) L = ['VRM-00', 'AZL-00', 'AML-00'].map(it);
    L = L.slice(0, 8);
    return L[Math.floor(Math.random() * L.length)];
  }
  function iniciarQueda() {
    var t = $('#t-queda'), cv = $('#queda-canvas', t);
    if (Q) { Q.parar = true; }
    Q = { cv: cv, ctx: cv.getContext('2d'), bolas: [], pts: 0, prox: sorteio(), mira: .5, fim: false, acima: 0, parar: false, ult: 0, junta: [] };
    Q.atual = sorteio();
    $('.q-fim', t).hidden = true;
    medirQ(); desenharProx(); placar(); desenharHistQ();
    requestAnimationFrame(passo);
  }
  function medirQ() {
    var r = Q.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    Q.w = Math.max(50, r.width); Q.h = Math.max(50, r.height); Q.d = d;
    Q.cv.width = Math.round(Q.w * d); Q.cv.height = Math.round(Q.h * d);
    Q.base = Q.w / 15; Q.linha = Q.h * 0.16;
  }
  function placar() { var t = $('#t-queda'); $('.q-pts', t).textContent = Q.pts.toLocaleString('pt-BR'); $('.q-rec', t).textContent = Math.max(melhor(), Q.pts).toLocaleString('pt-BR'); }
  function desenharProx() { var p = $('#t-queda .q-prox'); p.innerHTML = E.html(Q.prox, 2.4 * U(), { v4: true, parada: true, semPulso: true, semOrbita: true }) + '<small>' + esc(Q.prox.nome) + '</small>'; }
  function soltar() {
    if (!Q || Q.fim || performance.now() - Q.ult < 380) return;
    Q.ult = performance.now();
    var r = raioQ(Q.atual.nivel, Q.base), x = Math.max(r, Math.min(Q.w - r, Q.mira * Q.w));
    Q.bolas.push({ it: Q.atual, r: r, x: x, y: r + 2, px: x, py: r + 2, nasc: performance.now() });
    window.Sons && Sons.tocar('por');
    Q.atual = Q.prox; Q.prox = sorteio(); desenharProx();
  }
  function juntar(a, b) {         // duas iguais se tocaram: o motor do jogo diz o que elas viram (Evoluir do par)
    var r = J.motor().evoluir([a.it, b.it]);
    if (!r || r.erro || !r.item) return false;
    var nv = r.item, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, rr = raioQ(nv.nivel, Q.base);
    Q.bolas = Q.bolas.filter(function (q) { return q !== a && q !== b; });
    Q.bolas.push({ it: nv, r: rr, x: x, y: y, px: x, py: y + 1, nasc: performance.now() });
    Q.pts += 10 * nv.nivel * nv.nivel;
    Q.junta.push({ x: x, y: y, r: rr, c: corDe(nv), t: performance.now(), nome: nv.nome });
    window.Sons && Sons.tocar(nv.nivel >= 3 ? 'evoluir' : 'fundir');
    placar();
    return true;
  }
  function fisica() {
    var B = Q.bolas, g = Q.h * 0.0009, i, j;
    B.forEach(function (b) { var vx = (b.x - b.px) * .985, vy = (b.y - b.py) * .985; b.px = b.x; b.py = b.y; b.x += vx; b.y += vy + g; });
    for (var k = 0; k < 5; k++) {
      for (i = 0; i < B.length; i++) {
        var a = B[i];
        if (a.x < a.r) a.x = a.r; if (a.x > Q.w - a.r) a.x = Q.w - a.r; if (a.y > Q.h - a.r) a.y = Q.h - a.r;
        for (j = i + 1; j < B.length; j++) {
          var b = B[j], dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy) || 0.01, m = a.r + b.r;
          if (dd < m) {
            if (a.it.id === b.it.id && juntar(a, b)) return;            // uma junção por passo: o mundo se ajeita no seguinte
            var s = (m - dd) / 2, nx = dx / dd, ny = dy / dd;
            a.x -= nx * s; a.y -= ny * s; b.x += nx * s; b.y += ny * s;
          }
        }
      }
    }
  }
  function passo(t) {
    if (!Q || Q.parar) return;
    if (!document.getElementById('t-queda').classList.contains('ativa')) { Q.parar = true; return; }
    if (!Q.fim) fisica();
    var c = Q.ctx, d = Q.d; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, Q.w, Q.h);
    // linha de limite (tracejada, suave)
    c.setLineDash([6, 8]); c.strokeStyle = 'rgba(255,170,210,.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, Q.linha); c.lineTo(Q.w, Q.linha); c.stroke(); c.setLineDash([]);
    // mira e a esfera da vez
    if (!Q.fim) {
      var ra = raioQ(Q.atual.nivel, Q.base), xa = Math.max(ra, Math.min(Q.w - ra, Q.mira * Q.w));
      c.strokeStyle = 'rgba(200,220,255,.25)'; c.beginPath(); c.moveTo(xa, ra * 2); c.lineTo(xa, Q.h); c.stroke();
      var sa = E.sprite(Q.atual, ra, false); c.globalAlpha = .9; c.drawImage(sa, xa - sa.width / 2, ra + 2 - sa.height / 2); c.globalAlpha = 1;
    }
    var acima = false;
    Q.bolas.forEach(function (b) {
      var s = E.sprite(b.it, b.r, false); c.drawImage(s, b.x - s.width / 2, b.y - s.height / 2);
      c.font = '700 ' + Math.max(9, b.r * .55) + 'px "Exo 2", system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = 'rgba(255,255,255,.92)'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 3; c.fillText(String(b.it.nivel).padStart(2, '0'), b.x, b.y); c.shadowBlur = 0;
      if (b.y - b.r < Q.linha && t - b.nasc > 1500 && Math.abs(b.y - b.py) < 0.4) acima = true;
    });
    // brilho das junções
    Q.junta = Q.junta.filter(function (j) {
      var k = (t - j.t) / 700; if (k > 1) return false;
      c.globalAlpha = 1 - k; c.strokeStyle = j.c; c.lineWidth = 3; c.beginPath(); c.arc(j.x, j.y, j.r * (1 + k * 1.2), 0, 7); c.stroke();
      c.fillStyle = '#fff'; c.font = '600 14px "Exo 2", system-ui'; c.fillText(j.nome, j.x, j.y - j.r - 12 - k * 20); c.globalAlpha = 1;
      return true;
    });
    if (acima && !Q.fim) { Q.acima = Q.acima || t; if (t - Q.acima > 2000) fimQueda(); } else Q.acima = 0;
    requestAnimationFrame(passo);
  }
  function fimQueda() {
    Q.fim = true; window.Sons && Sons.tocar('erro');
    var rec = Q.pts > melhor();
    gravarPartida(Q.pts, Q.bolas.reduce(function (m, b) { return Math.max(m, b.it.nivel || 1); }, 1)); desenharHistQ();
    var f = $('#t-queda .q-fim'); f.hidden = false;
    $('b', f).textContent = Q.pts.toLocaleString('pt-BR') + ' pontos';
    $('small', f).textContent = rec ? 'Novo recorde!' : 'Recorde: ' + melhor().toLocaleString('pt-BR');
    placar();
  }
  function ligarQueda() {
    var t = $('#t-queda'), cv = $('#queda-canvas', t);
    var mirar = function (e) { if (!Q) return; var r = cv.getBoundingClientRect(); Q.mira = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
    cv.addEventListener('pointermove', mirar);
    cv.addEventListener('pointerdown', function (e) { mirar(e); });
    cv.addEventListener('pointerup', function (e) { mirar(e); soltar(); });
    $('.q-de-novo', t).addEventListener('click', iniciarQueda);
    $('.q-fim button', t).addEventListener('click', iniciarQueda);
    addEventListener('resize', function () { if (Q && t.classList.contains('ativa')) medirQ(); });
  }

  /* ================= ligação com o jogo ================= */
  window.TelasExtra = {
    iniciar: function (api) {
      J = api;
      document.querySelectorAll('[data-extra]').forEach(function (b) {
        b.addEventListener('click', function () { var k = b.getAttribute('data-extra'); if (k === 'arvore') abrirArvore(b.getAttribute('data-id')); else J.mostrar(k); });
      });
      document.querySelectorAll('.tela.extra [data-voltar-extra]').forEach(function (b) { b.addEventListener('click', function () { J.voltar(); }); });
      ligarQueda();
    },
    aoMostrar: function (nome) {
      if (!J) return;
      if (nome === 'arvore') requestAnimationFrame(renderArvore);
      if (nome === 'historico') renderHistorico();
      if (nome === 'queda') requestAnimationFrame(iniciarQueda);
    },
    abrirArvore: abrirArvore,
    queda: function () { return Q; },
    dadosQueda: lerQ
  };
})();
