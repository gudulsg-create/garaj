import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAKETLER } from '../../src/oyunlar/kapis/paketler.js';

test('en az 10 paket, benzersiz id', () => {
  assert.ok(PAKETLER.length >= 10);
  assert.equal(new Set(PAKETLER.map((p) => p.id)).size, PAKETLER.length);
});

test('her pakette 14-18 benzersiz seçenek ve güncellik etiketi', () => {
  for (const p of PAKETLER) {
    assert.ok(p.ad && p.guncellik, p.id);
    if (p.haftalik) assert.ok(p.id === 'hafta-karma' ? p.secenekler.length === 43 : p.secenekler.length === 11, p.id);
    else assert.ok(p.secenekler.length >= 14 && p.secenekler.length <= 18, `${p.id}: ${p.secenekler.length}`);
    const k = p.secenekler.map((s) => s.toLocaleLowerCase('tr'));
    assert.equal(new Set(k).size, k.length, `${p.id} tekrarlı seçenek`);
  }
});
