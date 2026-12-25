// Garaj — Haftanın 11'i karnesinin ayrıntıları: asist, şut, faul, kurtarış (ESPN) ve top çalma, araya girme, xG (Highlightly).
// oyuncular.mjs'den sonra çalışır, data/oyuncular.json içindeki takım kaydına `ek` (forma no → sayılar) yazar.
// Highlightly ücretsiz anahtar ister: HIGHLIGHTLY_KEY yoksa o bölüm atlanır, karne ESPN sayılarıyla kalır.
import { writeFileSync, readFileSync } from 'node:fs';

const ESPN = 'https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1';
const HL = 'https://soccer.highlightly.net';
const ADLAR = { gs: 'galatasaray', fb: 'fenerbahce', bjk: 'besiktas' };
const sade = (s) => String(s ?? '').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const bizimMi = (ad, k) => sade(ad).includes(ADLAR[k]);
const sayilar = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v))).map(([k, v]) => [k, Math.round(Number(v) * 100) / 100]));

/** ESPN maç özeti → {forma no: {as, sut, isb, faul, kur}}. */
export function espnOku(ozet, takim) {
  const r = (ozet?.rosters ?? []).find((x) => bizimMi(x.team?.displayName, takim)); const c = {};
  for (const p of r?.roster ?? []) {
    const s = Object.fromEntries((p.stats ?? []).map((x) => [x.name, x.value])); if (!s.appearances || !p.jersey) continue;
    c[p.jersey] = sayilar({ as: s.goalAssists, sut: s.totalShots, isb: s.shotsOnTarget, faul: s.foulsCommitted, kur: s.saves });
  }
  return c;
}
/** Highlightly oyuncu tablosu → {forma no: {as, sut, isb, faul, kur, tc, ak, kp, cal, ik, xg, xa, not}}. */
export function kutuOku(takimlar, takim) {
  const t = (Array.isArray(takimlar) ? takimlar : []).find((x) => bizimMi(x.team?.name, takim)); const c = {};
  for (const p of t?.players ?? []) {
    const s = Array.isArray(p.statistics) ? p.statistics[0] : p.statistics; if (!s || !p.shirtNumber || !p.minutesPlayed) continue;
    c[p.shirtNumber] = sayilar({ as: s.assists, sut: s.shotsTotal, isb: s.shotsOnTarget, faul: s.fouledOthers, kur: s.goalsSaved, tc: s.tacklesTotal, ak: s.interceptionsTotal, kp: s.passesKey, cal: s.dribblesSuccessful, ik: s.duelsWon, xg: s.expectedGoals, xa: s.expectedAssists, not: p.matchRating });
  }
  return c;
}
/** İki kaynağı oyuncu oyuncu birleştirir; ikincide olan sayı öne geçer. */
export const birlestir = (a = {}, b = {}) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((n) => [n, { ...a[n], ...b[n] }]));

async function al(url, headers = {}) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Garaj arkadas grubu uygulamasi)', ...headers }, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`${new URL(url).pathname} → ${r.status}`); return r.json();
}
const onbellek = new Map(); const bir = (url, h) => { if (!onbellek.has(url)) onbellek.set(url, al(url, h)); return onbellek.get(url); };

async function calistir() {
  const yol = new URL('../data/oyuncular.json', import.meta.url); const veri = JSON.parse(readFileSync(yol, 'utf8'));
  const { maclar } = JSON.parse(readFileSync(new URL('../data/maclar.json', import.meta.url), 'utf8')); const tarihler = new Map(maclar.map((m) => [m.macId, m.tarih]));
  const anahtar = process.env.HIGHLIGHTLY_KEY; const simdi = Date.now(); let yazilan = 0;
  for (const h of Object.values(veri.haftalar)) for (const [k, t] of Object.entries(h)) {
    const tarih = tarihler.get(t.mac); if (!tarih) continue; const gun = tarih.slice(0, 10); const yeni = simdi - Date.parse(tarih) < 48 * 3600_000; const varHl = Object.values(t.ek ?? {}).some((x) => x.tc !== undefined);
    const dene = async (ad, is) => { try { return await is(); } catch (e) { console.warn(`${ad}: ${k} ${gun}: ${e.message}`); return {}; } };
    const espn = t.ek && !yeni ? {} : await dene('ESPN', async () => { const m = (await bir(`${ESPN}/scoreboard?dates=${gun.replaceAll('-', '')}`)).events?.find((e) => bizimMi(e.name, k)); return m ? espnOku(await bir(`${ESPN}/summary?event=${m.id}`), k) : {}; });
    const hl = !anahtar || (varHl && !yeni) ? {} : await dene('Highlightly', async () => { const b = { 'x-rapidapi-key': anahtar }; const m = (await bir(`${HL}/matches?date=${gun}&countryCode=TR&timezone=Europe/Istanbul&limit=100`, b)).data?.find((e) => (bizimMi(e.homeTeam?.name, k) || bizimMi(e.awayTeam?.name, k)) && sade(e.league?.name).includes('super lig')); if (!m) { console.warn(`Highlightly: ${k} ${gun} maçı bulunamadı`); return {}; } return kutuOku(await bir(`${HL}/box-score/${m.id}`, b), k); });
    const ek = birlestir(birlestir(t.ek, espn), hl); if (Object.keys(ek).length && JSON.stringify(ek) !== JSON.stringify(t.ek)) { t.ek = ek; yazilan++; }
  }
  writeFileSync(yol, `${JSON.stringify(veri)}\n`); console.log(`${yazilan} takımın ayrıntısı yazıldı${anahtar ? '' : ' (Highlightly anahtarı yok: top çalma ve xG atlandı)'}`);
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) calistir().catch((e) => { console.error(e); process.exit(1); });
