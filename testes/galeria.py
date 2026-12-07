# -*- coding: utf-8 -*-
"""Monta a galeria HTML dos prints (original do desafio ao lado da tela do jogo).

Uso:  python testes/galeria.py <pasta_de_saida>
Copia os prints (testes/prints) e os originais do desafio para <pasta>/img e escreve <pasta>/GALERIA_JOGO_ESFERAS.html.
"""
import html
import json
import os
import shutil
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
PRINTS = os.path.join(AQUI, "prints")
DES = r"C:\Users\Douglas\Downloads\DESAFIOS CIS\jogo esferas"
OUT = sys.argv[1]
os.makedirs(os.path.join(OUT, "img"), exist_ok=True)

ORIG = {  # tela do jogo -> (original escuro, original claro)
    "inicio": ("ChatGPT Image 24 de set. de 2026, 19_33_01 - Copia.png", "Imagem do ChatGPT 11 de nov. de 2026, 12_04_15.png"),
    "como_jogar": ("ChatGPT Image 24 de set. de 2026, 19_35_42.png", "Copy (2) of Imagem do ChatGPT 11 de nov. de 2026, 12_04_15.png"),
    "bancada_tutorial": ("ChatGPT Image 24 de set. de 2026, 19_32_26.png", "Copy of Imagem do ChatGPT 11 de nov. de 2026, 12_04_15.png"),
    "resultado_roxo": ("ChatGPT Image 24 de set. de 2026, 19_35_08.png", "Copy (2) of Imagem do ChatGPT 11 de nov. de 2026, 12_04_15 - Copia.png"),
    "desbloqueio_branco_preto": ("ChatGPT Image 24 de set. de 2026, 19_36_49.png", "Copy (4) of Imagem do ChatGPT 11 de nov. de 2026, 12_04_15.png"),
    "tabuleiro_com_aneis": ("Imagem do ChatGPT 11 de nov. de 2026, 12_05_55.png", "Tabuleiro Celestial de Combinações.png"),
    "catalogo": ("ChatGPT Image 24 de set. de 2026, 19_34_44.png", "Copy (3) of Imagem do ChatGPT 11 de nov. de 2026, 12_04_15 - Copia.png"),
    "configuracoes": ("ChatGPT Image 24 de set. de 2026, 19_36_25.png", "Copy (3) of Imagem do ChatGPT 11 de nov. de 2026, 12_04_15.png"),
}
NOMES = {"01": "Tela inicial", "02": "Como jogar", "03": "Bancada (tutorial, só as 3 primárias)", "04": "Bancada com Vermelho e Azul na fila",
         "05": "Resultado: Vermelho + Azul = Roxo Puro", "06": "As 3 primárias na fila", "07": "Desbloqueado: Branco e Preto (uma vez só)",
         "08": "Tabuleiro logo depois do desbloqueio", "09": "Tabuleiro depois de 31 combinações", "10": "Fila com item da faixa 2: Fundir desligado, só Evoluir",
         "11": "Resultado de um Evoluir", "12": "Catálogo", "13": "Configurações", "14": "Tabuleiro no celular, detalhes embaixo", "00": "Celular em pé: aviso para virar (o jogo é na horizontal)"}


def copiar(src, nome):
    """Copia como JPEG (galeria leve); a foto original em PNG continua em testes/prints."""
    import cv2
    import numpy as np
    nome = os.path.splitext(nome)[0] + ".jpg"
    im = cv2.imdecode(np.fromfile(src, np.uint8), cv2.IMREAD_COLOR)
    if im.shape[1] > 1600:
        im = cv2.resize(im, (1600, int(im.shape[0] * 1600 / im.shape[1])), interpolation=cv2.INTER_AREA)
    cv2.imencode(".jpg", im, [cv2.IMWRITE_JPEG_QUALITY, 86])[1].tofile(os.path.join(OUT, "img", nome))
    return "img/" + nome


grupos = {}
NOMES_CEL = {}
for f in sorted(os.listdir(PRINTS)):
    if not f.endswith(".png") or f.startswith(("extra_", "fusao_", "opcao_", "guia_")):   # telas novas: seção própria mais abaixo
        continue
    partes = f[:-4].split("_")
    tema, ap = partes[0], partes[1]
    if partes[0] == "placa" and len(partes) > 2 and partes[2] == "claro":
        partes = ["placa_claro", partes[1]] + partes[3:]
        tema = "placa_claro"
    leve = partes[2] == "leve"
    num = partes[3] if leve else partes[2]
    tela = "_".join(partes[4:] if leve else partes[3:])
    grupos.setdefault((tema, ap + ("_leve" if leve else "")), []).append((num, tela, copiar(os.path.join(PRINTS, f), f)))
    if ap.startswith("celular-deitado"):
        NOMES_CEL[(tema, ap, num)] = tela.replace("_", " ").capitalize()

secoes = []
# 07/12: vídeos de cada tela, escuro ao lado do claro (testes/videos_telas.mjs)
VIDEOS = os.path.join(AQUI, "videos")
NOMES_VID = {"00": "Carregando", "01": "Início", "02": "Como jogar", "03": "Bancada", "04": "Resultado", "05": "Desbloqueio (Branco e Preto)",
             "06": "Tabuleiro", "07": "Catálogo", "08": "Configurações"}
if os.path.isdir(VIDEOS):
    os.makedirs(os.path.join(OUT, "video"), exist_ok=True)
    pares_v = []
    for num in sorted(NOMES_VID):
        lados = []
        for tema in ("escuro", "claro"):
            achou = [f for f in os.listdir(VIDEOS) if f.startswith(tema + "_" + num + "_") and f.endswith(".mp4")]
            if achou:
                shutil.copyfile(os.path.join(VIDEOS, achou[0]), os.path.join(OUT, "video", achou[0]))
                lados.append('<div><video controls loop muted autoplay playsinline preload="metadata" src="video/%s"></video><figcaption>%s</figcaption></div>' % (html.escape(achou[0]), "Escuro" if tema == "escuro" else "Claro"))
        if lados:
            pares_v.append('<figure class="par"><h4>%s · %s</h4>%s</figure>' % (num, html.escape(NOMES_VID[num]), "".join(lados)))
    if pares_v:
        secoes.append('<h2>Vídeos de cada tela (animação de verdade, escuro × claro)</h2><div class="pares">%s</div>' % "".join(pares_v))
# 1. lado a lado com os originais
lado = []
for tela, (oe, oc) in ORIG.items():
    for tema, o in (("escuro", oe), ("claro", oc)):
        # escuro: as fotos do padrão novo (imagem original de fundo, 17/11) quando existem
        NOVA = {"bancada_tutorial": "bancada_fila", "desbloqueio_branco_preto": "desbloqueio", "tabuleiro_com_aneis": "tabuleiro"}.get(tela, tela)
        p = [x for x in grupos.get(("placa" if tema == "escuro" else "placa_claro", "pc"), []) if x[1] == NOVA]
        p = p or [x for x in grupos.get((tema, "pc"), []) if x[1] == tela]
        if not p:
            continue
        src = os.path.join(DES, o)
        if not os.path.exists(src):
            continue
        ori = copiar(src, "original_" + tema + "_" + tela + os.path.splitext(o)[1])
        lado.append('<figure class="par"><div><img loading="lazy" src="%s"><figcaption>Original do desafio (%s)</figcaption></div><div><img loading="lazy" src="%s"><figcaption>Jogo (%s, PC)</figcaption></div><h4>%s</h4></figure>' % (
            html.escape(ori), tema, html.escape(p[0][2]), tema, html.escape(NOMES.get(p[0][0], tela))))
secoes.append('<h2>Original × jogo (PC)</h2><div class="pares">%s</div>' % "".join(lado))
for (tema, ap), lst in sorted(grupos.items(), key=lambda k: (k[0][1], k[0][0])):
    cards = "".join('<figure class="%s"><a href="%s" target="_blank"><img loading="lazy" src="%s"></a><figcaption><b>%s</b> %s</figcaption></figure>' % (
        "cel" if "em-pe" in ap else "pc", html.escape(s), html.escape(s), n, html.escape("Tela de carregamento (esfera girando, mede o aparelho)" if t == "carregando" else (NOMES_CEL.get((tema, ap, n)) or NOMES.get(n, t)))) for n, t, s in sorted(lst))
    secoes.append('<h2>%s · %s</h2><div class="grade">%s</div>' % (ap.replace("_leve", " (modo leve)").replace("celular-deitado-leve", "Celular deitado 844×390 (modo leve)").replace("celular-deitado", "Celular deitado 844×390").replace("celular-em-pe", "Celular em pé 390×844").replace("pc", "PC 1600×900").replace("celular", "Celular deitado 844×390") if ap != "celular-em-pe" else "Celular em pé 390×844", "escuro (padrão novo, imagem original de fundo)" if tema == "placa" else "claro (mesma tela com a paleta clara)" if tema == "placa_claro" else tema, cards))

# 01/12: telas novas (árvore da receita, histórico, modo queda) e a fusão "derretendo" (testes/prints_extra.mjs, prints_fusao.mjs)
NOVAS = [("extra_01_arvore", "Árvore da receita (escuro)"), ("extra_claro_01_arvore", "Árvore da receita (claro)"),
         ("extra_02_historico", "Histórico de descobertas (escuro)"), ("extra_claro_02_historico", "Histórico de descobertas (claro)"),
         ("extra_03_queda", "Modo Queda, com física (escuro)"), ("extra_claro_03_queda", "Modo Queda, com física (claro)"),
         ("fusao_a", "Fusão derretendo: as esferas vêm"), ("fusao_b", "Fusão derretendo: viram uma gota"), ("fusao_c", "Fusão derretendo: acende e mostra a nova"), ("opcao_ordem_config", "Mais opções: a ordem da fila escolhe entre cores de receita igual (opcional)")]
cards_n = "".join('<figure class="pc"><a href="%s" target="_blank"><img loading="lazy" src="%s"></a><figcaption><b>%02d</b> %s</figcaption></figure>' % (
    html.escape(src), html.escape(src), i + 1, html.escape(rot)) for i, (src, rot) in enumerate(
    (copiar(os.path.join(PRINTS, n + ".png"), n + ".png"), r) for n, r in NOVAS if os.path.exists(os.path.join(PRINTS, n + ".png"))))
if cards_n:
    secoes.append('<h2>Telas novas de 01/12 (árvore da receita, histórico, modo queda), a fusão e a opção da ordem</h2><div class="grade">%s</div>' % cards_n)

res = {}
for nome in ("resultado_bancada.json", "resultado_estresse_navegador.json"):
    p = os.path.join(AQUI, nome)
    if os.path.exists(p):
        res[nome] = json.load(open(p, encoding="utf-8"))
testes = ""
for nome, r in res.items():
    linhas = "".join('<li class="%s">%s %s <small>%s</small></li>' % ("ok" if t["ok"] else "falha", "✔" if t["ok"] else "✘", html.escape(t["nome"]), html.escape(str(t.get("extra", ""))[:160])) for t in r["resultados"])
    testes += "<h3>%s</h3><ul class='testes'>%s</ul>" % (html.escape(nome), linhas)

doc = """<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Jogo das Esferas · galeria de prints</title><style>
body{margin:0;background:#0b0a2a;color:#eee;font-family:Segoe UI,system-ui,sans-serif;padding:16px 24px}h1{margin:.2em 0}h2{margin-top:2em;border-bottom:1px solid #4a3c9a;padding-bottom:.3em}
.pares{display:grid;gap:22px}.par{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:10px;background:#15123d;padding:10px;border-radius:12px}.par h4{grid-column:1/-1;margin:.2em 0 0}
.par img,.grade img,.par video{width:100%;border-radius:8px;display:block}.par h4:first-child{grid-column:1/-1;margin:0 0 .2em}figcaption{font-size:13px;color:#bdb5f0;margin-top:4px}
.grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:14px}.grade figure{margin:0;background:#15123d;padding:8px;border-radius:10px}
.grade figure.cel{max-width:240px}.grade:has(.cel){grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.testes{list-style:none;padding:0;columns:2;font-size:14px}.testes li{margin:3px 0;break-inside:avoid}.ok{color:#7ff0b0}.falha{color:#ff7a9a}.testes small{color:#999}
@media(max-width:700px){.par{grid-template-columns:1fr}.testes{columns:1}}
</style></head><body><h1>NERAEL · Jogo das Esferas · galeria</h1>
<p>Fotos tiradas jogando de verdade pelos botões do jogo no Microsoft Edge (modo invisível), em 16/11/2026. Clique numa foto para abrir grande.</p>
@@SECOES@@<h2>Testes</h2>@@TESTES@@</body></html>""".replace("@@SECOES@@", "".join(secoes)).replace("@@TESTES@@", testes)
open(os.path.join(OUT, "GALERIA_JOGO_ESFERAS.html"), "w", encoding="utf-8").write(doc)
print(os.path.join(OUT, "GALERIA_JOGO_ESFERAS.html"))
