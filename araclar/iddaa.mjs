// Garaj İddaa — haftanın bütün Süper Lig maçlarını TFF'den okur, Garaj oranlarını hesaplar, data/iddaa.json yazar.
// GitHub Actions çalıştırır: node araclar/iddaa.mjs
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fiksturOku, macDetayOku, getir, KOK } from './tff.mjs';
import { gucHesapla, garajOrani, ILK_HAFTA } from '../src/platform/iddaa-mantik.js';

const GUN = 24 * 3600_000;

/** Sıradaki hafta: oynanmamış (ve iade edilmemiş) maçı olan ilk hafta. */
export function siradakiHafta(fikstur, liste) {
  const iade = new Set((liste ?? []).filter((m) => m.iade).map((m) => m.macId));
  const h = fikstur.filter((m) => m.hafta >= ILK_HAFTA && !m.skor && !iade.has(m.macId)).map((m) => m.hafta);
  return h.length ? Math.min(...h) : null;
}

/** Ertelendi mi: haftasının ortasından 7+ gün sonraya alındı ya da saati 36 saat geçtiği hâlde skoru yok. */
function ertelendi(m, hafta, simdi) {
  const t = hafta.map((x) => Date.parse(x.tarih)).filter(Boolean).sort((a, b) => a - b);
  if (!t.length) return false;
  const orta = t[Math.floor(t.length / 2)]; const z = Date.parse(m.tarih);
  return z ? z > orta + 7 * GUN || simdi > z + 1.5 * GUN : simdi > orta + 7 * GUN;
}

/** Eski liste + güncel fikstür + maç saatleri → yeni liste. Bir kez yayınlanan oran ve iade kararı değişmez. */
export function maclariKur(fikstur, eski, detay, simdi) {
  const hafta = siradakiHafta(fikstur, eski); const guc = gucHesapla(fikstur);
  const bul = Object.fromEntries(fikstur.map((m) => [m.macId, m]));
  const liste = new Map((eski ?? []).map((m) => [m.macId, m]));
  for (const m of fikstur) {
    if (m.hafta !== hafta || m.skor || liste.has(m.macId)) continue;
    liste.set(m.macId, { hafta, macId: m.macId, ev: m.ev, dep: m.dep, tarih: null, skor: null, oran: garajOrani(guc, m.ev.id, m.dep.id) });
  }
  const yeni = [...liste.values()].map((m) => {
    const skor = m.skor ?? (m.iade ? null : bul[m.macId]?.skor) ?? null;
    return { ...m, skor, tarih: (!skor && !m.iade && detay[m.macId]?.tarih) || m.tarih };
  });
  for (const m of yeni) if (!m.skor && !m.iade && ertelendi(m, yeni.filter((x) => x.hafta === m.hafta), simdi)) m.iade = true;
  return yeni.sort((a, b) => a.hafta - b.hafta || String(a.tarih).localeCompare(String(b.tarih)) || a.macId.localeCompare(b.macId));
}

async function calistir() {
  const fikstur = fiksturOku(await getir(`${KOK}?pageID=198`));
  if (fikstur.length < 50) throw new Error(`Fikstür okunamadı (${fikstur.length} maç)`);
  const yol = new URL('../data/iddaa.json', import.meta.url);
  let maclar = existsSync(yol) ? JSON.parse(readFileSync(yol, 'utf8')).maclar : [];
  let hafta = null;
  for (let tur = 0; tur < 2; tur++) { // son ertelenen maç iade edilince aynı çalışmada sonraki hafta açılır
    const h = siradakiHafta(fikstur, maclar);
    if (h === null || h === hafta) break;
    hafta = h; const detay = {};
    for (const m of fikstur.filter((x) => x.hafta === h && !x.skor)) {
      try { detay[m.macId] = macDetayOku(await getir(`${KOK}?pageID=29&macID=${m.macId}`)); } catch (e) { console.warn(`${m.macId}: ${e.message}`); }
    }
    maclar = maclariKur(fikstur, maclar, detay, Date.now());
  }
  if (hafta === null) maclar = maclariKur(fikstur, maclar, {}, Date.now());
  writeFileSync(yol, `${JSON.stringify({ guncelleme: new Date().toISOString(), maclar }, null, 1)}\n`);
  console.log(`${maclar.length} maç yazıldı, sıradaki hafta: ${hafta}`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) calistir().catch((e) => { console.error(e); process.exit(1); });
