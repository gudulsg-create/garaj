// Garaj — Gece Postası'nın dünyası (saf, metre ve saniye): her tur için şehir ve posta uçağının ortak rotası.
// Tur numarası şehrin tohumudur, rota yalnız kalkıştan geçen süreye bağlıdır; böylece herkes aynı uçuşu aynı şehirde izler.
export const ARALIK = 1300; // pistlerin başları arası
export const PIST = 320;
export const GARAJ_X = 62;
const KOSU = 1.5; // kalkıştan önceki pist koşusu (sn)

/** Tohumdan tekrarlanabilir rastgele sayı üreteci. */
export function rastgele(tohum) {
  let a = tohum >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const pistNo = (x) => Math.floor(x / ARALIK);

/** n. pistten sonraki şehir: {bina: [{x, w, h}], fener: [{x, y}], zeplin: [{x, y, faz}]}. Aynı tohum hep aynı şehri verir. */
export function bolgeKur(tohum, n) {
  const r = rastgele(Math.imul(tohum ^ (n + 1), 0x9e3779b1)); const bas = n * ARALIK + PIST; const son = (n + 1) * ARALIK; const ust = 48 + r() * 34;
  const bina = []; let x = bas + 14;
  while (x < son - 30) { const w = 15 + r() * 15; const uzak = Math.min(x - bas, son - x - w); const sinir = Math.min(ust, 5 + Math.max(0, uzak - 40) * 0.24); bina.push({ x, w, h: Math.max(5, sinir * (0.4 + 0.6 * r())) }); x += w + 3 + r() * 7; } // pist yakınında binalar alçalır
  const fener = Array.from({ length: 7 }, (_, i) => ({ x: bas + 40 + i * 130 + r() * 60, y: 70 + r() * 95 })); const zeplin = Array.from({ length: 2 }, (_, i) => ({ x: bas + 170 + i * 380 + r() * 130, y: 112 + r() * 45, faz: r() * 6 }));
  return { n, bina, fener, zeplin };
}
export function bolge(s, n) { if (n < 0) return null; if (!s.bolgeler.has(n)) s.bolgeler.set(n, bolgeKur(s.tohum, n)); return s.bolgeler.get(n); }
export const zeplinYer = (z, t) => ({ x: z.x, y: z.y + Math.sin(t * 0.5 + z.faz) * 5 });

const yuksek = (t) => 132 * (1 - Math.exp(-((t / 6) ** 1.6))) + t * 1.3 + Math.sin(t * 0.9) * 2.2 * Math.min(1, t / 5);
const ileri = (t) => GARAJ_X + 24.75 + 33 * t + 0.4 * t * t;
/** Kalkıştan ms sonra uçağın yeri; ms < 0 pist koşusudur. → {x, y, aci, v, durum: bekle | kos | ucus} */
export function rota(ms) {
  const t = ms / 1000; if (t <= -KOSU) return { x: GARAJ_X, y: 0, aci: 0, v: 0, durum: 'bekle' }; if (t < 0) { const k = t + KOSU; return { x: GARAJ_X + 11 * k * k, y: 0, aci: 0, v: 22 * k, durum: 'kos' }; }
  const e = 0.03; const dy = (yuksek(t + e) - yuksek(Math.max(0, t - e))) / (t < e ? t + e : 2 * e); const dx = 33 + 0.8 * t; return { x: ileri(t), y: Math.max(0, yuksek(t)), aci: Math.atan2(dy, dx), v: Math.hypot(dx, dy), durum: 'ucus' };
}

export const EN_COK_KAFA = 24;
export const EK_YERI = -1.19; // gövde buradan geriye doğru uzar
/** Uçağın boyu biniş sayısına göre seçilir: gövdeye eklenen uzunluk. */
export const uzatma = (n) => (n <= 4 ? 0 : n <= 9 ? 2.6 : 5.2);
/**
 * Yolcu kafalarının uçaktaki yerleri (model ölçüsünde): gövde ve üst kanat boyunca, en çok iki sıra. Kafalar sığan en büyük boydadır.
 * → {r: yarıçap, yer: [{x, y}]}. Yer sırası biniş sırasıdır, ilk yer pilotundur.
 */
export function koltuklar(n, uzat = uzatma(n)) {
  const say = Math.min(n, EN_COK_KAFA); let r = 1.16; let govde; let kanat; let ara;
  do { r -= 0.02; ara = r * 1.94; govde = Math.floor((3.9 + uzat) / ara) + 1; kanat = Math.floor(2.3 / ara) + 1; } while ((govde + kanat) * 2 < say && r > 0.4);
  const yer = []; for (let kat = 0; kat < 2; kat++) {
    for (let i = 0; i < govde; i++) { const x = -0.75 - i * ara - kat * ara * 0.5; const sirt = x < EK_YERI ? Math.min(EK_YERI, x + uzat) : x; yer.push({ x, y: 2.95 + r * 0.8 + sirt * 0.12 + kat * ara * 0.9 }); }
    for (let i = 0; i < kanat; i++) yer.push({ x: 2.35 - i * ara - (kanat === 1 ? 0.3 : 0), y: 4.42 + r * 0.95 + kat * ara * 0.95 });
  }
  return { r, yer: yer.slice(0, say) };
}
