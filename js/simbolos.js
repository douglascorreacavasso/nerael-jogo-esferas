/* Símbolos das 30 faixas da taxonomia oficial do Nerael (N01 Núcleo Atômico … N30 Sistema Autônomo).
 * N01–N15 seguem os desenhos da tela "Catálogo" do desafio (átomo, estrela, três círculos, setas em ciclo, cubo,
 * chave, furadeira, braço robótico, fábrica, complexo, conjunto, rede, globo, aglomerado, polo).
 * N16–N30 não aparecem nas imagens: foram desenhados no mesmo traço, cada um pelo nome oficial da faixa.
 * Traço em viewBox 0..100, cor = currentColor (fica branco com brilho da cor da esfera).
 */
(function (raiz) {
  'use strict';
  var P = {
    1: '<ellipse cx="50" cy="50" rx="40" ry="14"/><ellipse cx="50" cy="50" rx="40" ry="14" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="40" ry="14" transform="rotate(-60 50 50)"/><circle cx="50" cy="50" r="7" class="ch"/>',
    2: '<path d="M50 8 C54 36 64 46 92 50 C64 54 54 64 50 92 C46 64 36 54 8 50 C36 46 46 36 50 8Z"/>',
    3: '<circle cx="50" cy="36" r="22"/><circle cx="36" cy="60" r="22"/><circle cx="64" cy="60" r="22"/>',
    4: '<path d="M78 40 A30 30 0 0 0 26 30"/><path d="M26 30 l-2 -14 M26 30 l14 -3"/><path d="M22 60 A30 30 0 0 0 74 70"/><path d="M74 70 l2 14 M74 70 l-14 3"/>',
    5: '<path d="M50 12 L84 30 L84 70 L50 88 L16 70 L16 30 Z"/><path d="M16 30 L50 48 L84 30 M50 48 L50 88"/>',
    6: '<path d="M70 12 a18 18 0 0 0 -18 24 L16 72 a8 8 0 0 0 12 12 L64 48 a18 18 0 0 0 24 -18 l-10 10 -12 -4 -4 -12 Z"/>',
    7: '<path d="M14 34 h44 l10 -6 h18 v20 h-18 l-10 -6 h-12 v10 l8 34 h-20 l-6 -34 h-14 z"/><path d="M86 38 h8"/>',
    8: '<path d="M14 88 h34 M22 88 v-8 h18 v8"/><path d="M31 80 L44 50 L70 34"/><circle cx="44" cy="50" r="5"/><circle cx="70" cy="34" r="5"/><path d="M70 34 l14 -6 M84 28 l6 -10 M84 28 l8 6"/>',
    9: '<path d="M10 88 V52 l18 10 V52 l18 10 V52 l18 10 V22 h12 v66 Z"/><path d="M20 76 h8 M36 76 h8 M52 76 h8"/>',
    10: '<path d="M8 88 h84"/><path d="M14 88 V50 h18 v38 M36 88 V30 h18 v58 M58 88 V42 h16 v46 M78 88 V60 h12 v28"/><path d="M42 40 h6 M42 52 h6 M42 64 h6 M20 60 h6 M64 52 h4"/>',
    11: '<circle cx="30" cy="34" r="10"/><circle cx="70" cy="34" r="10"/><circle cx="50" cy="70" r="10"/><path d="M38 40 L46 62 M62 40 L54 62 M40 34 H60"/><circle cx="18" cy="56" r="5"/><circle cx="82" cy="56" r="5"/><path d="M22 52 L26 42 M78 52 L74 42"/>',
    12: '<circle cx="50" cy="22" r="8"/><circle cx="24" cy="52" r="8"/><circle cx="76" cy="52" r="8"/><circle cx="36" cy="82" r="7"/><circle cx="64" cy="82" r="7"/><path d="M45 28 L29 46 M55 28 L71 46 M32 52 H68 M27 60 L34 75 M73 60 L66 75 M43 82 H57"/>',
    13: '<circle cx="50" cy="50" r="38"/><ellipse cx="50" cy="50" rx="16" ry="38"/><path d="M12 50 H88 M18 32 H82 M18 68 H82"/>',
    14: '<circle cx="50" cy="50" r="12"/><circle cx="26" cy="36" r="9"/><circle cx="74" cy="36" r="9"/><circle cx="30" cy="70" r="9"/><circle cx="70" cy="70" r="9"/><circle cx="50" cy="18" r="6"/><circle cx="50" cy="84" r="6"/>',
    15: '<circle cx="50" cy="50" r="12"/><path d="M50 38 V12 M50 62 V88 M38 50 H12 M62 50 H88 M41 41 L22 22 M59 59 L78 78 M59 41 L78 22 M41 59 L22 78"/><circle cx="50" cy="10" r="4"/><circle cx="90" cy="50" r="4"/><circle cx="50" cy="90" r="4"/><circle cx="10" cy="50" r="4"/>',
    16: '<circle cx="30" cy="36" r="9"/><circle cx="70" cy="36" r="9"/><circle cx="50" cy="72" r="9"/><path d="M30 27 V14 M21 36 H10 M70 27 V14 M79 36 H90 M50 81 V92 M41 72 H32 M59 72 H68"/>',
    17: '<circle cx="22" cy="30" r="8"/><circle cx="78" cy="30" r="8"/><circle cx="22" cy="74" r="8"/><circle cx="78" cy="74" r="8"/><circle cx="50" cy="52" r="10"/><path d="M28 36 L42 46 M72 36 L58 46 M28 68 L42 58 M72 68 L58 58 M30 30 H70 M30 74 H70"/>',
    18: '<path d="M50 14 L80 31 V65 L50 82 L20 65 V31 Z"/><circle cx="50" cy="48" r="8"/><path d="M50 56 V70"/>',
    19: '<path d="M50 90 C30 64 22 52 22 38 a28 28 0 0 1 56 0 C78 52 70 64 50 90Z"/><circle cx="50" cy="38" r="10"/>',
    20: '<circle cx="50" cy="50" r="38"/><path d="M26 30 c10 4 14 -2 22 4 s4 14 -4 18 s-12 10 -6 18 M62 18 c-2 8 6 12 14 12 M70 60 c6 -4 14 0 16 6"/>',
    21: '<circle cx="50" cy="50" r="36"/><path d="M50 30 l5.9 12 13.1 1.9 -9.5 9.3 2.2 13 -11.7 -6.2 -11.7 6.2 2.2 -13 -9.5 -9.3 13.1 -1.9 Z"/>',
    22: '<ellipse cx="50" cy="50" rx="40" ry="32"/><circle cx="52" cy="48" r="13"/><circle cx="56" cy="44" r="4" class="ch"/><circle cx="26" cy="38" r="3"/><circle cx="74" cy="66" r="3"/><circle cx="30" cy="66" r="2.5"/>',
    23: '<path d="M30 20 l12 7 v14 l-12 7 -12 -7 v-14 Z M54 20 l12 7 v14 l-12 7 -12 -7 v-14 Z M42 41 l12 7 v14 l-12 7 -12 -7 v-14 Z M66 41 l12 7 v14 l-12 7 -12 -7 v-14 Z M30 62 l12 7 v14 l-12 7 -12 -7 v-14 Z M54 62 l12 7 v14 l-12 7 -12 -7 v-14 Z"/>',
    24: '<path d="M50 84 C20 64 10 46 14 30 C18 16 36 12 50 28 C64 12 82 16 86 30 C90 46 80 64 50 84Z"/><path d="M30 44 h10 l5 -10 6 22 5 -12 h14"/>',
    25: '<path d="M34 10 C34 30 66 30 66 50 S34 70 34 90 M66 10 C66 30 34 30 34 50 S66 70 66 90"/><path d="M38 20 H62 M40 40 H60 M40 60 H60 M38 80 H62"/>',
    26: '<circle cx="50" cy="20" r="10"/><path d="M50 30 V62 M30 42 L50 36 L70 42 M50 62 L36 88 M50 62 L64 88"/><circle cx="50" cy="48" r="30" class="tr"/>',
    27: '<rect x="24" y="30" width="52" height="40" rx="10"/><circle cx="40" cy="48" r="5" class="ch"/><circle cx="60" cy="48" r="5" class="ch"/><path d="M42 60 h16 M50 30 V16 M14 46 v10 M86 46 v10"/><circle cx="50" cy="14" r="4"/>',
    28: '<circle cx="50" cy="26" r="9"/><circle cx="24" cy="68" r="9"/><circle cx="76" cy="68" r="9"/><path d="M50 35 V48 M24 59 V52 L50 48 L76 52 V59"/><path d="M33 68 H67" class="tr"/>',
    29: '<path d="M50 88 V46"/><path d="M50 46 C30 46 18 32 20 14 C38 14 50 26 50 46Z"/><path d="M50 58 C66 58 80 48 80 30 C62 30 50 40 50 58Z"/><path d="M24 88 C36 80 64 80 76 88"/>',
    30: '<path d="M50 50 C38 34 16 34 16 50 S38 66 50 50 C62 34 84 34 84 50 S62 66 50 50Z"/><circle cx="50" cy="50" r="42" class="tr"/><circle cx="50" cy="8" r="4" class="ch"/>'
  };
  function svg(nivel, extra) {
    var n = Math.max(1, Math.min(30, nivel | 0 || 1));
    return '<svg class="simb' + (extra ? ' ' + extra : '') + '" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' + P[n] + '</svg>';
  }
  raiz.Simbolos = { svg: svg, total: 30 };
})(typeof self !== 'undefined' ? self : this);
