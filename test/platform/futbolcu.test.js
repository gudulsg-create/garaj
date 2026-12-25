import { test } from 'node:test';
import assert from 'node:assert/strict';
import { futbolcuAgi, kemikler, koseYeri } from '../../src/platform/futbolcu.js';

const G = futbolcuAgi(); const n = G.veri.length / 10; const DIK = [0, 0.923, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
test('futbolcu gövdesi: 9 parça, ağırlıklar tam, sıra sınır içinde', () => {
  assert.equal(G.parca.length, 9); assert.equal(G.sira.length % 3, 0); assert.ok(n < 65536); assert.ok(G.sira.every((i) => i < n)); assert.ok(G.veri.every(Number.isFinite));
  for (let i = 0; i < n; i++) { assert.equal(G.kemik[i * 8 + 4] + G.kemik[i * 8 + 5] + G.kemik[i * 8 + 6] + G.kemik[i * 8 + 7], 255); assert.ok(G.kemik[i * 8] < 11); }
});
test('dik duruşta ayak yerde, baş yukarıda; kol açısı eli kaldırır', () => {
  const uc = (p) => { const { ke } = kemikler(p, 0); let a = 9; let u = -9; let el = -9; for (let i = 0; i < n; i++) { const y = koseYeri(G, ke, i)[1]; assert.ok(Number.isFinite(y)); a = Math.min(a, y); u = Math.max(u, y); if (G.kemik[i * 8] === 4) el = Math.max(el, y); } return { a, u, el }; };
  const d = uc(DIK); assert.ok(Math.abs(d.a) < 0.12, `ayak ${d.a}`); assert.ok(d.u > 1.55 && d.u < 1.9, `baş ${d.u}`); const k = [...DIK]; k[7] = Math.PI; assert.ok(uc(k).el > d.u, 'el başın üstünde');
});
