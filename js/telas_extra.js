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
  // 20/12 (doug aprovou a concept art): MISSÃO DA PARTIDA sorteada, cometa no céu, GUARDIÃO coroado, esfera de GELO,
  // reação em cadeia (a onda da junção empurra as vizinhas e pode disparar outra junção), ENERGIA PULSO (barra + botão
  // que empurra a pilha) e céu de fundo atrás do pote. Sem coringa; continua um modo À PARTE (nada de descobertas/XP).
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
    var L = J.lista().filter(function (x) { return x.nivel === 1; }); if (!L.length) L = ['VRM-00', 'AZL-00', 'AML-00'].map(it);
    L = L.slice(0, 8);
    return L[Math.floor(Math.random() * L.length)];
  }
  /* --- 20/12: MISSÃO DA PARTIDA — um objetivo sorteado por partida, com bônus ao cumprir --- */
  function sorteiaMissao() {
    var tipos = [
      { tipo: 'pares', txt: function (n) { return 'Junte ' + n + ' pares antes do cometa passar'; }, alvo: 3, bonus: 2000, cometa: 45000, prog: 0 },
      { tipo: 'faixa', txt: function (n) { return 'Alcance a faixa ' + String(n).padStart(2, '0') + ' sem encostar na linha'; }, alvo: 4, bonus: 2500, prog: 0 },
      { tipo: 'guardiao', txt: function () { return 'Quebre a coroa de um Guardião'; }, alvo: 1, bonus: 2200, prog: 0 }
    ];
    return tipos[Math.floor(Math.random() * tipos.length)];
  }
  function missaoFrac(m) { return m.tipo === 'guardiao' ? m.txt() : m.txt(m.alvo); }
  function progMissao(m) {    // 0..1 para a barrinha do cartão
    if (m.feito) return 1;
    if (m.tipo === 'pares') return Math.min(1, m.prog / m.alvo);
    if (m.tipo === 'faixa') return Math.min(1, Math.max(0, ((Q.maxFaixa || 1) - 1) / (m.alvo - 1)));
    return Math.min(1, Q.guard ? (Q.guard.vidasMax - Q.guard.vidas) / Q.guard.vidasMax : 0);
  }
  function atualizarMissao() {
    var t = $('#t-queda'); if (!t || !Q) return;
    var c = $('.q-missao', t); if (!c) return;
    c.hidden = false;
    c.classList.toggle('feita', !!Q.missao.feito);
    c.classList.toggle('perdeu', !!Q.missao.perdeu);
    $('b', c).textContent = missaoFrac(Q.missao) + (Q.missao.feito ? ' ✓' : Q.missao.perdeu ? ' ✗' : '');
    $('.q-mis-barra i', c).style.width = (100 * progMissao(Q.missao)).toFixed(0) + '%';
  }
  function missaoFeita() {    // objetivo cumprido: bônus e festa
    var m = Q.missao; if (m.feito || m.perdeu) return;
    m.feito = true;
    Q.pts += m.bonus;
    Q.junta.push({ x: Q.w / 2, y: Q.h * .3, r: Q.base * 2, c: '#ffd23f', t: performance.now(), nome: 'MISSÃO CUMPRIDA +' + m.bonus.toLocaleString('pt-BR'), missao: true });
    window.Sons && Sons.tocar('evoluir');
    if (navigator.vibrate) try { navigator.vibrate([30, 60, 30]); } catch (e) { }
    placar(); atualizarMissao();
  }
  function verMissaoFaixa() {  // faixa: cumpre ao atingir; encostou na linha antes, perdeu a missão (o jogo continua)
    var m = Q.missao;
    if (m.tipo !== 'faixa' || m.feito || m.perdeu) return;
    if ((Q.maxFaixa || 1) >= m.alvo) missaoFeita();
  }
  function verMissaoPares(t) { // pares: o cometa cruza o céu; enquanto passa, junções valem em dobro
    var m = Q.missao;
    if (m.tipo !== 'pares' || m.feito || m.perdeu) return;
    if (!Q.cometa.t0) Q.cometa.t0 = t;
    if (m.prog >= m.alvo) { missaoFeita(); return; }
    if (t - Q.cometa.t0 >= Q.cometa.dur) { m.perdeu = true; atualizarMissao(); }
  }
  /* --- 20/12: GUARDIÃO — esfera coroada que não se junta com nada; quebra a coroa com junções perto dele --- */
  function soltarGuardiao() {
    var r = Q.base * 2.5, x = Q.w * (.3 + Math.random() * .4), t = performance.now();
    var g = { guardiao: true, r: r, x: x, y: r + 2, px: x, py: r + 2, nasc: t, vidas: 3, vidasMax: 3, nivel: 0 };
    Q.bolas.push(g); Q.guard = g;
    Q.junta.push({ x: x, y: r + 2, r: r, c: '#b06dff', t: t, nome: 'GUARDIÃO!' });
    window.Sons && Sons.tocar('erro');
  }
  function acertarGuardiaoQ(g, x, y, rr) {   // junção perto do Guardião tira uma vida da coroa
    if (Math.hypot(g.x - x, g.y - y) > g.r + rr + Q.base * 1.5) return;
    g.vidas--; Q.pts += 120;
    Q.junta.push({ x: g.x, y: g.y - g.r, r: g.r * .6, c: '#ffd23f', t: performance.now(), nome: 'COROA -1' });
    if (g.vidas <= 0) {
      Q.bolas = Q.bolas.filter(function (q) { return q !== g; }); Q.guard = null;
      Q.pts += 500; Q.proxGuard = Q.pts + 1800;
      Q.junta.push({ x: g.x, y: g.y, r: g.r, c: '#b06dff', t: performance.now(), nome: 'GUARDIÃO QUEBRADO +500' });
      if (Q.missao.tipo === 'guardiao') missaoFeita();
      window.Sons && Sons.tocar('evoluir');
      if (navigator.vibrate) try { navigator.vibrate([20, 40, 60]); } catch (e) { }
    }
    placar();
  }
  function mostrarErroQ(er) {    // 20/12 (doug: "no celular nem abre"): o erro aparece na tela — nada morre em silêncio
    try {
      var msg = String((er && er.message) || er).slice(0, 160);
      var f = document.querySelector('#t-queda .q-fim');
      if (f) { f.hidden = false; var b = f.querySelector('b'), s = f.querySelector('small');
        if (b) b.textContent = 'Ops — erro no Modo Queda';
        if (s) s.textContent = msg + ' — toque em Jogar de novo para tentar no modo seguro.'; }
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
    Q = { cv: cv, ctx: cv.getContext('2d'), bolas: [], pts: 0, prox: sorteio(), mira: .5, fim: false, acima: 0, parar: false, ult: 0, junta: [], combo: 0, ultJunta: 0, ultT: undefined,
      semSombra: !!(document.body && (document.body.classList.contains('perf-critico') || document.body.classList.contains('leve'))),
      energia: 0, maxFaixa: 1, haGelo: false, guard: null, missao: sorteiaMissao(), cometa: { t0: 0, dur: 0 }, estrelas: [] };
    Q.cometa.dur = Q.missao.cometa || 1;
    Q.proxGuard = Q.missao.tipo === 'guardiao' ? 350 : 1500;   // missão do Guardião: ele cedo, para a missão ser possível
    for (var i = 0; i < 42; i++) Q.estrelas.push({ x: Math.random(), y: Math.random() * .8, r: .4 + Math.random() * 1.4, f: Math.random() * 6.28, v: .3 + Math.random() * .8 });
    Q.atual = sorteio();   // 20/12: correção — a linha que define a esfera da vez tinha sido perdida na reescrita; sem ela o modo não rodava (TypeError na 1ª frame)
    var mc = $('.q-missao', t); if (mc) mc.classList.remove('feita', 'perdeu');
    $('.q-fim', t).hidden = true;
    medirQ();
    try { desenharProx(); } catch (er2) { var p2 = $('.q-prox', t); if (p2) p2.innerHTML = '<small>' + esc(Q.prox.nome) + '</small>'; }
    placar(); atualizarMissao(); desenharHistQ();
    requestAnimationFrame(passo);
  }
  function medirQ() {
    var r = Q.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);   // 20/12: aparelho fraco desenha em resolução menor (mais leve, mesmo gameplay)
    var bc = document.body ? document.body.classList : { contains: function () { return false; } };
    if (bc.contains('perf-fraco')) d = Math.min(d, 1.25);
    if (bc.contains('perf-critico') || bc.contains('leve')) d = 1;
    Q.w = Math.max(50, r.width); Q.h = Math.max(50, r.height); Q.d = d;
    Q.cv.width = Math.round(Q.w * d); Q.cv.height = Math.round(Q.h * d);
    Q.base = Q.w / 15; Q.linha = Q.h * 0.16;
  }
  function placar() {
    var t = $('#t-queda'); $('.q-pts', t).textContent = Q.pts.toLocaleString('pt-BR'); $('.q-rec', t).textContent = Math.max(melhor(), Q.pts).toLocaleString('pt-BR');
    var en = $('.q-en-barra i', t), bt = $('.q-en-btn', t);   // 20/12: barra de ENERGIA PULSO
    if (en) en.style.height = (Q.energia || 0) + '%';
    if (bt) bt.classList.toggle('pronto', (Q.energia || 0) >= 100);
  }
  function desenharProx() { var p = $('#t-queda .q-prox'); p.innerHTML = E.html(Q.prox, 2.4 * U(), { v4: true, parada: true, semPulso: true, semOrbita: true }) + '<small>' + esc(Q.prox.nome) + '</small>'; }
  function soltar() {
    if (!Q || Q.fim || performance.now() - Q.ult < 380) return;
    Q.ult = performance.now();
    var r = raioQ(Q.atual.nivel, Q.base), x = Math.max(r, Math.min(Q.w - r, Q.mira * Q.w));
    var nb = { it: Q.atual, r: r, x: x, y: r + 2, px: x, py: r + 2, nasc: performance.now() };
    if (!Q.haGelo && Math.random() < .08) { nb.gelo = true; Q.haGelo = true; Q.junta.push({ x: x, y: r + 2, r: r, c: '#9fdcff', t: performance.now(), nome: 'GELO!' }); }   // 20/12: de vez em quando cai uma congelada
    Q.bolas.push(nb);
    window.Sons && Sons.tocar('por');
    Q.atual = Q.prox; Q.prox = sorteio(); desenharProx();
  }
  function juntar(a, b) {         // duas iguais se tocaram: o motor do jogo diz o que elas viram (Evoluir do par)
    var r = J.motor().evoluir([a.it, b.it]);
    if (!r || r.erro || !r.item) return false;
    var nv = r.item, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, rr = raioQ(nv.nivel, Q.base);
    Q.bolas = Q.bolas.filter(function (q) { return q !== a && q !== b; });
    Q.bolas.push({ it: nv, r: rr, x: x, y: y, px: x, py: y + 1, nasc: performance.now() });
    var agora = performance.now();
    Q.combo = (agora - (Q.ultJunta || 0) < 2500) ? (Q.combo || 0) + 1 : 1; Q.ultJunta = agora;
    var dobro = Q.missao.tipo === 'pares' && !Q.missao.feito && !Q.missao.perdeu ? 2 : 1;   // 20/12: cometa dobra as junções
    Q.pts += Math.round(10 * nv.nivel * nv.nivel * (1 + 0.25 * (Q.combo - 1)) * dobro);
    Q.maxFaixa = Math.max(Q.maxFaixa || 1, nv.nivel);
    Q.energia = Math.min(100, (Q.energia || 0) + 14);   // 20/12: cada junção enche a ENERGIA PULSO
    Q.junta.push({ x: x, y: y, r: rr, c: corDe(nv), t: agora, nome: nv.nome, combo: Q.combo });
    window.Sons && Sons.tocar(nv.nivel >= 3 ? 'evoluir' : 'fundir');
    if (navigator.vibrate) try { navigator.vibrate(nv.nivel >= 3 ? 30 : 12); } catch (e) { }
    /* reação em cadeia (20/12): a onda empurra as vizinhas — o empurrão pode fazer outro par se tocar */
    Q.bolas.forEach(function (q) {
      var dx = q.x - x, dy = q.y - y, dd = Math.hypot(dx, dy) || .01;
      if (dd < rr * 3.2) { var f = (1 - dd / (rr * 3.2)) * Q.h * .0022; q.px = q.x - dx / dd * f; q.py = q.y - dy / dd * f; }
    });
    /* o mesmo empurrão destrava gelo e machuca Guardião que estiverem perto */
    Q.bolas.forEach(function (q) {
      if (q.gelo && Math.hypot(q.x - x, q.y - y) < q.r + rr + Q.base) { q.gelo = false; Q.haGelo = false; Q.junta.push({ x: q.x, y: q.y, r: q.r, c: '#9fdcff', t: agora, nome: 'DESTRAVADA!' }); }
      if (q.guardiao) acertarGuardiaoQ(q, x, y, rr);
    });
    if (Q.missao.tipo === 'pares' && !Q.missao.feito && !Q.missao.perdeu) Q.missao.prog++;
    verMissaoFaixa();
    if (Q.pts >= (Q.proxGuard || 1500) && !Q.guard && !Q.missao.perdeu) { soltarGuardiao(); Q.proxGuard = 1e12; }   // 20/12: Guardião chega a cada tantos pontos (e sempre cedo na missão dele)
    placar(); atualizarMissao();
    return true;
  }
  function dispararPulso() {     // 20/12: barra cheia → o jogador empurra a pilha para cima e para os lados
    if (!Q || Q.fim || (Q.energia || 0) < 100) return;
    Q.energia = 0;
    Q.bolas.forEach(function (b) {
      var dx = b.x - Q.w / 2;
      b.py = b.y + Q.h * .014;               // para cima
      b.px = b.x - dx * .012;                // abre para os lados
    });
    Q.junta.push({ x: Q.w / 2, y: Q.h * .75, r: Q.base * 3, c: '#ffb347', t: performance.now(), nome: 'PULSO!', pulso: true });
    window.Sons && Sons.tocar('fundir');
    if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) { }
    placar();
  }
  function fisica(dt) {         // 20/12: passo fixo — gravidade e atrito iguais em qualquer aparelho (dt=1 num quadro de ~17 ms)
    var B = Q.bolas, g = Q.h * 0.0009 * dt, i, j, fr = Math.pow(.985, dt);
    B.forEach(function (b) { var vx = (b.x - b.px) * fr, vy = (b.y - b.py) * fr; b.px = b.x; b.py = b.y; b.x += vx * dt; b.y += vy * dt + g; });
    for (var k = 0; k < 5; k++) {
      for (i = 0; i < B.length; i++) {
        var a = B[i];
        if (a.x < a.r) a.x = a.r; if (a.x > Q.w - a.r) a.x = Q.w - a.r; if (a.y > Q.h - a.r) a.y = Q.h - a.r;
        for (j = i + 1; j < B.length; j++) {
          var b = B[j], dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy) || 0.01, m = a.r + b.r;
          if (dd < m) {
            if (!a.guardiao && !b.guardiao && !a.gelo && !b.gelo && a.it.id === b.it.id && juntar(a, b)) return;   // uma junção por passo; gelo e Guardião não se juntam
            var s = (m - dd) / 2, nx = dx / dd, ny = dy / dd;
            a.x -= nx * s; a.y -= ny * s; b.x += nx * s; b.y += ny * s;
          }
        }
      }
    }
  }
  function desenharGuardiao(b) {   // 20/12: esfera escura, coroa de energia e pips de vida
    var c = Q.ctx, i;
    var g2 = c.createRadialGradient(b.x - b.r * .3, b.y - b.r * .35, b.r * .1, b.x, b.y, b.r);
    g2.addColorStop(0, '#4a3766'); g2.addColorStop(.75, '#241a3d'); g2.addColorStop(1, '#120c22');
    c.fillStyle = g2; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill();
    if (!Q.semSombra) { c.shadowColor = '#b06dff'; c.shadowBlur = 14; }
    c.strokeStyle = 'rgba(176,109,255,.85)'; c.lineWidth = 2.4; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.stroke(); c.shadowBlur = 0;
    if (!Q.semSombra) { c.shadowColor = '#c99aff'; c.shadowBlur = 8; }
    c.fillStyle = '#c99aff';
    for (i = 0; i < b.vidas; i++) {   // uma ponta da coroa some a cada vida perdida
      var ax = b.x + (i - 1) * b.r * .5, ay = b.y - b.r * .95;
      c.beginPath(); c.moveTo(ax - b.r * .18, ay); c.lineTo(ax, ay - b.r * .42); c.lineTo(ax + b.r * .18, ay); c.closePath(); c.fill();
    }
    c.shadowBlur = 0;
    c.fillStyle = 'rgba(220,200,255,.9)'; c.font = '700 ' + Math.max(9, b.r * .3) + 'px "Exo 2", system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('GUARDIÃO', b.x, b.y);
    for (i = 0; i < b.vidasMax; i++) {
      c.fillStyle = i < b.vidas ? '#ffd23f' : 'rgba(255,255,255,.18)';
      c.beginPath(); c.arc(b.x + (i - (b.vidasMax - 1) / 2) * b.r * .28, b.y + b.r * .45, b.r * .07, 0, 7); c.fill();
    }
  }
  function desenharGelo(b) {       // 20/12: casca de gelo translúcida com rachaduras
    var c = Q.ctx;
    c.fillStyle = 'rgba(190,235,255,.42)'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill();
    c.strokeStyle = 'rgba(230,250,255,.75)'; c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(b.x - b.r * .6, b.y - b.r * .2); c.lineTo(b.x - b.r * .1, b.y + b.r * .1); c.lineTo(b.x - b.r * .3, b.y + b.r * .55);
    c.moveTo(b.x - b.r * .1, b.y + b.r * .1); c.lineTo(b.x + b.r * .5, b.y + b.r * .3);
    c.moveTo(b.x - b.r * .1, b.y + b.r * .1); c.lineTo(b.x + b.r * .35, b.y - b.r * .45);
    c.stroke();
  }
  function passo(t) {            // 20/12: 1º erro ativa o modo seguro (sem brilho/nebulosas/cometa visual); 2º mostra a mensagem e para
    if (!Q || Q.parar) return;
    try { passoInt(t); } catch (er) {
      if (!Q.modoSeguro) { Q.modoSeguro = true; Q.semSombra = true; requestAnimationFrame(passo); }
      else mostrarErroQ(er);
      return;
    }
  }
  function passoInt(t) {
    if (!Q || Q.parar) return;
    if (!document.getElementById('t-queda').classList.contains('ativa')) { Q.parar = true; return; }
    if (document.hidden) { Q.ultT = t; requestAnimationFrame(passo); return; }   // 20/12: pausa em aba oculta — não queima bateria nem trava o celular
    if (!Q.fim) {
      var dtp = Math.min(3, (t - (Q.ultT === undefined ? t : Q.ultT)) / 16.7);   // 20/12: física em passos fixos de ~17 ms — um quadro lento não deixa o jogo mais lento
      var passos = Math.max(1, Math.min(3, Math.round(dtp)));
      for (var p = 0; p < passos; p++) fisica(1);
    }
    Q.ultT = t;
    var c = Q.ctx, d = Q.d; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, Q.w, Q.h);
    /* céu atrás do pote (20/12): estrelas piscando e nebulosas à deriva (nebulosas só onde o aparelho aguenta) */
    Q.estrelas.forEach(function (s) {
      c.globalAlpha = Q.semSombra ? .55 : .35 + .4 * Math.abs(Math.sin(t / 900 * s.v + s.f));
      c.fillStyle = '#cfd8ff'; c.beginPath(); c.arc(s.x * Q.w, s.y * Q.h, s.r, 0, 7); c.fill();
    });
    c.globalAlpha = 1;
    if (!Q.semSombra) {
      [.25, .72].forEach(function (bx, i) {
        var nx = (bx + .04 * Math.sin(t / 5000 + i * 2)) * Q.w, ny = (i ? .22 : .3) * Q.h, rn = Q.w * .28;
        var g2 = c.createRadialGradient(nx, ny, 0, nx, ny, rn);
        g2.addColorStop(0, i ? 'rgba(40,140,255,.09)' : 'rgba(120,80,255,.11)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g2; c.fillRect(nx - rn, ny - rn, rn * 2, rn * 2);
      });
    }
    /* cometa da missão (20/12): cruza o céu; enquanto passa, junções valem em dobro */
    if (Q.missao.tipo === 'pares' && !Q.missao.feito && !Q.missao.perdeu && !Q.fim) {
      verMissaoPares(t);
      if (!Q.modoSeguro && !Q.missao.feito && !Q.missao.perdeu) {
        var k = Math.min(1, (t - Q.cometa.t0) / Q.cometa.dur);
        var kx = -Q.w * .05 + k * Q.w * 1.1, ky = Q.h * .1 + Math.sin(k * 3) * Q.h * .02;
        c.strokeStyle = 'rgba(180,220,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(kx - Q.w * .07, ky + Q.h * .03); c.lineTo(kx, ky); c.stroke();
        c.fillStyle = '#eaf4ff'; if (!Q.semSombra) { c.shadowColor = '#9cd0ff'; c.shadowBlur = 12; }
        c.beginPath(); c.arc(kx, ky, 4, 0, 7); c.fill(); c.shadowBlur = 0;
        c.fillStyle = 'rgba(255,210,63,.9)'; c.font = '700 13px "Exo 2", system-ui'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('×2', kx + 8, ky - 6);
      }
    }
    // linha de limite (tracejada, pulsa quando o pote está perto de transbordar)
    var perigo = Q.bolas.some(function (b) { return b.y - b.r < Q.linha + Q.base; });
    c.setLineDash([6, 8]); c.strokeStyle = perigo ? 'rgba(255,110,150,' + (.6 + .4 * Math.abs(Math.sin(t / 130))) + ')' : 'rgba(255,170,210,.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, Q.linha); c.lineTo(Q.w, Q.linha); c.stroke(); c.setLineDash([]);
    // mira e a esfera da vez
    if (!Q.fim) {
      var ra = raioQ(Q.atual.nivel, Q.base), xa = Math.max(ra, Math.min(Q.w - ra, Q.mira * Q.w));
      c.strokeStyle = 'rgba(200,220,255,.25)'; c.beginPath(); c.moveTo(xa, ra * 2); c.lineTo(xa, Q.h); c.stroke();
      var sa = E.sprite(Q.atual, ra, !!Q.semSombra); c.globalAlpha = .9; c.drawImage(sa, xa - sa.width / 2, ra + 2 - sa.height / 2); c.globalAlpha = 1;
    }
    var acima = false;
    Q.bolas.forEach(function (b) {
      if (b.guardiao) { desenharGuardiao(b); return; }
      var s = E.sprite(b.it, b.r, !!Q.semSombra); c.drawImage(s, b.x - s.width / 2, b.y - s.height / 2);
      if (b.gelo) desenharGelo(b);
      c.font = '700 ' + Math.max(9, b.r * .55) + 'px "Exo 2", system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = 'rgba(255,255,255,.92)';
      if (!Q.semSombra) { c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 3; }   // 20/12: sem sombra por bola em aparelho fraco (shadowBlur é caro por quadro)
      c.fillText(String(b.it.nivel).padStart(2, '0'), b.x, b.y); c.shadowBlur = 0;
      if (b.y - b.r < Q.linha && t - b.nasc > 1500 && Math.abs(b.y - b.py) < 0.4) acima = true;
    });
    if (acima && Q.missao.tipo === 'faixa' && !Q.missao.feito && !Q.missao.perdeu) { Q.missao.perdeu = true; atualizarMissao(); }
    // brilho das junções, missões e do Pulso
    Q.junta = Q.junta.filter(function (j) {
      var k = (t - j.t) / (j.missao ? 1400 : 700); if (k > 1) return false;
      c.globalAlpha = 1 - k; c.strokeStyle = j.c; c.lineWidth = j.pulso ? 6 : 3; c.beginPath(); c.arc(j.x, j.y, j.r * (1 + k * 1.2), 0, 7); c.stroke();
      c.fillStyle = '#fff'; c.font = (j.missao || j.pulso ? '800 17px' : '600 14px') + ' "Exo 2", system-ui'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.fillText(j.nome + (j.combo > 1 ? ' ×' + j.combo : ''), j.x, j.y - j.r - 12 - k * 20); c.globalAlpha = 1;
      return true;
    });
    if (acima && !Q.fim) { Q.acima = Q.acima || t; if (t - Q.acima > 2000) fimQueda(); } else Q.acima = 0;
    requestAnimationFrame(passo);
  }
  function fimQueda() {
    Q.fim = true; window.Sons && Sons.tocar('erro');
    if (Q.missao.tipo === 'pares' && !Q.missao.feito && !Q.missao.perdeu) { Q.missao.perdeu = true; atualizarMissao(); }   // cometa passou sem os pares
    var rec = Q.pts > melhor();
    gravarPartida(Q.pts, Q.bolas.reduce(function (m, b) { return Math.max(m, b.it ? b.it.nivel || 1 : 1); }, 1), Q.missao.feito ? 1 : 0); desenharHistQ();
    var f = $('#t-queda .q-fim'); f.hidden = false;
    $('b', f).textContent = Q.pts.toLocaleString('pt-BR') + ' pontos';
    $('small', f).textContent = (Q.missao.feito ? 'Missão cumprida! ' : '') + (rec ? 'Novo recorde!' : 'Recorde: ' + melhor().toLocaleString('pt-BR'));
    placar(); atualizarMissao();
  }
  function ligarQueda() {
    var t = $('#t-queda'), cv = $('#queda-canvas', t);
    var mirar = function (e) { if (!Q) return; var r = cv.getBoundingClientRect(); Q.mira = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
    cv.addEventListener('pointermove', mirar);
    cv.addEventListener('pointerdown', function (e) { mirar(e); });
    cv.addEventListener('pointerup', function (e) { mirar(e); soltar(); });
    var bp = $('.q-en-btn', t); if (bp) bp.addEventListener('click', function (e) { e.stopPropagation(); dispararPulso(); });   // 20/12: botão do Pulso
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
