// Fotos de todas as telas (escuro/claro, PC/celular, normal/leve) jogando de verdade pelos botões do jogo.
// Uso: node testes/prints.mjs [url]   (o servidor do jogo precisa estar rodando: ferramentas/servidor_pc.py)
import { abrirNavegador } from './cdp.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const URL0 = process.argv[2] || 'http://127.0.0.1:8770/';
const SAIDA = join(AQUI, 'prints');
mkdirSync(SAIDA, { recursive: true });

const APARELHOS = [
  { nome: 'pc', w: 1600, h: 900, movel: false, escala: 1 },
  { nome: 'celular-deitado', w: 844, h: 390, movel: true, escala: 2 },   // celular sempre deitado (em pé só aparece o aviso para virar)
];
const relatorio = [];

async function rodada(nav, ap, tema, leve) {
  const pref = `${tema}_${ap.nome}${leve ? '_leve' : ''}`;
  await nav.tamanho(ap.w, ap.h, ap.movel, ap.escala);
  await nav.ir(URL0);
  await nav.js(`localStorage.clear(); true`);
  await nav.ir(URL0);
  await nav.esperar(`window.__jogo && __jogo.tela() === 'inicio'`);
  await nav.js(`(function(){var e=__jogo.estado(); e.config.tema='${tema}'; e.config.leve='${leve ? 'sim' : 'nao'}'; document.querySelector('.seg[data-cfg=tema] [data-v=${tema}]').click(); document.querySelector('.seg[data-cfg=leve] [data-v=${leve ? 'sim' : 'nao'}]').click(); __jogo.mostrar('inicio', true); return true})()`);
  const f = async (n, nome) => { await nav.espera(900); const c = join(SAIDA, `${pref}_${n}_${nome}.png`); await nav.foto(c); relatorio.push(c); };
  await f('01', 'inicio');
  await nav.js(`document.querySelector('#t-inicio [data-ir=como]').click(); true`); await f('02', 'como_jogar');
  await nav.js(`__jogo.mostrar('bancada'); true`); await f('03', 'bancada_tutorial');
  await nav.js(`document.querySelector('[aria-label="Colocar Vermelho Puro na fila"]').click(); document.querySelector('[aria-label="Colocar Azul Puro na fila"]').click(); true`); await f('04', 'bancada_fila');
  await nav.js(`document.getElementById('bt-fundir-b').click(); true`); await f('05', 'resultado_roxo');
  await nav.js(`document.getElementById('bt-nova').click(); ['Amarelo','Vermelho','Azul'].forEach(function(n){document.querySelector('[aria-label="Colocar '+n+' Puro na fila"]').click()}); true`); await f('06', 'bancada_tres_primarias');
  await nav.js(`document.getElementById('bt-fundir-b').click(); true`); await nav.espera(1200); await f('07', 'desbloqueio_branco_preto');
  await nav.js(`document.getElementById('bt-ir-bancada').click(); true`); await f('08', 'tabuleiro_inicio');
  // joga 30 combinações determinísticas pelo próprio jogo
  await nav.js(`(function(){var L=function(){return __jogo.lista()}; var pares=[['VRM-00','AML-00','fundir'],['AZL-00','AML-00','fundir'],['BRC-00','PRT-00','fundir'],['VRM-00','BRC-00','fundir'],['AZL-00','PRT-00','fundir']];
    pares.forEach(function(p){__jogo.estado().fila=[]; __jogo.porNaFila(p[0]); __jogo.porNaFila(p[1]); __jogo.combinar(p[2]);});
    for(var i=0;i<26;i++){var l=L(); var a=l[(i*7)%l.length], b=l[(i*13+3)%l.length]; __jogo.estado().fila=[]; __jogo.porNaFila(a.id); __jogo.porNaFila(b.id); if(i%3==0){var c=l[(i*5+1)%l.length]; __jogo.porNaFila(c.id);} __jogo.combinar(a.nivel===1&&b.nivel===1&&i%2?'fundir':'evoluir');}
    __jogo.mostrar('tabuleiro'); return __jogo.lista().length})()`);
  await f('09', 'tabuleiro_com_aneis');
  await nav.js(`(function(){var l=__jogo.lista().filter(function(x){return x.nivel>1}); __jogo.estado().fila=[]; __jogo.porNaFila(l[0].id); __jogo.porNaFila('VRM-00'); return true})()`); await f('10', 'tabuleiro_fila_mista_so_evoluir');
  await nav.js(`document.getElementById('bt-evoluir').click(); true`); await f('11', 'resultado_evoluir');
  await nav.js(`__jogo.mostrar('catalogo'); var c=document.querySelectorAll('#cat-grade .cartao'); c[2]&&c[2].click(); true`); await f('12', 'catalogo');
  await nav.js(`__jogo.mostrar('config'); true`); await f('13', 'configuracoes');
  if (ap.movel) { await nav.js(`__jogo.mostrar('tabuleiro'); document.querySelector('#t-tabuleiro').scrollTop=9999; true`); await f('14', 'tabuleiro_detalhes_rolado'); }
}

const nav = await abrirNavegador();
try {
  const so = process.argv[3];   // 'leve' = só a rodada do modo leve
  if (so !== 'leve') for (const ap of APARELHOS) for (const tema of ['escuro', 'claro']) await rodada(nav, ap, tema, false);
  await rodada(nav, APARELHOS[1], 'escuro', true);
} finally {
  writeFileSync(join(SAIDA, 'erros_console.txt'), nav.erros.join('\n') || 'nenhum erro no console');
  await nav.fechar();
}
console.log(relatorio.length, 'fotos em', SAIDA, '| erros no console:', nav.erros.length);
nav.erros.slice(0, 10).forEach((e) => console.log('  ', e));
