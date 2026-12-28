import test from 'node:test';
import assert from 'node:assert/strict';
import { duyma, SES_MENZIL } from '../../src/oyunlar/hain/duyma.js';
import { ayarDuzelt } from '../../src/oyunlar/hain/hain.js';
import { hainAyarHtml } from '../../src/oyunlar/hain/ayar.js';
import { zeminTuru } from '../../src/oyunlar/hain/ses.js';

const yerler = { a: { x: 0, z: 0 }, b: { x: 2, z: 0 }, c: { x: SES_MENZIL + 1, z: 0 }, h: { x: 1, z: 0 }, g: { x: 1, z: 1, g: 1 } }; const yer = (id) => yerler[id]; const acik = () => true; const kapali = () => false;
const A = (faz, ses = 'yakin') => ({ faz, ayar: { ses }, kisi: { a: { c: 1 }, b: { c: 1 }, c: { c: 1 }, g: { c: 1 }, h: { c: 0 } } });

test('oyunda yalnız yakındaki duyulur, uzaklaştıkça ve duvar arkasında kısılır', () => {
  assert.equal(duyma(A('oyun'), 'a', 'b', yer, acik), 1); assert.equal(duyma(A('oyun'), 'a', 'c', yer, acik), 0); assert.ok(duyma(A('oyun'), 'a', 'b', yer, kapali) < 0.5); assert.equal(duyma(A('oyun'), 'a', 'g', yer, acik), 0); assert.equal(duyma(A('oyun'), 'a', 'yok', yer, acik), 0);
});
test('bayılan yaşayana hiçbir evrede konuşamaz ama onu duyar', () => {
  for (const f of ['oyun', 'toplanti', 'sonuc']) assert.equal(duyma(A(f), 'h', 'a', yer, acik), 0, f); assert.equal(duyma(A('toplanti'), 'a', 'h', yer, acik), 1); assert.equal(duyma(A('bitti'), 'h', 'a', yer, acik), 1);
});
test('toplantıda herkes duyulur; ses ayarı uygulanır', () => {
  assert.equal(duyma(A('toplanti'), 'a', 'c', yer, acik), 1); assert.equal(duyma(A('oyun', 'toplanti'), 'a', 'b', yer, acik), 0); assert.equal(duyma(A('toplanti', 'toplanti'), 'a', 'c', yer, acik), 1); assert.equal(duyma(A('toplanti', 'yok'), 'a', 'b', yer, acik), 0);
});
test('ses ayarı yalnız online lobide görünür ve bozuk değer düzelir', () => {
  const a = ayarDuzelt({ ses: 'x' }); assert.equal(a.ses, 'yakin'); assert.ok(!hainAyarHtml(a, 5, { ad: 'Bot', l: [4] }).includes('Sesli')); assert.ok(hainAyarHtml(a, 5, { ad: 'Bot', l: [4], ses: true }).includes('Sesli sohbet'));
});
test('ayak sesi zemine göre seçilir', () => { assert.equal(zeminTuru(7, 2.6), 'ic'); assert.equal(zeminTuru(7, 12), 'tas'); assert.equal(zeminTuru(-40, -20), 'cim'); assert.equal(zeminTuru(20, -38.7), 'asfalt'); });
