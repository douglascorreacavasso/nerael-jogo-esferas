# R06 · dicas verificadas do Jogo das Esferas

O projeto é o jogo `nerael-jogo-esferas`, não o Executor nem o cérebro do
NERAEL. Nenhuma transferência externa ou dado privado no ensaio. O piloto
é offline e somente escreve nos episódios normais quando o jogador realmente
combina esferas. Uma dica não coloca itens na fila, não altera XP, não cria
itens nem registra a sondagem como uma jogada.

- `index.html?dicas=r06`: dica verificada usando energia nativa.
- `index.html?dicas=r06-contexto`: compara o ranqueamento por grupos de
  episódios locais (faixa, relação cromática, operação), suavizado e com
  reserva de espaço para explorar famílias menos visitadas.
- Sem parâmetro: **rollback para a dica anterior**, sem apagar partidas.
  Ambos os modos experimentais evitam pares já usados e repetição das
  oito sugestões recentes nesta sessão. Lembrar o par sem ordem é
  conservador: uma receita invertida pode ficar de fora mesmo sendo nova.
- Examina no máximo 80 itens e faz até 12 sondagens no motor original.
  Só sugere resultado que seria novo no inventário e respeita o
  desbloqueio de evolução; se a cota não encontrar nenhum, abstém.
  O cache web só ganhou uma revisão de versão para servir os mesmos assets
  atualizados; não foi compilado nem modificado o instalador/APK.

## Prova em catálogo oficial

No Node, 400 episódios de treinamento em 11 famílias de cor foram
gerados com o motor original. A reserva usa 50 sementes novas, 13 famílias
cujos IDs não entraram no treino e inventários sintéticos do catálogo
verdadeiro. O grafo não cresce com a reserva. Resultado de descoberta
realmente nova ao seguir a dica: dica antiga **10/50**, energia verificada
**43/50**, contextual verificada **41/50**. Contextual usou 270 sondagens
contra 301 da energia; o aprendizado contextual perdeu cobertura e
**não substituiu a energia**. Todas as sugestões geradas sob verificação
corresponderam a descobertas novas; as restantes foram abstenções.

A bateria de reserva avalia apenas Fundir com dois itens de nível 1.
Testes separados exercitam bloqueios de faixa/desbloqueio e caminho de
Evoluir até nível 3 no motor real. Não há conclusão sobre populações de
jogadores, níveis altos, filas maiores ou ganhos de desempenho em celular.

    node testes/dicas_r06.cjs
    python testes/dicas_r06_browser.py /caminho/chromium evidencias/dicas-r06

## Validação de interface

A tentativa em Chromium local iniciou o código e carregou o motor/catálogo,
mas não completou o portal de carregamento no tempo do teste. O ensaio de
clique, reabertura offline e persistência por navegador **não foi
homologado**. Os testes de regras e ranking em Node foram concluídos,
usando as mesmas funções do motor de jogo e o catálogo oficial. Sem
instalador, APK ou execução em celular físico.
