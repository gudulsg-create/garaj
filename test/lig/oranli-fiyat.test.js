// Hoca, tribün ateşleme ve prim: fiyat kulübün gücüne ve kadro değerine göre değişir.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { HARCA, SATILAN, HOCA, ORANLI, fiyatKati, fiyatlari, fiyatYenile, harcaEngel, harcaUygula, destegi, hocaGucu, baskiEki, primMorali } from '../../src/oyunlar/lig/tribun.js';
import { yeniSezon, haftaOyna, KULUP_BILGI } from '../../src/oyunlar/lig/sezon.js'; import { KULUPLER } from '../../src/oyunlar/lig/kadro.js'; import { kadrosu, deger, kulupGucu } from '../../src/oyunlar/lig/transfer.js';
import { sezonuKur, coinHareketleri } from '../../src/oyunlar/lig/grup.js'; import { tribunEkrani } from '../../src/oyunlar/lig/ui-tribun.js';
import { ligCoinleri, LIG_ORANLI } from '../../src/platform/coin-mantik.js'; import { sezonKaydi, aksam } from '../../src/oyunlar/lig/canli.js'; import { Benzetim } from '../platform/kural-benzetim.js';
const K = (id) => KULUPLER.findIndex((k) => k.id === id); const YENI = ['oates', 'oprim', 'okal', 'ostp', 'obek', 'oort', 'ofor']; const ESKI = ['ates', 'kprim', 'hkal', 'hstp', 'hbek', 'hort', 'hfor'];
const top = (k) => kadrosu(k).reduce((t, o) => t + deger(o), 0);

test('büyük kulüp daha çok öder: kat güç ve kadro değeriyle birlikte artar', () => {
  const s = yeniSezon(0, 'f', 1); const l = KULUP_BILGI.map((_, k) => ({ k, kat: fiyatKati(s, k), g: kulupGucu(k), d: top(k) }));
  for (const a of l) for (const b of l) if (a.g >= b.g && a.d >= b.d) assert.ok(a.kat >= b.kat, `${a.k} ${b.k}`);
  const [gs, erz] = [l[K('gs')], l[K('erzurum')]]; assert.ok(gs.kat > 2 && erz.kat < 0.7, `${gs.kat} ${erz.kat}`); for (const x of l) assert.ok(x.kat >= 0.4 && x.kat <= 4);
});
test('kadro güçlenince fiyat artar; fiyatlar 50’nin katıdır, prim basamakları birbirinden ayrıdır', () => {
  const s = yeniSezon(0, 'f', 1); const k = K('erzurum'); const once = fiyatlari(s, k, 'okal')[0]; const o = kadrosu(k)[0]; const eski = o.guc; o.guc = 90; try { assert.ok(fiyatlari(s, k, 'okal')[0] > once); } finally { o.guc = eski; }
  for (let i = 0; i < KULUP_BILGI.length; i++) for (const t of YENI) { const f = fiyatlari(s, i, t); assert.ok(f.every((n) => Number.isInteger(n) && n % 50 === 0 && n > 0)); assert.equal(new Set(f).size, f.length); }
  assert.deepEqual(fiyatlari(s, k, 'saha'), HARCA.saha.fiyat); assert.deepEqual(fiyatlari(s, k, 'stad'), HARCA.stad.fiyat);
});
test('yalnız kulübün kendi fiyatı geçer; etkisi eskisiyle aynıdır', () => {
  const s = yeniSezon(0, 'f', 1); const z = yeniSezon(0, 'f', 1); const k = K('erzurum'); const f = (t, i = 0) => fiyatlari(s, k, t)[i];
  for (const t of YENI) assert.ok(harcaEngel(s, k, t, fiyatlari(s, K('gs'), t)[0]), t);
  assert.equal(harcaUygula(s, k, { t: 'okal', n: f('okal') }), null); assert.equal(harcaUygula(s, k, { t: 'oates', n: f('oates') }), null); assert.equal(harcaUygula(s, k, { t: 'oprim', n: f('oprim', 2) }), null);
  harcaUygula(z, k, { t: 'hkal', n: 3000 }); harcaUygula(z, k, { t: 'ates', n: 600 }); harcaUygula(z, k, { t: 'kprim', n: 10000 });
  const kal = KULUPLER[k].oyuncular.find((o) => o.mv === 'K'); assert.equal(hocaGucu(s, k, kal), hocaGucu(z, k, kal)); assert.equal(baskiEki(s, k), baskiEki(z, k)); assert.equal(primMorali(s, k), primMorali(z, k)); assert.equal(primMorali(s, k), 50);
  haftaOyna(s); haftaOyna(z); assert.equal(JSON.stringify(s.sonuc), JSON.stringify(z.sonuc));
});
test('eski fiyattan alınmış hoca, ateşleme ve prim ikinci kez satılmaz', () => {
  const s = yeniSezon(0, 'f', 1); harcaUygula(s, 0, { t: 'hkal', n: 3000 }); harcaUygula(s, 0, { t: 'ates', n: 600 }); harcaUygula(s, 0, { t: 'kprim', n: 1000 });
  for (const [t, x] of [['okal', /sezon sonuna/], ['oates', /hazır/], ['oprim', /bekliyor/]]) assert.match(harcaEngel(s, 0, t, fiyatlari(s, 0, t)[0]), x); assert.equal(harcaEngel(s, 0, 'ostp', fiyatlari(s, 0, 'ostp')[0]), null);
});
test('yeniler satılır, eski sabit fiyatlılar satıştan kalkar', () => { for (const t of YENI) assert.ok(SATILAN.includes(t), t); for (const t of ESKI) assert.ok(!SATILAN.includes(t), t); assert.equal(Object.keys(ORANLI).length, 7); for (const t of ['okal', 'ostp', 'obek', 'oort', 'ofor']) assert.ok(HOCA[ORANLI[t]]); });
const L = (islem = {}) => ({ no: 1, tohum: 'tf', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'erzurum' }, karar: {}, islem });
test('grupta fiyat gün başında belli olur; o gün yapılan transfer fiyatı değiştirmez, ertesi günkünü değiştirir', () => {
  const s = sezonuKur(L(), 1, 'b'); const k = s.sahip.b; const f = fiyatlari(s, k, 'okal')[0]; const o = kadrosu(k).sort((a, b) => b.guc - a.guc)[0]; o.gitti = 1; assert.equal(fiyatlari(s, k, 'okal')[0], f); fiyatYenile(s); assert.ok(fiyatlari(s, k, 'okal')[0] < f); delete o.gitti;
  const y = sezonuKur(L({ 1: { 'b-g1-okal': { u: 'b', z: 5, tur: 'harca', t: 'okal', n: f } } }), 1, 'b'); assert.equal(destegi(y, k).hoca.hkal, 1); assert.deepEqual(coinHareketleri(y).filter((x) => /hoca/i.test(x.ne)).map((x) => [x.u, x.n]), [['b', -f]]);
});
test('defter oranlı harcamayı yalnız aralıkta ve 50’nin katıysa sayar; hoca sezonda bir kez', () => {
  assert.deepEqual(LIG_ORANLI, Object.fromEntries([...YENI, 'rehab', 'birey', 'bireyb'].map((t) => [t, HARCA[t].taban]))); const l = (o) => ligCoinleri({ katilim: { 1: { b: 1 } }, harca: { 1: { b: o } } }).map((x) => x.n);
  assert.deepEqual(l({ 'g1-okal': { n: 1350, z: 1 }, 'g2-okal': { n: 1350, z: 2 }, 'g1-oprim': { n: 23700, z: 3 }, 'g1-oates': { n: 5, z: 4 }, 'g2-oates': { n: 275, z: 5 }, 'g3-oates': { n: 999950, z: 6 }, 'g4-oates': { n: 1400, z: 7 } }).sort((a, b) => a - b), [1350, 1400, 23700]);
});
const R = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' };
test('kural: oranlı türler her kulübün fiyatından yazılır, eski sabit fiyatlılar yazılamaz', () => {
  const T0 = Date.now(); const BAS = aksam(T0, 2); const s = yeniSezon(0, 'f', 1); for (const k of [K('gs'), K('erzurum'), K('eyup'), K('fb')]) for (const t of YENI) for (const n of fiyatlari(s, k, t)) {
    const d = new Benzetim(R, { uyeler: { a: { ad: 'A', yonetici: true }, b: { ad: 'B' } }, uidler: { ua: 'a', ub: 'b' } }); assert.ok(d.yaz('ua', 'lig/sezon/1', sezonKaydi({ bas: BAS, sira: ['a', 'b'], puan: [4, 1], tohum: 't1', v: 'a' }), T0)); assert.ok(d.yaz('ub', 'lig/katilim/1/b', TS, T0)); const y = (id, m, u = 'ub', z = BAS - 9) => d.yaz(u, `lig/harca/1/b/${id}`, { n: m, z: TS }, z);
    assert.equal(y(`g0-${t}`, n, 'ua'), false); assert.equal(y(`g0-${t}`, 10), false); assert.equal(y(`g0-${t}`, 41000), false); assert.equal(y(`g0-${t}`, n + 1), false); assert.equal(y(`g0-${t}`, n, 'ub', BAS + 1), false); assert.ok(y(`g0-${t}`, n), `${t} ${n}`); assert.equal(y(`g0-${t}`, n), false); for (const [e, m] of [['ates', 600], ['kprim', 1000], ['hkal', 3000]]) assert.equal(y(`g0-${e}`, m), false, e);
  }
});
test('ekran: kulübün kendi fiyatı ve neden değiştiği yazar', () => { const s = yeniSezon(K('erzurum'), 'f', 1); const h = tribunEkrani(s, { coin: 9e4, gercek: true, uc: false, soru: null, mesaj: '' }); for (const t of YENI) for (const n of fiyatlari(s, s.kulup, t)) assert.ok(h.includes(`data-harca="${t}|${n}"`), t); assert.match(h, /gücüne ve kadro değerine göre/); assert.doesNotMatch(h, /undefined|NaN|null/); });
