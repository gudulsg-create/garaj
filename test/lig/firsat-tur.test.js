import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sezonuKur } from '../../src/oyunlar/lig/grup.js';
import { FIRSAT_ARA, FIRSAT_GUN, firsatTur, enAz } from '../../src/oyunlar/lig/firsat.js';
import { KULUPLER, LIG_N } from '../../src/oyunlar/lig/kadro.js';
import { bosKasa, kadrosu, KADRO_SINIR } from '../../src/oyunlar/lig/transfer.js';

const G = 86400_000; const BAS = 1_000_000_000_000; const ac = (g) => BAS + (g - 1) * G; const an = (g, saat) => ac(g) + saat * 3600_000;
const L = (simdi, islem = {}, x = {}) => ({ no: 1, tohum: 'tr', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem, ac, simdi, ...x });
const adlar = (s) => s.firsat.l.map((x) => `${x.k}|${x.i}`);

test('fırsatlar iki saatte bir yenilenir; dilimin sonuna kadar aynı kalır', () => {
  assert.equal(FIRSAT_ARA, 2 * 3600_000); assert.equal(firsatTur(ac(5), ac(5) - 5), 0); assert.equal(firsatTur(ac(5), an(5, 1.99)), 0); assert.equal(firsatTur(ac(5), an(5, 2)), 1); assert.equal(firsatTur(ac(5), an(5, 40)), 11);
  const g = FIRSAT_GUN; let once = null; for (let t = 0; t < 12; t++) { const a = sezonuKur(L(an(g, t * 2)), g, 'a'); const b = sezonuKur(L(an(g, t * 2 + 1.9)), g, 'b'); assert.equal(a.firsat.l.length, 2); assert.deepEqual(a.firsat, b.firsat, `dilim ${t}`); if (once) { assert.ok(adlar(a).every((x) => !once.includes(x)), `dilim ${t} yeni oyuncu getirir`); assert.deepEqual(a.firsatDun.map((x) => `${x.k}|${x.i}`), once); } once = adlar(a); }
});
test('dilim kapanınca en yüksek teklif kazanır, parası ödenir; kim ne zaman bakarsa baksın aynı sonuç çıkar', () => {
  const g = FIRSAT_GUN; const s0 = sezonuKur(L(an(g, 4.1)), g, 'a'); const x = [...s0.firsat.l].sort((y, z) => enAz(y) - enAz(z))[0]; const kasa = s0.kasa[s0.kulup]; const p = Math.floor(bosKasa(s0, s0.kulup) * 10) / 10; assert.ok(p >= enAz(x), `${p} / ${enAz(x)}`); const isl = { [g]: { q1: { u: 'a', z: an(g, 4.5), tur: 'teklif', k: x.k, i: x.i, p } } };
  const once = sezonuKur(L(an(g, 5.9), isl), g, 'a'); assert.equal(once.firsat.l.find((y) => y.k === x.k && y.i === x.i).alici, once.kulup); assert.equal(once.kasa[once.kulup], kasa);
  const son = sezonuKur(L(an(g, 6), isl), g, 'a'); assert.ok(son.tr.some((t) => t[0] === x.k && t[1] === x.i && t[2] === son.kulup && t[5] === p)); assert.ok(son.kasa[son.kulup] <= kasa - p + 0.06); assert.ok(son.firsatDun.some((y) => y.alici === son.kulup));
  const ozet = (s) => JSON.stringify([s.tr, s.kasa, s.sonuc, s.firsat]); const l = ['a', 'b', null].map((u) => ozet(sezonuKur(L(an(g + 2, 1), isl), g + 2, u))); assert.equal(new Set(l).size, 1); assert.equal(ozet(sezonuKur(L(an(g + 2, 1.7), isl), g + 2, 'a')), l[0]);
});
test('dilim değişirken geç kalan teklif sayılmaz ve pazarlığa dönüşmez', () => {
  const g = FIRSAT_GUN; const s = sezonuKur(L(an(g, 2.1)), g, 'a'); for (const x of s.firsat.l) { const y = sezonuKur(L(an(g, 5), { [g]: { q: { u: 'a', z: an(g, 4) + 1500, tur: 'teklif', k: x.k, i: x.i, p: 40 } } }), g, 'a'); assert.ok(!y.tr.some((t) => t[0] === x.k && t[1] === x.i && t[2] === y.kulup)); }
});
test('oynanmış günler ve açık gün eskisi gibi günde bir kapanır; saati olmayan prova da öyle', () => {
  const g = FIRSAT_GUN - 1; const l = [0, 7, 23].map((h) => JSON.stringify(sezonuKur(L(an(g, h)), g, 'a').firsat)); assert.equal(new Set(l).size, 1); const duz = L(0); delete duz.ac; delete duz.simdi; assert.equal(l[0], JSON.stringify(sezonuKur(duz, g, 'a').firsat));
  const p = sezonuKur(duz, 6, 'a'); assert.equal(p.firsat.l.length, 2); const iki = L(an(0, 3), {}, { no: 2 }); assert.notEqual(JSON.stringify(sezonuKur(iki, 0, 'a').firsat), JSON.stringify(sezonuKur({ ...iki, simdi: an(0, 1) }, 0, 'a').firsat), 'sonraki sezonlarda ilk günden başlar');
});
test('sezon boyunca artırma tükenmez; bot kulüpler kadrolarını doldurmaz, kimse sınırı ve kasasını aşmaz', () => {
  const son = 46; const s = sezonuKur(L(an(son, 21)), son, null); assert.equal(s.firsat.l.length, 2); for (let k = 0; k < LIG_N; k++) { assert.ok(kadrosu(k).length <= KADRO_SINIR); assert.ok(s.kasa[k] >= 0); assert.ok(kadrosu(k).filter((o) => o.mv[0] === 'K').length >= 1); }
  const duz = L(0); delete duz.ac; const e = sezonuKur(duz, son, null); const say = (z) => z.tr.length; assert.ok(say(s) < say(e) * 1.6 + 40, `${say(e)} → ${say(s)} transfer`); assert.ok(enAz(s.firsat.l[0]) > 0 && KULUPLER.length > LIG_N);
});
test('otodaki menajer her dilimde teklif verir', () => {
  const oto = JSON.stringify({ t: {}, on: Array(11).fill(null), o: 'kdtbsaf' }); const g = FIRSAT_GUN; let n = 0; for (const tohum of ['o1', 'o2', 'o3', 'o4']) for (let t = 1; t < 12; t++) { const s = sezonuKur(L(an(g, t * 2 + 1), {}, { tohum, karar: { [g - 1]: { a: oto, b: oto } } }), g, 'a'); n += s.firsat.l.filter((x) => x.teklif.some(([b]) => s.insan.includes(b))).length; } assert.ok(n > 0, 'hiç oto teklif yok');
});
