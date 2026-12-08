# Portal Cósmico — arte exata e regressão do catálogo (v1.14.3)

A referência escolhida foi copiada byte por byte para `img/portal_exato.webp` (1672 × 941). O logo, as quatro esferas, o portal, a galáxia e as nebulosas não foram redesenhados. A proporção é preservada em todas as telas; dispositivos com proporção diferente recebem margens escuras para não cortar a arte. O trilho e o plasma são recortes da própria referência. A região interna da barra é substituída para refletir o progresso real, e o status técnico é exibido discretamente no rodapé. As posições das esferas são fixas na arte; brilhos pulsantes em máscaras, partículas orbitais e fluxo luminoso animado na barra são sobrepostos. As animações respeitam movimento reduzido e o modo leve. O código original de pré-carga e transição é mantido.

## Catálogo
- O catálogo original possui 1.000 átomos com IDs e nomes únicos. Sete pares têm HEX idêntico, mas conceitos distintos; não foram apagados.
- O nome antigo `Laranja Vivo 5x` descrevia só o matiz, tom e quantidade de componentes. Receitas diferentes podiam ter a mesma legenda. Novas cores incluem HEX e impressão digital da receita, e cada cartão informa HEX e código. Descobertas antigas são distinguidas na apresentação, sem apagar o progresso salvo.
- IDs novos usam duas impressões digitais de 32 bits, em vez de 24 bits truncados. A mesma receita já salva reaproveita sua descoberta anterior, quando aplicável.
- Selecionar um cartão não adiciona cópias; o botão explícito Adicionar à fila controla a quantidade. A fusão de itens exclusivamente iguais continua rejeitada. Misturas 2:1, 3:2 etc. e a evolução original, inclusive de peças iguais após desbloqueio, continuam permitidas.
- Foi restaurada a ordem de descobertas ao importar/reabrir a partida.

## Testes novos
`node testes/regressao_catalogo_portal.mjs` executa 100.000 fusões determinísticas, incluindo laranja, quantidades repetidas e ordens invertidas. `node testes/bancada_ataque.mjs 20000` executa a bancada original. Os resultados JSON correspondentes estão na pasta testes. O teste de interface em Chromium foi feito com os scripts, estilos e catálogo incorporados no documento porque a navegação HTTP foi bloqueada pela política do ambiente. Foram exercitados início, catálogo, seleção repetida, adição explícita, transferência da fila e fusão. O teste visual independente verificou quatro níveis de progresso em quatro dimensões. Não equivale à validação integral da rede, do cache offline, do celular físico ou do FPS.
