// Garaj — Teker Düşür: tekerler yukarıdan bırakılır, aynı boy iki teker değince bir büyüğü olur.
export const W = 360;
export const H = 500;
export const CIZGI = 92;
export const BIRAKMA_Y = 46;
export const TEKER = [['Bilye', 13], ['Oyuncak', 18], ['Kaykay', 25], ['Scooter', 32], ['Bisiklet', 40], ['Motosiklet', 49], ['Otomobil', 59], ['Jip', 70], ['Kamyon', 82], ['Traktör', 95]].map(([ad, r]) => ({ ad, r }));
const YERCEKIMI = 1300; const BEKLE = 0.5; const TASMA = 1.6;

export function tekerKur(rast = Math.random) { const sec = () => Math.floor(rast() * 5); return { rast, teker: [], eldeki: Math.floor(rast() * 3), siradaki: sec(), bekle: 0, puan: 0, tasma: 0, bitti: false, pat: [], sonId: 0 }; }
export const sigdir = (s, x) => { const { r } = TEKER[s.eldeki]; return Math.max(r, Math.min(W - r, x)); };
export function birak(s, x) {
  if (s.bitti || s.bekle > 0) return false;
  s.teker.push({ id: ++s.sonId, k: s.eldeki, x: sigdir(s, x) + (s.rast() - 0.5) * 0.4, y: BIRAKMA_Y, vx: 0, vy: 0, yas: 0, aci: 0 });
  s.eldeki = s.siradaki; s.siradaki = Math.floor(s.rast() * 5); s.bekle = BEKLE; return true;
}
function birlestir(s, a, b) {
  const k = a.k + 1; const x = (a.x + b.x) / 2; const y = (a.y + b.y) / 2; s.teker = s.teker.filter((t) => t !== a && t !== b); s.puan += (k * (k + 1)) / 2; s.pat.push({ x, y, r: TEKER[a.k].r, t: 0 });
  if (k < TEKER.length) s.teker.push({ id: ++s.sonId, k, x, y, vx: 0, vy: 0, yas: Math.min(a.yas, b.yas), aci: a.aci }); else s.puan += 100;
}
export function tekerAdim(s, dt) {
  for (const p of s.pat) p.t += dt; s.pat = s.pat.filter((p) => p.t < 0.35); if (s.bitti) return;
  s.bekle = Math.max(0, s.bekle - dt); const l = s.teker;
  for (const t of l) { t.yas += dt; t.ox = t.x; t.oy = t.y; t.vy += YERCEKIMI * dt; t.x += t.vx * dt; t.y += t.vy * dt; }
  const esler = [];
  for (let n = 0; n < 8; n++) {
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i]; const b = l[j]; const ra = TEKER[a.k].r; const rb = TEKER[b.k].r; const dx = b.x - a.x; const dy = b.y - a.y; const u = Math.hypot(dx, dy) || 0.01; const g = ra + rb - u; if (g <= 0) continue;
      if (a.k === b.k && !n) esler.push([a, b]);
      const ma = ra * ra; const mb = rb * rb; const p = (g * 0.8) / (ma + mb) / u; a.x -= dx * p * mb; a.y -= dy * p * mb; b.x += dx * p * ma; b.y += dy * p * ma;
    }
    for (const t of l) { const { r } = TEKER[t.k]; t.x = Math.max(r, Math.min(W - r, t.x)); t.y = Math.min(H - r, t.y); }
  }
  for (const t of l) { const sinir = (v) => Math.max(-900, Math.min(900, v)); t.vx = sinir((t.x - t.ox) / dt) * 0.985; t.vy = sinir((t.y - t.oy) / dt) * 0.995; if (t.vy < -140) t.vy = -140; t.aci += (t.x - t.ox) / TEKER[t.k].r; }
  const biten = new Set(); for (const [a, b] of esler) { if (biten.has(a) || biten.has(b)) continue; biten.add(a); biten.add(b); birlestir(s, a, b); }
  s.tasma = s.teker.some((t) => t.yas > 1 && t.y - TEKER[t.k].r < CIZGI) ? s.tasma + dt : 0; if (s.tasma > TASMA) s.bitti = true;
}
