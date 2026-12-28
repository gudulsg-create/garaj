// Garaj — haftalık sıralamanın altın ödülleri. Hafta bitince her oyunun birincisine 1.000 coin yazılır; coini yalnız yönetici yazabildiği için yöneticinin telefonunda, arka planda yapılır.
import { onlineMumkun, oku, guncelle } from './bulut.js';
import { aktifUye } from './online.js';
import { coinVerisi, simdi } from './coin.js';
import { TEKLER } from './siralama-mantik.js';
import { haftaOdemeleri, odenecekHafta } from './hafta-mantik.js';

const DAKIKA = 60_000; const bos = []; let suruyor = false; let sonDeneme = 0;
/** Haftalık puan izni canlı kurallarda yoksa boş sayılır; başka hatada (bağlantı) ödeme ertelenir. */
const haftaOku = (h) => oku(`haftalik/${h}`).catch((e) => { if (/permission.denied/i.test(`${e?.code} ${e?.message}`)) return null; throw e; });
async function bak() {
  const u = aktifUye(); const d = coinVerisi();
  if (suruyor || !u || !d.hazir || d.hata || d.salonHata || d.kasaHata || d.uyeler[u.id]?.yonetici !== true || document.visibilityState !== 'visible' || Date.now() - sonDeneme < 5 * DAKIKA || odenecekHafta(d.hediye, simdi(), bos) === null) return;
  suruyor = true; sonDeneme = Date.now();
  try {
    const h = odenecekHafta(await oku('coin/hediye'), simdi(), bos); if (h === null) return;
    const [sonuc, hafta, ...l] = await Promise.all([oku('oyunsonu'), haftaOku(h), ...TEKLER.map(([, o]) => oku(`skor/${o}`))]);
    const odeme = haftaOdemeleri({ ...coinVerisi(), sonuc: sonuc ?? {}, haftalik: { [h]: hafta ?? {} }, skor: Object.fromEntries(TEKLER.map(([, o], i) => [o, l[i] ?? {}])) }, h);
    if (!odeme.length) { bos.push(h); sonDeneme = 0; return; }
    await guncelle('/', Object.fromEntries(odeme.map(([id, x]) => [`coin/hediye/${id}`, { ...x, v: u.id, z: { '.sv': 'timestamp' } }]))); sonDeneme = 0; // hepsi birden yazılır: hafta yarım ödenmez, iki kez ödenmez
  } catch (e) { console.warn('Haftanın altın ödülleri yazılamadı, yeniden denenecek.', e); } finally { suruyor = false; }
}
/** Uygulama açılışında bir kez çağrılır. */
export function haftaOdulBaslat() { if (onlineMumkun()) { setTimeout(bak, 9000); setInterval(bak, 30_000); } }
