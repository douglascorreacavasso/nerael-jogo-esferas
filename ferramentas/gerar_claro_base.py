# -*- coding: utf-8 -*-
"""Versão CLARA das telas refeita em 07/12/2026 (doug, galeria itens 2, 4, 6, 8, 10, 14 e 16: "a versão clara continua
horrível... você já tem uma imagem base de como é a versão clara, só tinha que fazer o ajuste").

O que estava errado no jeito antigo (gerar_placas_claras.py + gerar_ceu_claro.py): o brilho do fundo era só LEVANTADO, então
o espaço escuro virava um cinza lavado, os painéis ficavam cinza e as letras brancas sumiam no claro.
As imagens base claras do doug mostram outra coisa: céu pastel (azul-claro, lilás e rosa) com nuvens brancas-rosadas,
painéis de VIDRO BRANCO, letras escuras (azul-marinho), e as cores fortes (esferas, botões neon, ícones) iguais às do escuro.

Como fica agora (por pixel, em Lab, sobre a placa escura que já tem o desenho certo):
  1. o que é COR FORTE (croma alto e aceso: esferas, botões, ícones, títulos coloridos) fica como está;
  2. o que é SEM COR troca o brilho (escuro↔claro): o espaço e o vidro escuro viram claro, as letras brancas viram
     azul-marinho; o pouco de cor que eles têm vira o tom pastel da imagem base (paleta medida nela);
  3. dentro das caixas de painel, cartão, botão e texto que o CIS achou, o fundo vira vidro branco (mais claro que o céu),
     como nas imagens base; fora delas, o fundo vira o céu pastel com as nuvens claras do CIS;
  4. as estrelinhas brancas (pontos soltos) não viram pontos escuros: saem antes da troca e voltam como brilho branco.
Uso: python ferramentas/gerar_claro_base.py [tela ...]   → img/placas/<tela>_claro.webp e _claro_leve.webp
Autoria: infraestrutura do Claude."""
import json
import os
import sys

import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import gerar_ceu_claro as CC   # noqa: E402

RAIZ = os.path.dirname(AQUI)
PL = os.path.join(RAIZ, 'img', 'placas')
DES = r'C:\Users\Douglas\Downloads\DESAFIOS CIS\jogo esferas'
W, H = 1672, 941
BASE = {
    'resultado': 'Copy (2) of Imagem do ChatGPT 11 de nov. de 2026, 12_04_15 - Copia.png',
    'como_jogar': 'Copy (2) of Imagem do ChatGPT 11 de nov. de 2026, 12_04_15.png',
    'catalogo': 'Copy (3) of Imagem do ChatGPT 11 de nov. de 2026, 12_04_15 - Copia.png',
    'configuracoes': 'Copy (3) of Imagem do ChatGPT 11 de nov. de 2026, 12_04_15.png',
    'desbloqueio': 'Copy (4) of Imagem do ChatGPT 11 de nov. de 2026, 12_04_15.png',
    'bancada': 'Copy of Imagem do ChatGPT 11 de nov. de 2026, 12_04_15.png',
}
VIDRO = {'texto', 'botao', 'botao_icone', 'cartao', 'painel', 'info', 'barra_jogo'}


def ler(c):
    return cv2.imdecode(np.fromfile(c, np.uint8), cv2.IMREAD_COLOR)


def caixas_vidro(tela):
    """Máscara das caixas de interface (sem as caixas gigantes que pegam meia tela)."""
    pasta = CC.TELAS.get(tela)
    mk = np.zeros((H, W), np.float32)
    if not pasta:
        return mk
    a = json.load(open(os.path.join(CC.CIS, pasta, 'analise.json'), encoding='utf-8'))['analise']
    lw, lh = a.get('largura') or 1672, a.get('altura') or 941
    for e in a['elementos']:
        if e.get('tipo') not in VIDRO:
            continue
        x, y, w, h = e['caixa']
        if w * h > 0.2:
            continue
        x0, y0, x1, y1 = x * lw, y * lh, (x + w) * lw, (y + h) * lh
        if tela == 'bancada':
            esc = 941 / 760.0; corte = (int(round(1448 * esc)) - W) // 2
            x0, x1, y0, y1 = x0 * esc - corte, x1 * esc - corte, y0 * esc, y1 * esc
        cv2.rectangle(mk, (int(x0), int(y0)), (int(x1), int(y1)), 1.0, -1)
    return cv2.GaussianBlur(mk, (0, 0), 5)


def tirar_estrelas(img):
    """Pontinhos claros e soltos (estrelas) saem antes da troca de brilho; devolve a imagem sem eles e a máscara deles."""
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    th = cv2.morphologyEx(g, cv2.MORPH_TOPHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    pts = (th > 45).astype(np.uint8)
    n, rot, st, _ = cv2.connectedComponentsWithStats(pts, 8)
    mk = np.zeros_like(pts)
    pequeno = (st[:, cv2.CC_STAT_AREA] <= 14) & (st[:, cv2.CC_STAT_WIDTH] <= 5) & (st[:, cv2.CC_STAT_HEIGHT] <= 5)
    pequeno[0] = False
    mk[pequeno[rot]] = 1
    # vizinho de letra (muita coisa clara em volta) não é estrela
    viz = cv2.blur(pts.astype(np.float32), (15, 15))
    mk[viz > 0.12] = 0
    mk = cv2.dilate(mk, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    return cv2.inpaint(img, mk, 3, cv2.INPAINT_TELEA), mk


def paleta(base):
    lab = cv2.cvtColor(base, cv2.COLOR_BGR2LAB).astype(np.float32)
    L, a, b = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128
    f = (np.hypot(a, b) < 30) & (L > 200)
    return float(a[f].mean()), float(b[f].mean())


# esferas que ficam COMO NO ESCURO na versão clara (a imagem base mostra a esfera preta escura e a branca acesa)
MANTER = {'desbloqueio': [(591, 392, 178), (1062, 388, 182)]}


def clarear(esc, tela):
    sem, est = tirar_estrelas(esc)
    lab = cv2.cvtColor(sem, cv2.COLOR_BGR2LAB).astype(np.float32)
    L, a, b = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128
    C = np.hypot(a, b)
    caixa = caixas_vidro(tela)
    # traços finos e claros (letras, linhas de órbita, contornos) x coisas claras grandes (miolo de esfera, brilho)
    fino = cv2.morphologyEx(L, cv2.MORPH_TOPHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    fino = np.clip((fino - 25) / 35, 0, 1)
    # 1. o que FICA igual ao escuro: cor forte acesa, e coisa clara GRANDE (não é letra)
    cor = np.clip((C - 22) / 26, 0, 1) * np.clip((L - 45) / 50, 0, 1)
    grande = np.clip((L - 175) / 50, 0, 1) * (1 - fino) * np.clip((C - 6) / 14, 0.3, 1)
    fica = np.maximum(cor, grande * (1 - caixa))
    # fora dos painéis, o colorido difuso (nebulosa, poeira) some no céu; ficam só os traços (órbitas, bolinhas, contornos)
    fora = 1 - caixa
    pontinho = np.clip((cv2.morphologyEx(L, cv2.MORPH_TOPHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))) - 45) / 40, 0, 1) * np.clip((C - 15) / 20, 0, 1)
    forte = np.clip((C - 40) / 20, 0, 1) * np.clip((L - 55) / 40, 0, 1)            # corpo de esfera, botão cheio
    fica = fica * (caixa + fora * np.maximum(np.maximum(pontinho, forte), np.clip((L - 150) / 60, 0, 1)))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    manter = np.zeros((H, W), np.float32)
    for cx, cy, r in MANTER.get(tela, []):
        manter = np.maximum(manter, np.clip((r - np.hypot(xx - cx, yy - cy)) / 18, 0, 1))
    fica = cv2.GaussianBlur(np.maximum(fica, manter), (0, 0), 0.8)
    # 2. SEM COR: troca o brilho. Escuro → claro (céu/vidro); traço fino claro → azul-marinho (letras)
    letra = np.clip((L - 140) / 60, 0, 1) * np.maximum(fino, caixa * 0.6)
    # letra branca em cima de botão colorido (Ir para a bancada, Fundir...) continua branca, como na base
    viz = cv2.GaussianBlur(C * (L > 60), (0, 0), 6)
    letra = letra * np.clip((60 - viz) / 8, 0, 1)
    fica = np.maximum(fica, np.clip((viz - 56) / 8, 0, 1) * np.clip((L - 140) / 60, 0, 1))
    Li = (255 - L) * (1 - letra) + (40 + (255 - L) * 0.25) * letra
    Li = np.where(letra < 0.5, 175 + (Li - 175) * 0.75 + 15, Li)
    pa, pb = paleta(ler(os.path.join(DES, BASE[tela]))) if tela in BASE else (6.0, -10.0)
    ai = (a * 0.35 + pa) * (1 - letra) + (a * 0.4 + 16) * letra
    bi = (b * 0.35 + pb) * (1 - letra) + (b * 0.4 - 42) * letra
    # 3. vidro branco dentro das caixas de interface (fundo, não letra)
    vid = caixa * (1 - letra) * (1 - fica)
    Li = Li * (1 - vid) + np.maximum(Li, 247) * vid
    ai = ai * (1 - vid * 0.6); bi = bi * (1 - vid * 0.6)
    Lf = L * fica + Li * (1 - fica)
    af = a * 1.05 * fica + ai * (1 - fica)
    bf = b * 1.05 * fica + bi * (1 - fica)
    out = cv2.cvtColor(np.clip(np.dstack([Lf, af + 128, bf + 128]), 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
    # 4. fora das caixas: o céu pastel com as nuvens claras do CIS por baixo do que é claro/sem cor
    ceu = CC.ceu_claro()
    fundo = (1 - fica) * (1 - letra) * fora
    fundo = cv2.GaussianBlur(fundo, (0, 0), 2) * 0.93
    xs = xx / W; ys = yy / H
    borda = np.maximum(np.maximum(np.clip((0.16 - xs) / 0.08, 0, 1), np.clip((xs - 0.84) / 0.08, 0, 1)), np.clip((ys - 0.9) / 0.06, 0, 1))
    borda = borda * fora * (1 - manter)
    fundo = np.maximum(fundo, borda * 0.92)[..., None]
    out = out * (1 - fundo) + ceu * fundo
    # estrelas voltam como brilho branco suave (as de dentro das esferas mantidas já estão lá)
    e = cv2.GaussianBlur(est.astype(np.float32) * (1 - manter), (0, 0), 1.2)[..., None]
    out = out * (1 - e * 0.3) + 255 * e * 0.3
    return np.clip(out, 0, 255).astype(np.uint8)


def gravar(nome, img):
    for suf, larg in (('', W), ('_leve', W // 2)):
        im = img if not suf else cv2.resize(img, (larg, int(H * larg / W)), interpolation=cv2.INTER_AREA)
        cv2.imencode('.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 90 if not suf else 80])[1].tofile(os.path.join(PL, nome + suf + '.webp'))


def main(telas):
    for t in telas:
        gravar(t + '_claro', clarear(ler(os.path.join(PL, t + '.webp')), t))
        print(t + '_claro refeito pela imagem base')


if __name__ == '__main__':
    main(sys.argv[1:] or list(BASE))
