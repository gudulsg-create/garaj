import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Benzetim } from './kural-benzetim.js';
import { TURLER, NOT_SINIR, notTemizle, notKaydi, notKimligi } from '../../src/platform/kutu-mantik.js';
import { kagitYolu, KUTU_UST } from '../../src/parti/kutu-uc.js';

const K = JSON.parse(fs.readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' };
const kur = () => new Benzetim(K, { uyeler: { ali: { ad: 'Ali' }, can: { ad: 'Can' }, yon: { ad: 'Yon', yonetici: true } }, uidler: { ua: 'ali', uc: 'can', uy: 'yon' } });

test('not: boşluklar toparlanır, satırlar korunur, boş ya da türsüz not gitmez', () => {
  assert.deepEqual(Object.keys(TURLER), ['duygu', 'dilek', 'sikayet']);
  assert.equal(notTemizle('  Tavla   çok \r\n\n\n\n güzel  '), 'Tavla çok\n\ngüzel');
  assert.equal(notTemizle('x'.repeat(NOT_SINIR + 40)).length, NOT_SINIR);
  assert.deepEqual(notKaydi('ali', 'dilek', ' Okey gelsin ', TS), { u: 'ali', t: 'dilek', m: 'Okey gelsin', z: TS });
  assert.equal(notKaydi('ali', 'dilek', ' \n ', TS), null); assert.equal(notKaydi('ali', 'baska', 'a', TS), null); assert.equal(notKaydi(null, 'dilek', 'a', TS), null);
  assert.ok(notKimligi(1000) < notKimligi(2000)); assert.match(notKimligi(Date.now()), /^[a-z0-9-]{8,24}$/);
});
test('kutu kuralı: üye kendi adına atar; kimse uygulamadan okuyamaz, değiştiremez, silemez', () => {
  const d = kur(); const n = (ek = {}) => ({ u: 'ali', t: 'dilek', m: 'Okey gelsin', z: TS, ...ek }); const h = (...x) => assert.equal(d.yaz(...x), false, JSON.stringify(x));
  assert.ok(d.yaz('ua', 'kutu/a1', notKaydi('ali', 'dilek', 'x'.repeat(NOT_SINIR), TS))); for (const t of Object.keys(TURLER)) assert.ok(d.yaz('ua', `kutu/t-${t}`, n({ t })));
  h('uc', 'kutu/b', n()); h('ux', 'kutu/b', n()); h('ux', 'kutu/b', { t: 'dilek', m: 'a', z: TS }); h('ua', 'kutu/b', n({ t: 'baska' })); h('ua', 'kutu/b', n({ m: '' })); h('ua', 'kutu/b', n({ m: 'x'.repeat(NOT_SINIR + 1) })); h('ua', 'kutu/b', n({ z: 5 })); h('ua', 'kutu/b', n({ fazla: 1 })); h('ua', `kutu/${'k'.repeat(25)}`, n());
  h('ua', 'kutu/a1', n({ m: 'Başka' })); h('ua', 'kutu/a1', null); h('uy', 'kutu/a1', null);
  for (const u of ['ua', 'uc', 'uy', 'ux']) assert.equal(d.oku(u, 'kutu'), false, u);
});
test('kâğıt önce katlanır, sonra yarıktan geçip kutunun içinde kaybolur', () => {
  const bas = kagitYolu(0); const orta = kagitYolu(0.55); const son = kagitYolu(1.1);
  assert.ok(bas.y - bas.boy / 2 > KUTU_UST, 'başta kutunun üstünde'); assert.ok(orta.boy < bas.boy, 'katlandı'); assert.ok(son.y + son.boy / 2 < KUTU_UST, 'tamamı içeride'); assert.ok(son.icerde);
  let once = Infinity; for (let t = 0.5; t <= 1.1; t += 0.05) { const y = kagitYolu(t).y; assert.ok(y <= once + 1e-9, 'geri çıkmaz'); once = y; }
});
