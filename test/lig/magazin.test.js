// Garaj Haber: magazin, transfer ve Avrupa bölümleri.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { magazinHaberleri } from '../../src/oyunlar/lig/magazin.js';
import { haberler, BOLUM } from '../../src/oyunlar/lig/haber.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi } from '../../src/oyunlar/lig/sezon.js';
import { KULUPLER, LIG_N } from '../../src/oyunlar/lig/kadro.js';
import { pazar, tasi } from '../../src/oyunlar/lig/transfer.js';
import { sezonuKur, macOdulleri } from '../../src/oyunlar/lig/grup.js';
import { bultenEkrani, yayinKur, sayfalar } from '../../src/oyunlar/lig/ui-bulten.js';
const rize = KULUPLER.findIndex((k) => k.ad.includes('Rize')); const kisi = { ad: (u) => ({ a: 'Ali', b: 'Banu' })[u], kulup: (u) => (u === 'a' ? rize : undefined) }; const s = { kulup: 2, tohum: 'mg' };
const M = (l, ek = {}) => ({ gece: true, once: false, gun: 20454, l, ...ek }); const yazi = (h) => [h.baslik, h.ozet, ...h.govde].join(' ');

test('kulübü olan “Rizespor menajeri” diye, olmayan adıyla anılır; sayı ve oyun doğru', () => {
  const [h] = magazinHaberleri(s, M([{ tur: 'kayip', u: 'a', oyun: 'Gece Postası', n: 4200, kac: 37 }]), kisi); assert.equal(h.etiket, 'Magazin'); assert.ok(h.baslik.includes(`${KULUPLER[rize].ad} menajeri`)); assert.match(yazi(h), /4\.200 coin/); assert.match(yazi(h), /Gece Postası/); assert.match(yazi(h), /37 tur/); assert.match(yazi(h), /Ali/); assert.match(yazi(h), /dün gece/); assert.equal(h.k, rize);
  const [g] = magazinHaberleri(s, M([{ tur: 'kazanc', u: 'b', oyun: 'Gece Postası', n: 900, kac: 1 }], { gece: false, once: true }), kisi); assert.match(g.baslik, /Banu/); assert.doesNotMatch(yazi(g), /menajeri|gece(?! post)/i); assert.match(yazi(g), /önceki gün/); assert.equal(g.k, 2);
});
test('her olay türü eksiksiz yazılır, başlık kısa kalır, aynı gece hep aynı haberi verir', () => {
  for (let gun = 20450; gun < 20480; gun++) for (const gece of [true, false]) for (const tur of ['kayip', 'kazanc', 'masa', 'yatan', 'tutan']) for (const u of ['a', 'b']) { const m = M([{ tur, u, r: u === 'a' ? 'b' : 'a', oyun: 'Tavla', n: 12500, kac: 4 }], { gun, gece }); const [h] = magazinHaberleri(s, m, kisi); assert.ok(h.baslik.length < 80, h.baslik); assert.doesNotMatch(yazi(h), /undefined|null|NaN|[{}]/); assert.deepEqual(magazinHaberleri(s, m, kisi)[0], h); if (tur === 'masa') { assert.match(yazi(h), /Ali/); assert.match(yazi(h), /Banu/); } }
});
test('hareketsiz gece tek kısa haberdir; veri yoksa magazin hiç çıkmaz', () => { const l = magazinHaberleri(s, M([]), kisi); assert.equal(l.length, 1); assert.deepEqual(magazinHaberleri(s, null, kisi), []); });
test('haberler bölümlüdür: kendi maçından hemen sonra magazin, sonra transfer ve Avrupa', () => {
  const S = yeniSezon(0, 'bl', 1); for (let i = 0; i < 6; i++) (kupaSirasi(S) ? kupaOyna : haftaOyna)(S); const x = pazar(S)[0]; S.kasa[0] = 900; tasi(S, x.k, x.i, 0, 5); const l = haberler(S, { magazin: magazinHaberleri(S, M([{ tur: 'kayip', u: 'a', oyun: 'Gece Postası', n: 4200, kac: 37 }]), kisi) }); for (const h of l) assert.ok(BOLUM[h.bolum], h.etiket); const b = l.map((h) => h.bolum); assert.equal(b.indexOf('magazin'), b.lastIndexOf('mac') + 1); for (const y of ['magazin', 'transfer', 'avrupa', 'lig']) assert.ok(b.includes(y), y); assert.match(yazi(l.find((h) => h.bolum === 'transfer')), /5 milyon €/, 'bugünkü transfer hemen haber olur');
});
test('sezon boyunca Avrupa haberi: kupadaki Türk takımları, sıradaki rakip ve gecenin farkı', () => {
  const S = yeniSezon(0, 'av', 1); let n = 0; let gece = 0; while (S.hafta < 20) { const kg = kupaSirasi(S); (kg ? kupaOyna : haftaOyna)(S); const l = haberler(S).filter((h) => h.bolum === 'avrupa'); if (l.length) n++; if (kg && l.length > 1) gece++; for (const h of l) { assert.doesNotMatch(yazi(h), /undefined|null|NaN/); assert.ok(h.baslik.length < 80, h.baslik); } } assert.ok(n > 15, `${n}`); assert.ok(gece >= 3, `${gece}`);
});
test('bültende bölüm düğmeleri vardır, magazine dokununca yayın oraya atlar ve ekran magazin rengine döner', () => {
  const S = yeniSezon(0, 'bd', 1); for (let i = 0; i < 3; i++) haftaOyna(S); const l = haberler(S, { magazin: magazinHaberleri(S, M([{ tur: 'kayip', u: 'a', oyun: 'Gece Postası', n: 4200, kac: 37 }]), kisi) }); const y = yayinKur({ motor: null, Soz: null }); y.kur(l); y.bolum('magazin'); const p = y.durum().sayfa; assert.equal(l[sayfalar(l)[p].i].bolum, 'magazin');
  const h = bultenEkrani(S, l, { arma: () => '', esc: String, uc: false, sayfa: p }); assert.match(h, /data-bolum="magazin" aria-pressed="true"/); assert.match(h, /class="b-ekran magazin"/); assert.match(bultenEkrani(S, l, { arma: () => '', esc: String, uc: false, sayfa: 0 }), /data-bolum="magazin" aria-pressed="false"/);
});
test('menajerlerin son maç gününde ligden aldığı coinler magazindedir; özel günün katı ve sezon toplamı sayılır', () => {
  const L = { no: 1, tohum: 'lc', onceki: null, sira: ['a', 'b', 'c'], tercih: { a: 'gs', b: 'fb', c: 'rize' }, karar: {}, islem: {} }; const S = sezonuKur(L, 3, 'a'); const adlar = { a: 'Ali', b: 'Banu', c: 'Cem' }; const y = { ad: (u) => adlar[u], kulup: (u) => S.sahip[u], kat: (g) => (g === 2 ? 3 : 1) };
  const l = magazinHaberleri(S, M([{ tur: 'kayip', u: 'a', oyun: 'Gece Postası', n: 4200, kac: 37 }]), y); assert.equal(l.length, 2); const h = l[1]; assert.equal(h.bolum, 'magazin'); assert.ok(h.baslik.length < 80, h.baslik); const t = yazi(h); assert.doesNotMatch(t, /undefined|null|NaN/);
  const son = {}; const top = {}; for (const x of macOdulleri(S)) { const n = x.n * y.kat(x.gun); top[x.u] = (top[x.u] ?? 0) + n; if (x.gun === 2) son[x.u] = (son[x.u] ?? 0) + n; } assert.ok(Object.keys(son).length); for (const u of Object.keys(son)) { assert.ok(t.includes(son[u].toLocaleString('tr-TR')), `${u} ${son[u]}: ${t}`); assert.ok(t.includes(adlar[u])); } const en = Math.max(...Object.values(top)); assert.ok(t.includes(en.toLocaleString('tr-TR'))); assert.match(t, /üç kat/);
  assert.equal(magazinHaberleri(S, M([]), y).length, 1, 'sakin gecede yalnız lig coinleri'); assert.match(yazi(magazinHaberleri(S, null, { ...y, kat: undefined })[0]), /coin/); assert.deepEqual(magazinHaberleri(sezonuKur(L, 0, 'a'), null, y), []);
});
test('lig coinleri haberinde gizli üye anılmaz, başkası için “en çok kazanan” denmez', () => {
  const L = { no: 1, tohum: 'lc', onceki: null, sira: ['a', 'b', 'c'], tercih: { a: 'gs', b: 'fb', c: 'rize' }, karar: {}, islem: {} }; const S = sezonuKur(L, 3, 'a'); const adlar = { a: 'Ali', b: 'Banu', c: 'Cem' }; const y = { ad: (u) => adlar[u], kulup: (u) => S.sahip[u] };
  for (const g of ['a', 'b', 'c']) { const l = magazinHaberleri(S, null, { ...y, gizli: (u) => u === g }); for (const h of l) { const t = yazi(h); assert.doesNotMatch(t, new RegExp(adlar[g])); assert.notEqual(h.u, g); assert.doesNotMatch(t, /en çok kazanan|ile önde/); } }
});
