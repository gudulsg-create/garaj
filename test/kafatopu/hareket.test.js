import test from 'node:test';
import assert from 'node:assert/strict';
import { macKur } from '../../src/oyunlar/kafatopu/kafatopu.js';
import { anlik, sureAdimi, kafaPozu, kramponPozu, topPozu, fileEsne, kepenkPozu, vitrinPozu } from '../../src/oyunlar/kafatopu/hareket.js';

test('gol ve sekme aynı durum tekrar çizilince ikinci kez tetiklenmez', () => {
  const s = macKur(); const ilk = anlik(null, s);
  s.faz = 'gol'; s.top.y = 245; s.t = 7; s.say.gol++; s.say.sekme++;
  const a = anlik(ilk, s); assert.equal(a.yeniGol, true); s.t++; s.top.y = 275;
  const b = anlik(a, s); assert.equal(b.yeniGol, false); assert.equal(b.golY, 245); assert.equal(b.sekti, 7);
  assert.ok(fileEsne(245, b.golY, 0.1) > fileEsne(280, b.golY, 0.1));
  for (const t of [0, 2, 1e9]) assert.equal(fileEsne(245, b.golY, t), 0);
});
test('kafa ölçeği yüzde 12 içinde, krampon vuruşun sonunda yerine döner', () => {
  const p = macKur().o[0]; const o = { inis: 0, carp: 0 }; const ilk = kramponPozu(p, 0, 0);
  p.vur = 0.24; assert.deepEqual(kramponPozu(p, 0, 0), ilk);
  for (const vy of [-800, 0, 750]) for (let j = 0; j <= 24; j++) {
    p.vy = vy; p.vur = (24 - j) / 100;
    const q = kafaPozu(p, 0, o, j / 100);
    for (const r of [q.en, q.boy]) assert.ok(Math.abs(1 - r) <= 0.12);
    assert.ok(kramponPozu(p, 0, 0).every(Number.isFinite));
  }
  assert.deepEqual(kramponPozu(p, 0, 0), ilk);
});
test('azaltmada ve uzun arada yaylar, dönüş ve vitrin sabit kalır', () => {
  const s = macKur(); s.top.a = 9;
  for (const dt of [-1, 1e8, Infinity, NaN]) assert.ok(sureAdimi(dt) >= 0 && sureAdimi(dt) <= 0.1);
  assert.deepEqual(kepenkPozu(0), [0, 0]); assert.deepEqual(kepenkPozu(1e6), [1, 0]);
  assert.deepEqual(kepenkPozu(0, true), [1, 0]); assert.equal(fileEsne(250, 250, 0.1, true), 0);
  assert.deepEqual(vitrinPozu(0, 0, true), vitrinPozu(0, 100, true));
  assert.deepEqual(kafaPozu(s.o[0], 0, {}, 0, true), { en: 1, boy: 1, eg: 0 });
  assert.equal(Math.abs(topPozu(s.top, 0, true).don), 0);
  for (const fps of [30, 60]) {
    let t = 0; for (let j = 0; j < fps; j++) t += sureAdimi(1 / fps);
    vitrinPozu(1, t).forEach((v, i) => assert.ok(Math.abs(v - vitrinPozu(1, 1)[i]) < 1e-7));
  }
});

test('iniş yalnız havadan yere geçerken başlar, top zeminde ezilip toparlanır', () => {
  const s = macKur(); s.o[0].vy = 200; s.t = 3.1;
  const hava = anlik(null, s); s.o[0].vy = 0; s.t = 3.2;
  const yer = anlik(hava, s); s.t = 3.3;
  assert.equal(anlik(yer, s).oyuncu[0].inis, 3.2);
  assert.ok(kafaPozu(s.o[0], 0, yer.oyuncu[0], 3.2).boy < 1);
  assert.ok(topPozu(s.top, 0).ez > 0.1);
  assert.ok(Math.abs(topPozu(s.top, 1).ez) < 1e-6);
});
