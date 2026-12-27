import test from 'node:test';
import assert from 'node:assert/strict';
import { ortme } from './oda-ortme.js';
import { ODA, kisMi, odaKadraj, AD_EN, oturma, TV_EN, KANEPE_EN } from '../../src/platform/oda-uc.js';

const kur = (oran = 0.85) => { const a = new Map(); return { t: 3, dt: 0.016, oran, az: false, ag(ad, f) { if (!a.has(ad)) a.set(ad, f()); return a.get(ad); }, y: (ad, h) => h, gecen: () => 9, onceki: () => null, yazi: () => ({}), foto: () => null }; };
const kisi = (n) => Array.from({ length: n }, (_, i) => ({ id: `u${i}`, i, ad: `Ad${i}`, kisa: 'Garajda' }));
const tv = { no: 'x', sira: 0, adet: 2, yeni: 1, serit: ['Tavla: Ada kazandı'], kart: { tur: 'mac', oyun: 'tavla', esit: false, levha: { ust: 'Tavla', buyuk: '5 – 2' }, kisi: [{ id: 'u1', i: 1, ad: 'Ad1', galip: true }, { id: 'u2', i: 2, ad: 'Ad2', galip: false }], baslik: 'Ad1 kazandı', rozet: 'YENİ' } };
const hedef = (q, id) => q.dokun.find((x) => x.id === id);

test('koltuk ve televizyon aynı odada, 1–17 kişiyle sahne geçerli çizilir', () => {
  for (const n of [1, 2, 4, 6, 12, 17]) for (const oran of [0.85, 1.9]) { const q = ODA.kare(kur(oran), { ben: 'u0', kisi: kisi(n), tv }); for (const x of q.l) assert.ok(x.a && [...x.m].every(Number.isFinite)); assert.equal(q.dokun.length, n + 1); assert.ok(hedef(q, 'tv')); }
});
test('televizyon koltuktan dar ama küçük değildir', () => { assert.ok(TV_EN < KANEPE_EN && TV_EN > KANEPE_EN * 0.75, `${TV_EN} / ${KANEPE_EN}`); });
test('gelenler önce kanepeye, sonra sandalyelere oturur; kanepeye arka sıra ancak sandalyeler dolunca eklenir', () => {
  for (const genis of [false, true]) { const s = oturma(1, genis).sandalye.length; assert.ok(s >= 3, 'yeşil, yeşil ve beyaz sandalye'); for (let n = 1; n <= 17; n++) { const o = oturma(n, genis); assert.equal(o.kanepe + o.sandalyede, n); if (n <= 3) assert.equal(o.sandalyede, 0); if (n > 3 && n <= 3 + s) assert.equal(o.kanepe, 3); if (n >= 3 + s) assert.equal(o.sandalyede, s); } }
  const r = oturma(1, false).sandalye.map((x) => x.renk); assert.equal(r.filter((x) => x === 'yesil').length, 2); assert.equal(r.filter((x) => x === 'beyaz').length, 1);
});
test('sandalyede oturan da görünür ve dokunulur; kimse kimsenin üstünde durmaz', () => {
  for (const oran of [0.85, 1.9]) { const q = ODA.kare(kur(oran), { ben: 'u0', kisi: kisi(6), tv }); const l = kisi(6).map((k) => hedef(q, k.id).p); for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(l[i][0] - l[j][0], l[i][2] - l[j][2]) > 0.7, `${i}-${j}`); }
});
test('koltuk solda, televizyon sağdadır; ikisi birbirine döner', () => {
  const q = ODA.kare(kur(), { ben: 'u0', kisi: kisi(3), tv }); const t = hedef(q, 'tv').p; for (const k of kisi(3)) assert.ok(hedef(q, k.id).p[0] < t[0] - 0.8, k.id);
  const g = ODA.kare(kur(), { ben: 'u0', kisi: kisi(3), tv, gir: true }); assert.ok(g.goz[0] < g.hedef[0] - 0.5, 'ekranın karşısı koltuk tarafıdır');
});
test('televizyonun önü açıktır: kanepe kasaya, oturanlar ve sandalyeler ekrana değmez', () => {
  for (const [en, boy, alt] of [[375, 397, 76], [375, 600, 76], [880, 730, 76]]) for (const n of [3, 7, 12]) { const o = { n, en, boy, ust: 61, alt }; assert.equal(ortme(o).toplam, 0, `${en}x${boy}, ${n} kişi: ekran örtülüyor`); assert.deepEqual(Object.keys(ortme({ ...o, kasa: true })).filter((k) => /^(oknp|oset|oda0x|f:)/.test(k)), [], `${en}x${boy}, ${n} kişi: kasa örtülüyor`); }
});
test('garajda beyaz motor durur; ısıtıcı yalnız kışın yanar', () => {
  assert.ok(kisMi(Date.parse('2026-12-27T12:00:00+03:00'))); assert.ok(kisMi(Date.parse('2027-02-28T23:30:00+03:00'))); assert.ok(!kisMi(Date.parse('2027-03-01T00:30:00+03:00'))); assert.ok(!kisMi(Date.parse('2027-07-01T12:00:00+03:00')));
  for (const oran of [0.85, 1.9]) for (const kis of [true, false]) { const gor = new Set(); const K = kur(oran); const ag = K.ag; K.ag = (ad, f) => { gor.add(ad); return ag(ad, f); }; ODA.kare(K, { ben: 'u0', kisi: kisi(2), tv, kis }); assert.ok(gor.has('oda:motor')); assert.equal(gor.has('oda:isitici'), kis); }
});
test('televizyona girince kamera ekranın önüne yaklaşır', () => {
  const d = { ben: 'u0', kisi: kisi(2), tv }; const uz = (q) => Math.hypot(...q.goz.map((v, i) => v - hedef(q, 'tv').p[i])); assert.ok(uz(ODA.kare(kur(), { ...d, gir: true })) < uz(ODA.kare(kur(), d)) * 0.45);
});
test('telefonda adlar en az 11 piksel yazılır; 12 kişiden sonra yalnız ön sıranın ve kendi adın', () => {
  for (const [n, boy] of [[1, 363], [3, 417], [6, 417], [9, 465], [12, 513]]) { const k = odaKadraj(n, 367 / boy, false, 62 / boy, 76 / boy); const piksel = 367 / (2 * Math.tan(0.25) * k.uz * (367 / boy)); assert.ok((piksel * AD_EN * 54) / 288 >= 10.95, `${n} kişi: ${((piksel * AD_EN * 54) / 288).toFixed(1)}`); }
  const adli = []; const K = kur(367 / 412); K.yazi = (slot) => { if (slot.startsWith('adg:')) adli.push(slot.slice(4)); return {}; }; ODA.kare(K, { ben: 'u12', kisi: kisi(13), tv }); assert.deepEqual(adli.sort(), ['u0', 'u1', 'u10', 'u11', 'u12', 'u2', 'u3']);
});
