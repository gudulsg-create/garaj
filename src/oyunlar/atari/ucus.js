// Uçan Kafa. Uzunluklar piksel, süreler saniye.
export const W = 360;
export const H = 560;
export const ZEMIN = 520;
export const KAFA_X = 100;
export const KAFA_R = 21;
export const ENGEL_W = 62;
const G = 1450; const YARI = ENGEL_W / 2;
const sinir = (v, a, b) => Math.max(a, Math.min(b, v));

export function ucusKur(rast = Math.random) {
  return { rast, y: 240, vy: 0, engel: [], yol: 0, sayac: 0, gecilen: 0, puan: 0, somun: 0, basladi: false, bitti: false,
    tutuyor: false, nefes: 1, aci: 0, va: 0, seri: 0, kalkan: false, dokunmaz: 0, esya: [], pat: [] };
}
export function zipla(s) {
  if (s.bitti) return;
  s.basladi = true; s.vy = -430; s.va = -4;
}
export function tut(s, acik) { s.tutuyor = acik; }

function yeniEngel(s) {
  const once = s.engel.at(-1); const id = ++s.sayac;
  const a = Math.max(128, 198 - (id - 1) * 2.3); const fark = Math.min(95, 50 + id * 2);
  let orta = 64 + a / 2 + s.rast() * (ZEMIN - 124 - a);
  if (once) orta = sinir(orta, once.orta - fark, once.orta + fark);
  const x = once ? once.x + 215 : W + 80; const boy = orta - a / 2;
  const aci = Math.min(0.18, 24 / boy) * sinir((id - 8) / 24, 0, 1) * (id % 2 ? 1 : -1);
  const somun = id % 3 === 0 ? orta + (s.rast() - 0.5) * (a - 90) : null;
  s.engel.push({ id, x, orta, a, somun, somunAl: false, gecti: false, alt: { y: orta + a / 2, ez: 0, ve: 0 },
    lamba: { aci, va: 0, x, y: boy, boy } });
  if (id % 9 === 5 && s.rast() < 0.75) s.esya.push({ id, t: 'kalkan', x, y: orta });
}

function hareket(e, dt) {
  const l = e.lamba;
  l.va -= G / l.boy * Math.sin(l.aci) * dt; l.aci += l.va * dt;
  l.x = e.x + l.boy * Math.sin(l.aci); l.y = l.boy * Math.cos(l.aci);
  const m = e.alt;
  m.ve -= (310 * m.ez + 21 * m.ve) * dt;
  m.ez = sinir(m.ez + m.ve * dt, 0, 1);
  if (!m.ez) m.ve = 0;
  m.y = e.orta + e.a / 2 + m.ez * 12;
}

function olay(s, tur, x, y, puan = 0) {
  s.puan += puan; s.pat.push({ t: 0, tur, x, y, puan });
}
function carp(s, ust) {
  if (s.dokunmaz) return;
  s.va = ust ? 8 : -8;
  if (s.kalkan) {
    s.kalkan = false; s.dokunmaz = 1.2; s.vy = ust ? 185 : -390;
    olay(s, 'kirildi', KAFA_X, s.y);
  } else { s.bitti = true; olay(s, 'carp', KAFA_X, s.y); }
}

// Ağzın yerel eksenlerinde 38 px yüksekliğinde, yukarı daralan hasır gövde.
function lambaMesafe(l, y) {
  const dx = KAFA_X - l.x; const dy = y - l.y;
  const x = Math.abs(dx * Math.cos(l.aci) + dy * Math.sin(l.aci));
  const h = dx * Math.sin(l.aci) - dy * Math.cos(l.aci);
  if (h <= 0) return Math.hypot(Math.max(0, x - YARI), h);
  if (h >= 38 && x <= 14) return h - 38;
  if (h <= 38 && x <= YARI - h * 17 / 38) return 0;
  const t = sinir(((YARI - x) * 17 + h * 38) / (17 ** 2 + 38 ** 2), 0, 1);
  return Math.hypot(x - YARI + 17 * t, h - 38 * t);
}

function gecis(s, e) {
  const m = e.alt; const l = e.lamba;
  const dx = Math.max(0, Math.abs(e.x - KAFA_X) - YARI);
  const alt = Math.hypot(dx, Math.max(0, m.y - s.y)) - KAFA_R;
  const ust = lambaMesafe(l, s.y) - KAFA_R;
  if (alt <= 0 && !s.dokunmaz) {
    if (s.vy > 0 && m.y - s.y >= KAFA_R * 0.7) {
      s.y = m.y - KAFA_R; m.ve = sinir(s.vy * 0.08, 14, 36);
      s.vy = -sinir(290 + s.vy * 0.25, 320, 440); s.va = -5;
      if (!m.yay) { m.yay = true; olay(s, 'yay', e.x, m.y, 1); }
    } else carp(s, false);
  }
  // İp çarpışmaz. Geçiş çizgisini gövdenin üstünde kesmek yasak.
  if (!e.gecti && e.x <= KAFA_X && s.y < l.y - 38) carp(s, true);
  else if (ust <= 0 && !s.dokunmaz) {
    const dx = KAFA_X - l.x; const dy = s.y - l.y;
    const normal = dy * Math.cos(l.aci) + dx * Math.sin(l.aci);
    const hiz = s.vy * Math.cos(l.aci) + (145 + Math.min(80, s.gecilen * 2.2)) * Math.sin(l.aci);
    if (normal >= KAFA_R - 2 && hiz >= -120) {
      s.y += (KAFA_R - normal + 0.1) / Math.cos(l.aci);
      s.vy = Math.max(75, s.vy); s.va = 3; e.iptal = true;
    } else carp(s, true);
  }
  if (s.bitti) return;
  if (Math.min(alt, ust) < 9) e.yakin = true;
  if ((s.dokunmaz && Math.min(alt, ust) <= 0) || m.yay) e.iptal = true;
  if (e.somun !== null && !e.somunAl && Math.hypot(KAFA_X - e.x, s.y - e.somun) < KAFA_R + 13) {
    e.somunAl = true; s.somun++; s.seri++; olay(s, 'kapak', e.x, e.somun, s.seri % 3 ? 2 : 3);
  }
  if (!e.gecti && e.x <= KAFA_X) { e.gecti = true; s.gecilen++; s.puan++; }
  if (!e.tamam && Math.max(e.x, l.x) < KAFA_X - YARI - KAFA_R - 9) {
    e.tamam = true;
    if (e.somun !== null && !e.somunAl) s.seri = 0;
    if (e.yakin && !e.iptal) olay(s, 'kil', KAFA_X, s.y, 1);
  }
}

function adim(s, dt) {
  for (const p of s.pat) p.t += dt;
  if (s.pat[0]?.t >= 0.6) s.pat = s.pat.filter((p) => p.t < 0.6);
  if (!s.basladi || s.bitti) return;
  while (s.engel.length < 4) yeniEngel(s);
  const v = Math.min(225, 145 + s.gecilen * 2.2) * dt; s.yol += v;
  s.dokunmaz = Math.max(0, s.dokunmaz - dt);
  const suzul = s.tutuyor && s.nefes > 0 && s.vy >= 0;
  s.nefes = sinir(s.nefes + dt * (suzul ? -0.8 : s.tutuyor ? 0 : 0.65), 0, 1);
  s.vy += (suzul ? 490 - 5 * s.vy : G - 1.5 * s.vy) * dt;
  s.y += s.vy * dt;
  s.va += (125 * (Math.atan(s.vy / 430) - s.aci) - 17 * s.va) * dt; s.aci += s.va * dt;
  if (s.y < KAFA_R) { s.y = KAFA_R; s.vy = 0; }
  if (s.y >= ZEMIN - KAFA_R) {
    s.y = ZEMIN - KAFA_R; carp(s, false); if (s.bitti) return;
    if (s.vy > 0) s.vy = -320;
  }
  for (const p of s.esya) {
    p.x -= v;
    if (Math.hypot(p.x - KAFA_X, p.y - s.y) < KAFA_R + 15) {
      s.kalkan = true; olay(s, 'kalkan', p.x, p.y); p.x = -100;
    }
  }
  if (s.esya.length) s.esya = s.esya.filter((p) => p.x > -20);
  for (const e of s.engel) {
    e.x -= v; hareket(e, dt);
    if (!e.tamam && e.x < KAFA_X + 100 && !s.bitti) gecis(s, e);
  }
  if (s.engel[0].x < -ENGEL_W) s.engel.shift();
}

export function ucusAdim(s, dt) {
  const n = Math.ceil(dt * 120);
  for (let i = 0; i < n; i++) adim(s, dt / n);
}
