import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Benzetim } from '../platform/kural-benzetim.js';
import { yerPaketle, yerAc, botPaketle, botAc, izKur, yeniler } from '../../src/oyunlar/hain/ag.js';
import { paketle } from '../../build.js';

test('hain ağı: yer paketi gidiş dönüşte bozulmaz, bozuk veri atılır', () => { assert.deepEqual(yerAc(yerPaketle({ x: -12.345, z: 7, g: 1 })), { x: -12.3, z: 7, g: 1 }); for (const s of [null, '', 'a,b', '5']) assert.equal(yerAc(s), null); assert.deepEqual(botAc(botPaketle([['bot0', { x: 1, z: 2 }], ['bot1', null]])), [['bot0', { x: 1, z: 2, g: 0 }]]); assert.deepEqual(botAc(null), []); });
test('hain ağı: niyetler sırayla ve bir kez okunur', () => { assert.deepEqual(yeniler({ 10: 'b', 9: 'a', 11: 'c' }, 9), [[10, 'b'], [11, 'c']]); assert.deepEqual(yeniler(null), []); });
test('hain ağı: uzaktaki oyuncu yumuşak kayar, ışınlanınca kaymaz', () => { const z = izKur(200); z.ekle('a', { x: 0, z: 0, g: 0 }, 0); z.ekle('a', { x: 2, z: 0, g: 0 }, 200); assert.equal(z.al('a', 300).x, 1); assert.equal(z.al('a', 900).x, 2); z.ekle('a', { x: 40, z: 0, g: 0 }, 1000); assert.equal(z.al('a', 1001).x, 40); assert.equal(z.al('yok', 5), null); });
test('hain ağı: kurallar yalnız kendi yerine yazdırır, başkasının rolünü okutmaz', () => {
  const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const b = new Benzetim(K, { uyeler: { ali: { ad: 'Ali' }, can: { ad: 'Can' } }, uidler: { ua: 'ali', uc: 'can' } }); assert.ok(b.yaz('ua', 'odalar/ABCD', { kurucu: 'ali', durum: 'lobi', oyun: 'hain', misafir: true, oyuncular: { ali: { ad: 'Ali', katilma: 1 }, can: { ad: 'Can', katilma: 2 } } })); assert.ok(b.yaz('um', 'odalar/ABCD/oyuncular/m_um', { ad: 'Misafir', katilma: 3, cevrimici: true }));
  assert.ok(b.yaz('ua', 'gizli/ABCD', { ali: { hain: '{}', tam: '{}' }, can: { hain: '{}' }, m_um: { hain: '{}' } })); assert.ok(b.yaz('ua', 'odalar/ABCD/hain', '{"no":1}')); assert.ok(b.oku('uc', 'gizli/ABCD/can')); assert.ok(b.oku('um', 'gizli/ABCD/m_um')); assert.ok(!b.oku('uc', 'gizli/ABCD/ali')); assert.ok(!b.oku('um', 'gizli/ABCD/ali'));
  for (const [u, id] of [['uc', 'can'], ['um', 'm_um']]) { assert.ok(b.yaz(u, `oylar/ABCD/h1/${id}/k`, '1,2')); assert.ok(b.yaz(u, `oylar/ABCD/h1/${id}/i/5`, '{"t":"zil"}')); assert.ok(b.yaz(u, `oylar/ABCD/h1/${id}/s/5`, { m: 'selam', h: false })); assert.ok(!b.yaz(u, 'oylar/ABCD/h1/ali/k', '0,0')); assert.ok(b.oku(u, 'oylar/ABCD/h1')); }
});
test('hain: tek satırda iki export yok (paketleyici yalnız ilkini görür)', () => { const js = paketle(fileURLToPath(new URL('../../src/oyunlar/hain/ui.js', import.meta.url))); assert.ok(!/;\s*export\s/.test(js)); });
