// Garaj — TFF resmi sitesinden Galatasaray, Fenerbahçe, Beşiktaş maçlarını okur, data/maclar.json yazar.
// GitHub Actions zamanlanmış görevi çalıştırır: node araclar/tff.mjs
import { writeFileSync, readFileSync, existsSync } from 'node:fs';

export const TAKIMLAR = {
  gs: { id: '3604', ad: 'Galatasaray' },
  fb: { id: '3592', ad: 'Fenerbahçe' },
  bjk: { id: '3590', ad: 'Beşiktaş' },
};
export const KOK = 'https://www.tff.org/Default.aspx';

const temiz = (s) => String(s ?? '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();

/** "Fikstür Listesi" bölümünden bütün maçlar: hafta, ev, dep, macId, skor (oynanmadıysa null). */
export function fiksturOku(html) {
  const maclar = [];
  const parcalar = html.split(/>(\d+)\.Hafta</);
  for (let i = 1; i < parcalar.length; i += 2) {
    const hafta = Number(parcalar[i]);
    const sat = /kulupId=(\d+)">([^<]+)<\/a><\/td>\s*<td[^>]*><a href="\/Default\.aspx\?pageID=29&macId=(\d+)">([^<]*)<\/a><\/td>\s*<td[^>]*><a href="\/Default\.aspx\?pageID=28&kulupId=(\d+)">([^<]+)<\/a>/g;
    for (const m of parcalar[i + 1].matchAll(sat)) {
      const s = m[4].match(/(\d+)\s*-\s*(\d+)/);
      maclar.push({ hafta, macId: m[3], ev: { id: m[1], ad: temiz(m[2]) }, dep: { id: m[5], ad: temiz(m[6]) }, skor: s ? { ev: Number(s[1]), dep: Number(s[2]) } : null });
    }
  }
  return maclar;
}

/** Resmi puan cetveli, sırasıyla: [{id, ad, o, g, b, m, a, y, av, p}]. Bulunamazsa boş. */
export function puanOku(html) {
  return [...html.matchAll(/_lnkTakim"[^>]*kulupID=(\d+)">\s*\d+\.([^<]+)<\/a>([\s\S]*?)<\/tr>/g)].flatMap((x) => {
    const s = [...x[3].matchAll(/<span[^>]*>\s*(-?\d+)\s*<\/span>/g)].map((y) => Number(y[1])); if (s.length !== 8) return [];
    const [o, g, b, m, a, y, av, p] = s; return [{ id: x[1], ad: temiz(x[2]), o, g, b, m, a, y, av, p }];
  });
}

/** Maç detay sayfasından stadyum, şehir, tarih (Türkiye saati) ve orta hakem. */
export function macDetayOku(html) {
  const stad = temiz(html.match(/lnkStad"[^>]*>([^<]+)</)?.[1] ?? '') || null;
  const [stadyum, sehir] = stad ? stad.split(/\s+-\s+/) : [null, null];
  const t = html.match(/lblTarih">(\d{2})\.(\d{2})\.(\d{4})\s*-\s*(\d{2}):(\d{2})</);
  const tarih = t ? `${t[3]}-${t[2]}-${t[1]}T${t[4]}:${t[5]}:00+03:00` : null;
  const hakem = temiz(html.match(/lnkHakem"[^>]*>([^<(]+)\(Hakem\)/)?.[1] ?? '') || null;
  return { stadyum: stadyum ?? null, sehir: sehir ?? null, tarih, hakem };
}

const sonuc = (gol, yenen) => (gol > yenen ? 'G' : gol === yenen ? 'B' : 'M');

/** Her takımın son 5 maçı (en yeni önce) ve her takımın sıradaki (oynanmamış ilk) maçı. */
export function ozetCikar(fikstur) {
  const form = {}; const siradaki = new Map();
  for (const [k, t] of Object.entries(TAKIMLAR)) {
    const benim = fikstur.filter((m) => m.ev.id === t.id || m.dep.id === t.id).sort((a, b) => a.hafta - b.hafta);
    form[k] = benim.filter((m) => m.skor).slice(-5).reverse().map((m) => {
      const evMi = m.ev.id === t.id;
      const [gol, yenen] = evMi ? [m.skor.ev, m.skor.dep] : [m.skor.dep, m.skor.ev];
      return { hafta: m.hafta, macId: m.macId, evMi, rakip: evMi ? m.dep.ad : m.ev.ad, skor: `${m.skor.ev}-${m.skor.dep}`, sonuc: sonuc(gol, yenen) };
    });
    const s = benim.find((m) => !m.skor);
    if (s) siradaki.set(s.macId, s);
  }
  return { form, siradaki: [...siradaki.values()] };
}

export async function getir(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Garaj arkadas grubu uygulamasi)' } });
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return new TextDecoder('windows-1254').decode(await r.arrayBuffer());
}

async function calistir() {
  const sayfa = await getir(`${KOK}?pageID=198`); const fikstur = fiksturOku(sayfa); const puan = puanOku(sayfa);
  if (fikstur.length < 50) throw new Error(`Fikstür okunamadı (${fikstur.length} maç)`);
  const { form, siradaki } = ozetCikar(fikstur);
  const maclar = [];
  for (const m of siradaki) {
    const d = macDetayOku(await getir(`${KOK}?pageID=29&macID=${m.macId}`));
    // Şehir yazmıyorsa (ör. Şükrü Saracoğlu) ev sahibimiz İstanbul takımıdır.
    const ist = Object.values(TAKIMLAR).some((t) => t.id === m.ev.id);
    maclar.push({ ...m, ...d, sehir: d.sehir ?? (ist ? 'İSTANBUL' : null) });
  }
  // Tahmin puanlaması için: bizim takımların oynanmış maçlarının sonuçları
  const ids = new Set(Object.values(TAKIMLAR).map((t) => t.id));
  const sonuclar = Object.fromEntries(fikstur.filter((m) => m.skor && (ids.has(m.ev.id) || ids.has(m.dep.id))).map((m) => [m.macId, m.skor]));
  const veri = { guncelleme: new Date().toISOString(), kaynak: 'tff.org', takimlar: TAKIMLAR, maclar, form, sonuclar, puan };
  const yol = new URL('../data/maclar.json', import.meta.url);
  const eski = existsSync(yol) ? JSON.parse(readFileSync(yol, 'utf8')) : null;
  if (puan.length < 10) { console.warn(`Puan cetveli okunamadı (${puan.length} takım), eskisi kalıyor`); veri.puan = eski?.puan ?? []; }
  // Daha önce bilinen maç bilgileri (tarih, stadyum) korunur; oynanmış maçlar da sonuçlarla puanlanabilsin diye eklenir.
  if (eski?.maclar) for (const e of eski.maclar) if (!veri.maclar.some((m) => m.macId === e.macId)) veri.maclar.push({ ...e, skor: sonuclar[e.macId] ?? e.skor ?? null });
  veri.maclar.sort((a, b) => String(a.tarih).localeCompare(String(b.tarih)));
  writeFileSync(yol, `${JSON.stringify(veri, null, 1)}\n`);
  console.log(`${maclar.length} sıradaki maç, ${Object.keys(sonuclar).length} sonuç yazıldı`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) calistir().catch((e) => { console.error(e); process.exit(1); });
