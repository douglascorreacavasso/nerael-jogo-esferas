/* Esfera do jogo = esfera V3 do CIS ("NERAEL — Editor de Esfera V3" do doug), portada de esfera_v3.py (html()).
 * As 5 esferas-base usam os parâmetros que o próprio CIS MEDIU nas telas do desafio:
 *   Vermelho/Azul/Amarelo = tela "Bancada de Combinação" (e20, e21, e19); Branco/Preto = tela "Desbloqueado".
 * Qualquer outra cor herda o PERFIL medido (a rampa de luz anel por anel da esfera vermelha) girado para o matiz
 * dela; cinzas herdam o perfil do Branco ou do Preto. Assim todas as esferas têm o mesmo desenho das imagens.
 * Modo leve: 1 camada (sem desfoque), para celular fraco.
 */
(function (raiz) {
  'use strict';
  var A = raiz.Algebra;
  var BASE = 222;
  var MEDIDO = {
    'VRM-00': { colorMain: '#fc4478', colorLight: '#fea0c4', colorWhite: '#feadd4', glowColor: '#f83e86', glowForca: 0.82, borderWidth: 11.95, borderOpacity: 0.99, whiteInnerGlow: 7.4, whiteOuterGlow: 73.0, whiteInnerBlur: 1.7, whiteOuterBlur: 4, innerColorStrength: 60, outerColorStrength: 140, innerColorBlur: 7.4, outerColorBlur: 9.7, mainGlow: 154.1, highlightOpacity: 0.52, highlightBlur: 3.8, whiteFrontSpread: 4.4, whiteBackSpread: 10.8, colorInnerBand: 30, colorInnerBandBlur: 5.2, efeito: 0.25, raioBorda: 0.83,
      bodyStops: [[3.6, '#b80329'], [10.7, '#d20630'], [17.9, '#c40829'], [25.0, '#ae0222'], [32.1, '#82011e'], [39.3, '#62011a'], [46.4, '#54011b'], [53.6, '#75011f'], [60.7, '#5e011f'], [67.9, '#870229'], [75.0, '#990434'], [82.1, '#a9073c'], [89.3, '#c61049'], [96.4, '#f22867']] },
    'AZL-00': { colorMain: '#3baafd', colorLight: '#7acdfe', colorWhite: '#36a8fe', glowColor: '#52befd', glowForca: 1.0, borderWidth: 11.95, borderOpacity: 0.99, whiteInnerGlow: 7.4, whiteOuterGlow: 80.0, whiteInnerBlur: 1.7, whiteOuterBlur: 4, innerColorStrength: 60, outerColorStrength: 140, innerColorBlur: 7.4, outerColorBlur: 9.7, mainGlow: 160, highlightOpacity: 0.33, highlightBlur: 3.8, whiteFrontSpread: 4.4, whiteBackSpread: 10.8, colorInnerBand: 30, colorInnerBandBlur: 5.2, efeito: 0.25, raioBorda: 0.76,
      bodyStops: [[3.6, '#003389'], [10.7, '#00358e'], [17.9, '#013c9c'], [25.0, '#033c9e'], [32.1, '#003289'], [39.3, '#002f85'], [46.4, '#00256e'], [53.6, '#001e5f'], [60.7, '#01246d'], [67.9, '#013085'], [75.0, '#013493'], [82.1, '#033fb3'], [89.3, '#0b56e2'], [96.4, '#1a72fb']] },
    'AML-00': { colorMain: '#fdd851', colorLight: '#fef288', colorWhite: '#fee854', glowColor: '#fdf06c', glowForca: 1.0, borderWidth: 11.95, borderOpacity: 0.99, whiteInnerGlow: 7.4, whiteOuterGlow: 80.0, whiteInnerBlur: 1.7, whiteOuterBlur: 4, innerColorStrength: 60, outerColorStrength: 140, innerColorBlur: 7.4, outerColorBlur: 9.7, mainGlow: 160, highlightOpacity: 0.71, highlightBlur: 3.8, whiteFrontSpread: 4.4, whiteBackSpread: 10.8, colorInnerBand: 30, colorInnerBandBlur: 5.2, efeito: 0.25, raioBorda: 0.81,
      bodyStops: [[3.6, '#fdfba1'], [10.7, '#d4801f'], [17.9, '#934d01'], [25.0, '#6d3b01'], [32.1, '#4d2901'], [39.3, '#492701'], [46.4, '#492702'], [53.6, '#542f07'], [60.7, '#663a0f'], [67.9, '#824e15'], [75.0, '#93581a'], [82.1, '#a76623'], [89.3, '#c07a2f'], [96.4, '#e5973b']] },
    'BRC-00': { colorMain: '#99b3f8', colorLight: '#cdd6fd', colorWhite: '#fcfdfd', glowColor: '#dcc8df', glowForca: 0.55, borderWidth: 11.89, borderOpacity: 0.99, whiteInnerGlow: 7.3, whiteOuterGlow: 51.2, whiteInnerBlur: 1.7, whiteOuterBlur: 4, innerColorStrength: 60, outerColorStrength: 135.6, innerColorBlur: 7.4, outerColorBlur: 9.7, mainGlow: 106.8, highlightOpacity: 0.1, highlightBlur: 3.8, whiteFrontSpread: 4.4, whiteBackSpread: 10.7, colorInnerBand: 30, colorInnerBandBlur: 5.2, efeito: 0.25, raioBorda: 0.97,
      bodyStops: [[3.6, '#fdfdfc'], [10.7, '#fcfaf7'], [17.9, '#fbebd2'], [25.0, '#f0d2b9'], [32.1, '#d3b8b5'], [39.3, '#c7afb6'], [46.4, '#c0abba'], [53.6, '#d0b8c6'], [60.7, '#cbb8cd'], [67.9, '#cabedd'], [75.0, '#cdc5ea'], [82.1, '#dad5f6'], [89.3, '#e8e5fa'], [96.4, '#f3f5fa']] },
    'PRT-00': { colorMain: '#5034e0', colorLight: '#b898fe', colorWhite: '#f5d5fe', glowColor: '#9f69fb', glowForca: 0.36, borderWidth: 11.95, borderOpacity: 0.99, whiteInnerGlow: 7.4, whiteOuterGlow: 36.2, whiteInnerBlur: 1.7, whiteOuterBlur: 4, innerColorStrength: 60, outerColorStrength: 98.4, innerColorBlur: 7.4, outerColorBlur: 9.7, mainGlow: 72.7, highlightOpacity: 0.22, highlightBlur: 3.8, whiteFrontSpread: 4.4, whiteBackSpread: 10.8, colorInnerBand: 30, colorInnerBandBlur: 5.2, efeito: 0.25, raioBorda: 1.03,
      bodyStops: [[3.6, '#9424f9'], [10.7, '#3207a6'], [17.9, '#210581'], [25.0, '#100254'], [32.1, '#040139'], [39.3, '#070141'], [46.4, '#020121'], [53.6, '#010014'], [60.7, '#01000c'], [67.9, '#030222'], [75.0, '#03022e'], [82.1, '#08024d'], [89.3, '#200989'], [96.4, '#6935ef']] }
  };

  function rgba(hx, a) {
    var c = A.hexRgb(hx);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (+Math.max(0, Math.min(1, a))).toFixed(3) + ')';
  }
  function clarear(hx, t) { var c = A.hexRgb(hx); return A.rgbHex([c[0] + (255 - c[0]) * t, c[1] + (255 - c[1]) * t, c[2] + (255 - c[2]) * t]); }
  function girar(hx, hue, satMin) {      // mesmo brilho do perfil medido, matiz do item
    var x = A.hsl(A.hexRgb(hx));
    return A.rgbHex(A.deHsl(hue, Math.max(satMin, x[1]), x[2]));
  }

  var _cache = {};
  function params(item) {
    var id = item.id;
    if (MEDIDO[id]) return MEDIDO[id];
    var tela = item.tela || A.corTela(item.hex);
    if (_cache[tela]) return _cache[tela];
    var x = A.hsl(A.hexRgb(tela)), p;
    if (x[1] < 0.12) {                       // cinza: perfil do branco ou do preto
      var src = x[2] > 0.45 ? MEDIDO['BRC-00'] : MEDIDO['PRT-00'];
      p = JSON.parse(JSON.stringify(src));
      var k = x[2] > 0.45 ? (1 - x[2]) * 0.8 : 0;
      p.bodyStops = p.bodyStops.map(function (s) {
        var c = A.hexRgb(s[1]), g = (c[0] + c[1] + c[2]) / 3;
        return [s[0], A.rgbHex([g * (1 - k) + c[0] * 0.15, g * (1 - k) + c[1] * 0.15, g * (1 - k) + c[2] * 0.15].map(function (v) { return v / 1.15; }))];
      });
    } else {
      var ref = MEDIDO['VRM-00'];
      p = JSON.parse(JSON.stringify(ref));
      var h = x[0];
      p.colorMain = girar(ref.colorMain, h, 0.8);
      p.colorLight = girar(ref.colorLight, h, 0.8);
      p.colorWhite = girar(ref.colorWhite, h, 0.8);
      p.glowColor = girar(ref.glowColor, h, 0.8);
      p.bodyStops = ref.bodyStops.map(function (s) { return [s[0], girar(s[1], h, 0.85)]; });
    }
    return (_cache[tela] = p);
  }

  /* rede de linhas e nós dentro da esfera (as esferas das imagens têm essa malha de constelação) */
  function malha(seed, cor) {
    var r = A.fnv(String(seed)), pts = [], i, j, s = '';
    function rnd() { r = Math.imul(r ^ (r >>> 15), 0x2c1b3c6d) >>> 0; r ^= r + Math.imul(r ^ (r >>> 7), 0x297a2d39); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }
    for (i = 0; i < 18; i++) {
      var a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 44;
      pts.push([50 + Math.cos(a) * d, 50 + Math.sin(a) * d]);
    }
    for (i = 0; i < pts.length; i++) for (j = i + 1; j < pts.length; j++) {
      var dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1];
      if (dx * dx + dy * dy < 560) s += 'M' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1) + 'L' + pts[j][0].toFixed(1) + ' ' + pts[j][1].toFixed(1);
    }
    var nos = pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="1.3"/>'; }).join('');
    return '<svg class="e-malha" viewBox="0 0 100 100"><path d="' + s + '" stroke="' + cor + '" stroke-width=".55" fill="none" opacity=".75"/><g fill="#fff" opacity=".9">' + nos + '</g>' +
      '<ellipse cx="50" cy="50" rx="46" ry="16" stroke="' + cor + '" stroke-width=".5" fill="none" opacity=".55"/><ellipse cx="50" cy="50" rx="16" ry="46" stroke="' + cor + '" stroke-width=".5" fill="none" opacity=".45"/></svg>';
  }

  /* html(item, raioPx, op): op.leve, op.orbitas, op.simbolo(true), op.rotulo (texto pequeno embaixo do símbolo) */
  function html(item, raio, op) {
    op = op || {};
    var p = params(item), rb = Math.max(0.5, Math.min(1.2, p.raioBorda || 1));
    var size = 2 * raio * rb, u = size / BASE;
    function px(v) { return (v * u).toFixed(2) + 'px'; }
    var stops = p.bodyStops.map(function (s) { return s[1] + ' ' + s[0] + '%'; }).join(',');
    var fundo = 'radial-gradient(circle closest-side at 50% 50%,' + stops + ',' + p.bodyStops[p.bodyStops.length - 1][1] + ' 100%)';
    var cm = p.colorMain, cl = p.colorLight, cw = p.colorWhite, cg = p.glowColor || cm, ef = p.efeito, mg = p.mainGlow;
    function Af(a) { return a * ef; }
    var simb = op.simbolo === false ? '' : '<span class="e-simb" style="color:#fff;filter:drop-shadow(0 0 ' + px(6) + ' ' + cl + ') drop-shadow(0 0 ' + px(14) + ' ' + cm + ')">' +
      /* 07/12 (doug): traço 2 a 3 vezes mais fino; a linha na COR da esfera com um fio branco no meio (cor + branco juntos) */
      raiz.Simbolos.svg(item.nivel || 1, 'e4-cor') + raiz.Simbolos.svg(item.nivel || 1, 'e4-fio') + (op.rotulo ? '<b class="e-rot" style="font-size:' + px(30) + '">' + esc(op.rotulo) + '</b>' : '') + '</span>';
    /* 30/11 (doug: "o mesmo efeito e design para TODAS as esferas"): fora do modo leve, toda esfera do jogo é a V4 da abertura;
       as pequenas (fila, composição, cartões: pedidas como "leve") ficam paradas, com o mesmo desenho medido */
    if (!op.v4 && !op.medio && !op.semV4 && raiz.Esfera3D && raiz.MODELO_E4 && typeof document !== 'undefined' && document.body && !document.body.classList.contains('leve')) {
      op.v4 = true;
      if (op.leve) { op.leve = false; op.parada = true; op.semPulso = true; op.orbitas = 0; }
    }
    if (op.v4) { if (op.leve) { op.parada = true; op.semPulso = true; } return v4(item, raio, op, p); }   // no modo leve a esfera V4 fica parada (um quadro só), mas com o mesmo desenho
    if (op.medio && !op.leve) {      // grade do catálogo: mesmo desenho, sem camadas com desfoque (rápido com dezenas na tela)
      var Hm = 2 * raio * 1.5, gfm = p.glowForca == null ? 0.5 : p.glowForca;
      var halom = '<div class="v3-halo" style="width:' + Hm.toFixed(1) + 'px;height:' + Hm.toFixed(1) + 'px;background:radial-gradient(circle closest-side,' + rgba(cg, 0) + ' 0 ' + (rb / 1.5 * 88).toFixed(0) + '%,' +
        rgba(cg, Math.min(.8, .25 + gfm * .7)) + ' ' + ((rb + .04) / 1.5 * 100).toFixed(0) + '%,' + rgba(cg, Math.min(.3, .05 + gfm * .3)) + ' ' + ((rb + .2) / 1.5 * 100).toFixed(0) + '%,' + rgba(cg, 0) + ' 100%)"></div>';
      var simbm = op.simbolo === false ? '' : '<span class="e-simb" style="color:#fff">' + raiz.Simbolos.svg(item.nivel || 1) + '</span>';
      return '<div class="esf esf-medio" style="width:' + (2 * raio).toFixed(1) + 'px;height:' + (2 * raio).toFixed(1) + 'px">' + halom +
        '<div class="v3-esfera" style="width:' + px(BASE) + ';height:' + px(BASE) + ';border:' + px(p.borderWidth) + ' solid ' + rgba(cw, p.borderOpacity) + ';background:' + fundo +
        ';box-shadow:0 0 ' + px(14) + ' ' + rgba(cw, .7) + ',0 0 ' + px(Math.max(30, mg * .5)) + ' ' + rgba(cg, .55) + ',inset 0 0 ' + px(26) + ' ' + rgba(cl, .35) + '">' +
        '<span class="v3l v3-detalhe" style="inset:0;z-index:6">' + malha(item.id, clarear(cl, .3)) + '</span>' +
        '<span class="v3l" style="top:7%;left:14%;width:70%;height:27%;background:radial-gradient(ellipse at 50% 30%,' + rgba('#ffffff', p.highlightOpacity * .8) + ',transparent 70%);z-index:7"></span>' + simbm + '</div></div>';
    }
    if (op.leve) {
      return '<div class="esf esf-leve" style="width:' + (2 * raio).toFixed(1) + 'px;height:' + (2 * raio).toFixed(1) + 'px">' +
        '<div class="v3-esfera" style="width:' + px(BASE) + ';height:' + px(BASE) + ';border:' + px(p.borderWidth * 0.8) + ' solid ' + rgba(cw, 0.95) +
        ';background:' + fundo + ';box-shadow:0 0 ' + px(Math.max(20, mg * 0.4)) + ' ' + rgba(cg, 0.7) + '">' + simb + '</div></div>';
    }
    var sombra = '0 0 ' + px(12) + ' ' + rgba(cw, Af(.96)) + ',0 0 ' + px(28) + ' ' + rgba(cw, Af(.28)) + ',0 0 ' + px(Math.max(18, mg * .36)) + ' ' + rgba(cg, .52) +
      ',0 0 ' + px(Math.max(28, mg * .72)) + ' ' + rgba(cg, .62) + ',0 0 ' + px(Math.max(44, mg * 1.08)) + ' ' + rgba(cg, .36) + ',inset 0 0 ' + px(18) + ' ' + rgba(cw, Af(.08)) + ',inset 0 0 ' + px(38) + ' ' + rgba(cg, Af(.24));
    var ocs = p.outerColorStrength, ics = p.innerColorStrength, cib = p.colorInnerBand, bw = p.borderWidth, bo = p.borderOpacity;
    var wfs = p.whiteFrontSpread, wbs = p.whiteBackSpread, wog = p.whiteOuterGlow, ho = p.highlightOpacity;
    var c = '';
    c += '<span class="v3l" style="inset:' + px(-3) + ';filter:blur(' + px(p.outerColorBlur) + ');box-shadow:0 0 ' + px(Math.max(2, ocs * .08)) + ' ' + rgba(cl, Af(.55)) + ',0 0 ' + px(Math.max(4, ocs * .18)) + ' ' + rgba(cg, Af(.78)) + ',0 0 ' + px(Math.max(8, ocs * .32)) + ' ' + rgba(cg, Af(.34)) + ';z-index:1"></span>';
    c += '<span class="v3l" style="inset:' + px(8) + ';filter:blur(' + px(p.colorInnerBandBlur) + ');background:radial-gradient(circle at 50% 54%,transparent 0 56%,' + rgba(cm, Af(cib / 380)) + ' 67%,' + rgba(cm, Af(cib / 220)) + ' 76%,' + rgba(cl, Af(cib / 250)) + ' 84%,transparent 96%);z-index:2"></span>';
    c += '<span class="v3l" style="inset:' + px(11) + ';filter:blur(' + px(p.innerColorBlur) + ');box-shadow:inset 0 0 ' + px(Math.max(1, ics * .18)) + ' ' + rgba(cm, Af(.28)) + ',inset 0 0 ' + px(Math.max(2, ics * .42)) + ' ' + rgba(cm, Af(.22)) + ',inset 0 0 ' + px(Math.max(4, ics * .65)) + ' ' + rgba(cl, Af(.12)) + ';z-index:3"></span>';
    c += '<span class="v3l" style="inset:' + px(1) + ';filter:blur(' + px(p.whiteInnerBlur) + ');box-shadow:inset 0 0 0 ' + px(Math.max(.5, bw * .75)) + ' ' + rgba(cw, Math.min(1, bo)) + ',inset 0 0 ' + px(p.whiteInnerGlow) + ' ' + rgba(cw, Af(.72)) + ',inset 0 0 ' + px(wfs) + ' ' + rgba(cw, Af(.45)) + ',inset 0 0 ' + px(wfs * 2.2) + ' ' + rgba(cw, Af(.18)) + ';z-index:4"></span>';
    c += '<span class="v3l" style="inset:' + px(-2) + ';filter:blur(' + px(p.whiteOuterBlur) + ');box-shadow:0 0 ' + px(wog * .2) + ' ' + rgba(cw, Af(.96)) + ',0 0 ' + px(wog * .42) + ' ' + rgba(cw, Af(.58)) + ',0 0 ' + px(wbs) + ' ' + rgba(cw, Af(.34)) + ',0 0 ' + px(wbs * 2.4) + ' ' + rgba(cw, Af(.14)) + ';z-index:5"></span>';
    c += '<span class="v3l v3-detalhe" style="inset:0;z-index:6">' + malha(item.id, clarear(cl, .3)) + '</span>';
    c += '<span class="v3l" style="top:7%;left:14%;width:70%;height:27%;background:linear-gradient(180deg,' + rgba('#ffffff', ho) + ' 0%,' + rgba('#ffffff', ho * .42) + ' 38%,transparent 100%);filter:blur(' + px(p.highlightBlur) + ');z-index:7"></span>';
    var gf = p.glowForca == null ? 0.5 : p.glowForca, H = 2 * raio * 1.5;
    var halo = '<div class="v3-halo" style="width:' + H.toFixed(1) + 'px;height:' + H.toFixed(1) + 'px;background:radial-gradient(circle closest-side,' + rgba(cg, 0) + ' 0 ' + (rb / 1.5 * 90).toFixed(0) + '%,' +
      rgba(cg, Math.min(.75, .2 + gf * .7)) + ' ' + ((rb + .05) / 1.5 * 100).toFixed(0) + '%,' + rgba(cg, Math.min(.35, .05 + gf * .4)) + ' ' + ((rb + .16) / 1.5 * 100).toFixed(0) + '%,' + rgba(cg, 0) + ' 100%)"></div>';
    var orb = '';
    if (op.orbitas) {
      var n = op.orbitas === true ? 3 : op.orbitas;
      for (var i = 0; i < n; i++) {
        var ow = 2 * raio * (1.55 + i * 0.22), oh = ow * (0.32 + 0.1 * i), sz = Math.max(5, raio * (0.16 - i * 0.03));
        orb += '<div class="v3-orbita" style="width:' + ow.toFixed(1) + 'px;height:' + oh.toFixed(1) + 'px;--rot:' + (-18 + i * 26) + 'deg;animation-duration:' + (9 + i * 3.5) + 's;' + (i % 2 ? 'animation-direction:reverse;' : '') + '">' +
          '<i class="v3-sat" style="width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;background:radial-gradient(circle at 32% 28%,#fff 0 8%,' + cl + ' 30%,' + cm + ' 60%,' + rgba(cm, .6) + ' 100%);box-shadow:0 0 ' + (sz * .8).toFixed(1) + 'px ' + cm + '"></i></div>';
      }
    }
    return '<div class="esf" style="width:' + (2 * raio).toFixed(1) + 'px;height:' + (2 * raio).toFixed(1) + 'px">' + halo + orb +
      '<div class="v3-esfera" style="width:' + px(BASE) + ';height:' + px(BASE) + ';border:' + px(bw) + ' solid ' + rgba(cw, bo) + ';background:' + fundo + ';box-shadow:' + sombra + '">' + c + simb + '</div></div>';
  }

  /* ESFERA V4 = a MESMA esfera da página de abertura que o doug fez no CIS (motor js/esfera3d.js + js/modelo_esferas.js).
     30/11 (doug: "aplicar o mesmo efeito e design para todas as esferas, foi aplicado só um efeito simples"):
     cada esfera do jogo usa o MODELO MEDIDO de uma das 3 esferas grandes da abertura (vermelha, azul ou amarela: a de matiz
     mais perto), com tudo o que o CIS mediu na imagem (mapa de cores neon, névoa de luz, luz da borda setor × anel, aro
     setor a setor, poeira, fios, rampa do corpo) e só a COR trocada (matiz girado, saturação e luz na proporção da cor do item).
     Branco = modelo amarelo quase sem cor e mais claro (a branca da tela Branco e Preto é branca dourada);
     Preto = modelo azul girado para o violeta com o corpo escuro (a preta da tela tem miolo escuro e aro violeta).
     op.parada = um quadro só (grades); op.semCorpo + op.soLuz = só a luz da malha por cima de um desenho (tela Branco e Preto);
     op.semSimbolo = sem o símbolo da faixa; op.orbitasMedidas = órbitas tiradas da imagem; op.girar = balanço 3D da abertura. */
  function rgb(hx) { return A.hexRgb(hx); }
  function hueDe(c) { return A.hsl(c)[0]; }
  function difH(a, b) { return ((a - b) % 360 + 540) % 360 - 180; }
  /* troca de cor de uma cor do modelo: rc = {dh, ks, kl, sMax} (o motor usa a mesma conta nos pixels das imagens) */
  function recor(c, rc) {
    if (!rc) return c;
    var x = A.hsl(c), l = x[2], kl = rc.kl || 1;
    var l2 = kl <= 1 ? l * kl : 1 - (1 - l) / kl;
    var o = A.deHsl(x[0] + (rc.dh || 0), Math.min(rc.sMax == null ? 1 : rc.sMax, x[1] * (rc.ks == null ? 1 : rc.ks)), Math.max(0, Math.min(1, l2)));
    return [Math.round(o[0]), Math.round(o[1]), Math.round(o[2])];
  }
  var _mod = {};
  function modelo(item) {
    var M = raiz.MODELO_E4; if (!M) return null;
    var tela = MEDIDO[item.id] ? MEDIDO[item.id].colorMain : (item.tela || A.corTela(item.hex));
    var chave = MEDIDO[item.id] ? item.id : tela;
    if (_mod[chave]) return _mod[chave];
    var alvo = rgb(tela), xa = A.hsl(alvo), nome, rc = null, escCorpo = 1;
    var exato = { 'VRM-00': 'vermelha', 'AZL-00': 'azul', 'AML-00': 'amarela' }[item.id];
    if (exato) nome = exato;
    else if (item.id === 'BRC-00' || (item.id !== 'PRT-00' && xa[1] < 0.12 && xa[2] >= 0.45)) { nome = 'amarela'; rc = { dh: 0, ks: 0.22, kl: 1.3 }; escCorpo = 1.25; }
    else if (item.id === 'PRT-00' || xa[1] < 0.12) { nome = 'azul'; rc = { dh: difH(262, hueDe(M.azul.cfg.cor)), ks: 0.95, kl: 0.92 }; escCorpo = 0.42; }
    else {
      var melhor = 1e9;
      ['vermelha', 'azul', 'amarela'].forEach(function (k) { var d = Math.abs(difH(xa[0], hueDe(M[k].cfg.cor))); if (d < melhor) { melhor = d; nome = k; } });
      var xm = A.hsl(M[nome].cfg.cor);
      rc = { dh: difH(xa[0], xm[0]), ks: Math.max(0.3, Math.min(1.4, xa[1] / Math.max(0.05, xm[1]))), kl: Math.max(0.6, Math.min(1.5, xa[2] / Math.max(0.05, xm[2]))) };
    }
    var m = M[nome], cfg = JSON.parse(JSON.stringify(m.cfg));
    var R2 = function (c) { return recor(c, rc); };
    if (rc) {
      cfg.cor = R2(cfg.cor); cfg.corClara = R2(cfg.corClara);
      if (cfg.borda) cfg.borda.setores = cfg.borda.setores.map(function (sv) { return sv.map(R2); });
      if (cfg.aro) cfg.aro.forEach(function (q) { q.cor = R2(q.cor); if (q.nucleo) q.nucleo = R2(q.nucleo); });
      cfg.recor = rc;                    // o motor troca a cor do mapa de cores e da névoa (imagens) do mesmo jeito
    }
    var corpo = m.corpo.map(function (st) {
      var c = rc ? R2(rgb(st[1])) : rgb(st[1]);
      if (escCorpo !== 1) { var x = A.hsl(c); c = A.deHsl(x[0], x[1], Math.min(0.97, escCorpo > 1 ? 1 - (1 - x[2]) / escCorpo : x[2] * escCorpo)); }
      return [st[0], A.rgbHex(c)];
    });
    return (_mod[chave] = { cfg: cfg, corpo: corpo, rb: cfg.raioBorda || 0.9, nome: nome });
  }
  function v4(item, raio, op, p) {
    var h = A.fnv(String(item.id || 'x')), mo = modelo(item);
    var rb = mo ? mo.rb : Math.max(0.7, Math.min(0.95, p.raioBorda || 0.83));
    var cfg = mo ? JSON.parse(JSON.stringify(mo.cfg)) : { cor: rgb(p.colorMain), corClara: rgb(p.colorLight), raioBorda: rb, semente: 3, densNos: 0.12, velocidade: 1, escalaOrbita: 9 };
    var cor = cfg.cor, corC = cfg.corClara, n = op.orbitas === false ? 0 : (op.orbitas === true || op.orbitas == null ? 3 : op.orbitas);
    var orb = [];
    if (op.orbitasMedidas) orb = op.orbitasMedidas;
    else if (n > 0) {
      /* 01/12 (doug: "o resto com animações e mesmo estilo sobre todas as esferas deste"): como na página de abertura,
         duas órbitas largas e inclinadas com várias esferinhas de vidro (aro branco, halo na cor) andando nelas e passando
         por trás, a linha da órbita fina e acesa, e uma mini esfera numa órbita mais curta */
      var nSat = n >= 3 ? 4 : n === 2 ? 3 : 2;
      [[1.48, 0.30, -8, 13, 1], [1.30, 0.38, 14, 9, -1]].slice(0, n >= 2 ? 2 : 1).forEach(function (O, j) {
        for (var k = 0; k < nSat; k++) {
          orb.push({ a: O[0], b: O[1], ang: O[2] + ((h >> (j * 4)) & 7) - 3, fase: ((h >> (j * 5)) % 360) + k * 360 / nSat, dur: O[3], sentido: O[4],
            r: k % 2 ? 0.05 : 0.065, v3: 1, arcos: k === 0 ? [[0, 360]] : [], cor: k % 3 === 2 ? corC : cor });
        }
      });
      if (n >= 3) orb.push({ a: 1.12, b: 0.42, ang: -30, fase: (h >> 7) % 360, dur: 11, sentido: 1, mini: true, r: 0.11, arcos: [], cor: cor });
    }
    cfg.orbitas = orb; cfg.semente = (cfg.semente || 3) + (h % 7);
    if (op.parada) cfg.parada = true;
    if (op.soLuz) cfg.soLuz = true;
    if (!op.semPulso) cfg.pulso = { c1: cor, c2: corC, forca: 0.5, dur: 4.2 };
    var st = mo ? mo.corpo : p.bodyStops, fundo = 'radial-gradient(circle closest-side,' + st.map(function (s) { return s[1] + ' ' + s[0] + '%'; }).join(',') + ',' + st[st.length - 1][1] + ' 100%)';
    var corpo = rb * 200 / 3;
    /* 01/12 (doug, galeria item 13: "a imagem do item é maior, o desenho interno feito de linhas da cor da esfera, grande,
       já que o jogo demonstra os desenhos que representam os itens"): o desenho do item ocupa ~82% da esfera, como o
       P/D/T da abertura e os desenhos do catálogo do desafio; traço na cor da esfera clareada, com brilho na cor e
       miolo branco aceso; o brilho pulsa devagar */
    var claro = A.hsl(cor)[2] > 0.78 || item.id === 'BRC-00';
    var traco = claro ? A.rgbHex(recor(cor, { ks: 1.2, kl: 0.62 })) : A.rgbHex([0, 1, 2].map(function (i) { return Math.round(cor[i] + (255 - cor[i]) * 0.18); }));
    var simb = op.simbolo === false || op.semSimbolo ? '' : '<span class="e4-simb" style="width:' + (corpo * 0.82).toFixed(2) + '%;height:' + (corpo * 0.82).toFixed(2) + '%;--c:' + rgba(A.rgbHex(cor), .95) + ';--t:' + traco + ';--pd:' + (3.2 + (h % 5) * 0.4).toFixed(1) + 's">' +
      /* 07/12 (doug): traço 2 a 3 vezes mais fino; a linha na COR da esfera com um fio branco no meio (cor + branco juntos) */
      raiz.Simbolos.svg(item.nivel || 1, 'e4-cor') + raiz.Simbolos.svg(item.nivel || 1, 'e4-fio') + (op.rotulo ? '<b>' + esc(op.rotulo) + '</b>' : '') + '</span>';
    /* esfera parada (cartões, fila): "todos têm animação de algo orbitando, suave e leve" — duas luzinhas numa órbita
       inclinada só com CSS (não pesa com muitas esferas na tela) */
    var orbCss = op.parada && !op.semOrbita && !op.semCorpo ? '<span class="e4-orbcss" style="--c:' + A.rgbHex(cor) + ';--cc:' + A.rgbHex(corC) + ';--od:' + (7 + (h % 5)).toFixed(0) + 's;--oa:' + (-14 + (h % 9) * 3) + 'deg"><i></i><i></i></span>' : '';
    var dados = JSON.stringify(cfg).replace(/'/g, '&#39;');
    /* movimento da abertura: a esfera inteira sobe e desce devagar (GSAP da página: yPercent −5, 1,8 a 3,2 s, ida e volta);
       com op.girar ela também balança em 3D (girar3d, 10 s), como a esfera amarela da abertura */
    var mov = op.parada || op.semCorpo ? '' : ' style="--boia:' + (1.8 + (h % 5) * 0.35).toFixed(2) + 's;--atraso:-' + ((h >> 3) % 7 * 0.2).toFixed(1) + 's"';
    return '<div class="esf esf-v4-caixa' + (op.parada ? ' parada' : '') + (op.semCorpo ? ' sobre-desenho' : '') + (op.girar ? ' girar3d' : '') + '" style="width:' + (2 * raio).toFixed(1) + 'px;height:' + (2 * raio).toFixed(1) + 'px">' +
      '<div class="esf-v4' + (op.semCorpo ? ' sem-corpo' : '') + '"' + mov + '><div class="e4" data-e4=\'' + dados + '\'>' +
      '<canvas class="e4-orbitas e4-orbitas-tras"></canvas>' +
      (op.semCorpo ? '' : '<div class="e4-corpo" style="width:' + corpo.toFixed(2) + '%;height:' + corpo.toFixed(2) + '%;background:' + fundo + '"></div>') +
      '<canvas class="e4-malha" style="clip-path:circle(' + (rb * 100 / 3 + 0.4).toFixed(2) + '% at 50% 50%)"></canvas>' + simb +
      '<canvas class="e4-orbitas"></canvas>' + orbCss + '</div></div></div>';
  }

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }

  /* sprite de bolinha para o tabuleiro (canvas): mesma paleta medida, só o essencial (rápido) */
  var _spr = {};
  function sprite(item, r, leve) {
    var p = params(item), k = (item.tela || item.hex) + '|' + Math.round(r) + '|' + (leve ? 1 : 0) + '|' + (MEDIDO[item.id] ? item.id : '');
    if (_spr[k]) return _spr[k];
    var pad = leve ? 1.25 : 2.1, S = Math.ceil(r * 2 * pad), cv = document.createElement('canvas');
    cv.width = cv.height = S;
    var g = cv.getContext('2d'), c = S / 2;
    if (!leve) {
      var gl = g.createRadialGradient(c, c, r * 0.6, c, c, r * pad);
      gl.addColorStop(0, rgba(p.glowColor || p.colorMain, 0.55)); gl.addColorStop(0.45, rgba(p.glowColor || p.colorMain, 0.18)); gl.addColorStop(1, rgba(p.glowColor || p.colorMain, 0));
      g.fillStyle = gl; g.fillRect(0, 0, S, S);
    }
    var body = g.createRadialGradient(c - r * 0.25, c - r * 0.3, r * 0.05, c, c, r);
    var st = p.bodyStops;
    body.addColorStop(0, clarear(st[0][1], .55));
    for (var i = 0; i < st.length; i += 3) body.addColorStop(Math.min(.98, st[i][0] / 100), st[i][1]);
    body.addColorStop(1, p.colorWhite);
    g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fillStyle = body; g.fill();
    g.lineWidth = Math.max(1, r * 0.12); g.strokeStyle = rgba(p.colorWhite, 0.9); g.stroke();
    g.beginPath(); g.ellipse(c - r * 0.18, c - r * 0.42, r * 0.45, r * 0.2, -0.3, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,' + (0.25 + (p.highlightOpacity || .3) * .4) + ')'; g.fill();
    _spr[k] = cv;
    /* 30/11: fora do modo leve a bolinha do tabuleiro ganha o desenho da esfera da abertura (modelo medido, mesma cor):
       corpo medido + malha, poeira, luz da borda e aro, desenhados uma vez pelo motor (js/esfera3d.js), em fila (até 3 por quadro) */
    if (!leve && raiz.Esfera3D && raiz.Esfera3D.desenharFixo && modelo(item)) filaSprite.push(function () { spriteV4(item, r, cv, pad); });
    if (filaSprite.length && !filaAtiva) { filaAtiva = true; requestAnimationFrame(rodarFila); }
    return cv;
  }
  var filaSprite = [], filaAtiva = false;
  function rodarFila() {
    for (var i = 0; i < 3 && filaSprite.length; i++) { try { filaSprite.shift()(); } catch (e) { } }
    if (filaSprite.length) requestAnimationFrame(rodarFila); else filaAtiva = false;
  }
  function spriteV4(item, r, cv, pad) {
    var mo = modelo(item), S = cv.width, c = S / 2, rb = mo.rb, lado = Math.ceil(3 * r / rb);
    var base = document.createElement('canvas'); base.width = base.height = S;
    var g = base.getContext('2d');
    var p = params(item), gl = g.createRadialGradient(c, c, r * 0.85, c, c, r * pad);
    gl.addColorStop(0, rgba(A.rgbHex(mo.cfg.cor), 0.5)); gl.addColorStop(0.4, rgba(A.rgbHex(mo.cfg.cor), 0.15)); gl.addColorStop(1, rgba(A.rgbHex(mo.cfg.cor), 0));
    g.fillStyle = gl; g.fillRect(0, 0, S, S);
    var body = g.createRadialGradient(c, c, 0, c, c, r);
    mo.corpo.forEach(function (st) { body.addColorStop(Math.min(1, st[0] / 100), st[1]); });
    g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fillStyle = body; g.fill();
    var cfg = JSON.parse(JSON.stringify(mo.cfg)); cfg.semente = (cfg.semente || 3) + (A.fnv(String(item.id)) % 7);
    if (r < 14) { delete cfg.poeira; cfg.densNos = 0.05; }       // bolinha pequena: sem poeira (vira ruído)
    raiz.Esfera3D.desenharFixo(cfg, lado, function (luz) {
      var x = cv.getContext('2d'); x.clearRect(0, 0, S, S); x.drawImage(base, 0, 0);
      x.save(); x.globalCompositeOperation = 'lighter'; x.drawImage(luz, c - luz.width / 2, c - luz.height / 2); x.restore();
    });
  }

  raiz.Esfera = { html: html, params: params, sprite: sprite, esc: esc, rgba: rgba, clarear: clarear, MEDIDO: MEDIDO, recor: recor, modelo: modelo };
})(typeof self !== 'undefined' ? self : this);
