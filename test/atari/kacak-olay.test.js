import test from 'node:test';
import assert from 'node:assert/strict';
import { olayYazisi, CARPTI, CARPTI_YEDEK, pufYazisi } from '../../src/oyunlar/atari/kacak-yazi.js';
import { ENGEL, kacakKur, kacakAdim, kacakHareket } from '../../src/oyunlar/atari/kacak.js';

test('her engelin kendi düşüş cümlesi var', () => { for (const t of Object.keys(ENGEL)) { assert.ok(CARPTI[t]?.length > 8, t); assert.ok(CARPTI_YEDEK[t]?.length > 8, t); assert.notEqual(CARPTI[t], CARPTI_YEDEK[t]); } });
test('puanlı olaylar doğru yazıyla çıkar: yakalama, araba üstü, kıl payı, turboda uçurma', () => {
  assert.deepEqual(olayYazisi([{ t: 0, tur: 'yaka' }], 100), ['Pufu yakaladın! +100', 'guclu']); assert.deepEqual(olayYazisi([{ t: 0, tur: 'bin' }], 10), ['Üstünden! +10', 'guclu']); assert.deepEqual(olayYazisi([{ t: 0, tur: 'kil' }], 3), ['Kıl payı +3', '']); assert.deepEqual(olayYazisi([{ t: 0, tur: 'kil' }], 12), ['Kıl payı +12', 'guclu']); assert.deepEqual(olayYazisi([{ t: 0, tur: 'carp' }], 30), ['Uçtu! +30', 'guclu']);
  assert.deepEqual(olayYazisi([{ t: 0.2, tur: 'yaka' }], 15), ['Uçtu! +15', 'guclu']); assert.deepEqual(olayYazisi([{ t: 0, tur: 'tokez' }], 0), ['Sendeledin! Bir daha takılma', 'uyari']); assert.equal(olayYazisi([], 0), null);
});
test('pufa kalan mesafe: sayı ve doluluk', () => { assert.deepEqual(pufYazisi(24.4), ['Pufa 24 m', 41]); assert.deepEqual(pufYazisi(3), ['Pufa 3 m', 100]); assert.equal(pufYazisi(null), null); assert.ok(pufYazisi(42)[1] >= 0); });
test('yandan sürtünme bir kez "tokez" olayı bırakır', () => {
  const s = kacakKur(() => 0.5); s.sira = 1e6; for (let i = 0; i < 240; i++) kacakAdim(s, 1 / 120); s.pat = []; s.engel = [{ id: 900, t: 'kamyonet', serit: 2, d: s.yol - 1, renk: 0 }]; kacakHareket(s, 'sag'); let n = 0; for (let i = 0; i < 40; i++) { kacakAdim(s, 1 / 120); n += s.pat.filter((p) => p.tur === 'tokez' && p.t === 0).length; } assert.equal(n, 1);
});
