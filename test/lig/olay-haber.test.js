import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { KULUPLER, LIG_N } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, ozetAdi } from '../../src/oyunlar/lig/sezon.js';
import { KUPA, kupasi, kazanan, LIG_GECE, GECE_SAYISI } from '../../src/oyunlar/lig/kupa.js';
import { haberler, BOLUM } from '../../src/oyunlar/lig/haber.js';
import { macAkisi } from '../../src/oyunlar/lig/olay-haber.js';
import { kisaAd } from '../../src/oyunlar/lig/anlatim.js';
import { altYazi, bultenEkrani } from '../../src/oyunlar/lig/ui-bulten.js';
import { avrupaMaclari } from '../../src/oyunlar/lig/takvim.js';
import { avrupaEkrani } from '../../src/oyunlar/lig/ui-fikstur.js';
import { haberTonu, okunur } from '../../src/oyunlar/lig/haber-ses.js';
import { bayrakSvg, BAYRAK } from '../../src/oyunlar/lig/bayrak.js';
import { spikerCoz, spikerKur3 } from '../../src/oyunlar/lig/uc/spiker3.js';

const y = { arma: (k) => `<i data-a="${k}"></i>`, esc: (x) => String(x), tarih: () => '', menAd: () => '', oranli: () => '', acik: null };
/** Kulübün bir Avrupa maçı oynadığı ilk geceye kadar ilerletir. */
const geceye = (s, n = 1) => { while (n) { if (kupaSirasi(s)) { kupaOyna(s); n--; } else haftaOyna(s); } return s; };
const turk = (s) => { const g = s.kg - 1; return Object.keys(KUPA).flatMap((c) => (s.kupa[c].m[g] ?? []).filter(([e, d]) => e < LIG_N || d < LIG_N).map((m) => ({ c, m, g }))); };

test('maç akışı: goller skoru ve anlamıyla, kırmızı kart ve sakatlık dakikasıyla sırayla yazılır', () => {
  const ad = (t, i) => kisaAd(KULUPLER[t].oyuncular[i].ad); const o = [[12, 0, 'gol', 9, 8], [30, 1, 'sari', 3, null], [44, 1, 'penalti', 9, null], [60, 1, 'gol', 10, null, 'korner'], [70, 1, 'ikinci', 3, null], [75, 0, 'sakat', 5, null], [80, 0, 'degis', 12, 5], [88, 0, 'gol', 9, null], [93, 0, 'gol', 9, null, 'frikik']];
  const z = macAkisi({ ozet: { 'h0-0': { o } } }, { e: 0, d: 1, hafta: 0 });
  assert.deepEqual(z.akis, [`12. dakikada ${ad(0, 9)} attı (asist: ${ad(0, 8)}), ${KULUPLER[0].ad} 1-0 öne geçti.`, `44. dakikada ${ad(1, 9)} penaltıdan attı, eşitliği sağladı: 1-1.`, `60. dakikada ${ad(1, 10)} kornerden attı, ${KULUPLER[1].ad} 1-2 öne geçti.`, `70. dakikada ${ad(1, 3)} (${KULUPLER[1].ad}) ikinci sarıdan atıldı.`, `75. dakikada ${ad(0, 5)} (${KULUPLER[0].ad}) sakatlandı.`, `88. dakikada ${ad(0, 9)} attı, eşitliği sağladı: 2-2.`, `90+3. dakikada ${ad(0, 9)} frikikten attı, ${KULUPLER[0].ad} 3-2 öne geçti.`]);
  assert.deepEqual(z.sari, [`${ad(1, 3)} (${KULUPLER[1].ad})`]); assert.equal(z.uc, ad(0, 9)); assert.equal(z.gec, '90+3'); assert.equal(z.geri, 0); assert.equal(z.kirmizi, 1);
  assert.equal(macAkisi({}, { e: 0, d: 1, hafta: 0 }), null); assert.match(okunur(z.akis.at(-1)), /^doksan artı üçüncü dakikada .* üç iki öne geçti\.$/);
});
test('lig haftasında "Maç olayları": kendi maçın ve en olaylı maçlar, yalnız o haftanın özetinden', () => {
  const s = yeniSezon(3, 'olay'); haftaOyna(s); const l = haberler(s).filter((x) => x.bolum === 'olay'); assert.ok(BOLUM.olay); assert.ok(l.length >= 3 && l.length <= 5, l.length); assert.ok([l[0].k, l[0].k2].includes(3));
  for (const x of l) { const t = [x.baslik, x.ozet, ...x.govde].join(' '); assert.ok(!/undefined|null|NaN/.test(t), t); assert.ok(x.baslik.length < 80); }
  const golSay = s.sonuc[0].find(([e, d]) => e === 3 || d === 3); assert.equal((l[0].govde.join(' ').match(/ attı/g) ?? []).length, golSay[2] + golSay[3]);
});
test('özeti olmayan eski kayıtta olay haberi çıkmaz, bülten bozulmaz', () => { const s = yeniSezon(3, 'eski'); haftaOyna(s); delete s.ozet; const l = haberler(s); assert.ok(l.length); assert.ok(!l.some((x) => x.bolum === 'olay')); });
test('Avrupa’daki Türk takımlarının haberi bayraklıdır; spiker galibiyete sevinir, yenilgiye üzülür', () => {
  const gor = new Set(); for (const t of ['a', 'b', 'c']) { const s = yeniSezon(7, t); for (let n = 0; n < GECE_SAYISI; n++) { geceye(s); const l = haberler(s); for (const { c, m, g } of turk(s)) {
    const biz = m.filter((k, i) => i < 2 && k < LIG_N); if (biz.length > 1) continue; const k = biz[0]; const h = l.find((x) => x.bayrak && x.duygu !== undefined && x.k === k); assert.ok(h, `${KULUPLER[k].ad} ${c} ${g}`);
    const w = g >= LIG_GECE ? (kazanan(m) === k ? 1 : -1) : Math.sign((m[2] - m[3]) * (m[0] === k ? 1 : -1)); assert.equal(h.duygu, w); gor.add(w); assert.match([h.ozet, ...h.govde].join(' '), new RegExp(`${m[2]}-${m[3]}`)); } assert.ok(l.every((x) => !x.bayrak || x.etiket !== 'Türkiye Kupası')); } }
  assert.deepEqual([...gor].sort(), [-1, 0, 1]);
});
test('kendi Avrupa maçının manşeti de bayraklı ve duygulu; lig maçının bayrağı yok', () => {
  const s = yeniSezon(0, 'mns'); const c = kupasi(s.kupa, 0); assert.ok(c); haftaOyna(s); assert.ok(!haberler(s)[0].bayrak); for (;;) { geceye(s); if (s.sonMac?.gece === s.kg - 1 && KUPA[s.sonMac.kupa]) break; } const h = haberler(s)[0]; const m = s.sonMac; assert.ok(h.mac && h.bayrak); assert.equal(h.duygu, Math.sign((m.skor[0] - m.skor[1]) * (m.e === 0 ? 1 : -1)) || 0);
});
test('spikerin sesi sevinçte hızlı ve tiz, üzüntüde ağır ve pestir', () => { const [n, p] = haberTonu(null, false, 'avrupa'); const [a, b] = haberTonu(null, false, 'avrupa', 1); const [c, d] = haberTonu(null, false, 'avrupa', -1); assert.ok(a > n && b > p && c < n && d < p); });
test('spikerin yüzü: sevinince dudak uçları kalkar, üzülünce iner', () => {
  const b = readFileSync('spiker/spiker.bin'); const V = spikerCoz(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); const g = V.mimik.gul; const u = [...g.i.keys()].sort((p, q) => g.d[q * 3 + 1] - g.d[p * 3 + 1]).slice(0, 12).map((i) => g.i[i]); const yuz = (duygu) => { const s = spikerKur3(V); let v; for (let n = 0; n < 60; n++) v = s.kare(1, n ? 0.05 : 0, { duygu }); const d = new DataView(v.buffer); const bas = V.mimik.kirp.i[0]; return u.reduce((t, i) => t + d.getInt16(i * 24 + 2, true), 0) / u.length - 0 * bas; };
  const [m, n, z] = [1, 0, -1].map(yuz); assert.ok(m > n && n > z, `${m} ${n} ${z}`);
});
test('Türk bayrağı ölçüleri kanundaki gibi: en boy 1,5; ay ve yıldız yerinde', () => { assert.deepEqual([BAYRAK.en, BAYRAK.dis, BAYRAK.ic, BAYRAK.yildiz].flat().map((x) => Math.round(x * 1e4) / 1e4), [1.5, 0.5, 0.25, 0.5625, 0.2, 0.8208, 0.125]); assert.match(bayrakSvg(), /^<svg class="bayrak" viewBox="0 0 150 100" role="img" aria-label="Türk bayrağı">/); });
test('Avrupa gecesi toplu sonuçlar: üç kupanın bütün maçları, Türk takımları üstte ve özeti açılır', () => {
  const s = geceye(yeniSezon(7, 'toplu'), 1); const A = avrupaMaclari(s, 0); const say = Object.keys(KUPA).reduce((t, c) => t + (s.kupa[c].m[0]?.length ?? 0), 0); assert.equal(A.l.reduce((t, x) => t + x.m.length, 0), say); assert.ok(A.l.every((x) => x.m.every((m) => m.skor)));
  const h = avrupaEkrani(s, null, y); assert.equal((h.match(/<li/g) ?? []).length, say); for (const { m, g } of turk(s)) assert.ok(h.includes(`data-fxm="${ozetAdi({ e: m[0], gece: g, kupa: 'sl' })}"`)); assert.ok(h.indexOf('Türk takımları') < h.indexOf(KUPA.sl.ad)); assert.match(h, /data-fxg="1"/);
  const b = avrupaEkrani(s, 1, y); assert.ok(!/undefined|null - null/.test(b)); const z = avrupaEkrani(s, GECE_SAYISI - 1, y); assert.match(z, /belli olunca/);
});
test('kupa gecesinden sonra alttaki akan yazı Avrupa sonuçlarını, lig haftasından sonra lig sonuçlarını verir', () => {
  const s = yeniSezon(7, 'bant'); haftaOyna(s); assert.equal(altYazi(s).length, 9); geceye(s); const a = altYazi(s); const say = Object.keys(KUPA).reduce((t, c) => t + (s.kupa[c].m[0]?.length ?? 0), 0); assert.equal(a.length, say); assert.ok(a[0].includes(KULUPLER[turk(s)[0].m.find((k) => k < LIG_N)].ad) || turk(s).some(({ m }) => a[0].includes(KULUPLER[m[0]].ad)));
  const l = haberler(s); const i = l.findIndex((x) => x.bayrak); let sayfa = 0; for (const x of l.slice(0, i)) sayfa += 1 * !!x; assert.match(bultenEkrani(s, l.slice(i), { arma: y.arma, esc: y.esc, uc: false }), /class="bayrak"/);
});
