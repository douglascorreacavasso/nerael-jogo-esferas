/* GUIA DE BALÕES do Jogo das Esferas (01/12/2026, padrão novo do doug para todos os programas: "balõezinhos que apontam
 * certinho: primeiro você faz assim, assim, assim; você pode fazer isso aqui, aqui, aqui").
 * Em cada tela, um passo a passo: um foco de luz no controle e um balão de vidro apontando para ele, com o que fazer.
 * Abre sozinho na 1ª vez em cada tela (dá para desligar no próprio balão) e a qualquer hora pelo botão "🧭 Guia".
 * Alvos: os botões e áreas que o jogo desenha por cima da imagem de cada tela (procurados pelo nome acessível ou pela
 * classe); na tela inicial (a página do doug, dentro de um quadro) os alvos são posições na imagem de 1672 × 941.
 * Passo cujo alvo não está na tela é pulado. Sem biblioteca. Autoria: infraestrutura do Claude. */
(function () {
  'use strict';
  var J = null, CHAVE = 'nerael_esferas_guia';
  function $(s, r) { return (r || document).querySelector(s); }
  function lerCfg() { try { return JSON.parse(localStorage.getItem(CHAVE) || '{}'); } catch (e) { return {}; } }
  function gravarCfg(c) { try { localStorage.setItem(CHAVE, JSON.stringify(c)); } catch (e) { } }
  var L = function (rot) { return '[aria-label="' + rot + '"]'; };

  /* passos por tela: [alvo, título curto, o que fazer]. alvo = seletor CSS (dentro da tela) ou {img:[x0,y0,x1,y1]} na tela inicial */
  var PASSOS = {
    inicio: [
      [{ img: [246, 674, 628, 752] }, 'Comece aqui', 'Toque em Iniciar Jornada: abre a bancada com as 3 cores primárias (Vermelho, Azul e Amarelo).'],
      [{ img: [655, 674, 1016, 752] }, 'Como jogar', 'Explica as regras em 4 passos: escolher esferas, montar a fila, Fundir e Evoluir.'],
      [{ img: [1043, 674, 1426, 752] }, 'Catálogo', 'Todas as esferas que você já descobriu, com busca, filtros e detalhes.'],
      ['.pl-inicio-cfg', 'Configurações', 'Tema escuro ou claro, sons, animações, tamanho do texto e modo leve.']],
    como: [
      [L('Começar'), 'Começar', 'Leu as regras? Toque em Começar para ir jogar.'],
      [L('Entendi'), 'Entendi', 'Volta para a tela de onde você veio.']],
    bancada: [
      ['.pl-prim-v4', '1º · Escolha uma esfera', 'Toque numa esfera primária: uma cópia dela vai para a fila. Pode tocar várias vezes e em cores diferentes.'],
      ['.pl-fila-vidro', '2º · A fila', 'Aqui ficam as esferas que vão ser juntadas, na ordem. Toque num espaço cheio para tirar a esfera dele.'],
      ['.pl-fundir-vidro', '3º · Fundir', 'Junta as cores da fila e mostra a cor nova. Dica: as 3 primárias juntas, de uma vez, liberam o Branco e o Preto.'],
      [L('Como jogar'), 'Ajuda', 'As regras do jogo a qualquer hora.'],
      [L('Configurações'), 'Configurações', 'Tema, sons, animações e modo leve.']],
    resultado: [
      ['.pl-res-esf', 'A esfera nova', 'O que a sua combinação criou. O selo embaixo diz se ela já existe no catálogo do Nerael (CANÔNICO) ou se é NOVA DESCOBERTA.'],
      ['.pl-res-nome', 'Nome e classe', 'O nome, a faixa (01 a 30) e quantos pulsos tem a composição.'],
      ['.pl-comps', 'De onde veio', 'As esferas que você usou e como a nova foi formada.'],
      [L('Fazer nova combinação'), 'Continuar', 'Volta para montar outra combinação.'],
      [L('Explorar catálogo'), 'Catálogo', 'Ver a esfera nova junto das outras.']],
    desbloqueio: [
      ['.pl-anim-esf', 'Branco e Preto', 'Você liberou o Branco e o Preto: com eles as cores ganham tons claros e escuros. Daqui em diante o jogo usa o tabuleiro de anéis.'],
      [L('Ir para a bancada'), 'Continuar jogando', 'Vai para o tabuleiro com todas as suas esferas.'],
      [L('Ver no catálogo'), 'Catálogo', 'Ver o Branco e o Preto no catálogo.']],
    tabuleiro: [
      ['#tab-canvas', '1º · O mapa', 'Cada anel é uma faixa (01 no centro). Toque numa esfera para ver os detalhes; arraste para mover; use a roda do mouse ou dois dedos para aproximar.'],
      ['#detalhes', '2º · Detalhes', 'Tudo sobre a esfera escolhida. "Pôr na fila" manda ela para a fila; "Árvore" mostra de onde ela veio.'],
      ['#fila-tab', '3º · A fila', 'As esferas que vão ser juntadas, na ordem. Toque numa para tirar.'],
      [L('Fundir'), '4º · Fundir', 'Junta cores da faixa 01. Com esfera da faixa 02 ou maior na fila ele desliga: use o Evoluir.'],
      [L('Evoluir'), '5º · Evoluir', 'Junta esferas de qualquer faixa e dá uma da faixa seguinte. Aqui a ordem da fila muda o resultado.'],
      [L('Dica'), 'Dica', 'Uma sugestão de combinação para tentar.'],
      [L('Histórico'), 'Histórico', 'Todas as suas descobertas em linha do tempo.'],
      [L('Modo Queda'), 'Modo Queda', 'Jogo à parte com física: solte esferas num pote; duas iguais que se tocam evoluem.'],
      [L('Centralizar'), 'Mini mapa', 'Mostra o tabuleiro inteiro; os botões aproximam, afastam e centralizam.']],
    catalogo: [
      ['#cat-busca', '1º · Buscar', 'Digite um nome ou um código (ex.: "roxo" ou "N03").'],
      ['#cat-filtros', '2º · Filtros', 'Mostra só um tipo: primárias, secundárias, habilidades, ferramentas…'],
      ['#cat-grade', '3º · As esferas', 'Toque numa esfera para ver os detalhes; toque de novo para pôr na ordem de combinação.'],
      ['#cat-det', 'Detalhes do nó', 'Código, composição, cor e os nós relacionados. "Árvore da receita" mostra de onde ela veio.'],
      [L('Combinar Nós'), 'Combinar', 'Com 2 ou mais nós na ordem, combina direto daqui.']],
    config: [
      ['.pl-seg[data-cfg=tema]', 'Tema', 'Escuro ou claro (céu claro).'],
      ['.pl-seg[data-cfg=anim]', 'Animações', 'Suave, Normal ou Intensa. Suave é o mais calmo para a vista.'],
      ['.pl-tg[data-tg=sons]', 'Sons', 'Liga e desliga os efeitos; a barra ao lado muda o volume.'],
      [L('Mais opções'), 'Mais opções', 'Modo leve (celular ou PC fraco), a ordem da fila para cores de receita igual, exportar o aprendizado e recomeçar do zero.'],
      [L('Aplicar Configurações'), 'Aplicar', 'Guarda tudo e volta.']],
    arvore: [
      ['.arv-no.raiz', 'O item', 'A esfera que você escolheu.'],
      ['.arv-area', 'De onde veio', 'Embaixo, os componentes dela, nível por nível, até as cores-base. Toque numa esfera para ver a árvore dela.']],
    historico: [
      ['.hist-num', 'Números', 'Quantas descobertas, quantas canônicas e novas, e a faixa mais alta.'],
      ['.hist-trilho', 'Linha do tempo', 'Da primeira à mais recente; arraste para os lados. Toque numa esfera para ver a árvore dela.']],
    queda: [
      ['.q-pote', '1º · Soltar', 'Mova o dedo ou o mouse sobre o pote e solte: a esfera cai ali.'],
      ['.q-prox', '2º · Próxima', 'A esfera que vem depois.'],
      ['.q-placar', '3º · Pontos', 'Duas iguais que se tocam evoluem e dão pontos. Se uma esfera passar da linha tracejada por 2 segundos, o jogo acaba.']]
  };

  /* 02/12: o guia usa o MOTOR COMUM dos programas do doug (E:\PROJETOS\_COMUM\TOUR_GUIADO\tour.js, cópia em js/tour.js;
     regra "unificar antes de criar"): aqui só ficam os passos de cada tela e como achar os alvos do jogo. */
  function marcaInicio(img) {        // tela inicial: a página do doug está num quadro; marca invisível por cima da posição na imagem
    var f = $('iframe.pl-inicio'); if (!f || getComputedStyle(f).display === 'none') return null;
    var p = null; try { p = f.contentDocument && f.contentDocument.querySelector('.palco'); } catch (e) { }
    var rf = f.getBoundingClientRect(), rp = p ? p.getBoundingClientRect() : { left: 0, top: 0, width: rf.width, height: rf.height };
    var k = rp.width / 1672, m = $('#guia-marca') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'guia-marca' }));
    m.style.cssText = 'position:fixed;pointer-events:none;z-index:1;left:' + (rf.left + rp.left + img[0] * k) + 'px;top:' + (rf.top + rp.top + img[1] * k) + 'px;width:' + ((img[2] - img[0]) * k) + 'px;height:' + ((img[3] - img[1]) * k) + 'px';
    return m;
  }
  function achar(alvo) {
    if (alvo && alvo.img) return marcaInicio(alvo.img);
    var tela = $('#t-' + J.tela()), lista = alvo.indexOf('pl-inicio') >= 0 ? document.querySelectorAll(alvo) : (tela ? tela.querySelectorAll(alvo) : []);
    for (var i = 0; i < lista.length; i++) {        // o 1º que aparece de verdade (o jogo tem botões escondidos com o mesmo nome)
      var r = lista[i].getBoundingClientRect();
      if (r.width >= 4 && r.height >= 4 && getComputedStyle(lista[i]).visibility !== 'hidden') return lista[i];
    }
    return null;
  }
  function registrar() {
    Object.keys(PASSOS).forEach(function (tela) {
      window.Tour.registrar({ nome: 'esferas-' + tela, titulo: 'Passo a passo', passos: PASSOS[tela].map(function (p) {
        return { alvo: function () { return achar(p[0]); }, titulo: p[1], texto: p[2], semAlvo: 'Esta parte aparece mais adiante no jogo.' };
      }) });
    });
  }
  function quantos(tela) { return (PASSOS[tela] || []).filter(function (p) { return !!achar(p[0]); }).length; }
  function abrir(tela, auto) {
    if (!window.Tour || !PASSOS[tela] || !quantos(tela)) return false;
    window.Tour.iniciar('esferas-' + tela);
    if (auto) { var c = lerCfg(); c.visto = c.visto || {}; c.visto[tela] = 1; gravarCfg(c); }
    return true;
  }
  function fechar() { try { window.Tour && window.Tour.sair(); } catch (e) { } var m = $('#guia-marca'); if (m) m.remove(); }

  /* abre sozinho na 1ª vez em cada tela (não em navegador sem janela de teste, nem com "não abrir sozinho" marcado em Mais opções) */
  var semJanela = /Headless/i.test(navigator.userAgent) || navigator.webdriver;
  function aoMostrar(tela) {
    var c = lerCfg();
    if (semJanela || c.semAuto || (c.visto && c.visto[tela]) || !PASSOS[tela]) return;
    setTimeout(function () { if (J && J.tela() === tela && !document.querySelector('.fusao-ov, .tour-capa')) abrir(tela, true); }, tela === 'inicio' ? 1600 : 900);
  }

  window.Guia = {
    iniciar: function (api) {
      J = api; if (window.Tour) registrar();
      var b = document.createElement('button'); b.type = 'button'; b.id = 'bt-guia'; b.className = 'bt-guia vidro'; b.innerHTML = '🧭 <span>Guia</span>';
      b.title = 'Guia: balões que mostram o que fazer nesta tela'; b.setAttribute('aria-label', 'Abrir o guia desta tela');
      b.addEventListener('click', function () { if (!abrir(J.tela(), false)) window.Sons && Sons.tocar && Sons.tocar('erro'); });
      document.body.appendChild(b);
    },
    aoMostrar: aoMostrar, abrir: abrir, fechar: fechar, passos: PASSOS, quantos: quantos,
    semAuto: function (v) { var c = lerCfg(); if (v === undefined) return !!c.semAuto; c.semAuto = !!v; gravarCfg(c); }
  };
})();
