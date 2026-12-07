# Guia de desenvolvimento (para o Douglas)

Este guia explica como o jogo é montado por dentro, onde mexer em cada coisa e como conferir que nada quebrou.
Para jogar, veja o [README](../README.md).

## 1. Rodar enquanto desenvolve

```bash
python ferramentas/servidor_pc.py 8770
```

Abre `http://127.0.0.1:8770`. O servidor manda "não guardar em cache", então basta salvar o arquivo e apertar F5.
Abrindo pelo celular na mesma rede não funciona (o servidor só escuta no próprio PC, de propósito). Para testar no
celular, publique no GitHub Pages (seção 7).

Ferramentas: só Python 3 (com `openpyxl` e `opencv` apenas para regenerar dados e fundos) e Node 22+ para os testes.
O jogo em si não usa nenhuma biblioteca.

## 2. Mapa dos arquivos

| Arquivo | O que faz | Quando mexer |
|---|---|---|
| `index.html` | As 8 telas (seções `t-inicio`, `t-como`, `t-bancada`, `t-desbloqueio`, `t-tabuleiro`, `t-catalogo`, `t-resultado`, `t-config`) | Mudar textos e botões |
| `css/jogo.css` | Todo o visual. `1rem` = 1/100 da largura do palco 16:9 no PC e 1/50 da largura no celular em pé. Blocos `body.tema-claro`, `body.retrato` (celular), `body.leve` | Cores, tamanhos, posições |
| `js/algebra.js` | **Regras** (sem tela): fundir, evoluir, desbloqueio, número matemático, cor matemática, pulso, pontuação | Mudar regra ou pontos |
| `js/esfera.js` | Desenha a esfera (V3 do CIS). `MEDIDO` = parâmetros medidos pelo CIS. Modos: completo, `medio` (grade), `leve`, `sprite` (tabuleiro) | Aparência das esferas |
| `js/simbolos.js` | Os 30 símbolos das faixas (SVG, viewBox 0..100) | Trocar um símbolo |
| `js/tabuleiro.js` | Tabuleiro em canvas: anéis, bolinhas, zoom, arrastar, minimapa | Anéis e animação |
| `js/sons.js` | Sons sintetizados (`EF`) e música (`ACORDES`) | Criar ou trocar som |
| `js/aprendizado.js` | Aprendizado de máquina das dicas (só do jogo, não vai para o cérebro) | Como a dica escolhe |
| `js/jogo.js` | Controle das telas, estado salvo, configurações, catálogo, resultado | Fluxo do jogo |
| `dados/catalogo.json` e `.js` | Catálogo gerado (não editar à mão) | Regenerar (seção 5) |
| `img/` | Fundos em WebP (normal e `_leve`) e ícone | Regenerar (seção 5) |
| `sw.js` | Guarda o jogo no celular para jogar sem internet | **Subir `VERSAO` a cada publicação** |

## 3. Onde mudar as regras

Tudo em `js/algebra.js`:

- **Desbloqueio:** `Motor.prototype.ehDesbloqueio` (hoje: exatamente VRM, AZL e AML, uma vez cada).
- **Fundir:** `Motor.prototype.fundir`. Procura no catálogo o átomo com os mesmos pais (`porPais`) e a proporção mais
  próxima. Se não acha, tenta os átomos sem pais pela cor (distância RGB até 16) e, por último, cria uma cor nova.
- **Quem pode fundir ou evoluir:** `podeFundir` (todos da faixa 1) e `podeEvoluir` (2 a 7 itens, faixa menor que 30).
- **Evoluir:** `Motor.prototype.evoluir`. A faixa do resultado é a maior faixa da fila + 1. A receita (ids na ordem)
  vira um número (hash FNV), que escolhe um item do catálogo daquela faixa. `vagas = itens + 25% + 1`: cerca de 80% cai
  no catálogo e o resto vira nova descoberta. Para deixar mais (ou menos) descobertas novas, mude esse 25%.
- **Pontos:** função `pontos` (base por faixa, repetição, sequência, anel novo) e `xpProximo` (curva de nível).
- **Tamanho da fila:** `MAX_FILA` (7) e, na tela, `maxFila()` em `jogo.js` (7 na bancada e 5 no tabuleiro, como nas imagens).

O desbloqueio e o que acontece depois ficam em `jogo.js`, nas funções `combinar` e `desbloquear`.

## 4. Estado salvo

`localStorage['nerael_esferas_estado_v1']` guarda descobertos, receitas, XP, nível, fila e configurações. Tudo o que
entra passa por `carregarEstado` / `limparItem`, que recusa id estranho, nível fora de 1–30, cor inválida, número
gigante e `__proto__`. Ao criar um campo novo no estado, acrescente a limpeza dele ali. O salvamento espera 300 ms e
grava na hora se a aba for fechada ou escondida.

O aprendizado fica separado em `nerael_esferas_aprendizado_v1`.

## 5. Regenerar dados e fundos

```bash
python ferramentas/gerar_catalogo.py            # lê o catálogo do Nerael (só leitura) e escreve dados/
python ferramentas/gerar_fundos.py              # recorta as imagens do desafio e gera as nuvens com o CIS
```

`gerar_catalogo.py` lê `ARCH-NEURAL 3D-MNLS v3\catalogo\` (mestre de 29/09 + catálogo vivo). Se o catálogo do Nerael
mudar, rode de novo e suba a `VERSAO` do `sw.js`.

## 6. Desempenho (para não travar)

- Esferas grandes têm 5 camadas com desfoque: use poucas por tela. Em listas e grades, use `{ medio: true }` ou
  `{ leve: true }` em `Esfera.html`.
- O tabuleiro só redesenha quando algo se mexe (no modo leve, ou com animação Suave, ele para quando fica quieto).
- O modo leve (`detectarLeve` em `jogo.js`) liga sozinho em aparelho fraco; ajuste os critérios ali.
- Medida atual (Edge, 1.500 bolinhas, mediana): 7 a 9 ms por quadro no PC e no celular emulado, normal e leve.

## 7. Publicar no GitHub e jogar no celular

1. Crie o repositório e envie a pasta (o `.gitignore` já deixa de fora os prints e os resultados de teste).
2. No GitHub: **Settings → Pages → Branch `main` / pasta `/ (root)` → Save**. Em 1 ou 2 minutos sai o link
   `https://<usuario>.github.io/<repositorio>/`.
3. No celular, abra o link, depois use o menu do navegador e escolha **Adicionar à tela inicial**. O jogo vira um app
   e funciona sem internet.
4. A cada versão nova: suba `VERSAO` no `sw.js`, senão o celular continua com a versão antiga guardada.

## 8. Testes antes de publicar

```bash
node testes/bancada_ataque.mjs 200000     # regras + ataques + 200 mil combinações (precisa dar 42/42)
python ferramentas/servidor_pc.py 8770 --sem-navegador    # deixar rodando em outra janela
node testes/estresse_navegador.mjs        # jogo real no Edge invisível (precisa dar 13/13, sem erro no console)
node testes/prints.mjs                    # fotos de todas as telas em testes/prints
node testes/prints_celular.mjs escuro     # celular em pé (aviso) e deitado; troque por claro, ou acrescente leve
python testes/galeria.py <pasta>          # galeria HTML original × jogo
```

`testes/cdp.mjs` abre um Edge próprio, invisível e com perfil temporário, e fecha só ele no fim.

## 9. Ideias anotadas, ainda não feitas

- Tela própria de "novas descobertas" (a imagem não estava na pasta do desafio).
- Fonte de título igual à das imagens (precisaria baixar e embutir uma fonte livre).
- Teste em celular de verdade, e no Chrome, no Firefox e no Safari do iPhone.
