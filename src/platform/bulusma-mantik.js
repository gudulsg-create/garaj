// Garaj — buluşma oylaması (saf). Kayıt: {k: açan, n: not, g: 'YYYY-AA-GG,…', z, karar, iptal, oy: {üye: {c: 'e,b,h', z}}}; c, günlerle aynı sırada.
const TR = 3 * 3600_000;
export const OY = { e: 'Gelirim', b: 'Belki', h: 'Gelemem' };
export const gunKodu = (t) => new Date(t + TR).toISOString().slice(0, 10);
export const gunZamani = (g) => Date.parse(`${g}T12:00:00+03:00`);
export const gunAdi = (g, ek = {}) => new Date(gunZamani(g)).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul', ...ek });
/** Seçilebilecek günler: bugünden başlayarak 14 gün. */
export const secilebilir = (t) => Array.from({ length: 14 }, (_, i) => gunKodu(t + i * 86400_000));
const gecerli = (b) => b && typeof b.g === 'string' && b.k;
/** Süren oylama ya da günü gelmemiş karar: en yenisi. */
export function aktifBulusma(veri, t) { const bugun = gunKodu(t); const l = Object.entries(veri ?? {}).filter(([, b]) => gecerli(b) && !b.iptal && (b.karar ?? b.g.split(',').at(-1)) >= bugun).sort((a, b) => b[1].z - a[1].z); return l.length ? { id: l[0][0], ...l[0][1] } : null; }
export function bulusmaOzeti(b, uyeler) {
  const g = b.g.split(','); const oy = Object.entries(b.oy ?? {}).filter(([u, x]) => uyeler[u] && typeof x.c === 'string').map(([u, x]) => [u, x.c.split(',')]);
  const gunler = g.map((gun, i) => { const s = { gun, e: [], b: [], h: [] }; for (const [u, c] of oy) s[c[i]]?.push(u); return s; }); const puan = (s) => s.e.length * 100 + s.b.length; const en = Math.max(0, ...gunler.map(puan));
  return { gunler, eniyi: en ? gunler.filter((s) => puan(s) === en).map((s) => s.gun) : [], veren: oy.map(([u]) => u), vermeyen: Object.keys(uyeler).filter((u) => !oy.some(([x]) => x === u)) };
}
