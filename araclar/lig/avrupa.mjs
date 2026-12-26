// Avrupa kupalarındaki bot kulüpler: ESPN kadrolarından src/oyunlar/lig/avrupa.js üretir; armaları arma.js çizer.
// Kullanım: node araclar/lig/avrupa.mjs <önbellek klasörü>. Düzeyler Garaj Ligi'nin kendi puanıdır.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { indir, oku, stat } from './espn.mjs';

// kupa: [espn kimliği, ad, kısa, renkler, düzey]
const L = {
  sl: [[86, 'Real Madrid', 'RMA', '#f4f4f4', '#c9a227', 89], [83, 'Barcelona', 'BAR', '#a50044', '#004d98', 89], [132, 'Bayern Münih', 'BAY', '#dc052d', '#ffffff', 89], [382, 'Manchester City', 'MCI', '#6cabdd', '#1c2c5b', 88], [364, 'Liverpool', 'LIV', '#c8102e', '#f6eb61', 87], [359, 'Arsenal', 'ARS', '#e20520', '#ffffff', 89], [160, 'Paris SG', 'PSG', '#004170', '#da291c', 89], [110, 'Inter', 'INT', '#0068a8', '#111111', 86], [114, 'Napoli', 'NAP', '#12a0d7', '#ffffff', 84], [1068, 'Atlético Madrid', 'ATM', '#cb3524', '#272e61', 85], [124, 'Dortmund', 'BVB', '#fde100', '#111111', 83], [104, 'Roma', 'ROM', '#8e1f2f', '#f0bc42', 83], [437, 'Porto', 'POR', '#00428c', '#ffffff', 81], [2250, 'Sporting', 'SCP', '#008057', '#ffffff', 82]],
  al: [[103, 'Milan', 'MIL', '#c8102e', '#111111', 82], [131, 'Leverkusen', 'B04', '#e32221', '#111111', 82], [111, 'Juventus', 'JUV', '#ffffff', '#111111', 82], [1929, 'Benfica', 'BEN', '#e2001a', '#ffffff', 81], [167, 'Lyon', 'OL', '#ffffff', '#1a3e8c', 80], [176, 'Marsilya', 'OM', '#ffffff', '#2faee0', 80], [256, 'Celtic', 'CEL', '#018749', '#ffffff', 76], [435, 'Olympiakos', 'OLY', '#d01729', '#ffffff', 77], [349, 'Bournemouth', 'BOU', '#da291c', '#111111', 80], [384, 'Crystal Palace', 'CRY', '#1b458f', '#c4122e', 80], [7911, 'Hoffenheim', 'TSG', '#1961b5', '#ffffff', 79], [89, 'Real Sociedad', 'RSO', '#0067b1', '#ffffff', 79], [140, 'AZ Alkmaar', 'AZ', '#db0021', '#ffffff', 76], [2790, 'Salzburg', 'RBS', '#ffffff', '#d2003c', 75], [433, 'Sparta Prag', 'SPA', '#8b1a2b', '#ffffff', 75]],
  kl: [[174, 'Monaco', 'MON', '#e63031', '#ffffff', 80], [139, 'Ajax', 'AJA', '#ffffff', '#d2122e', 77], [105, 'Atalanta', 'ATA', '#1e71b8', '#111111', 81], [331, 'Brighton', 'BHA', '#0057b8', '#ffffff', 81], [126, 'Freiburg', 'SCF', '#d1121b', '#111111', 79], [443, 'Panathinaikos', 'PAO', '#00703c', '#ffffff', 75], [2290, 'Kızılyıldız', 'KYL', '#d7141a', '#ffffff', 76], [2994, 'Braga', 'BRA', '#dc0a15', '#ffffff', 78], [909, 'Kopenhag', 'KOP', '#ffffff', '#013a81', 75], [152, 'Twente', 'TWE', '#e30613', '#ffffff', 75], [2922, 'Getafe', 'GET', '#005999', '#ffffff', 76], [3611, 'Gent', 'GNT', '#0a4ea2', '#ffffff', 74], [489, 'Hajduk Split', 'HAJ', '#ffffff', '#c8102e', 72], [572, 'Midtjylland', 'MID', '#111111', '#e4002b', 75], [22281, 'Pafos', 'PAF', '#3e8ddd', '#ffffff', 73]],
};
const LIG = { sl: 'uefa.champions', al: 'uefa.europa', kl: 'uefa.europa.conf' }; const MV = { G: 'K', D: 'D', M: 'O', F: 'F' }; const HEDEF = { K: 2, D: 6, O: 6, F: 4 };
const klasor = process.argv[2]; const cikti = []; const yer = dirname(fileURLToPath(import.meta.url));
for (const [kupa, l] of Object.entries(L)) for (const [id, ad, kisa, a, b, duzey] of l) {
  const j = oku(klasor, `avr-${id}`, `${LIG[kupa]}/teams/${id}/roster`); const R = j.athletes.filter((x) => x.jersey && MV[x.position?.abbreviation]).map((x) => ({ no: Number(x.jersey), ad: x.displayName, mv: MV[x.position.abbreviation], yas: x.age ?? 0, mac: stat(x, 'appearances'), gol: stat(x, 'totalGoals'), asist: stat(x, 'goalAssists') })).sort((x, y) => y.mac - x.mac || y.gol - x.gol || x.no - y.no);
  const no = new Set(); const sec = Object.entries(HEDEF).flatMap(([m, n]) => R.filter((x) => x.mv === m && !no.has(x.no)).slice(0, n).map((x) => { no.add(x.no); return x; })); for (const x of R) if (sec.length < 18 && x.mv !== 'K' && !no.has(x.no)) { no.add(x.no); sec.push(x); }
  if (sec.length < 18 || sec.filter((x) => x.mv === 'K').length < 2 || sec.filter((x) => x.mv === 'D').length < 5) console.log('eksik kadro', ad, sec.length);
  cikti.push(`{ id: 'e${id}', kupa: '${kupa}', ad: '${ad}', kisa: '${kisa}', renk: ['${a}', '${b}'], duzey: ${duzey}, k: ${JSON.stringify(sec.map((x) => [x.no, x.ad, x.mv, x.yas || '', x.mac, x.gol, x.asist].join('|')).join('\n'))} },`);
}
writeFileSync(join(yer, '../../src/oyunlar/lig/avrupa.js'), `// Garaj Ligi — Avrupa kupalarının bot kulüpleri. araclar/avrupa.mjs üretir (ESPN kadroları, 2026-27); elle düzenleme.\nexport const AVRUPA_HAM = [\n${cikti.join('\n')}\n];\n`);
console.log(cikti.length, 'kulüp');
