# Modo Queda — melhorias (20/12/2026)

Pedido do doug: levantar uma série de sugestões de melhoria no Modo Queda — e já aplicar o que é seguro.

## Já implementadas nesta atualização

1. **Sequência (combo):** juntar esferas em menos de 2,5 s entre uma e outra multiplica os pontos (×1,25 por nível de combo, mostrado na tela como "Nome ×2, ×3…"). Recompensa ritmo e planejamento de quedas.
2. **Física em passos fixos:** a gravidade e o atrito agora são calculados em passos de ~17 ms. Num celular lento, um quadro demorado não deixa o jogo mais lento nem "afoga" as esferas — a simulação fica idêntica em qualquer aparelho.
3. **Pausa em aba oculta:** ao trocar de aplicativo ou aba, o loop para de desenhar — sem queimar bateria nem travar o celular.
4. **Linha de limite pulsante:** quando a pilha chega perto da linha tracejada, ela pulsa em vermelho — aviso justo antes do fim, em vez de derrota surpresa.
5. **Ticação no celular:** vibração curta (12 ms) ao juntar e (30 ms) ao evoluir para faixa 3+, com `navigator.vibrate`.
6. **Render mais leve em aparelho fraco:** resolução do canvas limitada (1,25× ou 1× conforme o aparelho) e sem sombra por esfera no modo crítico — o maior custo por quadro era o `shadowBlur` desenhado em cada bola.

## Sugestões para deixar o Modo Queda divertido (20/12/2026, 2ª rodada)

Pedido do doug: hoje o modo é só "soltar as bolinhas, elas ficam maiores e acabou" — chato. As sugestões abaixo **não precisam seguir as regras atuais** e **não existe coringa** (essa ideia foi descartada). O modo continua sendo uma variação à parte, uma diversidade divertida — mas com jogo de verdade dentro dele.

### A. Dentro do pote — o mundo reage
1. **Reação em cadeia:** quando duas esferas se juntam, a onda de energia empurra as vizinhas — e se essa pancada fizer outro par se tocar, a cadeia continua. Cada elo da cadeia multiplica os pontos (×2, ×3…). Transforma o "empilhar e torcer" em **construir armadilhas de reação**.
2. **Guardião (cheque de vez em quando):** a cada tantos pontos, uma esfera enorme e coroada — o **Guardião** — despenca e ocupa espaço. Ele não se junta com nada; para removê-lo, é preciso fazer junções **encostadas nele** até quebrar a coroa (tipo vida). Dá tensão e um objetivo de curto prazo.
3. **Esfera de gelo:** de vez em quando cai uma esfera congelada: ela não se junta até ser **destravada** por junções vizinhas. Cuidado onde ela cai.
4. **Cometa de evento:** um cometa cruza o céu (barra de tempo no topo); enquanto ele passa, todas as junções valem em dobro. O oposto do pânico da linha de limite: um momento de festa.
5. **Física viva:** peças ocasionais que quicam ou caem em diagonal (meteoros), e o pote treme sutilmente nas junções grandes — o mundo deixa de ser estático.

### B. Objetivo de partida — motivo para jogar "só mais uma"
6. **Missão da partida:** cada partida sorteia 1 missão ("junte 3 pares antes do cometa passar", "alcance a faixa 4 sem encostar na linha", "quebre um Guardião"). Cumprir dá bônus grande; dá **formato** à partida em vez de só sobreviver.
7. **Barra de Energia Pulso:** as junções enchem uma barra; ao completar, o jogador dispara um **Pulso** (toque no botão): uma onda que empurra a pilha para cima e para os lados — salva situações apertadas e cria cadeias de propósito. O jogador ganha uma ferramenta, não só sorte.

### C. Conexão leve com o resto do jogo — sem quebrar o "à parte"
8. **Temas de pote desbloqueáveis:** o pote muda de cenário (galáxia, oceano, vulcão, aurora) conforme a faixa máxima que o jogador já alcançou no jogo principal. É só visual: o modo continua não mexendo em XP nem em descobertas, mas dá a sensação de progresso compartilhado.
9. **Faixa em destaque no fim da partida:** tela de fim mostra a maior faixa da partida com a esfera girando em tamanho grande — o "troféu" da partida.

### D. Ritmo
10. **Frenesi:** a cada X pontos, 20 segundos em que as peças vêm em dobro e o tempo entre soltas cai pela metade — pico de adrenalina com trilha sonora acelerando.

## Por que estas
As seis da rodada anterior (combo, física fixa, pausa, linha pulsante, vibração, render leve) ficam — são base técnica. Estas novas atacam o problema real: **falta de acontecimentos**. O modo passa a ter eventos (Guardião, gelo, cometa), ferramenta (Pulso), objetivo (missão) e consequência (cadeia) — cada partida vira uma história pequena, não só uma pilha que cresce.

## Implementado na 2ª rodada (mesmo dia, 20/12/2026 — concept art aprovada pelo doug)

Entraram no jogo neste dia, no código (`js/telas_extra.js`, `index.html`, `css/jogo.css`):

- **✅ Reação em cadeia (A1):** a onda de cada junção empurra as vizinhas; o empurrão pode fazer outro par se tocar e a cadeia continua, somando combo (×1,25 por elo, mostrado em tela).
- **✅ Guardião (A2):** esfera escura coroada que não se junta com nada; cada junção perto dele quebra a coroa (3 vidas, com pips); quebrado, vale +500 e mais um vem depois.
- **✅ Gelo (A3):** de vez em quando cai uma esfera congelada; só se junta depois que uma junção vizinha destrava a casca.
- **✅ Cometa + missão "pares" (A4):** nas partidas de missão "junte N pares antes do cometa passar", o cometa cruza o céu e, enquanto passa, as junções valem em dobro.
- **✅ Missão da partida (B6):** cartão no topo do pote com a missão sorteada (pares / faixa sem encostar na linha / quebrar Guardião), barra de progresso, ✓ ou ✗, bônus de +2.000 a +2.500 pontos ao cumprir; a partida registra ✦ no histórico.
- **✅ Energia Pulso (B7):** barra vertical à esquerda do pote enche a cada junção (+14); cheia, o botão ⚡ pulsa e, ao toque, empurra a pilha para cima e para os lados.
- **✅ Céu de fundo (os "efeitos atrás" da imagem):** estrelas piscando e nebulosas à deriva atrás do pote — nebulosas só em aparelho que aguenta (modos leve/crítico mostram estrelas estáticas).

Ficam para decisão futura: **A5** (meteoros que quicam), **C8** (temas de pote), **C9** (troféu no fim) e **D10** (frenesi). Nada de coringa — descartado a pedido do doug.
