// Garaj — Kaçak Puf yarışı: saf mantık. Herkes aynı tohumla aynı yolu görür; yarış sunucu saatine göre başlar.
export const PARKUR = { 800: 'Kısa', 1500: 'Orta', 2500: 'Uzun' };
export const EN_COK = 8;
export const GERI_SAY = 5000;
export const RENK = [0xffd23f, 0xf2603c, 0x2fc4b8, 0xf6f1e4, 0xa678e8, 0x7ccf4a, 0xff86b4, 0x5a9bf0];
export const renkYazi = (i) => `#${RENK[i % RENK.length].toString(16).padStart(6, '0')}`;
const BEKLE = 45000; const KOPUK = 12000; const EN_UZUN = 420000;

/** Tohumdan aynı sayı dizisini üretir. */
export function rastKur(tohum) { let t = (Math.floor(Math.abs(tohum)) % 2147483646) + 1; return () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; }
/** Odadaki bağlı kişiler, katılma sırasıyla, en çok 8. */
export const katilanlar = (oda) => Object.entries(oda?.oyuncular ?? {}).filter(([, p]) => p?.ad && p.cevrimici).sort((a, b) => a[1].katilma - b[1].katilma).slice(0, EN_COK);
export const yarisKur = (oda, metre, tohum, z) => ({ no: (oda.yaris?.no ?? 0) + 1, tohum, metre: PARKUR[metre] ? Number(metre) : 1500, z, katilan: Object.fromEntries(katilanlar(oda).map(([id, p], i) => [id, { ad: p.ad, s: i }])) });
/** Düğmeleri görecek kişi: kurucu, o bağlı değilse ilk bağlı oyuncu. */
export const yonetenKim = (oda) => (oda?.oyuncular?.[oda.kurucu]?.cevrimici ? oda.kurucu : (katilanlar(oda).find(([id]) => !id.startsWith('m_')) ?? katilanlar(oda)[0])?.[0] ?? oda?.kurucu);

/** Sıra: bitirenler süreye göre, koşanlar metreye göre, kopanlar en sonda. odada(id): kişi hâlâ odada mı. */
export function siralama(yaris, kayit, simdi, odada = () => true) {
  const basla = yaris.z + GERI_SAY; const durum = (id, k) => (k?.b ? 'bitti' : !odada(id) || simdi - Math.max(k?.t ?? 0, basla) > KOPUK ? 'koptu' : 'kosuyor'); const onem = { bitti: 0, kosuyor: 1, koptu: 2 };
  return Object.entries(yaris.katilan ?? {}).map(([id, p]) => ({ id, ad: p.ad, s: p.s, b: kayit?.[id]?.b ?? null, d: kayit?.[id]?.d ?? 0, durum: durum(id, kayit?.[id]) }))
    .sort((x, y) => onem[x.durum] - onem[y.durum] || (x.durum === 'bitti' ? x.b - y.b : y.d - x.d) || x.s - y.s);
}
/** Herkes vardıysa ya da koptuysa, ilk varandan 45 saniye sonra ya da 7 dakikada yarış biter. */
export function yarisBitti(yaris, l, simdi) {
  const gecen = simdi - yaris.z - GERI_SAY; if (gecen < 0) return false; const b = l.filter((x) => x.durum === 'bitti').map((x) => x.b); return gecen > EN_UZUN || l.every((x) => x.durum !== 'kosuyor') || (b.length > 0 && gecen > Math.min(...b) + BEKLE);
}
/** Rakibin son bilgisinden şu anki yeri: en çok 0,7 saniye ileri yürütülür. */
export function tahmin(k, simdi) { const s = Math.max(0, Math.min(0.7, (simdi - k.t) / 1000)); return { d: k.d + (k.h ?? 0) * s, x: k.x ?? 0, y: k.v ? Math.max(0, (k.y ?? 0) + k.v * s - 12.5 * s * s) : k.y ?? 0, e: k.e ?? 0 }; }
export const sureYazi = (ms) => { const o = Math.round(ms / 100); return `${Math.floor(o / 600)}:${String(Math.floor((o % 600) / 10)).padStart(2, '0')},${o % 10}`; };
export const galibiyet = (galip, id) => Object.values(galip ?? {}).filter((x) => x === id).length;
