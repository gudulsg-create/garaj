// Garaj Ligi — 18 kulüp ve kadroları. Kaynak: ESPN 2026-27 takım sayfaları (Ekim–Aralık 2026'da okundu); üç büyüklerin mevkileri src/platform/kadro.js ile birleştirildi.
// Satır: numara|ad|mevki|yaş|maç|gol|asist|güç. Mevki: K kaleci, D defans, O orta saha, F forvet; iki harf iki mevkide de oynar.
// Güç yazılmamışsa kulübün düzeyinden, oynadığı maçtan, gol ve asistinden hesaplanır. Puanlar Garaj'ın kendi puanıdır.
import { karma } from './ortak.js';
import { GERCEK } from './gercek.js';
import { HAM } from './kadro-ham.js';
import { AVRUPA_HAM } from './avrupa.js';
import { SERBEST_HAM } from './serbest.js';
import { MEVKI } from './mevki-veri.js';
import { altyapiEkle, GENC_N } from './altyapi.js';


const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
function guc(o, duzey, enCok) {
  const r = duzey - 7 + 7 * (o.mac / enCok) + Math.min(4, o.gol * 0.45 + o.asist * 0.3);
  const yas = !o.yas ? -3 : o.yas < 20 ? -2 : o.yas > 35 ? -1 : 0;
  return Math.round(sinir(r + yas + (karma(o.ad) % 3) - 1, 55, 95));
}
/** Gerçek ligdeki son 5 haftanın kart puanından form: +2 … −1 güç. 18 kulübün hepsi için. */
const formEk = (id, no) => { const p = GERCEK.oyuncu[id]?.[no]?.[4]; return !p ? 0 : p >= 77 ? 2 : p >= 73 ? 1 : p < 62 ? -1 : 0; };
/** Süper Lig kulüplerinin sayısı; KULUPLER'de sonrakiler Avrupa kupalarının bot kulüpleridir. */
export const LIG_N = HAM.length;
/** Kulüpler: {id, ad, kisa, renk, duzey, kupa, taban, oyuncular: [{i, no, ad, mv, yas, guc, form, gitti, yer}]}]. yer: gösterilen ayrıntılı mevkiler, bilinmiyorsa boş (mevki.js). */
export const KULUPLER = [...HAM, ...AVRUPA_HAM].map((h) => {
  const l = h.k.trim().split('\n').map((s) => { const [no, ad, mv, yas, mac, gol, asist, g] = s.split('|'); const x = GERCEK.oyuncu[h.id]?.[no]; return { no: Number(no), ad, mv, yas: Number(yas) || null, mac: x?.[0] ?? Number(mac), gol: x?.[1] ?? Number(gol), asist: x?.[6] ?? Number(asist), g: Number(g) || null }; });
  const enCok = Math.max(1, ...l.map((o) => o.mac));
  return { id: h.id, ad: h.ad, kisa: h.kisa, renk: h.renk, duzey: h.duzey, kupa: h.kupa ?? null, taban: l.length, oyuncular: l.map((o, i) => ({ i, no: o.no, ad: o.ad, mv: o.mv, yas: o.yas, guc: Math.min(95, (o.g ?? guc(o, h.duzey, enCok)) + formEk(h.id, o.no)), form: formEk(h.id, o.no), yer: MEVKI[h.id]?.[o.no] ?? '' })) };
});

/** Boştaki oyuncular da sonda bir kulüp gibi durur, böylece transfer kaydı onlar için de aynı çalışır. Maç oynamaz, listelerde görünmez. */
export const SERBEST = KULUPLER.length;
KULUPLER.push({ id: 'serbest', ad: 'Boşta', kisa: '–', renk: ['#8d86a8', '#5d5678'], duzey: 75, kupa: null, taban: SERBEST_HAM.split('\n').length, oyuncular: SERBEST_HAM.split('\n').map((x, i) => { const [no, ad, mv, yas, g, son, yer] = x.split('|'); return { i, no: Number(no), ad, mv, yas: Number(yas) || null, guc: Number(g), form: 0, son, yer }; }) });

let kurulu = ''; let gencVar = false;
/** Altyapıdan gelen gençler kadro sınırına yer açar: kulüp başına eklenen oyuncu sayısı. */
export const gencYeri = () => (gencVar ? GENC_N : 0);
/** Transferleri asıl kadrolara uygular: [[eski kulüp, sıra, yeni kulüp, forma no, hafta, ücret]]. Giden oyuncu eski yerinde "gitti" olarak kalır, yenisi sona eklenir; böylece eski maçlardaki sıralar bozulmaz. */
/** alt: altyapı gençleri (altyapi.js); alt.n. transferden sonra kadrolara katılırlar. */
export function kadroKur(tr = [], alt = null) {
  const y = JSON.stringify([tr, alt]); if (y === kurulu) return; kurulu = y; gencVar = !!alt; for (const k of KULUPLER) { k.oyuncular.length = k.taban; for (const o of k.oyuncular) o.gitti = false; }
  tr.forEach(([k, i, yeni, no], n) => { if (alt?.n === n) altyapiEkle(KULUPLER, alt); const o = KULUPLER[k].oyuncular[i]; o.gitti = true; const l = KULUPLER[yeni].oyuncular; l.push({ ...o, i: l.length, no, gitti: false }); }); if (alt && alt.n >= tr.length) altyapiEkle(KULUPLER, alt);
}
