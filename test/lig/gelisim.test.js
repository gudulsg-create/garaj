import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { HARCA, HOCA, SATILAN, harcaEngel, harcaUygula, destegi, baskiEki, primMorali, hocaGrubu, sahaBasamagi, statBasamagi } from '../../src/oyunlar/lig/tribun.js';
import { yeniSezon, haftaOyna, taraf, FIKSTUR } from '../../src/oyunlar/lig/sezon.js';
import { etkin } from '../../src/oyunlar/lig/motor.js';
import { KULUPLER, LIG_N } from '../../src/oyunlar/lig/kadro.js';
import { teklif, deger, kadrosu, krallar } from '../../src/oyunlar/lig/transfer.js';
import { sezonuKur } from '../../src/oyunlar/lig/grup.js';
import { sezonKaydi, aksam } from '../../src/oyunlar/lig/canli.js';
import { tribunEkrani } from '../../src/oyunlar/lig/ui-tribun.js';
import { ligCoinleri, LIG_HARCA } from '../../src/platform/coin-mantik.js';
import { Benzetim } from '../platform/kural-benzetim.js';

const L = (islem = {}, no = 1) => ({ no, tohum: 'tg', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem });
test('fiyatlar istenen gibi: prim, antrenman sahası 1000-5000-10000, stadyum 10000-20000-50000', () => {
  assert.deepEqual(HARCA.kprim.fiyat, [1000, 5000, 10000]); assert.deepEqual(HARCA.saha.fiyat, [1000, 5000, 10000]); assert.deepEqual(HARCA.stad.fiyat, [10000, 20000, 50000]); assert.ok(!SATILAN.includes('prim') && !SATILAN.includes('stat')); assert.equal(Object.keys(HOCA).length, 5);
});
test('bugün eski primi kullanan yeni primi de alabilir, etkileri toplanır; maçtan sonra ikisi de biter', () => {
  const s = yeniSezon(0, 'g', 1); harcaUygula(s, 0, { t: 'prim', n: 2000 }); assert.equal(harcaUygula(s, 0, { t: 'kprim', n: 10000 }), null); assert.equal(primMorali(s, 0), 80); assert.ok(harcaEngel(s, 0, 'kprim', 1000)); haftaOyna(s); assert.equal(primMorali(s, 0), 0); assert.equal(harcaEngel(s, 0, 'kprim', 1000), null);
});
test('bugün eski stat basamağını yapan yeni stadyuma da başlar, eski basamağın etkisi durur', () => {
  const s = yeniSezon(0, 'g', 1); harcaUygula(s, 0, { t: 'stat', n: 2000 }); const a = baskiEki(s, 0); assert.equal(harcaUygula(s, 0, { t: 'stad', n: 10000 }), null); assert.ok(baskiEki(s, 0) > a + 0.05); assert.equal(statBasamagi(s, 0), 1); assert.match(harcaEngel(s, 0, 'stad', 20000), /yarın/); haftaOyna(s); assert.ok(harcaUygula(s, 0, { t: 'stad', n: 50000 })); assert.equal(harcaUygula(s, 0, { t: 'stad', n: 20000 }), null); haftaOyna(s); assert.equal(harcaUygula(s, 0, { t: 'stad', n: 50000 }), null); haftaOyna(s); assert.match(harcaEngel(s, 0, 'stad', 50000), /son/);
});
test('antrenman sahası çalışmanın etkisini ve kondisyonu kalıcı artırır', () => {
  const kur = (n) => { const s = yeniSezon(0, 'g', 1); s.calisma = 'hucum'; for (let i = 0; i < n; i++) { harcaUygula(s, 0, { t: 'saha', n: HARCA.saha.fiyat[i] }); destegi(s, 0).gun = {}; } assert.equal(sahaBasamagi(s, 0), n); haftaOyna(s); return s; }; const [a, b, c] = [0, 1, 3].map(kur); assert.equal(a.ant[0].huc, 1.5); assert.ok(b.ant[0].huc > 1.5 && c.ant[0].huc > b.ant[0].huc); assert.deepEqual(a.ant[1], c.ant[1]); 
});
test('özel hoca yalnız kendi mevkisindeki oyuncuyu güçlendirir, sezon boyu kalır, ikinci kez tutulmaz', () => {
  const s = yeniSezon(0, 'g', 1); const m = FIKSTUR[0].find((x) => x.e === 0 || x.d === 0); const r = m.e === 0 ? m.d : m.e; const once = taraf(s, 0, r, true).on.map(etkin); assert.equal(harcaUygula(s, 0, { t: 'hstp', n: HARCA.hstp.fiyat[0] }), null); const T = taraf(s, 0, r, true); const fark = T.on.map((x, i) => [hocaGrubu(x.o), Math.round((etkin(x) - once[i]) * 100) / 100]); assert.ok(fark.some(([g]) => g === 'hstp')); for (const [g, f] of fark) assert.equal(f, g === 'hstp' ? 1.5 : 0, g); assert.ok(T.yedek.some((x) => x.hoca)); haftaOyna(s); assert.match(harcaEngel(s, 0, 'hstp', HARCA.hstp.fiyat[0]), /sezon sonuna/); assert.ok(taraf(s, 0, r, true).on.some((x) => x.hoca));
  for (const k of KULUPLER) for (const o of k.oyuncular) assert.ok(HOCA[hocaGrubu(o)], o.mv);
});
test('gol ve asist krallarına her gün yüksek teklif gelir; öteki oyuncuların teklifi değişmez', () => {
  const s = yeniSezon(0, 'g', 1); haftaOyna(s); haftaOyna(s); const l = krallar(s); assert.ok(l.length); const d = s.durum; for (const x of l) assert.ok(d[x.k][x.i].gol >= 2 || d[x.k][x.i].asist >= 2);
  for (const { k, i } of l) { if (KULUPLER[k].oyuncular[i].gitti) continue; const t = teklif(s, k, i); assert.ok(t, `${k} ${i}`); assert.ok(t.ucret >= deger(KULUPLER[k].oyuncular[i]) * 1.45, 'yüksek'); assert.equal(t.kral, 1); assert.notEqual(t.k, k); }
  for (const o of kadrosu(0)) if (!l.some((x) => x.k === 0 && x.i === o.i)) assert.ok((teklif(s, 0, o.i)?.ucret ?? 0) <= deger(o) * 1.11 + 0.1);
});
test('süren sezonda kral teklifi bugünden sonra başlar: oynanmış günlerin satışları aynı kalır', () => { for (const g of [0, 1]) assert.equal(krallar(sezonuKur(L(), g, 'a')).length, 0); assert.ok(krallar(sezonuKur(L(), 3, 'a')).length > 0); });
test('defter: yeni fiyatlar oyunla aynı; stadyum ve saha sırayla, hoca sezonda bir kez sayılır', () => {
  assert.deepEqual(LIG_HARCA, Object.fromEntries(Object.entries(HARCA).filter(([, h]) => h.fiyat).map(([t, h]) => [t, h.fiyat]))); const l = (o) => ligCoinleri({ katilim: { 1: { b: 1 } }, harca: { 1: { b: o } } }).map((x) => x.n);
  assert.deepEqual(l({ 'g1-prim': { n: 2000, z: 1 }, 'g1-kprim': { n: 5000, z: 2 }, 'g1-stat': { n: 2000, z: 3 }, 'g1-stad': { n: 10000, z: 4 }, 'g2-stad': { n: 50000, z: 5 }, 'g3-stad': { n: 20000, z: 6 }, 'g1-hkal': { n: 3000, z: 7 }, 'g2-hkal': { n: 3000, z: 8 }, 'g1-saha': { n: 1000, z: 9 } }).sort((a, b) => a - b), [1000, 2000, 2000, 3000, 5000, 10000, 20000]);
});
const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' };
test('kural: yeni türler listedeki fiyattan yazılır, eski prim ve stat artık yazılamaz', () => {
  const T0 = Date.now(); const BAS = aksam(T0, 2); const d = new Benzetim(K, { uyeler: { a: { ad: 'A', yonetici: true }, b: { ad: 'B' } }, uidler: { ua: 'a', ub: 'b' } }); assert.ok(d.yaz('ua', 'lig/sezon/1', sezonKaydi({ bas: BAS, sira: ['a', 'b'], puan: [4, 1], tohum: 't1', v: 'a' }), T0)); assert.ok(d.yaz('ub', 'lig/katilim/1/b', TS, T0)); const y = (t, n, u = 'ub') => d.yaz(u, `lig/harca/1/b/g0-${t}`, { n, z: TS }, BAS - 9);
  assert.equal(y('oprim', 2010), false); assert.equal(y('oprim', 1000, 'ua'), false); for (const t of SATILAN) assert.ok(y(t, (HARCA[t].fiyat ?? HARCA[t].taban).at(-1)), t); assert.equal(y('prim', 500), false); assert.equal(y('stat', 2000), false);
});
test('ekran: üç bölümde yeni harcamalar yazar, eski prim ve stat görünmez', () => {
  const s = yeniSezon(0, 'g', 1); harcaUygula(s, 0, { t: 'stat', n: 2000 }); const h = tribunEkrani(s, { coin: 9e4, gercek: true, uc: false, soru: null, mesaj: '' }); for (const t of SATILAN) assert.match(h, new RegExp(`data-harca="${t}\\|`), t); assert.doesNotMatch(h, /data-harca="(prim|stat)\||undefined|NaN|null/); for (const x of ['Kaleci hocası', 'Stoper hocası', 'Bek hocası', 'Orta saha hocası', 'Forvet hocası', 'Antrenman sahası']) assert.ok(h.includes(x), x);
});
