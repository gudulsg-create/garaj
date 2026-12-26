// Garaj — görünüm kuralları: dokununca ekran maviye boyanmaz, sudoku kutuları kalın çizgiyle ayrılır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../../src/platform/stil.css', import.meta.url), 'utf8');
test('dokunma vurgusu bütün sayfada kapalı (Android tarayıcıları oyun alanını her dokunuşta maviye boyuyordu)', () => {
  assert.match(css, /(^|\n)html\{[^}]*-webkit-tap-highlight-color:transparent/);
});
test('sudoku: 3×3 kutu çizgisi, kareler arasındaki çizginin en az üç katı kalınlıkta', () => {
  const ince = Number(css.match(/\.km-sudoku\{gap:(\d+)px/)[1]); const kalin = Number(css.match(/\.km-sudoku\{[^}]*--cizgi:(\d+)px/)[1]); assert.ok(kalin >= 3 * ince, `${kalin} / ${ince}`);
  const cizgi = css.match(/\.km-sudoku::after\{([^}]*)\}/)[1]; assert.match(cizgi, /pointer-events:none/); assert.equal(cizgi.match(/var\(--cizgi\)/g).length >= 2, true);
});
