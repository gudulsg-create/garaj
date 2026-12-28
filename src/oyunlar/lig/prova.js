// Garaj Ligi — grup provası: 16 hayalî arkadaşla grup sezonunun aynısı, bu telefonda. Saat düğmeyle ilerler. Garaj'da bunun yerini canlı bağlantı alır (aynı işlevler).
import { KULUPLER, LIG_N } from './kadro.js';
import { TARZ, DIZILIS, VARSAYILAN } from './motor.js';
import { KULUP_BILGI } from './sezon.js';
import { deger, donem, kadrosu, bosKasa, girisUcreti } from './transfer.js';
import { sezonuKur, coinHareketleri, macOdulleri, GUN_SAYISI } from './grup.js';
import { firsatBul, enAz, firsatEngel } from './firsat.js';
import { zar, sec, karistir } from './ortak.js';

const KAYIT = 'garaj-ligi-prova-2'; const BEN = 'sen'; const ILK_COIN = 2500;
export function provaKur() {
  const uyeler = { [BEN]: 'Sen', ...Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`a${i + 1}`, `${i + 1}. arkadaş`])) }; let v = null;
  try { v = JSON.parse(localStorage.getItem(KAYIT)); if (v?.s !== 1) v = null; } catch { v = null; }
  const yaz = () => { try { localStorage.setItem(KAYIT, JSON.stringify(v)); } catch { /* yok say */ } };
  const bastan = () => {
    const tohum = `p${Date.now()}`; const r = zar(tohum); const sirali = Object.keys(uyeler).map((u) => ({ u, puan: u === BEN ? 188 : Math.floor(r() * 240) })).sort((a, b) => b.puan - a.puan);
    v = { s: 1, gun: 0, secim: true, sirali, L: { no: 1, tohum, onceki: null, sira: sirali.map((x) => x.u), tercih: {}, karar: {}, islem: {} } }; yaz();
  };
  if (!v) bastan(); const L = () => ({ ...v.L, ad: (u) => uyeler[u] }); let sayac = 0;
  const kayit = (x) => { const id = `${String(Object.keys(L().islem[v.gun] ?? {}).length + 1).padStart(4, '0')}${x.u}`; (L().islem[v.gun] ??= {})[id] = { ...x, z: Date.now() + sayac++ }; return id; };
  /** Bir arkadaş açık artırmada yükseltir; herkesin o oyuncu için bir üst sınırı var. */
  const yukselt = (s, x, r) => { const p = enAz(x); const o = KULUPLER[x.k].oyuncular[x.i]; const u = karistir(Object.entries(s.sahip).filter(([a, k]) => a !== BEN && k !== x.alici && zar(`${L().tohum}|${v.gun}|${x.k}|${x.i}|${a}`)() * 0.9 + 0.5 >= p / deger(o) && bosKasa(s, k) * 0.7 >= p && !firsatEngel(s, k, x.k, x.i, p)), r)[0]; if (u) kayit({ u: u[0], tur: 'teklif', k: x.k, i: x.i, p }); };
  /** Arkadaşların günü: taktik verirler, transfer döneminde bazen sana teklif yaparlar. */
  const arkadaslar = () => {
    const r = zar(`${L().tohum}|gun|${v.gun}`); const g = L().karar[v.gun] ??= {}; for (const u of Object.keys(uyeler)) if (u !== BEN && r() < 0.8) g[u] = JSON.stringify({ t: { ...VARSAYILAN, dizilis: sec(Object.keys(DIZILIS), () => 1, r), tarz: sec(Object.keys(TARZ), () => 1, r), baski: 20 + Math.round(r() * 60), tempo: 20 + Math.round(r() * 60) }, on: Array(11).fill(null) });
    const s = sezonuKur(L(), v.gun, BEN); const r2 = zar(`${L().tohum}|firsat|${v.gun}`); for (const x of s.firsat.l) if (r2() < 0.7) yukselt(s, x, r2); if (donem(s) < 0 || s.kulup < 0 || r() > 0.7) return; const o = sec(kadrosu(s.kulup).filter((x) => x.mv !== 'K'), () => 1, r); const p = Math.max(0.1, Math.round(deger(o) * (0.9 + r() * 0.6) * 10) / 10); const alici = karistir(Object.entries(s.sahip).filter(([u, k]) => u !== BEN && s.kasa[k] >= p && Math.abs(KULUP_BILGI[k].guc - o.guc) < 8), r)[0]; if (alici) kayit({ u: alici[0], tur: 'teklif', k: s.kulup, i: o.i, p });
  };
  return {
    prova: true, ben: BEN, ad: (u) => uyeler[u] ?? u, L, sirali: () => v.sirali, gun: () => v.gun, secimAcik: () => v.secim, yerel: true,
    coin: () => { if (v.secim) return ILK_COIN; const s = sezonuKur(L(), v.gun, BEN); return ILK_COIN + [...coinHareketleri(s), ...macOdulleri(s)].filter((x) => x.u === BEN).reduce((t, x) => t + x.n, 0); },
    tercihYaz(l) { const r = zar(`${L().tohum}|tercih`); const guclu = KULUP_BILGI.map((_, i) => i).sort((a, b) => KULUP_BILGI[a].sira - KULUP_BILGI[b].sira); for (const u of Object.keys(uyeler)) L().tercih[u] = (u === BEN ? l : [...guclu].sort((a, b) => KULUP_BILGI[a].sira + (karistir([0, 3, 6], zar(`${u}${a}`))[0]) - KULUP_BILGI[b].sira - (karistir([0, 3, 6], zar(`${u}${b}`))[0]) + r() * 0.01)).map((k) => KULUPLER[k].id).join(','); v.secim = false; arkadaslar(); yaz(); },
    islemYaz(x) {
      const id = kayit({ ...x, u: BEN }); if (x.tur === 'teklif') { const s = sezonuKur(L(), v.gun, BEN); const y = firsatBul(s, x.k, x.i); if (y) { if (y.alici === s.kulup) yukselt(s, y, zar(`${L().tohum}|${id}`)); return yaz(); } } if (x.tur === 'teklif' && x.k < LIG_N) { const s = sezonuKur(L(), v.gun, BEN); const t = s.teklif.find((y) => y.id === id); const u = s.menajer[x.k]?.u; if (t && u) kayit({ u, tur: x.p >= deger(KULUPLER[x.k].oyuncular[x.i]) * 1.25 ? 'kabul' : 'ret', r: id }); if (sezonuKur(L(), v.gun, BEN).teklif.some((y) => y.id === id)) kayit({ u, tur: 'ret', r: id }); } yaz(); },
    gir(k) { const x = L().karar[v.gun]?.[BEN]; if (!x || !JSON.parse(x).g) this.kararYaz(x ? { ...JSON.parse(x), g: 1 } : { ...k, e: '', g: 2 }); return v.gun < GUN_SAYISI; },
    kararYaz(k) { (L().karar[v.gun] ??= {})[BEN] = JSON.stringify(k); yaz(); },
    ilerle() { if (v.gun < GUN_SAYISI) { v.gun++; if (v.gun < GUN_SAYISI) arkadaslar(); yaz(); } }, sifirla: bastan, giris: () => girisUcreti(1),
  };
}
