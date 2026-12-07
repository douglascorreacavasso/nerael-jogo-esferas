# -*- coding: utf-8 -*-
"""Gera o MANUAL em documento Word (docs\\MANUAL_JOGO_DAS_ESFERAS.docx) a partir de docs\\MANUAL.md, com as fotos do guia de
balões de cada tela (testes\\prints\\guia_*.png). Padrão novo do doug (01/12/2026): todo programa tem o guia de balões e um
manual curto em documento. Uso: python ferramentas/gerar_manual_docx.py   (Claude)"""
import os
import re
import tempfile

import cv2
import docx
import numpy as np
from docx.shared import Cm, Pt

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
MD = os.path.join(RAIZ, 'docs', 'MANUAL.md')
SAIDA = os.path.join(RAIZ, 'docs', 'MANUAL_JOGO_DAS_ESFERAS.docx')
PR = os.path.join(RAIZ, 'testes', 'prints')
FOTO_DA_SECAO = {'2.': 'guia_inicio_1', '3.': 'guia_bancada_1', '4.': 'guia_resultado_1', '5.': 'guia_tabuleiro_1', '6.': 'guia_catalogo_1',
                 '7.': 'guia_queda_1', '8.': 'guia_config_1'}


def jpg(nome):
    p = os.path.join(PR, nome + '.png')
    if not os.path.exists(p):
        return None
    im = cv2.imdecode(np.fromfile(p, np.uint8), cv2.IMREAD_COLOR)
    im = cv2.resize(im, (1300, int(im.shape[0] * 1300 / im.shape[1])), interpolation=cv2.INTER_AREA)
    t = os.path.join(tempfile.gettempdir(), 'manual_esferas_' + nome + '.jpg')
    cv2.imencode('.jpg', im, [cv2.IMWRITE_JPEG_QUALITY, 84])[1].tofile(t)
    return t


def texto_rico(par, s):
    """**negrito** e `código` do Markdown viram negrito e fonte fixa."""
    for parte in re.split(r'(\*\*[^*]+\*\*|`[^`]+`)', s):
        if not parte:
            continue
        if parte.startswith('**'):
            par.add_run(parte[2:-2]).bold = True
        elif parte.startswith('`'):
            r = par.add_run(parte[1:-1]); r.font.name = 'Consolas'; r.font.size = Pt(10)
        else:
            par.add_run(parte)


def main():
    d = docx.Document()
    d.styles['Normal'].font.name = 'Segoe UI'; d.styles['Normal'].font.size = Pt(11)
    linhas = open(MD, encoding='utf-8').read().splitlines()
    i = 0
    while i < len(linhas):
        l = linhas[i].rstrip()
        if l.startswith('# '):
            d.add_heading(l[2:], 0)
        elif l.startswith('## '):
            d.add_heading(l[3:], 1)
            chave = l[3:].split(' ')[0]
            f = FOTO_DA_SECAO.get(chave)
            t = jpg(f) if f else None
            if t:
                d.add_picture(t, width=Cm(15.5))
                d.add_paragraph('O guia de balões nesta tela (botão 🧭).').runs[0].italic = True
        elif re.match(r'^\d+\. ', l):
            texto_rico(d.add_paragraph(style='List Number'), re.sub(r'^\d+\. ', '', l))
        elif l.startswith('- '):
            s = l[2:]
            while i + 1 < len(linhas) and linhas[i + 1].startswith('  ') and linhas[i + 1].strip():
                i += 1; s += ' ' + linhas[i].strip()
            texto_rico(d.add_paragraph(style='List Bullet'), s)
        elif l.strip():
            s = l
            while i + 1 < len(linhas) and linhas[i + 1].strip() and not re.match(r'^(#|- |\d+\. )', linhas[i + 1]):
                i += 1; s += ' ' + linhas[i].strip()
            texto_rico(d.add_paragraph(), s)
        i += 1
    d.save(SAIDA)
    print('manual:', SAIDA, '·', len(d.paragraphs), 'parágrafos ·', len(d.inline_shapes), 'fotos')


if __name__ == '__main__':
    main()
