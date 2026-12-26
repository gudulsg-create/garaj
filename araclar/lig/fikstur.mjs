// Garaj Ligi'nin gerçek 2026-27 fikstürü: Süper Lig tff.org'dan, Avrupa'nın lig aşaması Vikipedi'den (CC BY-SA). src/oyunlar/lig/gercek-fikstur.js üretir.
// Kullanım: node araclar/lig/fikstur.mjs
import { writeFileSync } from 'node:fs';
import { getir, fiksturOku, KOK } from '../tff.mjs';
import { kutulariOku, SAYFALAR } from '../avrupa.mjs';
import { KULUP } from './avrupa-kulup.mjs';

const TFF = { 3604: 'gs', 3592: 'fb', 3590: 'bjk', 3596: 'ts', 3665: 'ibfk', 3678: 'amed', 39: 'kasimpasa', 132: 'kocaeli', 3631: 'rize', 3688: 'goztepe', 3606: 'gencler', 3600: 'konya', 3199: 'corum', 4123: 'erzurum', 51: 'alanya', 3597: 'samsun', 3672: 'gaziantep', 3610: 'eyup' };
const TR = { Galatasaray: 'gs', Fenerbahçe: 'fb', Beşiktaş: 'bjk', Trabzonspor: 'ts' };
/** Kupa geceleri: maçın tarihi bu günden önceyse o gecenin maçıdır. İki kupanın aynı haftaya denk gelen günleri tek gecede oynanır. */
const GECE_SON = ['2026-09-30', '2026-10-17', '2026-10-31', '2026-11-15', '2026-11-30', '2026-12-13', '2027-01-23', '2027-02-05'];
const dur = (ok, ad) => { if (!ok) throw new Error(ad); };

const f = fiksturOku(await getir(`${KOK}?pageID=198`)); dur(f.length === 306, `Süper Lig ${f.length} maç`);
const lig = Array.from({ length: 34 }, (_, h) => f.filter((m) => m.hafta === h + 1).map((m) => { const x = [TFF[m.ev.id], TFF[m.dep.id]]; dur(x[0] && x[1], `${m.ev.ad} - ${m.dep.ad}`); return x.join('-'); }));
lig.forEach((h, i) => dur(new Set(h.flatMap((x) => x.split('-'))).size === 18, `${i + 1}. hafta eksik`));

const kupa = {}; const stat = {};
for (const [c, ad] of Object.entries(SAYFALAR)) {
  const r = await fetch(`https://en.wikipedia.org/w/index.php?title=${encodeURIComponent(`2026–27 ${ad} league phase`.replace(/ /g, '_'))}&action=raw`, { headers: { 'User-Agent': 'GarajMaclar/1.0' } }); dur(r.ok, `${ad}: ${r.status}`); const metin = await r.text();
  const id = (t) => { const k = TR[t] ?? KULUP[c].find((x) => x.viki === t); dur(k, `Tanınmayan kulüp: ${t}`); return k.id ? `e${k.id}` : k; };
  const l = kutulariOku(metin, c, 'lig'); kupa[c] = GECE_SON.map(() => []);
  for (const m of l) kupa[c][GECE_SON.findIndex((g) => m.tarih.slice(0, 10) <= g)].push(`${id(m.ev.ad)}-${id(m.dep.ad)}`);
  dur(kupa[c].every((g) => g.length === 0 || (g.length === 18 && new Set(g.flatMap((x) => x.split('-'))).size === 36)), `${ad}: geceler ${kupa[c].map((g) => g.length)}`);
  for (const p of metin.split(/football box/i).slice(1)) { const t = p.match(/\|\s*team1\s*=\s*\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/)?.[1]; const s = p.match(/\|\s*stadium\s*=\s*(?:\[\[(?:[^\]|]*\|)?([^\]]+)\]\]|([^,\n<{]+))/); const y = (s?.[1] ?? s?.[2] ?? '').trim(); const k = t && KULUP[c].find((x) => x.viki === t); if (k && y) (stat[`e${k.id}`] ??= []).push(y); }
  await new Promise((x) => { setTimeout(x, 1500); });
}
const enCok = (l) => [...new Set(l)].sort((a, b) => l.filter((x) => x === b).length - l.filter((x) => x === a).length)[0];
const yaz = (o) => JSON.stringify(o); const satir = (l) => `[\n${l.map((x) => `  ${yaz(x.join(' '))},`).join('\n')}\n]`;
writeFileSync(new URL('../../src/oyunlar/lig/gercek-fikstur.js', import.meta.url), `// Garaj Ligi — gerçek 2026-27 fikstürü. araclar/lig/fikstur.mjs üretir (Süper Lig: tff.org; Avrupa: Vikipedi, CC BY-SA 4.0); elle düzenleme.
/** 34 hafta; her maç "ev-deplasman". */
export const SUPER_LIG = ${satir(lig)};
/** Avrupa'nın lig aşaması, gece gece. Boş gecede o kupanın maçı yoktur. */
export const AVRUPA = {
${Object.entries(kupa).map(([c, l]) => `${c}: ${satir(l)},`).join('\n')}
};
/** Avrupa kulüplerinin ev sahibi olduğu statlar. */
export const STAT = ${yaz(Object.fromEntries(Object.entries(stat).map(([k, l]) => [k, enCok(l)])))};
`);
console.log('Süper Lig 306,', Object.entries(kupa).map(([c, l]) => `${c} ${l.map((g) => g.length)}`).join('; '), Object.keys(stat).length, 'stat');
