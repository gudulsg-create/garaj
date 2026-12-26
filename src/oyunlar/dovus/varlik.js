// Garaj Dövüşü — modeller, dokular ve pişmiş ışık: yalnız dövüş açılınca iner, bir kez yüklenir. İnmezse sahne eski gövde ve düz ışıkla çalışır.
import { insanCoz } from './insan.js';
import { yerKur, YERLER } from './yerler.js';

const KOD = { kapusonlu: 'm027', gomlekli: 'm001', polo: 'm002', kirmizi: 'm011', tisort: 'm019' }; const DOVUSEN = ['kapusonlu', 'gomlekli']; const SACLI = ['polo', 'kirmizi'];
const al = (ad) => fetch(`dovus/${ad}`).then((r) => { if (!r.ok) throw new Error(`${ad}: ${r.status}`); return r; });
const resim = async (ad) => { const b = await al(ad).then((r) => r.blob()); try { return await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { return new Promise((ok, hata) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hata; i.src = URL.createObjectURL(b); }); } };
let insan = null; const yerler = {};
/** → { eklem, kisi: { ad: { veri, sira, parca, doku: [gövde, baş, saç], ayrinti, maske } } } ya da null */
export function insanYukle() {
  insan ??= (async () => {
    const V = insanCoz(await al('insan.bin').then((r) => r.arrayBuffer()));
    await Promise.all(Object.entries(V.kisi).map(async ([ad, k]) => { const c = KOD[ad]; const hepsi = (l) => Promise.all(l.map(resim)); [k.doku, k.ayrinti, k.maske] = await Promise.all([hepsi([`${c}g.webp`, `${c}k.webp`, ...(SACLI.includes(ad) ? [`${c}s.webp`] : [])]), ...(DOVUSEN.includes(ad) ? [hepsi([`${c}g-n.jpg`, `${c}k-n.jpg`]), hepsi([`${c}g-m.jpg`, `${c}k-m.jpg`])] : [[], []])]); }));
    return V;
  })().catch(() => { insan = null; return null; }); return insan;
}
/** Pişmiş ışık dosyası: köşe sayısı tutmazsa kullanılmaz. → { ort, isik } ya da null */
export function isikCoz(buf, kose) { const n = new DataView(buf).getUint32(0, true); const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); if (h.kose !== kose || buf.byteLength !== 4 + n + kose * 3) return null; return { ort: h.ort, isik: new Uint8Array(buf, 4 + n) }; }
const yuzeyler = {}; const yuzeyAl = (ad) => { yuzeyler[ad] ??= Promise.all([resim(`y-${ad}-r.webp`), resim(`y-${ad}-n.webp`)]).catch(() => { delete yuzeyler[ad]; return null; }); return yuzeyler[ad]; };
/** → { parca, isil, kose, yuzey: { ad: [renk, ayrıntı] }, ort? } */
export function yerYukle(ad) {
  yerler[ad] ??= (async () => {
    const dosya = al(`isik-${ad}.bin`).then((r) => r.arrayBuffer()).catch(() => null); await new Promise((r) => { setTimeout(r, 30); }); const y = yerKur(ad); y.yuzey = {}; const b = await dosya; for (const k of new Set(y.parca.map((p) => p.mt).filter(Boolean))) y.yuzey[k] = yuzeyAl(k); for (const k of Object.keys(y.yuzey)) { y.yuzey[k] = await y.yuzey[k]; if (!y.yuzey[k]) delete y.yuzey[k]; } const c = b && isikCoz(b, y.kose); if (!c) return y;
    let i = 0; for (const p of y.parca) { const n = p.veri.length / 10; p.isik = new Uint8Array(n * 4); for (let j = 0; j < n; j++) for (let e = 0; e < 3; e++) p.isik[j * 4 + e] = c.isik[(i + j) * 3 + e]; i += n; } return { ...y, ort: c.ort };
  })(); return yerler[ad];
}
/** Seçim ekranı açılınca çağrılır: dövüş başlarken modeller hazır olur. */
export function onHazirla(ad) { insanYukle(); yerYukle(YERLER.includes(ad) ? ad : YERLER[0]); }
