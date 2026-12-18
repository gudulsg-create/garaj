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

// ---------- Anket görünümü ----------
// Kendi sorusu olan anket: anket/<id> = {k: açan, s: soru, c: şıklar (satır satır), m: birden fazla seçilebilir, z, bit, iptal, oy: {üye: {c: '0,2', z}}}
const GUN = 86400_000;
export const EN_COK_SIK = 8;
/** Boş ve aynı şıkları atar. */
export const sikTemizle = (l) => { const g = new Set(); return l.map((x) => String(x).replace(/\s+/g, ' ').trim()).filter((x) => x && !g.has(x.toLocaleLowerCase('tr')) && g.add(x.toLocaleLowerCase('tr'))).slice(0, EN_COK_SIK); };
/** Gün anketleri ile serbest anketleri tek biçime getirir: açık olanlar önce, sonra yeniden eskiye. hic: oy verip hiçbirini seçmeyenler. */
export function anketler(gunler, serbest, uyeler, t) {
  const bugun = gunKodu(t); const l = [];
  for (const [id, b] of Object.entries(gunler ?? {})) {
    if (!gecerli(b) || b.iptal || (b.karar ?? b.g.split(',').at(-1)) < bugun) continue; const o = bulusmaOzeti(b, uyeler);
    l.push({ id, yol: 'bulusma', gun: true, k: b.k, z: b.z, soru: 'Hangi gün buluşalım?', not: b.n ?? '', coklu: true, bitti: !!b.karar, karar: b.karar ?? null, veren: o.veren, vermeyen: o.vermeyen, sec: o.gunler.map((s) => ({ ad: gunAdi(s.gun), gun: s.gun, gecti: s.gun < bugun, oy: s.e, belki: s.b })) });
  }
  for (const [id, b] of Object.entries(serbest ?? {})) {
    if (!b || typeof b.s !== 'string' || typeof b.c !== 'string' || b.iptal || (b.bit ? t > b.bit + 3 * GUN : t > b.z + 14 * GUN)) continue;
    const ad = b.c.split('\n').slice(0, EN_COK_SIK); const oy = Object.entries(b.oy ?? {}).filter(([u, x]) => uyeler[u] && typeof x?.c === 'string').map(([u, x]) => [u, x.c.split(',').map(Number).filter((i) => i < ad.length).slice(0, b.m ? EN_COK_SIK : 1)]);
    l.push({ id, yol: 'anket', gun: false, k: b.k, z: b.z, soru: b.s, not: '', coklu: !!b.m, bitti: !!b.bit, karar: null, veren: oy.map(([u]) => u), vermeyen: Object.keys(uyeler).filter((u) => !oy.some(([x]) => x === u)), sec: ad.map((a, i) => ({ ad: a, gecti: false, oy: oy.filter(([, s]) => s.includes(i)).map(([u]) => u), belki: [] })) });
  }
  for (const a of l) { const en = Math.max(0, ...a.sec.map((s) => s.oy.length)); a.onde = en ? a.sec.flatMap((s, i) => (s.oy.length === en ? [i] : [])) : []; a.hic = a.veren.filter((u) => !a.sec.some((s) => s.oy.includes(u) || s.belki.includes(u))); }
  return l.sort((a, b) => a.bitti - b.bitti || b.z - a.z);
}
/** i. şıkka dokununca üyenin yeni seçimi (sıra numaraları); i = -1: hiçbiri. */
export function oyDegistir(a, u, i) { const s = a.sec.flatMap((x, k) => (x.oy.includes(u) ? [k] : [])); if (i < 0) return []; return s.includes(i) ? s.filter((x) => x !== i) : a.coklu ? [...s, i].sort((x, y) => x - y) : [i]; }
/** Seçimin veritabanı karşılığı; null: oy silinir. */
export const oyKaydi = (a, secim) => (a.gun ? a.sec.map((_, i) => (secim.includes(i) ? 'e' : 'h')).join(',') : secim.length ? secim.join(',') : null);
