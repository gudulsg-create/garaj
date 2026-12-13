import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pinGecerli, pinHash, odaKodu, kodGecerli, uyeSirala } from '../../src/platform/hesap.js';

test('pinGecerli yalnız 4 rakam', () => {
  assert.ok(pinGecerli('0427'));
  for (const p of ['123', '12345', 'abcd', '12a4', '', null]) assert.ok(!pinGecerli(p), String(p));
});

test('pinHash üye kimliğine bağlı 64 haneli hex, deterministik', async () => {
  const a = await pinHash('u01', '1234');
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.equal(a, await pinHash('u01', '1234'));
  assert.notEqual(a, await pinHash('u02', '1234'));
  assert.notEqual(a, await pinHash('u01', '1235'));
});

test('odaKodu 4 harf, karışan harf yok; kodGecerli büyük/küçük harf duyarsız', () => {
  for (let i = 0; i < 200; i++) {
    const k = odaKodu();
    assert.match(k, /^[A-HJ-NP-Z]{4}$/);
  }
  assert.equal(odaKodu(() => 0), 'AAAA');
  assert.equal(kodGecerli(' abcd '), 'ABCD');
  assert.equal(kodGecerli('AB1D'), null);
  assert.equal(kodGecerli('ABC'), null);
  assert.equal(kodGecerli('ABIO'), null);
});

test('uyeSirala sıraya göre dizi döner', () => {
  const r = uyeSirala({ u02: { ad: 'B', sira: 2 }, u01: { ad: 'A', sira: 1, yonetici: true } });
  assert.deepEqual(r, [{ id: 'u01', ad: 'A', sira: 1, yonetici: true }, { id: 'u02', ad: 'B', sira: 2, yonetici: false }]);
  assert.deepEqual(uyeSirala(null), []);
});

test('kirpmaAlani ortadan kare alır', async () => {
  const { kirpmaAlani } = await import('../../src/platform/hesap.js');
  assert.deepEqual(kirpmaAlani(400, 300), { sx: 50, sy: 0, s: 300 });
  assert.deepEqual(kirpmaAlani(300, 500), { sx: 0, sy: 100, s: 300 });
  assert.deepEqual(kirpmaAlani(200, 200), { sx: 0, sy: 0, s: 200 });
});

test('fotoGecerli yalnız küçük JPEG data URL kabul eder', async () => {
  const { fotoGecerli, FOTO_SINIR } = await import('../../src/platform/hesap.js');
  assert.ok(fotoGecerli('data:image/jpeg;base64,AAAA'));
  assert.ok(!fotoGecerli('data:image/png;base64,AAAA'));
  assert.ok(!fotoGecerli('javascript:alert(1)'));
  assert.ok(!fotoGecerli('data:image/jpeg;base64,' + 'A'.repeat(FOTO_SINIR)));
  assert.ok(!fotoGecerli(null));
});

test('sayi: oda verisindeki sayı alanları ekrana yalnız sayı olarak basılır', async () => {
  const { sayi } = await import('../../src/platform/hesap.js');
  assert.equal(sayi(12), 12);
  assert.equal(sayi('7'), 7);
  assert.equal(sayi('<img src=x onerror=alert(1)>'), 0);
  assert.equal(sayi(null), 0);
  assert.equal(sayi(undefined), 0);
  assert.equal(sayi(Infinity), 0);
  assert.equal(sayi({ toString: () => '<b>' }), 0);
});
