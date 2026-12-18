import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Benzetim } from './kural-benzetim.js';
import { bitenOyunlar, uyeOzeti, ustalar } from '../../src/platform/istatistik-mantik.js';
import { anketler, oyDegistir, oyKaydi, sikTemizle, aktifBulusma, bulusmaOzeti, secilebilir, gunAdi } from '../../src/platform/bulusma-mantik.js';
const K = JSON.parse(fs.readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const S = { '.sv': 'timestamp' };
const ot = (...l) => Object.fromEntries(l.map((u, i) => [i, { u, z: i }]));
test('istatistik: galibiyet, rakip, seri, berabere ve kazananı bilinmeyen eski coinsiz oyun', () => {
  const m = { a: { oyun: 'tavla', kurucu: 'x', katilim: { uye: 'y' }, sonuc: { kazanan: 'x', zaman: 1 } }, b: { oyun: 'satranc', kurucu: 'x', katilim: { uye: 'y' }, sonuc: { kazanan: 'berabere', zaman: 2 } }, c: { oyun: 'tavla', kurucu: 'y', sonuc: null } };
  const k = { d: { oyun: 'zar', bahis: 50, basla: {}, oyuncu: ot('x', 'y', 'w'), sonuc: { z: 3, pay: { x: 150, y: 0, w: 0 } } }, e: { oyun: 'zar', bahis: 0, basla: {}, oyuncu: ot('x', 'y'), sonuc: { z: 4, pay: { x: 0, y: 0 } } }, f: { oyun: 'pisti', bahis: 0, basla: {}, oyuncu: ot('x', 'y', 'w', 'v'), sonuc: { z: 5, kz: '13', pay: {} } } };
  const l = bitenOyunlar(m, k); assert.deepEqual(l.map((g) => g.id), ['f', 'e', 'd', 'b', 'a']); const x = uyeOzeti(l, 'x'); assert.deepEqual([x.o, x.k, x.y, x.b, x.seri, x.enSeri], [5, 2, 1, 1, 0, 2]);
  assert.deepEqual(x.rakipler.y, { k: 2, y: 1, b: 1 }); assert.equal(x.rakipler.w.k, 1); assert.deepEqual(uyeOzeti(l, 'y').rakipler.v, undefined, 'eşler birbirini yenmez'); assert.deepEqual(ustalar(l).tavla, { k: 1, u: ['x'] });
});
test('buluşma: en uygun gün, beklenenler, süresi geçen ve iptal edilen oylama', () => {
  const t = Date.parse('2026-12-17T23:30:00+03:00'); assert.equal(secilebilir(t)[0], '2026-12-17'); assert.equal(secilebilir(t).length, 14); assert.match(gunAdi('2026-12-19'), /19 Aralık Cumartesi/);
  const b = { k: 'x', g: '2026-12-18,2026-12-19', z: 5, oy: { x: { c: 'e,e' }, y: { c: 'h,e' }, silinen: { c: 'e,h' } } }; const v = { p: b, q: { ...b, z: 9, iptal: 10 }, r: { ...b, z: 8, g: '2026-12-01,2026-12-02' } };
  assert.equal(aktifBulusma(v, t).id, 'p'); const o = bulusmaOzeti(b, { x: {}, y: {}, w: {} }); assert.deepEqual(o.eniyi, ['2026-12-19']); assert.deepEqual(o.vermeyen, ['w']); assert.equal(aktifBulusma({ p: { ...b, karar: '2026-12-18' } }, t + 2 * 86400000), null);
});
test('buluşma kuralları: herkes kendi oyunu yazar, günü açan ya da yönetici kesinleştirir', () => {
  const s = new Benzetim(K, { uyeler: { ali: { ad: 'Ali' }, can: { ad: 'Can' }, yon: { ad: 'Yon', yonetici: true } }, uidler: { ua: 'ali', uc: 'can', uy: 'yon' } }); const y = (u, p, v) => s.yaz(u, p, v); const b = { k: 'ali', g: '2026-12-18,2026-12-19', n: 'Bizim garaj', z: S };
  assert.ok(!y('ux', 'bulusma/a', b)); assert.ok(!y('uc', 'bulusma/a', b)); assert.ok(y('ua', 'bulusma/a', b)); assert.ok(!y('ua', 'bulusma/a', null)); assert.ok(y('uc', 'bulusma/a/oy/can', { c: 'e,h', z: S })); assert.ok(y('uc', 'bulusma/a/oy/can', { c: 'b,h', z: S })); assert.ok(!y('uc', 'bulusma/a/oy/ali', { c: 'e,h', z: S })); assert.ok(!y('uc', 'bulusma/a/oy/can', { c: 'xx', z: S }));
  assert.ok(!y('uc', 'bulusma/a/karar', '2026-12-18')); assert.ok(!y('ua', 'bulusma/a/karar', '2026-12-25')); assert.ok(y('uy', 'bulusma/a/karar', '2026-12-19')); assert.ok(!y('ua', 'bulusma/a/oy/ali', { c: 'e,e', z: S }), 'karardan sonra kapanır'); assert.ok(!s.oku('ux', 'bulusma'));
});
test('masa sonucu kazanan koltukla da, onsuz da yazılır', () => {
  const kur = () => new Benzetim(K, { uyeler: { ali: { ad: 'Ali' }, can: { ad: 'Can' } }, uidler: { ua: 'ali', uc: 'can' }, kmasa: { m: { oyun: 'zar', bahis: 0, sure: 60, ek: 1, kurucu: 'ali', z: 1, basla: { z: 2 }, oyuncu: ot('ali', 'can') } } }); const r = { pay: { ali: 0, can: 0 }, neden: 'zar', yazan: 'ali', z: S };
  assert.ok(kur().yaz('ua', 'kmasa/m/sonuc', { ...r, kz: '1' })); assert.ok(kur().yaz('ua', 'kmasa/m/sonuc', r)); assert.ok(kur().yaz('ua', 'kmasa/m/sonuc', { ...r, kz: '' })); assert.ok(!kur().yaz('ua', 'kmasa/m/sonuc', { ...r, kz: 'a' }));
});

test('anket: gün ve serbest anket aynı biçimde, dokununca seçim değişir', () => {
  const t = Date.parse('2026-12-17T20:00:00+03:00'); const U = { x: {}, y: {}, w: {} };
  const g = { p: { k: 'x', g: '2026-12-18,2026-12-19', z: t - 5, oy: { x: { c: 'e,e' }, y: { c: 'h,h' }, w: { c: 'h,b' } } } }; const s = { a: { k: 'y', s: 'Nerede?', c: 'Garaj\nKafe\nEv', m: true, z: t - 1, oy: { x: { c: '0,2' }, y: { c: '2' }, silinen: { c: '1' } } }, b: { k: 'y', s: 'Tek?', c: 'A\nB', z: t - 9, oy: { x: { c: '1,0' } } }, eski: { k: 'y', s: 'E', c: 'A\nB', z: t - 15 * 86400_000 }, son: { k: 'y', s: 'S', c: 'A\nB', z: t, bit: t }, yok: { k: 'y', s: 'S', c: 'A\nB', z: t, iptal: t } };
  const l = anketler(g, s, U, t); assert.deepEqual(l.map((a) => a.id), ['a', 'p', 'b', 'son']); const [a, p, b] = l; assert.deepEqual(a.onde, [2]); assert.deepEqual(a.vermeyen, ['w']); assert.deepEqual(p.hic, ['y']); assert.deepEqual(p.sec[1].belki, ['w']);
  assert.deepEqual(oyDegistir(a, 'x', 1), [0, 1, 2]); assert.deepEqual(oyDegistir(a, 'x', 0), [2]); assert.equal(oyKaydi(a, oyDegistir(a, 'y', 2)), null); assert.deepEqual(b.sec.map((x) => x.oy.length), [0, 1]); assert.deepEqual(oyDegistir(b, 'x', 0), [0]); assert.equal(oyKaydi(p, oyDegistir(p, 'x', 0)), 'h,e'); assert.equal(oyKaydi(p, oyDegistir(p, 'x', -1)), 'h,h');
  assert.deepEqual(sikTemizle([' Kafe ', '', 'KAFE', 'Ev']), ['Kafe', 'Ev']);
});
test('anket kuralları: herkes kendi oyunu yazar ve geri alır; açan ya da yönetici bitirir', () => {
  const s = new Benzetim(K, { uyeler: { ali: { ad: 'Ali' }, can: { ad: 'Can' }, yon: { ad: 'Yon', yonetici: true } }, uidler: { ua: 'ali', uc: 'can', uy: 'yon' } }); const y = (u, p, v) => s.yaz(u, p, v); const a = { k: 'ali', s: 'Nerede?', c: 'A\nB', z: S, m: true };
  assert.ok(!y('ux', 'anket/a', a)); assert.ok(!y('uc', 'anket/a', a)); assert.ok(!y('ua', 'anket/a', { ...a, s: '' })); assert.ok(!y('ua', 'anket/a', { ...a, oy: { can: { c: '0', z: S } } })); assert.ok(y('ua', 'anket/a', a)); assert.ok(!y('ua', 'anket/a', a));
  assert.ok(y('uc', 'anket/a/oy/can', { c: '0,1', z: S })); assert.ok(!y('uc', 'anket/a/oy/ali', { c: '0', z: S })); assert.ok(!y('uc', 'anket/a/oy/can', { c: 'x', z: S })); assert.ok(y('uc', 'anket/a/oy/can', null)); assert.ok(!y('uc', 'anket/yok/oy/can', { c: '0', z: S })); assert.ok(!y('uc', 'anket/a/bit', S)); assert.ok(y('uy', 'anket/a/bit', S)); assert.ok(!y('uc', 'anket/a/oy/can', { c: '0', z: S })); assert.ok(y('ua', 'anket/a/iptal', S)); assert.ok(!y('ua', 'anket/a', null));
});
