import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DOSEME_MODEL, YUVARLAK_MODEL, koltukAgi, salonParcasi, gazozKapagi, minder, sarkit } from '../../src/uc/garaj-esya.js';

const saglam = (v, ad) => { assert.ok(v.length % 30 === 0 && v.length > 300, ad); assert.ok(v.every(Number.isFinite), ad); assert.ok(v.length / 30 < 26000, `${ad}: ${v.length / 30} üçgen`); };
const kutusu = (v) => { const a = [9e9, 9e9, 9e9]; const b = [-9e9, -9e9, -9e9]; for (let i = 0; i < v.length; i += 10) for (let j = 0; j < 3; j++) { a[j] = Math.min(a[j], v[i + j]); b[j] = Math.max(b[j], v[i + j]); } return [a, b]; };

test('garaj eşyaları: 11 döşeme parçası karoya sığar ve yere oturur', () => {
  assert.equal(DOSEME_MODEL.length, 11);
  DOSEME_MODEL.forEach((f, i) => { const v = f(); saglam(v, `döşeme ${i}`); const [a, b] = kutusu(v); assert.ok(a[1] > -0.03 && a[1] < 0.1, `döşeme ${i} tabanı ${a[1]}`); assert.ok(b[0] - a[0] <= 1.06 && b[2] - a[2] <= 0.95 && b[1] <= 0.95, `döşeme ${i} boyu ${b}`); });
});
test('garaj eşyaları: 10 yuvarlak birim çembere tam oturur', () => {
  assert.equal(YUVARLAK_MODEL.length, 10);
  YUVARLAK_MODEL.forEach((f, i) => { const v = f(); saglam(v, `yuvarlak ${i}`); let r = 0; for (let j = 0; j < v.length; j += 10) r = Math.max(r, Math.hypot(v[j], v[j + 1])); assert.ok(r > 0.96 && r < 1.04, `yuvarlak ${i} yarıçapı ${r}`); });
});
test('garaj eşyaları: salon parçaları sağlam', () => { for (const [ad, v] of Object.entries({ kanepe: koltukAgi(3, 0x2f7f86, 0x3b969c, [0xf4b52a, 0xe8694a]), salon: salonParcasi(), kapak: gazozKapagi(), minder: minder(0xd9643f), sarkit: sarkit() })) saglam(v, ad); });
