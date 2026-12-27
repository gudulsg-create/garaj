// Penaltı tribünü: seyirciler tek kalıptan kurulur, kameranın göremediği yüzler hiç üretilmez; açılışta ekran donmasın.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tribun } from '../../src/platform/penalti-stad.js';

test('tribün hafiftir, on sıra seyirci yerinde durur', () => {
  const v = tribun(); assert.equal(v.length % 30, 0); assert.ok(v.every(Number.isFinite)); assert.ok(v.length < 4_000_000, `${v.length} sayı`);
  for (let k = 0; k < 10; k++) { const y = 1.15 + k * 0.5; const z = -6.4 - k * 0.8; let sol = 0; let sag = 0; for (let i = 0; i < v.length; i += 10) if (v[i + 1] > y + 0.3 && v[i + 1] < y + 0.45 && Math.abs(v[i + 2] - z) < 0.13) { if (v[i] < -8) sol++; else if (v[i] > 8) sag++; } assert.ok(sol > 300 && sag > 300, `${k}. sıra ${sol} ${sag}`); }
});
