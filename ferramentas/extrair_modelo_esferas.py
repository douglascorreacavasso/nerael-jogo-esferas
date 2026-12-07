import json, re, html
R = 'C:/Users/Douglas/Documents/GitHub/nerael-jogo-esferas/'
s = open(R + 'telas/inicio/index.html', encoding='utf-8').read()
out = {}
for eid, nome in (('e13', 'vermelha'), ('e10', 'azul'), ('e12', 'amarela')):
    i = s.index('id="%s"' % eid)
    j = s.index("data-e4='", i) + len("data-e4='")
    k = s.index("'", j)
    cfg = json.loads(html.unescape(s[j:k]))
    m = re.search(r'class="e4-corpo" style="width:([\d.]+)%;height:[\d.]+%;background:radial-gradient\(circle closest-side, (.*?)\)"', s[k:k + 4000])
    stops = [[float(b), a] for a, b in re.findall(r'(#[0-9a-f]{6}) ([\d.]+)%', m.group(2))]
    cfg.pop('pontos', None)
    resumo = {kk: (vv if not isinstance(vv, str) else vv[:40]) for kk, vv in cfg.items() if kk not in ('borda', 'aro', 'fios')}
    print(nome, json.dumps(resumo)[:700], 'corpo%', m.group(1), len(stops))
    out[nome] = {'cfg': cfg, 'corpoPct': float(m.group(1)), 'corpo': stops}
js = ('/* MODELO DAS ESFERAS = as 3 esferas grandes da página de abertura que o doug fez no CIS (16/11, saidas\20261116_222925_...19_33_01).\n'
      ' * Tudo medido pelo CIS na imagem: mapa de cores neon, névoa de luz, luz da borda setor x anel, aro setor a setor, poeira, fios.\n'
      ' * O jogo usa a mais parecida com a cor do item e troca só a cor (js/esfera.js). Gerado por ferramentas/extrair_modelo_esferas.py. */\n'
      'window.MODELO_E4 = ' + json.dumps(out, separators=(',', ':')) + ';\n')
open(R + 'js/modelo_esferas.js', 'w', encoding='utf-8').write(js)
print('bytes', len(js))
