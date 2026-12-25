// Garaj — Kafa Topu'nun düz çizimi: 3B açılmayan telefonda kullanılır.
import { W, H, ZEMIN, TOP_R, KALE, ayak, yon, kepenkli } from './kafatopu.js';
import { daire, kutuCiz } from '../atari/cizim.js';

const RENK = ['#ffd23f', '#e0452f'];
export function duzCiz(g, s, yuzler) {
  g.fillStyle = '#2f6672'; g.fillRect(0, 0, W, H); g.fillStyle = '#e6dfce'; g.fillRect(W / 2 - 120, 40, 240, 190); g.fillStyle = '#cfc7b4'; for (let i = 0; i < 9; i++) g.fillRect(W / 2 - 120, 58 + i * 20, 240, 2);
  g.fillStyle = '#4aab58'; g.fillRect(0, ZEMIN, W, H - ZEMIN); g.fillStyle = '#f6f3e8'; g.fillRect(0, ZEMIN, W, 3);
  for (const x of [0, W - KALE.en]) { g.strokeStyle = 'rgba(246,243,232,.45)'; g.lineWidth = 1; for (let i = 0; i <= KALE.en; i += 10) { g.beginPath(); g.moveTo(x + i, KALE.ust); g.lineTo(x + i, ZEMIN); g.stroke(); } for (let y = KALE.ust; y < ZEMIN; y += 11) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + KALE.en, y); g.stroke(); } kutuCiz(g, x, KALE.ust - 4, KALE.en, 8, 4, '#fff'); kutuCiz(g, x ? x - 3 : KALE.en - 3, KALE.ust - 4, 6, ZEMIN - KALE.ust + 4, 3, '#fff'); }
  for (const i of [0, 1]) if (kepenkli(s, i)) for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#ffd23f' : '#2b3036'; const b = (ZEMIN - KALE.ust) / 7; g.fillRect(i ? W - KALE.en - 4 : KALE.en - 4, KALE.ust + k * b, 8, b); }
  s.o.forEach((p, i) => {
    if (p.ters > 0 || (p.etki > 0 && ['miknatis', 'nitro', 'korna'].includes(p.guc))) { g.strokeStyle = p.ters > 0 ? '#b07cf0' : '#ffd23f'; g.lineWidth = 4; g.beginPath(); g.arc(p.x, p.y, p.r + (p.guc === 'korna' && p.etki > 0 ? 10 + (0.45 - p.etki) * 380 : 8), 0, Math.PI * 2); g.stroke(); }
    const y = yon(i); if (p.yag > 0) { g.fillStyle = '#14120f'; g.beginPath(); g.ellipse(p.x, ZEMIN + 5, p.r * 1.2, 6, 0, 0, Math.PI * 2); g.fill(); }
    const a = ayak(p, i); g.save(); g.translate(a.x, a.y + 2); g.rotate(-y * a.k * 0.95); kutuCiz(g, y > 0 ? -11 : -21, -8, 32, 16, 7, i ? '#2b3a67' : '#b3261a'); g.restore();
    daire(g, p.x, p.y, p.r, p.don > 0 ? '#b9c3cc' : p.etki > 0 ? '#ff9a2f' : RENK[i]); g.save(); g.translate(p.x, p.y); yuzler[i].ciz(g, p.r - 4); g.restore();
  });
  if (s.alev > 0) daire(g, s.top.x, s.top.y, TOP_R + 6, 'rgba(255,122,47,.75)'); daire(g, s.top.x, s.top.y, TOP_R, '#fffaf0'); g.save(); g.translate(s.top.x, s.top.y); g.rotate(s.top.a); for (let i = 0; i < 5; i++) daire(g, Math.cos(i * 1.2566) * 8, Math.sin(i * 1.2566) * 8, 3, '#1d1b19'); g.restore();
}
