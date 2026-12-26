import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const kok = new URL('../../katalog/garaj-ligi/', import.meta.url); const s = readFileSync(new URL('index.html', kok), 'utf8');
test('Garaj Ligi kataloğu: görseller yerinde, ödüller doğru, dışarıya kapalı sayfaya bağlantı yok', () => {
  for (const [, y] of s.matchAll(/src="(img\/[^"$]+)"/g)) assert.ok(existsSync(new URL(y, kok)), y);
  const E = [...s.matchAll(/\['([a-z]+)','/g)].map((m) => m[1]); assert.ok(E.length >= 15); for (const f of E) assert.ok(existsSync(new URL(`img/${f}.jpg`, kok)), f);
  for (const o of ['25.000', '20.000', '15.000']) assert.ok(s.includes(`<b>${o}</b>`)); assert.doesNotMatch(s, /claude\.ai|deneme-/i);
});
