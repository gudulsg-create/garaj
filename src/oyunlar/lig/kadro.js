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
import { gencArtisi } from './genc-gelisim.js';
import { formu, formSurumu, formEki } from './form.js';


const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
function guc(o, duzey, enCok) {
  const r = duzey - 7 + 7 * (o.mac / enCok) + Math.min(4, o.gol * 0.45 + o.asist * 0.3);
  const yas = !o.yas ? -3 : o.yas < 20 ? -2 : o.yas > 35 ? -1 : 0;
  return Math.round(sinir(r + yas + (karma(o.ad) % 3) - 1, 55, 95));
}
/** Gerçek ligdeki son 5 haftanın kart puanından form: +2 … −1 güç. 18 kulübün hepsi için. */
const formEk = (id, no) => formEki(GERCEK.oyuncu[id]?.[no]?.[4]);
/** ham: formsuz güç, ilk: kadro yazıldığı günkü form. */
const gucu = (ham, form) => ({ guc: Math.min(95, ham + form), form, ham, ilk: form });
/** Süper Lig kulüplerinin sayısı; KULUPLER'de sonrakiler Avrupa kupalarının bot kulüpleridir. */
export const LIG_N = HAM.length;
/** Kulüpler: {id, ad, kisa, renk, duzey, kupa, taban, oyuncular: [{i, no, ad, mv, yas, guc, form, gitti, yer}]}]. yer: gösterilen ayrıntılı mevkiler, bilinmiyorsa boş (mevki.js). */
export const KULUPLER = [...HAM, ...AVRUPA_HAM].map((h) => {
  const l = h.k.trim().split('\n').map((s) => { const [no, ad, mv, yas, mac, gol, asist, g] = s.split('|'); const x = GERCEK.oyuncu[h.id]?.[no]; return { no: Number(no), ad, mv, yas: Number(yas) || null, mac: x?.[0] ?? Number(mac), gol: x?.[1] ?? Number(gol), asist: x?.[6] ?? Number(asist), g: Number(g) || null }; });
  const enCok = Math.max(1, ...l.map((o) => o.mac));
  return { id: h.id, ad: h.ad, kisa: h.kisa, renk: h.renk, duzey: h.duzey, kupa: h.kupa ?? null, taban: l.length, oyuncular: l.map((o, i) => ({ i, no: o.no, ad: o.ad, mv: o.mv, yas: o.yas, ...gucu(o.g ?? guc(o, h.duzey, enCok), formEk(h.id, o.no)), yer: MEVKI[h.id]?.[o.no] ?? '' })) };
});

/** Boştaki oyuncular da sonda bir kulüp gibi durur, böylece transfer kaydı onlar için de aynı çalışır. Maç oynamaz, listelerde görünmez. */
export const SERBEST = KULUPLER.length;
KULUPLER.push({ id: 'serbest', ad: 'Boşta', kisa: '–', renk: ['#8d86a8', '#5d5678'], duzey: 75, kupa: null, taban: SERBEST_HAM.split('\n').length, oyuncular: SERBEST_HAM.split('\n').map((x, i) => { const [no, ad, mv, yas, g, son, yer] = x.split('|'); return { i, no: Number(no), ad, mv, yas: Number(yas) || null, ...gucu(Number(g), 0), son, yer }; }) });

// Avrupa kulübünden ayrılan oyuncunun yerine, aynı mevkide ve aynı güçte uydurma bir bot oyuncu gelir; kulüp transferle zayıflamaz. Bot oyuncu satılmaz.
const BOT_AD = 'A. B. C. D. E. F. G. H. I. J. K. L. M. N. O. P. R. S. T. V.'.split(' ');
const BOT_SOYAD = 'Valmer Torkan Lindero Brask Kovarin Delmasso Reinholt Sarvik Montare Faldor Ostrel Jarnik Pellone Vargan Skovrin Almerra Dorne Castrel Hovland Mirek Tessaro Belkov Norden Rivaldi Karsten Lomar Zanetto Ferreil Olsvik Marchel Duvall Petrano'.split(' ');
function yerineBot(k, o) {
  const l = k.oyuncular; const dolu = new Set(l.filter((x) => !x.gitti).map((x) => x.no)); let { no } = o; if (dolu.has(no)) for (no = 50; dolu.has(no); no++); const h = karma(`${k.id}|${o.ad}|bot`);
  o.yerine = true; l.push({ i: l.length, no, ad: `${BOT_AD[h % BOT_AD.length]} ${BOT_SOYAD[(h >>> 8) % BOT_SOYAD.length]}`, mv: o.mv, yas: o.yas, ...gucu(Math.min(95, o.ham + o.ilk), 0), yer: o.yer, bot: 1, gitti: false });
}
const avrupali = (k) => k >= LIG_N && k < SERBEST;
let kurulu = ''; let gencVar = false;
/** Altyapıdan gelen gençler kadro sınırına yer açar: kulüp başına eklenen oyuncu sayısı. */
export const gencYeri = () => (gencVar ? GENC_N : 0);
/** Transferleri asıl kadrolara uygular: [[eski kulüp, sıra, yeni kulüp, forma no, hafta, ücret]]. Giden oyuncu eski yerinde "gitti" olarak kalır, yenisi sona eklenir; böylece eski maçlardaki sıralar bozulmaz. */
/** alt: altyapı gençleri (altyapi.js); alt.n. transferden sonra kadrolara katılırlar. */
/** kur: {bot, form, yas?}. yas: 20 yaşından küçüklerin o güne kadar kazandığı güç (genc-gelisim.js). bot: bu sıradaki transferden başlayarak Avrupa kulüplerinden ayrılanların yeri dolar, öncekilerinki o anda topluca dolar. form: oyuncuların hangi günkü gerçek formla oynadığı (form.js); boşsa kadro yazıldığı günkü. */
export function kadroKur(tr = [], alt = null, kur = null) {
  const y = JSON.stringify([tr, alt, kur, kur?.form ? formSurumu() : 0]); if (y === kurulu) return; kurulu = y; gencVar = !!alt; const yas = kur?.yas ?? 0; const F = kur?.form ? formu(kur.form) : null;
  for (const k of KULUPLER) { k.oyuncular.length = k.taban; const f = F?.[k.id]; for (const o of k.oyuncular) { o.gitti = false; o.yerine = false; o.form = f ? f[o.no] ?? 0 : o.ilk; o.guc = Math.min(95, o.ham + o.form); const art = gencArtisi(o.yas, o.guc, yas); o.guc += art; if (art) o.art = art; else delete o.art; } }
  const bot = kur?.bot ?? Infinity; const dolsun = () => KULUPLER.forEach((k, n) => { if (avrupali(n)) for (const o of k.oyuncular.slice(0, k.taban)) if (o.gitti && !o.yerine) yerineBot(k, o); });
  tr.forEach(([k, i, yeni, no], n) => { if (alt?.n === n) altyapiEkle(KULUPLER, alt, yas); if (n === bot) dolsun(); const o = KULUPLER[k].oyuncular[i]; o.gitti = true; const l = KULUPLER[yeni].oyuncular; l.push({ ...o, i: l.length, no, gitti: false }); if (n >= bot && avrupali(k) && i < KULUPLER[k].taban) yerineBot(KULUPLER[k], o); }); if (alt && alt.n >= tr.length) altyapiEkle(KULUPLER, alt, yas); if (bot >= tr.length && bot !== Infinity) dolsun();
}
