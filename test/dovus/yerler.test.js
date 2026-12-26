import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { YERLER, YER_AD, IZLEYEN, yerKur, lambalar } from '../../src/oyunlar/dovus/yerler.js';
import { isikCoz } from '../../src/oyunlar/dovus/varlik.js';
import { insanCoz } from '../../src/oyunlar/dovus/insan.js';

const oku = (ad) => { const b = readFileSync(new URL(`../../dovus/${ad}`, import.meta.url)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };

test('üç dövüş yeri var; her birinin adı, izleyeni ve küçük resmi bulunur', () => {
  assert.equal(YERLER.length, 3); assert.deepEqual(Object.keys(YER_AD), YERLER); const kisi = insanCoz(oku('insan.bin')).kisi;
  for (const y of YERLER) { assert.ok(IZLEYEN[y].length > 0); for (const q of IZLEYEN[y]) assert.ok(kisi[q.ad], q.ad); assert.ok(existsSync(new URL(`../../dovus/yer-${y}.webp`, import.meta.url)), y); }
});
for (const ad of YERLER) test(`${ad}: pişmiş ışık dosyası sahnenin köşeleriyle eşleşir`, () => {
  const y = yerKur(ad); const c = isikCoz(oku(`isik-${ad}.bin`), y.kose); assert.ok(c, 'yer değişince araclar/dovus-isik.mjs yeniden çalıştırılmalı');
  assert.equal(c.isik.length, y.kose * 3); assert.equal(c.ort.length, 1 + IZLEYEN[ad].length); assert.ok(c.ort.every((o) => o.length === 12 && o.every(Number.isFinite)));
  assert.ok(c.isik.some((v) => v > 40)); const l = lambalar(y.isil); assert.ok(l.length > 0 && l.length <= 5);
  for (const p of y.parca) { assert.ok(p.veri.every(Number.isFinite)); const n = p.veri.length / 10; assert.ok(p.sira.every((i) => i < n)); }
});
test('köşe sayısı tutmayan ışık dosyası kullanılmaz', () => { assert.equal(isikCoz(oku('isik-kupa.bin'), 5), null); });
test('karakter modellerinin lisans metni dağıtımla birlikte gelir', () => { const t = readFileSync(new URL('../../dovus/LISANS.txt', import.meta.url), 'utf8'); assert.match(t, /Copyright \(c\) 2020 Microsoft/); assert.match(t, /The above copyright notice and this permission notice shall be included/); });
