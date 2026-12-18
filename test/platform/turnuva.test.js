import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../../src/platform/turnuva-mantik.js';
import { defter, ayrilan } from '../../src/platform/coin-mantik.js';
import { Benzetim } from './kural-benzetim.js';

const b = T.baslama(1); const S = 3600_000; const kisiler = (n) => Array.from({ length: n }, (_, i) => `u${i}`); const kayit = (n, oyun = 'kapak') => ({ 1: { [oyun]: Object.fromEntries(kisiler(n).map((u) => [u, { z: b - S, b }])) } });
const mac = (m, kazanan, z, ek = {}) => ({ oyun: 'kapak', bahis: 1, tur: m.ad, izin: { 0: m.a, 1: m.b }, kurucu: m.a, z: z - 900, oyuncu: { 0: { u: m.a }, 1: { u: m.b } }, basla: { z: z - 500 }, ...(kazanan === undefined ? {} : { sonuc: { pay: kazanan ? { [kazanan]: 2 } : { [m.a]: 1, [m.b]: 1 }, z } }), ...ek });
test('turnuva takvimi: perşembe açılır, çarşamba 21.00 kapanır, pazar 22.00 biter', () => {
  const t = (x) => Date.parse(`${x}+03:00`); assert.equal(T.kayitTurnuvasi(t('2026-12-17T00:40:00')), 1); assert.equal(T.kayitTurnuvasi(t('2026-12-23T20:59:00')), 1); assert.equal(T.kayitTurnuvasi(t('2026-12-23T22:00:00')), null); assert.equal(T.kayitTurnuvasi(t('2026-12-24T00:00:00')), 2); assert.equal(T.bitisi(1), t('2026-12-27T22:00:00')); assert.equal(T.sonTurnuva(t('2026-12-20T00:00:00')), null); assert.equal(T.sonTurnuva(t('2026-12-25T00:00:00')), 1);
  assert.deepEqual(T.oyunlari(4), T.oyunlari(1)); for (const n of [1, 2, 3]) for (const o of T.oyunlari(n)) assert.ok(T.AYAR[o]);
});
test('turnuva: 4–18 kişilik ağaç oynanıp biter, tek şampiyon 500 coin alır', () => {
  for (let n = 4; n <= 18; n++) {
    const k = kayit(n); const km = {}; let z = b + S; let a = T.agac(1, 'kapak', k, {}, z); const R = Math.ceil(Math.log2(n)); assert.equal(a.turlar.length, R); let oynanan = 0;
    for (let i = 0; i < 40 && !a.sampiyon; i++) { const m = a.turlar.flat().find((x) => x.a && x.b && !x.kazanan); km[`m${i}`] = mac(m, i % 2 ? m.a : m.b, (z += 60000)); oynanan++; a = T.agac(1, 'kapak', k, T.turnuvaMaclari({}, km), z + 1); }
    assert.equal(oynanan, n - 1); const d = defter({ turnuva: k, kmasalar: km, simdi: z + 1 }); assert.equal(d.uye(a.sampiyon.u).bakiye, 1450 + 50 * n); assert.equal(kisiler(n).reduce((t, u) => t + d.uye(u).bakiye, 0), n * 1000 + 500, 'maçların kendisi coin oynatmaz');
  }
});
test('turnuva: az kişi, geç kayıt, yanlış masa, berabere, gelmeyen ve kura', () => {
  assert.ok(T.agac(1, 'kapak', kayit(3), {}, b).iptal); const g = kayit(4); g[1].kapak.u3.z = b + 5; assert.equal(T.katilanlar(1, 'kapak', g).length, 3); g[1].kapak.u3 = { z: b - 5, b: b + 99 }; assert.equal(T.katilanlar(1, 'kapak', g).length, 3);
  const k = kayit(4); const ilk = T.agac(1, 'kapak', k, {}, b + 1).turlar[0][0]; const coz = (km, t) => T.agac(1, 'kapak', k, T.turnuvaMaclari({}, km), t).turlar[0][0];
  assert.equal(coz({ x: mac(ilk, 'u9', b + S, { izin: { 0: 'u8', 1: 'u9' } }) }, b + 2 * S).kazanan, undefined); assert.equal(coz({ x: mac(ilk, null, b + S) }, b + 2 * S).kazanan, undefined, 'berabere maç yeniden oynanır'); assert.equal(coz({ x: mac(ilk, null, b + S), y: mac(ilk, ilk.b, b + 2 * S) }, b + 3 * S).kazanan, ilk.b);
  const bekler = mac(ilk, undefined, b + S, { oyuncu: { 0: { u: ilk.b } }, basla: undefined }); const s = coz({ x: bekler }, ilk.son + 1); assert.deepEqual([s.kazanan, s.neden], [ilk.b, 'gelmedi']); assert.equal(coz({}, ilk.son + 1).neden, 'kura'); assert.equal(coz({}, ilk.son + 1).kazanan, coz({}, ilk.son + 9e7).kazanan);
  const gec = mac(ilk, undefined, ilk.son); assert.equal(coz({ x: gec }, ilk.son + 60000).kazanan, undefined, 'süren maç bir saat beklenir'); assert.equal(coz({ x: { ...gec, sonuc: { pay: { [ilk.a]: 2 }, z: ilk.son + 1200000 } } }, ilk.son + 3e6).kazanan, ilk.a);
  assert.equal(T.maclarim('u0', k, {}, {}, b + 5).length, 1); assert.equal(ayrilan({}, ilk.a, { x: { ...bekler, oyuncu: { 0: { u: ilk.a } } } }), 0);
});
test('turnuva: iki kişilik (tavla) masalar da sayılır', () => {
  const k = { 2: { tavla: Object.fromEntries(kisiler(4).map((u) => [u, { z: T.baslama(2) - 9, b: T.baslama(2) }])) } }; const t = T.baslama(2) + S; const m = T.agac(2, 'tavla', k, {}, t).turlar[0][1]; const x = { oyun: 'tavla', bahis: 0, tur: m.ad, izin: [m.a, m.b], kurucu: m.b, olusturma: t - 50, katilim: { uye: m.a, zaman: t - 40 }, sonuc: { kazanan: m.a, zaman: t - 1 } };
  assert.equal(T.agac(2, 'tavla', k, T.turnuvaMaclari({ x }, {}), t).turlar[0][1].kazanan, m.a);
});
test('kural: turnuva kaydı ve masası', () => {
  const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const z = { '.sv': 'timestamp' }; const n = Date.now(); const d = new Benzetim(K, { uyeler: { a: { ad: 'A' }, b: { ad: 'B' }, c: { ad: 'C' } }, uidler: { ua: 'a', ub: 'b', uc: 'c' }, turnuva: { 1: { kapak: { c: { z: 5, b: 10 } } } } });
  assert.ok(d.yaz('ua', 'turnuva/1/kapak/a', { z, b: n + 9e9 })); for (const x of [['ua', 'turnuva/1/kapak/b', { z, b: n + 9e9 }], ['ub', 'turnuva/1/kapak/b', { z, b: 5 }], ['ub', 'turnuva/1/kapak/b', { z: 4, b: n + 9e9 }], ['ub', 'turnuva/x/kapak/b', { z, b: n + 9e9 }], ['uc', 'turnuva/1/kapak/c', null], [null, 'turnuva/1/kapak/a', null]]) assert.equal(d.yaz(...x), false, JSON.stringify(x)); assert.ok(d.yaz('ua', 'turnuva/1/kapak/a', null));
  const m = { oyun: 'kapak', bahis: 1, sure: 600, ek: 13, kurucu: 'a', z, oyuncu: { 0: { u: 'a', z } }, tur: '1-kapak-0-0', izin: { 0: 'a', 1: 'b' } }; assert.ok(d.yaz('ua', 'kmasa/m1', m)); assert.equal(d.yaz('uc', 'kmasa/m1/oyuncu/1', { u: 'c', z }), false, 'başkası oturamaz'); assert.ok(d.yaz('ub', 'kmasa/m1/oyuncu/1', { u: 'b', z }));
  assert.ok(d.yaz('ua', 'kmasa/m2', { ...m, oyun: 'tombala', tur: undefined, izin: undefined })); assert.ok(d.yaz('uc', 'kmasa/m2/oyuncu/9', { u: 'c', z })); assert.ok(d.yaz('uc', 'kmasa/m2/basla', { z })); assert.ok(d.yaz('uc', 'khamle/m2/0', { h: 'k', u: 'c', z }), 'onuncu koltuk da oynar'); assert.equal(d.yaz('ub', 'khamle/m2/1', { h: 'k', u: 'b', z }), false);
  const t = { oyun: 'tavla', bahis: 0, sure: 600, kurucu: 'a', olusturma: z, tur: '2-tavla-0-0', izin: { 0: 'a', 1: 'b' } }; assert.ok(d.yaz('ua', 'masalar/t1', t)); assert.equal(d.yaz('uc', 'masalar/t1/katilim', { uye: 'c', zaman: z }), false); assert.ok(d.yaz('ub', 'masalar/t1/katilim', { uye: 'b', zaman: z })); assert.ok(d.yaz('ua', 'masalar/t2', { ...t, tur: undefined, izin: undefined })); assert.ok(d.yaz('uc', 'masalar/t2/katilim', { uye: 'c', zaman: z }));
});
test('turnuva girişi: 50 coin düşer, kurulamazsa geri gelir, sürerken oyunda görünür', () => {
  const d = (n, t) => defter({ turnuva: kayit(n), simdi: t }).uye('u0');
  assert.deepEqual(d(3, b - 1), { bakiye: 950, oyunda: 50 }); assert.deepEqual(d(3, b + 1), { bakiye: 1000, oyunda: 0 }); assert.deepEqual(d(4, b + 1), { bakiye: 950, oyunda: 50 });
});
