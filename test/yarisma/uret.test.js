import { test } from 'node:test';
import assert from 'node:assert/strict';
import { soruIstemi, soruCevabiniCoz } from '../../src/oyunlar/yarisma/uret.js';

test('soruIstemi konu, adet, mevcut, JSON ve emin olma uyarısı içerir', () => {
  const s = soruIstemi('Süper Lig', 10, ['Eski soru?']);
  for (const p of ['Süper Lig', '10', 'Eski soru?', 'JSON', 'emin']) assert.ok(s.includes(p), p);
});

test('soruCevabiniCoz geçerlileri alır, kusurluları atar', () => {
  const iyi = (i) => ({ soru: `S${i}?`, dogru: `D${i}`, yanlis: [`a${i}`, `b${i}`, `c${i}`] });
  const liste = [iyi(1), iyi(2), iyi(3), iyi(4), iyi(5),
    { soru: 'Eksik?', dogru: 'x', yanlis: ['a', 'b'] },
    { soru: 'Tekrar şık?', dogru: 'x', yanlis: ['x', 'b', 'c'] },
    { soru: '', dogru: 'x', yanlis: ['a', 'b', 'c'] },
    iyi(1)];
  const r = soruCevabiniCoz('```json\n' + JSON.stringify(liste) + '\n```', 'Spor');
  assert.equal(r.length, 5);
  assert.deepEqual(r[0], { kategori: 'Spor', soru: 'S1?', dogru: 'D1', yanlis: ['a1', 'b1', 'c1'], claude: true });
});

test('soruCevabiniCoz bozuk veya azsa hata verir', () => {
  assert.throws(() => soruCevabiniCoz('yok', 'X'), /Sorular okunamadı/);
  assert.throws(() => soruCevabiniCoz('[]', 'X'), /Sorular okunamadı/);
});
