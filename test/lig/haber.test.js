import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KULUPLER, LIG_N } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, HAFTA, sahaEtkisi, taraf } from '../../src/oyunlar/lig/sezon.js';
import { haberler, ekle } from '../../src/oyunlar/lig/haber.js';
import { TESIS } from '../../src/oyunlar/lig/tesis.js';
import { macOyna, sahaCarpani } from '../../src/oyunlar/lig/motor.js';

test('her kulübün statı ve tesisi yazılı', () => { for (const k of KULUPLER.slice(0, LIG_N)) { const x = TESIS[k.id]; assert.ok(x?.stat && x.tesis && x.kap > 3000, k.ad); } });
test('Türkçe ekler doğru', () => {
  for (const [a, t, b] of [['Galatasaray', 'i', 'Galatasaray’ı'], ['Fenerbahçe', 'i', 'Fenerbahçe’yi'], ['Beşiktaş', 'den', 'Beşiktaş’tan'], ['Trabzonspor', 'e', 'Trabzonspor’a'], ['Gaziantep FK', 'i', 'Gaziantep FK’yı'], ['Göztepe', 'in', 'Göztepe’nin'], ['Manchester City', 'i', 'Manchester City’yi']]) assert.equal(ekle(a, t), b);
});
test('sezon boyunca her maç gününden sonra dolu ve tekrarlanabilir haber çıkar', () => {
  for (const k of [0, 5, 11]) { const s = yeniSezon(k, `haber-${k}`); let gun = 0; while (s.hafta < HAFTA) { const m = kupaSirasi(s) ? kupaOyna(s) : haftaOyna(s); const l = haberler(s); gun++;
    assert.ok(l.length >= (m ? 3 : 1), `${s.hafta}/${s.kg}: ${l.length}`); if (m) assert.ok(l[0].mac); assert.deepEqual(haberler(s), l);
    for (const h of l) { const y = [h.etiket, h.baslik, h.ozet, ...h.govde].join(' '); assert.ok(!/undefined|null|NaN|\[object/.test(y), y); assert.ok(h.baslik.length < 80, h.baslik); assert.ok(KULUPLER[h.k]); } } assert.ok(gun >= HAFTA); }
});
test('ev sahibi avantajı: büyük stat ve uzun yol deplasmanı zorlar, final tarafsızdır', () => {
  const s = yeniSezon(0, 'saha'); const i = (id) => KULUPLER.findIndex((k) => k.id === id); const buyuk = sahaEtkisi(s, { e: i('gs'), d: i('erzurum') }); const kucuk = sahaEtkisi(s, { e: i('eyup'), d: i('kasimpasa') });
  assert.ok(buyuk.atm > kucuk.atm + 0.4); assert.ok(buyuk.yol > 3 && kucuk.yol === 0); assert.ok(sahaCarpani(1)[0] > sahaCarpani(0)[0] && sahaCarpani(1)[1] < sahaCarpani(0)[1]);
  const K = i('konya'); let ev = 0; let dep = 0; for (let n = 0; n < 1500; n++) { const A = taraf(s, K, K, true); const [x, y] = macOyna(A, A, `n${n}`, { ayrinti: false, saha: { atm: 0.6, yol: 2 } }).skor; ev += x > y; dep += y > x; } assert.ok(ev > dep * 1.4, `${ev} ${dep}`);
});
