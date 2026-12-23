// Garaj — Gece Postası: garajdan kalkan posta uçağı gece şehrin üstünden uçar, ışıklı pistlere iner (saf mantık, metre ve saniye).
// Yüksekten uçtukça kargo daha çok puan eder; puan ancak piste inince kesinleşir. Yalnız puan vardır, coin yoktur.
export const ARALIK = 1300; // pistlerin başları arası
export const PIST = 320;
export const TAVAN = 190;
export const YAKIT = 70;
export const UCAK = { on: 5, arka: 5, alt: 0.4 };
export const SERT = 6.6; // bundan hızlı çöküş kaza sayılır
export const YUMUSAK = 3.2;
export const KALKIS_HIZI = 26;

const KALK = 0.42; const DAL = -0.34; const YER_ETKISI = 9;

/** Tohumdan tekrarlanabilir rastgele sayı üreteci. */
export function rastgele(tohum) {
  let a = tohum >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Yükseklik katı: yerde ×1, 160 metrede ×5. */
export const kat = (y) => Math.round(Math.min(5, 1 + Math.max(0, y) / 40) * 10) / 10;
export const hizi = (n) => 36 + Math.min(12, n * 1.5);

/** n. pistten sonraki şehir: {bina: [{x, w, h}], koli: [{x, y}], zeplin: [{x, y, faz}]}. Aynı tohum hep aynı şehri verir. */
export function bolgeKur(tohum, n) {
  const r = rastgele(Math.imul(tohum ^ (n + 1), 0x9e3779b1)); const bas = n * ARALIK + PIST; const son = (n + 1) * ARALIK; const ust = 36 + Math.min(58, n * 9);
  const bina = []; let x = bas + 14;
  while (x < son - 30) {
    const w = 15 + r() * 15; const uzak = Math.min(x - bas, son - x - w); // kalkış ve iniş yolu üstünde binalar alçalır
    const sinir = Math.min(ust, 5 + Math.max(0, uzak - 40) * 0.24); bina.push({ x, w, h: Math.max(5, sinir * (0.4 + 0.6 * r())) }); x += w + 3 + r() * 7;
  }
  const engel = (a, b) => Math.max(0, ...bina.filter((q) => q.x < b && q.x + q.w > a).map((q) => q.h));
  const koli = Array.from({ length: 5 }, (_, i) => { const kx = bas + 150 + i * 150 + r() * 60; const uzak = Math.min(kx - bas, son - kx); const alt = engel(kx - 60, kx + 60) + 20; return { x: kx, y: alt + r() * Math.max(5, Math.min(150, uzak * 0.3) - alt) }; });
  const zeplin = Array.from({ length: n < 1 ? 0 : n < 4 ? 1 : 2 }, (_, i) => { const x_ = bas + 400 + i * 210 + r() * 70; return { x: x_, y: engel(x_ - 140, x_ + 140) + 52 + r() * 35, faz: r() * 6 }; }); // altında hep geçilecek boşluk kalır
  return { n, bina, koli, zeplin };
}
export const zeplinYer = (z, t) => ({ x: z.x, y: z.y + Math.sin(t * 0.5 + z.faz) * 7 });

export function geceKur(tohum = 1) {
  return { tohum, durum: 'bekle', t: 0, x: 62, y: 0, v: 0, vy: 0, aci: 0, yakit: YAKIT, kargo: 0, toplam: 0, teslim: 0, hazir: true, neden: null, bolgeler: new Map(), olay: [] };
}
export const pistNo = (x) => Math.floor(x / ARALIK);
export const pistte = (x) => { const a = x - pistNo(x) * ARALIK; return a >= 0 && a <= PIST; };
export function bolge(s, n) { if (n < 0) return null; if (!s.bolgeler.has(n)) { s.bolgeler.set(n, bolgeKur(s.tohum, n)); for (const k of s.bolgeler.keys()) if (k < n - 3) s.bolgeler.delete(k); } return s.bolgeler.get(n); }
/** Bir sonraki pistin başına kalan yol. */
export const pisteKalan = (s) => (pistNo(s.x) + 1) * ARALIK - s.x;

const dus = (s, neden) => { s.durum = 'dustu'; s.neden = neden; s.olay.push({ t: 'dustu', neden }); };

export function geceAdim(s, dt, basili) {
  if (s.durum === 'dustu') return; s.t += dt; if (!basili) s.hazir = true; const V = hizi(s.teslim); const n = pistNo(s.x);
  if (s.durum === 'bekle') { if (basili && s.hazir) { s.durum = 'kos'; s.olay.push({ t: 'kos' }); } return; }
  if (s.durum === 'kos') {
    s.v = Math.min(V, s.v + 13 * dt); s.x += s.v * dt;
    if (basili && s.v >= KALKIS_HIZI) { s.durum = 'ucus'; s.kalkisX = s.x; s.olay.push({ t: 'kalkti' }); } else if (!pistte(s.x)) dus(s, 'pist'); return;
  }
  if (s.durum === 'inis') {
    s.v -= s.fren * dt; s.aci *= Math.exp(-6 * dt); if (s.v > 0) { s.x += s.v * dt; return; }
    s.v = 0; s.aci = 0; s.durum = 'bekle'; s.yakit = YAKIT; s.hazir = !basili; return;
  }
  // uçuş: basılıyken burun kalkar, bırakınca süzülür
  s.yakit = Math.max(0, s.yakit - dt * (basili ? 1.25 : 0.75)); const motor = s.yakit > 0; let hedef = basili && motor ? KALK : DAL;
  if (s.y > TAVAN) hedef = Math.min(hedef, -0.08); if (s.y < YER_ETKISI && hedef < 0 && pistte(s.x)) hedef = -0.15; // piste yakın hava yastığı inişi yumuşatır
  s.aci += (hedef - s.aci) * Math.min(1, 2.6 * dt); s.v += (V * (1 - s.aci * 0.18) - s.v) * Math.min(1, 1.2 * dt); s.vy = s.v * Math.sin(s.aci); s.x += s.v * Math.cos(s.aci) * dt; s.y += s.vy * dt;
  if (s.y > 6) s.kargo += dt * 10 * kat(s.y);

  for (const b of [bolge(s, n), n > 0 ? bolge(s, n - 1) : null]) {
    if (!b) continue;
    for (const q of b.bina) if (s.x + UCAK.on > q.x && s.x - UCAK.arka < q.x + q.w && s.y + UCAK.alt < q.h) { dus(s, 'bina'); return; }
    for (const z of b.zeplin) { const p = zeplinYer(z, s.t); if (((s.x - p.x) / 20) ** 2 + ((s.y + 2 - p.y) / 8.5) ** 2 < 1) { dus(s, 'zeplin'); return; } }
    for (const k of b.koli) if (!k.alindi && Math.abs(s.x - k.x) < 8 && Math.abs(s.y + 2 - k.y) < 8) { k.alindi = true; const p = Math.round(40 * kat(s.y)); s.kargo += p; s.olay.push({ t: 'koli', p, x: k.x, y: k.y }); }
  }
  if (s.y > 0) return; s.y = 0; const pist = pistNo(s.x);
  if (!pistte(s.x)) { dus(s, s.yakit > 0 ? 'sokak' : 'yakit'); return; } if (s.vy < -SERT) { dus(s, 'sert'); return; }
  const yol = pist * ARALIK + PIST - s.x - 25; if (yol < 25) { dus(s, 'pist'); return; }
  const kusursuz = s.vy > -YUMUSAK; const yeni = s.x - (s.kalkisX ?? 0) > PIST; const p = yeni ? Math.round(s.kargo * (kusursuz ? 1.25 : 1)) : 0;
  if (yeni) { s.toplam += p; s.teslim++; } s.kargo = 0; s.durum = 'inis'; s.fren = Math.max(10, (s.v * s.v) / (2 * yol)); s.olay.push({ t: 'indi', p, kusursuz, yeni }); s.vy = 0;
}
