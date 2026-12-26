import test from 'node:test';
import assert from 'node:assert/strict';
import { ODA, odaKadraj, AD_EN } from '../../src/platform/oda-uc.js';

const kur = (oran = 0.85) => { const a = new Map(); return { t: 3, dt: 0.016, oran, az: false, ag(ad, f) { if (!a.has(ad)) a.set(ad, f()); return a.get(ad); }, y: (ad, h) => h, gecen: () => 9, onceki: () => null, yazi: () => ({}), foto: () => null }; };
const kisi = (n) => Array.from({ length: n }, (_, i) => ({ id: `u${i}`, i, ad: `Ad${i}`, kisa: 'Garajda' }));
const tv = { no: 'x', sira: 0, adet: 2, yeni: 1, serit: ['Tavla: Ada kazandı'], kart: { tur: 'mac', oyun: 'tavla', esit: false, levha: { ust: 'Tavla', buyuk: '5 – 2' }, kisi: [{ id: 'u1', i: 1, ad: 'Ad1', galip: true }, { id: 'u2', i: 2, ad: 'Ad2', galip: false }], baslik: 'Ad1 kazandı', rozet: 'YENİ' } };
const hedef = (q, id) => q.dokun.find((x) => x.id === id);

test('koltuk ve televizyon aynı odada, 1–17 kişiyle sahne geçerli çizilir', () => {
  for (const n of [1, 2, 4, 6, 12, 17]) for (const oran of [0.85, 1.9]) { const q = ODA.kare(kur(oran), { ben: 'u0', kisi: kisi(n), tv }); for (const x of q.l) assert.ok(x.a && [...x.m].every(Number.isFinite)); assert.equal(q.dokun.length, n + 1); assert.ok(hedef(q, 'tv')); }
});
test('koltuk solda, televizyon sağdadır; ikisi birbirine döner', () => {
  const q = ODA.kare(kur(), { ben: 'u0', kisi: kisi(3), tv }); const t = hedef(q, 'tv').p; for (const k of kisi(3)) assert.ok(hedef(q, k.id).p[0] < t[0] - 0.8, k.id);
  const g = ODA.kare(kur(), { ben: 'u0', kisi: kisi(3), tv, gir: true }); assert.ok(g.goz[0] < g.hedef[0] - 0.5, 'ekranın karşısı koltuk tarafıdır');
});
test('televizyona girince kamera ekranın önüne yaklaşır', () => {
  const d = { ben: 'u0', kisi: kisi(2), tv }; const uz = (q) => Math.hypot(...q.goz.map((v, i) => v - hedef(q, 'tv').p[i])); assert.ok(uz(ODA.kare(kur(), { ...d, gir: true })) < uz(ODA.kare(kur(), d)) * 0.45);
});
test('telefonda adlar en az 11 piksel yazılır; 12 kişiden sonra yalnız ön sıranın ve kendi adın', () => {
  for (const [n, boy] of [[1, 320], [3, 320], [6, 350], [9, 380], [12, 412]]) { const k = odaKadraj(n, 367 / boy); const piksel = 367 / (2 * Math.tan(0.25) * k.uz * (367 / boy)); assert.ok((piksel * AD_EN * 54) / 288 >= 10.95, `${n} kişi: ${((piksel * AD_EN * 54) / 288).toFixed(1)}`); }
  const adli = []; const K = kur(367 / 412); K.yazi = (slot) => { if (slot.startsWith('adg:')) adli.push(slot.slice(4)); return {}; }; ODA.kare(K, { ben: 'u12', kisi: kisi(13), tv }); assert.deepEqual(adli.sort(), ['u0', 'u1', 'u12', 'u2', 'u3']);
});
