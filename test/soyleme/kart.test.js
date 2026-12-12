import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kartIstemi, kartCevabiniCoz } from '../../src/oyunlar/soyleme/kart.js';

test('kartIstemi konu, adet ve mevcutları içerir', () => {
  const s = kartIstemi('Futbol', 20, ['Penaltı']);
  for (const p of ['Futbol', '20', 'Penaltı', 'JSON']) assert.ok(s.includes(p), p);
});

test('kartCevabiniCoz geçerli kartları alır, kusurluları atar', () => {
  const iyi = (k) => ({ kelime: k, yasak: ['a1', 'a2', 'a3', 'a4', 'a5'].map((x) => k + x) });
  const liste = [iyi('Top'), iyi('Kale'), iyi('Gol'), iyi('Hakem'), iyi('Ofsayt'),
    { kelime: 'Eksik', yasak: ['1', '2', '3', '4'] },
    { kelime: 'Kendi', yasak: ['kendi', '2', '3', '4', '5'] },
    { kelime: 'Tekrar', yasak: ['x', 'x', '3', '4', '5'] }];
  const r = kartCevabiniCoz('```json\n' + JSON.stringify(liste) + '\n```');
  assert.deepEqual(r.map((k) => k.kelime), ['Top', 'Kale', 'Gol', 'Hakem', 'Ofsayt']);
});

test('kartCevabiniCoz bozuk veya az kartta hata verir', () => {
  assert.throws(() => kartCevabiniCoz('kart yok'), /Kartlar okunamadı/);
  assert.throws(() => kartCevabiniCoz(JSON.stringify([{ kelime: 'A', yasak: ['1', '2', '3', '4', '5'] }])), /Kartlar okunamadı/);
});
