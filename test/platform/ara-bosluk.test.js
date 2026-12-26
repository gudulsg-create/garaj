import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('oyunlardaki .ara boşluğu ekranı örtmez, tam ekran stil yalnız arama penceresinindir', () => {
  const css = readFileSync(new URL('../../src/platform/stil.css', import.meta.url), 'utf8'); const kurallar = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, s]) => s.split(',').some((x) => x.trim() === '.ara'));
  assert.equal(kurallar.length, 1); assert.doesNotMatch(kurallar[0][2], /position:fixed/); assert.match(css, /dialog\.ara\{position:fixed/);
});
