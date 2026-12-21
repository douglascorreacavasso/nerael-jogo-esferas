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

  /* ================= 3. MODO QUEDA (física) — v3, 20/12/2026 =================
   * Tela refeita no layout da concept art aprovada pelo doug (modo-queda-conceito.png):
   *   céu com nebulosa, montanhas e cometas atrás · cartão MISSÃO DA PARTIDA (alto, esquerda) · ENERGIA PULSO (barra + botão)
   *   · PRÓXIMA acima do pote, seguindo o dedo, com a linha pontilhada de mira · pote de vidro com base brilhante
   *   · PONTOS/RECORDE (alto, direita) · 3 poderes com cargas (Ímã, Gelo do Tempo, Supernova) · engrenagem (menu/pausa).
   * Regras: as mesmas da 2ª rodada (missão, cometa ×2, Guardião coroado, esfera de GELO, reação em cadeia, Pulso).
   * Desempenho no celular: tudo o que é pesado (céu, aura do Guardião, gelo, estouros, esferas) é desenhado UMA vez em
   * canvas de cache; por quadro só se copiam imagens. Sem shadowBlur por quadro, sem backdrop-filter no HUD.
   * Autoria: infraestrutura do Claude. */
  var Q = null;
  var CHAVE_Q = 'nerael_esferas_queda';
  var VERSAO_Q = 'Modo Queda v3 · 20/12/2026';
  var FONTE_Q = '"Exo 2", "Segoe UI", Roboto, system-ui, sans-serif';
  var CARGAS = { ima: 3, gelo: 2, nova: 3 };          // como na imagem: 3 · 2 · 3
  function ehApp() { return !!window.Capacitor || (location.protocol === 'https:' && location.hostname === 'localhost' && !location.port); }
  function corpoTem(c) { return !!(document.body && document.body.classList.contains(c)); }
  function lerQ() { try { var d = JSON.parse(localStorage.getItem(CHAVE_Q) || '{}'); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function gravarQ(d) { try { localStorage.setItem(CHAVE_Q, JSON.stringify(d)); } catch (e) { } }
  function melhor() { return +(lerQ().melhor || 0); }
  function gravarPartida(p, faixa, missoes) {
    var d = lerQ(), L = Array.isArray(d.partidas) ? d.partidas : [];
    L.unshift({ pts: p, faixa: faixa, quando: Date.now(), missoes: missoes || 0 }); d.partidas = L.slice(0, 12);
    d.jogos = (+d.jogos || 0) + 1; d.maiorFaixa = Math.max(+d.maiorFaixa || 0, faixa);
    if (p > (+d.melhor || 0)) { d.melhor = p; d.quando = Date.now(); }
    gravarQ(d);
  }
  function desenharHistQ() {
    var ol = document.querySelector('#t-queda .q-hist ol'); if (!ol) return;
    var d = lerQ(), L = Array.isArray(d.partidas) ? d.partidas : [];
    ol.innerHTML = L.length ? L.slice(0, 6).map(function (x) {
      var q = new Date(x.quando); return '<li><b>' + (+x.pts || 0).toLocaleString('pt-BR') + '</b> pts · faixa ' + (x.faixa || 1) + (x.missoes ? ' · ✦' + x.missoes : '') + '<small>' + q.toLocaleDateString('pt-BR') + ' ' + q.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '</small></li>';
    }).join('') : '<li class="vazio">Nenhuma partida ainda.</li>';
    var tt = document.querySelector('#t-queda .q-hist .tt'); if (tt) tt.textContent = 'Suas partidas' + (d.jogos ? ' (' + d.jogos + ')' : '');
  }
  function raioQ(nv, base) { return base * (0.62 + 0.16 * Math.min(nv - 1, 9)); }     // cresce até a faixa 10 e para
  function sorteio() {      // o que cai: as cores da faixa 1 que o jogador já tem (no começo, as 3 primárias)
    var L = J.lista().filter(function (x) { return x.nivel === 1; }); if (!L.length) L = ['VRM-00', 'AZL-00', 'AML-00'].map(it).filter(Boolean);
    L = L.slice(0, 8);
    return L[Math.floor(Math.random() * L.length)];
  }

  /* ---------- caches de desenho (feitos uma vez; por quadro só drawImage) ---------- */
  var CACHE = {}, nCache = 0;
  function cacheCv(k, w, h, fn) {
    if (CACHE[k]) return CACHE[k];
    if (++nCache > 160) { CACHE = {}; nCache = 1; }        // nunca cresce sem limite
    var cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h));
    fn(cv.getContext('2d'), cv.width, cv.height);
    return (CACHE[k] = cv);
  }
  function aleat(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function sprEstouro(cor) {     // brilho da junção: miolo branco, cor da esfera, raios
    return cacheCv('est|' + cor, 160, 160, function (g, S) {
      var c = S / 2, gr = g.createRadialGradient(c, c, 0, c, c, c);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.16, 'rgba(255,244,200,.95)'); gr.addColorStop(.4, cor); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, S, S);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (var i = 0; i < 16; i++) {
        var a = i / 16 * 6.2832, l = c * (i % 2 ? .62 : .97);
        g.strokeStyle = i % 2 ? 'rgba(255,220,150,.55)' : 'rgba(255,240,200,.9)'; g.lineWidth = i % 2 ? 2 : 3.5;
        g.beginPath(); g.moveTo(c + Math.cos(a) * c * .12, c + Math.sin(a) * c * .12); g.lineTo(c + Math.cos(a) * l, c + Math.sin(a) * l); g.stroke();
      }
    });
  }
  function sprAuraGuardiao(rp) {   // chamas roxas em volta do Guardião
    var S = Math.ceil(rp * 3.6);
    return cacheCv('ga|' + Math.round(rp), S, S, function (g, S) {
      var c = S / 2, r = rp, h = g.createRadialGradient(c, c, r * .8, c, c, r * 1.7);
      h.addColorStop(0, 'rgba(180,90,255,.85)'); h.addColorStop(1, 'rgba(120,40,255,0)'); g.fillStyle = h; g.fillRect(0, 0, S, S);
      g.globalCompositeOperation = 'lighter';
      var rnd = aleat(91);
      for (var i = 0; i < 26; i++) {
        var a = i / 26 * 6.2832 + rnd() * .12, l = r * (1.22 + rnd() * .55), w = r * (.1 + rnd() * .1);
        g.save(); g.translate(c, c); g.rotate(a);
        var f = g.createLinearGradient(r * .85, 0, l, 0); f.addColorStop(0, 'rgba(225,150,255,.95)'); f.addColorStop(1, 'rgba(140,60,255,0)');
        g.fillStyle = f; g.beginPath(); g.moveTo(r * .85, -w); g.quadraticCurveTo(l * .88, -w * .35, l, 0); g.quadraticCurveTo(l * .88, w * .35, r * .85, w); g.closePath(); g.fill(); g.restore();
      }
    });
  }
  function sprGuardiao(rp, vidas) {  // corpo escuro, olhos raivosos e coroa de 3 pontas (uma some por vida perdida)
    var S = Math.ceil(rp * 3);
    return cacheCv('gc|' + Math.round(rp) + '|' + vidas, S, S, function (g, S) {
      var c = S / 2 + rp * .15, x = S / 2, r = rp;
      var b = g.createRadialGradient(x - r * .3, c - r * .35, r * .05, x, c, r);
      b.addColorStop(0, '#5d4189'); b.addColorStop(.55, '#2a1a48'); b.addColorStop(1, '#0d0720');
      g.fillStyle = b; g.beginPath(); g.arc(x, c, r, 0, 6.2832); g.fill();
      g.lineWidth = r * .2; g.strokeStyle = 'rgba(170,90,255,.28)'; g.stroke();
      g.lineWidth = r * .065; g.strokeStyle = 'rgba(205,140,255,.95)'; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.ellipse(x - r * .25, c - r * .52, r * .45, r * .17, -.3, 0, 6.2832); g.fill();
      [-1, 1].forEach(function (s) {
        g.save(); g.translate(x + s * r * .34, c + r * .3); g.rotate(s * .4);
        var e = g.createRadialGradient(0, 0, 0, 0, 0, r * .3);
        e.addColorStop(0, 'rgba(255,225,255,1)'); e.addColorStop(.35, 'rgba(214,92,255,.95)'); e.addColorStop(1, 'rgba(150,40,255,0)');
        g.fillStyle = e; g.beginPath(); g.ellipse(0, 0, r * .3, r * .15, 0, 0, 6.2832); g.fill();
        g.fillStyle = '#fbeaff'; g.beginPath(); g.moveTo(-r * .18, -r * .01); g.quadraticCurveTo(0, r * .1, r * .18, -r * .08); g.quadraticCurveTo(0, r * .02, -r * .18, -r * .01); g.fill();
        g.restore();
      });
      var cy = c - r * .86, w = r * .62, alt = [.5, .7, .5];
      g.lineJoin = 'round';
      function coroa(lw, cor, enche) {
        g.lineWidth = lw; g.strokeStyle = cor;
        g.beginPath(); g.moveTo(x - w, cy); g.lineTo(x + w, cy); g.stroke();
        for (var i = 0; i < 3; i++) {
          if (i >= vidas) continue;
          var px = x + (i - 1) * w * .82;
          g.beginPath(); g.moveTo(px - w * .32, cy); g.lineTo(px, cy - r * alt[i]); g.lineTo(px + w * .32, cy); g.closePath();
          if (enche) { g.fillStyle = 'rgba(130,50,220,.45)'; g.fill(); }
          g.stroke();
        }
      }
      coroa(r * .2, 'rgba(170,90,255,.3)', false);
      coroa(r * .065, '#dca8ff', true);
    });
  }
  function sprGelo(rp) {           // casca de gelo com rachaduras
    var S = Math.ceil(rp * 2.5);
    return cacheCv('ge|' + Math.round(rp), S, S, function (g, S) {
      var c = S / 2, r = rp, rnd = aleat(Math.round(rp) * 7 + 3);
      var b = g.createRadialGradient(c - r * .3, c - r * .35, r * .1, c, c, r);
      b.addColorStop(0, 'rgba(235,250,255,.9)'); b.addColorStop(.45, 'rgba(110,190,255,.62)'); b.addColorStop(1, 'rgba(30,100,220,.85)');
      g.fillStyle = b; g.beginPath(); g.arc(c, c, r, 0, 6.2832); g.fill();
      g.lineWidth = r * .22; g.strokeStyle = 'rgba(120,210,255,.28)'; g.beginPath(); g.arc(c, c, r * 1.05, 0, 6.2832); g.stroke();
      g.lineWidth = r * .06; g.strokeStyle = 'rgba(225,248,255,.95)'; g.beginPath(); g.arc(c, c, r, 0, 6.2832); g.stroke();
      g.save(); g.beginPath(); g.arc(c, c, r * .97, 0, 6.2832); g.clip();
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineCap = 'round';
      function rachar(x, y, a, l, n) {
        if (n <= 0 || l < r * .06) return;
        var x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l;
        g.lineWidth = Math.max(1, r * .02 * n); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
        rachar(x2, y2, a + (rnd() - .5) * 1.1, l * .7, n - 1);
        if (rnd() < .55) rachar(x2, y2, a + (rnd() < .5 ? -1 : 1) * (.6 + rnd() * .6), l * .55, n - 1);
      }
      for (var i = 0; i < 6; i++) rachar(c + (rnd() - .5) * r * .2, c + (rnd() - .5) * r * .2, i / 6 * 6.2832 + rnd() * .5, r * .42, 3);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(c - r * .3, c - r * .5, r * .38, r * .14, -.4, 0, 6.2832); g.fill();
      g.restore();
    });
  }
  function sprCometa(cor) {        // cabeça brilhante dos cometas do céu
    return cacheCv('co|' + cor, 64, 64, function (g, S) {
      var c = S / 2, gr = g.createRadialGradient(c, c, 0, c, c, c);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, cor); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, S, S);
    });
  }

  /* ---------- céu atrás do pote: fundo pintado uma vez + cometas/estrelas animados a 30 fps ---------- */
  var CEU = null;
  function prepararCeu() {
    var t = $('#t-queda'), f = $('.q-ceu-fundo', t), a = $('.q-ceu-anim', t); if (!f || !a) return;
    var w = Math.max(320, innerWidth), h = Math.max(200, innerHeight), d = Math.min(1.5, devicePixelRatio || 1);
    if (corpoTem('perf-fraco') || corpoTem('leve')) d = 1;
    var tinha = CEU && CEU.rodando;
    CEU = { f: f, a: a, g: a.getContext('2d'), w: w, h: h, ultimo: 0, rodando: !!tinha, estrelas: [], cometas: [] };
    f.width = Math.round(w * d); f.height = Math.round(h * d);
    a.width = Math.round(w); a.height = Math.round(h);            // camada animada em 1× (leve)
    var g = f.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    pintarFundoCeu(g, w, h);
    var rnd = aleat(4242);
    for (var i = 0; i < 34; i++) CEU.estrelas.push({ x: rnd() * w, y: rnd() * h * .85, r: .8 + rnd() * 1.6, f: rnd() * 6.28, v: .5 + rnd() });
    CEU.cometas.push(novoCometa(.08, '#9fdcff'), novoCometa(.62, '#c48bff'));
    CEU.cometas[0].x = w * .2; CEU.cometas[0].y = h * .2;          // já começam no céu, como na imagem
    CEU.cometas[1].x = w * .72; CEU.cometas[1].y = h * .13;
  }
  function novoCometa(px, cor) {
    var w = CEU.w, h = CEU.h, ang = 2.55 + Math.random() * .25, v = (w / 7) * (.8 + Math.random() * .5);   // descem para a esquerda
    return { x: w * (px + Math.random() * .3), y: -h * .05, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, cor: cor, cauda: w * (.09 + Math.random() * .05), espera: 0 };
  }
  function pintarFundoCeu(g, w, h) {
    var rnd = aleat(777), i;
    var bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#060418'); bg.addColorStop(.5, '#0c0730'); bg.addColorStop(1, '#100828');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    [[.78, .42, .5, 'rgba(120,50,255,.34)'], [.9, .16, .3, 'rgba(200,70,255,.22)'], [.14, .3, .34, 'rgba(40,90,255,.22)'],
     [.32, .78, .32, 'rgba(190,60,220,.15)'], [.55, .12, .26, 'rgba(70,40,200,.18)'], [.68, .7, .34, 'rgba(90,40,230,.2)']].forEach(function (n) {
      var r = w * n[2], gr = g.createRadialGradient(w * n[0], h * n[1], 0, w * n[0], h * n[1], r);
      gr.addColorStop(0, n[3]); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(w * n[0] - r, h * n[1] - r, r * 2, r * 2);
    });
    for (i = 0; i < 1100; i++) {           // faixa da galáxia na diagonal (direita)
      var k = rnd(), sx = w * (.5 + k * .55), sy = h * (1.05 - k * .95), sp = (rnd() + rnd() + rnd() - 1.5) * w * .07;
      g.fillStyle = 'rgba(' + (180 + rnd() * 75 | 0) + ',' + (150 + rnd() * 80 | 0) + ',255,' + (.05 + rnd() * .22).toFixed(2) + ')';
      g.fillRect(sx + sp, sy + sp * .7, 1.2, 1.2);
    }
    for (i = 0; i < 260; i++) {
      var x = rnd() * w, y = rnd() * h * .9, r = rnd() < .9 ? .4 + rnd() * .8 : 1.2 + rnd() * 1.1, al = .35 + rnd() * .6;
      g.fillStyle = 'rgba(225,230,255,' + al.toFixed(2) + ')'; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
      if (r > 1.6) { g.strokeStyle = 'rgba(200,215,255,.45)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x - r * 4, y); g.lineTo(x + r * 4, y); g.moveTo(x, y - r * 4); g.lineTo(x, y + r * 4); g.stroke(); }
    }
    g.globalCompositeOperation = 'source-over';
    function serra(x0, x1, base, alt, lado) {   // montanhas rochosas nas laterais
      var pts = [], n = 22; for (var j = 0; j <= n; j++) { var k = j / n, x = x0 + (x1 - x0) * k, e = lado < 0 ? 1 - k : k; pts.push([x, h * (base - alt * Math.pow(e, .8) * (.55 + rnd() * .45))]); }
      var gr = g.createLinearGradient(0, h * (base - alt), 0, h); gr.addColorStop(0, '#1c1036'); gr.addColorStop(1, '#07040f');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x0, h); pts.forEach(function (p) { g.lineTo(p[0], p[1]); }); g.lineTo(x1, h); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(150,90,255,.35)'; g.lineWidth = 1.2; g.beginPath(); pts.forEach(function (p, j) { if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
    }
    serra(0, w * .3, .98, .42, -1); serra(w * .7, w, .98, .4, 1);
    serra(w * .12, w * .42, 1.0, .2, 1); serra(w * .58, w * .9, 1.0, .22, -1);
    var neb = g.createLinearGradient(0, h * .82, 0, h); neb.addColorStop(0, 'rgba(60,20,120,0)'); neb.addColorStop(1, 'rgba(70,30,150,.35)');
    g.fillStyle = neb; g.fillRect(0, h * .82, w, h * .18);
  }
  function iniciarCeu() { if (!CEU || CEU.rodando) return; CEU.rodando = true; requestAnimationFrame(passoCeu); }
  function passoCeu(t) {
    if (!CEU) return;
    var tela = document.getElementById('t-queda');
    if (!tela || !tela.classList.contains('ativa')) { CEU.rodando = false; return; }
    requestAnimationFrame(passoCeu);
    if (document.hidden || (Q && Q.pausa)) return;
    var dtc = t - (CEU.ultimo || t); if (CEU.ultimo && dtc < 32) return;      // 30 fps bastam para o céu
    CEU.ultimo = t; dtc = Math.min(100, dtc) / 1000;
    var g = CEU.g, w = CEU.w, h = CEU.h, critico = corpoTem('perf-critico');
    g.clearRect(0, 0, w, h);
    if (!critico) {
      CEU.estrelas.forEach(function (s) {
        var al = .25 + .75 * Math.abs(Math.sin(t / 1100 * s.v + s.f));
        g.globalAlpha = al; g.fillStyle = '#eef2ff'; g.fillRect(s.x - s.r * .5, s.y - s.r * .5, s.r, s.r);
        if (al > .85) { g.globalAlpha = (al - .85) * 4; g.fillRect(s.x - s.r * 2.5, s.y - .4, s.r * 5, .8); g.fillRect(s.x - .4, s.y - s.r * 2.5, .8, s.r * 5); }
      });
      g.globalAlpha = 1;
      CEU.cometas.forEach(function (c, i) {
        if (c.espera > 0) { c.espera -= dtc; return; }
        c.x += c.vx * dtc; c.y += c.vy * dtc;
        if (c.x < -w * .2 || c.y > h * .8) { var n = novoCometa(i ? .62 : .08, c.cor); n.espera = 2 + Math.random() * 5; CEU.cometas[i] = n; return; }
        desenharCometa(g, c.x, c.y, c.vx, c.vy, c.cauda, c.cor, 5);
      });
    }
    if (Q && Q.missao.tipo === 'pares' && !Q.missao.feito && !Q.missao.perdeu && Q.cometa.t0) {   // o cometa da missão (×2)
      var k = Math.min(1, (t - Q.cometa.t0) / Q.cometa.dur), kx = -w * .05 + k * w * 1.1, ky = h * .07 + Math.sin(k * 3.1) * h * .03;
      desenharCometa(g, kx, ky, 1, .12, w * .16, '#ffd27a', 9);
      g.fillStyle = '#ffd23f'; g.font = '800 ' + Math.round(h * .045) + 'px ' + FONTE_Q; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('×2', kx + 14, ky - 4);
    }
  }
  function desenharCometa(g, x, y, vx, vy, cauda, cor, cab) {
    var l = Math.hypot(vx, vy) || 1, tx = x - vx / l * cauda, ty = y - vy / l * cauda;
    var gr = g.createLinearGradient(tx, ty, x, y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, cor);
    g.strokeStyle = gr; g.lineCap = 'round';
    g.globalAlpha = .35; g.lineWidth = cab * 1.4; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke();
    g.globalAlpha = 1; g.lineWidth = cab * .45; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke();
    var s = sprCometa(cor); g.drawImage(s, x - cab * 2.2, y - cab * 2.2, cab * 4.4, cab * 4.4);
  }

  /* --- MISSÃO DA PARTIDA — um objetivo sorteado por partida, com bônus (e +1 carga em cada poder) ao cumprir --- */
  function sorteiaMissao() {
    var tipos = [
      { tipo: 'pares', txt: function (n) { return 'Junte ' + n + ' pares antes do cometa passar'; }, alvo: 3, bonus: 2000, cometa: 45000, prog: 0 },
      { tipo: 'faixa', txt: function (n) { return 'Alcance a faixa ' + String(n).padStart(2, '0') + ' sem encostar na linha'; }, alvo: 4, bonus: 2500, prog: 0 },
      { tipo: 'guardiao', txt: function () { return 'Quebre a coroa de um Guardião'; }, alvo: 1, bonus: 2200, prog: 0 }
    ];
    return tipos[Math.floor(Math.random() * tipos.length)];
  }
  function missaoFrac(m) { return m.tipo === 'guardiao' ? m.txt() : m.txt(m.alvo); }
  function progMissao(m) {
    if (m.feito) return 1;
    if (m.tipo === 'pares') return Math.min(1, m.prog / m.alvo);
    if (m.tipo === 'faixa') return Math.min(1, Math.max(0, ((Q.maxFaixa || 1) - 1) / (m.alvo - 1)));
    return Math.min(1, Q.guard ? (Q.guard.vidasMax - Q.guard.vidas) / Q.guard.vidasMax : 0);
  }
  function atualizarMissao() {
    var t = $('#t-queda'); if (!t || !Q) return;
    var c = $('.q-missao', t); if (!c) return;
    c.classList.toggle('feita', !!Q.missao.feito);
    c.classList.toggle('perdeu', !!Q.missao.perdeu);
    $('b', c).textContent = missaoFrac(Q.missao) + (Q.missao.feito ? ' ✓' : Q.missao.perdeu ? ' ✗' : '');
    $('.q-mis-barra i', c).style.width = (100 * progMissao(Q.missao)).toFixed(0) + '%';
  }
  function texto(txt, x, y, cor, tam, sub, dur, tipo) {
    if (tipo === 'pts') Q.textos = Q.textos.filter(function (o) { return o.tipo !== 'pts'; });   // só o placar da última junção (como o "+300 COMBO ×3" da arte)
    if (Q.textos.length > 6) Q.textos.shift();
    Q.textos.push({ tipo: tipo || '', txt: txt, x: x, y: y, cor: cor || 'ouro', tam: tam || Q.base * .8, sub: sub || '', t: performance.now(), dur: dur || 1200 }); }
  function missaoFeita() {
    var m = Q.missao; if (m.feito || m.perdeu) return;
    m.feito = true; Q.pts += m.bonus;
    Object.keys(Q.cargas).forEach(function (k) { Q.cargas[k] = Math.min(9, Q.cargas[k] + 1); });
    texto('MISSÃO CUMPRIDA', Q.w / 2, Q.h * .38, 'verde', Q.base * .85, '+' + m.bonus.toLocaleString('pt-BR') + ' · +1 em cada poder', 2000);
    window.Sons && Sons.tocar('evoluir');
    if (navigator.vibrate) try { navigator.vibrate([30, 60, 30]); } catch (e) { }
    placar(); atualizarMissao(); atualizarPoderes();
  }
  function verMissaoFaixa() {
    var m = Q.missao;
    if (m.tipo !== 'faixa' || m.feito || m.perdeu) return;
    if ((Q.maxFaixa || 1) >= m.alvo) missaoFeita();
  }
  function verMissaoPares(t) {
    var m = Q.missao;
    if (m.tipo !== 'pares' || m.feito || m.perdeu) return;
    if (!Q.cometa.t0) Q.cometa.t0 = t;
    if (m.prog >= m.alvo) { missaoFeita(); return; }
    if (t - Q.cometa.t0 >= Q.cometa.dur) { m.perdeu = true; atualizarMissao(); }
  }
  /* --- GUARDIÃO — esfera coroada que não se junta com nada; junções perto dele quebram a coroa --- */
  function soltarGuardiao() {
    var r = Q.base * 2.3, x = Q.w * (.3 + Math.random() * .4), t = performance.now();
    var g = { guardiao: true, r: r, x: x, y: r + 2, px: x, py: r + 2, nasc: t, vidas: 3, vidasMax: 3, nivel: 0 };
    Q.bolas.push(g); Q.guard = g;
    texto('GUARDIÃO!', x, r * 2.4, 'roxo', Q.base * .8);
    window.Sons && Sons.tocar('erro');
  }
  function acertarGuardiaoQ(g, x, y, rr) {
    if (Math.hypot(g.x - x, g.y - y) > g.r + rr + Q.base * 1.5) return;
    g.vidas--; Q.pts += 120;
    texto('COROA -1', g.x, g.y - g.r * 1.2, 'roxo', Q.base * .55);
    if (g.vidas <= 0) {
      Q.bolas = Q.bolas.filter(function (q) { return q !== g; }); Q.guard = null;
      Q.pts += 500; Q.proxGuard = Q.pts + 1800;
      Q.estouros.push({ x: g.x, y: g.y, r: g.r * 2.2, cor: 'rgb(190,110,255)', t: performance.now() });
      texto('GUARDIÃO QUEBRADO', g.x, g.y, 'roxo', Q.base * .7, '+500');
      if (Q.missao.tipo === 'guardiao') missaoFeita();
      window.Sons && Sons.tocar('evoluir');
      if (navigator.vibrate) try { navigator.vibrate([20, 40, 60]); } catch (e) { }
    }
    placar();
  }
  function mostrarErroQ(er) {    // o erro aparece na tela — nada morre em silêncio
    try {
      var msg = String((er && er.message) || er).slice(0, 160);
      var f = document.querySelector('#t-queda .q-fim');
      if (f) { f.hidden = false; var b = f.querySelector('b'), s = f.querySelector('small');
        if (b) b.textContent = 'Ops — erro no Modo Queda';
        if (s) s.textContent = msg + ' · ' + VERSAO_Q + (ehApp() ? ' · app' : ' · web'); }
      try { localStorage.setItem('nerael_queda_erro', msg); } catch (e2) { }
      if (typeof console !== 'undefined') console.error('Modo Queda:', er);
    } catch (e3) { }
  }
  function iniciarQueda() {
    try { iniciarQuedaInt(); } catch (er) { mostrarErroQ(er); }
  }
  function iniciarQuedaInt() {
    var t = $('#t-queda'), cv = $('#queda-canvas', t);
    if (Q) { Q.parar = true; }
    Q = { cv: cv, ctx: cv.getContext('2d'), bolas: [], pts: 0, prox: sorteio(), mira: .5, fim: false, acima: 0, parar: false, ult: 0, combo: 0, ultJunta: 0, ultT: undefined,
      semSombra: corpoTem('perf-critico') || corpoTem('leve'), energia: 0, maxFaixa: 1, haGelo: false, guard: null, missao: sorteiaMissao(), cometa: { t0: 0, dur: 0 },
      textos: [], raios: [], estouros: [], cargas: { ima: CARGAS.ima, gelo: CARGAS.gelo, nova: CARGAS.nova }, congela: 0, pausa: false, proxX: -1 };
    Q.cometa.dur = Q.missao.cometa || 1;
    Q.proxGuard = Q.missao.tipo === 'guardiao' ? 350 : 1500;
    Q.atual = sorteio();
    var mc = $('.q-missao', t); if (mc) mc.classList.remove('feita', 'perdeu');
    $('.q-fim', t).hidden = true; $('.q-menu', t).hidden = true;
    var v = $('.q-ver', t); if (v) v.textContent = VERSAO_Q + (ehApp() ? ' · aplicativo' : ' · navegador');
    prepararCeu(); iniciarCeu();
    medirQ();
    desenharProx();
    placar(); atualizarMissao(); atualizarPoderes(); desenharHistQ();
    requestAnimationFrame(passo);
  }
  function medirQ() {
    var r = Q.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    if (('ontouchstart' in window)) d = Math.min(d, 1.75);           // celular: nitidez boa sem pesar
    if (corpoTem('perf-fraco')) d = Math.min(d, 1.25);
    if (corpoTem('perf-critico') || corpoTem('leve')) d = 1;
    Q.w = Math.max(50, r.width); Q.h = Math.max(50, r.height); Q.d = d;
    Q.cv.width = Math.round(Q.w * d); Q.cv.height = Math.round(Q.h * d);
    Q.base = Q.w / 11; Q.linha = Q.h * 0.14;            // esferas no tamanho da concept art
    var pal = $('#t-queda .q-palco'), pr = pal ? pal.getBoundingClientRect() : r, el = $('#t-queda .q-prox');
    Q.cvX = r.left - pr.left; Q.proxW = el ? el.getBoundingClientRect().width : 0; Q.proxX = -1;
    Q.escala = pr.width / (pal ? pal.offsetWidth || pr.width : pr.width) || 1;
  }
  function placar() {
    var t = $('#t-queda'); $('.q-pts', t).textContent = Q.pts.toLocaleString('pt-BR'); $('.q-rec', t).textContent = Math.max(melhor(), Q.pts).toLocaleString('pt-BR');
    var en = $('.q-en-barra i', t), bt = $('.q-en-btn', t);
    if (en) en.style.height = (Q.energia || 0) + '%';
    if (bt) bt.classList.toggle('pronto', (Q.energia || 0) >= 100);
  }
  function atualizarPoderes() {
    var t = $('#t-queda'); if (!t || !Q) return;
    t.querySelectorAll('.q-pod').forEach(function (b) {
      var k = b.getAttribute('data-pod'), n = Q.cargas[k] || 0, i = b.querySelector('i');
      if (i) i.textContent = n; b.classList.toggle('vazio', n <= 0);
      if (k === 'gelo') b.classList.toggle('ativo', Q.congela > performance.now());
    });
  }
  function desenharProx() {       // PRÓXIMA: a esfera da vez acima do pote (desenhada uma vez por troca)
    var cv = $('#t-queda .q-prox-cv'); if (!cv || !Q.atual) return;
    var r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), S = Math.max(24, Math.round(r.width * d));
    cv.width = cv.height = S;
    var g = cv.getContext('2d'), rr = S * .42, s = E.sprite(Q.atual, rr, !!Q.semSombra);
    g.clearRect(0, 0, S, S); g.drawImage(s, S / 2 - s.width / 2, S / 2 - s.height / 2);
    numero(g, Q.atual.nivel, S / 2, S / 2, rr);
  }
  function numero(c, nv, x, y, r) {
    c.font = '800 ' + Math.max(9, r * .62).toFixed(1) + 'px ' + FONTE_Q; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = Math.max(1.5, r * .1); c.strokeStyle = 'rgba(10,6,40,.55)'; c.lineJoin = 'round';
    var s = String(nv).padStart(2, '0'); c.strokeText(s, x, y + r * .04); c.fillStyle = 'rgba(255,255,255,.96)'; c.fillText(s, x, y + r * .04);
  }
  function soltar() {
    if (!Q || Q.fim || Q.pausa || performance.now() - Q.ult < 380) return;
    Q.ult = performance.now();
    var r = raioQ(Q.atual.nivel, Q.base), x = Math.max(r, Math.min(Q.w - r, Q.mira * Q.w));
    var nb = { it: Q.atual, r: r, x: x, y: r + 2, px: x, py: r + 2, nasc: performance.now() };
    if (!Q.haGelo && Q.bolas.length > 5 && Math.random() < .08) { nb.gelo = true; Q.haGelo = true; texto('GELO!', x, r * 3, 'gelo', Q.base * .6); }
    Q.bolas.push(nb);
    window.Sons && Sons.tocar('por');
    Q.atual = Q.prox; Q.prox = sorteio(); desenharProx();
  }
  function raio(x1, y1, x2, y2) {   // caminho em zigue-zague para o relâmpago da reação em cadeia
    var pts = [[x1, y1]], n = 6, dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1;
    for (var i = 1; i < n; i++) { var k = i / n, j = (Math.random() - .5) * l * .22; pts.push([x1 + dx * k - dy / l * j, y1 + dy * k + dx / l * j]); }
    pts.push([x2, y2]); return { pts: pts, t: performance.now() };
  }
  function juntar(a, b) {         // duas iguais se tocaram: o motor do jogo diz o que elas viram (Evoluir do par)
    var r = J.motor().evoluir([a.it, b.it]);
    if (!r || r.erro || !r.item) return false;
    var nv = r.item, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, rr = raioQ(nv.nivel, Q.base);
    Q.bolas = Q.bolas.filter(function (q) { return q !== a && q !== b; });
    Q.bolas.push({ it: nv, r: rr, x: x, y: y, px: x, py: y + 1, nasc: performance.now() });
    var agora = performance.now();
    Q.combo = (agora - (Q.ultJunta || 0) < 2500) ? (Q.combo || 0) + 1 : 1; Q.ultJunta = agora;
    var dobro = Q.missao.tipo === 'pares' && !Q.missao.feito && !Q.missao.perdeu ? 2 : 1;   // cometa: junções em dobro
    var ganho = Math.round(10 * nv.nivel * nv.nivel * (1 + 0.25 * (Q.combo - 1)) * dobro);
    Q.pts += ganho;
    Q.maxFaixa = Math.max(Q.maxFaixa || 1, nv.nivel);
    Q.energia = Math.min(100, (Q.energia || 0) + 14);
    Q.estouros.push({ x: x, y: y, r: rr * 2.6, cor: corDe(nv), t: agora });
    texto('+' + ganho.toLocaleString('pt-BR'), x, y - rr * 1.4, 'ouro', Q.base * (Q.combo > 1 ? 1.05 : .8), Q.combo > 1 ? 'COMBO ×' + Q.combo : (dobro > 1 ? 'COMETA ×2' : ''), 1100, 'pts');
    window.Sons && Sons.tocar(nv.nivel >= 3 ? 'evoluir' : 'fundir');
    if (navigator.vibrate) try { navigator.vibrate(nv.nivel >= 3 ? 30 : 12); } catch (e) { }
    /* reação em cadeia: a onda empurra as vizinhas (relâmpagos até elas) — o empurrão pode fazer outro par se tocar */
    var nr = 0;
    Q.bolas.forEach(function (q) {
      var dx = q.x - x, dy = q.y - y, dd = Math.hypot(dx, dy) || .01;
      if (dd < rr * 3.2 && dd > 1) {
        var f = (1 - dd / (rr * 3.2)) * Q.h * .0022; q.px = q.x - dx / dd * f; q.py = q.y - dy / dd * f;
        if (nr < 4 && !corpoTem('perf-critico')) { Q.raios.push(raio(x, y, q.x, q.y)); nr++; }
      }
    });
    Q.bolas.forEach(function (q) {
      if (q.gelo && Math.hypot(q.x - x, q.y - y) < q.r + rr + Q.base) { q.gelo = false; Q.haGelo = false; texto('DESTRAVADA!', q.x, q.y - q.r, 'gelo', Q.base * .5); }
      if (q.guardiao) acertarGuardiaoQ(q, x, y, rr);
    });
    if (Q.missao.tipo === 'pares' && !Q.missao.feito && !Q.missao.perdeu) Q.missao.prog++;
    verMissaoFaixa();
    if (Q.pts >= (Q.proxGuard || 1500) && !Q.guard && !Q.missao.perdeu) { soltarGuardiao(); Q.proxGuard = 1e12; }
    placar(); atualizarMissao();
    return true;
  }
  function dispararPulso() {     // barra cheia → o jogador empurra a pilha para cima e para os lados
    if (!Q || Q.fim || Q.pausa || (Q.energia || 0) < 100) return;
    Q.energia = 0;
    Q.bolas.forEach(function (b) { var dx = b.x - Q.w / 2; b.py = b.y + Q.h * .014; b.px = b.x - dx * .012; });
    Q.estouros.push({ x: Q.w / 2, y: Q.h * .85, r: Q.w * .55, cor: 'rgb(255,170,40)', t: performance.now() });
    texto('PULSO!', Q.w / 2, Q.h * .55, 'ouro', Q.base * 1.1);
    window.Sons && Sons.tocar('fundir');
    if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) { }
    placar();
  }
  /* --- PODERES (os 3 botões redondos à direita, com cargas) --- */
  function usarPoder(k) {
    if (!Q || Q.fim || Q.pausa) return;
    if ((Q.cargas[k] || 0) <= 0) { texto('SEM CARGAS', Q.w / 2, Q.h * .3, 'cinza', Q.base * .55); return; }
    var ok = k === 'ima' ? poderIma() : k === 'gelo' ? poderGelo() : poderNova();
    if (ok) { Q.cargas[k]--; atualizarPoderes(); if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) { } }
  }
  function poderIma() {          // ÍMÃ: puxa o par igual mais próximo até se tocarem (junção na hora)
    var B = Q.bolas, par = null, md = 1e9;
    for (var i = 0; i < B.length; i++) for (var j = i + 1; j < B.length; j++) {
      var a = B[i], b = B[j]; if (a.guardiao || b.guardiao || a.gelo || b.gelo || a.it.id !== b.it.id) continue;
      var d = Math.hypot(a.x - b.x, a.y - b.y); if (d < md) { md = d; par = [a, b]; }
    }
    if (!par) { texto('NENHUM PAR NO POTE', Q.w / 2, Q.h * .3, 'cinza', Q.base * .5); return false; }
    var p = par[0], q = par[1], dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1;
    Q.raios.push(raio(p.x, p.y, q.x, q.y));
    q.x = p.x + dx / l * (p.r + q.r - 2); q.y = p.y + dy / l * (p.r + q.r - 2); q.px = q.x; q.py = q.y;
    texto('ÍMÃ!', p.x, p.y - p.r * 1.6, 'roxo', Q.base * .7);
    window.Sons && Sons.tocar('por');
    return true;
  }
  function poderGelo() {         // GELO DO TEMPO: 8 s com a queda lenta e a linha de limite desligada
    Q.congela = performance.now() + 8000;
    texto('TEMPO CONGELADO', Q.w / 2, Q.h * .32, 'gelo', Q.base * .75, '8 segundos sem perigo na linha');
    window.Sons && Sons.tocar('desbloqueio');
    return true;
  }
  function poderNova() {         // SUPERNOVA: explode o topo da pilha (o Guardião só perde uma ponta da coroa)
    var top = null; Q.bolas.forEach(function (b) { if (!top || b.y - b.r < top.y - top.r) top = b; });
    if (!top) { texto('POTE VAZIO', Q.w / 2, Q.h * .3, 'cinza', Q.base * .5); return false; }
    var R = Q.base * 2.6, cx = top.x, cy = top.y, g = null;
    Q.bolas = Q.bolas.filter(function (b) {
      if (b.guardiao) { if (Math.hypot(b.x - cx, b.y - cy) < R + b.r) g = b; return true; }
      return Math.hypot(b.x - cx, b.y - cy) > R + b.r * .3;
    });
    Q.haGelo = Q.bolas.some(function (b) { return b.gelo; });
    if (g) acertarGuardiaoQ(g, g.x, g.y, 0);
    Q.estouros.push({ x: cx, y: cy, r: R * 1.6, cor: 'rgb(255,150,30)', t: performance.now() });
    texto('SUPERNOVA!', cx, Math.max(Q.base, cy - R), 'ouro', Q.base * .9);
    window.Sons && Sons.tocar('evoluir');
    return true;
  }
  function fisica(dt) {         // passo fixo — gravidade e atrito iguais em qualquer aparelho
    var B = Q.bolas, lento = Q.congela > performance.now() ? .35 : 1, g = Q.h * 0.0009 * dt * lento, i, j, fr = Math.pow(.985, dt);
    B.forEach(function (b) { var vx = (b.x - b.px) * fr, vy = (b.y - b.py) * fr; b.px = b.x; b.py = b.y; b.x += vx * dt; b.y += vy * dt + g; });
    for (var k = 0; k < 5; k++) {
      for (i = 0; i < B.length; i++) {
        var a = B[i];
        if (a.x < a.r) a.x = a.r; if (a.x > Q.w - a.r) a.x = Q.w - a.r; if (a.y > Q.h - a.r) a.y = Q.h - a.r;
        for (j = i + 1; j < B.length; j++) {
          var b = B[j], dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy) || 0.01, m = a.r + b.r;
          if (dd < m) {
            if (!a.guardiao && !b.guardiao && !a.gelo && !b.gelo && a.it.id === b.it.id && juntar(a, b)) return;   // uma junção por passo
            var s = (m - dd) / 2, nx = dx / dd, ny = dy / dd;
            a.x -= nx * s; a.y -= ny * s; b.x += nx * s; b.y += ny * s;
          }
        }
      }
    }
  }
  function passo(t) {            // 1º erro ativa o modo seguro (sem efeitos); 2º mostra a mensagem e para
    if (!Q || Q.parar) return;
    try { passoInt(t); } catch (er) {
      if (!Q.modoSeguro) { Q.modoSeguro = true; Q.semSombra = true; requestAnimationFrame(passo); }
      else mostrarErroQ(er);
    }
  }
  function corTexto(c, nome, y, tam) {
    if (nome === 'ouro') { var gr = c.createLinearGradient(0, y - tam * .5, 0, y + tam * .5); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(.5, '#ffc21a'); gr.addColorStop(1, '#ff7a00'); return gr; }
    return nome === 'verde' ? '#7dffa8' : nome === 'roxo' ? '#e2b8ff' : nome === 'gelo' ? '#bfeaff' : '#c9c3f3';
  }
  function passoInt(t) {
    if (!Q || Q.parar) return;
    if (!document.getElementById('t-queda').classList.contains('ativa')) { Q.parar = true; return; }
    if (document.hidden || Q.pausa) { Q.ultT = t; requestAnimationFrame(passo); return; }   // pausa: não queima bateria
    if (!Q.fim) {
      var dtp = Math.min(3, (t - (Q.ultT === undefined ? t : Q.ultT)) / 16.7);
      var passos = Math.max(1, Math.min(3, Math.round(dtp)));
      for (var p = 0; p < passos; p++) fisica(1);
    }
    Q.ultT = t;
    var c = Q.ctx, d = Q.d, leveQ = Q.semSombra || Q.modoSeguro, congelado = Q.congela > t;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, Q.w, Q.h);
    if (Q.missao.tipo === 'pares' && !Q.missao.feito && !Q.missao.perdeu && !Q.fim) verMissaoPares(t);
    if (congelado) {             // Gelo do Tempo: véu azul e contagem
      c.fillStyle = 'rgba(90,180,255,.10)'; c.fillRect(0, 0, Q.w, Q.h);
      c.fillStyle = '#bfeaff'; c.font = '800 ' + (Q.base * .5).toFixed(0) + 'px ' + FONTE_Q; c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillText('❄ ' + Math.ceil((Q.congela - t) / 1000) + ' s', Q.w / 2, Q.linha + 6);
    }
    var perigo = !congelado && Q.bolas.some(function (b) { return b.y - b.r < Q.linha + Q.base; });
    c.setLineDash([6, 8]); c.strokeStyle = congelado ? 'rgba(160,220,255,.5)' : perigo ? 'rgba(255,110,150,' + (.6 + .4 * Math.abs(Math.sin(t / 130))) + ')' : 'rgba(255,170,210,.32)';
    c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, Q.linha); c.lineTo(Q.w, Q.linha); c.stroke(); c.setLineDash([]);
    if (!Q.fim) {                // mira: a PRÓXIMA (acima do pote) segue o dedo; linha pontilhada vermelha até o fundo
      var ra = raioQ(Q.atual.nivel, Q.base), xa = Math.max(ra, Math.min(Q.w - ra, Q.mira * Q.w));
      c.setLineDash([.1, 11]); c.lineCap = 'round'; c.lineWidth = 3.2; c.strokeStyle = 'rgba(255,70,70,.85)';
      c.beginPath(); c.moveTo(xa, 4); c.lineTo(xa, Q.h); c.stroke(); c.setLineDash([]); c.lineCap = 'butt';
      var px = Q.cvX + xa * (Q.escala ? 1 / Q.escala : 1) - Q.proxW / 2;
      if (Math.abs(px - Q.proxX) > .5) { Q.proxX = px; var el = document.querySelector('#t-queda .q-prox'); if (el) el.style.transform = 'translate3d(' + px.toFixed(1) + 'px,0,0)'; }
    }
    var acima = false, fl = 1 + .05 * Math.sin(t / 170);
    Q.bolas.forEach(function (b) {
      if (b.guardiao) {
        var rp = b.r * d;
        if (!leveQ) { var au = sprAuraGuardiao(rp), aw = au.width / d * fl; c.drawImage(au, b.x - aw / 2, b.y - aw / 2, aw, aw); }
        var sg = sprGuardiao(rp, b.vidas), gw = sg.width / d; c.drawImage(sg, b.x - gw / 2, b.y - gw / 2 - b.r * .15, gw, gw);
        c.font = '800 ' + Math.max(9, b.r * .3).toFixed(0) + 'px ' + FONTE_Q; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 3; c.strokeStyle = 'rgba(40,0,80,.7)'; c.strokeText('GUARDIÃO', b.x, b.y - b.r * .08); c.fillStyle = '#f3e6ff'; c.fillText('GUARDIÃO', b.x, b.y - b.r * .08);
        if (b.y - b.r < Q.linha && t - b.nasc > 1500 && Math.abs(b.y - b.py) < 0.4) acima = true;
        return;
      }
      var s = E.sprite(b.it, b.r * d, !!Q.semSombra), sw = s.width / d; c.drawImage(s, b.x - sw / 2, b.y - sw / 2, sw, sw);
      if (b.gelo) {
        var ge = sprGelo(b.r * d), gw2 = ge.width / d; c.drawImage(ge, b.x - gw2 / 2, b.y - gw2 / 2, gw2, gw2);
        c.font = '800 ' + Math.max(9, b.r * .42).toFixed(0) + 'px ' + FONTE_Q; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 3; c.strokeStyle = 'rgba(0,40,90,.6)'; c.strokeText('GELO', b.x, b.y); c.fillStyle = '#fff'; c.fillText('GELO', b.x, b.y);
      } else numero(c, b.it.nivel, b.x, b.y, b.r);
      if (b.y - b.r < Q.linha && t - b.nasc > 1500 && Math.abs(b.y - b.py) < 0.4) acima = true;
    });
    if (acima && !congelado && Q.missao.tipo === 'faixa' && !Q.missao.feito && !Q.missao.perdeu) { Q.missao.perdeu = true; atualizarMissao(); }
    c.globalCompositeOperation = 'lighter';
    Q.estouros = Q.estouros.filter(function (e) {        // estouro das junções
      var k = (t - e.t) / 520; if (k > 1) return false;
      var s = sprEstouro(e.cor), w = e.r * (.6 + k * .9); c.globalAlpha = 1 - k * k; c.drawImage(s, e.x - w / 2, e.y - w / 2, w, w); return true;
    });
    Q.raios = Q.raios.filter(function (r) {              // relâmpagos da reação em cadeia
      var k = (t - r.t) / 380; if (k > 1) return false;
      c.globalAlpha = 1 - k;
      [[7, 'rgba(255,170,40,.35)'], [3, 'rgba(255,220,90,.9)'], [1.2, '#fffbe8']].forEach(function (L) {
        c.lineWidth = L[0]; c.strokeStyle = L[1]; c.beginPath(); r.pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke();
      });
      return true;
    });
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    Q.textos = Q.textos.filter(function (x) {            // "+300 / COMBO ×3" e avisos
      var k = (t - x.t) / x.dur; if (k > 1) return false;
      var al = k < .12 ? k / .12 : 1 - Math.max(0, k - .55) / .45, y = x.y - k * Q.base * .9, tam = x.tam * (k < .12 ? .7 + k / .12 * .3 : 1);
      c.globalAlpha = Math.max(0, al); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.font = '900 ' + tam.toFixed(0) + 'px ' + FONTE_Q;
      if (x.larg === undefined) {   // largura medida no tamanho final (texto e subtítulo)
        c.font = '900 ' + x.tam.toFixed(0) + 'px ' + FONTE_Q; x.larg = c.measureText(x.txt).width;
        if (x.sub) { c.font = '800 ' + (x.tam * .48).toFixed(0) + 'px ' + FONTE_Q; x.larg = Math.max(x.larg, c.measureText(x.sub).width); }
        x.red = x.larg > Q.w * .94 ? Q.w * .94 / x.larg : 1;
      }
      tam *= x.red; c.font = '900 ' + tam.toFixed(0) + 'px ' + FONTE_Q;   // nunca corta na borda do pote
      var meia = x.larg * x.red / 2 + 6, xx = Math.max(meia, Math.min(Q.w - meia, x.x)); y = Math.max(tam * .7, y); c.lineWidth = Math.max(2, tam * .14); c.strokeStyle = 'rgba(40,12,0,.7)';
      c.strokeText(x.txt, xx, y); c.fillStyle = corTexto(c, x.cor, y, tam); c.fillText(x.txt, xx, y);
      if (x.sub) { var ts = tam * .48; c.font = '800 ' + ts.toFixed(0) + 'px ' + FONTE_Q; c.lineWidth = Math.max(2, ts * .16); c.strokeText(x.sub, xx, y + tam * .78); c.fillStyle = corTexto(c, x.cor, y + tam * .78, ts); c.fillText(x.sub, xx, y + tam * .78); }
      return true;
    });
    c.globalAlpha = 1;
    if (congelado) Q.acima = 0;
    else if (acima && !Q.fim) { Q.acima = Q.acima || t; if (t - Q.acima > 2000) fimQueda(); } else Q.acima = 0;
    if (Q.congelaVisto !== congelado) { Q.congelaVisto = congelado; atualizarPoderes(); }
    requestAnimationFrame(passo);
  }
  function fimQueda() {
    Q.fim = true; window.Sons && Sons.tocar('erro');
    if (Q.missao.tipo === 'pares' && !Q.missao.feito && !Q.missao.perdeu) { Q.missao.perdeu = true; atualizarMissao(); }
    var rec = Q.pts > melhor();
    gravarPartida(Q.pts, Q.bolas.reduce(function (m, b) { return Math.max(m, b.it ? b.it.nivel || 1 : 1); }, 1), Q.missao.feito ? 1 : 0); desenharHistQ();
    var f = $('#t-queda .q-fim'); f.hidden = false;
    $('b', f).textContent = Q.pts.toLocaleString('pt-BR') + ' pontos';
    $('small', f).textContent = (Q.missao.feito ? 'Missão cumprida! ' : '') + (rec ? 'Novo recorde!' : 'Recorde: ' + melhor().toLocaleString('pt-BR'));
    placar(); atualizarMissao();
  }
  function abrirMenuQ() {
    if (!Q) return; var m = $('#t-queda .q-menu'); if (!m) return;
    Q.pausa = true; Q.pausaT = performance.now(); desenharHistQ(); m.hidden = false;
  }
  function fecharMenuQ() {
    var m = $('#t-queda .q-menu'); if (m) m.hidden = true;
    if (!Q || !Q.pausa) return;
    var dp = performance.now() - (Q.pausaT || performance.now());
    if (Q.cometa.t0) Q.cometa.t0 += dp; if (Q.congela) Q.congela += dp; if (Q.acima) Q.acima += dp;
    Q.pausa = false; Q.ultT = undefined;
  }
  function ligarQueda() {
    var t = $('#t-queda'), cv = $('#queda-canvas', t);
    var mirar = function (e) { if (!Q) return; var r = cv.getBoundingClientRect(); Q.mira = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
    cv.addEventListener('pointermove', mirar);
    cv.addEventListener('pointerdown', function (e) { mirar(e); });
    cv.addEventListener('pointerup', function (e) { mirar(e); soltar(); });
    var bp = $('.q-en-btn', t); if (bp) bp.addEventListener('click', function (e) { e.stopPropagation(); dispararPulso(); });
    t.querySelectorAll('.q-pod').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); usarPoder(b.getAttribute('data-pod')); }); });
    $('.q-engr', t).addEventListener('click', abrirMenuQ);
    $('.q-continuar', t).addEventListener('click', fecharMenuQ);
    $('.q-de-novo', t).addEventListener('click', function () { fecharMenuQ(); iniciarQueda(); });
    $('.q-jogar', t).addEventListener('click', iniciarQueda);
    t.querySelectorAll('[data-voltar-extra]').forEach(function (b) { b.addEventListener('click', function () { var m = $('.q-menu', t); if (m) m.hidden = true; if (Q) { Q.pausa = false; Q.parar = true; } }); });
    addEventListener('resize', function () { if (Q && t.classList.contains('ativa')) { medirQ(); prepararCeu(); desenharProx(); } });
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
    /* 21/12: voltar do celular dentro do Modo Queda — jogando, abre a pausa (true = tratado);
       com a pausa ou o fim de jogo na tela, devolve false e o jogo sai do modo */
    voltarQueda: function () {
      var m = document.querySelector('#t-queda .q-menu');
      if (Q && !Q.fim && !Q.parar && m && m.hidden) { abrirMenuQ(); return true; }
      if (m) m.hidden = true; if (Q) { Q.pausa = false; Q.parar = true; }
      return false;
    },
    dadosQueda: lerQ
  };
})();
