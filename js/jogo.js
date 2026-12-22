/* NERAEL · Jogo das Esferas — controle das telas, estado, pontuação e regras na tela.
 * Telas (das imagens do desafio): inicio, como, bancada (tutorial com as 3 primárias), desbloqueio (uma vez),
 * tabuleiro (anéis), catalogo, resultado, config.
 */
(function () {
  'use strict';
  var A = window.Algebra, E = window.Esfera, S = window.Sons, AP = window.Aprendizado;
  var CHAVE = 'nerael_esferas_estado_v1', VERSAO = 1;
  var motor = null, cat = null, tab = null, U = 10, retrato = false, leve = false;
  var pilha = [], telaAtual = null, selTab = null, selCat = null, filaCat = [], filtroCat = 'todos', faixaCat = 0, mostrarFalta = false, limiteGrade = 60;

  /* ---------------- ícones (traço, cor = currentColor) ---------------- */
  var I = {
    engrenagem: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    bussola: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    livro: '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/>',
    cubo: '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
    infinito: '<path d="M7 8c-3 0-4.5 2-4.5 4s1.5 4 4.5 4c4 0 6-8 10-8 3 0 4.5 2 4.5 4s-1.5 4-4.5 4c-4 0-6-8-10-8z"/>',
    rede: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><circle cx="12" cy="6" r="2.5"/><path d="M7.3 16l3.5-7.8M16.7 16l-3.5-7.8M8.5 18h7"/>',
    atomo: '<ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)"/><circle cx="12" cy="12" r="1.6"/>',
    'seta-cima': '<circle cx="12" cy="12" r="9.5"/><path d="M12 17V7M8 11l4-4 4 4"/>',
    disquete: '<path d="M4 4h13l3 3v13H4z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
    foguete: '<path d="M14 4c3 0 6 3 6 6l-7 7-6-6z"/><path d="M7 11l-3 1-1 4 4-1M13 17l-1 3 4-1 1-3M15.5 8.5h.01"/>',
    brilho: '<path d="M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z"/>',
    lampada: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c1 .9 1.5 2 1.5 3h5c0-1 .5-2.1 1.5-3A6 6 0 0 0 12 3z"/>',
    nuvem: '<path d="M7 18h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 7 18z"/>',
    chave: '<path d="M15 3a5 5 0 0 0-4.6 7L3 17.4V21h3.6l.9-.9V18h2.1v-2.1H12l1.1-1.1A5 5 0 1 0 15 3z"/>',
    venn: '<circle cx="12" cy="8.5" r="5"/><circle cx="8.5" cy="14.5" r="5"/><circle cx="15.5" cy="14.5" r="5"/>',
    lupa: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
    camadas: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5M3 17.5l9 5 9-5"/>',
    ciclo: '<path d="M20 11a8 8 0 0 0-14-4.5L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4.5l2-2.5M20 20v-5h-5"/>',
    onda: '<path d="M3 12h2l2-6 3 12 3-15 3 15 2-6h3"/>',
    ok: '<circle cx="12" cy="12" r="9.5"/><path d="M7.5 12.5l3 3 6-6.5"/>',
    pulso: '<path d="M2 12h4l2-5 3 10 3-12 2 7h6"/>',
    sigma: '<path d="M18 5H6l6 7-6 7h12"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M9 11h6M9 15h6M9 19h4"/>',
    coracao: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.7A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
    no: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M11 7.3L6 16.8M13 7.3l5 9.5M7.5 19h9"/>'
  };
  function ico(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || '') + '</svg>'; }
  function preencherIcones(raiz) { (raiz || document).querySelectorAll('[data-ico]').forEach(function (el) { if (!el.firstChild) el.innerHTML = ico(el.getAttribute('data-ico')); }); }
  var esc = E.esc;
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }

  /* ---------------- estado ---------------- */
  var CFG_PADRAO = { tema: 'escuro', sons: true, volSons: 80, musica: false, volMusica: 60, anim: 'normal', texto: 100, suaves: false, leve: 'auto', ordemCopias: 'sim' };   // 21/12: ligada por padrão (a ordem da fila decide)
  var estado = novoEstado();
  function novoEstado() {
    return { versao: VERSAO, desbloqueado: false, descobertos: {}, receitas: {}, ordem: [], xp: 0, nivel: 1, xpNivel: 0, sequencia: 0,
      fila: [], config: JSON.parse(JSON.stringify(CFG_PADRAO)), est: { fusoes: 0, evolucoes: 0, tentativas: 0, novos: 0, canonicos: 0 }, criado: Date.now() };
  }
  var RE_HEX = /^#[0-9A-F]{6}$/i, RE_ID = /^[A-Za-z0-9:_.\-]{1,80}$/;
  function txt(v, n) { return typeof v === 'string' ? v.slice(0, n || 200) : ''; }
  function limparItem(it) {
    if (!it || typeof it !== 'object' || !RE_ID.test(String(it.id || ''))) return null;
    var nv = Math.floor(+it.nivel);
    if (!(nv >= 1 && nv <= 30)) return null;
    var hex = RE_HEX.test(it.hex) ? it.hex.toUpperCase() : '#888888';
    var v = {}, vv = it.vetor || {};
    ['VRM-00', 'AML-00', 'AZL-00', 'BRC-00', 'PRT-00'].forEach(function (k) { var x = +vv[k]; v[k] = isFinite(x) && x >= 0 && x <= 1.0001 ? x : 0; });
    return { id: String(it.id), nivel: nv, nome: txt(it.nome, 120) || String(it.id), hex: hex, tela: RE_HEX.test(it.tela) ? it.tela : A.corTela(hex), tipo: it.tipo === 'novo' ? 'novo' : 'canonico',
      nucleo: txt(it.nucleo, 120), desc: txt(it.desc, 400), comps: Array.isArray(it.comps) ? it.comps.filter(function (c) { return RE_ID.test(String(c)); }).slice(0, 7).map(String) : [],
      numero: /^\d{1,400}$/.test(String(it.numero || '')) ? String(it.numero) : '1', vetor: v, pulso: isFinite(+it.pulso) ? Math.max(0, Math.min(99999, +it.pulso)) : 7.83,
      cat: txt(it.cat, 60), copias: Math.max(1, Math.min(1e6, Math.floor(+it.copias) || 1)), orig: txt(it.orig, 120), quando: isFinite(+it.quando) ? +it.quando : Date.now(), receita: txt(it.receita, 700) };
  }
  function carregarEstado(obj) {
    var e = novoEstado();
    if (!obj || typeof obj !== 'object') return e;
    e.desbloqueado = obj.desbloqueado === true;
    var d = obj.descobertos && typeof obj.descobertos === 'object' ? obj.descobertos : {};
    Object.keys(d).slice(0, 20000).forEach(function (k) { var it = limparItem(d[k]); if (it && it.id === k) e.descobertos[k] = it; });
    var r = obj.receitas && typeof obj.receitas === 'object' ? obj.receitas : {};
    Object.keys(r).slice(0, 50000).forEach(function (k) { if (typeof k === 'string' && k.length < 700 && e.descobertos[r[k]] && k !== '__proto__') e.receitas[k] = r[k]; });
    function inteiro(v, min, max, pad) { v = Math.floor(+v); return isFinite(v) ? Math.max(min, Math.min(max, v)) : pad; }
    e.xp = inteiro(obj.xp, 0, 1e12, 0);
    e.nivel = inteiro(obj.nivel, 1, 999, 1);
    e.xpNivel = inteiro(obj.xpNivel, 0, 1e12, 0);
    e.sequencia = 0;
    var c = obj.config || {};
    Object.keys(CFG_PADRAO).forEach(function (k) {
      var v = c[k], p = CFG_PADRAO[k];
      if (typeof p === 'boolean') e.config[k] = typeof v === 'boolean' ? v : p;
      else if (typeof p === 'number') e.config[k] = isFinite(+v) ? Math.max(0, Math.min(150, +v)) : p;
      else e.config[k] = typeof v === 'string' && v.length < 12 ? v : p;
    });
    if (['escuro', 'claro'].indexOf(e.config.tema) < 0) e.config.tema = 'escuro';
    if (['suave', 'normal', 'intensa'].indexOf(e.config.anim) < 0) e.config.anim = 'normal';
    if (['auto', 'sim', 'nao'].indexOf(e.config.leve) < 0) e.config.leve = 'auto';
    if (['sim', 'nao'].indexOf(e.config.ordemCopias) < 0) e.config.ordemCopias = 'sim';
    /* 21/12 (doug: "se eu trocar de ordem as esferas, é um programa totalmente diferente"): a regra da ordem passa a vir
       ligada — uma única vez também para quem já tinha jogo salvo com ela desligada; depois vale o que o jogador escolher */
    if (!c.ordem2112) e.config.ordemCopias = 'sim';
    e.config.ordem2112 = 1;
    if (e.config.texto < 80 || e.config.texto > 140) e.config.texto = 100;
    var es = obj.est || {};
    Object.keys(e.est).forEach(function (k) { e.est[k] = Math.max(0, Math.floor(+es[k]) || 0); });
    e.ordem = Array.isArray(obj.ordem) ? Array.from(new Set(obj.ordem.filter(function (id) { return Object.prototype.hasOwnProperty.call(e.descobertos, id); }))) : [];
    e.fila = Array.isArray(obj.fila) ? obj.fila.filter(function (id) { return e.descobertos[id]; }).slice(0, 500) : [];   // 21/12: sem limite de jogo (500 só protege o salvamento)
    return e;
  }
  var salvarT = null;
  function gravarJa() {     // fechar a aba logo depois de jogar não pode perder a jogada
    if (!salvarT) return;
    clearTimeout(salvarT); salvarT = null;
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* sem espaço */ }
  }
  window.addEventListener('pagehide', gravarJa);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') gravarJa(); });
  function salvar() {
    clearTimeout(salvarT);
    salvarT = setTimeout(function () {
      salvarT = null;
      try { localStorage.setItem(CHAVE, JSON.stringify(estado)); $('#salvo-info').textContent = 'Ativo e funcionando normalmente. Última gravação: ' + new Date().toLocaleTimeString('pt-BR'); }
      catch (e) { $('#salvo-info').textContent = 'Este navegador não deixa gravar (modo privado?). O progresso vale só nesta sessão.'; }
    }, 300);
  }
  function garantirInicio() {
    A.PRIMARIAS.forEach(function (id) { if (!estado.descobertos[id]) addItem(motor.itemAtomo(id)); });
    if (estado.desbloqueado) ['BRC-00', 'PRT-00'].forEach(function (id) { if (!estado.descobertos[id]) addItem(motor.itemAtomo(id)); });
  }
  function addItem(it) { it.quando = Date.now(); estado.descobertos[it.id] = limparItem(it) || it; }
  function item(id) { return Object.prototype.hasOwnProperty.call(estado.descobertos, id) ? estado.descobertos[id] : null; }
  function lista() { return Object.keys(estado.descobertos).map(function (k) { return estado.descobertos[k]; }); }
  function nomeCatalogo(it) { return it.tipo === 'novo' && it.nivel === 1 && it.nome.indexOf(' · #') < 0 ? it.nome + ' · ' + it.hex + ' · ' + it.id.slice(9) : it.nome; }

  /* ---------------- escala / layout ---------------- */
  function escala() {
    var w = window.innerWidth, h = window.innerHeight;
    /* celular/tablet: o jogo é sempre na horizontal (pedido do doug). Em pé, mostra "vire o celular". */
    var vire = MOVEL && h > w;
    document.body.classList.toggle('vire', vire);
    document.body.classList.toggle('movel', MOVEL);
    retrato = !MOVEL && h > w * 1.05 && w < 1000;
    document.body.classList.toggle('retrato', retrato);
    var p = $('#palco'), W, H;
    if (retrato) { W = w; H = h; U = w / 50; }
    else { W = Math.min(w, h * 16 / 9); H = W * 9 / 16; U = W / 100; }
    p.style.width = W + 'px'; p.style.height = H + 'px';
    document.documentElement.style.fontSize = U + 'px';
    desenharCeu();
    if (window.Placas) Placas.escala();
    if (telaAtual) redesenharTela();
  }
  var redT = null;
  var MOVEL = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  /* tenta travar na horizontal: só funciona em tela cheia ou com o jogo instalado (Android/Chrome);
     no iPhone o navegador não deixa, então fica o aviso de "vire o celular" */
  function travarHorizontal() {
    if (!MOVEL) return;
    var el = document.documentElement, tc = el.requestFullscreen || el.webkitRequestFullscreen;
    var travar = function () { try { var p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p && p.catch) p.catch(function () {}); } catch (e) {} };
    if (!document.fullscreenElement && !document.webkitFullscreenElement && tc) {
      try { var r = tc.call(el, { navigationUI: 'hide' }); if (r && r.then) r.then(travar, travar); else travar(); } catch (e) { travar(); }
    } else travar();
  }
  function redesenharTela() {
    clearTimeout(redT);
    redT = setTimeout(function () {
      if (telaAtual === 'inicio') renderInicio();
      else if (telaAtual === 'bancada') renderBancada();
      else if (telaAtual === 'desbloqueio') renderDuo();
      else if (telaAtual === 'tabuleiro') { renderDetalhes(); renderFila(); if (tab) tab.redimensionar(); }
      else if (telaAtual === 'catalogo') renderCatalogo();
      else if (telaAtual === 'como') renderComo();
    }, 60);
  }

  /* ---------------- modo leve ---------------- */
  function detectarLeve() {
    var c = estado.config.leve;
    if (c === 'sim') return true;
    if (c === 'nao') return false;
    var n = navigator, mem = n.deviceMemory || 8, cores = n.hardwareConcurrency || 8, movel = /Android|iPhone|iPad|Mobile/i.test(n.userAgent || '');
    var pouco = (n.connection && n.connection.saveData) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    return !!(pouco || mem <= 2 || (movel && (mem <= 3 || cores <= 4)) || (!movel && (cores <= 2 || mem <= 4)) || lentoMedido);
  }
  /* mede os quadros por segundo enquanto a esfera do carregamento gira: aparelho lento (PC ou celular) liga o modo leve */
  var lentoMedido = false;
  function medirAparelho() {
    return new Promise(function (ok) {
      if (!window.requestAnimationFrame) return ok(0);
      var ts = [], ult = 0, fim = setTimeout(function () { ok(0); }, 2500);
      function f(t) { if (ult) ts.push(t - ult); ult = t; if (ts.length < 45) requestAnimationFrame(f); else { clearTimeout(fim); ts.sort(function (a, b) { return a - b; }); ok(ts[ts.length >> 1]); } }
      requestAnimationFrame(f);
    });
  }
  function textoModo() {
    return (MOVEL ? 'Modo celular' : 'Modo computador') + ' · ' + (leve ? 'leve (aparelho mais fraco)' : 'completo');
  }
  /* pré-carrega as imagens de fundo do tema e do modo escolhidos */
  function preCarregarImagens(aoAndar) {
    var ims = Array.prototype.slice.call(document.querySelectorAll('#fundo img[data-src]')).filter(function (im) { return getComputedStyle(im).display !== 'none'; });
    var n = ims.length, feitas = 0;
    if (!n) return Promise.resolve();
    return new Promise(function (ok) {
      var limite = setTimeout(ok, 6000);          // internet ruim: o enfeite não segura o jogo
      ims.forEach(function (im) {
        function pronto() { feitas++; aoAndar(feitas / n); if (feitas === n) { clearTimeout(limite); ok(); } }
        if (im.complete && im.naturalWidth) pronto(); else { im.addEventListener('load', pronto, { once: true }); im.addEventListener('error', pronto, { once: true }); }
      });
    });
  }
  function aplicarConfig() {
    var c = estado.config;
    if (motor) motor.ordemCopias = c.ordemCopias === 'sim';     // 01/12: regra opcional das cópias de receita (js/algebra.js)
    document.body.classList.toggle('tema-claro', c.tema === 'claro');
    document.body.classList.toggle('tema-escuro', c.tema !== 'claro');
    leve = detectarLeve();
    document.body.classList.toggle('leve', leve);
    document.body.classList.toggle('anim-suave', c.anim === 'suave' || c.suaves);
    document.body.classList.toggle('anim-intensa', c.anim === 'intensa' && !c.suaves);
    document.documentElement.style.setProperty('--tx', (c.texto / 100 * (MOVEL ? 1.12 : 1)).toFixed(2));   // celular deitado: letra um pouco maior
    document.querySelector('meta[name=theme-color]').setAttribute('content', c.tema === 'claro' ? '#bfe0fb' : '#0c0f3d');
    $$('#fundo img[data-src]').forEach(function (im) { var s = 'img/' + im.getAttribute('data-src') + (leve ? '_leve' : '') + '.webp'; if (im.getAttribute('src') !== s) im.setAttribute('src', s); });
    S.config({ sons: c.sons, volSons: c.volSons / 100, musica: c.musica, volMusica: c.volMusica / 100 });
    if (tab) { tab.leve(leve); tab.anim(c.suaves ? 'suave' : c.anim); tab.tema(c.tema === 'claro'); }
    if (window.Placas) Placas.aplicar();
    $('#leve-info').textContent = 'Para celulares fracos: sem desfoque, menos brilho, imagens menores. Agora: ' + (leve ? 'LIGADO' : 'desligado') + (c.leve === 'auto' ? ' (automático)' : '') + '.';
    desenharCeu();
  }

  /* ---------------- céu (estrelas) ---------------- */
  var estrelas = [], ceuAnim = null;
  function desenharCeu() {
    var cv = $('#ceu'), w = window.innerWidth, h = window.innerHeight, d = leve ? 1 : Math.min(2, window.devicePixelRatio || 1);
    cv.width = w * d; cv.height = h * d;
    var n = estado.config.tema === 'claro' ? (leve ? 25 : 60) : (leve ? 140 : 380);
    if (estrelas.length !== n) {
      estrelas = [];
      for (var i = 0; i < n; i++) estrelas.push({ x: Math.random(), y: Math.random(), r: Math.pow(Math.random(), 3) * 1.8 + 0.3, f: Math.random() * 6.3, v: 0.4 + Math.random() * 1.6, cor: Math.random() < 0.2 ? '#ffd9f4' : Math.random() < 0.3 ? '#bcd4ff' : '#ffffff' });
    }
    pintarCeu(0);
    if (!ceuAnim && !leve) { var ult = 0; ceuAnim = function (t) { if (t - ult > 70 && document.visibilityState !== 'hidden' && !estado.config.suaves && estado.config.anim !== 'suave') { ult = t; pintarCeu(t); } requestAnimationFrame(ceuAnim); }; requestAnimationFrame(ceuAnim); }
  }
  function pintarCeu(t) {
    var cv = $('#ceu'), g = cv.getContext('2d'), W = cv.width, H = cv.height, d = W / window.innerWidth, claro = estado.config.tema === 'claro';
    g.clearRect(0, 0, W, H);
    estrelas.forEach(function (s, i) {
      var a = leve ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(t / 1000 * s.v + s.f));
      g.globalAlpha = claro ? a * 0.8 : a; g.fillStyle = s.cor;
      g.beginPath(); g.arc(s.x * W, s.y * H, s.r * d, 0, 6.283); g.fill();
      if (s.r > 1.6 && !leve) {      // estrela com raios (como nas imagens)
        var L = s.r * d * 5 * a; g.globalAlpha = a * 0.6; g.fillRect(s.x * W - L, s.y * H - 0.5 * d, 2 * L, 1 * d); g.fillRect(s.x * W - 0.5 * d, s.y * H - L, 1 * d, 2 * L);
      }
    });
    g.globalAlpha = 1;
  }

  /* ---------------- telas ---------------- */
  function mostrar(nome, semPilha) {
    if (telaAtual && telaAtual !== nome && !semPilha && telaAtual !== 'resultado' && telaAtual !== 'desbloqueio') pilha.push(telaAtual);
    if (pilha.length > 20) pilha.shift();
    $$('.tela').forEach(function (t) { t.classList.remove('ativa'); });
    var el = $('#t-' + nome);
    el.classList.add('ativa'); el.scrollTop = 0;
    telaAtual = nome;
    if (nome !== 'inicio') marcarHistorico();     // 21/12: o voltar do celular passa a voltar telas (ligarVoltarDoAparelho)
    document.body.className = document.body.className.replace(/tela-\S+/g, '').trim() + ' tela-' + nome;
    if (nome === 'inicio') renderInicio();
    if (nome === 'como') renderComo();
    if (nome === 'bancada') renderBancada();
    if (nome === 'tabuleiro') abrirTabuleiro();
    if (nome === 'catalogo') renderCatalogo();
    if (nome === 'config') renderConfig();
    if (window.TelasExtra) TelasExtra.aoMostrar(nome);
    if (window.Guia) Guia.aoMostrar(nome);     // 01/12: guia de balões (js/guia.js)     // 01/12: árvore da receita, histórico, modo queda (js/telas_extra.js)
    renderNivel();
    if (window.Placas) { Placas.mostrar(nome); fundoPlaca(nome); }
  }
  function fundoPlaca() { }     // 30/11 (doug): a cópia borrada da tela atrás dela saiu; as sobras ficam numa cor lisa (css/placas.css)
  function voltar() {
    var t = pilha.pop();
    while (t && t === telaAtual) t = pilha.pop();
    // 21/12: sem histórico, o jogo (bancada/tabuleiro) volta ao INÍCIO — antes voltava para ele mesmo e prendia o jogador
    if (!t) t = (telaAtual === 'tabuleiro' || telaAtual === 'bancada' || telaAtual === 'inicio') ? 'inicio' : (estado.desbloqueado ? 'tabuleiro' : 'bancada');
    mostrar(t, true);
  }
  /* 21/12 (doug): botão VOLTAR do celular — no APK o Android só volta se a página tiver histórico; sem ele, FECHAVA o app.
     Agora cada saída do início cria uma entrada de histórico: o voltar do aparelho volta uma tela do jogo, e só no início
     ele sai do app (comportamento normal do Android). No Modo Queda, o 1º voltar abre a pausa; o 2º sai do modo. */
  function ligarVoltarDoAparelho() {
    try {
      history.replaceState({ esferas: 'base' }, '');
      addEventListener('popstate', function () {
        if (telaAtual === 'inicio') return;                               // já no início: deixa o Android fechar no próximo
        if (telaAtual === 'queda' && window.TelasExtra && TelasExtra.voltarQueda && TelasExtra.voltarQueda()) { marcarHistorico(); return; }
        voltar();
        if (telaAtual !== 'inicio') marcarHistorico();
      });
    } catch (e) { }
  }
  function marcarHistorico() { try { if (!history.state || history.state.esferas !== 'jogo') history.pushState({ esferas: 'jogo' }, ''); } catch (e) { } }
  function jogar() { mostrar(estado.desbloqueado ? 'tabuleiro' : 'bancada'); }

  function esferaEm(alvo, it, raioRem, op) {
    if (!alvo || !it) return;
    op = op || {};
    op.leve = leve || op.leve;
    if (op.orbitas && (leve || estado.config.suaves)) op.orbitas = false;
    alvo.innerHTML = E.html(it, raioRem * U, op);
  }

  function renderInicio() {
    var t = $('#inicio-trio'), r = retrato ? 7.2 : 7.6;
    t.innerHTML = '';
    A.PRIMARIAS.slice().sort(function (a, b) { return ['VRM-00', 'AZL-00', 'AML-00'].indexOf(a) - ['VRM-00', 'AZL-00', 'AML-00'].indexOf(b); }).forEach(function (id, i) {
      var d = document.createElement('div'); d.className = 'item flutua'; d.style.animationDelay = (-i * 1.7) + 's';
      esferaEm(d, motor.itemAtomo(id), r, { orbitas: 2 });
      var c = document.createElement('span'); c.className = 'cod'; c.textContent = id.slice(0, 3); d.appendChild(c);
      t.appendChild(d);
    });
    var tot = motor.atomos ? Object.keys(motor.atomos).length : 0, niv = 0;
    for (var n = 2; n <= 30; n++) niv += (motor.niveis[n] || []).length;
    $('#chip-conceitos').textContent = (tot + niv).toLocaleString('pt-BR') + ' conceitos do catálogo';
    $('#bt-iniciar').lastChild.previousSibling.textContent = estado.desbloqueado || Object.keys(estado.descobertos).length > 3 ? 'Continuar Jornada' : 'Iniciar Jornada';
  }

  function renderComo() {
    var V = motor.itemAtomo('VRM-00'), Z = motor.itemAtomo('AZL-00'), M = motor.itemAtomo('AML-00');
    function mini(it, r) { return E.html(it, r * U, { leve: true }); }
    $('#ilus1').innerHTML = mini(V, 2.6) + mini(Z, 2.6) + mini(M, 2.6);
    $('#ilus2').innerHTML = mini(V, 1.9) + '+' + mini(Z, 1.9) + '+' + mini(M, 1.9);
    var rx = motor.itemAtomo('RXO-00');
    $('#ilus3').innerHTML = mini(V, 2.2) + '+' + mini(Z, 2.2) + '→' + mini(rx, 2.6);
    var ev = { id: 'ex-n2', nivel: 2, hex: '#FFB01F', tela: '#FFB01F' };
    $('#ilus4').innerHTML = mini(rx, 2) + '+' + mini(M, 2) + '→' + mini(ev, 2.8);
  }

  /* ----- bancada (tutorial) ----- */
  function renderBancada() {
    var o = $('#bancada-orbita'), L = retrato ? 45 : 36;
    var html = '<span class="anel" style="width:' + (L * 0.62) + 'rem;height:' + (L * 0.62) + 'rem"></span><span class="anel" style="width:' + (L * 0.8) + 'rem;height:' + (L * 0.8) + 'rem"></span>' +
      '<span class="anel" style="width:' + (L * 0.98) + 'rem;height:' + (L * 0.98) + 'rem;border-style:dotted"></span><span class="centro"></span>';
    o.innerHTML = html;
    var pos = { 'VRM-00': [50, 24], 'AZL-00': [26, 66], 'AML-00': [74, 66] };
    var etq = { 'VRM-00': [70, 12, '#ff2e6e'], 'AZL-00': [-22, 58, '#2f8cff'], 'AML-00': [92, 56, '#ffd23f'] };
    var r = retrato ? 6.6 : 6.2;
    Object.keys(pos).forEach(function (id) {
      var it = item(id) || motor.itemAtomo(id), d = document.createElement('button');
      d.className = 'prim'; d.style.left = pos[id][0] + '%'; d.style.top = pos[id][1] + '%';
      d.setAttribute('aria-label', 'Colocar ' + it.nome + ' na fila');
      esferaEm(d, it, r, { orbitas: 1, rotulo: id.slice(0, 3) });
      d.addEventListener('click', function () { porNaFila(id); });
      o.appendChild(d);
      var e = document.createElement('div'); e.className = 'etq'; e.style.setProperty('--c', etq[id][2]);
      e.style.left = etq[id][0] + '%'; e.style.top = etq[id][1] + '%';
      e.innerHTML = '<small>Primária</small><b>' + esc(it.nome) + '</b><small>' + esc((it.nucleo || '').split('/')[0]) + '</small>';
      o.appendChild(e);
    });
    // cores já descobertas no tutorial: bolinhas no anel de fora, no ângulo da cor (geometria)
    lista().forEach(function (it) {
      if (pos[it.id]) return;
      var a = (motor.angulo(it) - 90) * Math.PI / 180, rr = 49;
      var d = document.createElement('button'); d.className = 'mini-sec';
      d.style.left = (50 + Math.cos(a) * rr) + '%'; d.style.top = (50 + Math.sin(a) * rr) + '%';
      d.setAttribute('aria-label', 'Colocar ' + it.nome + ' na fila');
      esferaEm(d, it, 2.1, {});
      d.addEventListener('click', function () { porNaFila(it.id); });
      o.appendChild(d);
    });
    var m = $('#bancada-mapa'); m.innerHTML = '';
    lista().forEach(function (it) {
      var a = (motor.angulo(it) - 90) * Math.PI / 180, rr = A.PRIMARIAS.indexOf(it.id) >= 0 ? 20 : 38, i = document.createElement('i');
      i.style.left = (50 + Math.cos(a) * rr) + '%'; i.style.top = (50 + Math.sin(a) * rr) + '%'; i.style.color = it.tela; m.appendChild(i);
    });
    renderFila();
  }

  /* ----- fila (a mesma fila para bancada e tabuleiro) ----- */
  function maxFila() { return telaAtual === 'bancada' ? 7 : 5; }   // 21/12: só o nº MÍNIMO de espaços desenhados — a fila não tem limite
  function porNaFila(id) {
    S.destravar();
    if (!item(id)) return;
    estado.fila.push(id); S.tocar('por'); salvar(); renderFila();
  }
  function tirarDaFila(i) { estado.fila.splice(i, 1); S.tocar('tirar'); salvar(); renderFila(); }
  function itensFila() { return estado.fila.map(item).filter(Boolean); }
  function renderFila() {
    var alvo = telaAtual === 'bancada' ? $('#fila-bancada') : $('#fila-tab'), n = Math.max(maxFila(), estado.fila.length + 1);
    if (!alvo) return;
    alvo.innerHTML = '';
    for (var i = 0; i < n; i++) {
      var b = document.createElement('button'), id = estado.fila[i];
      b.className = 'slot' + (id ? ' cheio' : '');
      if (id && item(id)) {
        b.setAttribute('aria-label', 'Tirar ' + item(id).nome + ' da fila');
        b.innerHTML = E.html(item(id), (retrato ? 3.4 : 2.1) * U, { leve: true }) + '<span class="n">' + (i + 1) + '</span>';
        (function (k) { b.addEventListener('click', function () { tirarDaFila(k); }); })(i);
      } else { b.textContent = '+'; b.setAttribute('aria-label', 'Espaço vazio ' + (i + 1)); b.addEventListener('click', function () { aviso('Toque numa esfera para colocar aqui.'); }); }
      alvo.appendChild(b);
    }
    var its = itensFila(), pf = motor.podeFundir(its), pe = estado.desbloqueado && motor.podeEvoluir(its);
    var bf = telaAtual === 'bancada' ? $('#bt-fundir-b') : $('#bt-fundir');
    bf.setAttribute('aria-disabled', pf ? 'false' : 'true');
    var be = $('#bt-evoluir'); if (be) be.setAttribute('aria-disabled', pe ? 'false' : 'true');
    bf.title = pf ? 'Fundir as cores da fila' : its.some(function (x) { return x.nivel > 1; }) ? 'Com itens da faixa 2 ou acima, só o Evoluir vale' : 'Coloque pelo menos 2 cores da faixa 1';
    if (tab) tab.marcarFila(estado.fila);
    if (window.Placas) Placas.atualizar();
  }

  /* ----- combinar (fundir / evoluir) ----- */
  function combinar(acao) {
    S.destravar();
    var its = itensFila();
    estado.est.tentativas++;
    if (acao === 'evoluir' && !estado.desbloqueado) { aviso('O Evoluir aparece depois do desbloqueio: junte as 3 primárias de uma vez.', 'ruim'); S.tocar('erro'); return null; }
    if (acao === 'fundir' && its.some(function (x) { return x.nivel > 1; })) { aviso('Com itens da faixa 2 ou acima na fila, o Fundir fica desligado: use Evoluir.', 'ruim'); S.tocar('erro'); return null; }
    if (its.length < 2) { aviso('Coloque pelo menos 2 itens na fila.', 'ruim'); S.tocar('erro'); return null; }
    // desbloqueio: as 3 primárias juntas, qualquer ordem, só uma vez
    if (acao === 'fundir' && !estado.desbloqueado && motor.ehDesbloqueio(its.map(function (x) { return x.id; }))) { desbloquear(its); return { desbloqueio: true }; }
    var r = acao === 'fundir' ? motor.fundir(its) : motor.evoluir(its);
    if (r.erro) {
      aviso(r.erro, 'ruim'); S.tocar('erro');
      AP.episodio(acao, its, null, 0.05, r.erro);
      return r;
    }
    var anteriorReceita = item(estado.receitas[r.assinatura]);
    if (!r.canonico && anteriorReceita && anteriorReceita.tipo === 'novo' && anteriorReceita.nivel === r.item.nivel) r.item = anteriorReceita;
    var it = r.item, jaTinha = !!item(it.id), receitaNova = !estado.receitas[r.assinatura], primeiroNivel = !lista().some(function (x) { return x.nivel === it.nivel; });
    var repetida = !receitaNova;
    estado.sequencia = repetida ? 0 : (!jaTinha || receitaNova ? estado.sequencia + 1 : 0);
    var pts = A.pontos({ nivel: it.nivel, canonico: r.canonico, repetida: repetida, receitaNova: receitaNova, itemNovo: !jaTinha, sequencia: estado.sequencia, primeiroDoNivel: primeiroNivel && !jaTinha });
    estado.receitas[r.assinatura] = it.id;
    if (!jaTinha) { it.receita = r.assinatura; addItem(it); estado.ordem.push(it.id); if (r.canonico) estado.est.canonicos++; else estado.est.novos++; }
    estado.est[acao === 'fundir' ? 'fusoes' : 'evolucoes']++;
    AP.episodio(acao, its, it, !jaTinha ? 1 : receitaNova ? 0.65 : 0.2, r.canonico ? 'canonico' : 'novo');
    estado.fila = [];
    S.tocar(acao === 'fundir' ? 'fundir' : 'evoluir');
    ganharXp(pts);
    salvar();
    if (!jaTinha) {
      setTimeout(function () { S.tocar(r.canonico ? 'canonico' : 'novo'); }, 380);
      mostrarResultado(item(it.id), its, r, pts, acao);
    } else {
      aviso((receitaNova ? 'Nova receita para ' : 'Você já conhece ') + item(it.id).nome + '  (+' + pts + ' XP)', receitaNova ? 'bom' : '');
      if (telaAtual === 'tabuleiro') { tab.definirItens(lista()); tab.focar(it.id); selTab = it.id; renderDetalhes(); }
      renderFila();
      if (telaAtual === 'bancada') renderBancada();
    }
    return r;
  }

  function ganharXp(p) {
    estado.xp += p; estado.xpNivel += p;
    var subiu = false;
    while (estado.xpNivel >= A.xpProximo(estado.nivel)) { estado.xpNivel -= A.xpProximo(estado.nivel); estado.nivel++; subiu = true; }
    if (subiu) { setTimeout(function () { S.tocar('subir'); }, 900); aviso('Você subiu para o nível ' + estado.nivel + '!', 'ouro'); }
    if ([3, 5, 10, 20, 30, 50, 100].indexOf(estado.sequencia) >= 0) aviso('Sequência de descobertas ×' + estado.sequencia + '!', 'ouro');
    renderNivel();
  }
  function renderNivel() {
    var prox = A.xpProximo(estado.nivel);
    $$('.j-nivel').forEach(function (e) { e.textContent = estado.nivel; });
    $$('.j-xp').forEach(function (e) { e.textContent = estado.xpNivel.toLocaleString('pt-BR') + ' / ' + prox.toLocaleString('pt-BR'); });
    $$('.j-trilho').forEach(function (e) { e.style.width = Math.min(100, estado.xpNivel / prox * 100) + '%'; });
    if (window.Placas) Placas.atualizar();
  }

  function desbloquear(its) {
    estado.desbloqueado = true;
    ['BRC-00', 'PRT-00'].forEach(function (id) { if (!item(id)) { addItem(motor.itemAtomo(id)); estado.ordem.push(id); } });
    estado.receitas['F:AML-00*1+AZL-00*1+VRM-00*1'] = 'BRC-00';
    estado.fila = []; estado.est.fusoes++;
    AP.episodio('fundir', its, item('BRC-00'), 1, 'desbloqueio branco e preto');
    ganharXp(150);
    salvar();
    S.tocar('desbloqueio');
    mostrar('desbloqueio');
    renderDuo();
    if (!leve && !estado.config.suaves) { var f = document.createElement('div'); f.className = 'flash'; $('#t-desbloqueio').appendChild(f); setTimeout(function () { f.remove(); }, 1500); }
  }
  function renderDuo() {
    var d = $('#duo'); d.innerHTML = '';
    ['BRC-00', 'PRT-00'].forEach(function (id, i) {
      var x = document.createElement('div'); x.className = 'flutua'; x.style.animationDelay = (-i * 2) + 's';
      esferaEm(x, item(id) || motor.itemAtomo(id), retrato ? 9 : 9.6, { orbitas: 3 }); d.appendChild(x);
    });
  }

  /* ----- fusão "derretendo" (01/12; pesquisa do item 41, ideia 6: união suave de esferas, metaballs de Blinn 1982) -----
     As esferas da fila saem de volta do lugar da esfera do resultado, se aproximam e se fundem numa gota só, que acende e
     some, deixando a esfera nova. Feito em 2D com o filtro "gosma" do SVG (desfoque + limiar no canal de transparência +
     cor original por cima), técnica conhecida do CSS; nada copiado de biblioteca. Só visual: não muda regra nem tempo do
     jogo; desligado no modo leve, em "Efeitos suaves" e em animação parada. */
  function animarFusao(its, it) {
    try {
      if (leve || estado.config.suaves || document.body.classList.contains('anim-nenhuma') || !its || !its.length) return;
      document.querySelectorAll('.fusao-ov').forEach(function (o) { o.remove(); });     // uma por vez (jogadas em sequência rápida não empilham filtros)
      if (document.hidden || Date.now() - (animarFusao.ult || 0) < 500) { animarFusao.ult = Date.now(); return; }
      animarFusao.ult = Date.now();
      if (!document.getElementById('svg-gosma')) {
        var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.id = 'svg-gosma'; sv.setAttribute('width', '0'); sv.setAttribute('height', '0'); sv.style.position = 'absolute';
        sv.innerHTML = '<defs><filter id="gosma"><feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></defs>';
        document.body.appendChild(sv);
      }
      var alvo = document.querySelector('.quadro .pl-res-esf') || $('#res-esf'), rc = alvo ? alvo.getBoundingClientRect() : null;
      var cx = rc && rc.width ? rc.left + rc.width / 2 : innerWidth / 2, cy = rc && rc.width ? rc.top + rc.height / 2 : innerHeight / 2;
      var R = Math.max(40, Math.min(innerWidth, innerHeight) * 0.24), tam = Math.max(26, R * 0.42);
      var cor = function (x) { var m = E.modelo && E.modelo(x); var c = m ? m.cfg.cor : A.hexRgb(x.tela || A.corTela(x.hex)); return 'rgb(' + c.join(',') + ')'; };
      var ov = document.createElement('div'); ov.className = 'fusao-ov'; ov.setAttribute('aria-hidden', 'true');
      var goo = document.createElement('div'); goo.className = 'fusao-goo'; ov.appendChild(goo);
      its.forEach(function (x, i) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / its.length, b = document.createElement('i');
        b.style.cssText = 'left:' + (cx + Math.cos(a) * R - tam / 2) + 'px;top:' + (cy + Math.sin(a) * R - tam / 2) + 'px;width:' + tam + 'px;height:' + tam + 'px;--c:' + cor(x) +
          ';--dx:' + (-Math.cos(a) * R) + 'px;--dy:' + (-Math.sin(a) * R) + 'px;animation-delay:' + (i * 40) + 'ms';
        goo.appendChild(b);
      });
      var nova = document.createElement('b'); nova.className = 'fusao-nova';
      nova.style.cssText = 'left:' + (cx - tam) + 'px;top:' + (cy - tam) + 'px;width:' + (2 * tam) + 'px;height:' + (2 * tam) + 'px;--c:' + cor(it);
      ov.appendChild(nova);
      document.body.appendChild(ov);
      setTimeout(function () { ov.remove(); }, 1500);
    } catch (e) { }
  }

  /* ----- resultado ----- */
  var ultimoRes = null;
  function mostrarResultado(it, its, r, pts, acao) {
    ultimoRes = { it: it, its: its, r: r, pts: pts, acao: acao };
    mostrar('resultado');
    animarFusao(its, it);
    esferaEm($('#res-esf'), it, retrato ? 11 : 9.6, { orbitas: 3, v4: true });
    var selo = $('#res-selo');
    selo.className = 'selo' + (r.canonico ? '' : ' novo');
    selo.textContent = r.canonico ? (r.porCor ? '✦ CANÔNICO · PELA COR' : '✦ CANÔNICO') : r.livre ? '✦ MONTAGEM LIVRE' : '✦ NOVA DESCOBERTA';
    $('#res-nome').textContent = it.nome;
    $('#res-niv').textContent = String(it.nivel).padStart(2, '0');
    $('#res-simb').innerHTML = window.Simbolos.svg(it.nivel);
    $('#res-niv-nome').textContent = motor.nomeNivel(it.nivel);
    $('#res-cx').textContent = pulsos(it);
    /* 20/12 (doug: "não ficou claro qual é o pulso dela; não era evolução, era fusão"): o resultado diz
       o TIPO de combinação e mostra o PULSO da esfera nova conforme o catálogo, em bloco próprio. */
    var tipo = $('#res-tipo');
    if (tipo) {
      tipo.hidden = false;
      tipo.className = 'res-tipo ' + (acao === 'fundir' ? 'fusao' : 'evolucao');
      tipo.textContent = acao === 'fundir' ? 'Fusão — as cores se juntam numa só' : 'Evolução — sobe para a faixa seguinte';
    }
    var pulsoNome = it.nucleo || '', pulsoCorpo = it.funcao || it.desc || '';
    var atomoCheio = motor.atomos[it.id];   // 20/12: o resultado do motor pode vir enxuto — busca o átomo completo do catálogo pelo id
    if (!pulsoCorpo && atomoCheio) pulsoCorpo = atomoCheio.funcao || atomoCheio.desc || '';
    if (!pulsoNome && atomoCheio) pulsoNome = atomoCheio.nucleo || '';
    $('#res-pulso-nome').textContent = pulsoNome || '—';
    $('#res-pulso').textContent = pulsoCorpo || (pulsoNome ? 'Pulso da esfera: ' + pulsoNome.toLowerCase() + '.' : '') ||
      ('Resultado da integração de ' + its.map(function (x) { return x.nome; }).join(', ') + '.');
    $('#res-desc').textContent = it.desc || it.nucleo || ('Resultado da integração de ' + its.map(function (x) { return x.nome; }).join(', ') + '.');
    $('#res-xp').textContent = '+' + pts.toLocaleString('pt-BR') + ' XP' + (estado.sequencia >= 2 ? '  ·  sequência ×' + estado.sequencia : '');
    var comps = $('#res-comps'), como = $('#res-como');
    comps.innerHTML = ''; como.innerHTML = '';
    its.forEach(function (c, i) {
      if (i) { comps.insertAdjacentHTML('beforeend', '<span class="op">' + (acao === 'fundir' ? '+' : '›') + '</span>'); como.insertAdjacentHTML('beforeend', '<span class="op">' + (acao === 'fundir' ? '+' : '›') + '</span>'); }
      var h = '<div class="comp">' + E.html(c, (retrato ? 3.4 : 2.4) * U, { leve: true }) + '<b>' + String(c.nivel).padStart(2, '0') + '</b><b>' + esc(c.nome) + '</b><small>' + esc(motor.nomeNivel(c.nivel)) + (c.nucleo ? ' · pulso: ' + esc(String(c.nucleo).toLowerCase()) : '') + '</small></div>';
      comps.insertAdjacentHTML('beforeend', h);
      como.insertAdjacentHTML('beforeend', '<div class="comp">' + E.html(c, (retrato ? 2.8 : 1.9) * U, { leve: true }) + '<b>' + esc(c.nome) + '</b></div>');
    });
    como.insertAdjacentHTML('beforeend', '<span class="op">→</span><div class="comp">' + E.html(it, (retrato ? 3.6 : 2.6) * U, { leve: true }) + '<b>' + esc(it.nome) + '</b><small>' + esc(motor.nomeNivel(it.nivel)) + '</small></div>');
    particulas(it);
    renderNivel();
  }
  function pulsos(it, prof) {      // quantos pulsos (átomos) há na composição, abrindo os componentes
    prof = prof || 0;
    if (!it || prof > 12) return 1;
    if (!it.comps || !it.comps.length || it.nivel === 1 && !String(it.id).startsWith('NOVO')) return 1;
    var s = 0;
    it.comps.forEach(function (c) { var x = item(c) || (motor.atomos[c] ? motor.itemAtomo(c) : null); s += x && x.nivel > 1 ? pulsos(x, prof + 1) : 1; });
    return s;
  }
  function particulas(it) {
    var p = $('#res-part'); p.innerHTML = '';
    if (leve || estado.config.suaves) return;
    var n = estado.config.anim === 'intensa' ? 60 : estado.config.anim === 'suave' ? 0 : 28, cx = (retrato ? 50 : 32) + '%', cy = (retrato ? 28 : 40) + '%';
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i'), a = Math.random() * 6.283, d = 6 + Math.random() * 22;
      s.style.left = cx; s.style.top = cy; s.style.color = it.tela; s.style.background = i % 3 ? it.tela : '#fff';
      s.style.setProperty('--dx', Math.cos(a) * d + 'rem'); s.style.setProperty('--dy', Math.sin(a) * d + 'rem'); s.style.animationDelay = (Math.random() * 0.3) + 's';
      p.appendChild(s);
    }
    setTimeout(function () { p.innerHTML = ''; }, 2200);
  }

  /* ----- tabuleiro ----- */
  function abrirTabuleiro() {
    if (!estado.desbloqueado) { mostrar('bancada', true); return; }
    if (!tab) {
      tab = window.Tabuleiro.criar($('#tab-canvas'), $('#tab-mini'), motor, { leve: leve, anim: estado.config.anim });
      tab.tema(estado.config.tema === 'claro');
      tab.aoTocar(function (it) { selTab = it.id; S.tocar('tocar', Math.round(motor.angulo(it) / 30)); renderDetalhes(); });
      tab.aoDuploToque(function (it) { porNaFila(it.id); });
    }
    tab.definirItens(lista());
    if (!selTab || !item(selTab)) selTab = estado.ordem.length ? estado.ordem[estado.ordem.length - 1] : 'AZL-00';
    tab.selecionar(selTab);
    setTimeout(function () { tab.redimensionar(); }, 30);
    renderDetalhes(); renderFila();
  }
  function renderDetalhes() {
    var it = item(selTab), d = $('#detalhes');
    if (!it) { d.innerHTML = '<h2>Detalhes</h2><p class="txt">Toque numa esfera do mapa.</p>'; return; }
    var comps = it.comps && it.comps.length ? it.comps : [];
    var pil = comps.slice(0, 5).map(function (c) { var x = item(c) || (motor.atomos[c] ? motor.itemAtomo(c) : null); return '<span title="' + esc(x ? x.nome : c) + '">' + esc(x ? x.numero.length > 6 ? x.numero.slice(0, 5) + '…' : x.numero : '?') + '</span>'; }).join('');
    var num = it.numero.length > 12 ? it.numero.slice(0, 4) + '…×10^' + (it.numero.length - 1) : Number(it.numero).toLocaleString('pt-BR');
    d.innerHTML = '<h2>Detalhes</h2>' +
      '<div class="det-cab"><div class="esf-lugar" id="det-esf"></div><div class="nome">' + esc(it.nome) + '<small>' + motor.codNivel(it.nivel) + ' · ' + esc(motor.nomeNivel(it.nivel)) + (it.tipo === 'novo' ? ' · NOVA DESCOBERTA' : ' · ' + esc(it.id)) + '</small></div></div>' +
      '<div class="det-lin">' + ico('pulso') + '<span class="k">Pulso cognitivo</span><span class="v">' + String(it.pulso).replace('.', ',') + ' Hz</span></div>' +
      '<div class="det-lin">' + ico('venn') + '<span class="k">Cor matemática</span><span class="v" title="' + esc(motor.vetorTexto(it.vetor)) + '">' + esc(motor.vetorTexto(it.vetor)) + '</span></div>' +
      '<div class="det-lin">' + ico('sigma') + '<span class="k">Número matemático</span><span class="v" title="' + esc(it.numero) + '">' + esc(num) + '</span></div>' +
      '<div class="det-bloco">' + ico('cubo') + '<div><div class="k">Composição detalhada</div><div class="t">' + esc(composicao(it)) + '</div></div></div>' +
      '<div class="det-lin">' + ico('no') + '<span class="k">Números dos componentes</span><span class="pilulas">' + (pil || '<span>base</span>') + '</span></div>' +
      '<div class="det-bloco">' + ico('doc') + '<div><div class="k">Descrição</div><div class="t">' + esc(it.desc || it.nucleo || '—') + '</div></div></div>' +
      '<div class="det-acoes"><button class="btn azul" id="det-por">＋ Pôr na fila</button><button class="btn laranja" id="det-cat">Ver no catálogo</button><button class="btn roxo" id="det-arv">🌳 Árvore</button></div>';
    esferaEm($('#det-esf'), it, retrato ? 5.6 : 4, { v4: true, orbitas: 2 });
    $('#det-por').addEventListener('click', function () { porNaFila(it.id); });
    $('#det-cat').addEventListener('click', function () { selCat = it.id; filtroCat = 'todos'; faixaCat = 0; mostrar('catalogo'); });
    $('#det-arv').addEventListener('click', function () { window.TelasExtra && TelasExtra.abrirArvore(it.id); });
    if (window.Placas) Placas.atualizar();
  }
  function composicao(it) {
    if (!it.comps || !it.comps.length) return 'Elemento fundamental (' + (it.nucleo || 'cor-base') + '). Não se decompõe.';
    var nomes = it.comps.map(function (c) { var x = item(c) || (motor.atomos[c] ? motor.itemAtomo(c) : null); return x ? x.nome : c; });
    var a = motor.atomos[it.id];
    if (a && a.propTxt && a.propTxt !== '—') return 'Combinação de ' + nomes.length + ' componentes: ' + nomes.join(' + ') + ' (proporção ' + a.propTxt + ').';
    return it.nivel > 1 ? 'Cápsula de ' + nomes.length + ' peças, nesta ordem: ' + nomes.join(' → ') + '.' : 'Combinação de ' + nomes.join(' + ') + '.';
  }

  /* ----- catálogo ----- */
  var FILTROS = [['todos', 'Todos', 'atomo'], ['prim', 'Primárias', 'brilho'], ['sec', 'Secundárias', 'venn'], ['hab', 'Habilidades', 'engrenagem'], ['fer', 'Ferramentas', 'chave'],
    ['est', 'Estruturas', 'cubo'], ['red', 'Redes', 'rede'], ['org', 'Organismos', 'coracao'], ['novos', 'Novas', 'lampada']];
  function passaFiltro(it, f) {
    var base = motor.atomos[it.id] && !(motor.atomos[it.id].pais || []).length;
    switch (f) {
      case 'prim': return it.nivel === 1 && base; case 'sec': return it.nivel === 1 && !base;
      case 'hab': return it.nivel >= 2 && it.nivel <= 5; case 'fer': return it.nivel >= 6 && it.nivel <= 9;
      case 'est': return it.nivel >= 10 && it.nivel <= 15; case 'red': return it.nivel >= 16 && it.nivel <= 21;
      case 'org': return it.nivel >= 22; case 'novos': return it.tipo === 'novo'; default: return true;
    }
  }
  function totalNivel(n) { return n === 1 ? Object.keys(motor.atomos).length : (motor.niveis[n] || []).length; }
  function renderCatalogo() {
    var f = $('#cat-filtros');
    var contN = {}; lista().forEach(function (x) { if (x.tipo !== 'novo') contN[x.nivel] = (contN[x.nivel] || 0) + 1; });
    var op = '<option value="0">Faixa: todas</option>';
    for (var n = 1; n <= 30; n++) op += '<option value="' + n + '"' + (faixaCat === n ? ' selected' : '') + '>' + motor.codNivel(n) + ' ' + esc(motor.nomeNivel(n)) + ' (' + (contN[n] || 0) + '/' + totalNivel(n) + ')</option>';
    f.innerHTML = FILTROS.map(function (x) { return '<button class="chip' + (filtroCat === x[0] ? ' ativo' : '') + '" data-f="' + x[0] + '">' + ico(x[2]) + x[1] + '</button>'; }).join('') +
      '<select id="cat-faixa" aria-label="Faixa">' + op + '</select>' +
      (faixaCat ? '<button class="chip' + (mostrarFalta ? ' ativo' : '') + '" id="cat-falta">' + ico('lupa') + 'O que falta</button>' : '');
    f.querySelectorAll('[data-f]').forEach(function (b) { b.addEventListener('click', function () { filtroCat = b.getAttribute('data-f'); limiteGrade = 60; renderCatalogo(); }); });
    $('#cat-faixa').addEventListener('change', function (e) { faixaCat = +e.target.value; limiteGrade = 60; renderCatalogo(); });
    if ($('#cat-falta')) $('#cat-falta').addEventListener('click', function () { mostrarFalta = !mostrarFalta; renderCatalogo(); });
    renderGrade(); renderDetCat(); renderFilaCat();
  }
  function renderGrade() {
    var q = ($('#cat-busca').value || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    var its = lista().filter(function (it) {
      if (!passaFiltro(it, filtroCat)) return false;
      if (faixaCat && it.nivel !== faixaCat) return false;
      if (q) {
        var h = (nomeCatalogo(it) + ' ' + it.hex + ' ' + it.id + ' ' + motor.codNivel(it.nivel) + ' ' + String(it.nivel).padStart(2, '0') + ' ' + motor.nomeNivel(it.nivel) + ' ' + (it.nucleo || '')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        if (h.indexOf(q) < 0) return false;
      }
      return true;
    }).sort(function (a, b) { return a.nivel - b.nivel || (a.quando || 0) - (b.quando || 0); });
    var g = $('#cat-grade'); g.innerHTML = '';
    if (!its.length && !(mostrarFalta && faixaCat)) { g.innerHTML = '<div class="vazio">Nada aqui ainda. Combine esferas para descobrir novos nós.</div>'; }
    its.slice(0, limiteGrade).forEach(function (it) { g.appendChild(cartao(it)); });
    if (its.length > limiteGrade) { var m = document.createElement('button'); m.className = 'chip vazio'; m.textContent = 'Mostrar mais (' + (its.length - limiteGrade) + ')'; m.addEventListener('click', function () { limiteGrade += 60; renderGrade(); }); g.appendChild(m); }
    if (mostrarFalta && faixaCat) {
      var tem = {}; lista().forEach(function (x) { tem[x.id] = 1; });
      var falta = faixaCat === 1 ? Object.keys(motor.atomos).filter(function (k) { return !tem[k]; }).map(function (k) { return { nome: '???', id: k, n: 1 }; })
        : (motor.niveis[faixaCat] || []).filter(function (x) { return !tem[x.id]; }).map(function (x) { return { nome: '???', id: x.id, n: faixaCat }; });
      falta.slice(0, 40).forEach(function (x) {
        var c = document.createElement('div'); c.className = 'cartao oculto'; c.style.setProperty('--c', '#6c6a9a');
        c.innerHTML = '<div class="esf-lugar" style="opacity:.25">' + E.html({ id: 'x', nivel: x.n, hex: '#555577', tela: '#666688' }, (retrato ? 5 : 3.4) * U, { leve: true }) + '</div><span class="num">' + String(x.n).padStart(2, '0') + '</span><span class="nm">Ainda não descoberto</span><span class="cl">' + esc(motor.nomeNivel(x.n)) + '</span>';
        g.appendChild(c);
      });
      if (falta.length > 40) g.insertAdjacentHTML('beforeend', '<div class="vazio">… e mais ' + (falta.length - 40) + ' nesta faixa.</div>');
    }
  }
  function cartao(it) {
    var c = document.createElement('button'); c.className = 'cartao' + (selCat === it.id ? ' sel' : ''); c.style.setProperty('--c', it.tela);
    c.setAttribute('aria-label', nomeCatalogo(it)); c.dataset.itemId = it.id; c.title = nomeCatalogo(it) + ' | ' + it.id + ' | ' + it.hex;
    c.innerHTML = '<div class="esf-lugar"></div><span class="num">' + String(it.nivel).padStart(2, '0') + '</span><span class="nm">' + esc(nomeCatalogo(it)) + '</span><span class="cl">' + (it.nivel === 1 ? '<span class="cat-hex">' + esc(it.hex) + '</span><span class="cat-codigo">' + esc(it.id.slice(-8)) + '</span>' : esc(motor.nomeNivel(it.nivel))) + '</span><span class="pt"></span>' + (it.tipo === 'novo' ? '<span class="novo">NOVO</span>' : '');
    esferaEm(c.firstChild, it, retrato ? 5 : 3.4, { v4: true, parada: true, orbitas: 1, semPulso: true });
    c.addEventListener('click', function () {
      if (selCat === it.id) return; // selecionar não adiciona cópias acidentalmente; use Adicionar à fila
      selCat = it.id; S.tocar('tocar', Math.round(motor.angulo(it) / 30));
      $$('#cat-grade .cartao.sel').forEach(function (x) { x.classList.remove('sel'); }); c.classList.add('sel');
      renderDetCat();
    });
    return c;
  }
  function renderDetCat() {
    var d = $('#cat-det'), it = item(selCat);
    if (!it) { d.innerHTML = '<h2>' + ico('no') + 'Detalhes do nó</h2><p class="txt">Toque num nó para ver os detalhes. Use Adicionar à fila para escolher a quantidade.</p>'; return; }
    var rel = {};
    (it.comps || []).forEach(function (c) { if (item(c)) rel[c] = 1; });
    lista().forEach(function (x) { if ((x.comps || []).indexOf(it.id) >= 0) rel[x.id] = 1; });
    d.style.setProperty('--c', it.tela);
    d.innerHTML = '<h2>' + ico('no') + 'Detalhes do nó</h2>' +
      '<div class="topo"><div class="esf-lugar" id="catd-esf"></div><div><div class="codg">' + String(it.nivel).padStart(2, '0') + '</div><div class="nmg">' + esc(nomeCatalogo(it)) + '</div><span class="clsb">' + window.Simbolos.svg(it.nivel).replace('class="simb"', 'class="simb" style="width:1.6em;height:1.6em;margin-right:.4em"') + esc(motor.nomeNivel(it.nivel)) + '</span></div></div>' +
      '<dl class="kv"><dt>Código / Valor:</dt><dd>' + esc(it.id) + ' · ' + motor.codNivel(it.nivel) + '</dd><dt>Composição:</dt><dd>' + esc(composicao(it)) + '</dd>' +
      '<dt>Descrição:</dt><dd>' + esc(it.desc || it.nucleo || '—') + (it.copias > 1 ? ' (' + it.copias.toLocaleString('pt-BR') + ' cópias no catálogo)' : '') + '</dd>' +
      '<dt>Cor:</dt><dd><span class="cor"><i style="background:' + it.tela + '"></i>' + esc(it.hex) + '<u style="background:linear-gradient(90deg,' + it.tela + ',transparent)"></u></span></dd>' +
      '<dt>Tipo:</dt><dd>' + (it.tipo === 'novo' ? (String(it.id).indexOf('LIVRE-') === 0 ? 'Montagem livre (sequência que o catálogo do Nerael não reconhece — pode não ter lógica)' : 'Nova descoberta (não existe no catálogo do Nerael)') : 'Canônico (catálogo do Nerael)') + '</dd></dl>' +
      '<div><b class="txt">Nós relacionados:</b><div class="rel" id="catd-rel"></div></div>' +
      '<div class="catd-acoes"><button class="btn roxo" id="catd-arv">🌳 Árvore da receita</button><button class="btn azul" id="catd-hist">🕘 Histórico</button></div>';
    esferaEm($('#catd-esf'), it, retrato ? 7 : 5.4, { v4: true, orbitas: 2 });
    $('#catd-arv').addEventListener('click', function () { window.TelasExtra && TelasExtra.abrirArvore(it.id); });
    $('#catd-hist').addEventListener('click', function () { mostrar('historico'); });
    var r = $('#catd-rel');
    Object.keys(rel).slice(0, 12).forEach(function (id) {
      var x = item(id), b = document.createElement('button');
      b.innerHTML = E.html(x, (retrato ? 3.4 : 2.2) * U, { leve: true }) + '<span>' + String(x.nivel).padStart(2, '0') + '</span>';
      b.title = x.nome; b.addEventListener('click', function () { selCat = id; renderGrade(); renderDetCat(); });
      r.appendChild(b);
    });
    if (!Object.keys(rel).length) r.innerHTML = '<small class="txt">Nenhum ainda.</small>';
  }
  function porNaFilaCat(id) {
    if (!item(id)) return;
    if (filaCat.length >= 5) { aviso('A ordem de combinação tem 5 lugares.', 'ruim'); S.tocar('erro'); return; }
    filaCat.push(id); S.tocar('por'); renderFilaCat();
  }
  function renderFilaCat() {
    var a = $('#fila-cat'); a.innerHTML = '';
    for (var i = 0; i < 5; i++) {
      var b = document.createElement('button'), id = filaCat[i];
      b.className = 'slot' + (id ? ' cheio' : '');
      if (id) { b.innerHTML = E.html(item(id), (retrato ? 3.4 : 2.1) * U, { leve: true }) + '<span class="n">' + String(item(id).nivel).padStart(2, '0') + '</span>'; (function (k) { b.addEventListener('click', function () { filaCat.splice(k, 1); S.tocar('tirar'); renderFilaCat(); }); })(i); }
      else { b.innerHTML = '+<span class="n">' + (i + 1) + '</span>'; }
      a.appendChild(b);
    }
    var bc = $('#bt-cat-combinar');
    var valida = filaCat.length >= 2 && (estado.desbloqueado || new Set(filaCat).size >= 2); bc.className = 'btn ' + (valida ? 'roxo' : 'apagado'); bc.setAttribute('aria-disabled', String(!valida));
    if (window.Placas) Placas.atualizar();
  }

  /* ----- configurações ----- */
  function renderConfig() {
    var c = estado.config;
    $$('[data-cfg]').forEach(function (el) {
      var k = el.getAttribute('data-cfg');
      if (el.classList.contains('seg')) el.querySelectorAll('button').forEach(function (b) { b.classList.toggle('ativo', b.getAttribute('data-v') === String(c[k])); });
      else el.value = c[k];
    });
    $$('[data-pc]').forEach(function (el) { el.textContent = c[el.getAttribute('data-pc')] + '%'; });
    $$('[data-tg]').forEach(function (el) { el.classList.toggle('on', !!c[el.getAttribute('data-tg')]); el.setAttribute('role', 'switch'); el.setAttribute('aria-checked', String(!!c[el.getAttribute('data-tg')])); el.removeAttribute('aria-pressed'); });   // 01/12: chave acessível (MDN: role=switch)
    var r = AP.resumo();
    $('#ap-info').textContent = 'Só do jogo (não vai para o cérebro).'; $('#ap-info').title = r.jogadas + ' jogadas, ' + r.pares + ' pares aprendidos';
    if (window.Placas) Placas.atualizar();
  }
  function ligarConfig() {
    $$('.seg[data-cfg]').forEach(function (s) {
      s.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        estado.config[s.getAttribute('data-cfg')] = b.getAttribute('data-v'); S.tocar('tocar', 3); aplicarConfig(); renderConfig(); salvar();
        if (s.getAttribute('data-cfg') === 'leve') redesenharTela();
      });
    });
    $$('input[data-cfg]').forEach(function (r) {
      r.addEventListener('input', function () { estado.config[r.getAttribute('data-cfg')] = +r.value; aplicarConfig(); renderConfig(); salvar(); });
    });
    $$('[data-tg]').forEach(function (t) {
      t.addEventListener('click', function () { var k = t.getAttribute('data-tg'); estado.config[k] = !estado.config[k]; S.destravar(); aplicarConfig(); renderConfig(); salvar(); S.tocar('tocar', 5); });
    });
    $('#bt-aplicar').addEventListener('click', function () { aplicarConfig(); salvar(); aviso('Configurações aplicadas.', 'bom'); voltar(); });
    $('#bt-exportar').addEventListener('click', function () { baixar('nerael_esferas_descobertas.json', JSON.stringify(estado, null, 1)); });
    $('#bt-exp-ap').addEventListener('click', function () { baixar('nerael_esferas_aprendizado.json', AP.exportar()); });
    $('#bt-importar').addEventListener('click', function () { $('#arq-importar').click(); });
    $('#arq-importar').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      if (f.size > 8e6) { aviso('Arquivo grande demais (máx. 8 MB).', 'ruim'); return; }
      var rd = new FileReader();
      rd.onload = function () {
        try { var o = JSON.parse(rd.result); estado = carregarEstado(o); garantirInicio(); aplicarConfig(); salvar(); aviso('Descobertas importadas: ' + Object.keys(estado.descobertos).length + ' nós.', 'bom'); if (tab) tab.definirItens(lista()); renderConfig(); }
        catch (er) { aviso('Esse arquivo não é uma exportação válida do jogo.', 'ruim'); }
      };
      rd.readAsText(f); e.target.value = '';
    });
    $('#bt-zerar').addEventListener('click', function () {
      confirmar('Recomeçar do zero? Isso apaga as descobertas deste aparelho e não dá para desfazer.', function () {
        var cfg = estado.config; estado = novoEstado(); estado.config = cfg; garantirInicio(); AP.zerar(); salvar(); pilha = []; selTab = null; if (tab) tab.definirItens(lista()); mostrar('inicio', true); aviso('Jogo recomeçado.', 'bom');
      });
    });
  }
  function baixar(nome, conteudo) {
    try {
      var b = new Blob([conteudo], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    } catch (e) { aviso('Não deu para exportar neste navegador.', 'ruim'); }
  }

  /* ---------------- avisos ---------------- */
  function aviso(t, tipo) {
    var a = document.createElement('div'); a.className = 'aviso ' + (tipo || ''); a.textContent = t;
    var c = $('#avisos'); c.appendChild(a);
    while (c.children.length > (MOVEL ? 2 : 3)) c.firstChild.remove();
    setTimeout(function () { a.remove(); }, 3200);
  }
  function confirmar(t, sim) {
    var d = document.createElement('div'); d.className = 'confirmar';
    d.innerHTML = '<div><p></p><button class="nao">Cancelar</button><button class="sim">Sim, recomeçar</button></div>';
    d.querySelector('p').textContent = t;
    d.querySelector('.nao').addEventListener('click', function () { d.remove(); });
    d.querySelector('.sim').addEventListener('click', function () { d.remove(); sim(); });
    document.body.appendChild(d);
  }

  /* ---------------- ligar botões ---------------- */
  function ligar() {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ir]'); if (b) { S.destravar(); S.tocar('tocar', 2); mostrar(b.getAttribute('data-ir')); return; }
      if (e.target.closest('[data-voltar]')) { S.tocar('tocar', 1); voltar(); }
    });
    $('#bt-iniciar').addEventListener('click', function () { S.destravar(); S.tocar('tocar', 4); travarHorizontal(); jogar(); });
    $('#bt-girar').addEventListener('click', function () { S.destravar(); travarHorizontal(); });
    if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', function () { setTimeout(escala, 80); });
    $('#bt-comecar').addEventListener('click', function () { jogar(); });
    $('#bt-fundir-b').addEventListener('click', function () { combinar('fundir'); });
    $('#bt-fundir').addEventListener('click', function () { combinar('fundir'); });
    $('#bt-evoluir').addEventListener('click', function () { combinar('evoluir'); });
    $('#bt-ir-bancada').addEventListener('click', function () { pilha = ['inicio']; mostrar('tabuleiro', true); });
    $('#bt-ver-cat-bp').addEventListener('click', function () { pilha = ['inicio', 'tabuleiro']; selCat = 'BRC-00'; filtroCat = 'prim'; faixaCat = 0; mostrar('catalogo', true); });
    $('#bt-nova').addEventListener('click', function () { mostrar(estado.desbloqueado ? 'tabuleiro' : 'bancada', true); if (tab && estado.desbloqueado) { var ul = estado.ordem[estado.ordem.length - 1]; if (ul) { selTab = ul; tab.focar(ul); renderDetalhes(); } } });
    $('#bt-res-cat').addEventListener('click', function () { var ul = estado.ordem[estado.ordem.length - 1]; selCat = ul; filtroCat = 'todos'; faixaCat = 0; mostrar('catalogo'); });
    $('#z-mais').addEventListener('click', function () { tab && tab.zoom(1.3); });
    $('#z-menos').addEventListener('click', function () { tab && tab.zoom(1 / 1.3); });
    $('#m-mais').addEventListener('click', function () { tab && tab.zoom(1.3); });
    $('#m-menos').addEventListener('click', function () { tab && tab.zoom(1 / 1.3); });
    $('#m-centro').addEventListener('click', function () { tab && tab.centralizar(); });
    $('#g-esq').addEventListener('click', function () { tab && tab.girar(-0.35); });
    $('#g-dir').addEventListener('click', function () { tab && tab.girar(0.35); });
    $('#bt-dica').addEventListener('click', function () {
      var modoDica = new URLSearchParams(location.search).get('dicas');
      var piloto = modoDica === 'r06' || modoDica === 'r06-contexto';
      var dica = piloto ? AP.dicasR06(lista(), {politica:modoDica==='r06'?'energia':'contextual',podeEvoluir:estado.desbloqueado,validar:function (par,acao) {
        var r = acao==='fundir' ? motor.fundir(par) : motor.evoluir(par);
        return !!(r && r.item && !item(r.item.id) && !estado.receitas[r.assinatura]);
      }}) : null;
      var par = dica ? dica.par : AP.dica(lista().slice().sort(function () { return Math.random() - 0.5; }));
      var df = $('#dica-flut');
      if (!par) { df.textContent = piloto ? 'Nenhuma descoberta nova verificada nesta busca. Tente outras esferas ou uma fila maior.' : 'Você já tentou todos os pares que eu conheço. Experimente filas de 3 ou mais.'; }
      else { df.textContent = (piloto?'Dica experimental verificada: experimente ':'Dica (aprendida com as suas jogadas): experimente ') + par[0].nome + ' com ' + par[1].nome + (par[0].nivel === 1 && par[1].nivel === 1 ? ' no Fundir.' : ' no Evoluir.'); tab.focar(par[0].id); selTab = par[0].id; renderDetalhes(); }
      df.hidden = false; clearTimeout(df._t); df._t = setTimeout(function () { df.hidden = true; if (window.Placas) Placas.atualizar(); }, 6000);
      if (window.Placas) Placas.atualizar();
      S.tocar('tocar', 7);
    });
    $('#cat-busca').addEventListener('input', function () { limiteGrade = 60; renderGrade(); });
    $('#bt-cat-add').addEventListener('click', function () { if (selCat && item(selCat)) porNaFilaCat(selCat); else aviso('Escolha um nó primeiro.'); });
    $('#bt-cat-combinar').addEventListener('click', function () {
      if (!estado.desbloqueado && filaCat.length >= 2 && new Set(filaCat).size === 1) { aviso('Escolha pelo menos dois nós diferentes. Repetições só valem em misturas com outros nós.', 'ruim'); S.tocar('erro'); return; }
      if (filaCat.length < 2) { aviso('Mínimo de 2 nós na fila.', 'ruim'); S.tocar('erro'); return; }
      var ids = filaCat.slice(); filaCat = [];
      if (!estado.desbloqueado) { estado.fila = ids.filter(function (id) { return item(id) && item(id).nivel === 1; }).slice(0, 7); mostrar('bancada'); }
      else { estado.fila = ids.slice(0, 5); mostrar('tabuleiro'); }
      salvar(); renderFila(); aviso('Fila montada. Agora escolha Fundir ou Evoluir.');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && telaAtual !== 'inicio') voltar();
      if (telaAtual === 'tabuleiro' && document.activeElement && document.activeElement.tagName !== 'INPUT') {
        if (e.key === '+' || e.key === '=') tab.zoom(1.2); if (e.key === '-') tab.zoom(1 / 1.2);
        if (e.key === 'Enter' && selTab) porNaFila(selTab);
      }
    });
    window.addEventListener('resize', function () { clearTimeout(escala._t); escala._t = setTimeout(escala, 120); });
    ligarConfig();
  }

  /* ---------------- carregamento (barra; leve para celular fraco) ---------------- */
  function progresso(p, t) { var barra = $('#carga-barra'); if (!barra) return; var anterior = Number(barra.parentElement.getAttribute('aria-valuenow')) || 0; var valor = Math.max(anterior, Math.min(100, Math.round(p * 100))); barra.style.width = valor + '%'; barra.parentElement.setAttribute('aria-valuenow', valor); if (t) $('#carga-txt').textContent = t; }
  function carregarCatalogo() {
    return new Promise(function (ok, falha) {
      if (window.CATALOGO_NERAEL) return ok(window.CATALOGO_NERAEL);
      if (location.protocol === 'file:') {                      // aberto direto do disco: usa a cópia em .js
        var s = document.createElement('script'); s.src = 'dados/catalogo.js';
        s.onload = function () { window.CATALOGO_NERAEL ? ok(window.CATALOGO_NERAEL) : falha(new Error('catálogo vazio')); };
        s.onerror = function () { falha(new Error('não achei dados/catalogo.js')); };
        document.head.appendChild(s); return;
      }
      var x = new XMLHttpRequest();
      x.open('GET', 'dados/catalogo.json'); x.responseType = 'text';
      x.onprogress = function (e) { progresso(0.1 + 0.75 * (e.lengthComputable ? e.loaded / e.total : Math.min(0.95, e.loaded / 720000)), 'Carregando o catálogo do Nerael… ' + Math.round(e.loaded / 1024) + ' KB'); };
      x.onload = function () { if (x.status >= 200 && x.status < 300) { try { ok(JSON.parse(x.responseText)); } catch (e) { falha(e); } } else falha(new Error('HTTP ' + x.status)); };
      x.onerror = function () { falha(new Error('rede')); };
      x.send();
    });
  }
  function iniciar() {
    preencherIcones();
    try { var s = localStorage.getItem(CHAVE); if (s) estado = carregarEstado(JSON.parse(s)); } catch (e) { estado = novoEstado(); }
    aplicarConfig(); escala();
    progresso(0.04, 'Medindo o aparelho…');
    $('#carga-modo').textContent = textoModo();
    var tCarga = Date.now();
    medirAparelho().then(function (ms) {
      if (ms > 34 && estado.config.leve === 'auto') { lentoMedido = true; aplicarConfig(); }   // abaixo de ~30 quadros/s
      $('#carga-modo').textContent = textoModo() + (ms ? ' · ' + Math.round(1000 / ms) + ' quadros/s' : '');
      progresso(0.08, 'Carregando o catálogo do Nerael…');
      return carregarCatalogo();
    }).then(function (c) {
      progresso(0.85, 'Carregando as imagens…');
      return preCarregarImagens(function (f) { progresso(0.85 + 0.08 * f); }).then(function () { return c; });
    }).then(function (c) {
      cat = c; progresso(0.9, 'Preparando as esferas…');
      motor = new A.Motor(cat); motor.ordemCopias = estado.config.ordemCopias === 'sim';
      garantirInicio();
      ligar();
      if (window.Placas) Placas.iniciar(window.__jogo);
      if (window.TelasExtra) TelasExtra.iniciar(window.__jogo);
      if (window.Guia) Guia.iniciar(window.__jogo);
      progresso(0.95, 'Abrindo a tela inicial…');
      (window.Placas ? Placas.preparar() : Promise.resolve()).then(function () { setTimeout(function () {
        progresso(1, 'Pronto!');
        $('#carregando').style.transition = 'opacity .4s'; $('#carregando').style.opacity = '0';
        setTimeout(function () { $('#carregando').remove(); }, 420);
        mostrar('inicio', true);
        ligarVoltarDoAparelho();
      }, Math.max(0, 700 - (Date.now() - tCarga))); });   // a esfera gira pelo menos um instante
    }).catch(function (e) {
      progresso((Number($('#carga-barra').parentElement.getAttribute('aria-valuenow')) || 0) / 100, 'Não consegui carregar o catálogo (' + e.message + '). Abra pelo INICIAR_PC.bat ou por um servidor.');
    });
    /* 20/12/2026: no APLICATIVO (APK, Capacitor em https://localhost) os arquivos já vêm dentro do app — o service worker só
       atrapalhava: servia a cópia velha guardada (e reinstalar por cima mantém os dados do app). Lá ele é removido e o cache
       apagado; se havia um, recarrega uma vez para abrir já com os arquivos novos. Na web continua (jogar offline). */
    var noApp = !!window.Capacitor || (location.protocol === 'https:' && location.hostname === 'localhost' && !location.port);
    if ('serviceWorker' in navigator && noApp) {
      navigator.serviceWorker.getRegistrations().then(function (rs) {
        var tinha = rs.length; rs.forEach(function (r) { r.unregister(); });
        var limpar = window.caches ? caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }) : Promise.resolve();
        limpar.then(function () { if (tinha && !sessionStorage.getItem('nerael_sw_limpo')) { sessionStorage.setItem('nerael_sw_limpo', '1'); location.reload(); } });
      }).catch(function () {});
    } else if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  /* ganchos para os testes automáticos (bancada de ataque / estresse) */
  window.__jogo = {
    estado: function () { return estado; }, motor: function () { return motor; }, mostrar: mostrar, combinar: combinar, porNaFila: porNaFila,
    tirarDaFila: tirarDaFila, carregarEstado: carregarEstado, lista: lista, tela: function () { return telaAtual; }, tab: function () { return tab; },
    leve: function () { return leve; }, fps: function () { return tab ? tab.fps() : 0; },
    /* usados pelas telas com placa (js/placas.js) */
    item: item, itensFila: itensFila, pulsos: pulsos, composicao: composicao, voltar: voltar, jogar: jogar,
    ultimoResultado: function () { return ultimoRes; }, selTab: function () { return selTab; }, filaCat: function () { return filaCat; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
