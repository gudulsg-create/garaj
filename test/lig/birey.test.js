// Rehabilitasyon ve bireysel antrenör: kurallar, maça etkisi, coin defteri, veritabanı kuralı ve ekran.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { HARCA, fiyatlari, harcaEngel, harcaUygula } from '../../src/oyunlar/lig/tribun.js';
import { BIREY_GUN, OYUNCU_EN, YARI_HAK, SEZON_SON, AYNI_ANDA, kisalan, rehabdaki, bireydekiler, bireyTuru, bireyGucu, bireyKalan, rehabEngel, bireyEngel } from '../../src/oyunlar/lig/birey.js';
import { yeniSezon, haftaOyna, taraf, FIKSTUR, KULUP_BILGI } from '../../src/oyunlar/lig/sezon.js'; import { KULUPLER } from '../../src/oyunlar/lig/kadro.js';
import { GUN_SAYISI, sezonuKur, coinHareketleri } from '../../src/oyunlar/lig/grup.js'; import { tasi } from '../../src/oyunlar/lig/transfer.js';
import { ligCoinleri, LIG_ORANLI } from '../../src/platform/coin-mantik.js'; import { sezonKaydi, aksam } from '../../src/oyunlar/lig/canli.js'; import { Benzetim } from '../platform/kural-benzetim.js';
import { ozelEkrani } from '../../src/oyunlar/lig/ui-ozel.js';
const K = (id) => KULUPLER.findIndex((k) => k.id === id); const yeni = (k = 0) => yeniSezon(k, 'b', 1);
const rehab = (s, k, i) => harcaUygula(s, k, { t: 'rehab', i, n: fiyatlari(s, k, 'rehab')[kisalan(s.durum[k][i].sakat) - 1] });
const birey = (s, k, i) => harcaUygula(s, k, { t: bireyTuru(s, k), i, n: fiyatlari(s, k, 'birey')[0] });
const gec = (s, n) => { s.hafta += n; for (const d of Object.values(s.destek ?? {})) d.gun = {}; };

test('rehabilitasyon kalan süreyi yarıya indirir, fiyat kısalan maça göredir', () => {
  assert.deepEqual([6, 5, 4, 3, 2, 1].map(kisalan), [3, 2, 2, 1, 1, 0]); assert.deepEqual(HARCA.rehab.taban, [10000, 12500, 15000]); assert.deepEqual(HARCA.birey.taban, [10000]);
  for (const [n, son] of [[6, 3], [3, 2], [2, 1]]) { const s = yeni(); s.durum[0][4].sakat = n; assert.equal(rehab(s, 0, 4), null); assert.equal(s.durum[0][4].sakat, son); }
  const s = yeni(); s.durum[0][4].sakat = 6; assert.ok(harcaEngel(s, 0, 'rehab', fiyatlari(s, 0, 'rehab')[0], 4)); assert.ok(harcaEngel(s, 0, 'rehab', 1, 4));
});
test('fiyat hiçbir kulüpte 10.000’in altına inmez, büyük kulüp daha çok öder', () => {
  const s = yeni(); for (let k = 0; k < KULUP_BILGI.length; k++) for (const t of ['rehab', 'birey']) { const f = fiyatlari(s, k, t); assert.ok(f.every((n) => n >= 10000 && n % 50 === 0)); assert.equal(new Set(f).size, f.length); } assert.equal(fiyatlari(s, K('erzurum'), 'birey')[0], 10000); assert.ok(fiyatlari(s, K('gs'), 'birey')[0] > 20000);
});
test('rehabilitasyon: sağlam, son maçı kalmış, olmayan ve giden oyuncuya yapılmaz', () => {
  const s = yeni(); assert.match(rehabEngel(s, 0, 4), /sakat değil/); s.durum[0][4].sakat = 1; assert.match(rehabEngel(s, 0, 4), /1 maç/); for (const i of [undefined, -1, 999, 1.5, '4']) { assert.ok(rehabEngel(s, 0, i)); assert.ok(bireyEngel(s, 0, i)); } s.durum[0][5].sakat = 6; KULUPLER[0].oyuncular[5].gitti = true; try { assert.ok(rehabEngel(s, 0, 5)); assert.ok(bireyEngel(s, 0, 5)); } finally { KULUPLER[0].oyuncular[5].gitti = false; }
});
test('aynı anda tek oyuncu: ilki iyileşmeden ikincisi başlamaz, başka kulübü bağlamaz', () => {
  const s = yeni(); s.durum[0][4].sakat = 6; s.durum[0][5].sakat = 6; s.durum[1][5].sakat = 6; rehab(s, 0, 4); assert.equal(rehabdaki(s, 0), 4); gec(s, 1);
  assert.match(rehabEngel(s, 0, 5), /bitmeden/); assert.match(rehabEngel(s, 0, 4), /sürüyor/); assert.equal(rehabEngel(s, 1, 5), null);
  s.durum[0][4].sakat = 0; assert.equal(rehabdaki(s, 0), -1); assert.equal(rehabEngel(s, 0, 5), null);
});
test('iyileşip yeniden sakatlanan oyuncu yeni sakatlık sayılır', () => {
  const s = yeni(); let n = 0; for (const d of s.durum.flat()) d.reh = 1; for (let h = 0; h < 6; h++) haftaOyna(s); for (const d of s.durum.flat()) if (d.sakat) { n++; assert.equal(d.reh, undefined); } assert.ok(n > 0);
});
test('antrenör: 4 maç günü sonra +1 güç, oyuncu başına 2', () => {
  const s = yeni(); assert.equal(birey(s, 0, 4), null); assert.deepEqual(bireydekiler(s, 0), [4]); assert.equal(bireyKalan(s, 0, 4), BIREY_GUN); assert.equal(bireyGucu(s, 0, 4), 0); gec(s, 3); assert.equal(bireyGucu(s, 0, 4), 0); assert.match(bireyEngel(s, 0, 4), /sürüyor/); gec(s, 1);
  assert.equal(bireyGucu(s, 0, 4), 1); assert.deepEqual(bireydekiler(s, 0), []); assert.equal(birey(s, 0, 4), null); gec(s, 4); assert.equal(bireyGucu(s, 0, 4), 2); assert.equal(OYUNCU_EN, 2); assert.match(bireyEngel(s, 0, 4), /en çok 2/); assert.equal(bireyGucu(s, 0, 5), 0);
  s.durum[0][6].sakat = 2; assert.match(bireyEngel(s, 0, 6), /[Ss]akat/);
});
test('antrenör aynı anda 2 oyuncu çalıştırır: ikisi aynı gün başlar, üçüncüsü bekler', () => {
  const s = yeni(); assert.equal(AYNI_ANDA, 2); assert.equal(bireyTuru(s, 0), 'birey'); assert.equal(birey(s, 0, 4), null); assert.equal(bireyTuru(s, 0), 'bireyb'); assert.match(bireyEngel(s, 0, 4), /sürüyor/); assert.equal(birey(s, 0, 5), null);
  assert.deepEqual(bireydekiler(s, 0), [4, 5]); assert.match(bireyEngel(s, 0, 6), /bitmeden/); gec(s, 3); assert.match(bireyEngel(s, 0, 6), /bitmeden/); gec(s, 1); assert.deepEqual([bireyGucu(s, 0, 4), bireyGucu(s, 0, 5)], [1, 1]); assert.equal(birey(s, 0, 6), null); gec(s, 1); assert.equal(birey(s, 0, 7), null); assert.deepEqual(bireydekiler(s, 0), [6, 7]);
  const g = yeni(); birey(g, 0, 4); birey(g, 0, 5); g.durum[0][4].cal = [-9]; assert.match(bireyEngel(g, 0, 6), /yarın/, 'günde en çok iki başlangıç'); assert.deepEqual(fiyatlari(s, 0, 'bireyb'), fiyatlari(s, 0, 'birey'));
});
test('antrenör: yarı sezonda 5 hak, ikinci yarıda yenilenir; yetişmeyecek çalışma satılmaz', () => {
  const s = yeni(); assert.equal(SEZON_SON, GUN_SAYISI - 1); for (let n = 0; n < YARI_HAK; n++) { assert.equal(birey(s, 0, 4 + n), null); s.destek[0].gun = {}; for (const d of s.durum[0]) if (d.cal) d.cal = d.cal.map(() => -9); }
  assert.match(bireyEngel(s, 0, 12), /hakkın/); s.hafta = 17; assert.equal(bireyEngel(s, 0, 12), null); s.hafta = 30; s.kg = 13; assert.match(bireyEngel(s, 0, 12), /yetişmez/); s.kg = 12; assert.equal(bireyEngel(s, 0, 12), null);
});
test('kazanılan güç maça girer ve transferle oyuncuyla gider; yarım çalışma gitmez', () => {
  const s = yeni(); const m = FIKSTUR[0].find((x) => x.e === 0 || x.d === 0); const r = m.e === 0 ? m.d : m.e; const a = taraf(s, 0, r, true); const i = a.on[5].o.i; s.durum[0][i].cal = [-4]; const b = taraf(s, 0, r, true); const bul = (t) => t.on.find((x) => x.o.i === i).hoca ?? 0; assert.ok(Math.abs(bul(b) - bul(a) - 1) < 1e-9);
  s.durum[0][i].cal = [-4, 0]; const y = tasi(s, 0, i, 1, 1); assert.deepEqual(s.durum[1][y].cal, [-4]); assert.equal(bireyGucu(s, 1, y), 1); assert.deepEqual([...bireydekiler(s, 1), ...bireydekiler(s, 0)], []);
});
const L = (islem = {}) => ({ no: 1, tohum: 'tb', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'erzurum' }, karar: {}, islem });
test('grup sezonu: kayıt işlenir, coin hareketine yazılır; bozuk kayıt sezonu değiştirmez', () => {
  const z = sezonuKur(L(), 1, 'b'); const k = z.sahip.b; const n = fiyatlari(z, k, 'birey')[0]; const x = { u: 'b', z: 5, tur: 'harca', t: 'birey', n, i: 4 }; const s = sezonuKur(L({ 1: { 'b-g1-birey': x } }), 6, 'b'); assert.equal(bireyGucu(s, k, 4), 1); assert.deepEqual(coinHareketleri(s).filter((y) => /antrenör/i.test(y.ne)).map((y) => [y.u, y.n]), [['b', -n]]);
  const b = sezonuKur(L({ 1: { 'b-g1-birey': { ...x, i: undefined }, 'b-g1-rehab': { ...x, t: 'rehab', i: 900 } } }), 6, 'b'); assert.equal(JSON.stringify(b.sonuc), JSON.stringify(sezonuKur(L(), 6, 'b').sonuc));
});
test('grup sezonu: aynı gün iki kayıt da işlenir ve ikisinin coini düşer', () => {
  const z = sezonuKur(L(), 1, 'b'); const k = z.sahip.b; const n = fiyatlari(z, k, 'birey')[0]; const x = { u: 'b', z: 5, tur: 'harca', t: 'birey', n, i: 4 }; const s = sezonuKur(L({ 1: { 'b-g1-birey': x, 'b-g1-bireyb': { ...x, z: 6, t: 'bireyb', i: 5 } } }), 6, 'b');
  assert.deepEqual([bireyGucu(s, k, 4), bireyGucu(s, k, 5)], [1, 1]); assert.equal(coinHareketleri(s).filter((y) => /antrenör/i.test(y.ne)).length, 2); assert.deepEqual(ligCoinleri({ katilim: { 1: { b: 1 } }, harca: { 1: { b: { 'g1-birey': { n: 10000, z: 1, i: 4 }, 'g1-bireyb': { n: 10000, z: 2, i: 5 }, 'g2-bireyb': { n: 5000, z: 3, i: 5 } } } } }).map((y) => y.n), [10000, 10000]);
});
test('defter: fiyatlar oyunla aynı, her çalışma ayrı sayılır', () => {
  for (const t of ['rehab', 'birey', 'bireyb']) assert.deepEqual(LIG_ORANLI[t], HARCA[t].taban); const l = ligCoinleri({ katilim: { 1: { b: 1 } }, harca: { 1: { b: { 'g1-rehab': { n: 10000, z: 1, i: 4 }, 'g2-birey': { n: 10000, z: 2, i: 4 }, 'g6-birey': { n: 40000, z: 3, i: 4 }, 'g7-birey': { n: 40050, z: 4, i: 4 }, 'g8-birey': { n: 9950, z: 5, i: 4 } } } } }).map((x) => x.n); assert.deepEqual(l, [10000, 10000, 40000]);
});
const R = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' };
test('kural: kendi kulübüne, kilitten önce, oyuncu sırasıyla yazılır; öteki harcamalara oyuncu yazılamaz', () => {
  const T0 = Date.now(); const BAS = aksam(T0, 2); const s = yeni(); for (const k of [K('gs'), K('erzurum')]) for (const t of ['rehab', 'birey', 'bireyb']) for (const n of fiyatlari(s, k, t)) {
    const d = new Benzetim(R, { uyeler: { a: { ad: 'A', yonetici: true }, b: { ad: 'B' } }, uidler: { ua: 'a', ub: 'b' } }); assert.ok(d.yaz('ua', 'lig/sezon/1', sezonKaydi({ bas: BAS, sira: ['a', 'b'], puan: [4, 1], tohum: 't1', v: 'a' }), T0)); assert.ok(d.yaz('ub', 'lig/katilim/1/b', TS, T0)); const y = (id, x, u = 'ub', z = BAS - 9) => d.yaz(u, `lig/harca/1/b/${id}`, { z: TS, ...x }, z); const ad = `g0-${t}`;
    assert.equal(y(ad, { n }), false, 'oyuncusuz'); for (const i of [-1, 1.5, 100, 'x']) assert.equal(y(ad, { n, i }), false, `${i}`); assert.equal(y(ad, { n, i: 4 }, 'ua'), false); assert.equal(y(ad, { n: n + 1, i: 4 }), false); assert.equal(y(ad, { n: 9950, i: 4 }), false); assert.equal(y(ad, { n: 90000, i: 4 }), false); assert.equal(y(ad, { n, i: 4 }, 'ub', BAS + 1), false); assert.equal(y('g0-yemek', { n: 300, i: 4 }), false); assert.ok(y('g0-yemek', { n: 300 })); assert.ok(y(ad, { n, i: 4 }), `${t} ${n}`); assert.equal(y(ad, { n, i: 5 }), false, 'ikinci kez');
  }
});
test('ekran: sakatlar, seçilen oyuncu, fiyat, kalan hak ve nedenler', () => {
  const s = yeni(K('erzurum')); const k = s.kulup; const ek = { coin: 9e4, gercek: true, soru: null, mesaj: '', oy: 4, esc: (x) => x }; let h = ozelEkrani(s, ek); assert.match(h, /sakat oyuncun yok/i); assert.ok(h.includes(`data-harca="birey|${fiyatlari(s, k, 'birey')[0]}|4"`)); assert.match(h, /5 hakkın/); assert.doesNotMatch(h, /undefined|NaN|null/);
  s.durum[k][7].sakat = 6; h = ozelEkrani(s, ek); assert.ok(h.includes(`data-harca="rehab|${fiyatlari(s, k, 'rehab')[2]}|7"`)); rehab(s, k, 7); birey(s, k, 4); h = ozelEkrani(s, { ...ek, oy: 5 }); assert.ok(h.includes(`data-harca="bireyb|${fiyatlari(s, k, 'birey')[0]}|5"`)); assert.match(h, /4 maç günü/); assert.match(h, /4 hakkın/); assert.match(ozelEkrani(s, ek), /data-harca="bireyb\|\d+\|(?!4")\d+"/, 'çalışan oyuncu seçili kalmaz');
  birey(s, k, 5); h = ozelEkrani(s, ek); assert.doesNotMatch(h, /data-harca/); assert.equal(h.match(/4 maç günü sonra/g).length, 2); assert.match(h, /3 hakkın/); assert.doesNotMatch(h, /undefined|NaN|null/);
  assert.match(ozelEkrani(yeni(k), { ...ek, coin: 10 }), /Coinin yetmiyor/);
});
