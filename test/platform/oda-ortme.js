// Deneme aracı: televizyon ekranının önünde kameradan bakınca ne duruyor? Sahnedeki üçgenlerle ışın kesişimi hesaplar.
import { ODA } from '../../src/platform/oda-uc.js';
import { uygula } from '../../src/uc/matris.js';
import { EKRAN, EKRAN_ORTA, KASA_EN } from '../../src/platform/tv-duvar-uc.js';

const cik = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const car = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const kes = (g, y, [a, b, c]) => { const e = cik(b, a); const f = cik(c, a); const p = car(y, f); const d = nok(e, p); if (Math.abs(d) < 1e-9) return Infinity; const s = cik(g, a); const u = nok(s, p) / d; if (u < 0 || u > 1) return Infinity; const q = car(s, e); const v = nok(y, q) / d; if (v < 0 || u + v > 1) return Infinity; return nok(f, q) / d; };
/** → {ad: ekranın örtülen payı 0–1}; toplam: hepsi. en, boy: ekranın pikseli; ust, alt: başlık ve düğmeler. */
export function ortme({ n, en, boy, ust = 0, alt = 0, kasa = false }) {
  const ad = new Map(); const depo = new Map(); const K = { t: 3, dt: 0.016, oran: en / boy, en, boy, az: true, ag(k, f) { if (!depo.has(k)) { const v = f(); depo.set(k, v); ad.set(v, k); } return depo.get(k); }, y: (_, h) => h, gecen: () => 9, onceki: () => null, yazi: () => ({}), foto: () => null };
  const kisi = Array.from({ length: n }, (_, i) => ({ id: `u${i}`, i, ad: `Ad${i}`, kisa: 'Garajda' })); const tv = { no: 'x', sira: 0, adet: 1, yeni: 1, serit: ['a'], kart: { tur: 'mac', oyun: 'tavla', esit: false, levha: { ust: 'T', buyuk: '5 – 2' }, kisi: [{ id: 'u1', i: 1, ad: 'A', galip: true }, { id: 'u2', i: 2, ad: 'B', galip: false }], baslik: 'A', rozet: 'YENİ' } };
  const q = ODA.kare(K, { ben: 'u0', kisi, tv, ust, alt, kis: true }); const T = q.tv; const g = q.goz; const isin = []; const A = 14; const B = 10;
  for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) isin.push(cik(uygula(T, [(kasa ? 0 : EKRAN_ORTA[0]) + ((i + 0.5) / A - 0.5) * (kasa ? KASA_EN : EKRAN.en), EKRAN_ORTA[1] + ((j + 0.5) / B - 0.5) * (kasa ? 2.98 : EKRAN.boy), EKRAN_ORTA[2]]), g));
  const say = {}; const hep = new Set(); const sinir = 1 - 0.55 / Math.hypot(...isin[70]);
  for (const x of q.l) {
    if ((x.s ?? 1) < 0.9 || !x.a?.length) continue; const m = x.m; const u = []; for (let i = 0; i < x.a.length; i += 10) u.push(uygula(m, [x.a[i], x.a[i + 1], x.a[i + 2]]));
    const o = [0, 1, 2].map((k) => u.reduce((t, p) => t + p[k], 0) / u.length); const r = Math.max(...u.map((p) => Math.hypot(...cik(p, o)))); const k = ad.get(x.a);
    isin.forEach((y, no) => { const s = cik(o, g); const b = nok(s, y) / nok(y, y); if (Math.hypot(...cik(s, y.map((v) => v * b))) > r || b * Math.hypot(...y) - r > sinir * Math.hypot(...y)) return; for (let i = 0; i < u.length; i += 3) { const t = kes(g, y, [u[i], u[i + 1], u[i + 2]]); if (t > 0 && t < sinir) { (say[k] ??= new Set()).add(no); hep.add(no); return; } } });
  }
  return { toplam: hep.size / isin.length, ...Object.fromEntries(Object.entries(say).map(([k, s]) => [k, +(s.size / isin.length).toFixed(2)])) };
}
