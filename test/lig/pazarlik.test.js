import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sezonuKur, islemUygula } from '../../src/oyunlar/lig/grup.js';
import { KULUPLER, LIG_N, kadroKur } from '../../src/oyunlar/lig/kadro.js';
import { kadrosu, istenen, engel, enAzBedel, deger, pazarlik, pazarlikHak, PAZARLIK_HAK, verebilir } from '../../src/oyunlar/lig/transfer.js';
import { yeniSezon } from '../../src/oyunlar/lig/sezon.js';
import { transferEkrani } from '../../src/oyunlar/lig/ui-pazar.js';

const L = (islem = {}) => ({ no: 1, tohum: 'pz', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem });
/** Menajersiz kulüpten alınabilecek, fiyatı 2–10 milyon arası bir oyuncu. */
const hedef = (s) => { for (let k = 0; k < LIG_N; k++) if (!s.insan.includes(k)) for (const o of kadrosu(k)) if (verebilir(k, o) && !engel(s, s.kulup, k, o.i) && istenen(s, k, o.i) > 2 && istenen(s, k, o.i) < 10) return { k, i: o.i, u: istenen(s, k, o.i) }; };

test('menajersiz kulübe istenen tutar teklif edilir: yeterliyse o fiyata gelir, istenenden fazlası alınmaz', () => {
  let s = sezonuKur(L(), 2, 'a'); const x = hedef(s); const kasa = s.kasa[s.kulup]; let p = null; // kabul edilen en düşük tutar
  for (let q = Math.round(x.u * 10); q > 0; q--) { const y = sezonuKur(L(), 2, 'a'); if (pazarlik(y, y.kulup, x.k, x.i, q / 10)) break; p = q / 10; assert.equal(y.tr.at(-1)[5], p); assert.ok(Math.abs(y.kasa[y.kulup] - (kasa - p)) < 0.011); }
  assert.ok(p !== null && p <= x.u && p >= Math.round(x.u * 8.5) / 10 - 0.1, `${p} / ${x.u}`);
  s = sezonuKur(L(), 2, 'a'); assert.equal(pazarlik(s, s.kulup, x.k, x.i, x.u + 5), null); assert.equal(s.tr.at(-1)[5], x.u);
});
test('düşük teklif geri çevrilir, kasa ve kadro değişmez; günde en çok üç kez denenir, istenen fiyat hep geçer', () => {
  const s = sezonuKur(L(), 2, 'a'); const x = hedef(s); const kasa = s.kasa[s.kulup]; const n = kadrosu(s.kulup).length; assert.equal(pazarlikHak(s, s.kulup, x.k, x.i), PAZARLIK_HAK);
  for (let h = PAZARLIK_HAK - 1; h >= 0; h--) { assert.match(pazarlik(s, s.kulup, x.k, x.i, 0.1), /az buldu/); assert.equal(pazarlikHak(s, s.kulup, x.k, x.i), h); } assert.equal(s.kasa[s.kulup], kasa); assert.equal(kadrosu(s.kulup).length, n);
  assert.match(pazarlik(s, s.kulup, x.k, x.i, x.u - 0.1), /bugün/); assert.equal(engel(s, s.kulup, x.k, x.i), null); assert.equal(pazarlik(s, s.kulup, x.k, x.i, x.u), null);
  for (const p of [NaN, 0, -3, undefined]) assert.match(pazarlik(sezonuKur(L(), 2, 'a'), s.kulup, x.k, x.i, p), /geçersiz/i); assert.match(pazarlik(sezonuKur(L(), 2, 'a'), s.kulup, x.k, x.i, 0.1) ?? '', /2 teklif hakkın/);
});
test('grup kaydındaki teklif herkeste aynı işlenir; oynanmış ilk iki günde eski kural geçerlidir', () => {
  const s = sezonuKur(L(), 2, 'a'); const x = hedef(s); const t = { u: 'a', z: 5, tur: 'teklif', k: x.k, i: x.i, p: x.u }; const a = sezonuKur(L({ 2: { q: t } }), 2, 'a'); const b = sezonuKur(L({ 2: { q: t } }), 2, 'b'); assert.equal(a.tr.length, s.tr.length + 1); assert.deepEqual(a.tr, b.tr); assert.deepEqual(a.kasa, b.kasa);
  const e = sezonuKur(L(), 0, 'a'); const y = hedef(e); assert.match(islemUygula(e, { ...t, k: y.k, i: y.i, p: y.u }), /verilemez/);
});
test('arkadaşa teklifte alt sınır her gün geçerlidir, kabul yine sahibinde', () => {
  const s = sezonuKur(L(), 2, 'a'); const o = [...kadrosu(s.sahip.b)].sort((p, q) => q.guc - p.guc)[3]; const t = { id: 't', u: 'a', tur: 'teklif', k: s.sahip.b, i: o.i, p: 0.1 }; const u = enAzBedel(o); s.kasa[s.sahip.a] = 300; const n = s.tr.length;
  assert.match(islemUygula(s, t), /en az/); assert.equal(islemUygula(s, { ...t, p: u }), null); assert.equal(s.teklif.at(-1).p, u); assert.equal(s.tr.length, n); assert.match(islemUygula(sezonuKur(L(), 0, 'a'), t), /en az/); assert.match(islemUygula(s, { ...t, p: 0 }), /geçersiz/);
});
test('tek kişilik denemede de pazarlık yapılır; Al bölümünde iki düğme vardır', () => {
  kadroKur([]); const s = yeniSezon(0, 'tek', 1); s.oto = []; const h = transferEkrani(s, { esc: String, arma: () => '', coin: 0, tr1: 'al', ara: null, soru: null, mesaj: '' }); assert.ok((h.match(/data-al="/g) ?? []).length > 3); assert.equal((h.match(/data-al="/g) ?? []).length, (h.match(/data-teklif="/g) ?? []).length); assert.doesNotMatch(h, /undefined|NaN/); const g = sezonuKur(L(), 0, 'a'); assert.doesNotMatch(transferEkrani(g, { esc: String, arma: () => '', coin: 0, tr1: 'al', ara: null, soru: null, mesaj: '', grup: { ad: String, prova: true } }), /data-teklif/, 'eski günlerde düğme yok'); kadroKur(s.tr);
  const [k, i] = h.match(/data-teklif="(\d+)\|(\d+)"(?![^>]*disabled)/).slice(1).map(Number); assert.equal(pazarlik(s, 0, k, i, istenen(s, k, i)), null); assert.ok(kadrosu(0).some((o) => o.ad === KULUPLER[k].oyuncular[i].ad)); assert.ok(deger(KULUPLER[k].oyuncular[i]) > 0);
});
