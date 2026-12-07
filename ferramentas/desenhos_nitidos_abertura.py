# -*- coding: utf-8 -*-
"""Desenhos NÍTIDOS das 3 esferas da abertura (06/12/2026, feedback do doug: "o cérebro tá cortado e borrado").
O CIS tinha recortado o desenho (cérebro, átomo, estrela e as letras P/D/T) numa caixa justa demais (o alto do cérebro
ficava fora) e reamostrado (borrado). Aqui o desenho sai dos PIXELS ORIGINAIS da imagem (assets/original.jpg), como o
"manter por cima" do CIS: numa caixa maior, só os traços fortes e claros (o desenho), sem as linhas finas da malha
(abertura morfológica tira o que tem menos de 3 px), com uma borda suave. Grava assets/<id>_desenho.png e devolve a
posição nova (em % da caixa .e4) para o instalar_pagina_inicio.py trocar no index.html.
Uso: python ferramentas/desenhos_nitidos_abertura.py [pasta telas/inicio]"""
import json
import os
import sys

import cv2
import numpy as np

AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASTA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(AQUI, 'telas', 'inicio')
W, H = 1672, 941


def gerar(pasta=PASTA, elementos=None):
    """elementos: {id: (left%, top%, width%, height%) do elemento .el na tela 1672x941}. Devolve {id: estilo css do img}."""
    img = cv2.imdecode(np.fromfile(os.path.join(pasta, 'assets', 'original.jpg'), np.uint8), cv2.IMREAD_COLOR)
    out = {}
    for eid, (l, t, w, h) in (elementos or {}).items():
        x0, y0, bw, bh = l / 100 * W, t / 100 * H, w / 100 * W, h / 100 * H     # caixa do elemento = caixa .e4 (3 raios achados)
        cx, cy, R = x0 + bw / 2, y0 + bh / 2, bw / 3                              # raio achado = 1/3 da caixa
        lado = int(round(R * 1.62))                                                # o desenho cabe folgado (antes: 0,75 do raio, cortava o cérebro)
        a0, b0 = int(round(cx - lado / 2)), int(round(cy - lado / 2))
        rec = img[b0:b0 + lado, a0:a0 + lado].astype(np.float32)
        hsv = cv2.cvtColor(rec.astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
        V, S = hsv[..., 2], hsv[..., 1]
        forte = np.clip((V - 150) / 70, 0, 1) * np.clip((260 - S) / 140, 0.35, 1)     # claro e pouco saturado = traço do desenho
        k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
        tracos = cv2.morphologyEx((forte > 0.45).astype(np.uint8), cv2.MORPH_OPEN, k)    # tira as linhas finas da malha
        n, rot, st, cen = cv2.connectedComponentsWithStats(tracos, 8)
        manter = np.zeros_like(tracos)
        for i in range(1, n):
            perto = np.hypot(cen[i][0] - lado / 2, cen[i][1] - lado / 2) < 0.62 * lado / 2     # o desenho fica no meio; pedaços do aro e satélites ficam de fora
            if st[i, cv2.CC_STAT_AREA] >= max(40, lado * lado * 0.0012) and perto:          # só pedaços grandes (desenho), não pontinhos
                manter[rot == i] = 1
        # 07/12 (doug: "você borrou as linhazinhas do meio do cérebro"): a abertura acima só ESCOLHE os pedaços do desenho;
        # dentro do contorno de cada pedaço (casco convexo) entram TODOS os traços claros, finos também (detalhes internos)
        regiao = np.zeros((lado, lado), np.uint8)
        nk, rk, sk, _ = cv2.connectedComponentsWithStats(manter, 8)
        for i in range(1, nk):
            pts = cv2.findNonZero((rk == i).astype(np.uint8))
            cv2.fillConvexPoly(regiao, cv2.convexHull(pts), 1)
        regiao = cv2.GaussianBlur(cv2.dilate(regiao, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))).astype(np.float32), (0, 0), 2.0)
        fino = np.clip((V - 120) / 80, 0, 1) * np.clip((270 - S) / 150, 0.4, 1)          # traço claro, até o mais fino
        m = regiao * np.maximum(fino, cv2.GaussianBlur(manter.astype(np.float32), (0, 0), 1.0) * 0.9)
        yy, xx = np.mgrid[0:lado, 0:lado].astype(np.float32)
        circ = np.clip((lado / 2 - np.hypot(xx - lado / 2, yy - lado / 2)) / 6, 0, 1)
        alfa = np.clip(m * circ * 1.25, 0, 1)
        png = np.dstack([rec.astype(np.uint8), (alfa * 255).astype(np.uint8)])
        cv2.imencode('.png', png)[1].tofile(os.path.join(pasta, 'assets', eid + '_desenho.png'))
        # posição em % da caixa .e4 (a mesma caixa do elemento)
        out[eid] = 'left:%.3f%%;top:%.3f%%;width:%.3f%%;height:%.3f%%' % ((a0 - x0) / bw * 100, (b0 - y0) / bh * 100, lado / bw * 100, lado / bh * 100)
    return out


if __name__ == '__main__':
    print(json.dumps(gerar(), ensure_ascii=False))
