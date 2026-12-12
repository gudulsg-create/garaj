import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CIFTLER, KATEGORILER } from '../../src/oyunlar/kimfarkli/deste.js';
import { ciftIstemi, ciftCevabiniCoz } from '../../src/oyunlar/kimfarkli/cift.js';

const k = (s) => s.toLocaleLowerCase('tr');
const ciftAnahtar = ([a, b]) => [k(a), k(b)].sort().join('|');

test('deste en az 100 çift, tekrarsız, iki kelime farklı', () => {
  assert.ok(CIFTLER.length >= 100, String(CIFTLER.length));
  assert.equal(new Set(CIFTLER.map((c) => ciftAnahtar(c.cift))).size, CIFTLER.length);
  for (const { kategori, cift: [a, b] } of CIFTLER) {
    assert.ok(kategori && a && b, `${kategori}|${a}|${b}`);
    assert.notEqual(k(a), k(b));
  }
  assert.ok(KATEGORILER.length >= 8);
});

test('ciftIstemi konu, adet, mevcut ve JSON içerir', () => {
  const s = ciftIstemi('Futbol', 15, ['Çay–Kahve']);
  for (const p of ['Futbol', '15', 'Çay–Kahve', 'JSON']) assert.ok(s.includes(p), p);
});

test('ciftCevabiniCoz geçerli çiftleri alır, kusurluları atar', () => {
  const liste = [{ a: 'A1', b: 'B1' }, { a: 'A2', b: 'B2' }, { a: 'A3', b: 'B3' }, { a: 'A4', b: 'B4' }, { a: 'A5', b: 'B5' },
    { a: 'B1', b: 'A1' }, { a: 'Aynı', b: 'aynı' }, { a: '', b: 'X' }, { a: 'x'.repeat(31), b: 'Y' }, 'bozuk'];
  const r = ciftCevabiniCoz('```json\n' + JSON.stringify(liste) + '\n```');
  assert.deepEqual(r, [['A1', 'B1'], ['A2', 'B2'], ['A3', 'B3'], ['A4', 'B4'], ['A5', 'B5']]);
});

test('ciftCevabiniCoz bozuk veya azsa hata verir', () => {
  assert.throws(() => ciftCevabiniCoz('yok'), /Kelime çiftleri okunamadı/);
  assert.throws(() => ciftCevabiniCoz('[{"a":"x","b":"y"}]'), /Kelime çiftleri okunamadı/);
});
