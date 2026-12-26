import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIMGELER } from '../../src/platform/simge-model.js';
import { simgeSigdir } from '../../src/platform/simge-uc.js';
import { OYUNLAR, TEK_OYUNLAR } from '../../src/platform/oyunlar.js';
import { SALON_OYUNLARI } from '../../src/platform/oyun-ara-mantik.js';

test('ana ekrandaki her oyunun ve bölümün 3B simgesi var, hepsi ekrana sığar', () => {
  for (const ad of [...OYUNLAR, ...TEK_OYUNLAR].map((o) => o.id).concat(SALON_OYUNLARI, 'salon', 'mac', 'onbir', 'bulusma', 'istatistik', 'sohbet', 'nasil', 'garaj', 'kupa', 'sampiyonlar', 'sampiyonkupa', 'lig', 'masakapat')) {
    const N = SIMGELER[ad]; assert.ok(N, ad); const p = N.parca(); const d = N.diz(0.4);
    for (const k of Object.keys(d)) assert.ok(p[k]?.length, `${ad}: ${k} ağı yok`);
    for (const v of Object.values(p)) { assert.equal(v.length % 30, 0, ad); assert.ok(v.every(Number.isFinite), `${ad}: bozuk nokta`); }
    const s = simgeSigdir(N, p); assert.ok(s.o > 0.005 && s.o < 5 && s.orta.every(Number.isFinite), `${ad} ${s.o}`);
  }
});
