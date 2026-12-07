# -*- coding: utf-8 -*-
"""Fundo CLARO da página de abertura (01/12/2026, doug, galeria item 2: "faltou a imagem de fundo no tom claro de céu
claro e cores adaptadas"). Pega o fundo da página do CIS (telas/inicio/assets/fundo.jpg), troca a paleta pela da imagem
clara do desafio (gerar_placas_claras.clarear) e leva os tons apagados para o céu claro (gerar_ceu_claro.tons_de_ceu).
A página usa ele quando abre com ?claro=1 (gancho posto por instalar_pagina_inicio.py). Uso: python ferramentas/gerar_inicio_claro.py"""
import os
import sys

import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import gerar_placas_claras as GC   # noqa: E402
import gerar_ceu_claro as CC       # noqa: E402

A = os.path.join(os.path.dirname(AQUI), 'telas', 'inicio', 'assets')
f = GC.ler(os.path.join(A, 'fundo.jpg'))
pal = GC.paleta(GC.ler(os.path.join(GC.DES, 'Imagem do ChatGPT 11 de nov. de 2026, 12_04_15.png')))
import gerar_claro_base as CB   # noqa: E402  (07/12: o mesmo jeito novo das outras telas, pela imagem base clara)
c = CB.clarear(f, 'inicio')
# o que ficou ESCURO (fundo do logotipo, planetas, sombra do espaço) também vira céu claro, aos poucos (sem recorte duro)
lab = cv2.cvtColor(c, cv2.COLOR_BGR2LAB).astype(np.float32)
L = lab[..., 0]
peso = cv2.GaussianBlur(np.clip((150 - L) / 90, 0, 1), (0, 0), 3)[..., None]
ceu = cv2.GaussianBlur(c, (0, 0), 40).astype(np.float32)
ceu_lab = cv2.cvtColor(np.clip(ceu, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
ceu_lab[..., 0] = np.maximum(ceu_lab[..., 0], 215)
ceu = cv2.cvtColor(ceu_lab.astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
c = np.clip(c.astype(np.float32) * (1 - peso) + ceu * peso, 0, 255).astype(np.uint8)
cv2.imencode('.jpg', c, [cv2.IMWRITE_JPEG_QUALITY, 90])[1].tofile(os.path.join(A, 'fundo_claro.jpg'))
print('fundo claro da abertura:', os.path.join(A, 'fundo_claro.jpg'), c.shape[1], 'x', c.shape[0])
