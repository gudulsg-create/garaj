import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kaydirma } from '../../src/oyunlar/atari/kacak-kumanda.js';

/** Parmağı noktalar boyunca 4 piksellik adımlarla gezdirir, çıkan hareketleri verir. kalkis: son nokta yalnız pointerup ile gelir. */
function ciz(noktalar, { kaldir = true, kalkis = false, olur } = {}) {
  const d = {}; const cikan = [];
  kaydirma({ addEventListener: (ad, f) => { (d[ad] ??= []).push(f); }, setPointerCapture() {} }, (h) => cikan.push(h), olur);
  const at = (ad, [x, y]) => d[ad]?.forEach((f) => f({ clientX: x, clientY: y, pointerId: 1, preventDefault() {} }));
  let son = noktalar[0]; at('pointerdown', son);
  for (const n of kalkis ? [] : noktalar.slice(1)) {
    const adet = Math.max(1, Math.ceil(Math.hypot(n[0] - son[0], n[1] - son[1]) / 4)); const ilk = son;
    for (let i = 1; i <= adet; i++) { son = [ilk[0] + ((n[0] - ilk[0]) * i) / adet, ilk[1] + ((n[1] - ilk[1]) * i) / adet]; at('pointermove', son); }
  }
  if (kaldir) at('pointerup', kalkis ? noktalar.at(-1) : son);
  return cikan;
}

test('puf kumandası: kısa kaydırma yön sayılır, zıplama sayılmaz', () => {
  assert.deepEqual(ciz([[100, 100], [112, 102]]), ['sag']);
  assert.deepEqual(ciz([[100, 100], [88, 97]]), ['sol']);
  assert.deepEqual(ciz([[100, 100], [101, 112]]), ['yat']);
  assert.deepEqual(ciz([[100, 100], [101, 88]]), ['zipla']);
});
test('puf kumandası: parmak kalkmadan sayılır, dokunup bırakmak zıplatır', () => {
  assert.deepEqual(ciz([[100, 100], [112, 100]], { kaldir: false }), ['sag']);
  assert.deepEqual(ciz([[100, 100]]), ['zipla']);
  assert.deepEqual(ciz([[100, 100], [105, 103]]), ['zipla'], 'dokunurken titreyen parmak');
});
test('puf kumandası: çok hızlı kaydırmada yalnız kalkış yeri gelse de yön kaybolmaz', () => {
  assert.deepEqual(ciz([[100, 100], [160, 105]], { kalkis: true }), ['sag']);
});
test('puf kumandası: normal kaydırma tek şerit, uzun kaydırma iki şerit', () => {
  assert.deepEqual(ciz([[100, 100], [150, 104]]), ['sag']);
  assert.deepEqual(ciz([[100, 100], [170, 104]]), ['sag', 'sag']);
});
test('puf kumandası: parmak kalkmadan geri dönmek kısa mesafede algılanır', () => {
  assert.deepEqual(ciz([[100, 100], [150, 100], [130, 100]]), ['sag', 'sol']);
  assert.deepEqual(ciz([[100, 100], [150, 100], [143, 100]]), ['sag'], 'küçük geri kaçış sayılmaz');
});
test('puf kumandası: yana kaydırıp hemen yukarı ya da aşağı çekilir; çapraz sürüklenme sayılmaz', () => {
  assert.deepEqual(ciz([[100, 100], [130, 100], [132, 74]]), ['sag', 'zipla']);
  assert.deepEqual(ciz([[100, 100], [130, 100], [128, 126]]), ['sag', 'yat']);
  assert.deepEqual(ciz([[100, 100], [152, 130]]), ['sag']);
});
test('puf kumandası: istenmeyen yerde başlayan dokunuş (düğme gibi) hareket saymaz', () => {
  assert.deepEqual(ciz([[100, 100], [150, 100]], { olur: () => false }), []);
  assert.deepEqual(ciz([[100, 100], [150, 100]], { olur: () => true }), ['sag']);
});
