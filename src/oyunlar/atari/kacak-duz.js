// Garaj — Kaçak Lastik'in 3B açılmayan telefonlardaki düz çizimi.
import { SERIT, ENGEL } from './kacak.js';
import { daire, kutuCiz, lastik } from './cizim.js';
const W = 360; const H = 560;
/** 3B açılmayan telefonda aynı oyun düz çizimle. */
export function duzCiz(g, s, yuz, rakipler = [], renk0 = '#ffd23f') {
  const nok = (x, y, u) => { const k = 6 / (u + 6); return [W / 2 + (x - s.x * 0.6) * 62 * k, 210 + (3.6 - y) * 82 * k, k]; }; g.fillStyle = '#e79a72'; g.fillRect(0, 0, W, 210); g.fillStyle = '#b9a184'; g.fillRect(0, 210, W, H);
  const dort = (l, renk) => { g.fillStyle = renk; g.beginPath(); for (const p of l) g.lineTo(p[0], p[1]); g.fill(); }; const kenar = SERIT * 1.6; dort([nok(-kenar, 0, -3), nok(-kenar, 0, 90), nok(kenar, 0, 90), nok(kenar, 0, -3)], '#4a4650'); for (const x of [-SERIT / 2, SERIT / 2]) for (let d = -(s.yol % 4); d < 60; d += 4) if (d > -3) dort([nok(x - 0.06, 0, d), nok(x - 0.06, 0, d + 1.7), nok(x + 0.06, 0, d + 1.7), nok(x + 0.06, 0, d)], '#e9d9b8');
  const l = [...s.engel, ...s.esya].filter((e) => e.d - s.yol > -3).sort((a, b) => b.d - a.d); const renk = { koni: '#f0652f', varil: '#2f7f86', bariyer: '#d43d2a', kamyonet: '#d9583b', minibus: '#3f5f9a', lastikler: '#23262b' };
  for (const e of l) { const x = e.x ?? (e.serit - 1) * SERIT; if (!ENGEL[e.t]) { const [a, b, k] = nok(x, e.y, e.d - s.yol); daire(g, a, b, 18 * k, e.t === 'somun' ? '#ffd23f' : '#7fe6e6'); continue; } const boy = ENGEL[e.t].boy ?? 2; const [a, b, k] = nok(x, boy, e.d - s.yol); kutuCiz(g, a - 58 * k, b, 116 * k, (e.t === 'bariyer' ? 0.9 : boy) * 82 * k, 6 * k, renk[e.t]); }
  for (const r of [...rakipler].sort((a, b) => b.d - a.d)) if (r.d - s.yol > -3 && r.d - s.yol < 80) { const [a, b, k] = nok(r.x, r.y + 0.62, r.d - s.yol); g.globalAlpha = 0.75; lastik(g, a, b, 42 * k, r.d, r.renkYazi); g.globalAlpha = 1; g.save(); g.translate(a, b); r.yuz.ciz(g, 17 * k); g.restore(); }
  const [x, y] = nok(s.x, s.y + (s.yat > 0 ? 0.3 : 0.62), 0); lastik(g, x, y, 42, s.yol, renk0); g.save(); g.translate(x, y); if (s.yat > 0) g.scale(1, 0.6); yuz.ciz(g, 17); g.restore();
}
