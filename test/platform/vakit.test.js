import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Benzetim } from './kural-benzetim.js';
import { vakitYeri, vakitSirasi, sureYazi, eklenecek, yerAdi } from '../../src/platform/vakit-mantik.js';
const adlar = { tavla: 'Tavla', yuzbir: '101', sapan: 'Yastık Sapanı', dovus: 'Garaj Dövüşü', kapis: 'Kapış!' };
const veri = { masalar: { m1: { oyun: 'tavla' } }, kmasalar: { k1: { oyun: 'yuzbir' } } };

test('vakit hangi oyuna yazılır: masa, botlu masa, oda ve tek kişilik oyun kendi adıyla', () => {
  const y = (h, ek) => vakitYeri(h, { veri, adlar, ...ek }); assert.equal(y('#masa/m1'), 'tavla'); assert.equal(y('#oyun/k1'), 'yuzbir'); assert.equal(y('#sapan'), 'sapan'); assert.equal(y('#bot/b1', { bot: (id) => (id === 'b1' ? 'tavla' : null) }), 'tavla'); assert.equal(y('#oda/ABCD', { odaOyunu: 'kapis' }), 'kapis');
  assert.equal(y(''), 'garaj'); assert.equal(y('#sohbet'), 'garaj'); assert.equal(y('#tv'), 'tv'); assert.equal(y('#lig'), 'lig'); for (const h of ['#oyunlar', '#grup', '#profil', '#masa/yok', '#oda/ABCD', '#siralama/coin', '#turnuva']) assert.equal(y(h), 'gezinti', h);
});
test('her yerin okunur adı vardır', () => { assert.equal(yerAdi('tavla', adlar), 'Tavla'); assert.equal(yerAdi('garaj', adlar), 'Oda ve sohbet'); assert.equal(yerAdi('tv', adlar), 'Garaj TV'); assert.equal(yerAdi('eskioyun', adlar), 'Diğer'); });
test('sıra: en çok vakit geçiren başta; oyunları da çoktan aza, payıyla', () => {
  const l = vakitSirasi({ a: { tavla: { s: 600 }, garaj: { s: 1200 } }, b: { yuzbir: { s: 4000 } }, silinen: { tavla: { s: 9e5 } }, c: { tavla: { s: 20 } } }, { a: { ad: 'Ada' }, b: { ad: 'Bora' }, c: { ad: 'Cem' }, d: { ad: 'Defne' } });
  assert.deepEqual(l.map((x) => x.id), ['b', 'a']); assert.equal(l[1].toplam, 1800); assert.deepEqual(l[1].yer.map((x) => [x.id, x.s]), [['garaj', 1200], ['tavla', 600]]); assert.equal(l[1].pay, 0.45); assert.equal(l[1].yer[0].pay, 1); assert.equal(l[1].yer[1].pay, 0.5);
  assert.deepEqual(vakitSirasi(null, {}), []);
});
test('süre Türkçe yazılır', () => { for (const [s, y] of [[59, '1 dk’dan az'], [60, '1 dk'], [3599, '59 dk'], [3600, '1 sa'], [3900, '1 sa 5 dk'], [90000, '25 sa']]) assert.equal(sureYazi(s), y); });
test('yazılacak süre gerçek zamandan uzun olamaz', () => { assert.equal(eklenecek(50, null, 1e6), 50); assert.equal(eklenecek(5000, null, 1e6), 600); assert.equal(eklenecek(100, { s: 5, z: 1e6 - 60_000 }, 1e6), 60); assert.equal(eklenecek(40, { s: 5, z: 1e6 - 60_000 }, 1e6), 40); assert.equal(eklenecek(40, { s: 5, z: 1e6 }, 1e6), 0); });
test('kural: herkes yalnız kendi vaktini, geçen zaman kadar artırır; üyeler okur', () => {
  const K = JSON.parse(fs.readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const Z = { '.sv': 'timestamp' }; const n = Date.now(); const s = new Benzetim(K, { uyeler: { ali: { ad: 'Ali' }, can: { ad: 'Can' } }, uidler: { ua: 'ali', uc: 'can' }, vakit: { ali: { tavla: { s: 100, z: n - 60_000 } } } });
  assert.ok(s.oku('uc', 'vakit')); assert.ok(!s.oku('ux', 'vakit')); assert.ok(!s.yaz('uc', 'vakit/ali/tavla', { s: 130, z: Z })); assert.ok(!s.yaz('ua', 'vakit/ali/tavla', { s: 900, z: Z }), 'geçenden fazla'); assert.ok(!s.yaz('ua', 'vakit/ali/tavla', { s: 50, z: Z }), 'azalmaz'); assert.ok(!s.yaz('ua', 'vakit/ali/tavla', { s: 130, z: n - 5 }));
  assert.ok(s.yaz('ua', 'vakit/ali/tavla', { s: 155, z: Z })); assert.ok(!s.yaz('ua', 'vakit/ali/tavla', null)); assert.ok(s.yaz('uc', 'vakit/can/yuzbir', { s: 60, z: Z })); assert.ok(!s.yaz('uc', 'vakit/can/dama', { s: 9999, z: Z })); assert.ok(!s.yaz('uc', 'vakit/can/A.B', { s: 5, z: Z })); assert.ok(!s.yaz('uc', 'vakit/can/dama', { s: 5, z: Z, x: 1 }));
});
