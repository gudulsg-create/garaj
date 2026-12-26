// Garaj 3B — sahne açmadan kullanılan küçük resimler (düğme içi zar). Bir kez çekilir, <img> olarak konur.
import { motorKur } from './motor.js';
import { yerlestir, pencere } from './matris.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { GARAJ_ISIK } from './ortak.js';
import { zar, ZAR_DONUS } from './taslar.js';

let zarlar; const B = 96;
/** 1–6 zar resimleri: [adres, ...] (0. göz boş). 3B yoksa null. */
export function zarResimleri() {
  if (zarlar !== undefined) return zarlar; const t = document.createElement('canvas'); const m = motorKur(t, [B * 6, B]); if (!m) { zarlar = null; return null; } const a = m.ag(zar()); const goz = [3, 0, 14];
  m.ciz({ ...GARAJ_ISIK, pv: pencere([0, 6, -0.5, 0.5], goz, 1, 30), goz, golge: { m: [3, 0, 0], r: 4 }, zemin: 0xffd23f, l: [1, 2, 3, 4, 5, 6].map((n, i) => ({ a, m: carp4(yerlestir(i + 0.5, 0, 0, 1.27, 0, 0, 0.7), carp4(yerlestir(0, 0, 0, 0, 0.24), yerlestir(0, 0, 0, ...ZAR_DONUS[n]))), p: 0.6 })) });
  zarlar = [null, ...[0, 1, 2, 3, 4, 5].map((i) => { const c = document.createElement('canvas'); c.width = c.height = B; c.getContext('2d').drawImage(t, i * B, 0, B, B, 0, 0, B, B); return c.toDataURL('image/png'); })]; m.kapat(); return zarlar;
}
/** Modellerden saydam küçük resimler: [adres, ...]; 3B yoksa null. l: [{ f: model, m: birim kareye (−0,5…0,5) oturtan matris }] */
export function modelResimleri(l, b = 112) {
  const t = document.createElement('canvas'); const n = l.length; const m = motorKur(t, [b * n, b], true); if (!m) return null; const goz = [n / 2, 0, 24];
  m.ciz({ ...GARAJ_ISIK, pv: pencere([0, n, -0.5, 0.5], goz, 1, 40), goz, golge: { m: [n / 2, 0, 0], r: n * 0.6 }, zemin: 0, l: l.map(({ f, m: M }, i) => ({ a: m.ag(f()), m: carp4(yerlestir(i + 0.5, 0, 0), M), p: 0.5 })) });
  const c = document.createElement('canvas'); c.width = c.height = b; const g = c.getContext('2d'); const r = l.map((_, i) => { g.clearRect(0, 0, b, b); g.drawImage(t, i * b, 0, b, b, 0, 0, b, b); return c.toDataURL('image/png'); }); m.kapat(); return r;
}
