import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { insanCoz, insanIskeleti, KEMIK } from '../../src/oyunlar/dovus/insan.js';
import { GARD, vurusPozu, ayna, BAKIS } from '../../src/oyunlar/dovus/durus.js';
import { uygula } from '../../src/uc/matris.js';

const b = readFileSync(new URL('../../dovus/insan.bin', import.meta.url)); const V = insanCoz(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const uzak = (a, c) => Math.hypot(...a.map((x, i) => x - c[i]));

test('model dosyası: beş kişi, geçerli köşe, kemik ve ağırlık', () => {
  assert.deepEqual(Object.keys(V.kisi), ['kapusonlu', 'gomlekli', 'polo', 'kirmizi', 'tisort']);
  for (const k of Object.values(V.kisi)) {
    assert.equal(k.veri.length, k.kose * 24); assert.ok(Math.max(...k.sira) < k.kose); assert.equal(k.parca.reduce((t, [, n]) => t + n, 0), k.sira.length);
    for (let i = 0; i < k.kose; i += 7) { const w = k.veri.subarray(i * 24 + 20, i * 24 + 24); assert.equal(w.reduce((t, x) => t + x, 0), 255); assert.ok(Math.max(...k.veri.subarray(i * 24 + 16, i * 24 + 20)) < KEMIK.length); }
  }
});
test('duruşlarda bütün kemikler sonlu, eklemler kopmaz, yumruk vuruşta öne uzanır', () => {
  const poz = insanIskeleti(V.eklem); const E = V.eklem;
  for (const p of [GARD, vurusPozu('yumruk', 5), vurusPozu('tekme', 11), vurusPozu('aparkat', 9)]) for (const [q, on] of [[p, BAKIS], [ayna(p), -BAKIS]]) {
    const s = poz(q, 0, on, 0); assert.equal(s.ke.length, KEMIK.length * 16); assert.ok(s.ke.every(Number.isFinite)); const al = (ad, n) => uygula(s.ke.subarray(KEMIK.indexOf(ad) * 16), n);
    for (const y of ['L', 'R']) for (const [a, c, j] of [['UpperArm', 'Forearm', 'Forearm'], ['Forearm', 'Hand', 'Hand'], ['Thigh', 'Calf', 'Calf'], ['Calf', 'Foot', 'Foot']]) assert.ok(uzak(al(`${y} ${a}`, E[`${y} ${j}`]), al(`${y} ${c}`, E[`${y} ${j}`])) < 0.012, `${y} ${a}`);
    assert.ok(Math.min(...s.ayak.map((x) => x[1])) > -0.02);
  }
  const yp = vurusPozu('yumruk', 5); const g = poz(GARD, 0, BAKIS, 0); const v = poz(yp, yp[0], BAKIS + yp[4], 0); assert.ok(v.el[0][0] - g.el[0][0] > 0.2, `${v.el[0]} ${g.el[0]}`);
});
