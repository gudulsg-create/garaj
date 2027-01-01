import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Benzetim } from './kural-benzetim.js';
const K = JSON.parse(fs.readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8'));
const S = { '.sv': 'timestamp' };
const kur = () => new Benzetim(K, { uyeler: { ali: { ad: 'Ali' } }, uidler: { ua: 'ali' } });
const masa = (k, uid, ek = {}) => ({ oyun: 'sudoku', bahis: 0, sure: 60, kurucu: k, ad: 'Ayşe', ek: 1, z: S, oturan: { [uid]: true }, oyuncu: { 0: { u: k, z: S, ad: 'Ayşe' } }, ...ek });
test('misafir masa açar, başkası oturur, oynanır; coin alanına yazılamaz', () => {
  const b = kur(); const y = (u, p, v) => b.yaz(u, p, v);
  assert.ok(y('ug', 'mmasa/a', masa('m_ug', 'ug')));
  assert.ok(!y('ug', 'mmasa/b', masa('ali', 'ug')), 'üye kılığına giremez');
  assert.ok(!y('ug', 'mmasa/b', masa('m_ug', 'ug', { bahis: 50 })), 'coinli olamaz');
  for (const oyun of ['poker', 'zar', 'istif', 'antep']) assert.ok(!y('ug', 'mmasa/b', masa('m_ug', 'ug', { oyun })), `${oyun} misafire kapalı`);
  assert.ok(y('ug', 'mmasa/k', masa('m_ug', 'ug', { oyun: 'kapak', ek: 16 })), 'Kapak misafire açık'); assert.ok(y('ug', 'mmasa/kb', masa('m_ug', 'ug', { oyun: 'bilardo', ek: 1 })), 'Bilardo misafire açık');
  assert.ok(!y('ux', 'mhamle/a/0', { h: 'z', u: 'm_ux', z: S }));
  assert.ok(y('ua', 'mmasa/a/oturan/ua', true)); assert.ok(y('ua', 'mmasa/a/oyuncu/1', { u: 'ali', z: S, ad: 'Ali' }));
  assert.ok(!y('ux', 'mmasa/a/oyuncu/0', null), 'başkasını kaldıramaz');
  assert.ok(!y('ux', 'mmasa/a/basla', { z: S }));
  assert.ok(y('ug', 'mmasa/a/basla', { z: S })); assert.ok(y('ug', 'mhamle/a/0', { h: 'z', u: 'm_ug', z: S }));
  assert.ok(!y('ug', 'mhamle/a/1', { h: 'z', u: 'ali', z: S }), 'rakip adına oynayamaz'); assert.ok(y('ua', 'mhamle/a/1', { h: 'z', u: 'ali', z: S }));
  assert.ok(!y('ug', 'mmasa/a/sonuc', { neden: 'bitti', yazan: 'm_ug', z: S, pay: { ali: 5 } }));
  assert.ok(y('ug', 'mmasa/a/sonuc', { neden: 'bitti', yazan: 'm_ug', z: S, pay: { ali: 0 } }));
  assert.ok(!y('ug', 'kmasa/a', masa('m_ug', 'ug'))); assert.ok(!y('ug', 'turnuva/1/zar/m_ug', { z: S, b: 1 }));
  for (const p of ['mmasa', 'coin', 'sohbet', 'kmasa']) assert.ok(!b.oku('ug', p), p); assert.ok(b.oku('ug', 'mmasa/a')); assert.ok(b.oku('ua', 'mmasa'));
});
test('bot oyunu: başlangıç ve sonuç bir kez yazılır, ödeme ortadakini aşamaz, günde 10 oyun sayılır', async () => {
  const { defter } = await import('../../src/platform/coin-mantik.js'); const b = kur(); const y = (u, p, v) => b.yaz(u, p, v); const k = { o: 'batak', b: 50, n: 4, z: S };
  assert.ok(!y('ug', 'bot/ali/a', k)); assert.ok(!y('ua', 'bot/ali/a', { ...k, b: 500 })); assert.ok(!y('ua', 'bot/ali/a', { ...k, s: { p: 200, z: S } })); assert.ok(y('ua', 'bot/ali/a', k)); assert.ok(!y('ua', 'bot/ali/a', k));
  assert.ok(!y('ua', 'bot/ali/a/s', { p: 201, z: S })); assert.ok(!y('ux', 'bot/ali/a/s', { p: 200, z: S })); assert.ok(y('ua', 'bot/ali/a/s', { p: 200, z: S })); assert.ok(!y('ua', 'bot/ali/a/s', { p: 200, z: S })); assert.ok(!y('ua', 'bot/ali/a', null));
  const z = 1797000000000; const d = (l, t = z + 99) => defter({ bot: { ali: l }, simdi: t }).uye('ali'); const o = { o: 'zar', b: 50, n: 2, z };
  assert.deepEqual(d({ a: o }), { bakiye: 950, oyunda: 50 }); assert.deepEqual(d({ a: o }, z + 2 * 86400000), { bakiye: 950, oyunda: 0 }); assert.equal(d({ a: { ...o, s: { p: 100, z: z + 5 } } }).bakiye, 1050); assert.equal(d({ a: { ...o, s: { p: 0, z: z + 5 } } }).bakiye, 950);
  assert.equal(d(Object.fromEntries(Array.from({ length: 14 }, (_, i) => [`o${i}`, { ...o, z: z + i * 10, s: { p: 100, z: z + i * 10 + 5 } }])), z + 999).bakiye, 1500); assert.equal(d({ a: { ...o, b: 400 } }).bakiye, 1000);
});
test('botlara karşı coin kazanılmaz: bitiş anından sonra başlayan oyun deftere işlemez, önce başlayan tamamlanır', async () => {
  const { defter, BOT_COIN_SON } = await import('../../src/platform/coin-mantik.js'); const T = BOT_COIN_SON; const d = (z, p) => defter({ bot: { ali: { a: { o: 'batak', b: 50, n: 4, z, ...(p === undefined ? {} : { s: { p, z: z + 60000 } }) } } }, simdi: z + 99999 }).uye('ali');
  assert.deepEqual(d(T, 200), { bakiye: 1000, oyunda: 0 }); assert.deepEqual(d(T + 5, 0), { bakiye: 1000, oyunda: 0 }); assert.deepEqual(d(T + 5), { bakiye: 1000, oyunda: 0 }); assert.equal(d(T - 1, 200).bakiye, 1150);
});
test('son giriş günü Türkiye saatine göre yazılır', async () => {
  const { sonGiris, gunNo } = await import('../../src/platform/coin-mantik.js'); const t = Date.parse('2026-12-17T00:30:00+03:00'); const g = (x) => { const z = Date.parse(x); return { [gunNo(z)]: z }; };
  assert.equal(sonGiris(g('2026-12-17T00:05:00+03:00'), t), 'bugün girdi'); assert.equal(sonGiris({ ...g('2026-12-10T10:00:00+03:00'), ...g('2026-12-16T23:50:00+03:00') }, t), 'dün girdi');
  assert.equal(sonGiris(g('2026-12-14T12:00:00+03:00'), t), '3 gün önce girdi (14 Aralık)'); assert.equal(sonGiris(undefined, t), 'henüz giriş kaydı yok');
});
