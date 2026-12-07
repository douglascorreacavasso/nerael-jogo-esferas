# -*- coding: utf-8 -*-
"""Fundo das telas novas de 01/12 (árvore da receita, histórico, modo queda): uma cena LIMPA, sem texto nem painel.
As laterais são as "asas" limpas da tela Desbloqueado (galáxias, planetas, nuvens; img/asa_escura_*.webp, feitas pelo
gerar_fundos.py a partir da imagem do desafio); o meio é céu escuro em degradê com estrelinhas, emendado nas asas.
Claro: a mesma cena com a paleta clara e o céu azul-claro (gerar_placas_claras.clarear + gerar_ceu_claro.tons_de_ceu).
Uso: python ferramentas/gerar_fundo_extra.py  → img/placas/fundo_extra(.webp/_leve) e fundo_extra_claro."""
import os
import sys

import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import gerar_placas_claras as GC   # noqa: E402
import gerar_ceu_claro as CC       # noqa: E402

RAIZ = os.path.dirname(AQUI)
IMG = os.path.join(RAIZ, 'img')
W, H = 1672, 941


def ler4(nome):
    return cv2.imdecode(np.fromfile(os.path.join(IMG, nome + '.webp'), np.uint8), cv2.IMREAD_UNCHANGED)


def main():
    rng = np.random.default_rng(41)
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    topo, baixo = np.array((48, 14, 10), np.float32), np.array((70, 22, 40), np.float32)      # BGR: azul-noite → roxo
    cena = np.repeat(topo * (1 - y) + baixo * y, W, axis=1)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    for cx, cy, r, cor in ((560, 300, 520, (110, 40, 70)), (1150, 620, 560, (120, 50, 40)), (840, 140, 420, (90, 40, 90))):    # nebulosas suaves
        a = np.clip(1 - np.hypot(xx - cx, yy - cy) / r, 0, 1)[..., None] ** 2 * .55
        cena = cena * (1 - a) + np.array(cor, np.float32) * a
    for _ in range(900):
        x, y_ = int(rng.integers(0, W)), int(rng.integers(0, H)); b = float(rng.uniform(90, 255))
        cv2.circle(cena, (x, y_), 1 if rng.random() < .9 else 2, (b, b * .95, b), -1, cv2.LINE_AA)
    cena = cv2.GaussianBlur(cena, (0, 0), .6)
    for nome, x0 in (('asa_escura_esq', 0), ('asa_escura_dir', W - 300)):
        a = ler4(nome).astype(np.float32)
        al = (a[..., 3:4] / 255.0) if a.shape[2] == 4 else np.ones(a.shape[:2] + (1,), np.float32)
        w = a.shape[1]
        cena[:, x0:x0 + w] = cena[:, x0:x0 + w] * (1 - al) + a[..., :3] * al
    escura = np.clip(cena, 0, 255).astype(np.uint8)
    pal = GC.paleta(GC.ler(os.path.join(GC.DES, 'Imagem do ChatGPT 11 de nov. de 2026, 12_04_15.png')))
    clara = CC.tons_de_ceu(GC.clarear(escura, pal))
    for nome, im in (('fundo_extra', escura), ('fundo_extra_claro', clara)):
        CC.gravar(nome, im)
        print(nome, W, 'x', H)


if __name__ == '__main__':
    main()
