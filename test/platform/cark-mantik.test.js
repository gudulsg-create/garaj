import test from 'node:test';
import assert from 'node:assert/strict';
import { CARK_SURE, CUBUK, carkAcisi, cubukNo, durakPayi, ibreItme, tepedeki } from '../../src/platform/cark-mantik.js';

test('çark her dilimde doğru yerde durur ve ibre çubuğa değmez', () => {
  for (let i = 0; i < 8; i++) for (let k = 0; k < 60; k++) for (const bas of [0, 45, -2600.5, 337]) {
    const pay = durakPayi(k / 60); assert.ok(Math.abs(pay) <= 20); const a = carkAcisi(CARK_SURE, i, pay, bas);
    assert.equal(tepedeki(a), i); assert.equal(ibreItme(a), 0, `${i} ${pay}`); assert.ok(a < bas - 360 * 6);
  }
});
test('çark önce gerilir, sonra yalnız ileri döner, sıçramaz ve yavaşlayarak biter', () => {
  let once = 0; let hiz = 0; for (let t = 0; t <= CARK_SURE + 100; t += 10) { const a = carkAcisi(t, 3, 5); if (t < 400) assert.ok(a >= once - 1e-9); if (t > 440) assert.ok(a <= once + 1e-9); hiz = Math.max(hiz, Math.abs(a - once)); once = a; }
  assert.ok(hiz < 20, String(hiz)); assert.ok(Math.abs(carkAcisi(CARK_SURE, 3, 5) - carkAcisi(CARK_SURE - 50, 3, 5)) < 0.05);
});
test('ibre her çubukta bir kez itilir', () => {
  assert.equal(cubukNo(0) - cubukNo(-45), 3); assert.equal(ibreItme(0), 0); assert.ok(ibreItme(CUBUK / 2 - 2) > 0.9); assert.ok(ibreItme(CUBUK / 2 + 2) < 0.1);
});
