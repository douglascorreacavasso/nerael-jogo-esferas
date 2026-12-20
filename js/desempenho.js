/* NERAEL · Jogo das Esferas — governador de desempenho (20/12/2026).
 * Pedido do doug: rodar em QUALQUER celular lento mantendo as animações de qualidade onde dá —
 * mesmo que o pré-carregamento demore um pouco mais — e rebaixar sozinho quando o aparelho
 * não aguenta, inclusive no meio do jogo (o travamento era nas animações de CSS, não só na carga).
 *
 * Como funciona:
 *   1. No carregamento, estima a força do aparelho (núcleos, memória, tela) e marca body.perf-fraco
 *      cedo, antes das animações grandes começarem.
 *   2. Governador de FPS: mede quadros por segundo em janelas de 2 s. Abaixo de 28 liga perf-fraco
 *      (sem desfoque triplo, menos brilho); abaixo de 18 liga perf-critico (esferas paradas,
 *      decorações paradas — mesmas classes que o modo leve/anim-nenhuma do jogo já respeitam).
 *      Se o aparelho se recupera (FPS > 45), devolve a qualidade.
 *   3. Não mexe nas configurações do jogador: as classes são só de renderização; se o jogador
 *      escolheu animação/leve nas configurações, a escolha dele continua valendo por cima.
 * Autoria: infraestrutura do Genspark (20/12/2026). */
(function () {
  'use strict';

  function aplicar(fraco, critico) {
    var b = document.body; if (!b) return;
    b.classList.toggle('perf-fraco', fraco);
    b.classList.toggle('perf-critico', critico);
  }

  function estimar() {      // 1ª impressão barata: nenhum teste pesado, só sinais que o aparelho já dá
    var p = 0;
    if ((navigator.hardwareConcurrency || 4) <= 4) p++;
    var m = navigator.deviceMemory || 0;
    if (m && m <= 3) p += 2; else if (m && m <= 6) p++;
    if (('ontouchstart' in window) && Math.min(screen.width || 9e9, screen.height || 9e9) < 500) p += 2;   // 20/12: celular começa leve e sobe de qualidade só se os fps aguentarem
    return p >= 2 ? 'fraco' : 'ok';
  }

  var fraco = false;
  if (estimar() === 'fraco') { fraco = true; aplicar(true, false); }

  var frames = 0, t0 = performance.now();
  function medir(t) {
    frames++;
    if (t - t0 < 2000) return;
    var fps = frames * 1000 / (t - t0);
    frames = 0; t0 = t;
    if (fps < 18) { fraco = true; aplicar(true, true); }             // crítico: esferas e decorações param
    else if (fps < 28) { fraco = true; aplicar(true, false); }       // fraco: sem desfoque, menos brilho
    else if (fps > 45 && fraco) { fraco = false; aplicar(false, false); }   // recuperou: devolve a qualidade
  }
  function laco(t) {
    if (!document.hidden) medir(t); else { frames = 0; t0 = t; }     // aba oculta não conta (e não gasta bateria)
    requestAnimationFrame(laco);
  }
  requestAnimationFrame(laco);

  window.Desempenho = {
    nivel: function () {
      var b = document.body;
      if (!b) return 'ok';
      return b.classList.contains('perf-critico') ? 'critico' : b.classList.contains('perf-fraco') ? 'fraco' : 'completo';
    }
  };
})();
