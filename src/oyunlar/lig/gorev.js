// Garaj Ligi — kaptan, duran topçular ve forma numaraları (saf). Seçimler menajerin günlük taktik kaydında, "r" alanında durur.
// Skoru değiştirmez: yalnız golü ya da asisti kimin yazdıracağını, bandı kimin takacağını ve sırttaki numarayı belirler.
import { KULUPLER } from './kadro.js';
import { yerGucu } from './motor.js';

/** Bu günden önceki maçlar oynandıkları kurallarla kalır: lig primi ve duran toplar ilk sezonun üçüncü maç gününde başlar. */
export const YENI_KURAL_GUN = 2;
export const yeniKural = (s) => !(s.grup && s.no === 1 && s.gun < YENI_KURAL_GUN);

export const GOREV = { kaptan: 'Kaptan', pen: 'Penaltı', frikik: 'Frikik', korner: 'Korner' };
const ADLAR = Object.keys(GOREV);
const bosGorev = () => ({ kaptan: null, pen: null, frikik: null, korner: null, forma: {} });
/** "3,12,,7|3.10,12.99": kaptan, penaltı, frikik, korner; sonra oyuncu sırası ve yeni numarası. */
export const gorevYaz = (g) => `${ADLAR.map((a) => g?.[a] ?? '').join(',')}|${Object.entries(g?.forma ?? {}).map(([i, n]) => `${i}.${n}`).join(',')}`;
const sayi = (x, a, b) => (/^\d{1,2}$/.test(x ?? '') && Number(x) >= a && Number(x) <= b ? Number(x) : null);
/** Kaydı okur; bozuk parçaları atlar. Kayıt hiç yoksa null döner, önceki seçimler sürer. */
export function gorevOku(x) {
  if (typeof x !== 'string') return null; const [a = '', f = ''] = x.split('|'); const l = a.split(','); const g = bosGorev(); ADLAR.forEach((ad, n) => { g[ad] = sayi(l[n], 0, 99); });
  for (const p of f.split(',')) { const [i, n] = p.split('.').map((y, z) => sayi(y, z, 99)); if (i !== null && n) g.forma[i] = n; } return g;
}
/** Kulübün seçimleri. Grupta menajerin işlenmiş kaydı geçerlidir ki her telefon aynı maçı hesaplasın. */
export const gorevi = (s, k) => (s.menajer?.[k] ? s.menajer[k].gorev : k === s.kulup ? s.gorev : null) ?? null;
export function gorevKoy(s, g) { s.gorev = g; const m = s.menajer?.[s.kulup]; if (m) m.gorev = g; }

const PUAN = {
  kaptan: (o) => o.guc + Math.min(14, Math.max(0, (o.yas ?? 22) - 20)) * 0.7, pen: (o) => yerGucu(o, 'F'),
  frikik: (o) => o.guc + ({ OF: 4, O: 3, F: 1, DO: 0, DF: 0 }[o.mv] ?? -4), korner: (o) => o.guc + ({ OF: 4, O: 3, DF: 1, DO: 0, F: -2 }[o.mv] ?? -5),
};
/** Görevi listedekilerden kim yapar? Seçilen oyuncu listede yoksa en uygunu. l: oyuncular → oyuncu sırası ya da null. */
export function gorevli(s, k, g, l) {
  const i = gorevi(s, k)?.[g]; const uygun = g === 'kaptan' ? l : l.filter((o) => o.mv !== 'K'); if (i !== null && i !== undefined && uygun.some((o) => o.i === i)) return i;
  return uygun.length ? uygun.reduce((a, b) => (PUAN[g](b) > PUAN[g](a) ? b : a)).i : null;
}

const kadro = (k) => KULUPLER[k].oyuncular.filter((o) => !o.gitti);
/** Kadronun numaraları: önce seçilenler, sonra kendi numarası boş olanlar; açıkta kalan ilk boş numarayı alır. → Map(oyuncu sırası → numara) */
export function numaralar(l, forma) {
  const m = new Map(); const dolu = new Set(); const ver = (o, n) => { if (!n || dolu.has(n) || m.has(o.i)) return; m.set(o.i, n); dolu.add(n); };
  for (const o of l) ver(o, forma?.[o.i]); for (const o of l) ver(o, o.no); let n = 2; for (const o of l) if (!m.has(o.i)) { while (dolu.has(n)) n++; ver(o, n); } return m;
}
/** Oyuncuya numara verir; numaranın sahibi varsa ikisi değişir. → yeni forma kaydı */
export function formaVer(s, i, n) {
  const l = kadro(s.kulup); const f = { ...gorevi(s, s.kulup)?.forma }; const m = numaralar(l, f); const sahibi = l.find((o) => o.i !== i && m.get(o.i) === n); if (sahibi) f[sahibi.i] = m.get(i); f[i] = n;
  return Object.fromEntries(l.filter((o) => f[o.i] && f[o.i] !== o.no).map((o) => [o.i, f[o.i]]));
}
/** Bütün kulüplerin seçilmiş numaralarını oyunculara işler. */
export function formaKur(s) { KULUPLER.forEach((K, k) => { const f = gorevi(s, k)?.forma; const m = f && Object.keys(f).length ? numaralar(kadro(k), f) : null; for (const o of K.oyuncular) o.fno = m?.get(o.i); }); }
/** Sırtta yazan numara. o.no oyuncunun kimliğidir ve değişmez: gerçek lig verisi onunla eşleşir. */
export const noYaz = (o) => o.fno ?? o.no;
