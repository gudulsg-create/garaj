import test from 'node:test';
import assert from 'node:assert/strict';
import { yerKodu, yerYazi, onlineOlanlar, kisiDugmesi } from '../../src/platform/garajda-mantik.js';
import { koltukYerleri } from '../../src/platform/oda-uc.js';

const veri = { masalar: { m1: { oyun: 'tavla' } }, kmasalar: { k1: { oyun: 'yuzbir' } } };
const adlar = { tavla: 'Tavla', yuzbir: '101 Okey', kafatopu: 'Kafa Topu', kapis: 'Kapış!' };

test('adresten kimin nerede olduğu çıkar', () => {
  assert.equal(yerKodu('', veri, adlar), null);
  assert.equal(yerKodu('#masa/m1', veri, adlar), 'tavla'); assert.equal(yerKodu('#oyun/k1', veri, adlar), 'yuzbir');
  assert.equal(yerKodu('#masa/yok', veri, adlar), 'salon'); assert.equal(yerKodu('#kafatopu', veri, adlar), 'kafatopu');
  assert.equal(yerKodu('#bot/x', veri, adlar), 'bot'); assert.equal(yerKodu('#salon/tavla', veri, adlar), 'salon'); assert.equal(yerKodu('#profil', veri, adlar), null); assert.equal(yerKodu('#oyunlar', veri, adlar), 'salon'); assert.equal(yerKodu('#turnuvalar', veri, adlar), 'turnuva');
});
test('yer yazısı: oyun, bölüm ya da garaj; bilinmeyen kod bozmaz', () => {
  assert.deepEqual(yerYazi({ yer: 'tavla' }, adlar), { kisa: 'Tavla', uzun: 'Tavla oynuyor' });
  assert.deepEqual(yerYazi({ oyun: 'kapis', oda: 'ABCD' }, adlar), { kisa: 'Kapış!', uzun: 'Kapış! odasında' });
  assert.equal(yerYazi({ yer: 'bot' }, adlar).uzun, 'Botlarla oynuyor'); assert.equal(yerYazi({ yer: 'eski-kod' }, adlar).kisa, 'Garajda'); assert.equal(yerYazi({}, adlar).uzun, 'Garajda');
});
test('online olanlar: ben her zaman başta, adsız ve üye olmayan kayıt görünmez', () => {
  const r = onlineOlanlar({ u2: { ad: 'Zeki', yer: 'tavla' }, u3: { ad: '' }, x: { ad: 'Yabancı' }, u4: { ad: 'Ali' } }, { u1: 1, u2: 1, u3: 1, u4: 1 }, { id: 'u1', ad: 'Ben' }, adlar);
  assert.deepEqual(r.map((k) => k.id), ['u1', 'u4', 'u2']); assert.equal(r[2].kisa, 'Tavla'); assert.equal(r[0].kisa, 'Garajda');
  assert.equal(onlineOlanlar(null, null, { id: 'u1', ad: 'Ben' }, adlar).length, 1);
});
test('koltuklar 1–19 kişiyi üst üste bindirmeden oturtur', () => {
  for (let n = 1; n <= 19; n++) { const { kisi, sira } = koltukYerleri(n); assert.equal(kisi.length, n); assert.equal(sira.reduce((t, s) => t + s.n, 0), n);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) assert.ok(Math.hypot(kisi[i].x - kisi[j].x, kisi[i].z - kisi[j].z) >= 0.9, `${n}: ${i}-${j}`); }
});
test('kişi kartında tek düğme var: odadaysa yanına, değilse oyuna çağırma; kendi kartında yok', () => {
  assert.deepEqual(kisiDugmesi({ id: 'can', oda: 'ABCD' }, 'ali'), { yazi: 'Odasına katıl', href: '#oda/ABCD' });
  assert.deepEqual(kisiDugmesi({ id: 'can', oda: null }, 'ali'), { yazi: 'Oyuna çağır', href: '#oyunlar', cagir: 'can' });
  assert.equal(kisiDugmesi({ id: 'ali', oda: null }, 'ali'), null);
});
