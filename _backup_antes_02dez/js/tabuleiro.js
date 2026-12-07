/* Tabuleiro celestial (canvas 2D): o miolo com as 5 cores-base e um anel por faixa (N01…N30).
 * Geometria das cores: cada item fica no anel da sua faixa, no ângulo do matiz da sua cor (vermelho em cima).
 * Os itens nascem no centro e "vão sendo alocados naturalmente para suas posições, e vão se distanciando"
 * (pedido do doug): mola até o lugar + afastamento dos vizinhos no mesmo anel.
 * Só aparecem os anéis já alcançados + o próximo (apagado). Arrastar = mover; roda/pinça = zoom; «» = girar.
 */
(function (raiz) {
  'use strict';
  var TAU = Math.PI * 2;
  var CORES_ANEL = [0, 28, 52, 120, 185, 215, 270, 300];
  var NUCLEO = { 'VRM-00': [0, -54], 'BRC-00': [-52, -12], 'PRT-00': [52, -12], 'AZL-00': [-32, 46], 'AML-00': [32, 46] };
  var ANEIS_MIN = 4;   // sempre mostra pelo menos 4 anéis (os de fora ficam apagados até nascer algo neles)
  function raioAnel(n) { return 120 + (n - 1) * 30; }
  var CLARO = false;
  function corAnel(n, a) { var h = CORES_ANEL[(n - 1) % CORES_ANEL.length] + Math.floor((n - 1) / 8) * 9; return CLARO ? 'hsla(' + h + ',90%,50%,' + Math.min(1, a * 1.3) + ')' : 'hsla(' + h + ',95%,62%,' + a + ')'; }

  function criar(canvas, mini, motor, op) {
    op = op || {};
    var ctx = canvas.getContext('2d'), mctx = mini ? mini.getContext('2d') : null;
    var W = 0, H = 0, dpr = 1, leve = !!op.leve, anim = op.anim || 'normal';
    var cam = { s: 1, x: 0, y: 0, r: 0 }, alvoCam = null;
    var itens = [], porId = {}, sel = null, fila = {}, maxNivel = 1, rodando = false, ultimo = 0, quadros = 0, fpsMed = 60, tFps = 0;
    var cbToque = null, cbDuplo = null, ptrs = {}, arrasto = null, pinca = null, tUltToque = 0, idUltToque = null;
    var decor = [];
    for (var i = 0; i < 70; i++) decor.push({ a: Math.random() * TAU, n: 1 + (Math.random() * 30 | 0), f: Math.random() * TAU });

    function tela(x, y) {                               // mundo -> tela
      var c = Math.cos(cam.r), s = Math.sin(cam.r);
      return [W / 2 + (x * c - y * s) * cam.s + cam.x, H / 2 + (x * s + y * c) * cam.s + cam.y];
    }
    function mundo(px, py) {                            // tela -> mundo
      var x = (px - W / 2 - cam.x) / cam.s, y = (py - H / 2 - cam.y) / cam.s, c = Math.cos(-cam.r), s = Math.sin(-cam.r);
      return [x * c - y * s, x * s + y * c];
    }

    function redimensionar() {
      var r = canvas.getBoundingClientRect();
      dpr = leve ? 1 : Math.min(2, raiz.devicePixelRatio || 1);
      W = Math.max(50, r.width); H = Math.max(50, r.height);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      if (mini) { var m = mini.getBoundingClientRect(); mini.width = Math.round(m.width * dpr); mini.height = Math.round(m.height * dpr); }
      if (!alvoCam && cam.s === 1 && !itens._ajustado) enquadrar(true);
      pedir();
    }
    function enquadrar(ja) {
      var R = raioAnel(Math.min(30, Math.max(ANEIS_MIN, maxNivel + 1))) + 24;
      var s = Math.min(W, H) / (2 * R) * 0.96;
      var alvo = { s: s, x: 0, y: 0, r: cam.r };
      if (ja) { cam = alvo; itens._ajustado = true; } else alvoCam = alvo;
      pedir();
    }

    function lugarAlvo(it) {
      if (NUCLEO[it.id]) return [NUCLEO[it.id][0], NUCLEO[it.id][1]];
      var a = (it._ang - 90) * Math.PI / 180, R = raioAnel(it.nivel);
      return [Math.cos(a) * R, Math.sin(a) * R];
    }
    function espalhar() {                               // afasta vizinhos no mesmo anel (ângulo mínimo)
      var anel = {};
      itens.forEach(function (it) { if (!NUCLEO[it.id]) (anel[it.nivel] = anel[it.nivel] || []).push(it); });
      Object.keys(anel).forEach(function (n) {
        var L = anel[n], R = raioAnel(+n), rb = bolaR(+n, L.length);
        var min = (2 * rb + 4) / R * 180 / Math.PI;
        if (min * L.length > 360) min = 360 / L.length;
        L.forEach(function (it) { it._ang = it._ang0; });
        L.sort(function (a, b) { return a._ang - b._ang; });
        for (var it = 0; it < 30; it++) {
          var mexeu = false;
          for (var k = 0; k < L.length; k++) {
            var a = L[k], b = L[(k + 1) % L.length], d = b._ang - a._ang;
            if (k === L.length - 1) d += 360;
            if (L.length > 1 && d < min) { var e = (min - d) / 2; a._ang -= e; b._ang += e; mexeu = true; }
          }
          if (!mexeu) break;
        }
      });
    }
    function bolaR(n, qtd) {
      var R = raioAnel(n), max = n === 1 ? 11 : 9;
      return Math.max(3.2, Math.min(max, (TAU * R) / Math.max(1, qtd) / 2.6));
    }

    function definirItens(lista) {
      var novo = {};
      maxNivel = 1;
      lista.forEach(function (it) {
        maxNivel = Math.max(maxNivel, it.nivel || 1);
        var v = porId[it.id];
        if (!v) {
          v = { id: it.id, nivel: it.nivel, item: it, x: 0, y: 0, nasc: performance.now() };
          v._ang0 = motor.angulo(it);
        }
        v.item = it; v.nivel = it.nivel;
        novo[it.id] = v;
      });
      porId = novo; itens = Object.keys(novo).map(function (k) { return novo[k]; });
      var antes = itens._anel || 0;
      itens._ajustado = true; itens._anel = Math.max(ANEIS_MIN, maxNivel + 1);
      if (itens._anel !== antes && W > 60) enquadrar(antes === 0);
      espalhar();
      var cont = {};
      itens.forEach(function (v) { cont[v.nivel] = (cont[v.nivel] || 0) + 1; });
      itens.forEach(function (v) { v.r = NUCLEO[v.id] ? 15 : bolaR(v.nivel, cont[v.nivel]); var t = lugarAlvo(v); v.tx = t[0]; v.ty = t[1]; });
      pedir();
    }

    function pedir() { if (!rodando) { rodando = true; raiz.requestAnimationFrame(quadro); } }

    function quadro(t) {
      var dt = Math.min(0.05, (t - (ultimo || t)) / 1000); ultimo = t;
      quadros++; if (t - tFps > 1000) { fpsMed = quadros * 1000 / Math.max(1, t - tFps); quadros = 0; tFps = t; }
      var movendo = false;
      var k = leve ? 1 : Math.min(1, dt * 6);
      itens.forEach(function (v) {
        var dx = v.tx - v.x, dy = v.ty - v.y;
        if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) { v.x += dx * k; v.y += dy * k; movendo = true; } else { v.x = v.tx; v.y = v.ty; }
      });
      if (alvoCam) {
        var kk = leve ? 1 : Math.min(1, dt * 7);
        cam.s += (alvoCam.s - cam.s) * kk; cam.x += (alvoCam.x - cam.x) * kk; cam.y += (alvoCam.y - cam.y) * kk; cam.r += (alvoCam.r - cam.r) * kk;
        if (Math.abs(alvoCam.s - cam.s) < 0.001 && Math.abs(alvoCam.x - cam.x) < 0.3 && Math.abs(alvoCam.y - cam.y) < 0.3 && Math.abs(alvoCam.r - cam.r) < 0.001) { cam = alvoCam; alvoCam = null; }
        else movendo = true;
      }
      desenhar(t);
      var vivo = !leve && anim !== 'suave' && document.visibilityState !== 'hidden';
      if (movendo || sel || vivo) raiz.requestAnimationFrame(quadro); else rodando = false;
    }

    function desenhar(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var c0 = tela(0, 0), ate = Math.min(30, Math.max(ANEIS_MIN, maxNivel + 1));
      // cruz e círculos finos do miolo (como na imagem)
      ctx.strokeStyle = CLARO ? 'rgba(90,60,190,.35)' : 'rgba(200,210,255,.35)'; ctx.lineWidth = 1;
      var Rm = raioAnel(ate) * cam.s;
      ctx.beginPath();
      var p1 = tela(0, -raioAnel(ate)), p2 = tela(0, raioAnel(ate)), p3 = tela(-raioAnel(ate), 0), p4 = tela(raioAnel(ate), 0);
      ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.moveTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]); ctx.stroke();
      [30, 62, 92].forEach(function (r) { ctx.beginPath(); ctx.arc(c0[0], c0[1], r * cam.s, 0, TAU); ctx.stroke(); });
      // anéis
      for (var n = 1; n <= ate; n++) {
        var R = raioAnel(n) * cam.s, prox = n > maxNivel;
        ctx.setLineDash(prox ? [2, 7] : [1.5, 4.5]);
        if (!leve) { ctx.lineWidth = 5; ctx.strokeStyle = corAnel(n, prox ? 0.05 : 0.13); ctx.beginPath(); ctx.arc(c0[0], c0[1], R, 0, TAU); ctx.stroke(); }
        ctx.lineWidth = prox ? 1 : 1.6; ctx.strokeStyle = corAnel(n, prox ? 0.35 : 0.75);
        ctx.beginPath(); ctx.arc(c0[0], c0[1], R, 0, TAU); ctx.stroke();
      }
      ctx.setLineDash([]);
      // contas decorativas nos anéis (piscam devagar)
      if (!leve) decor.forEach(function (d) {
        if (d.n > ate) return;
        var p = tela(Math.cos(d.a) * raioAnel(d.n), Math.sin(d.a) * raioAnel(d.n)), al = 0.25 + 0.25 * Math.sin(t / 900 + d.f);
        ctx.fillStyle = corAnel(d.n, al); ctx.beginPath(); ctx.arc(p[0], p[1], 1.6, 0, TAU); ctx.fill();
      });
      // ligações do selecionado (de onde veio)
      if (sel && porId[sel]) {
        var vs = porId[sel], ps = tela(vs.x, vs.y);
        ctx.lineWidth = 1.4;
        (vs.item.comps || []).forEach(function (cid) {
          var vc = porId[cid]; if (!vc) return;
          var pc = tela(vc.x, vc.y), g = ctx.createLinearGradient(ps[0], ps[1], pc[0], pc[1]);
          g.addColorStop(0, vs.item.tela || vs.item.hex); g.addColorStop(1, vc.item.tela || vc.item.hex);
          ctx.strokeStyle = g; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(ps[0], ps[1]); ctx.lineTo(pc[0], pc[1]); ctx.stroke(); ctx.globalAlpha = 1;
        });
      }
      // bolinhas
      var agora = performance.now();
      itens.forEach(function (v) {
        var p = tela(v.x, v.y), r = v.r * cam.s;
        if (p[0] < -40 || p[1] < -40 || p[0] > W + 40 || p[1] > H + 40) return;
        var nasc = Math.min(1, (agora - v.nasc) / 600), esc = leve ? 1 : 0.4 + 0.6 * nasc;
        var spr = raiz.Esfera.sprite(v.item, Math.max(3, Math.round(r * 2) / 2), leve), S = spr.width * esc;
        ctx.drawImage(spr, p[0] - S / 2, p[1] - S / 2, S, S);
        if (fila[v.id]) {
          ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.font = 'bold ' + Math.max(9, r * 0.9) + 'px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(String(fila[v.id]), p[0] + r * 1.05, p[1] - r * 1.05);
        }
        if (sel === v.id) {
          var pul = leve ? 0 : Math.sin(agora / 260) * 2;
          ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], r + 5 + pul, 0, TAU); ctx.stroke();
        }
      });
      desenharMini();
    }

    function desenharMini() {
      if (!mctx) return;
      var w = mini.width / dpr, h = mini.height / dpr, ate = Math.min(30, Math.max(ANEIS_MIN, maxNivel + 1)), Rm = raioAnel(ate) + 20, s = Math.min(w, h) / (2 * Rm);
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0); mctx.clearRect(0, 0, w, h);
      for (var n = 1; n <= ate; n++) { mctx.strokeStyle = corAnel(n, 0.6); mctx.lineWidth = 1; mctx.setLineDash([1, 2]); mctx.beginPath(); mctx.arc(w / 2, h / 2, raioAnel(n) * s, 0, TAU); mctx.stroke(); }
      mctx.setLineDash([]);
      itens.forEach(function (v) { mctx.fillStyle = v.item.tela || v.item.hex; mctx.beginPath(); mctx.arc(w / 2 + v.x * s, h / 2 + v.y * s, NUCLEO[v.id] ? 3 : 1.6, 0, TAU); mctx.fill(); });
      // retângulo do que está na tela
      var a = mundo(0, 0), b = mundo(W, H);
      mctx.strokeStyle = 'rgba(255,255,255,.7)'; mctx.lineWidth = 1;
      mctx.strokeRect(w / 2 + Math.min(a[0], b[0]) * s, h / 2 + Math.min(a[1], b[1]) * s, Math.abs(b[0] - a[0]) * s, Math.abs(b[1] - a[1]) * s);
    }

    function acertar(px, py) {
      var m = mundo(px, py), melhor = null, md = 1e9;
      itens.forEach(function (v) {
        var d = Math.hypot(v.x - m[0], v.y - m[1]), lim = Math.max(v.r * 1.4, 14 / cam.s);
        if (d < lim && d < md) { md = d; melhor = v; }
      });
      return melhor;
    }

    function pos(e) { var r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    canvas.addEventListener('pointerdown', function (e) {
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
      ptrs[e.pointerId] = pos(e);
      var ks = Object.keys(ptrs);
      if (ks.length === 1) arrasto = { p: pos(e), cam: { x: cam.x, y: cam.y }, mov: 0 };
      else if (ks.length === 2) { var a = ptrs[ks[0]], b = ptrs[ks[1]]; pinca = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: cam.s }; arrasto = null; }
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId]) return;
      ptrs[e.pointerId] = pos(e);
      var ks = Object.keys(ptrs);
      if (pinca && ks.length === 2) {
        var a = ptrs[ks[0]], b = ptrs[ks[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        cam.s = Math.max(0.15, Math.min(8, pinca.s * d / Math.max(10, pinca.d))); alvoCam = null; pedir();
      } else if (arrasto) {
        var p = pos(e), dx = p[0] - arrasto.p[0], dy = p[1] - arrasto.p[1];
        arrasto.mov = Math.max(arrasto.mov, Math.abs(dx) + Math.abs(dy));
        if (arrasto.mov > 6) { cam.x = arrasto.cam.x + dx; cam.y = arrasto.cam.y + dy; alvoCam = null; pedir(); }
      }
    });
    function soltar(e) {
      var era = arrasto;
      delete ptrs[e.pointerId];
      if (Object.keys(ptrs).length < 2) pinca = null;
      if (era && era.mov <= 6 && e.type === 'pointerup') {
        var v = acertar.apply(null, pos(e)), agora = performance.now();
        if (v) {
          if (idUltToque === v.id && agora - tUltToque < 380) { if (cbDuplo) cbDuplo(v.item); idUltToque = null; }
          else { sel = v.id; if (cbToque) cbToque(v.item); idUltToque = v.id; tUltToque = agora; }
          pedir();
        }
      }
      arrasto = null;
    }
    canvas.addEventListener('pointerup', soltar);
    canvas.addEventListener('pointercancel', soltar);
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      var f = Math.exp(-e.deltaY * 0.0015), p = pos(e), antes = mundo(p[0], p[1]);
      cam.s = Math.max(0.15, Math.min(8, cam.s * f));
      var depois = tela(antes[0], antes[1]);
      cam.x += p[0] - depois[0]; cam.y += p[1] - depois[1]; alvoCam = null; pedir();
    }, { passive: false });
    if (mini) mini.addEventListener('pointerdown', function (e) {
      var r = mini.getBoundingClientRect(), w = r.width, h = r.height, Rm = raioAnel(Math.min(30, Math.max(ANEIS_MIN, maxNivel + 1))) + 20, s = Math.min(w, h) / (2 * Rm);
      var mx = (e.clientX - r.left - w / 2) / s, my = (e.clientY - r.top - h / 2) / s, c = Math.cos(cam.r), sn = Math.sin(cam.r);
      alvoCam = { s: cam.s, x: -(mx * c - my * sn) * cam.s, y: -(mx * sn + my * c) * cam.s, r: cam.r }; pedir();
    });
    var ro = raiz.ResizeObserver ? new ResizeObserver(redimensionar) : null;
    if (ro) ro.observe(canvas); else raiz.addEventListener('resize', redimensionar);

    redimensionar();
    return {
      definirItens: definirItens,
      selecionar: function (id) { sel = id; pedir(); },
      aoTocar: function (f) { cbToque = f; }, aoDuploToque: function (f) { cbDuplo = f; },
      marcarFila: function (ids) { fila = {}; ids.forEach(function (id, i) { fila[id] = fila[id] ? fila[id] + ',' + (i + 1) : String(i + 1); }); pedir(); },
      zoom: function (f) { alvoCam = { s: Math.max(0.15, Math.min(8, (alvoCam || cam).s * f)), x: (alvoCam || cam).x * f, y: (alvoCam || cam).y * f, r: (alvoCam || cam).r }; pedir(); },
      girar: function (g) { alvoCam = { s: (alvoCam || cam).s, x: (alvoCam || cam).x, y: (alvoCam || cam).y, r: (alvoCam || cam).r + g }; pedir(); },
      centralizar: function () { enquadrar(false); },
      focar: function (id) { var v = porId[id]; if (!v) return; var s = Math.max(cam.s, 1.6), c = Math.cos(cam.r), sn = Math.sin(cam.r); alvoCam = { s: s, x: -(v.tx * c - v.ty * sn) * s, y: -(v.tx * sn + v.ty * c) * s, r: cam.r }; sel = id; pedir(); },
      redimensionar: redimensionar,
      leve: function (b) { leve = !!b; redimensionar(); },
      tema: function (claro) { CLARO = !!claro; pedir(); },
      anim: function (a) { anim = a; pedir(); },
      fps: function () { return fpsMed; },
      medirDesenho: function (n) {   // ms por quadro (para os testes): aquece 5 quadros e devolve a mediana
        n = n || 30; var ts = [], t0 = performance.now();
        for (var i = 0; i < n + 5; i++) { var a = performance.now(); cam.r += 0.01; desenhar(t0 + i * 16); if (i >= 5) ts.push(performance.now() - a); }
        ts.sort(function (x, y) { return x - y; }); return ts[Math.floor(ts.length / 2)];
      },
      _estado: function () { return { cam: cam, itens: itens.length, maxNivel: maxNivel }; }
    };
  }
  raiz.Tabuleiro = { criar: criar, raioAnel: raioAnel };
})(typeof self !== 'undefined' ? self : this);
