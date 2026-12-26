import test from 'node:test';
import assert from 'node:assert/strict';
import { GARD, hedefDurus, vurusPozu, BAKIS, ayna } from '../../src/oyunlar/dovus/durus.js';
import { kemikler, adimYeri } from '../../src/oyunlar/dovus/beden.js';
import { macKur, HAREKET, uzunluk } from '../../src/oyunlar/dovus/dovus.js';

test('her vuruş garda başlar, bas anında uzanır ve ilk etkin karede aynı pozu tutar', () => {
  for (const [h, H] of Object.entries(HAREKET)) {
    assert.deepEqual(vurusPozu(h, 0), GARD);
    assert.deepEqual(vurusPozu(h, uzunluk(h)), GARD);
    const p = vurusPozu(h, H.bas);
    assert.notDeepEqual(p, vurusPozu(h, H.bas - 1));
    assert.deepEqual(p, vurusPozu(h, H.bas + 1));
    for (let t = 0; t <= uzunluk(h); t++) {
      const q = vurusPozu(h, t); assert.ok(q.every(Number.isFinite));
      assert.ok(kemikler(ayna(q), 0, -BAKIS, 0).ke.every(Number.isFinite));
    }
    assert.deepEqual(vurusPozu(h, 1e8), GARD);
  }
});
test('iki yönde de destek ayağı dünya konumunu korur', () => {
  for (const geri of [true, false]) for (const k of [0, 1]) for (const yon of [-1, 1]) {
    const boy = geri ? 0.44 : 0.56; const taban = [];
    for (let j = 0; j < 10; j++) {
      const s = boy * (k / 2 + j / 20); const x = s * (geri ? -1 : 1) * yon;
      assert.equal(adimYeri(s, geri, k)[1], 0);
      const b = kemikler(GARD, x, yon * BAKIS, 0, 0, { s, x, geri, y: 0 });
      taban.push(b.ayak[k][0]); assert.ok(b.ke.every(Number.isFinite));
    }
    assert.ok(Math.max(...taban) - Math.min(...taban) < 1e-6);
  }
});
test('azaltılmış harekette nefes ve kutlama sabit, darbe bölgesi ayırt edilir', () => {
  const s = macKur(); s.faz = 'dovus'; const f = s.o[0];
  for (const d of ['dur', 'sevin']) {
    f.d = d; const ilk = hedefDurus(f, s, 0, true); s.k += 63; f.t += 63;
    assert.deepEqual(hedefDurus(f, s, 0, true), ilk);
  }
  f.d = 'dus'; f.t = 2;
  assert.notDeepEqual(hedefDurus(f, s, 0, false, { h: 'celme' }), hedefDurus(f, s, 0, false, { hava: true }));
});

test('Düşeş beş temasta da uzanır, 30 ve 60 kare örnekleri aynı andaki pozu verir', () => {
  const h = 'duses'; const H = HAREKET[h];
  const ornek = (fps) => Array.from({ length: 1 + Math.floor(uzunluk(h) * fps / 60) }, (_, j) => vurusPozu(h, 60 * j / fps));
  const hizli = ornek(60); assert.deepEqual(ornek(30), hizli.filter((_, j) => j % 2 === 0));
  for (let j = 0; j < 5; j++) {
    const t = H.bas + j * H.cok;
    assert.deepEqual(hizli[t], hizli[t + 1]); assert.ok(hizli[t][19] < 0.1);
  }
});
