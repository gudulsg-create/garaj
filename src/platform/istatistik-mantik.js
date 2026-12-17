// Garaj — oyun istatistikleri (saf): biten masalardan kim ne oynadı, kim kimi yendi. Ayrı bir kayıt tutulmaz, her şey masalardan hesaplanır.
import { oturanlar } from '../masa/kmasa-mantik.js';

/** Biten oyunlar, yeniden eskiye: [{id, oyun, z, kim: [üye], kazanan: [üye] | null (bilinmiyor)}]. Boş kazanan listesi berabere demektir. */
export function bitenOyunlar(masalar, kmasalar) {
  const l = [];
  for (const [id, m] of Object.entries(masalar ?? {})) if (m.sonuc && m.katilim) l.push({ id, oyun: m.oyun, z: m.sonuc.zaman, kim: [m.kurucu, m.katilim.uye], kazanan: m.sonuc.kazanan === 'berabere' ? [] : [m.sonuc.kazanan] });
  for (const [id, m] of Object.entries(kmasalar ?? {})) {
    if (!m.sonuc || !m.basla) continue; const kim = oturanlar(m).map((x) => x.u); if (kim.length < 2) continue; const { kz, pay } = m.sonuc; let kazanan = null;
    if (typeof kz === 'string') kazanan = kz.length >= kim.length ? [] : [...kz].map((k) => kim[Number(k)]).filter(Boolean); else if (m.bahis > 0 && pay) kazanan = kim.filter((u) => (pay[u] ?? 0) > m.bahis);
    l.push({ id, oyun: m.oyun, z: m.sonuc.z, kim, kazanan });
  }
  return l.sort((a, b) => b.z - a.z);
}
const bos = () => ({ o: 0, k: 0, y: 0, b: 0 });
const isle = (x, g, u) => { x.o++; if (!g.kazanan) return; if (!g.kazanan.length) x.b++; else if (g.kazanan.includes(u)) x.k++; else x.y++; };
/** Üyenin özeti. o: oynanan, k: kazanılan, y: kaybedilen, b: berabere. seri: üst üste kazanma (şu an ve en uzun). */
export function uyeOzeti(l, u) {
  const t = bos(); const oyunlar = {}; const rakipler = {}; let seri = 0; let enSeri = 0;
  for (const g of [...l].reverse()) {
    if (!g.kim.includes(u)) continue; isle(t, g, u); isle(oyunlar[g.oyun] ??= bos(), g, u); if (!g.kazanan) continue; const ben = g.kazanan.includes(u); if (g.kazanan.length) { seri = ben ? seri + 1 : 0; enSeri = Math.max(enSeri, seri); }
    for (const r of g.kim) { if (r === u) continue; const o = g.kazanan.includes(r); if (ben && o) continue; const x = rakipler[r] ??= { k: 0, y: 0, b: 0 }; if (ben) x.k++; else if (o) x.y++; else if (!g.kazanan.length) x.b++; }
  }
  return { ...t, oyunlar, rakipler, seri, enSeri };
}
/** Her oyunun en çok kazananı: {oyun: {u: [üye], k}} */
export function ustalar(l) {
  const s = {}; for (const g of l) for (const u of g.kazanan ?? []) { const x = s[g.oyun] ??= {}; x[u] = (x[u] ?? 0) + 1; }
  return Object.fromEntries(Object.entries(s).map(([oyun, x]) => { const k = Math.max(...Object.values(x)); return [oyun, { k, u: Object.keys(x).filter((u) => x[u] === k) }]; }));
}
