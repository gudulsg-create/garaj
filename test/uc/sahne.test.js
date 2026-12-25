import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hareketli } from '../../src/uc/sahne.js';
import { SATRANC, pul, tac, zar, ZAR_DONUS } from '../../src/uc/taslar.js';
import { PARCA_MODEL } from '../../src/uc/parcalar.js';
import { yerlestir, uygula } from '../../src/uc/matris.js';

test('taş hareketi: oynayan kendi yerinden gelir, yenilen kaybolur, duran kıpırdamaz', () => {
  const h = hareketli({ sure: 200, zip: 0 }); h.guncelle([{ t: 'P', p: [0, 0, 0] }, { t: 'P', p: [3, 0, 0] }, { t: 'p', p: [1, 0, 1] }], 1000); assert.ok(h.anlik(1000).every((e) => e.o === 1));
  assert.equal(h.guncelle([{ t: 'P', p: [1, 0, 1] }, { t: 'P', p: [3, 0, 0] }], 2000), true); const b = h.anlik(2000); assert.deepEqual(b[0].p, [0, 0, 0]); assert.deepEqual(b[1].p, [3, 0, 0]); assert.equal(b.length, 3); const s = h.anlik(5000); assert.equal(s.length, 2); assert.deepEqual(s[0].p, [1, 0, 1]);
  assert.equal(h.guncelle([{ t: 'P', p: [1, 0, 1] }, { t: 'P', p: [3, 0, 0] }], 6000), false);
});
test('modeller sağlam; zarın istenen yüzü üste gelir', () => {
  for (const v of [...Object.values(SATRANC).map((f) => f()), pul(), tac(), zar(), ...PARCA_MODEL.map((f) => f())]) { assert.ok(v.length > 300 && v.length % 30 === 0); assert.ok(v.every(Number.isFinite)); }
  const v = zar(0xffffff, 0x000000); for (const [n, [rx, ry, rz]] of Object.entries(ZAR_DONUS)) { const m = yerlestir(0, 0, 0, rx, ry, rz); const tek = sayNokta(v, m); assert.equal(tek, Number(n)); }
  function sayNokta(w, m) { const s = new Set(); for (let i = 0; i < w.length; i += 10) { if (w[i + 6] === 1 && w[i + 7] === 1) continue; const p = uygula(m, [w[i], w[i + 1], w[i + 2]]); if (p[1] > 0.505) s.add(`${Math.round(p[0] / 0.25)},${Math.round(p[2] / 0.25)}`); } return s.size; }
});

test('çizim sırasında uyan() çağrılırsa kare sayısı katlanmaz', async () => {
  const { uyanik } = await import('../../src/uc/sahne.js'); const eski = [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, globalThis.ResizeObserver, globalThis.document];
  let sira = []; globalThis.requestAnimationFrame = (f) => sira.push(f); globalThis.cancelAnimationFrame = () => {}; globalThis.ResizeObserver = class { observe() {} disconnect() {} }; globalThis.document = {};
  try { let u; u = uyanik({ addEventListener() {} }, () => u.uyan(500)); u.uyan(500); for (let i = 0; i < 6; i++) { const l = sira; sira = []; assert.equal(l.length, 1); l.forEach((f) => f()); } u.kapat(); } finally { [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, globalThis.ResizeObserver, globalThis.document] = eski; }
});
