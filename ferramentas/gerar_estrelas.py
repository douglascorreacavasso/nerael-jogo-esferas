# -*- coding: utf-8 -*-
"""Estrelas que pulsam (efeito "estrela pulsando" do CIS) nas telas com placa.

As 8 estrelas que o doug marcou à mão na página 1 (telas/inicio, elementos m11..m18) viram o MODELO; com as funções
do próprio CIS (estrelas.py: _tophat, _modelo, _feicao) o programa procura as estrelas parecidas em cada imagem de
tela, fora das áreas de interface. Saída: dados/estrelas_placas.json  {tela: [[x, y, raio], ...]} em pixels da imagem.

Uso: python ferramentas/gerar_estrelas.py
"""
import json
import math
import os
import sys

import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
DES = r"C:\Users\Douglas\Downloads\DESAFIOS CIS\jogo esferas"
sys.path.insert(0, r"C:\Users\Douglas\Downloads\CIS - Clone Imagem Site")
import estrelas as cis  # noqa: E402  (ferramenta do CIS, só leitura)

# estrelas marcadas pelo doug na página 1 (left/top/width em % da imagem 1672 x 941)
MARCADAS = [(18.9593, 6.6950, 2.6316), (22.7273, -1.9129, 3.9474), (12.2010, 65.2497, 3.3493), (82.2368, 47.3964, 2.3923),
            (82.7751, 27.9490, 2.6316), (69.1377, 22.2151, 6.5789), (76.3297, 9.3564, 0.7177), (90.4904, 70.4570, 1.5550)]

# telas: imagem e áreas de interface onde não pode ter estrela (x0, y0, x1, y1)
TELAS = {
    "como": ("ChatGPT Image 24 de set. de 2026, 19_35_42.png", [(90, 200, 1590, 900), (380, 50, 1300, 200)]),
    "desbloqueio": ("ChatGPT Image 24 de set. de 2026, 19_36_49.png", [(330, 80, 1340, 870)]),
    "resultado": ("ChatGPT Image 24 de set. de 2026, 19_35_08.png", [(240, 0, 1440, 900), (0, 0, 360, 100)]),
    "bancada": ("ChatGPT Image 24 de set. de 2026, 19_32_26.png", [(40, 20, 1420, 1010)]),
    "tabuleiro": ("Imagem do ChatGPT 11 de nov. de 2026, 12_05_55.png", [(0, 0, 1672, 941)]),   # tabuleiro: o canvas já pisca
    "catalogo": ("ChatGPT Image 24 de set. de 2026, 19_34_44.png", [(20, 100, 1660, 941), (0, 0, 700, 110), (1270, 0, 1672, 110)]),
    "config": ("ChatGPT Image 24 de set. de 2026, 19_36_25.png", [(60, 190, 1610, 920), (320, 40, 1350, 190)]),
}


def ler(nome):
    return cv2.imdecode(np.fromfile(os.path.join(DES, nome), np.uint8), cv2.IMREAD_COLOR)


def main():
    ini = ler("ChatGPT Image 24 de set. de 2026, 19_33_01 - Copia.png")
    H, W = ini.shape[:2]
    V = ini.max(axis=2).astype(np.float32)
    marc = [((l + w / 2) / 100 * W, (t / 100) * H + (w / 100 * W) / 2, w / 100 * W / 2) for l, t, w in MARCADAS]
    r0 = float(np.median([m[2] for m in marc]))
    th = cis._tophat(V, r0 * 1.6)
    modelos = [m for m in (cis._modelo(th, x, y, r) for x, y, r in marc) if m is not None]
    feic = [f for f in (cis._feicao(ini, V, x, y, r) for x, y, r in marc) if f is not None]
    pico_min = 0.6 * min(f[0] for f in feic)
    print("modelos", len(modelos), "raio", round(r0, 1))
    saida = {}
    for tela, (arq, ocupado) in TELAS.items():
        img = ler(arq)
        h, w = img.shape[:2]
        Vi = img.max(axis=2).astype(np.float32)
        thi = cis._tophat(Vi, r0 * 1.6)
        esc = cis.TAM_T / (2 * r0 + 1)
        pq = cv2.resize(thi, None, fx=esc, fy=esc, interpolation=cv2.INTER_AREA)
        mapa = None
        for m in modelos:
            rr = cv2.matchTemplate(pq, m, cv2.TM_CCOEFF_NORMED)
            mapa = rr if mapa is None else np.maximum(mapa, rr)
        meio = cis.TAM_T // 2
        achadas = []
        for _ in range(400):
            _, v, _, (x, y) = cv2.minMaxLoc(mapa)
            if v < 0.62 or len(achadas) >= 24:
                break
            cv2.circle(mapa, (x, y), cis.TAM_T, -1, -1)
            px, py = (x + meio) / esc, (y + meio) / esc
            if any(a <= px <= c and b <= py <= d for a, b, c, d in ocupado):
                continue
            f = cis._feicao(img, Vi, px, py, r0)
            if f is None or f[0] < pico_min:
                continue
            # estrela de verdade: ponto bem claro com céu ESCURO em volta (nas nuvens claras o fundo é claro)
            x0, y0 = int(max(0, px - 3 * r0)), int(max(0, py - 3 * r0))
            viz = Vi[y0:int(py + 3 * r0), x0:int(px + 3 * r0)]
            cen = Vi[int(max(0, py - 3)):int(py + 4), int(max(0, px - 3)):int(px + 4)]
            if viz.size == 0 or cen.size == 0 or float(np.median(viz)) > 95 or float(cen.max()) < 200:
                continue
            if any(math.hypot(px - a, py - b) < 40 for a, b, _ in achadas):
                continue
            achadas.append([round(px, 1), round(py, 1), round(r0 * (0.7 + 0.6 * min(1.0, f[0] / 255)), 1)])
        saida[tela] = achadas
        print(tela, len(achadas))
    destino = os.path.join(RAIZ, "dados", "estrelas_placas.json")
    json.dump({"fonte": "8 estrelas marcadas pelo doug na página 1 + funções do CIS (estrelas.py)", "telas": saida}, open(destino, "w", encoding="utf-8"))
    with open(os.path.join(RAIZ, "dados", "estrelas_placas.js"), "w", encoding="utf-8") as f:
        f.write("/* gerado por ferramentas/gerar_estrelas.py */\nwindow.ESTRELAS_PLACAS=" + json.dumps(saida) + ";\n")
    print("gravado", destino)


if __name__ == "__main__":
    main()
