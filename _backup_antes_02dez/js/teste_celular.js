/* TESTE AUTOMÁTICO NO CELULAR DE VERDADE (02/12/2026). Só roda com index.html?teste=celular (aberto pela página
 * teste_celular.html servida pelo PC na rede de casa, ferramentas/servidor_celular.py).
 * Guarda o jogo salvo do aparelho, passa pelas telas medindo quadros por segundo de verdade (requestAnimationFrame),
 * mede o tabuleiro com 400 bolinhas e o Modo Queda, manda tudo para o PC (POST /medidas) e devolve o jogo salvo como estava.
 * Autoria: infraestrutura do Claude. */
(function () {
  'use strict';
  if (!/[?&]teste=celular/.test(location.search)) return;
  var CH = 'nerael_esferas_estado_v1', CHG = 'nerael_esferas_guia', guardado = null, guardadoG = null;
  try { guardado = localStorage.getItem(CH); guardadoG = localStorage.getItem(CHG); localStorage.setItem(CHG, JSON.stringify({ semAuto: true })); } catch (e) { }
  var painel = null, res = { quando: new Date().toISOString(), telas: {}, avisos: [] };
  function log(t) { if (painel) { painel.querySelector('.tc-log').textContent = t; } }
  function espera(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function medirFps(ms) {                      // quadros de verdade em ms milissegundos + quantos demoraram mais de 50 ms
    return new Promise(function (ok) {
      var n = 0, longos = 0, t0 = performance.now(), ant = t0;
      (function q(t) { n++; if (t - ant > 50) longos++; ant = t; if (t - t0 < ms) requestAnimationFrame(q); else ok({ fps: Math.round(n * 1000 / (t - t0)), longos: longos }); })(t0);
    });
  }
  function aparelho() {
    var ua = navigator.userAgent, m = ua.match(/Android [\d.]+; ([^;)]+)/) || ua.match(/(iPhone|iPad)/);
    return { aparelho: m ? m[1].replace(/Build.*/, '').trim() : 'desconhecido', ua: ua, tela: screen.width + 'x' + screen.height, janela: innerWidth + 'x' + innerHeight,
      dpr: devicePixelRatio, nucleos: navigator.hardwareConcurrency || null, memoriaGB: navigator.deviceMemory || null, toque: navigator.maxTouchPoints || 0 };
  }
  async function deitado() {
    if (innerWidth > innerHeight) return;
    log('Vire o celular (deitado) para o teste começar…');
    while (innerWidth <= innerHeight) await espera(400);
    await espera(800);
  }
  async function tela(nome, prep, ms) {
    log('Medindo: ' + nome + '…');
    try { prep(); } catch (e) { res.avisos.push(nome + ': ' + e.message); }
    await espera(1500);
    res.telas[nome] = await medirFps(ms || 3000);
  }
  async function rodar() {
    var J = window.__jogo;
    await deitado();
    Object.assign(res, aparelho(), { leve: J.leve(), versao: (window.VERSAO_JOGO || '') });
    await tela('inicio', function () { J.mostrar('inicio'); });
    await tela('bancada (3 esferas animadas)', function () { J.mostrar('bancada'); J.porNaFila('VRM-00'); J.porNaFila('AZL-00'); });
    await tela('resultado (esfera grande + fusão)', function () { document.getElementById('bt-fundir-b').click(); });
    log('Criando 400 esferas para o tabuleiro…');
    J.mostrar('bancada'); J.estado().fila = []; ['AML-00', 'VRM-00', 'AZL-00'].forEach(function (i) { J.porNaFila(i); }); J.combinar('fundir');
    for (var k = 0; J.lista().length < 400 && k < 6000; k++) { var L = J.lista(); J.estado().fila = [L[(k * 7) % L.length].id, L[(k * 13 + 1) % L.length].id]; J.combinar(k % 3 ? 'evoluir' : 'fundir'); if (k % 60 === 0) await espera(0); }
    res.bolinhas = J.lista().length;
    await tela('tabuleiro (' + res.bolinhas + ' esferas)', function () { J.mostrar('tabuleiro'); });
    try { var t = J.tab(); if (t && t.medirDesenho) res.tabuleiro_ms_por_quadro = Math.round(t.medirDesenho(30) * 10) / 10; } catch (e) { }
    await tela('catálogo', function () { J.mostrar('catalogo'); });
    await tela('árvore da receita', function () { window.TelasExtra && TelasExtra.abrirArvore(J.lista()[J.lista().length - 1].id); });
    await tela('Modo Queda (física)', function () {
      J.mostrar('queda');
      setTimeout(function () { var cv = document.getElementById('queda-canvas'), r = cv.getBoundingClientRect();
        for (var i = 0; i < 12; i++) (function (i) { setTimeout(function () { var x = r.left + r.width * (0.15 + 0.7 * ((i * 37) % 100) / 100);
          cv.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: r.top + 20, bubbles: true })); cv.dispatchEvent(new PointerEvent('pointerup', { clientX: x, clientY: r.top + 20, bubbles: true })); }, i * 420); })(i); }, 300);
    }, 5000);
    // devolve o jogo salvo do aparelho como estava
    try { if (guardado) localStorage.setItem(CH, guardado); else localStorage.removeItem(CH); if (guardadoG) localStorage.setItem(CHG, guardadoG); else localStorage.removeItem(CHG); } catch (e) { }
    log('Mandando as medidas para o PC…');
    var ok = false;
    try { var r = await fetch('/medidas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(res) }); ok = r.ok; } catch (e) { res.avisos.push('envio: ' + e.message); }
    var linhas = Object.keys(res.telas).map(function (k) { var v = res.telas[k]; return '<tr><td>' + k + '</td><td><b>' + v.fps + '</b> quadros/s</td><td>' + v.longos + ' travadinhas</td></tr>'; }).join('');
    painel.innerHTML = '<h2>Teste terminado</h2><p>' + (ok ? '✓ As medidas chegaram no PC.' : '⚠ Não consegui mandar para o PC (as medidas estão aqui embaixo).') + '</p>' +
      '<p class="tc-ap">' + res.aparelho + ' · tela ' + res.tela + ' · ' + (res.memoriaGB ? res.memoriaGB + ' GB · ' : '') + (res.nucleos || '?') + ' núcleos · modo leve: ' + (res.leve ? 'sim' : 'não') + '</p>' +
      '<table>' + linhas + '</table><button type="button" class="tc-volta">Voltar a jogar</button>';
    painel.querySelector('.tc-volta').addEventListener('click', function () { location.href = 'index.html'; });
  }
  addEventListener('load', function () {
    painel = document.createElement('div'); painel.className = 'tc-painel';
    painel.innerHTML = '<b>Teste do celular</b> · não mexa até terminar (uns 2 minutos)<div class="tc-log">Carregando o jogo…</div>';
    document.body.appendChild(painel);
    var st = document.createElement('style');
    st.textContent = '.tc-painel{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:99999;max-width:94vw;padding:10px 16px;border-radius:14px;background:rgba(16,14,56,.94);color:#fff;font:14px "Segoe UI",system-ui,sans-serif;border:1.5px solid #a895ff;box-shadow:0 0 18px rgba(120,90,255,.6)}' +
      '.tc-painel h2{margin:0 0 6px;font-size:18px}.tc-painel table{border-collapse:collapse;margin:8px 0;font-size:13px}.tc-painel td{padding:2px 10px 2px 0}.tc-ap{opacity:.8;font-size:12px}' +
      '.tc-painel button{font:600 15px system-ui;padding:8px 16px;border-radius:18px;border:0;background:linear-gradient(180deg,#2f78ff,#1b3fd0);color:#fff}';
    document.head.appendChild(st);
    var t0 = Date.now();
    (function esperar() { if (window.__jogo && window.__jogo.tela && window.__jogo.tela() === 'inicio') return setTimeout(rodar, 1500); if (Date.now() - t0 > 90000) return log('O jogo não abriu em 90 s.'); setTimeout(esperar, 300); })();
  });
})();
