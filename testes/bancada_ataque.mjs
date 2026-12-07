// Bancada de ataque e estresse da LÓGICA do jogo (álgebra, regras de fundir/evoluir, pontuação).
// Uso: node testes/bancada_ataque.mjs [quantidade_de_combinacoes]   (padrão 200.000)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const A = require('../js/algebra.js');
const cat = require('../dados/catalogo.json');
const N = +process.argv[2] || 200000;
const m = new A.Motor(cat);
const res = []; let falhas = 0;
function ok(nome, cond, extra) { res.push({ nome, ok: !!cond, extra: extra || '' }); if (!cond) { falhas++; console.log('FALHOU:', nome, extra || ''); } }
const I = (id) => m.itemAtomo(id);
const V = I('VRM-00'), Z = I('AZL-00'), M = I('AML-00'), B = I('BRC-00'), P = I('PRT-00');

// ---------- 1. regras do doug ----------
ok('Vermelho + Azul = Roxo Puro (catálogo)', m.fundir([V, Z]).item.id === 'RXO-00');
// 01/12: regra opcional "a ordem da fila escolhe entre cópias de receita" (desligada por padrão)
{ const m2 = new A.Motor(cat); m2.ordemCopias = true;
  const ard = m2.itemAtomo('ARD-00'), brc = m2.itemAtomo('BRC-00');
  const ids = new Set(); [[ard, brc], [brc, ard], [ard, ard, brc, brc], [brc, brc, ard, ard], [ard, brc, ard, brc], [brc, ard, brc, ard], [ard, brc, brc, ard], [brc, ard, ard, brc]].forEach((f) => ids.add(m2.fundir(f).item.id));
  ok('Ordem da fila (opcional): ordens diferentes dão cópias diferentes da mesma receita', ids.size >= 6, [...ids].join(','));
  ok('Ordem da fila (opcional): a ordem crescente dá a mesma cor de sempre', m2.fundir([V, Z]).item.id === 'RXO-00' && m2.fundir([ard, brc]).item.id === m.fundir([ard, brc]).item.id);
  ok('Ordem da fila desligada (padrão): a ordem não muda o Fundir', m.fundir([brc, ard]).item.id === m.fundir([ard, brc]).item.id); }
ok('Vermelho + Amarelo = Laranja Puro', m.fundir([V, M]).item.id === 'LRJ-00');
ok('Azul + Amarelo = Verde Puro', m.fundir([Z, M]).item.id === 'VRD-00');
ok('Ordem não muda o Fundir (Azul + Vermelho = Roxo)', m.fundir([Z, V]).item.id === 'RXO-00');
const perms = [[V, Z, M], [V, M, Z], [Z, V, M], [Z, M, V], [M, V, Z], [M, Z, V]];
ok('As 3 primárias de uma vez, em qualquer das 6 ordens, desbloqueiam', perms.every((p) => m.ehDesbloqueio(p.map((x) => x.id))));
ok('3 primárias + mais uma NÃO desbloqueia', !m.ehDesbloqueio(['VRM-00', 'AZL-00', 'AML-00', 'VRM-00']));
ok('Duas iguais + uma NÃO desbloqueia', !m.ehDesbloqueio(['VRM-00', 'VRM-00', 'AZL-00']));
ok('Só 2 primárias NÃO desbloqueia', !m.ehDesbloqueio(['VRM-00', 'AZL-00']));
ok('Cores iguais não fundem (erro explicado)', !!m.fundir([V, V]).erro);
ok('Branco + Preto = Cinza Puro (pela geometria da cor)', m.fundir([B, P]).item.id === 'CZ-00');
ok('Proporção escolhe a variante: 2 Vermelho + 1 Branco = Vermelho Branco 3 (70/30)', m.fundir([V, V, B]).item.id === 'VB-03');
const n2 = m.evoluir([V, Z]).item;
ok('Evoluir de faixa 1 dá faixa 2', n2.nivel === 2);
ok('Fundir desliga com item da faixa 2 na fila', !m.podeFundir([n2, V]) && !!m.fundir([n2, V]).erro);
ok('Evoluir aceita faixas misturadas (2 + 1)', m.podeEvoluir([n2, V]) && m.evoluir([n2, V]).item.nivel === 3);
ok('Evoluir: resultado = maior faixa + 1 (5 + 1 + 2 → 6)', m.evoluir([{ ...n2, nivel: 5 }, V, n2]).item.nivel === 6);
ok('A ordem muda o Evoluir (assinaturas diferentes)', m.evoluir([V, Z]).assinatura !== m.evoluir([Z, V]).assinatura);
ok('Mesma fila dá sempre o mesmo resultado (determinístico)', m.evoluir([V, Z, M]).item.id === m.evoluir([V, Z, M]).item.id);
ok('Não passa da faixa 30', !m.podeEvoluir([{ ...n2, nivel: 30 }, V]));
ok('Faixa 29 + algo → 30', m.evoluir([{ ...n2, nivel: 29 }, V]).item.nivel === 30);
for (const n of [24, 25, 26, 27, 29, 30]) ok('Faixa ' + n + ' não tem nada no catálogo → sempre nova descoberta', m.evoluir([{ ...n2, nivel: n - 1, id: 'x' + n }, V]).canonico === false);
ok('Pelo menos 2 itens para fundir e evoluir', !m.podeFundir([V]) && !m.podeEvoluir([V]));
ok('Fila máxima de 7', !m.podeEvoluir(new Array(8).fill(V)));
ok('Número matemático: Vermelho=2, Amarelo=3, Azul=5, Roxo=10', V.numero === '2' && M.numero === '3' && Z.numero === '5' && I('RXO-00').numero === '10');
ok('Cor matemática do Azul = (0; 0; 1)', m.vetorTexto(Z.vetor) === '(0; 0; 1)');

// ---------- 2. pontuação ----------
const p1 = A.pontos({ nivel: 1, canonico: true, itemNovo: true, receitaNova: true, sequencia: 1 });
const p2 = A.pontos({ nivel: 5, canonico: true, itemNovo: true, receitaNova: true, sequencia: 1 });
const p3 = A.pontos({ nivel: 5, canonico: false, itemNovo: true, receitaNova: true, sequencia: 1 });
const rep = A.pontos({ nivel: 5, repetida: true });
ok('Pontos sobem com a faixa', p2 > p1, p1 + ' < ' + p2);
ok('Nova descoberta (fora do catálogo) vale mais que canônica', p3 > p2);
ok('Repetir vale quase nada (sem farmar)', rep <= 2);
ok('Sequência multiplica até no máximo 2x', A.pontos({ nivel: 3, canonico: true, itemNovo: true, receitaNova: true, sequencia: 99 }) === 2 * 60);
ok('Curva de nível cresce 25% por nível', A.xpProximo(2) === 125 && A.xpProximo(1) === 100);

// ---------- 3. ataque: entradas ruins não derrubam ----------
const ruins = [null, undefined, {}, { id: '__proto__', nivel: 1 }, { id: '<img src=x onerror=alert(1)>', nivel: 1, hex: 'javascript:' }, { id: 'a', nivel: 'abc' }, { id: 'b', nivel: -5 }, { id: 'c', nivel: 1e9 }, { id: 'd', nivel: NaN }];
let quebrou = 0;
for (const r of ruins) for (const outro of [V, n2]) {
  try { m.fundir([r, outro]); m.evoluir([r, outro]); m.podeFundir([r]); m.podeEvoluir([outro, r]); } catch (e) { quebrou++; }
}
ok('Itens inválidos na fila não derrubam o motor (' + ruins.length * 2 + ' ataques)', quebrou === 0, quebrou + ' quebras');
try { m.fundir(null); m.evoluir(undefined); m.fundir('VRM'); m.evoluir(new Array(1e5).fill(V)); ok('Fila nula / texto / 100 mil itens não derrubam', true); } catch (e) { ok('Fila nula / texto / 100 mil itens não derrubam', false, e.message); }
ok('Item com nível inválido não evolui', !m.podeEvoluir([{ id: 'a', nivel: 'abc' }, V]));
const motorVazio = new A.Motor({});
try { motorVazio.evoluir([V, Z]); motorVazio.fundir([V, Z]); ok('Catálogo vazio não derruba (tudo vira novo)', motorVazio.evoluir([V, Z]).canonico === false); } catch (e) { ok('Catálogo vazio não derruba', false, e.message); }

// ---------- 4. estresse: N combinações aleatórias jogando de verdade ----------
let des = new Map([[V.id, V], [Z.id, Z], [M.id, M], [B.id, B], [P.id, P]]), rec = new Set(), erros = 0, invalidos = 0, maxN = 1, canon = 0, novos = 0, t0 = Date.now();
let semente = 12345; const rnd = () => (semente = (semente * 1103515245 + 12345) >>> 0) / 4294967296;
for (let i = 0; i < N; i++) {
  const L = [...des.values()], k = 2 + Math.floor(rnd() * 3), fila = [];
  for (let j = 0; j < k; j++) fila.push(L[Math.floor(rnd() * L.length)]);
  const ac = m.podeFundir(fila) && rnd() < 0.5 ? 'fundir' : 'evoluir';
  let r;
  try { r = ac === 'fundir' ? m.fundir(fila) : m.evoluir(fila); } catch (e) { erros++; continue; }
  if (r.erro) continue;
  const it = r.item;
  if (!/^#[0-9A-F]{6}$/.test(it.hex) || !(it.nivel >= 1 && it.nivel <= 30) || !/^\d+$/.test(it.numero) || !isFinite(it.pulso) || !it.nome) invalidos++;
  const maxF = Math.max(...fila.map((x) => x.nivel));
  if (ac === 'evoluir' && it.nivel !== Math.min(30, maxF + 1)) invalidos++;
  if (ac === 'fundir' && it.nivel !== 1) invalidos++;
  if (!des.has(it.id)) { des.set(it.id, it); r.canonico ? canon++ : novos++; }
  rec.add(r.assinatura); maxN = Math.max(maxN, it.nivel);
  if (des.size > 6000) { // não deixa a lista crescer sem fim: guarda uma amostra por faixa
    const porN = {}; des = new Map([...des].filter(([k, v]) => ((porN[v.nivel] = (porN[v.nivel] || 0) + 1) <= 200)));
  }
}
const seg = (Date.now() - t0) / 1000;
ok(N.toLocaleString('pt-BR') + ' combinações aleatórias sem nenhuma exceção', erros === 0, erros + ' exceções');
ok('Nenhum resultado inválido (cor, faixa, número, pulso, faixa do Evoluir/Fundir)', invalidos === 0, invalidos + ' inválidos');
ok('Chegou até a faixa 30', maxN === 30, 'máx ' + maxN);
ok('Velocidade: mais de 20 mil combinações por segundo', N / seg > 20000, Math.round(N / seg) + '/s');

// alcance das cores a partir das 5 cores-base (só o fecho da álgebra)
const tem = new Set(['VRM-00', 'AZL-00', 'AML-00', 'BRC-00', 'PRT-00', 'CZ-00']); let mud = true;
while (mud) { mud = false; for (const a of Object.values(m.atomos)) if (!tem.has(a.id) && a.pais.length && a.pais.every((p) => tem.has(p))) { tem.add(a.id); mud = true; } }

const resumo = { quando: new Date().toISOString(), combinacoes: N, segundos: seg, por_segundo: Math.round(N / seg), canonicos_descobertos: canon, novos_descobertos: novos, receitas: rec.size,
  faixa_maxima: maxN, cores_alcancaveis: tem.size + ' de ' + Object.keys(m.atomos).length, testes: res.length, falhas, resultados: res };
writeFileSync(new URL('./resultado_bancada.json', import.meta.url), JSON.stringify(resumo, null, 1));
console.log(`\n${res.length - falhas}/${res.length} testes passaram · ${N.toLocaleString('pt-BR')} combinações em ${seg.toFixed(1)} s · ${canon} canônicos + ${novos} novos · faixa máx ${maxN} · cores alcançáveis ${tem.size}/1000`);
process.exit(falhas ? 1 : 0);
