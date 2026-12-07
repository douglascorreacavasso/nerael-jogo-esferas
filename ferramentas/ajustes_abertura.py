# -*- coding: utf-8 -*-
"""Ajustes da página de abertura (telas/inicio) pedidos pelo doug em 06/12/2026. Roda depois do instalar_pagina_inicio.py
(ele chama sozinho) e não muda o desenho da página, só:
  1. DESENHOS NÍTIDOS: cérebro, átomo, estrela e P/D/T tirados dos pixels originais numa caixa maior (antes o cérebro
     ficava cortado no alto e borrado) — ferramentas/desenhos_nitidos_abertura.py;
  2. PLANETAS: os 3 da esquerda paravam de GIRAR e passam a PULSAR como no CIS (mesmo cálculo do gerador do CIS,
     _luz_do_planeta: luz só no lado que já é claro + piscadinhas bem pequenas no lado escuro, "civilização");
     os 2 de cima ganham um horizonte de luz bem sutil na beirada iluminada;
  3. as estrelas com raios em cima desses planetas ficam só com o brilho (sem os riscos em cruz sobre o planeta).
Uso: python ferramentas/ajustes_abertura.py [pasta telas/inicio]"""
import os
import re
import sys

import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import desenhos_nitidos_abertura as DN   # noqa: E402

PASTA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(AQUI), 'telas', 'inicio')
PLANETAS = ['e11', 'm62', 'm27']          # os 3 planetas da esquerda (giravam)
HORIZONTE = ['e11', 'm62']                # os 2 de cima ganham o horizonte de luz
ESFERAS = ['e13', 'e10', 'e12']           # P, D, T


def caixa(s, eid):
    m = re.search(r'id="%s"[^>]*?style="left:([\d.-]+)%%;top:([\d.-]+)%%;width:([\d.]+)%%;height:([\d.]+)%%' % eid, s)
    return tuple(float(x) for x in m.groups()) if m else None


def luz_do_planeta(png, eid, pasta):
    """Mesmo cálculo do CIS (gerador.py, _luz_do_planeta): camada de luz do lado claro + piscadinhas no lado escuro."""
    sp = cv2.imdecode(np.fromfile(png, np.uint8), cv2.IMREAD_UNCHANGED)
    if sp is None:
        return '', 0.0
    h, w = sp.shape[:2]
    cx, cy, r = w / 2, h / 2, min(w, h) / 2
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.hypot(xx - cx, yy - cy) / max(1.0, r)
    disco = d < 0.98
    if sp.shape[2] == 4:
        disco &= sp[..., 3] > 40
    bgr = sp[..., :3]
    hsv = cv2.cvtColor(np.ascontiguousarray(bgr), cv2.COLOR_BGR2HSV).astype(np.float32)
    V = hsv[..., 2]
    if disco.sum() < 30:
        return '', 0.0
    v1, v2 = np.percentile(V[disco], 70), np.percentile(V[disco], 97)
    m = np.clip((V - v1) / max(1.0, v2 - v1), 0, 1) * disco
    m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), max(1.0, r * 0.06))
    luz = hsv.copy(); luz[..., 2] = np.clip(V * 1.35 + 18, 0, 255); luz[..., 1] = np.clip(hsv[..., 1] * 1.15, 0, 255)
    rgb = cv2.cvtColor(luz.astype(np.uint8), cv2.COLOR_HSV2BGR)
    a = np.clip(m * 255 * 0.95, 0, 255).astype(np.uint8)
    arq = 'assets/luz_%s.png' % eid
    cv2.imencode('.png', np.dstack([rgb, a]))[1].tofile(os.path.join(pasta, arq))
    out = '<img class="pl-luz" src="%s" alt="" aria-hidden="true" draggable="false">' % arq
    vis = disco & (d < 0.92)
    if sp.shape[2] == 4:
        vis &= sp[..., 3] > 160
    escuro = vis & (V < np.percentile(V[vis], 55)) if vis.sum() > 30 else vis
    ys, xs = np.where(escuro)
    if len(xs) > 20:
        rng = np.random.default_rng(sum(map(ord, eid)) * 7919)
        n_ = int(min(140, max(6, len(xs) / 2500.0)))          # "médias": mais visíveis que o padrão "poucas" do CIS, ainda bem pequenas
        for i in rng.choice(len(xs), size=min(len(xs), n_), replace=False):
            out += '<i class="pl-civ" style="left:%.2f%%;top:%.2f%%;--d:%.1fs;--a:%.1fs"></i>' % (xs[i] / w * 100, ys[i] / h * 100, rng.uniform(3, 9), rng.uniform(0, 8))
    # direção do lado iluminado (para o horizonte de luz): centro de massa da luz em relação ao centro
    peso = m.sum()
    ang = float(np.degrees(np.arctan2((m * (yy - cy)).sum() / max(peso, 1e-6), (m * (xx - cx)).sum() / max(peso, 1e-6))))
    return out, ang


def aplicar(pasta=PASTA):
    p = os.path.join(pasta, 'index.html')
    s = open(p, encoding='utf-8').read()
    # 1. desenhos nítidos das 3 esferas
    caixas = {e: caixa(s, e) for e in ESFERAS}
    estilos = DN.gerar(pasta, {e: c for e, c in caixas.items() if c})
    for e, est in estilos.items():
        s, n = re.subn(r'(<img class="e4-traco e4-traco-simbolo" src="assets/%s_desenho\.png)[^"]*(" alt="" draggable="false" style=")[^"]*(")' % e,
                       r'\g<1>?v=nitido\g<2>' + est + r'\g<3>', s)
        print('desenho nítido', e, n)
    # 2. planetas: param de girar e pulsam com as luzinhas
    for e in PLANETAS:
        m = re.search(r'(<div class="el esfera copia-exata[^"]*" id="%s"[^>]*data-mov=")girar3d(")' % e, s)
        if not m:
            print('planeta não achado', e); continue
        s = s[:m.start()] + m.group(1) + 'pulsar-luz' + m.group(2) + s[m.end():]
        i = s.index('id="%s"' % e); j = s.index('<img src="assets/', i); k = s.index('>', j) + 1
        src = re.search(r'src="(assets/[^"]+)"', s[j:k]).group(1)
        html, ang = luz_do_planeta(os.path.join(pasta, src.split('?')[0]), e, pasta)
        if e in HORIZONTE:
            html += '<i class="pl-horiz" style="--ang:%.0fdeg"></i>' % (ang + 90)
        s = s[:k] + html + s[k:]
        print('planeta pulsando', e, 'luz para', round(ang), 'graus')
    # 3. estrelas com raios em cima desses planetas: só o brilho
    pl = [caixa(s, e) for e in PLANETAS]
    for m in list(re.finditer(r'<div class="el estrela-pulso" id="(m\d+)"[^>]*?data-estrela=\'(\{[^\']*\})\' style="left:([\d.-]+)%;top:([\d.-]+)%;width:([\d.]+)%', s)):
        x, y = float(m.group(3)) + float(m.group(5)) / 2, float(m.group(4)) + float(m.group(5)) * 1672 / 941 / 2
        if any(c and c[0] - 3 <= x <= c[0] + c[2] + 3 and c[1] - 4 <= y <= c[1] + c[3] + 4 for c in pl):
            novo = m.group(0).replace('"raios": true', '"raios": false')
            s = s.replace(m.group(0), novo)
            print('estrela sem raios sobre planeta', m.group(1))
    if '.pl-horiz' not in s:
        css = ('<style>/* 06/12: horizonte de luz bem sutil na beirada iluminada dos 2 planetas de cima */'
               '.el .pl-horiz{position:absolute;inset:3%;border-radius:50%;pointer-events:none;opacity:.55;mix-blend-mode:screen;'
               'background:conic-gradient(from var(--ang),rgba(170,210,255,0) 0deg,rgba(190,225,255,.9) 40deg,rgba(255,240,220,.95) 60deg,rgba(190,225,255,.9) 80deg,rgba(170,210,255,0) 120deg,rgba(0,0,0,0) 360deg);'
               '-webkit-mask:radial-gradient(circle closest-side,transparent 90%,#000 95%,transparent 100%);mask:radial-gradient(circle closest-side,transparent 90%,#000 95%,transparent 100%)}'
               'body:not(.anim-nenhuma) .el .pl-horiz{animation:pl-horiz 7s ease-in-out infinite}'
               '@keyframes pl-horiz{0%,100%{opacity:.35}50%{opacity:.75}}</style>')
        s = s.replace('</head>', css + '\n</head>', 1)
    open(p, 'w', encoding='utf-8').write(s)


if __name__ == '__main__':
    aplicar()
