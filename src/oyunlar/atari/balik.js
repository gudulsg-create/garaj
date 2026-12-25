// Garaj — Cep Balığı: eski tuşlu telefon ekranında deniz altı macerası (saf mantık). Uzunluk birimi ekranın bir noktasıdır (84 × 48), süre saniye.
export const W = 84;
export const H = 48;
export const TAVAN = 8;
export const TABAN = 45;
export const BALIK = { w: 11, h: 7 };
/** Deniz canlıları. can: kaç kabarcık, v: hız, p: puan */
export const TUR = { yavru: { w: 8, h: 5, can: 1, v: 17, p: 10 }, deniz: { w: 7, h: 8, can: 2, v: 10, p: 20 }, kilic: { w: 13, h: 5, can: 2, v: 34, p: 30 }, vatoz: { w: 11, h: 7, can: 3, v: 13, p: 40 }, mayin: { w: 7, h: 7, can: 99, v: 11, p: 50 }, ahtapot: { w: 17, h: 16, can: 18, v: 0, p: 300 }, kopek: { w: 22, h: 11, can: 22, v: 0, p: 400 } };
const SIRALI = ['yavru', 'yavru', 'deniz', 'kilic', 'vatoz', 'mayin']; const BOLUM_SURE = 34;
export const PATRON = ['ahtapot', 'kopek'];

export const balikKur = (rast = Math.random) => ({ rast, t: 0, x: 6, y: 24, can: 3, torpido: 3, puan: 0, bolum: 1, bt: 0, sonraki: 1.2, patron: null, dokunmaz: 1, ates: 0, bitti: false, basladi: false, mermi: [], dusman: [], dmermi: [], esya: [], pat: [], yol: 0, ses: [], id: 0 });
const carpar = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const kutu = (s) => ({ x: s.x + 1, y: s.y + 1, w: BALIK.w - 3, h: BALIK.h - 2 });
const patla = (s, e) => s.pat.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, t: 0, b: e.w > 14 ? 2 : 1 });

function dogur(s) {
  const r = s.rast; const t = SIRALI[Math.min(SIRALI.length - 1, Math.floor(r() * Math.min(SIRALI.length, 2 + s.bolum + s.bt / 12)))]; const T = TUR[t]; const y0 = TAVAN + r() * (TABAN - TAVAN - T.h);
  const n = t === 'yavru' ? 1 + Math.floor(r() * 3) : 1; for (let i = 0; i < n; i++) s.dusman.push({ id: ++s.id, t, w: T.w, h: T.h, x: W + i * 11, y: Math.max(TAVAN, Math.min(TABAN - T.h, y0 + (i % 2) * 5)), y0, can: T.can, f: r() * 6, v: T.v * (1 + (s.bolum - 1) * 0.1), at: 1 + r() * 1.5 });
}
/** Büyük kabarcık: önündeki her şeyi temizler, patrona 6 vurur. */
export function torpido(s) { if (s.bitti || !s.basladi || s.torpido < 1) return false; s.torpido--; s.mermi.push({ x: s.x + 10, y: s.y - 3, w: 9, h: 13, g: 6, buyuk: true }); s.ses.push('torpido'); return true; }
const vuruldum = (s) => { if (s.dokunmaz > 0) return; s.can--; s.dokunmaz = 1.8; s.pat.push({ x: s.x + 5, y: s.y + 3, t: 0, b: 1 }); s.ses.push('can'); if (s.can <= 0) { s.bitti = true; s.ses.push('son'); } };
/** yon: {x, y} −1..1; ates: basılı mı */
export function balikAdim(s, dt, yon = { x: 0, y: 0 }, ates = false) {
  for (const p of s.pat) p.t += dt; s.pat = s.pat.filter((p) => p.t < 0.4); if (!s.basladi || s.bitti) return;
  s.t += dt; s.yol += dt * 9; s.dokunmaz = Math.max(0, s.dokunmaz - dt); s.ates -= dt; const u = Math.max(1, Math.hypot(yon.x, yon.y));
  s.x = Math.max(1, Math.min(W * 0.55, s.x + (yon.x / u) * 36 * dt)); s.y = Math.max(TAVAN, Math.min(TABAN - BALIK.h, s.y + (yon.y / u) * 36 * dt));
  if (ates && s.ates <= 0) { s.ates = 0.24; s.mermi.push({ x: s.x + 10, y: s.y + 2, w: 3, h: 2, g: 1 }); s.ses.push('ates'); }
  // Bölüm: önce sürüler, sonra patron
  if (!s.patron) { s.bt += dt; if (s.bt < BOLUM_SURE) { s.sonraki -= dt; if (s.sonraki <= 0) { dogur(s); s.sonraki = Math.max(0.55, 1.75 - s.bolum * 0.13 - s.bt * 0.012) * (0.7 + s.rast() * 0.6); } } else if (!s.dusman.length) { const t = PATRON[(s.bolum - 1) % 2]; const T = TUR[t]; s.patron = { id: ++s.id, t, w: T.w, h: T.h, x: W + 2, y: 18, can: T.can + (s.bolum - 1) * 5, tam: T.can + (s.bolum - 1) * 5, f: 0, at: 1.6, v: 0, atak: 0 }; s.dusman.push(s.patron); s.ses.push('patron'); } }
  for (const e of s.dusman) {
    e.f += dt; e.at -= dt; if (e.can !== e.oncekiCan) { e.oncekiCan = e.can; }
    if (e === s.patron) {
      e.x = Math.max(W - e.w - 2 - (e.t === 'kopek' ? Math.max(0, Math.sin(e.f * 0.9)) * 26 : 0), e.x - 22 * dt); e.y = TAVAN + (TABAN - TAVAN - e.h) * (0.5 + 0.5 * Math.sin(e.f * (0.9 + s.bolum * 0.06)));
      if (e.at <= 0) { e.at = Math.max(0.8, 1.7 - s.bolum * 0.12); const h = Math.atan2(s.y + 3 - e.y - e.h / 2, s.x - e.x); for (const a of e.t === 'ahtapot' ? [-0.35, 0, 0.35] : [0]) s.dmermi.push({ x: e.x, y: e.y + e.h / 2, w: 3, h: 3, vx: Math.cos(h + a) * 27, vy: Math.sin(h + a) * 27 }); } continue;
    }
    e.x -= e.v * dt; if (e.t === 'deniz') e.y = Math.max(TAVAN, Math.min(TABAN - e.h, e.y0 + Math.sin(e.f * 2.4) * 8)); if (e.t === 'yavru') e.y = Math.max(TAVAN, Math.min(TABAN - e.h, e.y + Math.sin(e.f * 5) * 5 * dt));
    if (e.t === 'vatoz' && e.at <= 0 && e.x > 24 && e.x < W - 8) { e.at = 2.4; s.dmermi.push({ x: e.x - 2, y: e.y + 3, w: 3, h: 3, vx: -30, vy: 0 }); }
  }
  for (const m of s.mermi) m.x += (m.buyuk ? 44 : 62) * dt; for (const m of s.dmermi) { m.x += m.vx * dt; m.y += m.vy * dt; } for (const e of s.esya) e.x -= 11 * dt;
  for (const m of s.mermi) for (const e of s.dusman) { if (m.bit || e.can <= 0 || m.vurdu?.includes(e.id) || !carpar(m, e)) continue; if (m.buyuk) (m.vurdu ??= []).push(e.id); else m.bit = true; e.vur = 0.1; if (e.t === 'mayin' && !m.buyuk) continue; e.can -= m.buyuk && e !== s.patron ? 99 : m.g; }
  for (const m of s.mermi) if (m.buyuk) s.dmermi = s.dmermi.filter((d) => !carpar(m, d));
  for (const e of s.dusman) if (e.can <= 0) {
    s.puan += TUR[e.t].p * (e === s.patron ? s.bolum : 1); patla(s, e); s.ses.push(e === s.patron ? 'bolum' : 'vur');
    if (e === s.patron) { s.patron = null; s.bolum++; s.bt = 0; s.sonraki = 2.2; s.dmermi = []; s.can = Math.min(5, s.can + 1); s.torpido = Math.min(6, s.torpido + 1); } else if (s.rast() < 0.07) s.esya.push({ t: s.rast() < 0.35 ? 'can' : 'torpido', x: e.x, y: Math.min(TABAN - 6, e.y), w: 6, h: 6 });
  }
  const b = kutu(s); for (const e of s.dusman) { e.vur = Math.max(0, (e.vur ?? 0) - dt); if (e.can > 0 && carpar(b, e)) { if (s.dokunmaz <= 0 && e !== s.patron) { e.can = 0; patla(s, e); } vuruldum(s); } }
  for (const m of s.dmermi) if (carpar(b, m) && s.dokunmaz <= 0) { m.bit = true; vuruldum(s); }
  for (const e of s.esya) if (carpar(b, e)) { e.bit = true; s.ses.push('al'); if (e.t === 'can') s.can = Math.min(5, s.can + 1); else s.torpido = Math.min(6, s.torpido + 1); }
  s.mermi = s.mermi.filter((m) => !m.bit && m.x < W + 2); s.dmermi = s.dmermi.filter((m) => !m.bit && m.x > -4 && m.y > TAVAN - 4 && m.y < TABAN + 2 && m.x < W + 4); s.esya = s.esya.filter((e) => !e.bit && e.x > -8); s.dusman = s.dusman.filter((e) => e.can > 0 && e.x > -16);
}
