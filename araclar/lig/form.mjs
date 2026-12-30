// Garaj Ligi — oyuncuların gerçek formu: son 5 lig maçının kart puanından +2 … −1 güç. Günde bir kez data/lig-form.json'a o günün kaydını ekler.
// Kullanım: node araclar/lig/form.mjs. Kaynak ESPN. Yazılmış bir gün asla değiştirilmez: grup sezonu her telefonda aynı kayıttan hesaplanır.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { HAM } from '../../src/oyunlar/lig/kadro-ham.js';
import { AVRUPA_HAM } from '../../src/oyunlar/lig/avrupa.js';
import { formEki } from '../../src/oyunlar/lig/form.js';
import { kartPuani } from '../../src/platform/oyuncu-kart.js';
import { ESPN, KOK, ortak, parca } from './espn.mjs';

/** Kulüplerimizin oynadığı ligler; ilki okunamazsa o gün kayıt yazılmaz, ötekiler okunamazsa o ligin kulüpleri bir önceki formda kalır. */
const LIGLER = ['tur.1', 'eng.1', 'esp.1', 'ger.1', 'ita.1', 'fra.1', 'por.1', 'ned.1', 'bel.1', 'sco.1', 'gre.1', 'aut.1', 'den.1', 'nor.1', 'swe.1', 'sui.1', 'cze.1', 'cyp.1', 'uefa.champions', 'uefa.europa', 'uefa.europa.conf'];
const SON = 5; const EN_AZ_MAC = 3; const AY = 3;
export const trGun = (z) => new Date(z + 3 * 3600_000).toISOString().slice(0, 10);
/** Son birkaç ay, ESPN'in istediği biçimde: ['202610', '202611', '202612'] */
export const aylar = (gun, n = AY) => Array.from({ length: n }, (_, i) => { const t = new Date(`${gun.slice(0, 7)}-15T12:00:00Z`); t.setUTCMonth(t.getUTCMonth() - (n - 1 - i)); return t.toISOString().slice(0, 7).replace('-', ''); });

/** Maç özetinden süre alan oyuncular: {espn takım kimliği: [{no, ad, s: {dk, gol, kk, sari, kir, at, ye}}]} */
export function macOku(e, j) {
  const skor = Object.fromEntries(e.competitions[0].competitors.map((c) => [String(c.team.id), Number(c.score)])); const cikis = {}; const giris = {};
  for (const x of j.keyEvents ?? []) { const dk = Math.min(90, Math.round((x.clock?.value ?? 0) / 60)); const [a, b] = (x.participants ?? []).map((p) => p.athlete?.id); if (x.type?.type === 'substitution') { giris[a] = dk; cikis[b] = dk; } else if (/red card/i.test(x.type?.text ?? '')) cikis[a] = dk; }
  return Object.fromEntries((j.rosters ?? []).filter((r) => r.roster).map((r) => { const t = String(r.team.id); const ye = Object.entries(skor).find(([k]) => k !== t)?.[1] ?? 0;
    return [t, r.roster.filter((p) => p.starter || p.subbedIn).map((p) => { const g = (n) => p.stats?.find((x) => x.name === n)?.value ?? 0; const { id } = p.athlete; return { no: String(p.jersey ?? ''), ad: p.athlete.displayName, s: { dk: Math.max(1, (cikis[id] ?? 90) - (p.starter ? 0 : giris[id] ?? 90)), gol: g('totalGoals'), kk: g('ownGoals'), sari: g('yellowCards') ? 1 : 0, kir: g('redCards') ? 1 : 0, at: skor[t] ?? 0, ye } }; })]; }));
}
/** Kadro satırındaki oyuncuyu maç listesinde bulur: önce adı ve numarası, sonra yalnız adı. */
const bul = (l, no, ad) => l.find((x) => x.no === no && ortak(x.ad, ad)) ?? l.find((x) => ortak(x.ad, ad) >= Math.min(2, parca(ad).length, parca(x.ad).length) && ortak(x.ad, ad) > 0);
/** Kulübün son maçlarından oyuncu formu: {forma no: ek}; ek 0 olan yazılmaz. k: kadro metni, maclar: eskiden yeniye [[oyuncular]] */
export function kulupFormu(k, maclar) {
  const f = {}; for (const satir of k.trim().split('\n')) { const [no, ad, mv] = satir.split('|'); const p = maclar.slice(-SON).map((l) => bul(l, no, ad)).filter(Boolean).map((x) => kartPuani(x.s, mv)); const n = p.length ? formEki(Math.round(p.reduce((a, b) => a + b, 0) / p.length)) : 0; if (n) f[no] = n; } return f;
}
/** Yeni günü kayda ekler; o gün zaten varsa ya da hiçbir şey değişmediyse gün eklenmez. */
export function kaydaEkle(v, gun, yeni) {
  const son = Object.keys(v.gunler).sort().at(-1); const dolu = { ...(son ? v.gunler[son] : {}), ...yeni }; const sirali = Object.fromEntries(Object.entries(dolu).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
  if (!v.gunler[gun] && !(son > gun) && JSON.stringify(sirali) !== JSON.stringify(v.gunler[son] ?? null)) v.gunler[gun] = sirali; v.bakildi = gun; return v;
}
async function getir(yol) { for (let i = 0; ; i++) { try { const r = await fetch(`${KOK}/${yol}`, { signal: AbortSignal.timeout(25_000) }); if (!r.ok) throw new Error(`${r.status}`); return await r.json(); } catch (e) { if (i >= 2) throw new Error(`${yol}: ${e.message}`); await new Promise((r) => { setTimeout(r, 1500 * (i + 1)); }); } } }
/** İşleri aynı anda en çok n tane yürütür. */
async function sirayla(l, n, is) { const q = [...l]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await is(q.shift()); })); }

async function calistir() {
  const yol = fileURLToPath(new URL('../../data/lig-form.json', import.meta.url)); const v = existsSync(yol) ? JSON.parse(readFileSync(yol, 'utf8')) : { gunler: {} }; v.gunler ??= {}; const gun = trGun(Date.now());
  if (v.bakildi === gun) { console.log('Bugünün formu zaten alındı.'); return; }
  const kulup = new Map([...HAM.map((h) => [String(ESPN[h.id]), h]), ...AVRUPA_HAM.map((h) => [h.id.slice(1), h])]); const maclar = new Map(); // espn kimliği → [{e, lig}]
  await sirayla(LIGLER, 5, async (lig) => {
    try { const l = (await Promise.all(aylar(gun).map((a) => getir(`${lig}/scoreboard?dates=${a}`)))).flatMap((x) => x.events ?? []).filter((e) => e.status?.type?.completed);
      for (const e of l) for (const c of e.competitions[0].competitors) { const t = String(c.team.id); if (kulup.has(t)) maclar.set(t, [...(maclar.get(t) ?? []), { e, lig }]); }
    } catch (x) { if (lig === LIGLER[0]) throw x; console.warn('okunamadı', x.message); }
  });
  for (const [t, l] of maclar) { const yerli = l.filter((x) => !x.lig.startsWith('uefa')); const s = (yerli.length >= EN_AZ_MAC ? yerli : l).sort((a, b) => (a.e.date < b.e.date ? -1 : 1)).slice(-SON); if (s.length >= EN_AZ_MAC) maclar.set(t, s); else maclar.delete(t); }
  const ozet = new Map(); const gerek = new Map([...maclar.values()].flat().map((x) => [x.e.id, x]));
  await sirayla(gerek.values(), 8, async ({ e, lig }) => { try { ozet.set(e.id, macOku(e, await getir(`${lig}/summary?event=${e.id}`))); } catch (x) { console.warn('okunamadı', x.message); } });
  const yeni = {}; for (const [t, l] of maclar) { const o = l.map((x) => ozet.get(x.e.id)?.[t]).filter((x) => x?.length); if (o.length >= EN_AZ_MAC) yeni[kulup.get(t).id] = kulupFormu(kulup.get(t).k, o); }
  const bizim = HAM.filter((h) => yeni[h.id]).length; if (bizim < HAM.length / 2) throw new Error(`Süper Lig'den yalnız ${bizim} kulübün formu bulundu, kayıt yazılmadı`);
  writeFileSync(yol, `${JSON.stringify(kaydaEkle(v, gun, yeni))}\n`); console.log(`${gun}: ${Object.keys(yeni).length} kulübün formu alındı, ${gerek.size} maça bakıldı.`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) calistir().catch((e) => { console.error(e.message); process.exit(1); });
