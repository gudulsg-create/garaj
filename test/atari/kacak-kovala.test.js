import test from 'node:test';
import assert from 'node:assert/strict';
import { kacakKur, kacakAdim, kacakHareket, SERIT, ENGEL, pufYeri, ustu } from '../../src/oyunlar/atari/kacak.js';
import { rastKur } from '../../src/oyunlar/atari/kacak-yaris.js';

const bos = (hedef = 0) => { const s = kacakKur(rastKur(5), hedef); s.sira = 1e6; return s; };
const kos = (s, sn, her) => { for (let i = 0; i < Math.round(sn * 120); i++) { kacakAdim(s, 1 / 120); her?.(s); } };
const koy = (s, t, serit, d) => s.engel.push({ id: ++s.sonId, t, serit, d, renk: 0 });

test('yandan arabaya dokunan ölmez: sendeler ve geldiği şeride döner', () => {
  const s = bos(); koy(s, 'kamyonet', 2, 3); kos(s, 0.45); assert.ok(s.yol > 3.5);
  kacakHareket(s, 'sag'); kos(s, 0.15); assert.equal(s.bitti, false); assert.ok(s.sendele > 0); assert.equal(s.serit, 1);
  kos(s, 1); assert.ok(Math.abs(s.x) < 0.05); assert.equal(s.sendele, 0);
});
test('beş saniye içinde ikinci kez sendeleyen düşer; sonra sayaç silinir', () => {
  const s = bos(); koy(s, 'kamyonet', 2, 3); koy(s, 'kamyonet', 2, 20); kos(s, 0.45); kacakHareket(s, 'sag'); kos(s, 0.2); assert.equal(s.bitti, false);
  while (s.yol < 21) kos(s, 0.05); kacakHareket(s, 'sag'); kos(s, 0.3); assert.equal(s.bitti, true); assert.equal(s.carpan, 'kamyonet');
  const t = bos(); koy(t, 'kamyonet', 2, 3); koy(t, 'kamyonet', 2, 90); kos(t, 0.45); kacakHareket(t, 'sag'); while (t.yol < 91) kos(t, 0.05); kacakHareket(t, 'sag'); kos(t, 0.3); assert.equal(t.bitti, false);
});
test('önden çarpan yine biter; yarışta yandan dokunan düşmez, yavaşlar', () => {
  const s = bos(); koy(s, 'kamyonet', 1, 6); kos(s, 1); assert.equal(s.bitti, true);
  const y = bos(800); koy(y, 'kamyonet', 2, 3); kos(y, 0.5); const h = y.hiz; kacakHareket(y, 'sag'); kos(y, 0.12); assert.equal(y.dustu, 0); assert.ok(y.sendele > 0 && y.hiz < h);
});
test('örtülü arabanın üstüne atlanır, üstünde koşulur, sonunda yere inilir', () => {
  const s = bos(); koy(s, 'minibus', 1, 9); while (s.yol < 5.2) kos(s, 1 / 120); kacakHareket(s, 'zipla'); let ust = 0; let fark = 0;
  kos(s, 1.4, () => { if (s.ustunde) { ust++; fark = Math.max(fark, Math.abs(s.y - ustu('minibus', s.yol - 9))); } });
  assert.equal(s.bitti, false); assert.ok(ust > 10); assert.ok(fark < 0.02, `ayak sırttan ayrıldı: ${fark}`); assert.equal(s.y, 0); assert.ok(s.bonus > 0, 'üstünden geçmek puan verir');
});
test('arabanın üstündeyken yeniden zıplanır', () => {
  const s = bos(); koy(s, 'minibus', 1, 9); while (s.yol < 5.2) kos(s, 1 / 120); kacakHareket(s, 'zipla'); while (s.yol < 12) kos(s, 1 / 120);
  assert.equal(kacakHareket(s, 'zipla'), true); kos(s, 0.2); assert.ok(s.y > ENGEL.minibus.tepe + 0.8);
});
test('iyi koştukça pufa yaklaşılır; yakalayınca puan gelir, puf yeniden kaçar', () => {
  const s = bos(); const ilk = s.ara; kos(s, 5); assert.ok(s.ara < ilk); s.ara = 2.2; const b = s.bonus; kos(s, 2);
  assert.equal(s.yakalanan, 1); assert.ok(s.bonus >= b + 100); assert.ok(s.ara > 20);
});
test('sendeleyince puf uzaklaşır, turboda hızla yaklaşılır; yarışta puf yoktur', () => {
  const s = bos(); koy(s, 'kamyonet', 2, 3); kos(s, 0.45); const a = s.ara; kacakHareket(s, 'sag'); kos(s, 0.2); assert.ok(s.ara > a + 3);
  const t = bos(); t.turbo = 2; const x = t.ara; kos(t, 1); assert.ok(x - t.ara > 4);
  assert.equal(pufYeri(bos(800)), null);
});
test('puf açık şeritten kaçar, önündeki alçak engelin üstünden seker', () => {
  const s = kacakKur(rastKur(11)); for (let i = 0; i < 4000 && !s.bitti; i++) {
    s.dokunmaz = 1; kacakAdim(s, 1 / 60); const p = pufYeri(s); assert.ok(Math.abs(p.x) <= SERIT + 0.01);
    for (const e of s.engel) if (ENGEL[e.t].gec === 'kac' && p.d > e.d && p.d < e.d + ENGEL[e.t].b) assert.ok(Math.abs(p.x - (e.serit - 1) * SERIT) > 1, `${e.t} içinden geçti`);
  }
});
