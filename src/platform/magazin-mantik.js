// Garaj — Garaj Haber'in magazin olayları (saf): son tamamlanan gecenin coin hareketleri. Yalnız herkesin gördüğü kayıtlardan çıkar, hiçbir şey uydurulmaz.
import { TUR, oyunAdi } from './denetim-mantik.js';
import { oturanlar } from '../masa/kmasa-mantik.js';
import { UCUS_TURU } from '../oyunlar/ucus/tur.js';
import { bitenOyunlar } from './istatistik-mantik.js';
import { odaMaclari, siraOyunAdi, TEKLER } from './siralama-mantik.js';

const SAAT = 3600_000; const GUN = 24 * SAAT; const TR = 3 * SAAT; const SABAH = 6 * SAAT;
/** Haber olacak en küçük tutarlar. */
const AZ = { ucus: 200, masa: 50, kupon: 50 };
/** Sabah 06.00'da biten son gün: {bas, bit, gun, once}. once: gece yarısını geçtik ama yeni gece daha bitmedi. */
export function sonGece(t) { const gun = Math.floor((t + TR - SABAH) / GUN); const bit = gun * GUN - TR + SABAH; return { bas: bit - GUN, bit, gun, once: Math.floor((t + TR) / GUN) !== gun }; }

/** Magazine çıkabilen üye: yönetici kendi isteğiyle hiçbir magazin haberinde anılmaz. */
const haberlik = (d) => (u) => !!d.uyeler?.[u] && !d.uyeler[u].yonetici;
/** İki an arasında biten uçuş toplamları, ikili coinli masalar ve kuponlar. */
function olaylar(d, bas, bit) {
  const ic = (z) => z >= bas && z < bit; const uye = haberlik(d); const D = d.defter ?? {}; const u1 = [];
  for (const [u, l] of Object.entries(D.kasa ?? {})) { if (!uye(u)) continue; const o = {}; for (const k of Object.values(l)) if (UCUS_TURU.has(k.o) && k.bitti && !k.iade && ic(k.z)) { const x = o[TUR[k.o]] ??= { u, oyun: TUR[k.o], n: 0, kac: 0, z: Infinity }; x.n += k.odeme + (k.ek ?? 0) - k.bahis; x.kac++; x.z = Math.min(x.z, k.z); } u1.push(...Object.values(o)); }
  const masa = [];
  for (const [id, m] of Object.entries(d.masalar ?? {})) { const w = m.sonuc?.kazanan; if (!w || !m.bahis || m.tur || !D.masa?.[id] || !ic(m.sonuc.zaman)) continue; const k = [m.kurucu, m.katilim?.uye]; if (k.includes(w) && k.every(uye)) masa.push({ tur: 'masa', u: k.find((x) => x !== w), r: w, oyun: oyunAdi(m.oyun), n: m.bahis, z: m.sonuc.zaman }); }
  for (const [id, m] of Object.entries(d.kmasalar ?? {})) { if (!m.sonuc || !m.bahis || m.tur || !D.masa?.[id] || !ic(m.sonuc.z)) continue; const k = oturanlar(m).map((x) => x.u); if (k.length !== 2 || !k.every(uye)) continue; const n = (m.sonuc.pay?.[k[0]] ?? 0) - m.bahis; if (n) masa.push({ tur: 'masa', u: k[n < 0 ? 0 : 1], r: k[n < 0 ? 1 : 0], oyun: oyunAdi(m.oyun), n: Math.abs(n), z: m.sonuc.z }); }
  const kupon = Object.values(D.kupon ?? {}).flatMap((h) => Object.entries(h).flatMap(([u, l]) => (uye(u) ? l : []).filter((k) => k.durum === 'yatti' || k.durum === 'tuttu').map((k) => ({ tur: k.durum === 'tuttu' ? 'tutan' : 'yatan', u, oyun: TUR.iddaa, n: k.durum === 'tuttu' ? k.odenen - k.yatir : k.yatir, z: Math.max(k.zaman, ...k.ayak.map((a) => Date.parse(a.m?.tarih) || 0)) + 100 * 60_000 })))).filter((x) => ic(x.z));
  return { u1, masa, kupon };
}
/** İki saatlik dilimin sırası: İstanbul saatiyle 00.00, 02.00, 04.00… */
export const dilimi = (t) => Math.floor((t + TR) / (2 * SAAT));
const AKIS = 6;
/** İki saatlik akış: son on iki saatin biten her diliminden en büyük olay. Olay yoksa o an zirvede olan rekor sahibi. ek: {sonuc: oda oyunları (oyunsonu), skor: {oyun: {üye: {p, z}}}}. Yeniden eskiye: [{tur, u, r?, oyun, n, kac, no: dilim, bas, bit: saat, dun}] */
export function magazinAkisi(d, simdi, { sonuc = null, skor = null } = {}) {
  const su = dilimi(simdi); const uye = haberlik(d); const K = new Map(); const koy = (z, x, puan) => { const no = dilimi(z); if (no < su - AKIS || no >= su) return; const e = K.get(no); if (!e || puan > e.puan || (puan === e.puan && `${x.u}${x.oyun}` < `${e.x.u}${e.x.oyun}`)) K.set(no, { x, puan }); };
  for (let no = su - AKIS; no < su; no++) { const bas = no * 2 * SAAT - TR; const o = olaylar(d, bas, bas + 2 * SAAT); for (const x of o.u1) { if (Math.abs(x.n) >= AZ.ucus) koy(bas, { ...x, tur: x.n < 0 ? 'kayip' : 'kazanc', n: Math.abs(x.n) }, 1000 + Math.abs(x.n)); } for (const x of o.masa) if (x.n >= AZ.masa) koy(bas, { ...x, kac: 1 }, 1000 + x.n * 2); for (const x of o.kupon) if (x.n >= AZ.kupon) koy(bas, { ...x, kac: 1 }, 1000 + x.n); }
  const coinli = new Set(Object.keys(d.defter?.masa ?? {})); for (const m of [...bitenOyunlar(d.masalar, d.kmasalar).filter((x) => !coinli.has(x.id)), ...odaMaclari(sonuc)]) if (m.kazanan?.length === 1 && m.kim.length > 1 && m.kim.every(uye)) koy(m.z, { tur: 'galip', u: m.kazanan[0], r: m.kim.find((u) => u !== m.kazanan[0]), oyun: siraOyunAdi(m.oyun), n: m.kim.length - 1, kac: 1 }, 300 + m.kim.length);
  const tepe = []; for (const [, yol, oyun] of TEKLER) { const l = Object.entries(skor?.[yol] ?? {}).filter(([u, x]) => d.uyeler?.[u] && x?.p > 0).sort((a, b) => b[1].p - a[1].p || a[1].z - b[1].z); if (!l.length) continue; for (const [u, x] of l) if (uye(u)) koy(x.z, { tur: 'rekor', u, oyun, n: x.p, kac: 1 }, u === l[0][0] ? 900 : 400); if (uye(l[0][0])) tepe.push({ tur: 'zirve', u: l[0][0], oyun, n: l[0][1].p, kac: 1, z: l[0][1].z }); }
  const gun = Math.floor((simdi + TR) / GUN); return Array.from({ length: AKIS }, (_, i) => su - 1 - i).flatMap((no) => { const t = tepe.filter((x) => dilimi(x.z) < no); const x = K.get(no)?.x ?? t[no % t.length]; if (!x) return []; const { z, ...y } = x; return [{ ...y, no, bas: (no * 2) % 24, bit: (no * 2 + 2) % 24, ...(Math.floor(no / 12) < gun ? { dun: true } : {}) }]; });
}
/** d: coin verisi (coin.js). → {gece: hepsi akşam altıdan sonra mı, once, gun, l: [{tur, u, r?, oyun, n, kac?}]}; tur: kayip, kazanc, masa, yatan, tutan. */
export function magazinOlaylari(d, simdi) {
  const { bas, bit, gun, once } = sonGece(simdi); const { u1, masa, kupon } = olaylar(d, bas, bit);
  const buyuk = (l, az) => l.filter((x) => x.n >= az).sort((a, b) => b.n - a.n || (a.u < b.u ? -1 : 1)); const kayip = buyuk(u1.map((x) => ({ ...x, tur: 'kayip', n: -x.n })), AZ.ucus).filter((x, i, l) => l.findIndex((y) => y.u === x.u) === i).slice(0, 2);
  const l = [...kayip, ...buyuk(u1.map((x) => ({ ...x, tur: 'kazanc' })), AZ.ucus).slice(0, 1), ...buyuk(masa, AZ.masa).slice(0, 1), ...['yatan', 'tutan'].flatMap((t) => buyuk(kupon.filter((x) => x.tur === t), AZ.kupon).slice(0, 1))];
  return { gece: l.every((x) => x.z >= bas + 12 * SAAT), once, gun, l: l.map(({ z, ...x }) => x) };
}
