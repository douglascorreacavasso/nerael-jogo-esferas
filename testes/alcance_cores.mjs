// Quais das 1.000 cores do catálogo o jogador alcança DE VERDADE, só pelo Fundir (com a escolha de proporção do jogo).
// Para cada cor: tenta todas as quantidades dos pais (cada pai 1..6, fila até 7) e vê se o Fundir devolve ela.
// Uso: node testes/alcance_cores.mjs   → testes/resultado_alcance_cores.json  (ORDEM=1 → resultado_alcance_cores_ordem.json)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const A = require('../js/algebra.js'); const cat = require('../dados/catalogo.json');
const m = new A.Motor(cat);
// ORDEM=1: liga a regra opcional "a ordem da fila escolhe entre cópias de receita" e tenta várias ordens da mesma fila
const ORDEM = process.env.ORDEM === '1'; if (ORDEM) m.ordemCopias = true;
const ordens = (f) => { if (!ORDEM) return [f]; const out = [], vis = new Set();
  (function rec(pre, resto) { if (!resto.length) { const k = pre.map((x) => x.id).join('>'); if (!vis.has(k)) { vis.add(k); out.push(pre); } return; }
    const usados = new Set(); resto.forEach((x, i) => { if (usados.has(x.id)) return; usados.add(x.id); rec(pre.concat([x]), resto.slice(0, i).concat(resto.slice(i + 1))); }); })([], f);
  return out; };
const tem = new Map(); ['VRM-00', 'AZL-00', 'AML-00', 'BRC-00', 'PRT-00'].forEach((id) => tem.set(id, 'início'));
function contagens(k, max) { const out = []; const v = new Array(k).fill(1);
  (function rec(i, soma) { if (i === k) { out.push(v.slice()); return; } for (let c = 1; soma + c + (k - i - 1) <= max; c++) { v[i] = c; rec(i + 1, soma + c); } })(0, 0); return out; }
let mudou = true, volta = 0;
while (mudou) { mudou = false; volta++;
  // misturas soltas entre cores já alcançadas também podem cair numa cor sem pais (pela geometria da cor)
  for (const a of Object.values(m.atomos)) {
    if (tem.has(a.id) || !a.pais.length || !a.pais.every((p) => tem.has(p))) continue;
    const uniq = [...new Set(a.pais)];
    for (const cs of contagens(uniq.length, 7)) {
      const fila = []; uniq.forEach((p, i) => { for (let j = 0; j < cs[i]; j++) fila.push(m.itemAtomo(p)); });
      let achou = false;
      for (const f of ordens(fila)) {
        const r = m.fundir(f);
        if (r.item && r.item.id === a.id) { tem.set(a.id, uniq.map((p, i) => cs[i] + '×' + p).join(' + ') + (ORDEM ? ' [ordem ' + f.map((x) => x.id.slice(0, 3)).join('>') + ']' : '')); mudou = true; achou = true; break; }
        if (r.item && !tem.has(r.item.id) && m.atomos[r.item.id]) { tem.set(r.item.id, uniq.map((p, i) => cs[i] + '×' + p).join(' + ') + ' (de passagem)'); mudou = true; }
      }
      if (achou) break;
    }
  }
}
// 2ª forma: força numérica — juntar duas cores já alcançadas cuja mistura das forças é a cor que falta
const K = ['VRM-00', 'AML-00', 'AZL-00', 'BRC-00', 'PRT-00'];
const vet = (id) => { const w = m.vetorAtomo(id); const t = K.reduce((s, k) => s + (w[k] || 0), 0) || 1; return K.map((k) => (w[k] || 0) / t); };
mudou = true;
while (mudou) { mudou = false;
  const alc = [...tem.keys()].filter((id) => m.atomos[id]);
  for (const a of Object.values(m.atomos)) {
    if (tem.has(a.id) || !a.pais.length) continue;
    const va = vet(a.id);
    const viz = alc.map((id) => [id, vet(id).reduce((s, x, i) => s + Math.abs(x - va[i]), 0)]).sort((x, y) => x[1] - y[1]).slice(0, 14).map((x) => x[0]);
    achou: for (let i = 0; i < viz.length; i++) for (let j = i + 1; j < viz.length; j++) for (let ci = 1; ci <= 3; ci++) for (let cj = 1; cj <= 3; cj++) {
      const fila = []; for (let q = 0; q < ci; q++) fila.push(m.itemAtomo(viz[i])); for (let q = 0; q < cj; q++) fila.push(m.itemAtomo(viz[j]));
      const r = m.fundir(fila);
      if (r.item && m.atomos[r.item.id] && !tem.has(r.item.id)) { tem.set(r.item.id, ci + '×' + viz[i] + ' + ' + cj + '×' + viz[j] + ' (força)'); mudou = true; if (r.item.id === a.id) break achou; }
    }
  }
}
const falta = Object.values(m.atomos).filter((a) => !tem.has(a.id));
const motivo = (a) => {
  if (!a.pais.length) return 'sem pais no catálogo';
  if (a.pais.some((p) => !m.atomos[p])) return 'pai que não existe no catálogo';
  if (!a.pais.every((p) => tem.has(p))) return 'depende de outra cor que também falta';
  const irmas = (m.porPais[[...new Set(a.pais)].sort().join('+')] || []).filter((x) => x.id !== a.id && tem.has(x.id)).map((x) => x.id);
  return 'mesmos pais e mesma proporção de outra cor do catálogo' + (irmas.length ? ' (' + irmas.slice(0, 3).join(', ') + ')' : '');
};
const por = {}; falta.forEach((a) => { const k = motivo(a).replace(/ \(.*\)$/, ''); (por[k] = por[k] || []).push(a.id + ' ' + a.nome + ' [' + motivo(a) + ']'); });
writeFileSync(new URL('./' + (process.env.ORDEM === '1' ? 'resultado_alcance_cores_ordem.json' : 'resultado_alcance_cores.json') + '', import.meta.url), JSON.stringify({ alcancadas: tem.size, total: Object.keys(m.atomos).length, voltas: volta, faltam: por }, null, 1));
console.log('alcançadas', tem.size, 'de', Object.keys(m.atomos).length); for (const k in por) console.log(' ', por[k].length, k);
