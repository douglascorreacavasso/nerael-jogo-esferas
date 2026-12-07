// Ensaia o TESTE DO CELULAR no PC (celular emulado, deitado 844×390) contra o servidor da rede de casa
// (ferramentas/servidor_celular.py), para conferir que o teste roda sozinho, devolve o jogo salvo e manda as medidas.
// Uso: node testes/simular_teste_celular.mjs [url-do-servidor]   (padrão http://127.0.0.1:8771/)
import { abrirNavegador } from './cdp.mjs';
const BASE = process.argv[2] || 'http://127.0.0.1:8771/';
const D = new URL('./prints/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const nav = await abrirNavegador();
await nav.tamanho(844, 390, true, 2);
await nav.ir(BASE + 'index.html');
await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 60000);
const antes = await nav.js(`(function(){ __jogo.mostrar('bancada'); __jogo.porNaFila('VRM-00'); __jogo.porNaFila('AML-00'); document.getElementById('bt-fundir-b').click(); return __jogo.lista().length })()`);
await nav.espera(1000);
await nav.ir(BASE + 'teste_celular.html'); await nav.espera(800); await nav.foto(D + 'celular_teste_00_entrada.png');
await nav.ir(BASE + 'index.html?teste=celular');
await nav.esperar(`!!document.querySelector('.tc-painel .tc-volta')`, 300000);
await nav.espera(600); await nav.foto(D + 'celular_teste_01_fim.png');
const fim = await nav.js(`document.querySelector('.tc-painel').innerText`);
await nav.ir(BASE + 'index.html'); await nav.esperar(`window.__jogo && __jogo.tela()==='inicio'`, 60000);
const depois = await nav.js(`__jogo.lista().length`);
console.log('itens antes', antes, '· depois do teste', depois, '(tem de ser igual)');
console.log(fim.replace(/\n+/g, ' | ').slice(0, 900));
console.log('erros', nav.erros.length, nav.erros.slice(0, 4));
await nav.fechar();
