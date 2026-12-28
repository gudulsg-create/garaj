import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { HARCA, SATILAN, fiyatlari, harcaEngel, harcaUygula, destegi, baskiEki, primMorali, STAT_ADIM } from '../../src/oyunlar/lig/tribun.js';
import { yeniSezon, haftaOyna, sahaEtkisi, taraf, FIKSTUR, KULUP_BILGI } from '../../src/oyunlar/lig/sezon.js';
import { macOyna, VARSAYILAN } from '../../src/oyunlar/lig/motor.js';
import { sezonuKur, coinHareketleri } from '../../src/oyunlar/lig/grup.js';
import { canliKur, sezonKaydi, aksam } from '../../src/oyunlar/lig/canli.js';
const { tribunEkrani } = await import('../../src/oyunlar/lig/ui-tribun.js').catch(() => ({}));
import * as CM from '../../src/platform/coin-mantik.js'; const { defter, ligCoinleri, LIG_HARCA } = CM;
import { Benzetim } from '../platform/kural-benzetim.js';

const evHaftasi = (s, k) => FIKSTUR[s.hafta].find((m) => m.e === k); const evSahibi = (s) => FIKSTUR[s.hafta][0].e;

test('harcama yoksa hiçbir şey değişmez: baskı eki ve prim sıfır', () => { const s = yeniSezon(0, 'trb', 1); assert.equal(baskiEki(s, 0), 0); assert.equal(primMorali(s, 0), 0); assert.deepEqual(destegi(s, 0), { mot: 50, stat: 0, ates: 0, prim: 0, gun: {} }); haftaOyna(s); assert.equal(s.destek, undefined); });
test('yemek ve bilet indirimi motivasyonu, motivasyon tribün baskısını artırır; indirimin büyüğü daha etkilidir', () => {
  const s = yeniSezon(0, 'trb', 1); const k = evSahibi(s); const m = evHaftasi(s, k); const once = sahaEtkisi(s, m).atm; assert.equal(harcaUygula(s, k, { t: 'yemek', n: 300 }), null); const a = sahaEtkisi(s, m).atm; assert.ok(a > once); assert.equal(harcaUygula(s, k, { t: 'bilet', n: 500 }), null); const b = sahaEtkisi(s, m).atm; assert.ok(b > a); assert.equal(destegi(s, k).mot, 72);
  const z = yeniSezon(0, 'trb', 1); harcaUygula(z, k, { t: 'bilet', n: 250 }); assert.ok(destegi(z, k).mot > 50 && destegi(z, k).mot < 62);
});
test('aynı gün aynı harcama iki kez yapılmaz, ertesi gün yapılır; bilinmeyen tür ve fiyat reddedilir', () => {
  const s = yeniSezon(0, 'trb', 1); assert.equal(harcaUygula(s, 0, { t: 'yemek', n: 300 }), null); assert.match(harcaEngel(s, 0, 'yemek', 300), /Bugün/); const m = destegi(s, 0).mot; assert.ok(harcaUygula(s, 0, { t: 'yemek', n: 300 })); assert.equal(destegi(s, 0).mot, m); haftaOyna(s); assert.equal(harcaEngel(s, 0, 'yemek', 300), null);
  for (const [t, n] of [['yemek', 1], ['hile', 300], ['toString', 300], ['prim', 0], ['stat', 3000]]) assert.ok(harcaUygula(s, 0, { t, n }), `${t} ${n}`);
});
test('ateşleme sıradaki iç saha maçına kadar bekler, o maçta biter', () => {
  const s = yeniSezon(0, 'trb', 1); const k = FIKSTUR[0][0].d; assert.equal(harcaUygula(s, k, { t: 'ates', n: 600 }), null); haftaOyna(s); assert.equal(destegi(s, k).ates, 1, 'deplasmanda harcanmaz'); assert.match(harcaEngel(s, k, 'ates', 600), /hazır/); while (!evHaftasi(s, k)) haftaOyna(s); assert.ok(baskiEki(s, k) > 0.15); haftaOyna(s); assert.equal(destegi(s, k).ates, 0);
});
test('prim sıradaki maçta bütün takımın moralini yükseltir ve yalnız o maçta sayılır', () => {
  const s = yeniSezon(0, 'trb', 1); const m = FIKSTUR[0][0]; const a = taraf(s, m.d, m.e, false).on.map((x) => x.moral); harcaUygula(s, m.d, { t: 'prim', n: 1000 }); const b = taraf(s, m.d, m.e, false).on.map((x) => x.moral); assert.ok(b.every((x, i) => x - a[i] === 20)); haftaOyna(s); assert.equal(primMorali(s, m.d), 0);
});
test('stat basamak basamak gelişir ve kalıcıdır, beşinci basamakta biter', () => {
  const s = yeniSezon(0, 'trb', 1); for (const [i, n] of HARCA.stat.fiyat.entries()) { assert.equal(harcaUygula(s, 0, { t: 'stat', n }), null); assert.equal(destegi(s, 0).stat, i + 1); haftaOyna(s); } assert.match(harcaEngel(s, 0, 'stat', 12000), /son/); assert.ok(Math.abs(baskiEki(s, 0) - 0.06 * 5) < 1e-9); assert.equal(STAT_ADIM.length, 5);
});
test('motivasyon her maç gününde ellisine doğru söner', () => { const s = yeniSezon(0, 'trb', 1); harcaUygula(s, 0, { t: 'yemek', n: 300 }); const l = [60]; for (let i = 0; i < 4; i++) { haftaOyna(s); l.push(destegi(s, 0).mot); } for (let i = 1; i < l.length; i++) assert.ok(l[i] < l[i - 1] && l[i] > 50); });
test('hepsi birlikte yenme olasılığını artırır ama maçı garantilemez', () => {
  const dene = (hazir) => { const s = yeniSezon(0, 'olas', 1); const m = [...FIKSTUR[0]].sort((a, b) => Math.abs(KULUP_BILGI[a.e].guc - KULUP_BILGI[a.d].guc) - Math.abs(KULUP_BILGI[b.e].guc - KULUP_BILGI[b.d].guc))[0]; hazir(s, m.e); let g = 0; const E = taraf(s, m.e, m.d, true); const D = taraf(s, m.d, m.e, false); const saha = sahaEtkisi(s, m); const on = (x) => ({ ...x, t: { ...VARSAYILAN } }); const N = 1500; for (let i = 0; i < N; i++) { const x = macOyna(on(E), on(D), `o${i}`, { ayrinti: false, saha }); g += x.skor[0] > x.skor[1]; } return g / N; };
  const [a, prim, taraftar, h] = [() => {}, (s, k) => harcaUygula(s, k, { t: 'prim', n: 2000 }), (s, k) => { for (const [t, n] of [['yemek', 300], ['bilet', 500], ['ates', 600]]) harcaUygula(s, k, { t, n }); }, (s, k) => { for (const [t, n] of [['yemek', 300], ['bilet', 500], ['ates', 600], ['prim', 2000]]) harcaUygula(s, k, { t, n }); }].map(dene); console.log('galibiyet', a, prim, taraftar, h); assert.ok(prim > a + 0.015, 'prim'); assert.ok(taraftar > a + 0.015, 'taraftar'); assert.ok(h > a + 0.04 && h < a + 0.2);
});

// ---------- Grup sezonu, defter ve kurallar ----------
const L = (islem = {}) => ({ no: 1, tohum: 'tg', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem });
test('grupta harcama geçmiş sonuçları değiştirmez, yalnız alındığı günden sonrasını etkiler; coini hareketlere yazılır', () => {
  const x = { u: 'a', z: 5, tur: 'harca', t: 'prim', n: 2000 }; const [s0, s1] = [sezonuKur(L(), 8, 'a'), sezonuKur(L({ 4: { 'a-g4-prim': x } }), 8, 'a')]; const kadar = (s) => JSON.stringify(s.sonuc.slice(0, 3)); assert.equal(kadar(s0), kadar(s1)); assert.deepEqual(coinHareketleri(s1).filter((y) => /prim/i.test(y.ne)).map((y) => [y.u, y.n]), [['a', -2000]]); assert.equal(coinHareketleri(s0).length, 0);
});
test('defterin fiyatları oyunla aynıdır; her gün her türden bir kez, stat sırayla sayılır', () => {
  assert.deepEqual(LIG_HARCA, Object.fromEntries(Object.entries(HARCA).filter(([, h]) => h.fiyat).map(([t, h]) => [t, h.fiyat]))); const kat = { 1: { b: 1 } }; const l = (o) => ligCoinleri({ katilim: kat, harca: { 1: { b: o } } }).map((x) => x.n);
  assert.deepEqual(l({ 'g0-yemek': { n: 300, z: 2 }, 'g0-prim': { n: 1000, z: 3 }, 'g1-yemek': { n: 300, z: 4 } }), [300, 1000, 300]); assert.deepEqual(l({ 'g0-stat': { n: 2000, z: 2 }, 'g1-stat': { n: 5000, z: 3 }, 'g2-stat': { n: 3000, z: 4 } }), [2000, 3000]); assert.deepEqual(l({ 'g0-yemek': { n: 5, z: 2 }, 'g0-hile': { n: 300, z: 2 }, bozuk: { n: 300, z: 2 } }), []);
  assert.equal(defter({ lig: { katilim: kat, harca: { 1: { b: { 'g0-prim': { n: 500, z: 2 } } } } } }).uye('b').bakiye, 500);
});
const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' }; const T0 = Date.now(); const BAS = aksam(T0, 2); const bekle = () => new Promise((r) => { setTimeout(r, 5); });
const sezonlu = () => { const d = new Benzetim(K, { uyeler: { a: { ad: 'A', yonetici: true }, b: { ad: 'B' } }, uidler: { ua: 'a', ub: 'b', uc: 'c' } }); assert.ok(d.yaz('ua', 'lig/sezon/1', sezonKaydi({ bas: BAS, sira: ['a', 'b'], puan: [4, 1], tohum: 't1', v: 'a' }), T0)); assert.ok(d.yaz('ub', 'lig/katilim/1/b', TS, T0)); return d; };
test('kural: üye yalnız kendi adına, o günün saatinde, listedeki fiyattan, türünden bir kez yazar', () => {
  const d = sezonlu(); const z = BAS - 9; const y = (yol, v, u = 'ub', t = z) => d.yaz(u, `lig/harca/1/${yol}`, v, t); const v = (n) => ({ n, z: TS });
  for (const t of SATILAN) assert.ok(y(`b/g0-${t}`, v((HARCA[t].fiyat ?? HARCA[t].taban)[0])), t); assert.equal(y('b/g0-yemek', v(300)), false, 'ikinci kez'); assert.equal(y('b/g0-yemek', null), false, 'silinmez');
  const e = sezonlu(); const o = (yol, x, u = 'ub', t = z) => e.yaz(u, `lig/harca/1/${yol}`, x, t); for (const [yol, x, u, t] of [['b/g0-yemek', v(1)], ['b/g0-yemek', v(600)], ['b/g0-prim', v(300)], ['b/g0-hile', v(300)], ['b/g1-yemek', v(300)], ['b/g0-yemek', v(300), 'ub', BAS + 1], ['b/g0-yemek', v(300), 'uc'], ['a/g0-yemek', v(300)], ['a/g0-yemek', v(300), 'ua'], ['b/g0-yemek', { n: 300, z: 5 }], ['b/g0-yemek', { n: 300, z: TS, x: 1 }], ['b/x', v(300)]]) assert.equal(o(yol, x, u, t), false, JSON.stringify([yol, x, u]));
});
test('canlı bağlantı: harcama kaydı yazılır, sezona işlenir; bakiye yetmezse yazılmaz', async () => {
  const yazilan = []; const dinle = {}; const S = { 1: sezonKaydi({ bas: T0 + 3600e3, sira: ['a', 'b'], puan: [4, 1], tohum: 't1', v: 'a' }) }; S[1].gun.g0.a = T0 - 5; let para = 1000; const V = { 'lig/sezon': S, 'lig/katilim/1': { a: 1, b: 1 }, 'lig/islem/1': {}, 'lig/coin/1': {} };
  const G = { ben: 'a', simdi: () => Date.now(), geri() {}, veri: () => ({ uyeler: { a: { ad: 'A' } } }), kullanilabilir: () => para, oku: async (y) => (y === 'lig/tercih/1' ? { a: 'gs', b: 'fb' } : null), guncelle: async (v) => { yazilan.push(v); }, dinle: async (yol, f, hata) => { dinle[yol] = f; if (yol.startsWith('lig/harca')) hata?.(new Error('izin yok')); else f(V[yol] ?? null); return () => {}; } };
  const O = canliKur(G); await bekle(); await bekle(); assert.equal(O.ekran(), null, 'kural yüklenmemişse lig yine açılır'); O.islemYaz({ tur: 'harca', t: 'prim', n: 500 }); await bekle(); assert.deepEqual(yazilan[0], { 'lig/harca/1/a/g0-prim': { n: 500, z: TS } }); assert.equal(sezonuKur(O.L(), 0, 'a').destek[0].prim, 10);
  dinle['lig/harca/1']({ a: { 'g0-prim': { n: 500, z: 9 } }, b: { 'g0-prim': { n: 1000, z: 9 } } }); const s = sezonuKur(O.L(), 0, 'a'); assert.deepEqual([s.destek[0].prim, s.destek[1].prim], [10, 20], 'iki üyenin aynı günkü kaydı karışmaz'); para = 100; O.islemYaz({ tur: 'harca', t: 'ates', n: 600 }); await bekle(); assert.equal(yazilan.length, 1); assert.match(O.hata(), /yetmiyor/); O.kapat();
});
test('ekran: her harcamanın fiyatı ve etkisi yazar, alınan ve parası yetmeyen kapalıdır', () => {
  const s = yeniSezon(0, 'trb', 1); const h = tribunEkrani(s, { coin: fiyatlari(s, 0, 'oates')[0], gercek: true, uc: true, soru: null, mesaj: '' }); for (const x of ['Taraftar yemeği', 'Bilet indirimi', 'Tribünü ateşle', 'Takıma prim', 'Stadyumu geliştir', 'Taraftar motivasyonu', 'Tribün baskısı', 'Sevap Coin']) assert.ok(h.includes(x), x); assert.match(h, new RegExp(`data-harca="oates\\|${fiyatlari(s, 0, 'oates')[0]}" id="[^"]*">`)); assert.match(h, new RegExp(`data-harca="oprim\\|${fiyatlari(s, 0, 'oprim')[0]}"[^>]* disabled`)); assert.doesNotMatch(h, /undefined|NaN|null/);
  harcaUygula(s, 0, { t: 'yemek', n: 300 }); assert.match(tribunEkrani(s, { coin: 9e4, gercek: true, uc: false, soru: null, mesaj: '' }), /data-harca="yemek\|300"[^>]* disabled/);
});
