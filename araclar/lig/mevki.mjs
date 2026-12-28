// Garaj Ligi oyuncularının ayrıntılı mevkilerini üretir. Asıl mevki kulüplerin güncel kadro sayfalarından (Transfermarkt), ikinci mevkiler gerçek Süper Lig maçlarının ilk on birlerindeki yerlerden (ESPN) gelir.
// Kullanım: node araclar/lig/mevki.mjs <önbellek klasörü> <kadro dosyası: {kulüp: [[forma, ad, mevki]]}> [döküm]. Maçlarda belirgin biçimde başka yerde oynayanın asıl mevkisi maçtaki yeridir.
// Yalnız gösterimdir: oyun motoru K/D/O/F harflerini bilir. Harfiyle çelişen yer gösterilmez, yoksa ekrandaki mevki ile sahadaki güç birbirini tutmaz.
import { readFileSync, writeFileSync } from 'node:fs';
import { HAM } from '../../src/oyunlar/lig/kadro-ham.js';
import { ESPN, oku, ortak, parca } from './espn.mjs';

const [, , bellek, kadro, dokum] = process.argv; const TM = JSON.parse(readFileSync(kadro, 'utf8')); const ID = Object.fromEntries(Object.entries(ESPN).map(([k, v]) => [v, k]));
const ASIL = { Goalkeeper: 'KL', 'Centre-Back': 'STP', 'Left-Back': 'SLB', 'Right-Back': 'SĞB', 'Defensive Midfield': 'DOS', 'Central Midfield': 'MO', 'Attacking Midfield': 'OK', 'Left Midfield': 'SLK', 'Right Midfield': 'SĞK', 'Left Winger': 'SLK', 'Right Winger': 'SĞK', 'Second Striker': 'OK', 'Centre-Forward': 'SNT' };
/** Mevkinin motordaki harfi; kanat hem orta saha hem forvettir. */
const HARF = { KL: 'K', STP: 'D', SLB: 'D', SĞB: 'D', DOS: 'O', MO: 'O', OK: 'O', SLK: 'OF', SĞK: 'OF', SNT: 'F' };
/** Dizilişteki yer kodunun Garaj'daki karşılığı. */
export function cevir(dizilis, kod, bekMi) {
  const uc = /^[35]-/.test(dizilis); const [sol, sag] = [/^L|-L$/.test(kod), /^R|-R$/.test(kod)]; const kanat = sol ? 'SLK' : 'SĞK';
  if (kod === 'G') return 'KL'; if (kod.startsWith('CD')) return 'STP'; if (kod === 'LB') return 'SLB'; if (kod === 'RB') return 'SĞB'; if (kod === 'DM') return 'DOS'; if (kod === 'AM' || kod === 'RCF') return 'OK';
  if (dizilis === '4-3-3' && kod === 'CM') return 'DOS'; if (/^[LR]M$/.test(kod)) return dizilis === '4-2-3-1' || dizilis === '4-3-3' ? 'ORTA' : uc && dizilis[0] === '3' && bekMi ? (sol ? 'SLB' : 'SĞB') : kanat;
  if (kod.startsWith('CM')) return 'MO'; if (/^AM-|^[LR]F$/.test(kod)) return kanat; if (/^CF-/.test(kod)) return dizilis === '3-4-3' || dizilis === '3-4-2-1' ? kanat : 'SNT'; if (kod === 'F') return 'SNT'; if (sag || sol) throw new Error(`${dizilis} ${kod}`); return null;
}
const aylar = ['202608', '202609', '202610', '202611', '202612', '202701', '202702', '202703', '202704', '202705'].filter((a) => a <= new Date().toISOString().slice(0, 7).replace('-', '')); const oy = {}; let mac = 0;
for (const e of aylar.flatMap((a) => oku(bellek, `ay-${a}`, `tur.1/scoreboard?dates=${a}`).events ?? []).filter((x) => x.status.type.completed)) {
  mac++; for (const r of oku(bellek, `mac-${e.id}`, `tur.1/summary?event=${e.id}`).rosters ?? []) for (const p of r.roster ?? []) { const o = ((oy[ID[r.team.id]] ??= {})[p.athlete.id] ??= { ad: p.athlete.displayName, y: [] }); o.no = p.jersey; if (p.starter) o.y.push([r.formation, p.position.abbreviation]); }
}
const cikti = {}; const genel = []; const celiski = [];
for (const k of HAM) {
  cikti[k.id] = {}; const L = Object.values(oy[k.id]);
  for (const s of k.k.trim().split('\n')) {
    const [no, ad, mv] = s.split('|'); const o = L.find((x) => x.no === no && ortak(x.ad, ad)) ?? L.find((x) => ortak(x.ad, ad) >= Math.min(2, parca(ad).length)); const say = {}; for (const [d, kod] of o?.y ?? []) { const m = cevir(d, kod, mv.includes('D')); say[m] = (say[m] ?? 0) + 1; }
    const n = o?.y.length ?? 0; const t = TM[k.id].find((x) => x[0] === no && ortak(x[1], ad)) ?? TM[k.id].find((x) => ortak(x[1], ad) >= Math.min(2, parca(ad).length, parca(x[1]).length)) ?? TM[k.id].find((x) => x[0] === no && [...HARF[ASIL[x[2]]]].some((h) => mv.includes(h))) ?? null; const asil = t ? ASIL[t[2]] : null; if (t && !asil) throw new Error(t.join(' '));
    if (say.ORTA) { const m = asil === 'DOS' ? 'DOS' : 'MO'; say[m] = (say[m] ?? 0) + say.ORTA; delete say.ORTA; } // çift ön liberolu dizilişte maç sayfası ikisini ayırmaz
    const l = Object.entries(say).sort((a, b) => b[1] - a[1]); const uyar = (m) => [...HARF[m]].some((h) => mv.includes(h)); const belirgin = l[0] && l[0][1] >= 5 && l[0][1] / n >= 0.6 ? l[0][0] : null;
    const hepsi = [...new Set([belirgin ?? asil ?? l[0]?.[0], asil, ...l.filter(([, x]) => x >= 2 && x / n >= 0.2).map(([x]) => x)].filter(Boolean))]; const m = mv === 'K' ? ['KL'] : hepsi.filter(uyar).slice(0, 3); if (hepsi[0] && !uyar(hepsi[0])) celiski.push(`${k.id} ${no} ${ad} ${mv}: ${hepsi} → ${m}`);
    if (dokum) console.log(`${k.id} ${no} ${ad} ${mv} | ${t?.[2] ?? 'KADRODA YOK'} | ${l.map((x) => x.join(':')).join(' ')} | ${m.join(' ')}`); if (m.length) cikti[k.id][no] = m.join(' '); else genel.push(`${k.id} ${no} ${ad} ${mv}`);
  }
}
console.log(`${mac} maç; genel mevkiyle kalan ${genel.length}:`, genel.join(', ')); console.log(`motordaki harfle çelişen ${celiski.length}:\n ${celiski.join('\n ')}`);
if (!dokum) writeFileSync(new URL('../../src/oyunlar/lig/mevki-veri.js', import.meta.url), `// Garaj Ligi — oyuncuların ayrıntılı mevkileri (forma no → asıl mevki, sonra oynadığı öteki yerler). araclar/lig/mevki.mjs üretir (kadro sayfaları ve ${mac} gerçek maçın ilk on birleri); elle düzenleme.\nexport const MEVKI = ${JSON.stringify(cikti)};\n`);
