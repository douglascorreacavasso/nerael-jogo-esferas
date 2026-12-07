// Foto das configurações com "Mais opções" aberto (01/12: chave "a ordem da fila escolhe entre cores de receita igual")
// e prova no próprio jogo: com a chave ligada, Ardósia + Branco e Branco + Ardósia dão cores diferentes.
// Uso: node testes/prints_opcao_ordem.mjs [url]
import { abrirNavegador } from './cdp.mjs';
const URL0 = process.argv[2] || 'http://127.0.0.1:8770/';
const D = new URL('./prints/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const nav = await abrirNavegador();
await nav.tamanho(1600, 900);
await nav.ir(URL0);
await nav.js("localStorage.clear(); localStorage.setItem('nerael_esferas_estado_v1', JSON.stringify({config:{leve:'nao'}})); true");
await nav.ir(URL0);
await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 30000);
await nav.js(`__jogo.mostrar('config'); true`); await nav.espera(800);
await nav.js(`(function(){ var b=document.querySelector('.pl-mais-bt'); b&&b.click(); var o=document.querySelector('.pl-mais .pl-seg[data-cfg=ordemCopias] [data-v=sim]'); o&&o.click(); return true })()`);
await nav.espera(900); await nav.foto(D + 'opcao_ordem_config.png');
const r = await nav.js(`(function(){ var M=__jogo.motor(), a=M.itemAtomo('ARD-00'), b=M.itemAtomo('BRC-00');
  return { ligada: M.ordemCopias, ab: M.fundir([a,b]).item.nome, ba: M.fundir([b,a]).item.nome, aabb: M.fundir([a,a,b,b]).item.nome, abba: M.fundir([a,b,b,a]).item.nome, cfg: __jogo.estado().config.ordemCopias } })()`);
console.log(JSON.stringify(r), '· erros', nav.erros.length, nav.erros.slice(0, 3));
await nav.fechar();
