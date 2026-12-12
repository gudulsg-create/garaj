import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SORULAR, KATEGORILER, DOGRULAMA } from '../../src/oyunlar/yarisma/sorular.js';

const k = (s) => s.trim().toLocaleLowerCase('tr');

test('soru bankası en az 120 soru, 8 kategori, doğrulama tarihi', () => {
  assert.ok(SORULAR.length >= 120, String(SORULAR.length));
  assert.equal(KATEGORILER.length, 8);
  assert.match(DOGRULAMA, /2026/);
});

test('her soru geçerli: 4 farklı şık, tekrar yok, kaynaklı', () => {
  assert.equal(new Set(SORULAR.map((s) => k(s.soru))).size, SORULAR.length);
  for (const s of SORULAR) {
    assert.ok(KATEGORILER.includes(s.kategori), s.kategori);
    assert.ok(s.soru && s.dogru && s.yanlis.length === 3, s.soru);
    assert.equal(new Set([s.dogru, ...s.yanlis].map(k)).size, 4, s.soru);
    assert.match(s.kaynak, /^https?:\/\//, s.soru);
  }
});
