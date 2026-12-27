import { test } from 'node:test'; import assert from 'node:assert/strict';
import { KULUPLER, LIG_N, SERBEST } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon } from '../../src/oyunlar/lig/sezon.js';
import { deger, istenen, engel, pazar } from '../../src/oyunlar/lig/transfer.js';
import { ARA_ILK, SAYFA, oyuncuAra, duz, suzgecVar } from '../../src/oyunlar/lig/ara.js';
import { araEkrani, araSonuc } from '../../src/oyunlar/lig/ui-ara.js';
const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const S = () => yeniSezon(0, 'ara', 1); const O = (x) => KULUPLER[x.k].oyuncular[x.i]; const ara = (s, f) => oyuncuAra(s, { ...ARA_ILK, ...f });

test('süzgeç yokken bütün kulüplerin oyuncuları gelir; kendi oyuncun, boştakiler ve gidenler gelmez', () => {
  const s = S(); KULUPLER[1].oyuncular[2].gitti = true; const { l } = ara(s, {}); KULUPLER[1].oyuncular[2].gitti = false;
  const hepsi = KULUPLER.slice(1, SERBEST).reduce((t, k) => t + k.oyuncular.length, 0); assert.equal(l.length, hepsi - 1); assert.ok(l.every((x) => x.k !== 0 && x.k !== SERBEST)); assert.ok(!l.some((x) => x.k === 1 && x.i === 2)); assert.equal(suzgecVar(ARA_ILK), false);
});
test('yaş aralığı iki ucu da kapsar; yaşı bilinmeyen oyuncu yaş süzgecinde görünmez', () => {
  const { l } = ara(S(), { yasA: 19, yasU: 21 }); assert.ok(l.length > 20); assert.ok(l.every((x) => O(x).yas >= 19 && O(x).yas <= 21)); assert.ok(l.some((x) => O(x).yas === 19) && l.some((x) => O(x).yas === 21));
});
test('piyasa değeri aralığı ve en az güç birlikte süzer', () => {
  const { l } = ara(S(), { degA: 2, degU: 5, guc: 75 }); assert.ok(l.length > 5); for (const x of l) { assert.ok(deger(O(x)) >= 2 && deger(O(x)) <= 5); assert.ok(O(x).guc >= 75); }
});
test('uçlar ters seçilirse yer değiştirir', () => { const s = S(); assert.deepEqual(ara(s, { yasA: 30, yasU: 22 }).l, ara(s, { yasA: 22, yasU: 30 }).l); assert.deepEqual(ara(s, { degA: 10, degU: 1 }).l, ara(s, { degA: 1, degU: 10 }).l); });
test('ayrıntılı mevki: o yerde oynayanlar önce, yalnız genel mevkisi bilinenler sonra gelir', () => {
  const { l } = ara(S(), { mevki: 'SLB' }); const kesin = l.map((x) => O(x).yer.split(' ').includes('SLB')); assert.ok(kesin[0]); const n = kesin.indexOf(false); assert.ok(n > 5); assert.ok(kesin.slice(n).every((x) => !x), 'kesin olanlar üstte');
  for (const x of l.slice(n)) { assert.equal(O(x).yer, ''); assert.ok(['D', 'DF'].includes(O(x).mv)); }
});
test('kaleci süzgecinde yalnız kaleci, hatta göre süzgeçte yalnız o hat gelir', () => {
  const s = S(); assert.ok(ara(s, { mevki: 'KL' }).l.every((x) => O(x).mv === 'K')); const d = ara(s, { mevki: 'savunma' }).l; assert.ok(d.length > 100); assert.ok(d.every((x) => O(x).mv.includes('D') || /SĞB|STP|SLB/.test(O(x).yer)));
});
test('ada göre arama harf büyüklüğüne ve Türkçe harfe takılmaz; ortadan da bulur', () => {
  assert.equal(duz('ÇAĞLAR Söyüncü'), 'caglar soyuncu'); assert.equal(duz('Leão'), 'leao'); const s = S(); const o = KULUPLER[3].oyuncular[5]; const { l } = ara(s, { ad: ` ${duz(o.ad).toUpperCase()} ` }); assert.ok(l.some((x) => x.k === 3 && x.i === 5)); assert.equal(ara(s, { ad: 'zzzqqq' }).l.length, 0);
});
test('kulüp ve lig süzgeci', () => { const s = S(); assert.ok(ara(s, { kulup: '4' }).l.every((x) => x.k === 4)); assert.ok(ara(s, { kulup: 'lig' }).l.every((x) => x.k < LIG_N)); assert.ok(ara(s, { kulup: 'avrupa' }).l.every((x) => x.k >= LIG_N)); });
test('yalnız alabileceklerim: fiyatı istenenle aynıdır ve hiçbirinde engel yoktur', () => {
  const s = S(); const { l } = ara(s, { alinir: true }); assert.ok(l.length > 0); for (const x of l.filter((_, n) => n % 9 === 0)) { assert.equal(x.ucret, istenen(s, x.k, x.i)); assert.equal(engel(s, 0, x.k, x.i), null); } const p = pazar(s)[0]; const t = ara(s, { kulup: String(p.k) }).l.find((x) => x.i === p.i); assert.equal(t.ucret, p.ucret);
});
test('sıralama: güç, fiyat, değer, yaş', () => {
  const s = S(); const sirali = (f, yon, g) => { const { l } = ara(s, f); for (let n = 1; n < l.length; n++) assert.ok(yon * (g(l[n]) - g(l[n - 1])) >= 0, JSON.stringify(f)); };
  sirali({ sira: 'guc' }, -1, (x) => O(x).guc); sirali({ sira: 'ucuz' }, 1, (x) => x.ucret); sirali({ sira: 'deger' }, -1, (x) => deger(O(x))); sirali({ sira: 'genc', yasA: 16 }, 1, (x) => O(x).yas);
});
test('arama sezonu değiştirmez ve hızlıdır', () => { const s = S(); const a = JSON.stringify(s); const t = performance.now(); for (let n = 0; n < 5; n++) ara(s, { alinir: true, mevki: 'STP' }); assert.ok((performance.now() - t) / 5 < 120, `${(performance.now() - t) / 5} ms`); assert.equal(JSON.stringify(s), a); });
test('ekran: süzgeçler seçili kalır, sonuçlar sayfa sayfa açılır, bulunmayınca söylenir', () => {
  const s = S(); const Y = { esc, satir: (k, o) => `<i data-k="${k}|${o.i}"></i>` }; const f = { ...ARA_ILK, mevki: 'SNT', yasU: 25, ad: '"<b>' }; const h = araEkrani(s, f, SAYFA, Y); assert.match(h, /value="SNT" selected/); assert.match(h, /value="25" selected/); assert.ok(!h.includes('<b>"') && !h.includes('""<b>')); assert.doesNotMatch(h, /undefined|NaN/);
  const say = (x) => (x.match(/data-k=/g) ?? []).length; assert.equal(say(araSonuc(s, ARA_ILK, SAYFA, Y)), SAYFA); assert.equal(say(araSonuc(s, ARA_ILK, SAYFA * 2, Y)), SAYFA * 2); assert.match(araSonuc(s, ARA_ILK, SAYFA, Y), /data-is="aradaha"/); assert.match(araSonuc(s, { ...ARA_ILK, ad: 'zzzqqq' }, SAYFA, Y), /bulunamadı/);
});
