import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yerAdi, yerKisa, yerDegis, enYakinYer, yerNoktasi } from '../../src/oyunlar/lig/dizi.js';
import { DIZILIS, yerler } from '../../src/oyunlar/lig/motor.js';
import { yerlesim } from '../../src/oyunlar/lig/uc/kurgu.js';
import { perspektif, bakis, carp4 } from '../../src/oyunlar/lig/uc/temel.js';
import { uygula } from '../../src/oyunlar/lig/uc/matris.js';

test('her dizilişte 11 yerin adı ayrıdır; sol yan solda, sağ yan sağdadır', () => {
  for (const d of Object.keys(DIZILIS)) {
    const ad = yerler(d).map((_, i) => yerAdi(d, i)); assert.equal(new Set(ad).size, 11, `${d}: ${ad}`); assert.equal(ad[0], 'Kaleci');
    yerlesim(d).forEach(([, y], i) => { if (i) assert.equal(/^Sol/.test(ad[i]) ? -1 : /^Sağ/.test(ad[i]) ? 1 : 0, Math.sign(y), `${d} ${i} ${ad[i]}`); });
    for (let i = 0; i < 11; i++) assert.match(yerKisa(d, i), /^\p{Lu}{2,3}$/u);
  }
  assert.equal(yerAdi('4-4-2', 1), 'Sol bek'); assert.equal(yerAdi('4-4-2', 4), 'Sağ bek'); assert.equal(yerAdi('4-4-2', 6), 'Sol orta saha'); assert.equal(yerAdi('4-4-2', 7), 'Sağ orta saha'); assert.equal(yerAdi('4-3-3', 9), 'Santrfor');
});

const MV = { 0: 'K', 11: 'K' }; const kosul = (ek = {}) => ({ kaleci: (i) => MV[i] === 'K', oynar: () => true, ...ek }); const ON = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
test('sahada iki oyuncu yer değiştirir, verilen dizi bozulmaz', () => {
  const on = [...ON]; assert.deepEqual(yerDegis(on, { yer: 6 }, { yer: 7 }, kosul()), [0, 1, 2, 3, 4, 5, 7, 6, 8, 9, 10]); assert.deepEqual(on, ON);
});
test('yedek sahaya girer; sahadaki yedeğe bırakılınca da aynı değişiklik olur', () => {
  const x = [0, 1, 2, 12, 4, 5, 6, 7, 8, 9, 10]; assert.deepEqual(yerDegis(ON, { o: 12 }, { yer: 3 }, kosul()), x); assert.deepEqual(yerDegis(ON, { yer: 3 }, { o: 12 }, kosul()), x);
});
test('boş yere oyuncu geçer, eski yeri boşalır', () => { const on = [...ON]; on[5] = null; assert.deepEqual(yerDegis(on, { yer: 6 }, { yer: 5 }, kosul()), [0, 1, 2, 3, 4, 6, null, 7, 8, 9, 10]); });
test('kaleci yalnız kaleciyle değişir, oynayamayan sahaya giremez, aynı yer değişiklik değildir', () => {
  assert.equal(yerDegis(ON, { yer: 0 }, { yer: 5 }, kosul()), null); assert.equal(yerDegis(ON, { yer: 5 }, { yer: 0 }, kosul()), null); assert.equal(yerDegis(ON, { o: 12 }, { yer: 0 }, kosul()), null);
  assert.equal(yerDegis(ON, { o: 11 }, { yer: 0 }, kosul())[0], 11); assert.equal(yerDegis(ON, { o: 11 }, { yer: 4 }, kosul()), null);
  assert.equal(yerDegis(ON, { o: 12 }, { yer: 3 }, kosul({ oynar: (i) => i !== 12 })), null); assert.equal(yerDegis(ON, { yer: 4 }, { yer: 4 }, kosul()), null); assert.equal(yerDegis(ON, { o: 12 }, { o: 13 }, kosul()), null);
  const on = [...ON]; on[5] = null; assert.equal(yerDegis(on, { yer: 5 }, { yer: 6 }, kosul()), null);
});
test('bırakılan noktaya en yakın yer bulunur, uzaktaysa yoktur', () => {
  const l = [[50, 90], [20, 50], [80, 50]]; assert.equal(enYakinYer(l, [26, 54], 14), 1); assert.equal(enYakinYer(l, [70, 45], 14), 2); assert.equal(enYakinYer(l, [50, 10], 14), -1);
});
test('ekran noktası sahadaki yerine geri çevrilir', () => {
  const pv = carp4(perspektif(0.9, 0.83, 0.4, 300), bakis([-91.5, 56, 0], [-18, 0, 0]));
  for (const p of [[-23, 0, 0], [-40, 0, 14], [-5, 0, -20]]) { const [x, y] = uygula(pv, p); const z = yerNoktasi(pv, (x + 1) * 50, (1 - y) * 50); assert.ok(Math.hypot(z[0] - p[0], z[1] - p[2]) < 0.05, `${p} → ${z}`); }
});
