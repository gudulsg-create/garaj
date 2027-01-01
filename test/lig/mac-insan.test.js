import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { insanCoz3, yuru3, vurus3, durus3, kar3, kemik3, ekle3, UCUS, KAFA3, YERDE3, HAZIR3, yuzSec, yakinlik } from '../../src/oyunlar/lig/uc/insan3.js';
const b = readFileSync('mac/futbolcu.bin'); const V = insanCoz3(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
/** Eklem yeri: bağ duruşundaki eklem, kemiğinin matrisiyle taşınır. */
const yer = (T, ad) => { const i = V.kemik.indexOf(ad); const M = kemik3(V, T); const p = V.eklem[i]; return [0, 1, 2].map((e) => M[i * 12 + e * 4] * p[0] + M[i * 12 + e * 4 + 1] * p[1] + M[i * 12 + e * 4 + 2] * p[2] + M[i * 12 + e * 4 + 3]); };

test('model çözülür: gövde, dört baş ve saç telleri; her birinin üç ayrıntı düzeyi giderek sadeleşir', () => {
  assert.deepEqual(Object.keys(V.parca), ['govde', 'kisa', 'rasta', 'sakal', 'dalga', 'tel']); assert.equal(V.kemik.length, 20); assert.ok(V.sira.every((i) => i < V.kose));
  for (const [ad, d] of Object.entries(V.parca)) { assert.equal(d.length, 3); assert.ok(d[0][1] > d[1][1] * 1.5 && d[1][1] > d[2][1] * 1.5, ad); }
});
test('koşu hıza göre açılır, adımlar karışırken beden sağlam kalır ve ayaklar yere batmaz', () => {
  const acik = (v) => { let u = 0; for (let f = 0; f < 1; f += 0.05) { const T = yuru3(V, v, f, 0); u = Math.max(u, Math.abs(yer(T, 'L Foot')[2] - yer(T, 'R Foot')[2])); } return u; };
  assert.ok(acik(7) > acik(3) && acik(3) > acik(1) && acik(0) < 0.45);
  for (let v = 0; v < 9; v += 0.7) for (let f = 0; f < 1; f += 0.1) { const T = yuru3(V, v, f, f * 9); const bas = yer(T, 'Head'); const alt = Math.min(yer(T, 'L Foot')[1], yer(T, 'R Foot')[1]); assert.ok(bas[1] > 1.3 && bas[1] < 1.75, `baş ${v} ${f} ${bas}`); assert.ok(alt > 0.02 && alt < 0.35, `ayak ${v} ${f} ${alt}`); }
});
test('vuruşta sağ ayak topa önde değer: temas anında ayak bedenin önünde ve yere yakındır', () => {
  for (const ad of ['sut1', 'sut2', 'sut3', 'pas']) { const a = yer(vurus3(V, ad, 0), 'R Foot'); const g = yer(vurus3(V, ad, -0.16), 'R Foot'); assert.ok(a[2] > g[2] + 0.5, `${ad} savrulma ${g} ${a}`); assert.ok(a[1] < 0.35, `${ad} yükseklik ${a[1]}`); const h = yer(vurus3(V, ad, 0), 'Pelvis'); assert.ok(Math.hypot(h[0], h[2]) < 0.05, `${ad} kalça ${h}`); }
});
test('elle kurulan duruşlar: uçuşta kaleci yana uzanır, kafada yükselir, yerde yatar', () => {
  const u = UCUS(V, 1, 1.6, 1); const e = yer(u, 'L Hand'); const k = yer(u, 'Pelvis'); const a = yer(u, 'L Foot'); assert.ok(Math.abs(e[0] - k[0]) > 0.5, 'eller yanda'); assert.ok(Math.abs(a[0] - k[0]) > 0.4, 'bacaklar öbür yanda'); assert.ok(Math.sign(e[0] - k[0]) !== Math.sign(a[0] - k[0]));
  assert.ok(Math.sign(yer(UCUS(V, -1, 1.6, 1), 'L Hand')[0]) !== Math.sign(e[0])); assert.ok(yer(KAFA3(V, 0), 'Pelvis')[1] > 1.25); assert.ok(yer(YERDE3(V), 'Head')[1] < 0.5); assert.ok(yer(HAZIR3(V), 'Pelvis')[1] < 0.85);
});
test('duruş karışımı ve tek kemiğe ek dönüş', () => {
  const A = durus3(V, {}); const B = durus3(V, { 'R UpperArm': [0, 0, -2] }); const o = yer(kar3(A, B, 0.5), 'R Hand')[1]; assert.ok(o > yer(A, 'R Hand')[1] && o < yer(B, 'R Hand')[1]);
  const C = ekle3(V, durus3(V, {}), 'Spine1', [0.5, 0, 0]); assert.ok(yer(C, 'Head')[2] > yer(A, 'Head')[2] + 0.15);
});
test('her oyuncunun yüzü adından gelir ve hep aynıdır; takımda yüzler çeşitlidir', () => {
  const l = Array.from({ length: 24 }, (_, i) => yuzSec(`Oyuncu ${i * 7}`)); assert.deepEqual(yuzSec('Oyuncu 7'), yuzSec('Oyuncu 7')); assert.ok(new Set(l.map((x) => x.bas)).size === 4); assert.ok(new Set(l.map((x) => JSON.stringify([x.ten, x.sac]))).size > 8);
});
test('ayrıntı uzaklığa ve kameranın açısına göre seçilir', () => { assert.equal(yakinlik(6, 0.7), 0); assert.equal(yakinlik(28, 0.7), 1); assert.equal(yakinlik(70, 0.7), 2); assert.ok(yakinlik(26, 0.25) < yakinlik(26, 0.9) || yakinlik(26, 0.25) === 0); });
