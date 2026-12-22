/* Telas no padrão da página 1 do doug (17/11/2026): a imagem original é o fundo ("placa") e por cima vai só o que
 * muda no jogo ou é clicável, no lugar exato. Coordenadas em pixels da imagem original (1672 x 941; a bancada
 * é 1448 x 1086). Dentro de cada .quadro, 1em = 1 pixel da imagem, então tudo escala junto com a tela.
 * Tela inicial = a página que o doug fez no CIS, pré-renderizada (vídeo em loop / imagem) desde 21/12/2026 — ver inicio().
 * Tema claro: só o tabuleiro tem imagem clara grande; as outras telas claras usam o desenho anterior.
 */
(function () {
  'use strict';
  var J = null, E = window.Esfera, ativo = false, montadas = {}, guardados = [];
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(t) { return E.esc(t); }
  function clicar(sel) { var el = document.querySelector(sel); if (el) el.click(); }

  var PL = {
    /* claro = a MESMA tela escura com a paleta da imagem clara (ferramentas/gerar_placas_claras.py) */
    como: { img: 'como_jogar', claro: 'como_jogar_claro', w: 1672, h: 941 },
    desbloqueio: { img: 'desbloqueio', claro: 'desbloqueio_claro', w: 1672, h: 941 },
    resultado: { img: 'resultado', claro: 'resultado_claro', w: 1672, h: 941 },
    bancada: { img: 'bancada', claro: 'bancada_claro', w: 1672, h: 941 },
    tabuleiro: { img: 'tabuleiro', claro: 'tabuleiro_claro', w: 1672, h: 941 },
    catalogo: { img: 'catalogo', claro: 'catalogo_claro', w: 1672, h: 941 },
    config: { img: 'configuracoes', claro: 'configuracoes_claro', w: 1672, h: 941 },
    inicio: { img: null, claro: 'inicio_claro', w: 1672, h: 941 }      // no escuro a tela inicial é a página do doug
  };

  /* ---------- quadro de cada tela ---------- */
  function usaPlaca(nome) {
    if (!PL[nome]) return false;
    var claro = J.estado().config.tema === 'claro';
    return claro ? !!PL[nome].claro : !!PL[nome].img;
  }
  function quadro(nome) {
    var sec = $('#t-' + nome), q = $('.quadro', sec);
    if (!q) {
      q = document.createElement('div'); q.className = 'quadro'; q.setAttribute('data-placa', nome);
      q.innerHTML = '<img class="placa" alt="" draggable="false"><div class="camada"></div>';
      sec.appendChild(q);
    }
    if (!q._estrelas) { q._estrelas = true; estrelas(nome, q); }
    var p = PL[nome], claro = J.estado().config.tema === 'claro', src = 'img/placas/' + (claro && p.claro ? p.claro : p.img) + (J.leve() ? '_leve' : '') + '.webp';
    var im = $('.placa', q); if (im.getAttribute('src') !== src) im.setAttribute('src', src);
    medir(q, p);
    return q;
  }
  function estrelas(nome, q) {
    var L = (window.ESTRELAS_PLACAS || {})[nome] || [], cam = document.createElement('div');
    cam.className = 'pl-estrelas'; cam.setAttribute('aria-hidden', 'true');
    L.forEach(function (s, i) {
      var e = document.createElement('i'), r = s[2] * 1.5;
      e.style.cssText = 'left:calc(var(--p)*' + (s[0] - r) + ');top:calc(var(--p)*' + (s[1] - r) + ');width:calc(var(--p)*' + (2 * r) + ');height:calc(var(--p)*' + (2 * r) + ');' +
        'animation-duration:' + (2.2 + (i * 0.37) % 1.6).toFixed(2) + 's;animation-delay:' + (-(i * 0.61) % 2.4).toFixed(2) + 's';
      cam.appendChild(e);
    });
    q.insertBefore(cam, q.querySelector('.camada'));
  }
  function medir(q, p) {                      // cabe inteiro no palco (16:9); a bancada 4:3 fica no meio
    var palco = document.getElementById('palco'), W = palco.clientWidth, H = palco.clientHeight;
    var s = Math.min(W / p.w, H / p.h);
    q.style.width = (p.w * s) + 'px'; q.style.height = (p.h * s) + 'px';
    q.style.left = ((W - p.w * s) / 2) + 'px'; q.style.top = ((H - p.h * s) / 2) + 'px';
    q.style.setProperty('--p', s + 'px');    // --p = 1 pixel da imagem; tudo dentro usa calc(var(--p) * N)
    q._s = s;
  }
  function em(x0, y0, x1, y1) { var c = function (v) { return 'calc(var(--p)*' + v + ')'; }; return 'left:' + c(x0) + ';top:' + c(y0) + ';width:' + c(x1 - x0) + ';height:' + c(y1 - y0); }
  function hot(camada, rot, ret, fn, cls) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'hot ' + (cls || ''); b.setAttribute('aria-label', rot); b.title = rot;
    b.style.cssText = em.apply(null, ret);
    b.addEventListener('click', function (e) { e.stopPropagation(); window.Sons && Sons.destravar(); fn(b); });
    camada.appendChild(b); return b;
  }
  function el(camada, tag, cls, ret, html) {
    var d = document.createElement(tag); d.className = cls; if (ret) d.style.cssText = em.apply(null, ret);
    if (html != null) d.innerHTML = html; camada.appendChild(d); return d;
  }
  function pilulaQueda(c, ret) {   // 21/12: botão com nome para o Modo Queda (bancada e tabuleiro)
    var h = hot(c, 'Modo Queda', ret, function () { J.mostrar('queda'); }, 'pl-pilula-queda');
    h.innerHTML = '<span class="ic" aria-hidden="true">⬇</span><span>Modo Queda</span>'; return h;
  }
  function px(q) { return q._s || 1; }
  function esf(alvo, it, raioImg, q, op) { op = op || {}; op.leve = J.leve() || op.leve; if (op.orbitas && (J.leve() || J.estado().config.suaves)) op.orbitas = false; alvo.innerHTML = E.html(it, raioImg * px(q), op); }

  /* mover elemento já existente do jogo para dentro do quadro (e devolver quando sair do modo placa) */
  function mover(node, camada, ret, cls) {
    if (!node) return;
    if (!node._casa) { node._casa = { pai: node.parentNode, prox: node.nextSibling, css: node.style.cssText, cls: node.className }; guardados.push(node); }
    var mudou = node.parentNode !== camada;
    if (mudou) camada.appendChild(node);
    node.style.cssText = em.apply(null, ret) + ';position:absolute';
    if (cls) node.classList.add(cls);
    return mudou;
  }
  function devolverTudo() {
    guardados.forEach(function (n) { var c = n._casa; n.style.cssText = c.css; n.className = c.cls; c.pai.insertBefore(n, c.prox && c.prox.parentNode === c.pai ? c.prox : null); n._casa = null; });
    guardados = [];
    if (J && J.tab()) setTimeout(function () { J.tab().redimensionar(); J.tab().centralizar(); }, 30);
  }

  /* ======================= TELAS ======================= */
  var MONTA = {};

  MONTA.como = function (q, c) {
    hot(c, 'Entendi', [476, 812, 817, 890], function () { clicar('#t-como [data-voltar]'); });
    hot(c, 'Começar', [849, 812, 1190, 890], function () { clicar('#bt-comecar'); });
    hot(c, 'Configurações', [1590, 24, 1648, 82], function () { J.mostrar('config'); }, 'ico-hot').innerHTML = '⚙';
  };
  MONTA.desbloqueio = function (q, c) {
    /* 30/11 (doug): o desenho do Branco e do Preto fica como está, com o símbolo deles (sem o símbolo da faixa por cima);
       por cima vai só a ANIMAÇÃO da esfera da página de abertura: malha 3D girando, satélites em órbita e pulso de luz */
    [['BRC-00', 598, 388, 150], ['PRT-00', 1068, 392, 150]].forEach(function (p) {
      var r = p[3] / 0.83, a = el(c, 'div', 'pl-anim-esf', [p[1] - r, p[2] - r, p[1] + r, p[2] + r]);
      a.dataset.id = p[0]; a.dataset.r = r;
      var rb = el(c, 'div', 'pl-bp-respira', [p[1] - p[3] - 14, p[2] - p[3] - 14, p[1] + p[3] + 14, p[2] + p[3] + 14]);
      rb.style.backgroundSize = 'calc(var(--p)*1672) calc(var(--p)*941)';
      rb.style.backgroundPosition = 'calc(var(--p)*' + -(p[1] - p[3] - 14) + ') calc(var(--p)*' + -(p[2] - p[3] - 14) + ')';
      rb.style.animationDelay = (p[0] === 'PRT-00' ? -2.4 : 0) + 's';
      a.parentNode.insertBefore(rb, a);
    });
    hot(c, 'Ir para a bancada', [378, 768, 820, 858], function () { clicar('#bt-ir-bancada'); });
    hot(c, 'Ver no catálogo', [858, 768, 1293, 858], function () { clicar('#bt-ver-cat-bp'); });
  };

  /* ---------- resultado ---------- */
  MONTA.resultado = function (q, c) {
    el(c, 'div', 'pl-nivel', [505, 26, 600, 58]);
    el(c, 'div', 'pl-trilho', [608, 33, 990, 51], '<i></i>');
    el(c, 'div', 'pl-xp', [1000, 26, 1162, 58]);
    el(c, 'div', 'pl-res-esf', [330, 110, 830, 580]);
    el(c, 'div', 'pl-selo', [470, 540, 710, 584]);
    el(c, 'div', 'pl-ganho', [1160, 186, 1440, 214]);
    el(c, 'div', 'pl-res-nome', [884, 212, 1460, 274]);
    el(c, 'div', 'pl-linha1', [904, 288, 1422, 348], '<span class="sb"></span><b class="n"></b><span class="t"><b></b><small>CLASSE COGNITIVA</small></span>');
    el(c, 'b', 'pl-cx-n', [960, 372, 1066, 432]);
    el(c, 'b', 'pl-cx-t', [1083, 378, 1350, 406], 'PULSOS NA COMPOSIÇÃO');
    el(c, 'div', 'pl-desc', [888, 466, 1400, 584]);
    el(c, 'div', 'pl-comps', [262, 640, 778, 796]);
    el(c, 'div', 'pl-comps', [820, 640, 1414, 796]).classList.add('pl-como');
    hot(c, 'Fazer nova combinação', [450, 820, 843, 893], function () { clicar('#bt-nova'); });
    hot(c, 'Explorar catálogo', [866, 820, 1221, 893], function () { clicar('#bt-res-cat'); });
  };
  function nivel(c) {
    var e = J.estado(), prox = window.Algebra.xpProximo(e.nivel), n = $('.pl-nivel', c), t = $('.pl-trilho i', c), x = $('.pl-xp', c);
    if (n) n.innerHTML = 'Nível <b>' + e.nivel + '</b>';
    if (t) t.style.width = Math.min(100, e.xpNivel / prox * 100) + '%';
    if (x) x.textContent = e.xpNivel.toLocaleString('pt-BR') + ' / ' + prox.toLocaleString('pt-BR') + ' XP';
  }
  function compsHTML(its, q, raio, comNivel) {
    return its.map(function (x, i) {
      return (i ? '<span class="op">' + (comNivel === '+' ? '+' : '›') + '</span>' : '') + '<div class="comp">' + E.html(x, raio * px(q), { leve: true }) +
        '<b class="cn">' + String(x.nivel).padStart(2, '0') + '</b><b>' + esc(x.nome) + '</b><small>' + esc(J.motor().nomeNivel(x.nivel)) + '</small></div>';
    }).join('');
  }
  var ATU = {};
  ATU.resultado = function (q, c) {
    var R = J.ultimoResultado(); if (!R) return;
    var it = R.it, M = J.motor();
    nivel(c);
    esf($('.pl-res-esf', c), it, 150, q, { orbitas: 3, v4: true });
    var selo = $('.pl-selo', c); selo.className = 'pl-selo' + (R.r.canonico ? '' : ' novo');
    selo.textContent = R.r.canonico ? '✦ CANÔNICO' : R.r.livre ? '✦ MONTAGEM LIVRE' : '✦ NOVA DESCOBERTA';
    $('.pl-ganho', c).textContent = '+' + R.pts.toLocaleString('pt-BR') + ' XP';
    var rn = $('.pl-res-nome', c); rn.textContent = it.nome; rn.title = it.nome;
    /* 21/12: nome longo (ex.: montagem livre "Referência → Expansão → Aplicação") diminui a fonte em vez de cortar */
    var tam = 46; rn.style.whiteSpace = ''; rn.style.fontSize = 'calc(var(--p) * 46)';
    while (tam > 22 && rn.scrollWidth > rn.clientWidth + 1) { tam -= 2; rn.style.fontSize = 'calc(var(--p) * ' + tam + ')'; }
    if (rn.scrollWidth > rn.clientWidth + 1) rn.style.whiteSpace = 'normal';     // muito longo: quebra em duas linhas
    $('.pl-linha1 .sb', c).innerHTML = window.Simbolos.svg(it.nivel);
    $('.pl-linha1 .n', c).textContent = String(it.nivel).padStart(2, '0');
    $('.pl-linha1 .t b', c).textContent = M.nomeNivel(it.nivel);
    $('.pl-cx-n', c).textContent = J.pulsos(it);
    $('.pl-desc', c).textContent = it.desc || ('Resultado da integração de ' + R.its.map(function (x) { return x.nome; }).join(', ') + '.');
    var sinal = R.acao === 'fundir' ? '+' : '›', cs = c.querySelectorAll('.pl-comps');
    cs[0].innerHTML = compsHTML(R.its, q, 38, sinal);
    cs[1].innerHTML = R.its.map(function (x, i) { return (i ? '<span class="op">' + sinal + '</span>' : '') + '<div class="comp">' + E.html(x, 32 * px(q), { leve: true }) + '<b>' + esc(x.nome) + '</b></div>'; }).join('') +
      '<span class="op">→</span><div class="comp">' + E.html(it, 42 * px(q), { leve: true }) + '<b>' + esc(it.nome) + '</b><small>' + esc(M.nomeNivel(it.nivel)) + '</small></div>';
  };

  /* ---------- bancada (tutorial) ---------- */
  /* 30/11 22:59 (doug: "era para ter seguido o desenho da página preto e branco"): o desenho das duas esferas fica
     EXATAMENTE como na imagem (nada de pulso nem aro por cima, que clareavam a preta). Por cima, só o movimento da
     abertura: a malha de luz girando dentro de cada esfera (fraca, só luz) e luzes com rastro andando nas órbitas
     que JÁ estão desenhadas na imagem (medidas nela: 1 unidade = raio da caixa = 181 px da imagem). */
  /* 01/12 (doug, galeria item 9: "faltou a animação/movimento nos itens em volta e das esferas"): as pérolas brancas e as
     bolinhas pretas saíram da imagem (ferramentas/gerar_placas.py) e andam nas órbitas desenhadas, passando por trás;
     as duas esferas respiram devagar (o próprio desenho delas cresce e volta, sem mudar nada do desenho).
     1 unidade = raio da caixa = 181 px da imagem. */
  var PER_B = [255, 244, 226], PER_P = [52, 36, 92];
  function orbBP(cor, luz) {
    function o(a, b, ang, fase, dur, sent, r, extra) { var x = { a: a, b: b, ang: ang, fase: fase, dur: dur, sentido: sent, r: r, cor: cor, lum: 1, arcos: [] }; for (var k in extra) x[k] = extra[k]; return x; }
    return [o(1.55, 0.40, -6, 200, 26, 1, 0.13, { v3: cor === PER_B ? 1 : 0 }), o(1.55, 0.40, -6, 20, 26, 1, 0.11, { v3: cor === PER_B ? 1 : 0 }),
            o(1.45, 0.52, -32, 120, 33, -1, 0.12, { v3: cor === PER_B ? 1 : 0 }), o(1.45, 0.52, -32, 300, 33, -1, 0.10, { v3: cor === PER_B ? 1 : 0 }),
            o(1.02, 0.96, 0, 60, 30, 1, 0.026, { luz: 1, rastro: 10, cor: luz })];
  }
  var ORB_BP = { 'BRC-00': orbBP(PER_B, [255, 226, 170]), 'PRT-00': orbBP(PER_P, [190, 150, 255]) };
  ORB_BP['PRT-00'].forEach(function (o, k) { if (!o.luz) o.ang = -o.ang + 4; });
  /* 07/12 (doug, galeria item 9: "2 esferas pretas na parte da preta, perdidas ali, nada a ver; pode retirar"): as bolinhas
     pretas que andavam em volta da esfera preta saem; fica só a luzinha que corre na órbita (a imagem já tem os pontinhos) */
  ORB_BP['PRT-00'] = ORB_BP['PRT-00'].filter(function (o) { return o.luz; });
  ATU.desbloqueio = function (q, c) {
    var src = ($('.placa', q) || {}).src || '';
    c.querySelectorAll('.pl-bp-respira').forEach(function (b) { var u = 'url("' + src + '")'; if (b.style.backgroundImage !== u) b.style.backgroundImage = u; });
    c.querySelectorAll('.pl-anim-esf').forEach(function (a) {
      if (a.firstChild) return;
      esf(a, J.motor().itemAtomo(a.dataset.id), +a.dataset.r, q, { v4: true, semCorpo: true, soLuz: true, semSimbolo: true, semPulso: true, orbitasMedidas: ORB_BP[a.dataset.id] });
    });
  };
  /* BANCADA 16:9 (30/11): uma cena só (ferramentas/gerar_placas.py), sem a cópia borrada atrás.
     Por cima: as 3 primárias com a esfera animada da página de abertura, os nomes reais nos rótulos de vidro da imagem
     e a fila de vidro desenhada pelo jogo (a imagem 4:3 tinha a fila embaixo; ela não cabe na tela 16:9). */
  var BANC = [['VRM-00', 736, 312, [978, 268, 1153, 359], '#ff2e6e'], ['AZL-00', 524, 629, [166, 555, 323, 638], '#2f8cff'], ['AML-00', 952, 629, [1161, 652, 1381, 740], '#ffc21f']];
  MONTA.bancada = function (q, c) {
    var M = J.motor();
    BANC.forEach(function (p) {
      var it = M.itemAtomo(p[0]), r = 132 / 0.83;
      var a = el(c, 'div', 'pl-prim-v4', [p[1] - r, p[2] - r, p[1] + r, p[2] + r]); a.dataset.id = p[0]; a.dataset.r = r;
      var et = el(c, 'div', 'pl-prim-rot', p[3], '<small>Primária</small><b>' + esc(it.nome) + '</b><small class="nc">' + esc((it.nucleo || '').split('/')[0].trim()) + '</small>');
      et.style.setProperty('--c', p[4]);
      hot(c, 'Colocar ' + it.nome + ' na fila', [p[1] - 130, p[2] - 130, p[1] + 130, p[2] + 130], function () { J.porNaFila(p[0]); }, 'redondo');
    });
    el(c, 'div', 'pl-secs', [0, 0, 1672, 790]);
    var ic = hot(c, 'Como jogar', [515, 55, 565, 105], function () { J.mostrar('como'); }, 'ico-hot'); ic.textContent = '?';
    ic = hot(c, 'Configurações', [575, 55, 625, 105], function () { J.mostrar('config'); }, 'ico-hot'); ic.textContent = '⚙';
    // 21/12 (doug): da bancada não havia como voltar ao início nem abrir o Modo Queda
    ic = hot(c, 'Início', [635, 55, 685, 105], function () { J.mostrar('inicio'); }, 'ico-hot'); ic.textContent = '⌂';
    pilulaQueda(c, [697, 55, 905, 105]);
    var fila = el(c, 'div', 'pl-fila-vidro', [40, 790, 1632, 922]);
    fila.innerHTML = '<span class="tit">∞ Fila de combinação</span>';
    // 21/12 (doug): a fila NÃO tem limite — os espaços rolam para o lado e sempre sobra um "+" no fim
    var rolo = el(c, 'div', 'pl-fila-rolo pl-fila-rolo-vidro', [70, 822, 1236, 914]); rolo.dataset.min = 7; rolo.dataset.cls = 'pl-slot pl-slot-vidro';
    var f = hot(c, 'Fundir', [1250, 830, 1600, 905], function () { clicar('#bt-fundir-b'); }, 'pl-acao pl-fundir pl-fundir-vidro');
    f.innerHTML = '<span>⚛ Fundir ›</span>';
    el(c, 'div', 'pl-salvo', [1250, 924, 1632, 941], '☁ Descobertas são salvas automaticamente');
  };
  ATU.bancada = function (q, c) {
    c.querySelectorAll('.pl-prim-v4').forEach(function (a) {
      if (a.firstChild) return;
      esf(a, J.motor().itemAtomo(a.dataset.id), +a.dataset.r, q, { v4: true, orbitas: 2, rotulo: a.dataset.id.slice(0, 3) });
    });
    filaSlots(q, c, 30);
    var secs = $('.pl-secs', c); secs.innerHTML = '';
    J.lista().forEach(function (it) {
      if (['VRM-00', 'AZL-00', 'AML-00'].indexOf(it.id) >= 0) return;
      var a = (J.motor().angulo(it) - 90) * Math.PI / 180, b = document.createElement('button');
      b.className = 'hot redondo pl-sec'; b.title = it.nome; b.setAttribute('aria-label', 'Colocar ' + it.nome + ' na fila');
      var cx = 738 + Math.cos(a) * 430, cy = 470 + Math.sin(a) * 330;
      b.style.cssText = em(cx - 30, cy - 30, cx + 30, cy + 30);
      b.innerHTML = E.html(it, 28 * px(q), { v4: true, parada: true, orbitas: 0, semPulso: true });
      b.addEventListener('click', function () { J.porNaFila(it.id); });
      secs.appendChild(b);
    });
    var bt = $('.pl-fundir', c); bt.classList.toggle('off', !J.motor().podeFundir(J.itensFila()));
  };
  function filaSlots(q, c, raio) {   // 21/12: fila sem limite — refaz os espaços só quando a fila muda
    var f = J.estado().fila, rolo = $('.pl-fila-rolo', c); if (!rolo) return;
    var chave = f.join(',') + '|' + px(q); if (rolo._chave === chave) return;
    var cresceu = f.length > (rolo._n || 0); rolo._chave = chave; rolo._n = f.length;
    var n = Math.max(+rolo.dataset.min || 5, f.length + 1); rolo.innerHTML = '';
    for (var i = 0; i < n; i++) (function (k) {
      var id = f[k], it = id && J.item(id), s = document.createElement('button');
      s.type = 'button'; s.className = 'hot ' + rolo.dataset.cls + (it ? ' cheio' : '');
      s.setAttribute('aria-label', it ? 'Tirar ' + it.nome + ' da fila (posição ' + (k + 1) + ')' : 'Espaço ' + (k + 1) + ' da fila');
      s.title = it ? (k + 1) + ' · ' + it.nome : 'Toque numa esfera para colocar aqui';
      if (it) s.innerHTML = E.html(it, raio * px(q), { leve: true }) + '<span class="pl-slot-n">' + (k + 1) + '</span>';
      s.addEventListener('click', function (e) { e.stopPropagation(); if (J.estado().fila[k]) J.tirarDaFila(k); });
      rolo.appendChild(s);
    })(i);
    var tot = rolo.parentNode && rolo.parentNode.querySelector('.pl-fila-vidro .tit');
    if (tot) tot.textContent = '∞ Fila de combinação' + (f.length ? ' · ' + f.length + (f.length === 1 ? ' item' : ' itens') : '');
    if (cresceu) rolo.scrollLeft = rolo.scrollWidth;      // o item novo aparece
  }

  /* ---------- tabuleiro ---------- */
  MONTA.tabuleiro = function (q, c) {
    hot(c, 'Catálogo', [18, 18, 262, 78], function () { J.mostrar('catalogo'); });
    [['Início', '⌂', function () { J.mostrar('inicio'); }], ['Dica', '💡', function () { clicar('#bt-dica'); }], ['Como jogar', '?', function () { J.mostrar('como'); }], ['Configurações', '⚙', function () { J.mostrar('config'); }], ['Histórico', '🕘', function () { J.mostrar('historico'); }]].forEach(function (b, i) {
      var h = hot(c, b[0], [278 + i * 54, 24, 326 + i * 54, 72], b[2], 'ico-hot'); h.textContent = b[1];
    });
    pilulaQueda(c, [24, 486, 262, 540]);   // 21/12 (doug): o "⬇" sem nome ninguém achava
    el(c, 'div', 'pl-nivel', [1082, 24, 1216, 68]);
    el(c, 'div', 'pl-trilho', [1226, 37, 1498, 53], '<i></i>');
    el(c, 'div', 'pl-xp', [1504, 28, 1648, 62]);
    hot(c, 'Aproximar', [578, 4, 620, 46], function () { J.tab() && J.tab().zoom(1.3); }, 'redondo');
    hot(c, 'Afastar', [578, 722, 620, 764], function () { J.tab() && J.tab().zoom(1 / 1.3); }, 'redondo');
    hot(c, 'Girar para a esquerda', [154, 344, 204, 416], function () { J.tab() && J.tab().girar(-0.35); });
    hot(c, 'Girar para a direita', [994, 344, 1044, 416], function () { J.tab() && J.tab().girar(0.35); });
    hot(c, 'Aproximar', [202, 598, 238, 634], function () { J.tab() && J.tab().zoom(1.3); });
    hot(c, 'Afastar', [202, 639, 238, 675], function () { J.tab() && J.tab().zoom(1 / 1.3); });
    hot(c, 'Centralizar', [193, 690, 243, 740], function () { J.tab() && J.tab().centralizar(); }, 'redondo');
    el(c, 'div', 'pl-det-esf', [1112, 160, 1236, 272]);
    el(c, 'div', 'pl-det-nome', [1266, 172, 1644, 262], '<b></b><small></small>');
    el(c, 'b', 'pl-v', [1430, 280, 1634, 312]).dataset.k = 'pulso';
    el(c, 'b', 'pl-v', [1300, 324, 1634, 358]).dataset.k = 'cor';
    el(c, 'b', 'pl-v', [1430, 369, 1634, 403]).dataset.k = 'num';
    el(c, 'div', 'pl-t', [1188, 448, 1640, 496]).dataset.k = 'comp';
    el(c, 'div', 'pl-pilulas', [1446, 518, 1640, 556]);
    el(c, 'div', 'pl-t', [1188, 612, 1640, 690]).dataset.k = 'desc';
    var a = el(c, 'div', 'pl-det-acoes', [1110, 698, 1640, 734]);
    a.innerHTML = '<button type="button">＋ Pôr na fila</button><button type="button">Ver no catálogo</button>';
    a.children[0].addEventListener('click', function () { var s = J.selTab(); if (s) J.porNaFila(s); });
    a.children[1].addEventListener('click', function () { clicar('#det-cat'); });
    var rolo = el(c, 'div', 'pl-fila-rolo', [424, 800, 942, 892]); rolo.dataset.min = 5; rolo.dataset.cls = 'pl-slot';   // 21/12: fila sem limite (rola)
    hot(c, 'Fundir', [988, 800, 1297, 890], function () { clicar('#bt-fundir'); }, 'pl-acao pl-fundir');
    hot(c, 'Evoluir', [1322, 800, 1636, 890], function () { clicar('#bt-evoluir'); }, 'pl-acao pl-evoluir');
    el(c, 'div', 'pl-dica', [282, 80, 900, 130]).hidden = true;
  };
  ATU.tabuleiro = function (q, c) {
    var m1 = mover(document.getElementById('tab-canvas'), c, [247, 32, 951, 736], 'pl-canvas');
    var m2 = mover(document.getElementById('tab-mini'), c, [36, 606, 180, 748], 'pl-mini');
    if ((m1 || m2 || q._medido !== q._s) && J.tab()) { q._medido = q._s; var T = J.tab(); setTimeout(function () { T.redimensionar(); T.centralizar(); }, 30); }
    nivel(c);
    var it = J.item(J.selTab()), M = J.motor();
    if (it) {
      esf($('.pl-det-esf', c), it, 50, q, { v4: true, orbitas: 2 });
      $('.pl-det-nome b', c).textContent = it.nome;
      $('.pl-det-nome small', c).textContent = M.codNivel(it.nivel) + ' · ' + M.nomeNivel(it.nivel) + (it.tipo === 'novo' ? (String(it.id).indexOf('LIVRE-') === 0 ? ' · MONTAGEM LIVRE' : ' · NOVA DESCOBERTA') : ' · ' + it.id);
      var v = c.querySelectorAll('.pl-v');
      v[0].textContent = String(it.pulso).replace('.', ',') + ' Hz';
      v[1].textContent = M.vetorTexto(it.vetor);
      v[2].textContent = it.numero.length > 12 ? it.numero.slice(0, 4) + '…×10^' + (it.numero.length - 1) : Number(it.numero).toLocaleString('pt-BR');
      v[2].title = it.numero;
      var t = c.querySelectorAll('.pl-t');
      t[0].textContent = J.composicao(it);
      t[1].textContent = it.desc || it.nucleo || '—';
      $('.pl-pilulas', c).innerHTML = (it.comps && it.comps.length ? it.comps.slice(0, 4) : ['base']).map(function (cid) {
        var x = cid === 'base' ? null : (J.item(cid) || (M.atomos[cid] ? M.itemAtomo(cid) : null));
        return '<span title="' + esc(x ? x.nome : 'cor-base') + '">' + esc(x ? (x.numero.length > 6 ? x.numero.slice(0, 5) + '…' : x.numero) : 'base') + '</span>';
      }).join('');
    }
    filaSlots(q, c, 30);
    var its = J.itensFila();
    $('.pl-fundir', c).classList.toggle('off', !M.podeFundir(its));
    $('.pl-evoluir', c).classList.toggle('off', !(J.estado().desbloqueado && M.podeEvoluir(its)));
    var df = document.getElementById('dica-flut'), pd = $('.pl-dica', c);
    pd.hidden = df.hidden; pd.textContent = df.textContent;
  };

  /* ---------- catálogo ---------- */
  MONTA.catalogo = function (q, c) {
    var v = hot(c, 'Voltar', [1196, 36, 1250, 90], function () { clicar('#t-catalogo [data-voltar]'); }, 'ico-hot'); v.textContent = '←';
    el(c, 'div', 'pl-comb', [1300, 845, 1612, 900], '<b>Combinar Nós</b><small>Mínimo de 2 nós na fila</small>');
    hot(c, 'Adicionar à fila', [948, 840, 1214, 904], function () { clicar('#bt-cat-add'); });
    hot(c, 'Combinar Nós', [1265, 840, 1622, 904], function () { clicar('#bt-cat-combinar'); }, 'pl-acao pl-combinar');
  };
  ATU.catalogo = function (q, c) {
    mover(document.getElementById('cat-busca'), c, [112, 128, 1088, 166], 'pl-busca');
    mover(document.getElementById('cat-filtros'), c, [44, 188, 1114, 238], 'pl-filtros');
    mover(document.getElementById('cat-grade'), c, [44, 246, 1116, 816], 'pl-grade');
    mover(document.getElementById('cat-det'), c, [1146, 180, 1638, 804], 'pl-det');
    mover(document.getElementById('fila-cat'), c, [410, 826, 910, 916], 'pl-fila');
    $('.pl-combinar', c).classList.toggle('off', J.filaCat().length < 2 || (!J.estado().desbloqueado && new Set(J.filaCat()).size < 2));
  };

  /* ---------- configurações ---------- */
  MONTA.config = function (q, c) {
    el(c, 'div', 'pl-seg', [108, 318, 488, 382]).dataset.cfg = 'tema';
    el(c, 'div', 'pl-seg', [108, 520, 810, 586]).dataset.cfg = 'anim';
    [['volSons', [1186, 300, 1408, 326]], ['volMusica', [1186, 365, 1408, 391]], ['texto', [1164, 522, 1446, 550]]].forEach(function (s) {
      var r = el(c, 'input', 'pl-range', s[1]); r.type = 'range'; r.dataset.cfg = s[0];
      var o = document.querySelector('#t-config input[data-cfg=' + s[0] + ']'); r.min = o.min; r.max = o.max; r.step = o.step || 1;
      r.addEventListener('input', function () { o.value = r.value; o.dispatchEvent(new Event('input')); });
    });
    el(c, 'b', 'pl-pc', [1414, 300, 1490, 326]).dataset.pc = 'volSons';
    el(c, 'b', 'pl-pc', [1414, 365, 1490, 391]).dataset.pc = 'volMusica';
    el(c, 'b', 'pl-pc', [1450, 522, 1500, 550]).dataset.pc = 'texto';
    [['sons', [1502, 294, 1570, 330]], ['musica', [1502, 359, 1570, 395]], ['suaves', [1502, 577, 1570, 613]]].forEach(function (t) {
      var h = hot(c, t[0], t[1], function () { clicar('#t-config [data-tg=' + t[0] + ']'); }, 'pl-tg'); h.dataset.tg = t[0];
    });
    var d = el(c, 'div', 'pl-dados', [1132, 722, 1570, 764]);
    d.innerHTML = '<button type="button">Exportar descobertas</button><button type="button">Importar</button>';
    d.children[0].addEventListener('click', function () { clicar('#bt-exportar'); });
    d.children[1].addEventListener('click', function () { clicar('#bt-importar'); });
    hot(c, 'Abrir Catálogo', [1378, 775, 1567, 815], function () { J.mostrar('catalogo'); });
    hot(c, 'Voltar', [515, 845, 738, 900], function () { clicar('#t-config [data-voltar]'); });
    hot(c, 'Aplicar Configurações', [762, 845, 1156, 900], function () { clicar('#bt-aplicar'); });
    var mais = hot(c, 'Mais opções', [1180, 850, 1400, 896], function () { var m = $('.pl-mais', c); m.hidden = !m.hidden; }, 'pl-mais-bt');
    mais.textContent = '⋯ Mais opções';
    var m = el(c, 'div', 'pl-mais', [1040, 470, 1650, 840]); m.hidden = true;
    m.innerHTML = '<h4>Mais opções</h4><div class="lin"><span>Modo leve (celular ou PC fraco)</span><div class="pl-seg" data-cfg="leve"></div></div>' +
      '<div class="lin"><span>A ordem da fila escolhe entre cores de receita igual (67 cores do catálogo têm a mesma receita de outra)</span><div class="pl-seg" data-cfg="ordemCopias"></div></div><div class="lin"><span>Aprendizado das dicas (só do jogo, não vai para o cérebro)</span><button type="button" data-c="#bt-exp-ap">Exportar</button></div>' +
      '<div class="lin"><span>Recomeçar do zero neste aparelho</span><button type="button" class="perigo" data-c="#bt-zerar">Recomeçar</button></div>' +
      '<div class="lin"><small id="pl-leve-info"></small></div><button type="button" class="fechar" aria-label="Fechar">×</button>';
    m.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { clicar(b.dataset.c); }); });
    m.querySelector('.fechar').addEventListener('click', function () { m.hidden = true; });
  };
  /* 01/12 (doug, galeria item 15: "desenhos como a lua do botão devem ser corrigidos, mesmo estilo exato, para todos os
     botões, e faltou efeitos mais bonitos"): os botões levam os mesmos ícones da imagem (lua, sol, brilhos de 4 pontas) */
  var EST4 = function (x, y, r) { return 'M' + x + ' ' + (y - r) + ' C' + (x + r * .18) + ' ' + (y - r * .18) + ' ' + (x + r * .18) + ' ' + (y - r * .18) + ' ' + (x + r) + ' ' + y +
    ' C' + (x + r * .18) + ' ' + (y + r * .18) + ' ' + (x + r * .18) + ' ' + (y + r * .18) + ' ' + x + ' ' + (y + r) + ' C' + (x - r * .18) + ' ' + (y + r * .18) + ' ' + (x - r * .18) + ' ' + (y + r * .18) + ' ' + (x - r) + ' ' + y +
    ' C' + (x - r * .18) + ' ' + (y - r * .18) + ' ' + (x - r * .18) + ' ' + (y - r * .18) + ' ' + x + ' ' + (y - r) + 'Z'; };
  var ICO_CFG = {
    'tema:escuro': '<svg class="ico" viewBox="0 0 32 32"><path d="M20 4a12 12 0 1 0 8 20A10 10 0 0 1 20 4z" fill="currentColor"/></svg>',
    'tema:claro': '<svg class="ico" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="16" cy="16" r="6"/><path d="M16 2v4M16 26v4M2 16h4M26 16h4M6 6l3 3M23 23l3 3M26 6l-3 3M9 23l-3 3"/></svg>',
    'anim:suave': '<svg class="ico" viewBox="0 0 32 32"><path d="' + EST4(16, 16, 13) + '" fill="currentColor"/></svg>',
    'anim:normal': '<svg class="ico" viewBox="0 0 32 32"><path d="' + EST4(16, 16, 14) + '" fill="currentColor"/></svg>',
    'anim:intensa': '<svg class="ico" viewBox="0 0 32 32"><path d="' + EST4(12, 18, 11) + '" fill="currentColor"/><path d="' + EST4(25, 8, 6) + '" fill="currentColor"/><path d="' + EST4(26, 24, 4) + '" fill="currentColor"/></svg>'
  };
  ATU.config = function (q, c) {
    var cf = J.estado().config;
    c.querySelectorAll('.pl-seg').forEach(function (s) {
      var k = s.dataset.cfg, orig = document.querySelectorAll('#t-config .seg[data-cfg=' + k + '] button');
      if (!s.children.length) Array.prototype.forEach.call(orig, function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.dataset.v = o.dataset.v;
        b.innerHTML = (ICO_CFG[k + ':' + o.dataset.v] || '') + '<span>' + esc(o.textContent.replace(/^[^A-Za-zÀ-ú]+/, '').trim()) + '</span>';
        b.addEventListener('click', function () { o.click(); }); s.appendChild(b);
      });
      Array.prototype.forEach.call(s.children, function (b) { b.classList.toggle('ativo', b.dataset.v === String(cf[k])); });
    });
    c.querySelectorAll('.pl-range').forEach(function (r) { r.value = cf[r.dataset.cfg]; });
    c.querySelectorAll('.pl-pc').forEach(function (p) { p.textContent = cf[p.dataset.pc] + '%'; });
    c.querySelectorAll('.pl-tg').forEach(function (t) { t.classList.toggle('on', !!cf[t.dataset.tg]); t.setAttribute('role', 'switch'); t.setAttribute('aria-checked', String(!!cf[t.dataset.tg])); });
    var li = document.getElementById('leve-info'), pi = $('#pl-leve-info', c); if (li && pi) pi.textContent = li.textContent;
  };

  /* ---------- início no tema claro: a imagem da página 1 com a paleta clara ---------- */
  MONTA.inicio = function (q, c) {
    hot(c, 'Iniciar Jornada', [246, 674, 628, 752], function () { clicar('#bt-iniciar'); });
    hot(c, 'Como Jogar', [655, 674, 1016, 752], function () { J.mostrar('como'); });
    hot(c, 'Explorar Catálogo', [1043, 674, 1426, 752], function () { J.mostrar('catalogo'); });
    var g = hot(c, 'Configurações', [1590, 24, 1648, 82], function () { J.mostrar('config'); }, 'ico-hot'); g.textContent = '⚙';
  };

  /* ---------- início: a página do doug ----------
     21/12/2026 (doug: "travada feia na página inicial"): a página do CIS (telas/inicio/index.html, 1,27 MB, 131 animações
     CSS, 13 canvas/WebGL, 170 filtros) era aberta num iframe — e redesenhada inteira a cada volta ao início, até no modo
     parado do celular. Agora a tela inicial é a MESMA página pré-renderizada: um vídeo em loop gravado dela
     (telas/inicio/inicio_loop.mp4) ou, sem animação / tema claro, a imagem dela (quadro_*.webp), num palco 16:9 com os
     três botões por cima nas mesmas posições. A página original continua na pasta (fonte para regravar:
     ferramentas/gravar_inicio.py). */
  var BOT_INICIO = [['Iniciar Jornada', 246, 674, 628, 752, function () { clicar('#bt-iniciar'); }],
    ['Como Jogar', 655, 674, 1016, 752, function () { J.mostrar('como'); }],
    ['Explorar Catálogo', 1043, 674, 1426, 752, function () { J.mostrar('catalogo'); }]];   // coordenadas da arte 1672×941
  function inicio() {
    var f = $('.pl-inicio'), claro = J.estado().config.tema === 'claro';
    var semAnim = !!J.estado().config.suaves || J.estado().config.anim === 'suave' && J.leve() || document.body.classList.contains('anim-nenhuma');
    if (!f) {
      f = document.createElement('div'); f.className = 'pl-inicio'; f.setAttribute('role', 'region'); f.setAttribute('aria-label', 'NERAEL · tela inicial');
      f.innerHTML = '<div class="pl-inicio-palco"><img class="pl-inicio-img" alt="" decoding="async"><video class="pl-inicio-vid" muted loop playsinline preload="auto" aria-hidden="true"></video></div>';
      var palco = f.firstChild;
      BOT_INICIO.forEach(function (b) {
        var h = document.createElement('button'); h.type = 'button'; h.className = 'pl-inicio-bt'; h.setAttribute('aria-label', b[0]); h.title = b[0];
        h.style.cssText = 'left:' + (b[1] / 16.72) + '%;top:' + (b[2] / 9.41) + '%;width:' + ((b[3] - b[1]) / 16.72) + '%;height:' + ((b[4] - b[2]) / 9.41) + '%';
        h.addEventListener('click', function () { window.Sons && Sons.destravar(); b[5](); });
        palco.appendChild(h);
      });
      document.body.appendChild(f);
      var g = document.createElement('button'); g.className = 'hot ico-hot pl-inicio-cfg'; g.type = 'button'; g.textContent = '⚙'; g.setAttribute('aria-label', 'Configurações');
      g.addEventListener('click', function () { J.mostrar('config'); }); document.body.appendChild(g);
      // 08/12 (doug 02/12): Modo Queda = modo de jogo próprio, com botão na tela inicial (não fica dentro do catálogo)
      var mq = document.createElement('button'); mq.className = 'pl-inicio-queda'; mq.type = 'button'; mq.setAttribute('aria-label', 'Modo Queda');
      mq.innerHTML = '<span class="ic" aria-hidden="true">⬇</span><span>Modo Queda</span><span class="seta" aria-hidden="true">→</span>';
      mq.addEventListener('click', function () { window.Sons && Sons.destravar(); J.mostrar('queda'); }); document.body.appendChild(mq);
    }
    var img = $('.pl-inicio-img', f), vid = $('.pl-inicio-vid', f);
    var quadro = 'telas/inicio/quadro_' + (claro ? 'claro' : 'escuro') + '.webp';
    if (img.getAttribute('src') !== quadro) img.setAttribute('src', quadro);
    var comVideo = !claro && !semAnim;
    if (comVideo && !vid.getAttribute('src')) { vid.setAttribute('poster', quadro); vid.setAttribute('src', 'telas/inicio/inicio_loop.mp4'); }
    f.classList.toggle('com-video', comVideo);
    if (comVideo) {
      var pr = vid.play();
      /* WebView do Android pode exigir um toque antes de tocar vídeo: a imagem (idêntica) fica até lá e o vídeo começa no 1º toque */
      if (pr && pr.catch) pr.catch(function () { document.addEventListener('pointerdown', function () { if (J.tela() === 'inicio') vid.play().catch(function () {}); }, { once: true }); });
    } else if (!vid.paused) vid.pause();
  }
  function pausarInicio() { var v = document.querySelector('.pl-inicio-vid'); if (v && !v.paused) v.pause(); }
  window.addEventListener('message', function (e) {
    if (!e.data || !e.data.esferas || !ativo) return;
    window.Sons && Sons.destravar();
    if (e.data.esferas === 'iniciar') clicar('#bt-iniciar');
    if (e.data.esferas === 'catalogo') J.mostrar('catalogo');
    if (e.data.esferas === 'como') J.mostrar('como');
  });

  function telaCheia() {
    var d = document.documentElement;
    try { if (document.fullscreenElement) { var x = document.exitFullscreen && document.exitFullscreen(); if (x && x.catch) x.catch(function () {}); return; } } catch (e) { return; }
    try { var p = (d.requestFullscreen || d.webkitRequestFullscreen || function () {}).call(d); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }

  /* ======================= ciclo ======================= */
  function aplicar() {
    var tela = J.tela();
    ativo = true;
    document.body.classList.toggle('placas', ativo);
    ['como', 'desbloqueio', 'resultado', 'bancada', 'tabuleiro', 'catalogo', 'config', 'inicio'].forEach(function (n) {
      var sec = document.getElementById('t-' + n); if (!sec) return;
      sec.classList.toggle('com-placa', n === 'inicio' ? true : usaPlaca(n));
    });
    devolverTudo();
    if (tela) mostrar(tela);
  }
  function mostrar(nome) {
    if (!J) return;
    if (nome === 'inicio') { inicio(); return; }
    pausarInicio();      // 21/12: vídeo da tela inicial não roda escondido   // 01/12: claro também é a página do doug, com o céu claro
    if (!usaPlaca(nome)) { devolverTudo(); return; }
    var q = quadro(nome), c = $('.camada', q);
    if (!montadas[nome]) { montadas[nome] = true; MONTA[nome] && MONTA[nome](q, c); }
    if (ATU[nome]) ATU[nome](q, c);
  }
  function atualizar() { var t = J && J.tela(); if (t && usaPlaca(t)) mostrar(t); }
  function escala() {
    Object.keys(PL).forEach(function (n) { var q = document.querySelector('#t-' + n + ' .quadro'); if (q) medir(q, PL[n]); });
    atualizar();
  }

  window.Placas = {
    iniciar: function (api) { J = api; aplicar(); },
    aplicar: function () { if (J) aplicar(); },
    mostrar: mostrar, atualizar: atualizar, escala: escala,
    /* a tela inicial (página do doug, ~1,2 MB) já carrega enquanto a esfera do carregamento gira */
    preparar: function () {
      if (!J) return Promise.resolve();
      inicio();
      var im = document.querySelector('.pl-inicio-img');      // 21/12: espera só a imagem do início (antes: a página de 1,27 MB)
      return new Promise(function (ok) { if (im.complete && im.naturalWidth) return ok(); var t = setTimeout(ok, 6000); im.addEventListener('load', function () { clearTimeout(t); ok(); }, { once: true }); im.addEventListener('error', function () { clearTimeout(t); ok(); }, { once: true }); });
    },
    ativo: function () { return ativo; }
  };
})();
