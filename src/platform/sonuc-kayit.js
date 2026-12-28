// Garaj — biten oyunların kalıcı kaydı. Önce telefonda sıraya girer, sunucu onaylayınca sıradan düşer; bağlantı koparsa sonuç kaybolmaz.
import { onlineMumkun, birKez, degistir } from './bulut.js';
import { uyeKaydi } from './misafir-mantik.js';
import { haftaNo, haftaEkle, haftaBirlestir, haftaKapandi } from './hafta-mantik.js';

let kimim = () => null; let simdi = () => Date.now();
/** Uygulama açılırken bir kez: giriş yapan üyenin kimliği ve sunucu saati nereden okunacak. */
export function sonucKur(kim, saat) { kimim = kim; simdi = saat; }
const AD = 'garaj-sonuc-kuyruk'; const SAKLA = 25 * 24 * 3600_000; const COK = 60; const yazildi = new Set(); let calisiyor = false; let yine = false;
const oku = () => { try { const x = JSON.parse(localStorage.getItem(AD)); return { oda: x?.oda ?? {}, tek: x?.tek ?? {}, hafta: x?.hafta ?? {} }; } catch { return { oda: {}, tek: {}, hafta: {} }; } };
const sakla = (k) => { try { localStorage.setItem(AD, JSON.stringify(k)); } catch { /* yer yok: sonuç yine de bu oturumda gönderilir */ } };
const degis = (f) => { const k = oku(); f(k); sakla(k); };

/** Oda oyununun sonucu. id aynı kaldıkça bir kez yazılır; kur() kaydı yalnız ilk seferde üretir. */
export function sonucKaydet(id, kur) {
  if (yazildi.has(id) || !onlineMumkun()) return; yazildi.add(id); const u = uyeKaydi(kur()); if (!u) return; const x = { ...u, z: Math.round(simdi()) };
  degis((k) => { k.oda[id] = x; const l = Object.entries(k.oda).sort((a, b) => b[1].z - a[1].z); k.oda = Object.fromEntries(l.slice(0, COK)); }); sonuclariGonder();
}
/** Tek kişilik oyun bitti: üyenin oyun sayısı ve toplam puanı artar, haftanın en iyisi yenilenir. */
export function tekOyunBitti(oyun, puan) {
  const u = kimim(); if (!u || !onlineMumkun() || !Number.isFinite(puan) || puan < 0) return;
  degis((k) => { const x = (k.tek[u] ??= {})[oyun] ??= { n: 0, t: 0 }; x.n++; x.t += Math.round(puan); haftaEkle(k.hafta[u] ??= {}, haftaNo(simdi()), oyun, puan); }); sonuclariGonder();
}
/** Bekleyenleri gönderir. Sunucu kabul etmezse kayıt sırada kalır, bir sonraki açılışta yeniden denenir. */
export async function sonuclariGonder() {
  const u = kimim(); if (!u || !onlineMumkun()) return; if (calisiyor) { yine = true; return; } calisiyor = true;
  try {
    const k = oku();
    for (const [id, x] of Object.entries(k.oda)) { if (x.y !== u) continue; if (x.z < simdi() - SAKLA) { degis((q) => { delete q.oda[id]; }); continue; } try { await birKez(`oyunsonu/${id}`, x); degis((q) => { delete q.oda[id]; }); } catch { /* sırada kalır */ } }
    for (const [oyun, x] of Object.entries(k.tek[u] ?? {})) {
      const n = Math.min(100, x.n); const t = n === x.n ? x.t : Math.floor((x.t * n) / x.n); if (!n) continue;
      try { await degistir(`tekil/${oyun}/${u}`, (s) => ({ n: (s?.n ?? 0) + n, t: (s?.t ?? 0) + t, z: { '.sv': 'timestamp' } })); degis((q) => { const y = q.tek[u]?.[oyun]; if (!y) return; y.n -= n; y.t -= t; if (y.n <= 0) delete q.tek[u][oyun]; }); } catch { /* sırada kalır */ }
    }
    for (const [ad, x] of Object.entries(k.hafta[u] ?? {})) {
      const [h, oyun] = ad.split('/'); if (haftaKapandi(Number(h), simdi())) { degis((q) => { delete q.hafta[u]?.[ad]; }); continue; }
      try { await degistir(`haftalik/${h}/${oyun}/${u}`, (s) => ({ ...haftaBirlestir(s, x, Number(h)), z: { '.sv': 'timestamp' } })); degis((q) => { const y = q.hafta[u]?.[ad]; if (!y) return; y.n -= x.n; y.t -= x.t; if (y.n <= 0) delete q.hafta[u][ad]; }); } catch { /* sırada kalır */ }
    }
  } finally { calisiyor = false; if (yine) { yine = false; sonuclariGonder(); } }
}
