import { test } from 'node:test';
import assert from 'node:assert/strict';
import { figurParcalari, halkaDuzeni, siraDuzeni, sigdir, sacTuru } from '../../src/parti/figur.js';

test('figür parçaları dolu ve sayısal, saç türlerinin hepsinin modeli var', () => {
  const p = figurParcalari(); for (const [ad, v] of Object.entries(p)) assert.ok(v.length > 0 && v.length % 30 === 0 && v.every(Number.isFinite), ad);
  for (let i = 0; i < 20; i++) assert.ok(p[sacTuru(i)], sacTuru(i));
});
test('masa çevresinde 3–17 kişi üst üste binmez, ilk kişi önde ortadadır', () => {
  for (let n = 3; n <= 17; n++) {
    const l = halkaDuzeni(n); assert.equal(l.length, n); assert.ok(Math.abs(l[0].x) < 1e-9 && l[0].z > 0);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) assert.ok(Math.hypot(l[i].x - l[j].x, l[i].z - l[j].z) > 0.95, `${n}: ${i}-${j}`);
  }
});
test('sıralar herkesi yerleştirir ve ortalıdır', () => {
  for (let n = 1; n <= 17; n++) { const l = siraDuzeni(n); assert.equal(l.length, n); assert.ok(Math.abs(l.reduce((a, p) => a + p.x, 0)) < 1e-9); assert.ok(l.every((p) => Math.abs(p.x) <= 2.4)); }
});
test('dar ekranda kamera genişliğe, geniş ekranda yüksekliğe göre uzaklaşır', () => { assert.ok(sigdir(3, 3, 0.7, 0.8) > sigdir(3, 3, 0.7, 1)); assert.equal(sigdir(3, 3, 0.7, 1), sigdir(3, 3, 0.7, 2)); });
