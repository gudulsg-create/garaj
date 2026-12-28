import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import * as T from '../../src/oyunlar/lig/transfer.js';
import { yeniSezon, haftaOyna } from '../../src/oyunlar/lig/sezon.js';
import { sezonuKur, islemUygula } from '../../src/oyunlar/lig/grup.js';
import { transferEkrani } from '../../src/oyunlar/lig/ui-pazar.js';
import { sezonKaydi, aksam } from '../../src/oyunlar/lig/canli.js';
import { Benzetim } from '../platform/kural-benzetim.js';

const teklifli = (s, k) => T.kadrosu(k).filter((o) => T.teklif(s, k, o.i));
const L = (islem = {}) => ({ no: 1, tohum: 'tr', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem });
test('kulüp teklifi reddedilince o gün kapanır, satılamaz; başka oyuncunun teklifi durur', () => {
  const s = yeniSezon(0, 'red', 1); const [a, b] = teklifli(s, 0); assert.equal(T.teklifRet(s, 0, a.i), null); assert.equal(T.teklif(s, 0, a.i), null); assert.ok(T.sat(s, 0, a.i)); assert.ok(T.teklif(s, 0, b.i)); assert.match(T.teklifRet(s, 0, a.i), /teklif yok/i); assert.equal(T.reddedildi(s, 0, a.i), true); assert.equal(T.reddedildi(s, 0, b.i), false);
});
test('ret yalnız o gün geçer, ertesi gün oyuncuya yeniden teklif gelebilir', () => {
  const s = yeniSezon(0, 'red', 1); const l = teklifli(s, 0).map((o) => o.i); for (const i of l) T.teklifRet(s, 0, i); assert.equal(teklifli(s, 0).length, 0); haftaOyna(s); assert.ok(teklifli(s, 0).length > 0); assert.equal(T.reddedildi(s, 0, l[0]), false);
});
test('grupta ret kaydı işlenir; başkasının oyuncusuna ve olmayan teklife işlemez', () => {
  const s = sezonuKur(L(), 0, 'a'); const o = teklifli(s, s.kulup)[0]; const r = sezonuKur(L({ 0: { x1: { u: 'a', z: 1, tur: 'ret', k: s.kulup, i: o.i } } }), 0, 'a'); assert.equal(T.teklif(r, r.kulup, o.i), null); assert.ok(islemUygula(r, { u: 'b', tur: 'ret', k: r.kulup, i: o.i })); assert.ok(islemUygula(r, { u: 'a', tur: 'ret', k: r.kulup, i: 999 }));
});
test('canlı kural ret kaydını kabul eder', () => {
  const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' }; const T0 = Date.now(); const BAS = aksam(T0, 2); const d = new Benzetim(K, { uyeler: { a: { ad: 'A', yonetici: true } }, uidler: { ua: 'a' } });
  assert.ok(d.yaz('ua', 'lig/sezon/1', sezonKaydi({ bas: BAS, sira: ['a'], puan: [4], tohum: 't1', v: 'a' }), T0)); assert.ok(d.yaz('ua', 'lig/katilim/1/a', TS, T0)); assert.ok(d.yaz('ua', 'lig/islem/1/g0/x1', { u: 'a', z: TS, tur: 'ret', k: 0, i: 5 }, BAS - 9));
});
test('ekran: her teklifin yanında Reddet var, reddedilince yerine yazısı gelir', () => {
  const s = yeniSezon(0, 'red', 1); s.oto = ''; s.elle = ''; const x = { esc: (t) => t, arma: () => '', coin: 100, tr1: 'sat', soru: null, mesaj: '', grup: null }; const n = teklifli(s, 0).length; const say = (h) => (h.match(/data-tret="/g) ?? []).length; assert.equal(say(transferEkrani(s, x)), n); T.teklifRet(s, 0, teklifli(s, 0)[0].i); const h = transferEkrani(s, x); assert.equal(say(h), n - 1); assert.match(h, /Reddettin/);
});
