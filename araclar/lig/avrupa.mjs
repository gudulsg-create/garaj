// Avrupa kupalarındaki bot kulüpler: ESPN kadrolarından src/oyunlar/lig/avrupa.js üretir; armaları arma.js çizer.
// Kullanım: node araclar/lig/avrupa.mjs <önbellek klasörü>. Düzeyler Garaj Ligi'nin kendi puanıdır.
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { oku, stat } from './espn.mjs';
import { KULUP } from './avrupa-kulup.mjs';

const LIG = { sl: 'uefa.champions', al: 'uefa.europa', kl: 'uefa.europa.conf' }; const MV = { G: 'K', D: 'D', M: 'O', F: 'F' }; const HEDEF = { K: 2, D: 6, O: 6, F: 4 };
const klasor = process.argv[2]; const cikti = []; const yer = dirname(fileURLToPath(import.meta.url));
for (const [kupa, l] of Object.entries(KULUP)) for (const { id, ad, kisa, a, b, duzey } of l) {
  const j = oku(klasor, `avr-${id}`, `${LIG[kupa]}/teams/${id}/roster`); const R = j.athletes.filter((x) => x.jersey && MV[x.position?.abbreviation]).map((x) => ({ no: Number(x.jersey), ad: x.displayName, mv: MV[x.position.abbreviation], yas: x.age ?? 0, mac: stat(x, 'appearances'), gol: stat(x, 'totalGoals'), asist: stat(x, 'goalAssists') })).sort((x, y) => y.mac - x.mac || y.gol - x.gol || x.no - y.no);
  const no = new Set(); const sec = Object.entries(HEDEF).flatMap(([m, n]) => R.filter((x) => x.mv === m && !no.has(x.no)).slice(0, n).map((x) => { no.add(x.no); return x; })); for (const x of R) if (sec.length < 18 && x.mv !== 'K' && !no.has(x.no)) { no.add(x.no); sec.push(x); }
  if (sec.length < 18 || sec.filter((x) => x.mv === 'K').length < 2 || sec.filter((x) => x.mv === 'D').length < 5) console.log('eksik kadro', ad, sec.length);
  cikti.push(`{ id: 'e${id}', kupa: '${kupa}', ad: ${JSON.stringify(ad)}, kisa: '${kisa}', renk: ['${a}', '${b}'], duzey: ${duzey}, k: ${JSON.stringify(sec.map((x) => [x.no, x.ad, x.mv, x.yas || '', x.mac, x.gol, x.asist].join('|')).join('\n'))} },`);
}
writeFileSync(join(yer, '../../src/oyunlar/lig/avrupa.js'), `// Garaj Ligi — Avrupa kupalarının bot kulüpleri. araclar/lig/avrupa.mjs üretir (ESPN kadroları, 2026-27); elle düzenleme.\nexport const AVRUPA_HAM = [\n${cikti.join('\n')}\n];\n`);
console.log(cikti.length, 'kulüp');
