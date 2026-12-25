// Garaj — TFF maç sayfalarından Galatasaray, Fenerbahçe, Beşiktaş oyuncularının maç istatistiklerini okur, data/oyuncular.json yazar.
// Haftanın 11'i oyuncu kartları bunu kullanır. Sezonun bütün oynanmış maçları fikstürden bulunur; bir kez okunan maç saklanır.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { TAKIMLAR, KOK, getir, fiksturOku } from './tff.mjs';

const coz = (s) => String(s ?? '').replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
/** "45+1.dk" → 45, "75.dk" → 75; okunamazsa null. */
const dakika = (s) => { const m = String(s ?? '').match(/(\d+)/); return m ? Math.min(90, Number(m[1])) : null; };

/** Maç sayfasından iki takımın süre alan oyuncuları: {ev: [...], dep: [...]}; [{no, ad, ilk, dk, gol, kk, sari, kir}]. Kadro açıklanmadıysa boş. */
export function macKadroOku(html) {
  const takim = (n) => {
    const parca = (ad, etiket, ek) => [...html.matchAll(new RegExp(`grdTakim${n}_rpt${ad}_ctl(\\d+)_${etiket}"[^>]*?kisiId=(\\d+)[^>]*>([^<]*)<`, 'g'))].map((m) => ({ id: m[2], ad: coz(m[3]), ek: ek && html.match(new RegExp(`grdTakim${n}_rpt${ad}_ctl${m[1]}_${ek}"[^>]*>([^<]*)<`))?.[1], img: html.match(new RegExp(`grdTakim${n}_rpt${ad}_ctl${m[1]}_k"([^>]*)>`))?.[1] ?? '' }));
    const o = new Map(); const ekle = (l, ilk) => { for (const x of l) o.set(x.id, { no: Number(String(x.ek ?? '').match(/\d+/)?.[0] ?? 0), ad: x.ad, ilk, gir: ilk ? 0 : null, cik: null, gol: 0, kk: 0, sari: 0, kir: 0 }); };
    ekle(parca('Kadrolar', 'lnkOyuncu', 'formaNo'), true); ekle(parca('Yedekler', 'lnkOyuncu', 'formaNo'), false);
    for (const x of parca('Girenler', 'lblGiren', 'og')) if (o.has(x.id)) o.get(x.id).gir = dakika(x.ek);
    for (const x of parca('Cikanlar', 'lblCikan', 'oc')) if (o.has(x.id)) o.get(x.id).cik = dakika(x.ek);
    for (const x of parca('Kartlar', 'lblKart', 'd')) { const y = o.get(x.id); if (!y) continue; if (/k[ıi]rm[ıi]z[ıi]/i.test(x.img)) { y.kir = 1; y.cik ??= dakika(x.ek); } else y.sari++; }
    return o;
  };
  const t = { ev: takim(1), dep: takim(2) };
  // Kendi kalesine atılan gol (K) hangi takımın altında yazarsa yazsın atan oyuncuya işlenir.
  for (const m of html.matchAll(/rptGoller_ctl\d+_lblGol"[^>]*?kisiId=(\d+)[^>]*>([^<]*)</g)) { const y = t.ev.get(m[1]) ?? t.dep.get(m[1]); const tur = m[2].match(/\(([A-Z])\)\s*$/)?.[1]; if (y && tur !== 'S') y[tur === 'K' ? 'kk' : 'gol']++; }
  const bitir = (o) => [...o.values()].filter((x) => x.gir !== null).map(({ gir, cik, sari, ...x }) => ({ ...x, dk: Math.max(1, (cik ?? 90) - gir), sari: Math.min(1, sari), kir: x.kir || (sari > 1 ? 1 : 0) }));
  return { ev: bitir(t.ev), dep: bitir(t.dep) };
}

async function calistir() {
  const { maclar: yakin } = JSON.parse(readFileSync(new URL('../data/maclar.json', import.meta.url), 'utf8')); const ids = new Set(Object.values(TAKIMLAR).map((t) => t.id));
  const tarih = Object.fromEntries(yakin.map((m) => [m.macId, m.tarih])); let fikstur = [];
  try { fikstur = fiksturOku(await getir(`${KOK}?pageID=198`)).filter((m) => ids.has(m.ev.id) || ids.has(m.dep.id)); } catch (e) { console.warn(`Fikstür okunamadı: ${e.message}`); }
  const maclar = fikstur.length > 20 ? fikstur.map((m) => ({ ...m, tarih: tarih[m.macId] ?? '2000-01-01T00:00:00+03:00' })) : yakin; const yol = new URL('../data/oyuncular.json', import.meta.url);
  const veri = existsSync(yol) ? JSON.parse(readFileSync(yol, 'utf8')) : { kaynak: 'tff.org', haftalar: {} }; const simdi = Date.now(); let okunan = 0;
  for (const m of maclar) {
    if (!m.skor || !m.tarih || Date.parse(m.tarih) > simdi) continue; const bizim = Object.entries(TAKIMLAR).filter(([, t]) => t.id === m.ev.id || t.id === m.dep.id); const h = (veri.haftalar[m.hafta] ??= {});
    // Yeni maçlar iki gün boyunca yeniden okunur (skor ve kartlar sonradan düzeltilebiliyor)
    if (bizim.every(([k]) => h[k]?.l.length) && simdi - Date.parse(m.tarih) > 48 * 3600_000) continue;
    const k = macKadroOku(await getir(`${KOK}?pageID=29&macID=${m.macId}`)); okunan++;
    for (const [ad, t] of bizim) { const evMi = t.id === m.ev.id; const l = evMi ? k.ev : k.dep; if (l.length) h[ad] = { mac: m.macId, rakip: (evMi ? m.dep : m.ev).ad, evMi, at: evMi ? m.skor.ev : m.skor.dep, ye: evMi ? m.skor.dep : m.skor.ev, l, ...(h[ad]?.ek ? { ek: h[ad].ek } : {}) }; }
  }
  for (const h of Object.keys(veri.haftalar).sort((a, b) => b - a)) if (!Object.keys(veri.haftalar[h]).length) delete veri.haftalar[h];
  writeFileSync(yol, `${JSON.stringify(veri)}\n`); console.log(`${okunan} maç okundu, haftalar: ${Object.keys(veri.haftalar).join(', ')}`);
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) calistir().catch((e) => { console.error(e); process.exit(1); });
