import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  yeniMac, elBaslat, dogru, yasakDedi, pasGec, kalanSure, elSurdu, elBitir, serialize, deserialize,
} from '../../src/oyunlar/soyleme/oyun.js';

const deste = (n = 10) => Array.from({ length: n }, (_, i) => ({ kelime: `K${i}`, yasak: ['a', 'b', 'c', 'd', 'e'] }));
const mac = (ayar = {}) => yeniMac({ takimlar: ['Mavi', 'Kırmızı'], deste: deste(), ...ayar });

test('yeniMac geçersiz ayarları reddeder', () => {
  assert.throws(() => yeniMac({ takimlar: ['A'], deste: deste() }));
  assert.throws(() => yeniMac({ takimlar: ['A', ' a '], deste: deste() }));
  assert.throws(() => yeniMac({ takimlar: ['A', ''], deste: deste() }));
  assert.throws(() => mac({ sure: 30 }));
  assert.throws(() => mac({ pasHakki: 6 }));
  assert.throws(() => mac({ hedef: 25 }));
  assert.throws(() => yeniMac({ takimlar: ['A', 'B'], deste: deste(9) }));
});

test('varsayılanlar', () => {
  const m = mac();
  assert.equal(m.ayar.sure, 60);
  assert.equal(m.ayar.pasHakki, 3);
  assert.equal(m.ayar.hedef, 30);
  assert.deepEqual(m.takimlar.map((t) => t.puan), [0, 0]);
  assert.equal(m.sira, 0);
  assert.equal(m.el, null);
});

test('el: doğru +1, yasak -1, pas 0 ve hak düşer', () => {
  let m = elBaslat(mac(), 1000);
  assert.equal(m.el.bitis, 61000);
  const ilk = m.el.kart.kelime;
  m = dogru(m);
  assert.notEqual(m.el.kart.kelime, ilk);
  assert.equal(m.takimlar[0].puan, 1);
  m = yasakDedi(m);
  assert.equal(m.takimlar[0].puan, 0);
  m = pasGec(m);
  assert.equal(m.takimlar[0].puan, 0);
  assert.equal(m.el.pasKalan, 2);
  assert.deepEqual([m.el.dogru, m.el.yasak, m.el.pas], [1, 1, 1]);
  m = pasGec(pasGec(m));
  assert.throws(() => pasGec(m), /pas/i);
});

test('el yokken eylem hata verir', () => {
  assert.throws(() => dogru(mac()));
});

test('kalan süre ve sürenin dolması', () => {
  const m = elBaslat(mac({ sure: 45 }), 0);
  assert.equal(kalanSure(m, 30000), 15);
  assert.equal(kalanSure(m, 99000), 0);
  assert.equal(elSurdu(m, 44999), false);
  assert.equal(elSurdu(m, 45000), true);
});

test('kazanan ancak iki takım da oynadıktan sonra belirlenir', () => {
  let m = mac({ hedef: 20, deste: deste(40) });
  m = elBaslat(m, 0);
  for (let i = 0; i < 20; i++) m = dogru(m);
  m = elBitir(m);
  assert.equal(m.kazanan, null, 'ikinci takım henüz oynamadı');
  assert.equal(m.sira, 1);
  m = elBitir(elBaslat(m, 0));
  assert.equal(m.kazanan, 'Mavi');
});

test('iki takım da hedefi geçerse yüksek olan, eşitse oyun sürer', () => {
  let m = mac({ hedef: 20, deste: deste(80) });
  m = elBaslat(m, 0); for (let i = 0; i < 21; i++) m = dogru(m); m = elBitir(m);
  m = elBaslat(m, 0); for (let i = 0; i < 21; i++) m = dogru(m); m = elBitir(m);
  assert.equal(m.kazanan, null);
  m = elBaslat(m, 0); m = dogru(m); m = elBitir(m);
  m = elBaslat(m, 0); m = elBitir(m);
  assert.equal(m.kazanan, 'Mavi');
});

test('deste biterse yeniden karışır', () => {
  let m = elBaslat(mac(), 0);
  for (let i = 0; i < 12; i++) m = dogru(m);
  assert.equal(m.desteTur, 1);
  assert.ok(m.el.kart.kelime.startsWith('K'));
});

test('serialize / deserialize', () => {
  const m = dogru(elBaslat(mac(), 5));
  assert.deepEqual(deserialize(serialize(m)), m);
  assert.throws(() => deserialize('{"x":1}'));
});

test('kartEkle yeni kartları kalan desteye ekler, tekrarı atar', async () => {
  const { kartEkle } = await import('../../src/oyunlar/soyleme/oyun.js');
  const m = kartEkle(mac(), [{ kelime: 'Yeni', yasak: ['1', '2', '3', '4', '5'] }, { kelime: 'k0', yasak: ['1', '2', '3', '4', '5'] }]);
  assert.equal(m.kartlar.length, 11);
  assert.equal(m.deste.length, 11);
  assert.equal(new Set(m.deste).size, 11);
});
