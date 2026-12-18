// Garaj — Uçan Kafa: profil fotoğrafın garajda uçar. Yerden lastik yığını, tavandan zincirli motor gelir; aradaki somunlar ek puandır.
export const W = 360;
export const H = 560;
export const ZEMIN = 520;
export const KAFA_X = 100;
export const KAFA_R = 21;
export const ENGEL_W = 62;
const YERCEKIMI = 1450; const ZIPLA = -420; const ARALIK = 215;
const hiz = (s) => Math.min(225, 145 + s.gecilen * 2.2); const acik = (s) => Math.max(148, 190 - s.sayac * 1.4);

export function ucusKur(rast = Math.random) { return { rast, y: 240, vy: 0, engel: [], yol: 0, sayac: 0, gecilen: 0, puan: 0, somun: 0, basladi: false, bitti: false }; }
export function zipla(s) { if (s.bitti) return; s.basladi = true; s.vy = ZIPLA; }

function yeniEngel(s) {
  const once = s.engel.at(-1); const a = acik(s); const alt = 60 + a / 2; const ust = ZEMIN - 50 - a / 2;
  let orta = alt + s.rast() * (ust - alt); if (once) orta = Math.max(once.orta - 105, Math.min(once.orta + 105, orta));
  s.engel.push({ x: once ? once.x + ARALIK : W + 80, orta, a, somun: s.sayac % 3 === 2 ? orta + (s.rast() - 0.5) * (a - 90) : null }); s.sayac++;
}
const degdi = (s, x, ust, alt) => { const yx = Math.max(x - ENGEL_W / 2, Math.min(KAFA_X, x + ENGEL_W / 2)); const yy = Math.max(ust, Math.min(s.y, alt)); return Math.hypot(KAFA_X - yx, s.y - yy) < KAFA_R - 3; };

export function ucusAdim(s, dt) {
  if (!s.basladi || s.bitti) return;
  while (s.engel.length < 4) yeniEngel(s);
  const v = hiz(s) * dt; s.yol += v; s.vy += YERCEKIMI * dt; s.y += s.vy * dt; if (s.y < KAFA_R) { s.y = KAFA_R; s.vy = 0; }
  for (const e of s.engel) {
    e.x -= v;
    if (degdi(s, e.x, -50, e.orta - e.a / 2) || degdi(s, e.x, e.orta + e.a / 2, ZEMIN)) s.bitti = true;
    if (e.somun !== null && Math.hypot(KAFA_X - e.x, s.y - e.somun) < KAFA_R + 13) { e.somun = null; s.somun++; s.puan += 2; }
    if (!e.gecti && e.x < KAFA_X) { e.gecti = true; s.gecilen++; s.puan++; }
  }
  if (s.engel[0].x < -ENGEL_W) s.engel.shift();
  if (s.y > ZEMIN - KAFA_R) { s.y = ZEMIN - KAFA_R; s.bitti = true; }
}
