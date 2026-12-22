/* Aprendizado de máquina do jogo (local, no aparelho).
 *
 * IMPORTANTE: este aprendizado é só do jogo. Ele NÃO vai para o cérebro do Nerael, nem agora nem depois
 * (decisão do doug, 16/11/2026 13:02). O formato lembra o do Nerael (nós, ligações com peso, usos, sucessos,
 * falhas, energia e episódios com nota), mas funciona como um aprendizado de máquina comum: um modelo de
 * recompensa por par de itens, atualizado a cada jogada.
 *
 * O que ele aprende: quais pares de itens a pessoa já juntou, quais deram descoberta (recompensa alta) e quais
 * só repetiram (recompensa baixa). A DICA escolhe o par ainda não tentado com maior valor esperado
 * (energia aprendida dos dois itens + um pouco de exploração aleatória, como um "bandido de vários braços").
 * Fica guardado no localStorage do aparelho; dá para exportar em JSON nas Configurações.
 */
(function (raiz) {
  'use strict';
  var CHAVE = 'nerael_esferas_aprendizado_v1', MAX_EP = 1500;
  var g = { modelo: 'recompensa_por_par_v1', vaiParaOCerebro: false, nos: {}, arestas: {}, variaveis: {}, episodios: [] };

  function agora() { return new Date().toISOString(); }
  function carregar() {
    try {
      var s = raiz.localStorage && localStorage.getItem(CHAVE);
      if (!s) return;
      var o = JSON.parse(s);
      if (!o || typeof o !== 'object' || typeof o.nos !== 'object' || typeof o.arestas !== 'object') return;
      g.nos = limpo(o.nos); g.arestas = limpo(o.arestas); g.variaveis = limpo(o.variaveis || {});
      g.episodios = Array.isArray(o.episodios) ? o.episodios.slice(-MAX_EP) : [];
    } catch (e) { /* sem armazenamento: aprende só nesta sessão */ }
  }
  function limpo(o) {           // sem __proto__/constructor vindos de arquivo mexido
    var r = Object.create(null);
    if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') r[k] = o[k]; });
    return r;
  }
  g.nos = Object.create(null); g.arestas = Object.create(null); g.variaveis = Object.create(null);
  var salvarT = null;
  function salvar() {
    if (salvarT) return;
    salvarT = setTimeout(function () {
      salvarT = null;
      try { localStorage.setItem(CHAVE, JSON.stringify(g)); } catch (e) { /* cheio: segue em memória */ }
    }, 400);
  }
  if (raiz.addEventListener) raiz.addEventListener('pagehide', function () { if (salvarT) { clearTimeout(salvarT); salvarT = null; try { localStorage.setItem(CHAVE, JSON.stringify(g)); } catch (e) {} } });

  function no(it) {
    var n = g.nos[it.id];
    if (!n) n = g.nos[it.id] = { id: it.id, texto: String(it.nome || it.id).slice(0, 200), nivel: it.nivel, usos: 0, energia: 0 };
    n.usos++;
    if (typeof it.hex === 'string' && /^#[0-9a-f]{6}$/i.test(it.hex)) n.corDica = it.hex;
    return n;
  }
  function par(a, b) {
    var k = a < b ? a + '|' + b : b + '|' + a, e = g.arestas[k];
    if (!e) e = g.arestas[k] = { de: a < b ? a : b, para: a < b ? b : a, peso: 1, usos: 0, sucessos: 0, falhas: 0, energia: 0, ultimo_uso: null };
    return e;
  }

  /* uma jogada: itens da fila, resultado (ou nada), recompensa 0..1 */
  function episodio(acao, entrada, resultado, nota, texto) {
    nota = Math.max(0, Math.min(1, +nota || 0));
    var ns = entrada.map(no);
    for (var i = 0; i < entrada.length; i++) for (var j = i + 1; j < entrada.length; j++) {
      var e = par(entrada[i].id, entrada[j].id);
      e.usos++; e.ultimo_uso = agora();
      if (nota > 0.5) { e.sucessos++; e.peso = Math.min(10, e.peso + 0.2 * nota); e.energia = Math.round((e.energia + nota) * 100) / 100; }
      else { e.falhas++; e.peso = Math.max(0.05, e.peso - 0.1 * (0.5 - nota)); }
    }
    ns.forEach(function (n) { n.energia = Math.round((n.energia * 0.9 + nota) * 1000) / 1000; });   // média móvel da recompensa
    var ep = { quando: agora(), acao: acao, entrada: entrada.map(function (x) { return x.id; }), saida: resultado ? resultado.id : null, nota: nota, obs: texto || '' };
    g.episodios.push(ep); if (g.episodios.length > MAX_EP) g.episodios.shift();
    salvar();
    return ep;
  }
  function tentou(a, b) { var k = a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id; return !!g.arestas[k]; }

  /* DICA: par ainda não tentado com maior valor esperado */
  function dica(itens) {
    if (!itens || itens.length < 2) return null;
    var melhor = null, mv = -1, lim = Math.min(itens.length, 80);
    for (var i = 0; i < lim; i++) for (var j = i + 1; j < lim; j++) {
      var a = itens[i], b = itens[j];
      if (tentou(a, b)) continue;
      var ea = (g.nos[a.id] || { energia: 0.5 }).energia, eb = (g.nos[b.id] || { energia: 0.5 }).energia;
      var v = ea + eb + Math.random() * 0.6 + (a.nivel === b.nivel ? 0.2 : 0);
      if (v > mv) { mv = v; melhor = [a, b]; }
    }
    var d = g.variaveis.dicas || (g.variaveis.dicas = { valor: 0 });
    d.valor++; salvar();
    return melhor;
  }

  var dicasRecentes = [], MAX_PROVAS_DICA = 12;
  function canalCor(it) {
    var h = it.hex || it.corDica;
    if (typeof h !== 'string' || !/^#[0-9a-f]{6}$/i.test(h)) return -1;
    var x = [1,3,5].map(function(i) { return parseInt(h.slice(i,i+2),16); });
    if (Math.max.apply(null,x)-Math.min.apply(null,x)<24) return 3;
    return x.indexOf(Math.max.apply(null,x));
  }
  function grupo(a,b,acao) {
    var x=canalCor(a), y=canalCor(b);
    return acao + ':' + (a.nivel===b.nivel?'igual':'misto') + ':' +
      (x<0||y<0?'sem_cor':x===y?'mesma_cor':x===3||y===3?'neutro':'cores_distintas');
  }
  function memoriaGrupos() {
    var m=Object.create(null);
    // Somente episódios de pares; nenhuma ação/resultado futuro participa do ranking.
    g.episodios.slice(-500).forEach(function(e) {
      if (!e||!Array.isArray(e.entrada)||e.entrada.length!==2||!['fundir','evoluir'].includes(e.acao)) return;
      var a=g.nos[e.entrada[0]], b=g.nos[e.entrada[1]];
      if (!a||!b||!Number.isFinite(e.nota)) return;
      var k=grupo(a,b,e.acao), v=m[k]||(m[k]={n:0,s:0});
      v.n++; if (e.nota>=.95&&e.saida) v.s++;
    });
    return m;
  }
  function dicasR06(itens,opt) {
    opt=opt||{};
    if (typeof opt.validar!=='function'||!Array.isArray(itens)||itens.length<2) return {par:null,motivo:'sem_entrada',provas:0};
    var fonte=limpo({}), amostra=[];
    itens.forEach(function(it) {
      if(it&&typeof it.id==='string'&&!fonte[it.id]&&Number.isInteger(it.nivel)&&it.nivel>=1&&it.nivel<30) {
        fonte[it.id]=true; amostra.push(it);
      }
    });
    // Limite de trabalho. Rotaciona com novos atos sem expor estado ou persistir dicas.
    var inicio=amostra.length>80 && amostra.length ? g.episodios.length%amostra.length : 0;
    amostra=amostra.slice(inicio).concat(amostra.slice(0,inicio)).slice(0,80);
    var m=memoriaGrupos(), possiveis=[], total=0, aprendidos=0;
    var rng=typeof opt.rng==='function'?opt.rng:Math.random;
    for(var i=0;i<amostra.length;i++) for(var j=i+1;j<amostra.length;j++) {
      var a=amostra[i], b=amostra[j];
      var acao=a.nivel===1&&b.nivel===1?'fundir':'evoluir';
      if ((acao==='evoluir'&&!opt.podeEvoluir)||tentou(a,b)) continue;
      var id=a.id<b.id?a.id+'|'+b.id:b.id+'|'+a.id;
      if (dicasRecentes.indexOf(id)>=0) continue;
      var k=grupo(a,b,acao), exp=m[k]||{n:0,s:0};
      var ea=(g.nos[a.id]||{energia:.5}).energia, eb=(g.nos[b.id]||{energia:.5}).energia;
      ea=Number.isFinite(ea)?ea:.5;eb=Number.isFinite(eb)?eb:.5;
      var energia=ea+eb+(a.nivel===b.nivel ? .2 : 0)+rng()*.6;
      var media=(exp.s+2)/(exp.n+4);
      var v=opt.politica==='energia'||exp.n<6?energia:energia*.40+media*1.25+Math.min(.16,1/Math.sqrt(exp.n+1))+.06*rng();
      total++; if(exp.n>=6) aprendidos++;
      possiveis.push({par:[a,b],acao:acao,id:id,k:k,score:v});
    }
    possiveis.sort(function(a,b){return b.score-a.score || (a.id<b.id?-1:1);});
    var usados=0, familias=Object.create(null);
    // Preserva cobertura: até metade da cota em um único tipo se há outras famílias.
    var distr=opt.politica!=='energia'&&new Set(possiveis.map(function(c){return c.k;})).size>1;
    // Ordenação estável dos grupos preferenciais sem perder opções em inventário pequeno.
    if(distr){
      familias=Object.create(null);
      var pri=[],post=[];
      possiveis.forEach(function(x){var n=familias[x.k]||0; if(n<MAX_PROVAS_DICA/2){pri.push(x);familias[x.k]=n+1;}else post.push(x);});
      possiveis=pri.concat(post);
    }
    for(i=0;i<possiveis.length&&usados<MAX_PROVAS_DICA;i++){
      var c=possiveis[i];usados++;
      // Verificação somente no motor nativo e sem registrar simulação como jogada.
      if(opt.validar(c.par,c.acao)!==true) continue;
      if(opt.registrarDica!==false){dicasRecentes.push(c.id);if(dicasRecentes.length>8)dicasRecentes.shift();}
      return {par:c.par,acao:c.acao,grupo:c.k,provas:usados,candidatos:total,candidatosComMemoria:aprendidos};
    }
    return {par:null,motivo:total?'nenhuma_descoberta_verificada_na_cota':'sem_par_novo',provas:usados,candidatos:total,candidatosComMemoria:aprendidos};
  }

  function exportar() {
    return JSON.stringify({ modelo: g.modelo, aviso: 'Aprendizado só do jogo. Não vai para o cérebro do Nerael.', exportado: agora(), nos: g.nos, pares: g.arestas, variaveis: g.variaveis, episodios: g.episodios }, null, 1);
  }
  function resumo() { return { itens: Object.keys(g.nos).length, pares: Object.keys(g.arestas).length, jogadas: g.episodios.length }; }
  function zerar() { dicasRecentes.length=0; g.nos = Object.create(null); g.arestas = Object.create(null); g.variaveis = Object.create(null); g.episodios = []; try { localStorage.removeItem(CHAVE); } catch (e) {} }

  carregar();
  raiz.Aprendizado = { episodio: episodio, dica: dica, dicasR06: dicasR06, tentou: tentou, exportar: exportar, resumo: resumo, zerar: zerar, _g: g };
})(typeof self !== 'undefined' ? self : this);
