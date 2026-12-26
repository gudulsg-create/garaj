import test from 'node:test';
import assert from 'node:assert/strict';
import { tasOlayi, tasPozu, tasYolu, tusCokmesi, carkPozu } from '../../src/parti/tas-hareket.js';
import { tasModeli } from '../../src/parti/tas-uc.js';
import { tasOdasi } from '../../src/parti/tas-oda.js';
import { mekan } from '../../src/parti/mekan.js';

const adlar = ['ac', 'bildi', 'domino', 'makara', 'dus', 'dalga', 'patla', 'ret', 'pas', 'dagil', 'uc', 'dagit', 'dog'];
test('taş başlangıç, darbe ve bitiş', () => {
  assert.equal(tasPozu('ac', 0).eski, true);
  assert.equal(tasPozu('ac', 240).eski, false);
  assert.equal(tasPozu('dog', 0).boy, 0);
  assert.equal(tasPozu('dus', 0).y, 52);
  assert.ok(tasPozu('dus', 350).y > 0);
  assert.ok(tasPozu('bildi', 660).kivilcim > 0);
  for (const ad of adlar) {
    for (const ms of [-500, 0, 100, 250, 440, 800, 960, 1e9]) {
      const p = tasPozu(ad, ms);
      assert.ok(Object.values(p).every((x) => typeof x === 'boolean' || Number.isFinite(x)), ad);
      assert.deepEqual(tasPozu(ad, ms, true), tasPozu('', 0));
    }
    const p = tasPozu(ad, 1e9);
    assert.equal(p.boy, ['uc', 'dagil'].includes(ad) ? 0 : 1);
    for (const k of ['rx', 'rz', 'x', 'y', 'z', 'ez', 'isik']) assert.ok(Math.abs(p[k]) < 1e-8, ad);
  }
});
test('uçuşta taşma, yatış ve 30/60 karede aynı örnekler', () => {
  const yol = (ms) => tasYolu(ms, 200, -100);
  assert.equal(yol(0).x, 200); assert.equal(yol(0).y, -100);
  assert.ok(yol(120).z > 0 && yol(120).ry < 0);
  assert.ok(yol(300).x < 0 && yol(300).ez > 0);
  const ornekle = (fps) => {
    let ms = 0;
    return Array.from({ length: fps }, () => { ms += 1000 / fps; return yol(ms); });
  };
  const hizli = ornekle(60);
  ornekle(30).forEach((p, i) => {
    for (const k of Object.keys(p)) assert.ok(Math.abs(p[k] - hizli[i * 2 + 1][k]) < 1e-8);
  });
  assert.deepEqual(yol(1e9), tasYolu(0, 200, -100, true));
  assert.ok(Object.values(yol(1e9)).every((x) => x === 0));
  assert.equal(tusCokmesi(0, true, false), 1); assert.ok(tusCokmesi(70, false, false) < 0);
  assert.equal(tusCokmesi(1e7, false, false), 0);
  assert.ok(Math.abs(carkPozu(6.2, .1, 300, false).a - 6.2) < .2);
});
test('ilk çizim, tekrar ve azaltılmış hareket olay üretmez', () => {
  const dizi = ['a', 'a', 'b', 'b', 'c'];
  assert.deepEqual(dizi.map((x, i) => tasOlayi(dizi[i - 1], x, !i, false)), [false, false, true, false, true]);
  assert.equal(tasOlayi('a', 'b', false, true), false);
});
test('garaj ve pah modelleri köşe ve parça bütçesini korur', () => {
  const aglar = new Map(); const K = { t: 0, ag(ad, f) { if (!aglar.has(ad)) aglar.set(ad, f()); return aglar.get(ad); } };
  const eski = []; const l = []; mekan(K, eski, 'garaj', 1, false, 1.4); tasOdasi(K, l, () => ({}), 'dogru', 540);
  const say = (a) => a.reduce((t, x) => t + x.a.length / 10, 0);
  const ilk = aglar.size; const tekrar = []; tasOdasi(K, tekrar, () => ({}), 'sure', 1e8);
  assert.equal(aglar.size, ilk);
  for (const x of tekrar) assert.ok(x.m.every(Number.isFinite));
  assert.ok(l.length <= (eski.length + 16) * 1.4);
  assert.ok(say(l) <= (say(eski) + 10 * 900 + 15 * 576) * 1.4);
  for (const a of [...aglar.values(), tasModeli(false), tasModeli(true)]) {
    assert.ok(a.length <= 600000); assert.ok(a.every(Number.isFinite));
  }
});
