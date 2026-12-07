# NERAEL · Jogo das Esferas

**Jogo de combinações cognitivas.** Você começa com as 3 cores primárias do Nerael, funde cores, evolui pelas
30 faixas do catálogo de capacidades e descobre o que já existe no catálogo e o que é totalmente novo.

> Guia para desenvolver: [docs/DESENVOLVIMENTO.md](docs/DESENVOLVIMENTO.md) · Manual de como jogar: [docs/MANUAL.md](docs/MANUAL.md) (também em Word: docs/MANUAL_JOGO_DAS_ESFERAS.docx)

Roda no navegador do **PC** e do **celular** (no celular, sempre **deitado, na horizontal**: em pé aparece o aviso
"vire o celular", e o botão "Tela cheia na horizontal" trava a tela onde o aparelho deixa). Também instala como app e
funciona sem internet, sem nenhuma
biblioteca de fora. Começa no modo escuro; tem modo claro, sons, música, três níveis de animação e **modo leve**
para celulares fracos.

## Como jogar

| Onde | O quê |
|---|---|
| **No PC** | dois cliques em `INICIAR_PC.bat` (abre o jogo em `http://127.0.0.1:8770`). Sem Python, abre o `index.html` direto. |
| **No celular / internet** | publique a pasta no GitHub Pages (Settings → Pages → branch `main`, pasta `/`) e abra o link. No celular, "Adicionar à tela inicial" instala o jogo e ele passa a funcionar sem internet. |
| **Sem servidor** | abrir `index.html` direto funciona (o catálogo vem de `dados/catalogo.js`), só não fica disponível sem internet. |

## Regras

1. **Começo (mini tutorial, tela Bancada):** só existem as 3 primárias do catálogo: **Vermelho Puro** (VRM-00,
   ação), **Azul Puro** (AZL-00, referência) e **Amarelo Puro** (AML-00, distinção). Toque nelas para pôr cópias
   na fila e toque em **Fundir**.
2. **Desbloqueio (uma única vez):** juntar **as 3 primárias de uma vez, em qualquer ordem**, abre a tela
   **Desbloqueado: Branco e Preto**. A partir daí a tela muda para sempre para o **Tabuleiro** de anéis.
3. **Fundir:** só itens da **faixa 1** (cores). Junta as cores pela álgebra do catálogo: Vermelho + Azul = Roxo Puro,
   Vermelho + Amarelo = Laranja Puro, Azul + Amarelo = Verde Puro, Branco + Preto = Cinza Puro, 2 Vermelho + 1 Branco
   = Vermelho Branco 3 (a proporção escolhe a variante). Cores iguais não fazem cor nova.
4. **Evoluir:** aparece depois do desbloqueio. Aceita itens de **várias faixas misturadas** e o resultado é sempre a
   **faixa seguinte à maior** da fila (faixa k = cápsula com pelo menos um item de k−1 e quaisquer inferiores).
   **A ordem da fila muda o resultado.** O máximo é a faixa 30 (Sistema Autônomo).
5. **Com qualquer item da faixa 2 ou acima na fila, o Fundir desliga e só o Evoluir fica ligado.**
6. **Resultado da combinação:** cada descoberta abre a tela de resultado com o selo **CANÔNICO** (o item existe no
   catálogo do Nerael) ou **NOVA DESCOBERTA** (não existe no catálogo; o jogo cria o nome e a cor).
7. **Tabuleiro:** as bolinhas só aparecem quando você as cria. Cada uma nasce no centro e vai sozinha para o anel da
   sua faixa, no ângulo da sua cor (vermelho em cima), afastando-se das vizinhas. Arraste para mover, use a roda ou a
   pinça para zoom, «» para girar. Toque numa bolinha para ver os detalhes; toque duas vezes para pôr na fila.

### Pontuação

| Jogada | Pontos (XP) |
|---|---|
| Descoberta canônica | 20 × faixa |
| Nova descoberta (fora do catálogo) | 35 × faixa |
| Receita nova para um item que você já tem | 5 × faixa |
| Repetir uma receita | 1 (não dá para "farmar") |
| Primeira descoberta de um anel novo | + 40 × faixa |
| Sequência de descobertas seguidas | multiplica até × 2 |
| Desbloqueio de Branco e Preto | 150 |

O nível do jogador sobe com o XP; cada nível pede 25% a mais que o anterior (100, 125, 156…).

### Painel de detalhes

- **Pulso cognitivo (Hz):** média geométrica das frequências das cores-base que formam o item (Azul 7,83 Hz,
  Amarelo 10,5, Vermelho 14,1, Branco 40, Preto 2,5); sobe meio tom por faixa.
- **Cor matemática:** quanto de (Vermelho; Amarelo; Azul) forma o item, mais branco (B) e preto (P).
- **Número matemático:** cada cor-base é um primo (Vermelho 2, Amarelo 3, Azul 5, Branco 7, Preto 11) e cada fusão é
  o produto dos pais (Roxo = 10). Como a fatoração é única, dá para decompor de volta. Da faixa 2 em diante o produto
  é guardado módulo o primo 2^61−1, para não crescer sem fim.

## De onde vêm os dados

`dados/catalogo.json` é gerado por `ferramentas/gerar_catalogo.py` **só lendo** o catálogo real do Nerael:

- `NERAEL_CATALOGO_MESTRE_CONSOLIDADO_2026-09-29.json`: taxonomia oficial de 30 níveis, os **1.000 átomos de cor**
  (HEX, pais, proporção, núcleo cognitivo e função) e as 445 estruturas validadas;
- `NERAEL_CATALOGO_VIVO.xlsx`: componentes das faixas N2 a N30 (nome repetido entra uma vez só, com o número de
  cópias). As faixas N24 a N27, N29 e N30 não têm nada no catálogo: tudo o que nasce nelas é nova descoberta.

Nenhum item do catálogo foi inventado. As novas descobertas recebem nome gerado pelo jogo e ficam marcadas como novas.

## Visual

As telas reproduzem as 16 imagens do desafio "jogo esferas" (8 telas, cada uma no escuro e no claro):

- **Esferas:** desenhadas pelo esquema do *Editor de Esfera V3* do CIS (`esfera_v3.py`), com os parâmetros que o
  próprio CIS **mediu nas imagens**: Vermelho, Azul e Amarelo na tela Bancada; Branco e Preto na tela Desbloqueado.
  Toda outra cor herda o perfil de luz medido, girado para o seu matiz.
- **Símbolos:** os das 30 faixas da taxonomia (átomo, estrela, três círculos, setas em ciclo, cubo, chave…). Onde as
  imagens tinham letras (P, D, T), vale o símbolo do catálogo, como pedido.
- **Fundos:** as laterais (galáxias, planetas, nuvens, rochas) recortadas das próprias imagens; no modo claro, nuvens
  geradas pelo gerador de nuvens do CIS (`nuvens.py`) e planetas recortados do tabuleiro claro. Script:
  `ferramentas/gerar_fundos.py` (cada imagem sai em versão normal e versão leve).

## Aprendizado

O jogo tem um **aprendizado de máquina próprio** (`js/aprendizado.js`): um modelo de recompensa por par de itens que
aprende, a cada jogada, quais combinações você tenta e quais deram descoberta. O botão de **dica** (💡) usa esse
modelo para sugerir o par ainda não tentado com maior valor esperado. O formato lembra o do Nerael (nós, ligações com
peso, usos, sucessos, falhas, energia), mas **este aprendizado é só do jogo e não vai para o cérebro do Nerael**.
Fica no próprio aparelho e pode ser exportado em Configurações.

## Peso e celulares fracos

- **Modo leve automático** (pode ligar ou desligar em Configurações): liga sozinho em aparelho com pouca memória,
  celular de 4 núcleos ou menos, economia de dados ou "reduzir movimento". Tira os desfoques das esferas, as órbitas,
  as partículas e o céu animado, usa imagens com metade do tamanho e desenha o tabuleiro em 1x.
- **Carregamento:** tela com barra de progresso; o catálogo (≈700 KB, ≈150 KB comprimido no GitHub Pages) chega uma
  vez e fica guardado no aparelho pelo service worker.
- **Tabuleiro em canvas** com bolinhas pré-desenhadas (sprites), desenho só quando algo muda e no máximo 2x de
  resolução. A grade do catálogo usa esferas sem camadas de desfoque e mostra 60 por vez.

## Estrutura

```
index.html              as 8 telas
css/jogo.css            visual (escuro, claro, celular em pé)
js/algebra.js           regras: fundir, evoluir, desbloqueio, números, pontuação (lógica pura, testável no Node)
js/esfera.js            esfera V3 do CIS + versões média e leve + sprites do tabuleiro
js/simbolos.js          símbolos das 30 faixas
js/tabuleiro.js         tabuleiro de anéis (canvas)
js/sons.js              sons e música sintetizados (Web Audio, nenhum arquivo de som)
js/aprendizado.js       aprendizado de máquina das dicas (só do jogo)
js/jogo.js              telas, estado, salvamento, configurações
dados/                  catálogo gerado (json + cópia em js para abrir sem servidor)
img/                    fundos (normal e _leve) e ícone
sw.js, manifest.webmanifest   app instalável e offline
ferramentas/            gerar_catalogo.py, gerar_fundos.py, servidor_pc.py
testes/                 bancada_ataque.mjs, estresse_navegador.mjs, prints.mjs, cdp.mjs
```

## Testes

```bash
node testes/bancada_ataque.mjs 200000      # regras, pontuação, ataques e 200 mil combinações
python ferramentas/servidor_pc.py 8770 --sem-navegador   # em outra janela
node testes/estresse_navegador.mjs         # 3.000 ações no jogo real, save malicioso, quadros por segundo
node testes/prints.mjs                     # fotos de todas as telas (PC e celular, claro e escuro, leve)
```

Os testes de navegador usam o Microsoft Edge do Windows em modo invisível (headless), sem instalar nada.

## Ao publicar uma versão nova

Suba a `VERSAO` em `sw.js` para os celulares que já instalaram o jogo pegarem os arquivos novos.

## Autoria

Jogo pedido e desenhado pelo doug (telas, regras e catálogo do Nerael). Código escrito por Claude em 16/11/2026.

## Celular: sempre na horizontal

- Com o celular em pé, o jogo mostra a tela **"Vire o celular"** e não deixa jogar até deitar o aparelho.
- O botão **Tela cheia na horizontal** (e o botão Iniciar Jornada) entram em tela cheia e travam a tela deitada no
  Android/Chrome. Com o jogo instalado na tela inicial, ele já abre deitado (`"orientation": "landscape"` no manifesto).
- No iPhone o Safari não deixa um site travar a rotação: lá vale o aviso para virar o aparelho.

## Um jogo só para PC e celular

O mesmo link (ou a mesma pasta baixada) serve para tudo. O jogo percebe sozinho onde está:

| Abriu em | O que acontece |
|---|---|
| Computador (navegador) | **Modo computador**: telas 16:9 como nas imagens, mouse, roda para zoom, atalhos (+, −, Enter, Esc). |
| Celular ou tablet | **Modo celular**: sempre deitado, toque, pinça para zoom, letra um pouco maior, tela cheia. |
| Pasta baixada do GitHub | Dois cliques em `INICIAR_PC.bat` (precisa de Python) ou em `index.html` (sem Python). |

**Carregamento:** enquanto a esfera do jogo gira, ele mede o aparelho (quadros por segundo), carrega o catálogo e as
imagens do fundo, e só então abre. Se o aparelho for lento (PC ou celular), o **modo leve** liga sozinho; dá para
forçar ligado ou desligado em Configurações.

## Visual: a imagem original é a tela

Desde 17/11 as telas seguem o padrão da página 1 que o doug fez no CIS:

- **Tela inicial:** a própria página do doug (pasta `telas/inicio`), sem mudança no desenho; os botões abrem o jogo.
- **Demais telas:** a imagem original de cada tela é o fundo (`img/placas`, gerado por `ferramentas/gerar_placas.py`,
  que só apaga o que o jogo desenha por cima). Por cima vai só o que muda ou é clicável, no lugar exato da imagem
  (`js/placas.js` e `css/placas.css`).
- **Tema claro:** o tabuleiro usa a imagem clara grande; as outras telas claras usam o desenho anterior até existirem
  versões claras das imagens em 1672 px.
