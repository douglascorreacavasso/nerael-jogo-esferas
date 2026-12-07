// Estresse e ataque NO NAVEGADOR (Edge headless): o jogo de verdade, pelos botões e pelas telas.
// 1) 3.000 ações aleatórias (tocar esferas, fila, fundir, evoluir, trocar de tela, tema, zoom)
// 2) save adulterado / com código malicioso (XSS, __proto__, números absurdos) → o jogo abre e nada executa
// 3) localStorage corrompido → o jogo abre do zero sem travar
// 4) quadros por segundo do tabuleiro com 1.500 bolinhas, normal × leve, PC × celular
// Uso: node testes/estresse_navegador.mjs [url]
import { abrirNavegador } from './cdp.mjs';
import { writeFileSync } from 'node:fs';

const URL0 = process.argv[2] || 'http://127.0.0.1:8770/';
const res = []; let falhas = 0;
const ok = (nome, c, extra = '') => { res.push({ nome, ok: !!c, extra }); if (!c) falhas++; console.log((c ? 'ok    ' : 'FALHOU') + ' ' + nome + (extra ? '  [' + extra + ']' : '')); };
const nav = await abrirNavegador();
const pronto = async () => { await nav.ir(URL0); await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 20000); };
try {
  await nav.tamanho(1600, 900);
  await pronto(); await nav.js('localStorage.clear(); true'); await pronto();

  // ---------- 1. 3.000 ações aleatórias ----------
  const t0 = Date.now();
  const r1 = await nav.js(`(async function(){
    var J=__jogo, n=0, telas=['inicio','como','bancada','tabuleiro','catalogo','config'], erros=[];
    window.addEventListener('error', function(e){ erros.push(String(e.message)); });
    function q(s){ var l=document.querySelectorAll(s); return l[Math.floor(Math.random()*l.length)]; }
    for (var i=0;i<3000;i++){
      try{
        var r=Math.random();
        if (r<0.08) J.mostrar(telas[Math.floor(Math.random()*telas.length)]);
        else if (r<0.45){ var L=J.lista(); J.porNaFila(L[Math.floor(Math.random()*L.length)].id); }
        else if (r<0.62){ J.combinar(Math.random()<0.5?'fundir':'evoluir'); }
        else if (r<0.7){ if (J.estado().fila.length) J.tirarDaFila(0); }
        else if (r<0.78){ var b=q('.tela.ativa button:not([data-ir]):not(#bt-zerar):not(#bt-importar):not(#bt-exportar):not(#bt-exp-ap)'); b && b.click(); }
        else if (r<0.82){ var t=J.tab(); t && t.zoom(Math.random()<.5?1.3:0.77); }
        else if (r<0.84){ document.querySelector('.seg[data-cfg=tema] [data-v='+(Math.random()<.5?'claro':'escuro')+']').click(); }
        else if (r<0.86){ document.querySelector('.seg[data-cfg=anim] [data-v='+['suave','normal','intensa'][i%3]+']').click(); }
        else { var c=q('#cat-grade .cartao'); c && c.click(); }
        n++;
        if (i%200==0) await new Promise(function(r){setTimeout(r,0)});
      } catch(e){ erros.push(e.message); }
    }
    await new Promise(function(r){setTimeout(r,500)});
    var e=J.estado();
    return { acoes:n, erros:erros.slice(0,5), nErros:erros.length, itens:J.lista().length, xp:e.xp, nivel:e.nivel, desbloqueado:e.desbloqueado, salvo:(localStorage.getItem('nerael_esferas_estado_v1')||'').length };
  })()`);
  ok('3.000 ações aleatórias sem erro de JavaScript', r1.nErros === 0 && nav.erros.length === 0, JSON.stringify(r1).slice(0, 220));
  ok('O progresso foi salvo no aparelho', r1.salvo > 100, r1.salvo + ' bytes');
  console.log('      tempo das 3.000 ações: ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');

  // reabrir: o estado volta igual
  const antes = r1.itens;
  await pronto();
  const depois = await nav.js('__jogo.lista().length');
  ok('Fechar e abrir de novo mantém as descobertas', depois === antes, antes + ' → ' + depois);

  await nav.js(`(function(){ var L=__jogo.lista(); __jogo.estado().fila=[]; __jogo.porNaFila('VRM-00'); __jogo.porNaFila('AZL-00'); __jogo.combinar('evoluir'); return true })()`);
  const n1 = await nav.js('__jogo.lista().length');
  await pronto();
  ok('Fechar a aba logo depois da jogada não perde a jogada', (await nav.js('__jogo.lista().length')) === n1, 'antes ' + n1);
  // ---------- 2. save malicioso ----------
  const mal = await nav.js(`(function(){
    window.__xss=0;
    var ruim={ desbloqueado:true, xp:'1e999', nivel:-4, xpNivel:{}, config:{tema:'<script>', texto:99999, leve:'x', sons:'sim'},
      receitas:{'__proto__':'VRM-00','a':'nao_existe'},
      descobertos:{ 'VRM-00':{id:'VRM-00',nivel:1,nome:'Vermelho',hex:'#FF0000'},
        'x1':{id:'x1',nivel:3,nome:'<img src=x onerror="window.__xss=1">',hex:'red;background:url(javascript:alert(1))',desc:'<script>window.__xss=2<\\/script>',numero:'9'.repeat(5000),pulso:'NaN',comps:['VRM-00','<b>']},
        '__proto__':{id:'__proto__',nivel:1}, 'x2':{id:'x2',nivel:999}, 'x3':{id:'x3',nivel:'2'} } };
    var e=__jogo.carregarEstado(ruim);
    localStorage.setItem('nerael_esferas_estado_v1', JSON.stringify(ruim));
    return { ids:Object.keys(e.descobertos), x1:e.descobertos.x1 && {nome:e.descobertos.x1.nome, hex:e.descobertos.x1.hex, numero:e.descobertos.x1.numero.length, comps:e.descobertos.x1.comps},
      xp:e.xp, nivel:e.nivel, tema:e.config.tema, texto:e.config.texto, poluiu: ({}).desbloqueado===true || Object.prototype.hasOwnProperty('VRM-00') };
  })()`);
  ok('Save adulterado: itens inválidos ficam de fora (nível 999, __proto__)', !mal.ids.includes('x2') && !mal.ids.includes('__proto__'), mal.ids.join(','));
  ok('Save adulterado: cor, número, xp e configurações voltam para valores seguros', mal.x1 && mal.x1.hex === '#888888' && mal.x1.numero === 1 && mal.xp === 0 && mal.nivel === 1 && mal.tema === 'escuro' && mal.texto === 100, JSON.stringify(mal).slice(0, 200));
  ok('Nada de __proto__ poluído', !mal.poluiu);
  await pronto();
  await nav.js(`__jogo.mostrar('catalogo'); document.querySelectorAll('#cat-grade .cartao').forEach(function(c){c.click()}); __jogo.mostrar('tabuleiro'); true`);
  await nav.espera(800);
  const xss = await nav.js('window.__xss || 0');
  const nomeTexto = await nav.js(`(function(){var c=[].find.call(document.querySelectorAll('.cartao .nm'),function(e){return /onerror/.test(e.textContent)}); return c? c.textContent : ''})()`);
  ok('Nome com código malicioso aparece como texto e NÃO executa', xss === 0, '__xss=' + xss + ' texto="' + nomeTexto.slice(0, 40) + '"');

  // ---------- 3. armazenamento corrompido ----------
  await nav.js(`localStorage.setItem('nerael_esferas_estado_v1','{isso não é json'); localStorage.setItem('nerael_esferas_aprendizado_v1','[[['); true`);
  await pronto();
  const zero = await nav.js('__jogo.lista().map(function(x){return x.id}).sort().join(",")');
  ok('Armazenamento corrompido: o jogo abre do zero com as 3 primárias', zero === 'AML-00,AZL-00,VRM-00', zero);

  // ---------- 4. desempenho do tabuleiro ----------
  async function fps(leve, w, h, movel) {
    await nav.tamanho(w, h, movel, 1);
    await pronto(); await nav.js('localStorage.clear(); true'); await pronto();
    return nav.js(`(async function(){
      var J=__jogo, e=J.estado(); e.config.leve='${leve ? 'sim' : 'nao'}'; document.querySelector('.seg[data-cfg=leve] [data-v=${leve ? 'sim' : 'nao'}]').click();
      ['AML-00','VRM-00','AZL-00'].forEach(function(id){J.porNaFila(id)}); J.mostrar('bancada'); J.combinar('fundir');
      var m=J.motor(), its=J.lista(), k=0;
      while (J.lista().length < 1500 && k < 20000){ var L=J.lista(); e.fila=[L[(k*7)%L.length].id, L[(k*13+1)%L.length].id]; J.combinar(k%3?'evoluir':'fundir'); k++; }
      J.mostrar('tabuleiro'); var t=J.tab(); await new Promise(function(r){setTimeout(r,300)});
      var ms = t.medirDesenho(60);
      var mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize/1048576) : -1;
      return { bolinhas:J.lista().length, fps: Math.round(1000/ms), msQuadro: Math.round(ms*10)/10, memMB: mem, leve: J.leve() };
    })()`);
  }
  for (const [leve, w, h, movel, nome] of [[false, 1600, 900, false, 'PC normal'], [true, 1600, 900, false, 'PC leve'], [false, 390, 844, true, 'celular normal'], [true, 390, 844, true, 'celular leve']]) {
    const r = await fps(leve, w, h, movel);
    ok(`Tabuleiro com ${r.bolinhas} bolinhas (${nome}): desenho cabe em 40 ms (25 quadros/s ou mais)`, r.msQuadro <= 40, r.msQuadro + ' ms por quadro (' + r.fps + ' q/s possíveis), ' + r.memMB + ' MB, leve=' + r.leve);
  }
} finally {
  writeFileSync(new URL('./resultado_estresse_navegador.json', import.meta.url), JSON.stringify({ quando: new Date().toISOString(), falhas, resultados: res, erros_console: nav.erros.slice(0, 50) }, null, 1));
  await nav.fechar();
}
console.log(`\n${res.length - falhas}/${res.length} passaram · erros no console: ${nav.erros.length}`);
process.exit(falhas ? 1 : 0);
