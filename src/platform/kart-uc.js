// Garaj — kart masasının 3B hâli (batak, pişti). Kartların yeri ekrandaki görünmez kartlardan okunur, birim piksel.
import { motorKur } from '../uc/motor.js';
import { sekil, levhaModeli } from '../uc/sekil.js';
import { yerlestir, pencere } from '../uc/matris.js';
import { GARAJ_ISIK } from '../uc/ortak.js';
import { uyanik, hareketli } from '../uc/sahne.js';

const RENK = ['♠', '♥', '♦', '♣']; const DEGER = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']; const EN = 120; const BOY = 172;
/** 52 yüz ve sırt tek dokuda: sütun değer, satır renk; 13. sütun sırt. */
function kartDokusu(m) {
  const c = document.createElement('canvas'); c.width = EN * 14; c.height = BOY * 4; const g = c.getContext('2d'); let d = null;
  const ciz = () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'middle'; const kutu = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    for (let i = 0; i < 52; i++) { const r = Math.floor(i / 13); const v = i % 13; g.setTransform(1, 0, 0, 1, v * EN, r * BOY); kutu(1, 1, EN - 2, BOY - 2, 13, '#fffdf6'); g.fillStyle = r === 1 || r === 2 ? '#c9281f' : '#141210'; g.font = '800 40px Manrope,sans-serif'; g.fillText(DEGER[v], 26, 30); g.font = '30px system-ui,sans-serif'; g.fillText(`${RENK[r]}︎`, 26, 64); g.font = `800 ${v > 8 && v < 12 ? 74 : 60}px Manrope,sans-serif`; if (v > 8 && v < 12) { g.save(); g.globalAlpha = 0.12; g.fillRect(44, 44, 62, 112); g.restore(); g.fillText(DEGER[v], 75, 92); g.font = '34px system-ui,sans-serif'; g.fillText(`${RENK[r]}︎`, 75, 138); } else { g.font = `${v === 12 ? 88 : 76}px system-ui,sans-serif`; g.fillText(`${RENK[r]}︎`, 70, 108); } }
    g.setTransform(1, 0, 0, 1, 13 * EN, 0); kutu(1, 1, EN - 2, BOY - 2, 13, '#fffdf6'); kutu(8, 8, EN - 16, BOY - 16, 8, '#c9281f'); g.strokeStyle = '#ffd9c9'; g.lineWidth = 3; for (let k = -10; k < 20; k++) for (const y of [-1, 1]) { g.save(); g.beginPath(); g.rect(12, 12, EN - 24, BOY - 24); g.clip(); g.beginPath(); g.moveTo(k * 20, 0); g.lineTo(k * 20 + y * BOY, BOY); g.stroke(); g.restore(); } d = m.doku(c, d ?? undefined);
  };
  ciz(); document.fonts?.ready?.then(() => { try { ciz(); } catch { /* sahne kapanmış */ } }); return { doku: d, bolge: (k) => (k < 0 ? [13 / 14, 0, 1 / 14, 0.25] : [(k % 13) / 14, Math.floor(k / 13) / 4, 1 / 14, 0.25]) };
}
const govde = () => { const l = []; const [w, h, r] = [0.5, BOY / EN / 2, 0.1]; for (const [x, y, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 4; i++) { const t = ((a + i / 4) * Math.PI) / 2; l.push([x * (w - r) + Math.cos(t) * r, y * (h - r) + Math.sin(t) * r]); } return sekil().levha(l, 0, 1, 0xf3ecd9).bitir(); };

/** Kalıcı sahne; 3B yoksa null. tak(masa, {yon}): masadaki .ks-kart öğelerini okur. yon(c) → alt | sag | ust | sol (kart oradan gelir). */
export function kartSahnesi() {
  const el = document.createElement('canvas'); el.className = 'km-uc'; el.setAttribute('aria-hidden', 'true'); const m = motorKur(el); if (!m) return null; const A = { kart: m.ag(govde()), yuz: m.ag(levhaModeli()), kutu: m.ag(sekil().kutu(0, 0, 0, 1, 1, 1, 0.08, 0xffffff).bitir()) }; const doku = kartDokusu(m); const h = hareketli({ sure: 330, zip: 34 }); let W = 340; let H = 254;
  const u = uyanik(el, (n) => {
    W = el.clientWidth || W; H = el.clientHeight || H; const l = [{ a: A.kutu, m: yerlestir(W / 2, -H / 2, -6, 0, 0, 0, [W * 2, H * 2, 12]), r: 0x14693f, p: 0.05 }]; for (const [x, y, w, b] of [[W / 2, -3, W + 60, 16], [W / 2, -H + 3, W + 60, 16], [3, -H / 2, 16, H + 60], [W - 3, -H / 2, 16, H + 60]]) l.push({ a: A.kutu, m: yerlestir(x, y, 4, 0, 0, 0, [w, b, 18]), r: 0x7a431f, p: 0.6 });
    for (const e of h.anlik(n)) {
      const [x, z, y] = e.p; const uc = Math.min(1, Math.max(0, (n - e.bas) / e.sure)); const ek = e.g ? (1 - uc) * 2.6 : 0; const don = e.don + ek; const w = e.w * e.o; if (e.parlak) l.push({ a: A.kutu, m: yerlestir(x, y, z * 0.5 + 0.6, 0, 0, don, [w + 11, w * 1.433 + 11, 1.2]), r: 0xffd23f, i: 0.55 });
      const c = Math.sin(uc * Math.PI) * (e.g ? 0.5 : 0); l.push({ a: A.kart, m: yerlestir(x, y, z, c, 0, don, [w, w, 1.5]), p: 0.3 }, { a: A.yuz, m: yerlestir(x, y - Math.sin(c) * 0.9, z + 0.95, c, 0, don, [w * 0.49, w * 0.49 * (BOY / EN), 1]), d: doku.doku, dk: doku.bolge(e.c), dm: 2, g: false, p: 0.35 });
    }
    const goz = [W / 2, -H / 2 - 330, 640]; m.ciz({ ...GARAJ_ISIK, gun: [-0.6, 0.25, 1], gunR: [1.15, 1.07, 0.93], ust: [0.44, 0.47, 0.52], alt: [0.36, 0.34, 0.3], pv: pencere([0, W, -H, 0], goz, 80, 900), goz, golge: { m: [W / 2, -H / 2, 0], r: Math.max(W, H) / 2 + 40 }, zemin: 0x14693f, l });
  });
  return {
    el, kapat: () => { u.kapat(); m.kapat(); },
    tak(masa, { yon = () => null } = {}) {
      if (el.parentNode !== masa) masa.prepend(el); const r = masa.getBoundingClientRect(); const [X, Y, w, b] = [r.left + masa.clientLeft, r.top + masa.clientTop, masa.clientWidth, masa.clientHeight]; const UZAK = { alt: [w / 2, 60, -b - 90], ust: [w / 2, 60, 90], sol: [-90, 60, -b / 2], sag: [w + 90, 60, -b / 2] };
      h.guncelle([...masa.querySelectorAll('.ks-kart[data-c]')].map((k, i) => { const q = k.getBoundingClientRect(); const c = Number(k.dataset.c); return { t: `k${c}`, c, w: k.offsetWidth, don: (((c * 37) % 11) - 5) * 0.022, parlak: !!k.closest('.aldi'), g: UZAK[yon(c, k)], p: [q.left - X + q.width / 2, 1 + i * 1.7, -(q.top - Y + q.height / 2)] }; })); u.uyan(900);
    },
  };
}
