// Gerçek Süper Lig özetini üretir: puan durumu Garaj'ın Maç Merkezi'nden, oyuncu istatistikleri ESPN'in maç sayfalarından (18 kulübün hepsi).
// Kullanım: node araclar/lig/gercek.mjs <garaj klasörü> <önbellek klasörü>. Kart puanı kuralı Garaj'daki src/platform/oyuncu-kart.js'ten gelir.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { HAM } from '../../src/oyunlar/lig/kadro-ham.js';
import { ESPN, oku, ortak, parca, stat } from './espn.mjs';

const [, , garaj, bellek] = process.argv; const M = JSON.parse(readFileSync(join(garaj, 'data/maclar.json'), 'utf8'));
const { kartPuani } = await import(pathToFileURL(join(garaj, 'src/platform/oyuncu-kart.js')));
const TFF = { 3604: 'gs', 3590: 'bjk', 3596: 'ts', 3678: 'amed', 132: 'kocaeli', 3592: 'fb', 39: 'kasimpasa', 3665: 'ibfk', 3631: 'rize', 3688: 'goztepe', 3606: 'gencler', 3600: 'konya', 3199: 'corum', 4123: 'erzurum', 51: 'alanya', 3597: 'samsun', 3672: 'gaziantep', 3610: 'eyup' };
const puan = {}; M.puan.forEach((x, i) => { puan[TFF[x.id]] = [i + 1, x.o, x.p, x.av]; });
if (Object.keys(puan).length !== HAM.length || puan[undefined]) throw new Error('Puan durumundaki kulüpler eşleşmedi');
const ID = Object.fromEntries(Object.entries(ESPN).map(([k, v]) => [v, k]));

// Her maçtan oyuncu başına dakika, gol, asist, kart
const yil = Number(M.guncelleme.slice(0, 4)) - (M.guncelleme.slice(5, 7) < '08' ? 1 : 0); const aylar = ['08', '09', '10', '11', '12'].map((a) => `${yil}${a}`).concat(['01', '02', '03', '04', '05'].map((a) => `${yil + 1}${a}`)).filter((a) => a <= M.guncelleme.slice(0, 7).replace('-', ''));
const mac = aylar.flatMap((a) => oku(bellek, `ay-${a}`, `tur.1/scoreboard?dates=${a}`).events ?? []).filter((e) => e.status.type.completed).sort((a, b) => (a.date < b.date ? -1 : 1));
const sayi = {}; const kisi = new Map(); // kulüp → maç sırası; espn kimliği → [{h, s}]
for (const e of mac) {
  const j = oku(bellek, `mac-${e.id}`, `tur.1/summary?event=${e.id}`); const skor = Object.fromEntries(e.competitions[0].competitors.map((c) => [c.team.id, Number(c.score)]));
  const cikis = {}; const giris = {}; for (const x of j.keyEvents ?? []) { const dk = Math.min(90, Math.round((x.clock?.value ?? 0) / 60)); const [a, b] = (x.participants ?? []).map((p) => p.athlete?.id); if (x.type.type === 'substitution') { giris[a] = dk; cikis[b] = dk; } else if (/red card/i.test(x.type.text)) cikis[a] = dk; }
  for (const r of j.rosters ?? []) { const t = ID[r.team.id]; if (!t || !r.roster) continue; const h = sayi[t] = (sayi[t] ?? 0) + 1; const at = skor[r.team.id]; const ye = Object.entries(skor).find(([k]) => k !== String(r.team.id))[1];
    for (const p of r.roster) { const g = (n) => p.stats?.find((x) => x.name === n)?.value ?? 0; const id = p.athlete.id; if (!p.starter && !p.subbedIn) continue; const dk = Math.max(1, (cikis[id] ?? 90) - (p.starter ? 0 : giris[id] ?? 90));
      if (!kisi.has(id)) kisi.set(id, []); kisi.get(id).push({ t, h, s: { dk, gol: g('totalGoals'), as: g('goalAssists'), kk: g('ownGoals'), sari: g('yellowCards') ? 1 : 0, kir: g('redCards') ? 1 : 0, at, ye } }); } }
}
const eksikHafta = Object.entries(sayi).filter(([t, n]) => n !== puan[t][1]); if (eksikHafta.length) console.log('Maç sayısı puan durumundan farklı:', eksikHafta.join(' '));

const oyuncu = {}; const yeni = {}; const aday = []; const MV = { G: 'K', D: 'D', M: 'O', F: 'F' };
for (const k of HAM) {
  const l = k.k.trim().split('\n').map((x) => x.split('|')); const R = oku(bellek, `kadro-${k.id}`, `tur.1/teams/${ESPN[k.id]}/roster`).athletes; const alinan = new Set(); oyuncu[k.id] = {}; const son = sayi[k.id];
  const ozet = (p, mv) => { const x = (kisi.get(p.id) ?? []).filter((y) => y.t === k.id).map((y) => ({ ...y, p: kartPuani(y.s, mv) })); const s5 = x.filter((y) => y.h > son - 5); const top = (a) => x.reduce((n, y) => n + y.s[a], 0); const ort = (z) => (z.length ? Math.round(z.reduce((n, y) => n + y.p, 0) / z.length) : 0); const sn = x.find((y) => y.h === son); return { v: [x.length, top('gol'), top('dk'), ort(x), ort(s5), sn?.p ?? 0, top('as')], dk: sn?.s.dk ?? 0 }; };
  for (const [no, ad, mv] of l) { const p = R.find((r) => !alinan.has(r.id) && r.jersey === no && ortak(r.displayName, ad)) ?? R.find((r) => !alinan.has(r.id) && ortak(r.displayName, ad) >= Math.min(2, parca(ad).length, parca(r.displayName).length)) ?? R.find((r) => !alinan.has(r.id) && r.jersey === no && MV[r.position.abbreviation] === mv[0] && !l.some((y) => y[1] !== ad && ortak(r.displayName, y[1]) > 1)); if (!p) { oyuncu[k.id][no] = null; continue; } alinan.add(p.id); const { v, dk } = ozet(p, mv); if (v[0]) oyuncu[k.id][no] = v; if (v[5]) aday.push({ t: k.id, ad, no: Number(no), mv, p: v[5], dk, g: v[1] }); }
  yeni[k.id] = R.filter((r) => !alinan.has(r.id) && stat(r, 'appearances')).map((r) => { const mv = MV[r.position.abbreviation]; const { v, dk } = ozet(r, mv); if (v[5]) aday.push({ t: k.id, ad: r.displayName, no: Number(r.jersey), mv, p: v[5], dk, g: v[1] }); return [r.jersey ?? '', r.displayName, mv, r.age ?? '', ...v]; });
}
aday.sort((a, b) => b.p - a.p || b.dk - a.dk || b.g - a.g || a.no - b.no); const al = new Set(); const onbir = [['K', 1], ['D', 4], ['O', 4], ['F', 2]].flatMap(([m, n]) => aday.filter((x) => x.mv.includes(m) && !al.has(x)).slice(0, n).map((x) => { al.add(x); return [x.t, x.no, x.p]; }));
const form = Object.fromEntries(HAM.map((k) => [k.id, mac.filter((e) => e.competitions[0].competitors.some((c) => c.team.id === String(ESPN[k.id]))).slice(-5).map((e) => { const [a, b] = e.competitions[0].competitors; const [x, y] = a.team.id === String(ESPN[k.id]) ? [a, b] : [b, a]; return Number(x.score) > Number(y.score) ? 'G' : Number(x.score) < Number(y.score) ? 'M' : 'B'; }).join('')]));
console.log('ESPN kadrosunda bulunamayanlar:'); for (const k of HAM) { const y = Object.entries(oyuncu[k.id]).filter(([, v]) => v === null).map(([no]) => `${no} ${k.k.match(new RegExp(`^${no}\\|([^|]+)`, 'm'))[1]}`); if (y.length) console.log(' ', k.id, y.join(', ')); Object.keys(oyuncu[k.id]).forEach((no) => oyuncu[k.id][no] === null && delete oyuncu[k.id][no]); }
console.log('Kadroda olmayan ama oynamışlar:'); for (const [t, l] of Object.entries(yeni)) if (l.length) console.log(' ', t, l.map((x) => x.slice(0, 5).join('|')).join(', ')); console.log({ onbir, form });
writeFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../src/oyunlar/lig/gercek.js'), `// Garaj Ligi — gerçek Süper Lig özeti. araclar/gercek.mjs üretir (puan durumu Garaj Maç Merkezi, oyuncular ESPN); elle düzenleme.
// puan: [sıra, maç, puan, averaj]; oyuncu: forma no → [maç, gol, dakika, sezon kart puanı, son 5 maç kart puanı, son maç kart puanı, asist]; onbir: son haftanın en yüksek kart puanlıları.
export const GERCEK = ${JSON.stringify({ gun: M.guncelleme.slice(0, 10), hafta: M.puan[0].o, puan, form, oyuncu, onbir })};
`);
