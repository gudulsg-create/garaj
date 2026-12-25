import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as B from '../../src/oyunlar/atari/balik.js';
import { CB_RESIM } from '../../src/oyunlar/atari/balik-ui.js';

const rastgele = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; const DT = 1 / 60;
const kur = (t) => Object.assign(B.balikKur(rastgele(t)), { basladi: true });
/** Yaklaşan tehlikeden kaçıp en yakın canlıya hizalanan oyuncu. */
function oyuncu(s) { const cy = s.y + 3; let y = 0; const teh = [...s.dmermi.filter((m) => m.x > s.x - 2 && m.x < s.x + 24 && Math.abs(m.y + 1 - cy) < 7), ...s.dusman.filter((e) => e !== s.patron && e.x < s.x + 22 && e.x + e.w > s.x && e.y - 4 < cy && e.y + e.h + 4 > cy)]; if (teh.length) { const e = teh[0]; const o = e.y + (e.h ?? 3) / 2; y = o > cy ? -1 : 1; if (s.y <= B.TAVAN + 1) y = 1; if (s.y >= B.TABAN - B.BALIK.h - 1) y = -1; } else { const h = s.dusman.filter((e) => e.t !== 'mayin' && e.x > s.x).sort((a, b) => a.x - b.x)[0]; if (h) y = Math.sign(Math.round((h.y + h.h / 2 - cy) / 2)); } if (s.dusman.some((e) => e.t === 'mayin' && e.x < s.x + 30) || s.can === 1) if (s.torpido && s.dusman.length > 1) B.torpido(s); return { x: 0, y }; }
test('balık: düzgün oynayan patronu yener, hiç dokunmayan kaybeder', () => {
  let gecen = 0; for (let t = 1; t <= 12; t++) { const s = kur(t * 101); for (let i = 0; i < 60 * 400 && !s.bitti && s.bolum < 3; i++) B.balikAdim(s, DT, oyuncu(s), true); gecen += s.bolum > 1; assert.ok(s.mermi.length < 40 && s.dusman.length < 40); } assert.ok(gecen >= 6, `${gecen}/12`);
  const d = kur(5); for (let i = 0; i < 60 * 300 && !d.bitti; i++) B.balikAdim(d, DT); assert.ok(d.bitti);
});
test('balık: sınırlar, can, büyük kabarcık ve mayın', () => {
  const s = kur(3); for (let i = 0; i < 300; i++) B.balikAdim(s, DT, { x: -1, y: -1 }); assert.ok(s.x >= 1 && s.y === B.TAVAN); const m = kur(4); m.sonraki = 1e9; m.dusman.push({ id: 1, t: 'mayin', w: 7, h: 7, x: 30, y: m.y, can: 99, f: 0, v: 0, at: 9 }); for (let i = 0; i < 60; i++) B.balikAdim(m, DT, undefined, true); assert.equal(m.dusman.length, 1); assert.ok(B.torpido(m)); for (let i = 0; i < 60; i++) B.balikAdim(m, DT); assert.equal(m.dusman.length, 0); assert.equal(m.puan, 50); assert.equal(m.torpido, 2);
  const c = kur(6); c.sonraki = 1e9; c.dokunmaz = 0; c.dmermi.push({ x: c.x + 4, y: c.y + 2, w: 3, h: 3, vx: 0, vy: 0 }); B.balikAdim(c, DT); assert.equal(c.can, 2); assert.ok(!B.torpido(B.balikKur()));
});
test('balık: çizimler canlıların boyutunda', () => { for (const [k, T] of Object.entries(B.TUR)) { const r = CB_RESIM[k] ?? CB_RESIM[`${k}1`]; assert.ok(r, k); assert.ok(Math.abs(r[0].length - T.w) <= 1 && Math.abs(r.length - T.h) <= 1, `${k}: ${r[0].length}x${r.length}`); } });
