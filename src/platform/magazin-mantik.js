// Garaj — Garaj Haber'in magazin olayları (saf): son tamamlanan gecenin coin hareketleri. Yalnız herkesin gördüğü kayıtlardan çıkar, hiçbir şey uydurulmaz.
import { TUR, oyunAdi } from './denetim-mantik.js';
import { oturanlar } from '../masa/kmasa-mantik.js';
import { UCUS_TURU } from '../oyunlar/ucus/tur.js';

const SAAT = 3600_000; const GUN = 24 * SAAT; const TR = 3 * SAAT; const SABAH = 6 * SAAT;
/** Haber olacak en küçük tutarlar. */
const AZ = { ucus: 200, masa: 50, kupon: 50 };
/** Sabah 06.00'da biten son gün: {bas, bit, gun, once}. once: gece yarısını geçtik ama yeni gece daha bitmedi. */
export function sonGece(t) { const gun = Math.floor((t + TR - SABAH) / GUN); const bit = gun * GUN - TR + SABAH; return { bas: bit - GUN, bit, gun, once: Math.floor((t + TR) / GUN) !== gun }; }

/** d: coin verisi (coin.js). → {gece: hepsi akşam altıdan sonra mı, once, gun, l: [{tur, u, r?, oyun, n, kac?}]}; tur: kayip, kazanc, masa, yatan, tutan. */
export function magazinOlaylari(d, simdi) {
  const { bas, bit, gun, once } = sonGece(simdi); const ic = (z) => z >= bas && z < bit; const uye = (u) => !!d.uyeler?.[u]; const D = d.defter ?? {}; const u1 = [];
  for (const [u, l] of Object.entries(D.kasa ?? {})) { if (!uye(u)) continue; const o = {}; for (const k of Object.values(l)) if (UCUS_TURU.has(k.o) && k.bitti && !k.iade && ic(k.z)) { const x = o[TUR[k.o]] ??= { u, oyun: TUR[k.o], n: 0, kac: 0, z: Infinity }; x.n += k.odeme + (k.ek ?? 0) - k.bahis; x.kac++; x.z = Math.min(x.z, k.z); } u1.push(...Object.values(o)); }
  const masa = [];
  for (const [id, m] of Object.entries(d.masalar ?? {})) { const w = m.sonuc?.kazanan; if (!w || !m.bahis || m.tur || !D.masa?.[id] || !ic(m.sonuc.zaman)) continue; const k = [m.kurucu, m.katilim?.uye]; if (k.includes(w) && k.every(uye)) masa.push({ tur: 'masa', u: k.find((x) => x !== w), r: w, oyun: oyunAdi(m.oyun), n: m.bahis, z: m.sonuc.zaman }); }
  for (const [id, m] of Object.entries(d.kmasalar ?? {})) { if (!m.sonuc || !m.bahis || m.tur || !D.masa?.[id] || !ic(m.sonuc.z)) continue; const k = oturanlar(m).map((x) => x.u); if (k.length !== 2 || !k.every(uye)) continue; const n = (m.sonuc.pay?.[k[0]] ?? 0) - m.bahis; if (n) masa.push({ tur: 'masa', u: k[n < 0 ? 0 : 1], r: k[n < 0 ? 1 : 0], oyun: oyunAdi(m.oyun), n: Math.abs(n), z: m.sonuc.z }); }
  const kupon = Object.values(D.kupon ?? {}).flatMap((h) => Object.entries(h).flatMap(([u, l]) => (uye(u) ? l : []).filter((k) => k.durum === 'yatti' || k.durum === 'tuttu').map((k) => ({ tur: k.durum === 'tuttu' ? 'tutan' : 'yatan', u, oyun: TUR.iddaa, n: k.durum === 'tuttu' ? k.odenen - k.yatir : k.yatir, z: Math.max(k.zaman, ...k.ayak.map((a) => Date.parse(a.m?.tarih) || 0)) + 100 * 60_000 })))).filter((x) => ic(x.z));
  const buyuk = (l, az) => l.filter((x) => x.n >= az).sort((a, b) => b.n - a.n || (a.u < b.u ? -1 : 1)); const kayip = buyuk(u1.map((x) => ({ ...x, tur: 'kayip', n: -x.n })), AZ.ucus).filter((x, i, l) => l.findIndex((y) => y.u === x.u) === i).slice(0, 2);
  const l = [...kayip, ...buyuk(u1.map((x) => ({ ...x, tur: 'kazanc' })), AZ.ucus).slice(0, 1), ...buyuk(masa, AZ.masa).slice(0, 1), ...['yatan', 'tutan'].flatMap((t) => buyuk(kupon.filter((x) => x.tur === t), AZ.kupon).slice(0, 1))];
  return { gece: l.every((x) => x.z >= bas + 12 * SAAT), once, gun, l: l.map(({ z, ...x }) => x) };
}
