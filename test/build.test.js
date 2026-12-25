import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { paketle } from '../build.js';

test('paketle göreli importları çözer, yerel isimler çakışmaz', () => {
  const d = mkdtempSync(join(tmpdir(), 'garaj-'));
  mkdirSync(join(d, 'alt'));
  writeFileSync(join(d, 'a.js'), "import { x } from './alt/b.js';\nimport { z as zz } from './c.js';\nconst z = zz;\nconst gizli = 2;\nexport const y = x + 1;\nexport function topla() { return y + z + gizli; }\n");
  writeFileSync(join(d, 'alt', 'b.js'), "import { z } from '../c.js';\nconst gizli = 1;\nexport const x = 40 + gizli + (z - z);\n");
  writeFileSync(join(d, 'c.js'), 'export const z = 10;\n');
  const js = paketle(join(d, 'a.js'));
  const M = new Function(`${js}; return M;`)();
  assert.equal(M['a.js'].y, 42);
  assert.equal(M['a.js'].topla(), 54);
  assert.equal((js.match(/export const z = 10|const z = 10/g) || []).length, 1, 'c.js tek kez paketlenir');
  assert.doesNotMatch(js, /^\s*(import|export)\s/m);
});

test('paketle desteklenmeyen export biçimlerinde hata verir', () => {
  const d = mkdtempSync(join(tmpdir(), 'garaj-'));
  writeFileSync(join(d, 'x.js'), 'export default function f() {}\n');
  assert.throws(() => paketle(join(d, 'x.js')), /export/);
  writeFileSync(join(d, 'y.js'), 'const a = 1;\nexport { a };\n');
  assert.throws(() => paketle(join(d, 'y.js')), /export/);
});

test('gerçek Garaj paketi sözdizimi olarak geçerli', () => {
  const js = paketle(join(import.meta.dirname, '..', 'src', 'platform', 'ana.js'));
  assert.doesNotThrow(() => new Function(js));
});
test('sayfa üst ve alt çubuğunun stili oyun masasındaki .ust/.alt kart yerlerine bulaşmaz', async () => {
  const { readFileSync } = await import('node:fs'); const css = readFileSync(new URL('../src/platform/stil.css', import.meta.url), 'utf8');
  assert.deepEqual(css.match(/(^|[},])\s*\.(ust|alt)\{/gm) ?? [], []);
});
