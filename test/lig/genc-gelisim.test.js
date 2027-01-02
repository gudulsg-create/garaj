// 20 yaş altı oyuncular 4 Ocak'tan sonra her 10 maç gününde +1 güç kazanır, sezonda en çok +3.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { GENC_GUN, GENC_ARA, GENC_EN, gencBasamagi, gencArtisi } from '../../src/oyunlar/lig/genc-gelisim.js';
import { KULUPLER, LIG_N, kadroKur } from '../../src/oyunlar/lig/kadro.js'; import { sezonuKur, islemUygula } from '../../src/oyunlar/lig/grup.js';
import { takimEkrani } from '../../src/oyunlar/lig/ui-takim.js'; import { altyapiKarti } from '../../src/oyunlar/lig/ui-altyapi.js';
const A0 = Date.parse('2026-12-26T20:30:00+03:00'); const ac = (g) => A0 + g * 864e5;
const L = (ek = {}) => ({ no: 1, tohum: 'genc', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem: {}, ac, simdi: ac(60), ad: (u) => u, ...ek });
const resim = () => new Map(KULUPLER.flatMap((k) => k.oyuncular.map((o) => [`${k.id}|${o.i}`, { yas: o.yas, guc: o.guc, alt: o.alt, bot: o.bot, form: o.form, gitti: o.gitti, art: o.art }])));

test('basamak: ilk sezonda 8. günden sayılır, 10 maç gününde bir artar, üçte durur', () => {
  assert.deepEqual([GENC_GUN, GENC_ARA, GENC_EN], [8, 10, 3]); const b = (gun, no = 1, grup = 1) => gencBasamagi({ gun, no, grup });
  assert.deepEqual([0, 8, 17, 18, 27, 28, 38, 46, 47].map((g) => b(g)), [0, 0, 0, 1, 1, 2, 3, 3, 3]); assert.deepEqual([0, 9, 10, 20, 30, 46].map((g) => b(g, 2)), [0, 0, 1, 2, 3, 3]); assert.equal(b(40, 1, 0), 0, 'tek kişilik lig değişmez');
});
test('artış yalnız 20 yaşından küçüğe ve 90 güce kadar', () => {
  assert.deepEqual([[16, 70, 2], [19, 70, 3], [20, 70, 3], [null, 70, 3], [18, 89, 3], [18, 92, 3], [18, 70, 0]].map((x) => gencArtisi(...x)), [2, 3, 0, 0, 1, 0, 0]);
});
test('motor: 17. güne kadar aynı, 18. günde gençler +1, sezon sonunda +3, yaşlılar aynı', () => {
  sezonuKur(L(), 17, 'a'); const a = resim(); const s = sezonuKur(L(), 18, 'a'); const b = resim(); assert.equal(s.kur.yas, 1); let n = 0;
  for (const [k, x] of a) { const y = b.get(k); if (!y || y.bot || x.form !== y.form) continue; if (x.yas && x.yas < 20 && !x.gitti) { n++; assert.ok(y.guc - x.guc >= 1 || y.guc === 90, k); } else if (!x.gitti) assert.equal(y.guc, x.guc, k); }
  assert.ok(n >= 70, String(n)); const t = sezonuKur(L(), 17, 'a'); assert.equal(t.kur.yas, undefined, 'başlamadan iz bırakmaz');
});
test('üye olmayan altyapı genci de gelişir; üye genç kendi gelişiminin üstüne alır; 90 aşılmaz; transferde korunur', () => {
  const s = sezonuKur(L(), 46, 'a'); const l = KULUPLER.slice(0, LIG_N).flatMap((k) => k.oyuncular.filter((o) => o.alt && !o.gitti)); assert.ok(l.length); for (const o of l) { assert.ok(o.guc <= 90); if (!o.uye) assert.equal(o.art, 3, o.ad); else assert.ok(o.guc === 90 || o.art >= 6, `${o.ad} ${o.art}`); }
  const k = s.sahip.a; const o = l.find((x) => !x.uye); const nerede = KULUPLER.findIndex((x) => x.oyuncular.includes(o)); s.tr = [...s.tr, [nerede, o.i, k === nerede ? k + 1 : k, 98, s.hafta, 1]]; kadroKur(s.tr, s.alt, s.kur); const y = KULUPLER[k === nerede ? k + 1 : k].oyuncular.at(-1); assert.deepEqual([y.ad, y.guc, y.art], [o.ad, o.guc, 3]); void islemUygula;
});
test('ekran: gelişen genç takım sayfasında görünür, kural Altyapı kartında yazar', () => {
  const s = sezonuKur(L(), 29, 'a'); const k = KULUPLER.findIndex((x, n) => n < LIG_N && x.oyuncular.some((o) => !o.gitti && !o.alt && o.art)); const h = takimEkrani(s, k, { arma: () => '', esc: String, menAd: () => '', tarih: () => '', uc: false }); assert.match(h, /yaş, ▲ 2 gelişti/);
  assert.match(altyapiKarti(s, { esc: String }), /20 yaşından küçük/); assert.match(altyapiKarti(s, { esc: String }), /en çok 3/); kadroKur([]); assert.ok(KULUPLER.every((x) => x.oyuncular.every((o) => !o.art)), 'eski sezona dönünce iz kalmaz');
});
