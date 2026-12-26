import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ARMA, armaSvg } from '../../src/oyunlar/lig/arma.js';
import { KULUPLER, SERBEST } from '../../src/oyunlar/lig/kadro.js';

test('her kulübün kendi çizimimiz olan bir arması var', () => {
  KULUPLER.forEach((k, i) => { if (i === SERBEST) return; assert.match(ARMA[k.id], /^data:image\/svg\+xml,/); const s = armaSvg(k); assert.ok(s.includes(k.kisa) && s.includes(k.renk[0]), k.id); });
});
test('lig kaynağında gömülü kulüp logosu yok', () => {
  const d = new URL('../../src/oyunlar/lig/', import.meta.url);
  for (const f of readdirSync(d).filter((x) => x.endsWith('.js'))) assert.doesNotMatch(readFileSync(new URL(f, d), 'utf8'), /data:image\/(webp|png|jpeg);base64/, f);
});
