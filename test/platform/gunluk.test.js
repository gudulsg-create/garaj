import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../../src/platform/gunluk-mantik.js';
import { defter, botHakki, BOT_GUNLUK } from '../../src/platform/coin-mantik.js';

const z = (g, ek = 0) => g * 86400000 - 3 * 3600000 + 36000000 + ek; const gir = (l, ek) => Object.fromEntries(l.map((i) => [G.BASLA + i, z(G.BASLA + i, ek)])); const ilk = (n) => Array.from({ length: n }, (_, i) => i);
const uyeBul = (id) => { for (let k = 0; k < 5000; k++) { const s = G.seriHesapla('u', gir(ilk(4), k)); if (G.CARK[s.gunler[3].cark].id === id) return k; } throw new Error(id); };
test('günlük ödül beş günde bir ikiye katlanır, 30 gün sonra başa döner', () => {
  assert.deepEqual([1, 5, 6, 10, 11, 16, 21, 26, 29, 30].map(G.gunOdul), [100, 100, 200, 200, 400, 800, 1600, 3200, 3200, 6400]); assert.equal(ilk(30).reduce((t, i) => t + G.gunOdul(i + 1), 0), 34700);
  const s = G.seriHesapla('u', gir(ilk(31))); assert.equal(s.gunler[30].sira, 1); assert.equal(s.gunler[30].seri, 31); assert.deepEqual(s.gunler.filter((x) => x.cark !== null).map((x) => x.seri), [4, 8, 12, 16, 20, 24, 28]);
});
test('gün kaçıran başa döner, kalkan bir günü kurtarır, yanlış güne yazılan sayılmaz', () => {
  const k = [3, 5, 7].map((e) => uyeBul('c250') + 0 * e)[0]; const s = G.seriHesapla('u', gir([0, 1, 2, 3, 5], k)); assert.equal(s.gunler.at(-1).seri, 1); assert.equal(G.seriDurumu(s, G.BASLA + 5).girdi, true); assert.equal(G.seriDurumu(s, G.BASLA + 6).seri, 1); assert.equal(G.seriDurumu(s, G.BASLA + 7).seri, 0);
  const e = uyeBul('kalkan'); const t = G.seriHesapla('u', gir([0, 1, 2, 3, 5, 7], e)); assert.equal(t.gunler[4].seri, 5); assert.ok(t.gunler[4].kalkanli); assert.equal(t.kalkan, 0); assert.equal(t.gunler[5].seri, 1);
  assert.equal(G.seriHesapla('u', { [G.BASLA]: z(G.BASLA + 3) }).gunler.length, 0); assert.equal(G.seriHesapla('u', { [G.BASLA - 1]: z(G.BASLA - 1) }).gunler[0].coin, 100);
});
test('iki kat, bot hakkı, çerçeve ve coin hediyeleri deftere işler', () => {
  const kat = uyeBul('katla'); const s = G.seriHesapla('u', gir(ilk(6), kat)); assert.deepEqual(s.gunler.map((x) => x.coin), [100, 100, 100, 100, 200, 200]);
  const b = G.seriHesapla('u', gir(ilk(4), uyeBul('bot'))); assert.equal(botHakki(b, G.BASLA + 3), BOT_GUNLUK + 10); assert.equal(botHakki(b, G.BASLA + 4), BOT_GUNLUK); assert.equal(botHakki(undefined, 1), BOT_GUNLUK);
  const c = G.seriHesapla('u', gir(ilk(4), uyeBul('cerceve'))); assert.ok(G.kazandi(c, 'cerceve', G.BASLA + 9, 7)); assert.ok(!G.kazandi(c, 'cerceve', G.BASLA + 10, 7));
  assert.equal(defter({ gunluk: { u: gir(ilk(4), uyeBul('c1000')) } }).uye('u').bakiye, 2400); assert.equal(defter({ gunluk: { u: gir(ilk(4), uyeBul('kalkan')) } }).uye('u').bakiye, 1400);
});
test('çark dağılımı ağırlıklara uyar', () => {
  assert.equal(G.CARK.reduce((t, d) => t + d.w, 0), 100); const n = Array(8).fill(0); for (let i = 0; i < 40000; i++) n[G.carkSonucu(`u${i % 9}`, 1798000000000 + i * 7919)]++; n.forEach((x, i) => assert.ok(Math.abs(x / 400 - G.CARK[i].w) < 1.2, `${G.CARK[i].id}: ${x / 400}`));
});
