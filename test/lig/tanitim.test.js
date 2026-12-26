import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { TANITIM, tanitimHtml, filmOynuyor } from '../../src/oyunlar/lig/tanitim.js';

const yer = (f) => new URL(`../../${f}`, import.meta.url);
test('film ve kapağı depoda, telefonda inecek boyutta', () => {
  assert.equal(readFileSync(yer(TANITIM.film)).subarray(4, 8).toString(), 'ftyp'); assert.ok(statSync(yer(TANITIM.film)).size < 14e6); assert.ok(statSync(yer(TANITIM.kapak)).size < 4e5);
});
test('film kendiliğinden inmez ve başlamaz', () => { const h = tanitimHtml(); assert.match(h, /preload="none"/); assert.match(h, /playsinline/); assert.doesNotMatch(h, /autoplay/); });
test('oynarken ekran çizimi bekler', () => {
  const kok = (v) => ({ querySelector: () => v }); assert.equal(filmOynuyor(kok(null)), false); assert.equal(filmOynuyor(kok({ paused: true, ended: false })), false); assert.equal(filmOynuyor(kok({ paused: false, ended: false })), true); assert.equal(filmOynuyor(kok({ paused: false, ended: true })), false);
});
test('service worker filmi önbelleğe almaz', () => { assert.match(readFileSync(yer('sw.js'), 'utf8'), /includes\('\.mp4'\)/); });
