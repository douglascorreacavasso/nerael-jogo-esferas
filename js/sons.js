/* Sons do jogo: tudo sintetizado na hora com Web Audio (nenhum arquivo de som, nada baixado).
 * Efeitos: tocar (selecionar), por (entrar na fila), tirar, fundir, evoluir, canonico, novo, desbloqueio, subir (nível), erro.
 * Música de fundo: tapete calmo de 3 notas que muda de acorde devagar (opcional, desligada por padrão).
 */
(function (raiz) {
  'use strict';
  var ctx = null, mestre = null, busFx = null, busMus = null, musica = null;
  var cfg = { sons: true, volSons: 0.8, musica: false, volMusica: 0.6 };

  function abrir() {
    if (ctx) return ctx;
    var AC = raiz.AudioContext || raiz.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      mestre = ctx.createGain(); mestre.gain.value = 0.9; mestre.connect(ctx.destination);
      busFx = ctx.createGain(); busFx.connect(mestre);
      busMus = ctx.createGain(); busMus.connect(mestre);
      aplicar();
    } catch (e) { ctx = null; }
    return ctx;
  }
  function aplicar() {
    if (!ctx) return;
    busFx.gain.value = cfg.sons ? cfg.volSons * 0.55 : 0;
    busMus.gain.value = cfg.musica ? cfg.volMusica * 0.22 : 0;
    if (cfg.musica) iniciarMusica(); else pararMusica();
  }
  function nota(freq, t0, dur, tipo, vol, destino, glide) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t0 + Math.min(0.03, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(destino || busFx);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function brilho(t0, n, base) {
    for (var i = 0; i < n; i++) nota(base * Math.pow(2, (Math.random() * 24 | 0) / 12), t0 + i * 0.045, 0.25, 'triangle', 0.08);
  }
  var hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  var EF = {
    tocar: function (t, x) { nota(hz(72 + ((x || 0) % 12)), t, 0.12, 'sine', 0.18); },
    por: function (t) { nota(hz(76), t, 0.09, 'triangle', 0.2); nota(hz(83), t + 0.05, 0.12, 'sine', 0.14); },
    tirar: function (t) { nota(hz(71), t, 0.1, 'triangle', 0.16, null, hz(64)); },
    fundir: function (t) { nota(hz(60), t, 0.5, 'sine', 0.22, null, hz(67)); nota(hz(67), t, 0.5, 'sine', 0.18, null, hz(67)); nota(hz(79), t + 0.32, 0.6, 'triangle', 0.16); },
    evoluir: function (t) { [60, 64, 67, 72, 76].forEach(function (m, i) { nota(hz(m), t + i * 0.07, 0.45, 'triangle', 0.17); }); brilho(t + 0.35, 6, hz(84)); },
    canonico: function (t) { [72, 76, 79].forEach(function (m) { nota(hz(m), t, 1.2, 'sine', 0.14); }); nota(hz(84), t + 0.1, 1.1, 'triangle', 0.08); },
    novo: function (t) { brilho(t, 10, hz(79)); [69, 73, 76, 81].forEach(function (m, i) { nota(hz(m), t + 0.05 * i, 1.4, 'sine', 0.12); }); },
    desbloqueio: function (t) {
      [48, 55, 60, 64, 67].forEach(function (m) { nota(hz(m), t, 2.6, 'sawtooth', 0.035); nota(hz(m), t, 2.6, 'sine', 0.09); });
      [72, 76, 79, 84, 88, 91].forEach(function (m, i) { nota(hz(m), t + 0.5 + i * 0.12, 0.9, 'triangle', 0.12); });
      brilho(t + 1.3, 14, hz(86));
    },
    subir: function (t) { [67, 71, 74, 79].forEach(function (m, i) { nota(hz(m), t + i * 0.09, 0.35, 'square', 0.06); nota(hz(m), t + i * 0.09, 0.35, 'sine', 0.12); }); },
    erro: function (t) { nota(hz(45), t, 0.22, 'sawtooth', 0.08, null, hz(40)); nota(hz(52), t, 0.18, 'sine', 0.12); }
  };

  function tocar(nome, x) {
    if (!cfg.sons || !EF[nome]) return;
    if (!abrir()) return;
    if (ctx.state === 'suspended') ctx.resume();
    try { EF[nome](ctx.currentTime + 0.01, x); } catch (e) { /* som nunca derruba o jogo */ }
  }

  var ACORDES = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]];
  function iniciarMusica() {
    if (!ctx || musica) return;
    var i = 0;
    function passo() {
      if (!cfg.musica) return;
      var t = ctx.currentTime + 0.05, ac = ACORDES[i++ % ACORDES.length];
      ac.forEach(function (m) {
        var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        f.type = 'lowpass'; f.frequency.value = 900;
        o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.value = hz(m); o2.frequency.value = hz(m) * 1.003;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 2.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 8.5);
        o.connect(f); o2.connect(f); f.connect(g); g.connect(busMus);
        o.start(t); o2.start(t); o.stop(t + 9); o2.stop(t + 9);
      });
      musica = setTimeout(passo, 7000);
    }
    musica = setTimeout(passo, 50);
  }
  function pararMusica() { if (musica) { clearTimeout(musica); musica = null; } }

  raiz.Sons = {
    tocar: tocar,
    config: function (c) { for (var k in c) if (k in cfg) cfg[k] = c[k]; if (ctx) aplicar(); else if (cfg.musica) { abrir(); } },
    destravar: function () { if (abrir() && ctx.state === 'suspended') ctx.resume(); }
  };
})(typeof self !== 'undefined' ? self : this);
