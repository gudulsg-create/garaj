import { test } from 'node:test';
import assert from 'node:assert/strict';
import { balikKur, balikAdim } from '../../src/oyunlar/atari/balik.js';
import { kolOku, atesVar } from '../../src/oyunlar/atari/kumanda.js';

const DT = 1 / 60; const kur = () => Object.assign(balikKur(() => 0.5), { basladi: true, sonraki: 1e9 });
test('yön kolu: ortada durur, her yöne kademeli döner, topuz yuvadan taşmaz', () => {
  assert.deepEqual(kolOku(3, -2, 46), { x: 0, y: 0, tx: 3, ty: -2 }); const sag = kolOku(46, 0, 46); assert.ok(Math.abs(sag.x - 1) < 1e-9 && sag.y === 0);
  const uzak = kolOku(300, 400, 46); assert.ok(Math.abs(Math.hypot(uzak.tx, uzak.ty) - 46) < 1e-9); assert.ok(Math.abs(uzak.x - 0.6) < 1e-9 && Math.abs(uzak.y - 0.8) < 1e-9);
  const az = kolOku(20, 0, 46); assert.ok(az.x > 0.1 && az.x < 0.6, 'az itince yavaş'); assert.ok(kolOku(-30, 0, 46).x < 0);
});
test('kol yalnız yüzdürür; ateş ayrı tuşla ya da otomatik kilitle çıkar', () => {
  assert.ok(!atesVar(0, false, false)); assert.ok(!atesVar(2, false, false), 'büyük ateş tuşu küçük ateş etmez'); assert.ok(atesVar(1, false, false)); assert.ok(atesVar(0, true, false)); assert.ok(atesVar(0, false, true));
  const s = kur(); const x = s.x; for (let i = 0; i < 60; i++) balikAdim(s, DT, kolOku(46, 0, 46), atesVar(0, false, false)); assert.ok(s.x > x + 20); assert.equal(s.mermi.length, 0);
  const o = kur(); for (let i = 0; i < 60; i++) balikAdim(o, DT, { x: 0, y: 0 }, atesVar(0, false, true)); assert.ok(o.mermi.length >= 3, 'kilitliyken dokunmadan ateş'); const y = kur(); const x1 = y.x; for (let i = 0; i < 30; i++) balikAdim(y, DT, kolOku(20, 0, 46)); assert.ok(y.x - x1 < 12, 'az itince yavaş yüzer');
});
