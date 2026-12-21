/* NERAEL · Jogo das Esferas — Álgebra e geometria das cores (lógica pura, sem tela).
 *
 * Regras (mensagem do doug, 16/11/2026, e catálogo real do Nerael):
 *  - Nível 1 (N01 Núcleo Atômico) = os 1.000 átomos de cor do catálogo. O jogo começa só com as 3 primárias
 *    (Vermelho VRM-00, Azul AZL-00, Amarelo AML-00).
 *  - FILA SEM LIMITE (21/12/2026, doug): o limite não é o tamanho da fila, é o catálogo de cores e a lógica.
 *  - FUNDIR: só itens do nível 1. VALE SÓ DENTRO DO CATÁLOGO DE CORES: a fila tem que bater com a receita de um átomo
 *    (mesmos pais e a mesma proporção, tolerância TOL_RECEITA), ou ser a mesma cor por força (vetor) / geometria.
 *    Fora disso a mistura NÃO É VÁLIDA (erro com a receita mais perto como dica) — não arredonda para a cor parecida
 *    e não inventa cor nova. Cores com receita idêntica (cópias) se separam pela ORDEM da fila (regra ligada por padrão).
 *    As 3 primárias juntas de uma vez (qualquer ordem) desbloqueiam Branco e Preto (uma única vez).
 *  - Com qualquer item da faixa 2 para cima na fila, FUNDIR fica desligado e só EVOLUIR vale.
 *  - EVOLUIR: aceita itens de várias faixas; o resultado é a faixa seguinte à maior da fila (máximo N30). Monta na
 *    ORDEM EXATA: só é item do catálogo se existir receita registrada nessa ordem; senão é MONTAGEM LIVRE (nome = as
 *    palavras das peças em ordem; avisa que pode não ter lógica). Nunca sorteia um item do catálogo.
 *  - Número matemático: cada cor-base é um número primo; cada fusão é o produto dos números dos pais
 *    (fatoração única: dá para decompor de volta, como pede o contrato bidirecional da álgebra das cores).
 *  - Cor matemática: vetor (Vermelho, Amarelo, Azul) das primárias que formam o item, + branco/preto.
 *  - Geometria: no tabuleiro, cada item fica no anel da sua faixa, no ângulo do matiz (hue) da sua cor.
 * Autoria: infraestrutura do Claude (16/11/2026). Não é aprendizado do Nerael.
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.Algebra = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var PRIMARIAS = ['VRM-00', 'AZL-00', 'AML-00'];
  var BASE_NUM = { 'VRM-00': 2, 'AML-00': 3, 'AZL-00': 5, 'BRC-00': 7, 'PRT-00': 11 };
  var BASE_HZ = { 'VRM-00': 14.1, 'AML-00': 10.5, 'AZL-00': 7.83, 'BRC-00': 40.0, 'PRT-00': 2.5 };
  var PRIMOS_EXTRA = [13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
  var MAX_NIVEL = 30;
  /* 21/12/2026 (doug): a fila NÃO tem limite — "a gente está programando ali". O limite é o catálogo de cores
     (FUNDIR só vale dentro das receitas) e a lógica de desenvolvimento (EVOLUIR monta na ordem exata). */
  var MAX_FILA = Infinity;
  var TOL_RECEITA = 0.04;    // soma das diferenças de proporção aceita para dizer que a fila É aquela receita (ex.: 6:1 ≈ 85/15)
  /* da faixa 2 em diante o produto dos números cresceria sem fim (milhares de dígitos): guarda o produto
     módulo o primo de Mersenne 2^61-1 (impressão digital algébrica, sempre com no máximo 19 dígitos) */
  var MOD_N = typeof BigInt === 'function' ? BigInt('2305843009213693951') : 0;

  function fnv(txt) {           // hash FNV-1a 32 bits (determinístico, igual em todo navegador)
    var h = 0x811c9dc5;
    for (var i = 0; i < txt.length; i++) {
      h ^= txt.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  function hexRgb(h) {
    var s = String(h || '#888888').replace('#', '');
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    var n = parseInt(s.slice(0, 6), 16);
    if (!isFinite(n)) n = 0x888888;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbHex(c) {
    return '#' + c.map(function (v) {
      v = Math.max(0, Math.min(255, Math.round(v || 0)));
      return (v < 16 ? '0' : '') + v.toString(16);
    }).join('').toUpperCase();
  }
  function hsl(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2;
    if (mx !== mn) {
      var d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function deHsl(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    function f(p, q, t) {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    if (s === 0) return [l * 255, l * 255, l * 255];
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255];
  }
  function misturar(cores, pesos) {      // álgebra por força numérica: média ponderada das forças RGB
    var t = 0, s = [0, 0, 0];
    for (var i = 0; i < cores.length; i++) {
      var w = pesos ? pesos[i] : 1, c = hexRgb(cores[i]);
      s[0] += c[0] * w; s[1] += c[1] * w; s[2] += c[2] * w; t += w;
    }
    if (t <= 0) return '#888888';
    return rgbHex([s[0] / t, s[1] / t, s[2] / t]);
  }
  /* cor de tela: o catálogo guarda a cor "pura" (às vezes bem escura, ex. Azul Puro #1A5276); a esfera da
     imagem é a mesma cor acesa (luz). Mantém o matiz, sobe a saturação e a luz. Cinzas continuam cinzas. */
  function corTela(hex) {
    var c = hexRgb(hex), x = hsl(c);
    if (x[1] < 0.12) return rgbHex(deHsl(x[0], x[1], Math.max(0.18, Math.min(0.92, x[2] * 1.05))));
    return rgbHex(deHsl(x[0], Math.max(0.78, x[1]), Math.max(0.52, Math.min(0.66, x[2] + 0.18))));
  }

  function Motor(catalogo) {
    if (!(this instanceof Motor)) return new Motor(catalogo);
    var cat = catalogo || {};
    this.taxonomia = (cat.taxonomia || []).slice();
    this.atomos = {};
    this.porPais = {};
    this.niveis = {};
    var semPais = [], self = this;
    (cat.atomos || []).forEach(function (a) {
      if (!a || typeof a.id !== 'string' || Object.prototype.hasOwnProperty.call(self.atomos, a.id)) return;
      self.atomos[a.id] = a;
      if (a.pais && a.pais.length) {
        var k = Array.from(new Set(a.pais)).sort().join('+');
        (self.porPais[k] = self.porPais[k] || []).push(a);
      } else semPais.push(a.id);
    });
    var extra = 0;
    semPais.sort().forEach(function (id) {
      if (!(id in BASE_NUM)) BASE_NUM[id] = PRIMOS_EXTRA[extra++ % PRIMOS_EXTRA.length];
    });
    for (var n = 2; n <= MAX_NIVEL; n++) this.niveis[n] = ((cat.niveis || {})[String(n)] || []).slice();
    this._num = {}; this._vet = {};
  }

  Motor.prototype.nomeNivel = function (n) {
    var t = this.taxonomia[n - 1];
    return t ? t.nome : 'Nível ' + n;
  };
  Motor.prototype.codNivel = function (n) { return 'N' + (n < 10 ? '0' : '') + n; };

  /* número matemático (BigInt em texto): produto dos números dos pais; base = primo */
  Motor.prototype.numeroAtomo = function (id, pilha) {
    if (this._num[id]) return this._num[id];
    if (BASE_NUM[id]) return (this._num[id] = BigInt(BASE_NUM[id]));
    var a = this.atomos[id];
    pilha = pilha || {};
    if (!a || !a.pais || !a.pais.length || pilha[id]) return BigInt(1);
    pilha[id] = 1;
    var p = BigInt(1), self = this;
    a.pais.forEach(function (q) { p *= self.numeroAtomo(q, pilha); });
    delete pilha[id];
    return (this._num[id] = p);
  };
  /* vetor de cor: quanto de cada cor-base (VRM, AML, AZL, BRC, PRT) forma o átomo, pela proporção dos pais */
  Motor.prototype.vetorAtomo = function (id, pilha) {
    if (this._vet[id]) return this._vet[id];
    var v = { 'VRM-00': 0, 'AML-00': 0, 'AZL-00': 0, 'BRC-00': 0, 'PRT-00': 0 };
    if (id in v) { v[id] = 1; return (this._vet[id] = v); }
    var a = this.atomos[id];
    pilha = pilha || {};
    if (!a || !a.pais || !a.pais.length || pilha[id]) return (this._vet[id] = v);
    pilha[id] = 1;
    var self = this;
    a.pais.forEach(function (q, i) {
      var w = (a.prop && a.prop[i]) || 1 / a.pais.length, pv = self.vetorAtomo(q, pilha);
      for (var k in v) v[k] += w * pv[k];
    });
    delete pilha[id];
    return (this._vet[id] = v);
  };
  Motor.prototype.pulsoDeVetor = function (v) {       // média geométrica das frequências-base
    var t = 0, s = 0;
    for (var k in v) if (v[k] > 0) { t += v[k]; s += v[k] * Math.log(BASE_HZ[k]); }
    return t > 0 ? Math.round(Math.exp(s / t) * 100) / 100 : 7.83;
  };

  /* item de jogo para um átomo do catálogo */
  Motor.prototype.itemAtomo = function (id) {
    var a = this.atomos[id];
    if (!a) return null;
    var v = this.vetorAtomo(id);
    return {
      id: a.id, nivel: 1, nome: a.nome, hex: a.hex, tela: corTela(a.hex), tipo: 'canonico',
      nucleo: a.nucleo || '', desc: a.funcao || '', comps: (a.pais || []).slice(), numero: this.numeroAtomo(id).toString(),
      vetor: v, pulso: this.pulsoDeVetor(v), prim: PRIMARIAS.indexOf(id) >= 0, base: id in BASE_NUM && !(a.pais && a.pais.length)
    };
  };

  function receitaTexto(m, a) {      // "60% Azul Puro + 40% Branco Puro"
    return (a.pais || []).map(function (p, i) { return Math.round((((a.prop && a.prop[i]) || 1 / a.pais.length)) * 100) + '% ' + ((m.atomos[p] || {}).nome || p); }).join(' + ');
  }
  function contar(ids) {
    var c = {};
    ids.forEach(function (x) { c[x] = (c[x] || 0) + 1; });
    return c;
  }
  Motor.prototype.ehDesbloqueio = function (ids) {
    if (!ids || ids.length !== 3) return false;
    var c = contar(ids);
    return c['VRM-00'] === 1 && c['AZL-00'] === 1 && c['AML-00'] === 1;
  };

  /* pode fundir? (todos nível 1, pelo menos 2) */
  Motor.prototype.podeFundir = function (itens) {
    if (!Array.isArray(itens) || itens.length < 2) return false;
    for (var i = 0; i < itens.length; i++) if (!itens[i] || itens[i].nivel !== 1) return false;
    return true;
  };
  Motor.prototype.podeEvoluir = function (itens) {
    if (!Array.isArray(itens) || itens.length < 2) return false;
    var mx = 0;
    for (var i = 0; i < itens.length; i++) {
      if (!itens[i] || !(itens[i].nivel >= 1)) return false;
      mx = Math.max(mx, itens[i].nivel);
    }
    return mx < MAX_NIVEL;
  };

  /* FUNDIR (nível 1): devolve {item, canonico, assinatura} ou {erro} */
  Motor.prototype.fundir = function (itens) {
    if (!this.podeFundir(itens)) return { erro: 'Fundir só junta itens da faixa 1 (cores), pelo menos 2.' };
    var ids = itens.map(function (x) { return x.id; });
    var c = contar(ids), unicos = Object.keys(c).sort();
    var assinatura = 'F:' + unicos.map(function (k) { return k + '*' + c[k]; }).join('+');
    if (unicos.length === 1) return { erro: 'Cores iguais não formam cor nova: junte cores diferentes.', igual: true, assinatura: assinatura };
    var cands = this.porPais[unicos.join('+')] || [];
    var total = ids.length;
    if (cands.length) {
      /* 1º a proporção (a receita do catálogo); quando várias cores têm os mesmos pais e a mesma proporção
         (ex.: Ocre-Roxo Aberto, Amplo, Difuso… todas "1:1"), desempata pela GEOMETRIA DA COR: a cor do catálogo
         mais perto da mistura que a fila faz. Assim mais Branco na fila dá o grau mais claro, e todas ficam alcançáveis (25/11). */
      var mist = hexRgb(misturar(unicos.map(function (k) { return (itens.filter(function (x) { return x.id === k; })[0] || {}).hex; }), unicos.map(function (k) { return c[k]; })));
      var melhor = null, md = 1e9, perto = null, dPerto = 1e9;
      cands.forEach(function (a) {
        var d = 0;
        a.pais.forEach(function (p, i) { d += Math.abs(((a.prop && a.prop[i]) || 1 / a.pais.length) - (c[p] || 0) / total); });
        if (d < dPerto) { dPerto = d; perto = a; }
        if (d > TOL_RECEITA) return;      // 21/12: proporção fora da receita NÃO vira a cor mais parecida (era arredondamento)
        var ac = hexRgb(a.hex), dc = Math.sqrt(Math.pow(ac[0] - mist[0], 2) + Math.pow(ac[1] - mist[1], 2) + Math.pow(ac[2] - mist[2], 2)) / 442;
        var exata = d < 0.02;      // a fila bate exatamente com a proporção da receita: a cor "pura" do catálogo vence (Vermelho + Azul = Roxo Puro)
        var pref = (exata && /puro/i.test(a.nome || '') ? -0.01 : 0) + (/FORTE|CONSOLIDADO/.test(a.status || '') ? -0.0001 : 0);
        var s = Math.round(d * 50) / 50 + dc * 0.019 + pref;      // proporção em degraus de 0,02; a cor decide dentro do degrau
        if (s < md) { md = s; melhor = a; }
      });
      if (!melhor) var sugestao = perto;   // proporção fora da receita: ainda tenta a equivalência pela força (abaixo)
    }
    if (melhor) {
      /* 01/12 (opcional, desligado por padrão: decisão do doug pendente): "a ORDEM da fila escolhe entre cópias de receita".
         Cores do catálogo com os mesmos pais e a mesma proporção (67 delas) não têm como ser separadas pela mistura; com
         this.ordemCopias ligado, a fila na ordem da receita dá a de sempre, e cada outra ordem dá uma das cópias. */
      if (this.ordemCopias) {
        var degrau = function (a) { var d = 0; a.pais.forEach(function (p, i) { d += Math.abs(((a.prop && a.prop[i]) || 1 / a.pais.length) - (c[p] || 0) / total); }); return Math.round(d * 50) / 50; };
        var dm = degrau(melhor), grupo = cands.filter(function (a) { return degrau(a) === dm; }).sort(function (x, y) { return x.id < y.id ? -1 : 1; });
        if (grupo.length > 1) {
          /* ordem de referência = a ordem dos pais na receita do catálogo (Vermelho, Azul para o Roxo Puro):
             a fila nessa ordem dá a cor de sempre; as outras ordens dão as cópias */
          var refo = {}; (melhor.pais || []).forEach(function (p, i) { if (!(p in refo)) refo[p] = i; });
          var chave = function (k) { return (k in refo ? refo[k] : 99) + ':' + k; };
          var cmp = function (x, y) { return chave(x) < chave(y) ? -1 : chave(x) > chave(y) ? 1 : 0; };
          var ordem = ids.join('>'), crescente = ids.slice().sort(cmp).join('>');
          if (ordem !== crescente) {
            /* posição desta ordem entre todas as ordens possíveis da mesma fila (0 = crescente): 1ª ordem diferente → 1ª cópia,
               2ª → 2ª cópia… (determinístico; com mais bolinhas na fila, mais ordens e mais cópias alcançáveis) */
            var rank = 0, resto = ids.slice(), fat = function (n) { var f = 1; for (var q = 2; q <= n; q++) f *= q; return f; };
            var perm = function (arr) { var cc = contar(arr), t = fat(arr.length); Object.keys(cc).forEach(function (k) { t /= fat(cc[k]); }); return t; };
            for (var pi = 0; pi < ids.length; pi++) {
              var menores = Object.keys(contar(resto)).sort(cmp).filter(function (k) { return cmp(k, ids[pi]) < 0; });
              menores.forEach(function (k) { var r2 = resto.slice(); r2.splice(r2.indexOf(k), 1); rank += perm(r2); });
              resto.splice(resto.indexOf(ids[pi]), 1);
            }
            var outros = grupo.filter(function (a) { return a !== melhor; });
            melhor = outros[(rank - 1) % outros.length];
            assinatura += '|ordem:' + ordem;
          }
        }
      }
      return { item: this.itemAtomo(melhor.id), canonico: true, assinatura: assinatura };
    }
    // fora do catálogo: cor nova pela mistura ponderada das forças
    var self = this, cores = [], pesos = [], v = { 'VRM-00': 0, 'AML-00': 0, 'AZL-00': 0, 'BRC-00': 0, 'PRT-00': 0 };
    var num = BigInt(1), nucleos = [];
    unicos.forEach(function (k) {
      var it = itens.filter(function (x) { return x.id === k; })[0];
      cores.push(it.hex); pesos.push(c[k]);
      var pv = it.vetor || self.vetorAtomo(k);
      for (var q in v) v[q] += (c[k] / total) * (pv[q] || 0);
      num *= BigInt(it.numero || self.numeroAtomo(k).toString());
      if (it.nucleo) nucleos.push(String(it.nucleo).split('/')[0].trim().toLowerCase());
    });
    var hex = misturar(cores, pesos), h = fnv(assinatura).toString(16).toUpperCase();
    /* geometria das cores: átomos do catálogo que não têm pais (ex.: Cinza Puro) só se alcançam pela cor.
       Se a mistura cai a até 16 de distância RGB de um deles, é ele (canônico). */
    var mc = hexRgb(hex), perto = null, dmin = 16.0001;
    for (var sid in this.atomos) {
      var sa = this.atomos[sid];
      if ((sa.pais && sa.pais.length) || sid in c) continue;
      var sc = hexRgb(sa.hex), dd = Math.sqrt(Math.pow(sc[0] - mc[0], 2) + Math.pow(sc[1] - mc[1], 2) + Math.pow(sc[2] - mc[2], 2));
      if (dd < dmin) { dmin = dd; perto = sid; }
    }
    if (perto) return { item: this.itemAtomo(perto), canonico: true, assinatura: assinatura, porCor: true };
    var pv = this.porVetor(v, c);
    if (pv) return { item: this.itemAtomo(pv), canonico: true, assinatura: assinatura, porForca: true };
    /* 21/12 (doug): fora das receitas do catálogo de cores a mistura NÃO é válida — antes nascia uma "cor nova".
       (O bloco antigo de cor nova fica abaixo, desligado, para histórico.) */
    return { erro: 'Essa mistura (' + unicos.map(function (k) { return c[k] + '× ' + ((self.atomos[k] || {}).nome || k); }).join(' + ') +
      ') não existe no catálogo de cores do Nerael: não é válida.' + (sugestao ? ' Com essas cores, a receita mais perto é ' + (sugestao.nome || sugestao.id) +
      ' (' + receitaTexto(this, sugestao) + ').' : ''), foraDoCatalogo: true, sugestao: sugestao ? sugestao.id : null, assinatura: assinatura };
    /* álgebra por FORÇA NUMÉRICA (25/11): a fila não bate com os pais de nenhuma receita, mas a mistura das forças
       (quanto de Vermelho, Amarelo, Azul, Branco e Preto ela tem) pode ser exatamente uma cor do catálogo.
       Ex.: Vermelho Branco 2 (85/15) + Vermelho = 92,5/7,5 → Vermelho Branco 1 (95/5). Tolerância: 0,06 no total. */
    while (h.length < 8) h = '0' + h;
    return {
      canonico: false, assinatura: assinatura,
      item: {
        id: 'NOVO-N01-' + h + '-' + fnv('cor:' + assinatura).toString(16).padStart(8, '0').toUpperCase(), nivel: 1, nome: nomeCor(hex, itens) + ' · ' + hex + ' · ' + h, hex: hex, tela: corTela(hex), tipo: 'novo',
        nucleo: nucleos.slice(0, 3).join(' + ').toUpperCase(), desc: 'Cor que o catálogo ainda não tem: ' +
          unicos.map(function (k) { return (self.atomos[k] || {}).nome || k; }).join(' + ') + ', na proporção ' +
          unicos.map(function (k) { return c[k]; }).join(':') + '.',
        comps: ids.slice(), numero: num.toString(), vetor: v, pulso: this.pulsoDeVetor(v)
      }
    };
  };

  var CHAVES_V = ['VRM-00', 'AML-00', 'AZL-00', 'BRC-00', 'PRT-00'];
  Motor.prototype.porVetor = function (v, naFila) {
    if (!this._vets) {
      var self = this; this._vets = [];
      Object.keys(this.atomos).forEach(function (id) {
        var a = self.atomos[id]; if (!a.pais || !a.pais.length) return;
        var w = self.vetorAtomo(id), s = 0; CHAVES_V.forEach(function (k) { s += w[k] || 0; });
        if (s > 0.5) self._vets.push([id, CHAVES_V.map(function (k) { return (w[k] || 0) / s; })]);
      });
    }
    var s = 0, x = CHAVES_V.map(function (k) { s += v[k] || 0; return v[k] || 0; });
    if (s <= 0) return null;
    x = x.map(function (q) { return q / s; });
    var melhor = null, md = TOL_RECEITA + 0.0001;
    for (var i = 0; i < this._vets.length; i++) {
      var e = this._vets[i]; if (naFila && e[0] in naFila) continue;
      var d = 0; for (var j = 0; j < 5; j++) d += Math.abs(e[1][j] - x[j]);
      if (d < md) { md = d; melhor = e[0]; }
    }
    return melhor;
  };

  var MATIZES = [[15, 'Vermelho'], [40, 'Laranja'], [65, 'Âmbar'], [90, 'Amarelo-Lima'], [150, 'Verde'], [185, 'Turquesa'],
    [215, 'Azul-Céu'], [250, 'Azul'], [285, 'Violeta'], [320, 'Púrpura'], [345, 'Magenta'], [361, 'Vermelho']];
  function nomeCor(hex, itens) {
    var x = hsl(hexRgb(hex)), nome = 'Cinza';
    if (x[1] >= 0.12) for (var i = 0; i < MATIZES.length; i++) if (x[0] < MATIZES[i][0]) { nome = MATIZES[i][1]; break; }
    var tom = x[2] > 0.7 ? ' Claro' : x[2] < 0.25 ? ' Profundo' : x[1] < 0.35 ? ' Fosco' : ' Vivo';
    return nome + tom + ' ' + (itens.length) + 'x';
  }

  /* EVOLUIR (21/12/2026, a pedido do doug): monta na ORDEM EXATA da fila, sem sortear nem "arredondar".
     Antes: um hash da fila escolhia uma posição qualquer da lista do catálogo da faixa seguinte — o resultado não tinha
     relação com as cores nem com as peças (ex.: Azul + Branco + Roxo virava um item de "análise de imagem").
     Agora: (1) se o catálogo tem uma RECEITA registrada exatamente nessa ordem (campo "receita" do item da faixa), é ele;
     (2) senão é uma MONTAGEM LIVRE: o nome junta as palavras das peças na ordem, e a descrição avisa que o catálogo não
     reconhece a sequência (pode não ter lógica de programa). Trocar a ordem = outra montagem. Mesma fila = mesmo item. */
  Motor.prototype.receitaEvolucao = function (nivel, ids) {
    if (!this._receitasEv) {
      var mapa = {}, self = this;
      for (var n = 2; n <= MAX_NIVEL; n++) (self.niveis[n] || []).forEach(function (e) {
        if (Array.isArray(e.receita) && e.receita.length >= 2) mapa[n + ':' + e.receita.join('>')] = e;
      });
      this._receitasEv = mapa;
    }
    return this._receitasEv[nivel + ':' + ids.join('>')] || null;
  };
  function palavraDe(x) {
    if (!x) return '?';
    if (x.nivel === 1) {
      var n = String(x.nucleo || '').split(/[\/+]/)[0].trim();
      return n ? cap(n) : String(x.nome || x.id);
    }
    var nm = String(x.nome || x.id).replace(/\s*·.*$/, '').replace(/^[^:]*:\s*/, '');
    return nm.length > 34 ? nm.slice(0, 33) + '…' : nm;
  }
  Motor.prototype.evoluir = function (itens) {
    if (!this.podeEvoluir(itens)) return { erro: 'Evoluir precisa de pelo menos 2 itens e não passa da faixa 30.' };
    var mx = 0;
    itens.forEach(function (x) { mx = Math.max(mx, x.nivel); });
    var nivel = mx + 1, ids = itens.map(function (x) { return x.id; });
    var assinatura = 'E' + nivel + ':' + ids.join('>');   // a ordem muda a lógica
    var h = fnv(assinatura);
    var pesos = itens.map(function (_, i) { return Math.pow(0.8, i); });   // a 1ª peça pesa mais: a ordem muda a cor
    var hex = misturar(itens.map(function (x) { return x.hex; }), pesos);
    var v = { 'VRM-00': 0, 'AML-00': 0, 'AZL-00': 0, 'BRC-00': 0, 'PRT-00': 0 }, tp = 0, num = BigInt(1), pul = 0;
    var nucleos = [];
    itens.forEach(function (x, i) {
      tp += pesos[i];
      for (var q in v) v[q] += pesos[i] * ((x.vetor && x.vetor[q]) || 0);
      try { num = (num * (BigInt(x.numero || '1') % MOD_N)) % MOD_N; } catch (e) { num *= BigInt(1); }
      pul += pesos[i] * (x.pulso || 7.83);
      if (x.nucleo) nucleos.push(String(x.nucleo).split(/[\/+]/)[0].trim());
    });
    for (var q in v) v[q] = tp ? v[q] / tp : 0;
    var hs = (h >>> 0).toString(16).toUpperCase();
    while (hs.length < 8) hs = '0' + hs;
    var base = {
      nivel: nivel, hex: hex, tela: corTela(hex), comps: ids.slice(),
      numero: num.toString(), vetor: v, pulso: Math.round((pul / tp) * Math.pow(1.0594631, nivel - 1) * 100) / 100,
      nucleo: nucleos.slice(0, 2).join(' + ').toUpperCase()
    };
    var c = this.receitaEvolucao(nivel, ids);
    if (c) {
      base.id = c.id; base.nome = c.nome; base.tipo = 'canonico'; base.desc = c.desc || ''; base.cat = c.cat || '';
      base.copias = c.copias || 1; base.orig = c.orig || c.nome;
      return { item: base, canonico: true, assinatura: assinatura, porReceita: true };
    }
    var palavras = itens.map(palavraDe), nome = palavras.join(' → ');
    if (nome.length > 90) nome = nome.slice(0, 89) + '…';
    base.id = 'LIVRE-' + this.codNivel(nivel) + '-' + hs + '-' + fnv('livre:' + assinatura).toString(16).padStart(8, '0').toUpperCase();
    base.tipo = 'novo'; base.livre = true;
    base.nome = nome;     // a faixa (ex.: Habilidade Primária) já aparece ao lado do nome em todas as telas
    base.desc = 'Montagem livre, na ordem exata: ' + itens.map(function (x) { return String(x.nome || x.id).replace(/\s*·.*$/, ''); }).join(' → ') +
      '. O catálogo do Nerael não reconhece esta sequência, então o nome só junta as palavras das peças — pode não ter lógica de programa. Trocar a ordem gera outra montagem.';
    return { item: base, canonico: false, livre: true, assinatura: assinatura };
  };
  function cap(t) { t = String(t || '').toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); }

  /* geometria: ângulo do item no anel = matiz da cor */
  Motor.prototype.angulo = function (item) {
    var x = hsl(hexRgb(item.hex));
    if (x[1] < 0.12) return (x[2] > 0.5 ? 200 : 20) + (fnv(item.id) % 40);
    return x[0];
  };
  Motor.prototype.vetorTexto = function (v) {
    if (!v) return '(0, 0, 0)';
    var r = v['VRM-00'] || 0, a = v['AML-00'] || 0, z = v['AZL-00'] || 0, s = r + a + z;
    function f(x) { x = Math.round(x * 100) / 100; return String(x).replace('.', ','); }
    var t = s > 0 ? '(' + f(r / s) + '; ' + f(a / s) + '; ' + f(z / s) + ')' : '(0; 0; 0)';
    if ((v['BRC-00'] || 0) > 0.001) t += ' +B' + f(v['BRC-00']);
    if ((v['PRT-00'] || 0) > 0.001) t += ' +P' + f(v['PRT-00']);
    return t;
  };

  /* pontuação: descoberta vale mais quanto mais alta a faixa; repetir não dá quase nada; sequência multiplica */
  function pontos(info) {
    var n = info.nivel || 1, base;
    if (info.repetida) base = 1;
    else if (info.receitaNova && !info.itemNovo) base = 5 * n;
    else base = (info.canonico ? 20 : 35) * n;
    var mult = Math.min(2, 1 + 0.15 * Math.max(0, (info.sequencia || 0) - 1));
    var anel = info.primeiroDoNivel ? 40 * n : 0;
    return Math.round(base * mult) + anel;
  }
  function xpProximo(nv) { return Math.round(100 * Math.pow(1.25, Math.max(0, nv - 1))); }

  return {
    Motor: Motor, fnv: fnv, hexRgb: hexRgb, rgbHex: rgbHex, hsl: hsl, deHsl: deHsl, misturar: misturar, corTela: corTela,
    pontos: pontos, xpProximo: xpProximo, PRIMARIAS: PRIMARIAS, MAX_NIVEL: MAX_NIVEL, MAX_FILA: MAX_FILA
  };
});
