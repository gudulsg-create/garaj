import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KULUPLER, LIG_N } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, HAFTA } from '../../src/oyunlar/lig/sezon.js';
import { haberler, ekle } from '../../src/oyunlar/lig/haber.js';
import { TESIS } from '../../src/oyunlar/lig/tesis.js';

test('her kulübün statı ve tesisi yazılı', () => { for (const k of KULUPLER.slice(0, LIG_N)) { const x = TESIS[k.id]; assert.ok(x?.stat && x.tesis && x.kap > 3000, k.ad); } });
test('Türkçe ekler doğru', () => {
  for (const [a, t, b] of [['Galatasaray', 'i', 'Galatasaray’ı'], ['Fenerbahçe', 'i', 'Fenerbahçe’yi'], ['Beşiktaş', 'den', 'Beşiktaş’tan'], ['Trabzonspor', 'e', 'Trabzonspor’a'], ['Gaziantep FK', 'i', 'Gaziantep FK’yı'], ['Göztepe', 'in', 'Göztepe’nin'], ['Manchester City', 'i', 'Manchester City’yi']]) assert.equal(ekle(a, t), b);
});
test('sezon boyunca her maç gününden sonra dolu ve tekrarlanabilir haber çıkar', () => {
  for (const k of [0, 5, 11]) { const s = yeniSezon(k, `haber-${k}`); let gun = 0; while (s.hafta < HAFTA) { const m = kupaSirasi(s) ? kupaOyna(s) : haftaOyna(s); const l = haberler(s); gun++;
    assert.ok(l.length >= (m ? 3 : 1), `${s.hafta}/${s.kg}: ${l.length}`); if (m) assert.ok(l[0].mac); assert.deepEqual(haberler(s), l);
    for (const h of l) { const y = [h.etiket, h.baslik, h.ozet, ...h.govde].join(' '); assert.ok(!/undefined|null|NaN|\[object/.test(y), y); assert.ok(h.baslik.length < 80, h.baslik); assert.ok(KULUPLER[h.k]); } } assert.ok(gun >= HAFTA); }
});
