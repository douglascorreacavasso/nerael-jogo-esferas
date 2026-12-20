# Relatório da atualização de 20/12/2026 — Jogo das Esferas (NERAEL)

Repositório: `douglascorreacavasso/nerael-jogo-esferas` · Commit base: `80197c4`.

## 1. O problema que você relatou

Você fundiu **Azul + Vermelho**, a esfera nova veio, mas a tela de resultado **não dizia qual era o pulso dela** — mostrava só um texto genérico ("Resultado da integração de…"). E as fusões da faixa primária (verde, roxo, laranja e as demais secundárias) **não tinham o pulso descrito com clareza** no catálogo.

**Causa encontrada no código:** em `js/jogo.js`, a tela de resultado só mostrava `it.desc`, e os átomos do catálogo não têm esse campo — caía sempre no texto genérico. Os campos que carregam o pulso (`nucleo` e `funcao`) nunca chegavam à tela de resultado.

## 2. O que foi corrigido

### Resultado da combinação (fusão × evolução bem claros)
- Selo novo com o **tipo de combinação**: ✳ **FUSÃO — as cores se juntam numa só** ou ▲ **EVOLUÇÃO — sobe para a faixa seguinte**. Nunca mais dúvida entre os dois.
- Linha nova **"Pulso da esfera — o que ela faz · conforme o catálogo"**, com o nome do pulso (ex.: Roxo Puro → **APLICAÇÃO**) e o texto explicativo.
- Cada componente usado na fusão mostra, em letra pequena, **o pulso dele** — dá para ver a linhagem na hora (ex.: Azul Puro · pulso: referência/ancoragem + Vermelho Puro · pulso: ação/ativação).

### Catálogo reescrito (342 átomos)
- As **16 cores de fusão** da faixa primária (Verde-Amarelo/Peneira, Turquesa, Oliva, Ardósia, Azul-Ocre, Ocre-Roxo, Índigo, Âmbar-Laranja, Terracota, Coral, Malva, Carmim, Violeta, Vermelho-Laranja, Púrpura-Vermelha, Verde-Ativo) e todas as suas **variantes Aberta/Nítida/Fria/Quente** ganharam descrição completa:
  - o que o pulso faz, em linguagem direta (ex.: Índigo = "consultar a referência com aplicação — pesquisa com direção");
  - de qual fusão nasce, nomeando os pais e o pulso que cada um herdou;
  - o que a variante muda (Aberta = campo expandido pelo Branco; Nítida = precisão do Preto; Fria = eixo referencial; Quente = eixo ativo).
- Atualizado em `dados/catalogo.json` e `dados/catalogo.js` (mesmo conteúdo; campo `contagem_revisao` registra a revisão).
- Nomenclatura verificada: os nomes e códigos (N01–N30, prefixos AZL/RXO/VRD/…) foram mantidos como estão no catálogo do Nerael — nada foi renomeado, só **explicado**.

## 3. Processamento / travamento no celular

Você relatou que **o celular travava nas animações de CSS mesmo com a tela de pré-carregamento**. O jogo já tinha um "modo leve" medido só no carregamento — mas nada vigiava o jogo **depois**. Agora existe o **governador de desempenho** (`js/desempenho.js`, novo):

1. **Estimativa no carregamento:** núcleos, memória e tela marcam `perf-fraco` cedo, antes das animações grandes começarem.
2. **Medição contínua de FPS** (janelas de 2 s):
   - abaixo de **28 fps** → `perf-fraco`: remove o desfoque triplo (`drop-shadow`) dos símbolos das esferas — o filtro em três camadas era o pior vilão de CSS;
   - abaixo de **18 fps** → `perf-critico`: esferas e decorações param (reaproveita as classes `leve`/`anim-nenhuma` que o jogo já respeita);
   - acima de **45 fps** de novo → devolve a qualidade sozinho.
3. **Sem custo para quem tem aparelho bom:** nada muda até o aparelho mostrar dificuldade; as configurações do jogador continuam valendo por cima.
4. O pré-carregamento continua igual — pode demorar um pouco mais em vez de travar.

## 4. Modo Queda — ver `docs/MELHORIAS_MODO_QUEDA.md`

Implementadas (1ª rodada): **combo de junções rápidas** (×1,25 por nível), **física em passos fixos** (mesma velocidade em qualquer aparelho), **pausa em aba oculta**, **linha de limite pulsante**, **vibração ao juntar**, **render mais leve** (resolução do canvas e sombras).

Implementadas (2ª rodada, mesmo dia — concept art aprovada pelo doug): **Missão da Partida** sorteada com barra de progresso e bônus, **cometa** no céu (junções em dobro enquanto passa), **Guardião** coroado que quebra com junções próximas, **esfera de gelo** que destrava com junções vizinhas, **reação em cadeia** (a onda empurra as vizinhas e pode disparar outra junção) e **Energia Pulso** (barra + botão ⚡ que empurra a pilha), além do céu de fundo atrás do pote. Tudo sem coringa e sem tocar nas descobertas nem no XP.

## 5. Arquivos alterados

| Arquivo | Mudança |
|---|---|
| `js/jogo.js` | Resultado: selo de tipo (fusão/evolução), linha e texto do pulso, pulso nos componentes |
| `index.html` | Elementos novos no resultado + carrega `js/desempenho.js` |
| `js/desempenho.js` | **Novo** — governador de desempenho (FPS) |
| `css/jogo.css` | Estilos do selo/pulso + regras `perf-fraco`/`perf-critico` |
| `dados/catalogo.json` / `dados/catalogo.js` | Descrições ricas de 342 átomos (16 pulsos de fusão + variantes) |
| `js/telas_extra.js` | Modo Queda: combo, física fixa, pausa oculta, linha pulsante, vibração, render leve |
| `docs/MANUAL.md` | Seções 4, 7 e 10 atualizadas |
| `docs/MELHORIAS_MODO_QUEDA.md` | **Novo** — implementadas + 10 sugestões |
| `docs/RELATORIO_ATUALIZACAO_2026-12-20.md` | **Novo** — este relatório |

## 6. Como testar

1. Abra o jogo e funda **Azul + Vermelho**: o resultado deve mostrar ✳ FUSÃO, a linha "Pulso da esfera → APLICAÇÃO" (Roxo Puro) e o texto explicando a linhagem.
2. Abra o catálogo e toque em Verde Puro, Roxo Puro, Laranja Puro ou qualquer fusão — a descrição completa aparece.
3. Numa partida do Modo Queda, junte duas esferas e, em seguida, outras duas em menos de 2,5 s: os pontos aparecem com ×2.
4. Numa aba do celular, deixe o jogo aberto e troque de aplicativo: ao voltar, nada deve ter "escorrido".
5. Em aparelho fraco, as animações devem rebaixar sozinho (símbolos sem brilho triplo) e não devem mais travar o sistema.
