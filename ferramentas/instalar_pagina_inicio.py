# -*- coding: utf-8 -*-
r"""Instala uma página de abertura exportada pelo CIS (pasta com index.html + assets) como tela inicial do jogo
(telas\inicio), pondo os ganchos do jogo SEM mudar o desenho:
  - botões Iniciar Jornada / Explorar Catálogo / Como Jogar avisam o jogo (postMessage);
  - a ajuda "?" do CIS some; as sobras da tela ficam numa cor lisa (sem cópia borrada da imagem atrás);
  - proteção do desenho de luz quando a tela está escondida (canvas de tamanho 0).
Uso: python ferramentas/instalar_pagina_inicio.py <pasta_exportada_pelo_cis>
(Claude, 01/12/2026: página do doug de 30/11 22:41.)"""
import os
import re
import shutil
import sys

AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEST = os.path.join(AQUI, 'telas', 'inicio')
ORIG = sys.argv[1]

s = open(os.path.join(ORIG, 'index.html'), encoding='utf-8').read()

ESTILO = ('<style>#btn-ajuda,#ajuda{display:none!important}'
          '.tela-bordas::before,.tela-preencher::before{display:none!important;background:none!important}'
          'html,body{background:#07051a!important}</style>')
assert s.count('<head>') == 1
s = s.replace('<head>', '<head>\n' + ESTILO, 1)

a = 'const ACOES = {\n};'
assert s.count(a) == 1, 'bloco ACOES mudou'
s = s.replace(a, "const ACOES = {\n"
                 "  /* ligado ao Jogo das Esferas: a página fica igual, os botões avisam o jogo que está em volta */\n"
                 "  'Iniciar Jornada': () => parent.postMessage({ esferas: 'iniciar' }, '*'),\n"
                 "  'Explorar Catálogo': () => parent.postMessage({ esferas: 'catalogo' }, '*'),\n"
                 "};")

a = "cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .55 * a; cx.drawImage(tmp, X - R, Y - R);"
n = s.count(a)
s = s.replace(a, "if (!tmp.width || !tmp.height) continue; /* jogo: tela inicial escondida (tamanho 0) */ " + a)
print('proteção do canvas de tamanho 0:', n)

GANCHO = r'''<style>
/* dentro do jogo: a ajuda do CIS não aparece; "Como Jogar" (que está desenhado no fundo) vira botão */
#btn-ajuda,#ajuda{display:none!important}
.jogo-hot{position:absolute;z-index:40;border:0;background:transparent;cursor:pointer;border-radius:3em;padding:0}
.jogo-hot:hover{box-shadow:0 0 1.2vw rgba(90,160,255,.6)}
.jogo-hot:focus-visible{outline:2px solid #6fc3ff}
</style>
<script>
(function(){
  ['btn-ajuda', 'ajuda'].forEach(function (i) { var x = document.getElementById(i); if (x) x.remove(); });
  var palco = document.querySelector('.palco'); if (!palco) return;
  var b = document.createElement('button'); b.className = 'jogo-hot'; b.type = 'button'; b.setAttribute('aria-label', 'Como Jogar');
  /* posição do botão "Como Jogar" na imagem de 1672 x 941 */
  b.style.left = (655/1672*100)+'%'; b.style.top = (674/941*100)+'%'; b.style.width = (361/1672*100)+'%'; b.style.height = (78/941*100)+'%';
  b.addEventListener('click', function(){ parent.postMessage({ esferas: 'como' }, '*'); });
  palco.appendChild(b);
  /* tema claro do jogo (?claro=1): o mesmo desenho e as mesmas animações, com o fundo de céu claro (assets/fundo_claro.jpg) */
  if (/[?&]claro=1/.test(location.search)) {
    document.documentElement.classList.add('tema-claro-jogo');
    var trocar = function () { document.querySelectorAll('*').forEach(function (e) { var bi = getComputedStyle(e).backgroundImage;
      if (bi && bi.indexOf('fundo.jpg') >= 0) e.style.backgroundImage = bi.replace(/fundo\.jpg/g, 'fundo_claro.jpg'); });
      document.querySelectorAll('img').forEach(function (i) { if (/assets\/fundo\.jpg/.test(i.getAttribute('src') || '')) i.src = 'assets/fundo_claro.jpg'; }); };
    trocar(); setTimeout(trocar, 300);
  }
})();
</script>
<style>
html.tema-claro-jogo,html.tema-claro-jogo body{background:#dfe8fb!important}
html.tema-claro-jogo .vento-pincel{opacity:.35}
/* recortes da imagem escura (logo, planetas, camadas de luz) trazem pedaços do espaço escuro: no céu claro só a luz deles aparece */
html.tema-claro-jogo .palco{isolation:auto}
html.tema-claro-jogo .palco > .el.fx-obj:not(.principal), html.tema-claro-jogo .palco > .el.copia-exata:not(.principal), html.tema-claro-jogo .palco > .el:not(.principal):has(> img), html.tema-claro-jogo .palco > .el:not(.principal):has(> .mov > img){mix-blend-mode:lighten}
</style>
</body>'''
i = s.lower().rfind('</body>')
s = s[:i] + GANCHO + s[i + len('</body>'):]

if not os.path.isdir(os.path.join(ORIG, 'assets')):   # 06/12: nunca apagar a página instalada se a de origem está incompleta
    sys.exit('a pasta de origem não tem assets: nada foi mudado')
if os.path.isdir(DEST):
    shutil.rmtree(DEST)
os.makedirs(os.path.join(DEST, 'assets'))
for f in os.listdir(os.path.join(ORIG, 'assets')):
    shutil.copy2(os.path.join(ORIG, 'assets', f), os.path.join(DEST, 'assets', f))
for f in ('COMPATIBILIDADE.md', 'LEIA-ME.txt'):
    if os.path.exists(os.path.join(ORIG, f)):
        shutil.copy2(os.path.join(ORIG, f), os.path.join(DEST, f))
open(os.path.join(DEST, 'index.html'), 'w', encoding='utf-8').write(s)
import subprocess
subprocess.run([sys.executable, '-I', '-X', 'utf8', os.path.join(AQUI, 'ferramentas', 'ajustes_abertura.py'), DEST], check=False)   # 06/12: desenhos nítidos, planetas pulsando
subprocess.run([sys.executable, '-I', '-X', 'utf8', os.path.join(AQUI, 'ferramentas', 'gerar_inicio_claro.py')], check=False)
print('instalada em', DEST, '-', len(os.listdir(os.path.join(DEST, 'assets'))), 'arquivos em assets')
