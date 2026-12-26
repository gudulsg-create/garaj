import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Benzetim } from './kural-benzetim.js';
import { misafirMi, uyeKaydi } from '../../src/platform/misafir-mantik.js';
import { yonetenKim } from '../../src/oyunlar/atari/kacak-yaris.js';

const K = JSON.parse(fs.readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const S = { '.sv': 'timestamp' };
const kur = (oda = {}) => { const b = new Benzetim(K, { uyeler: { ali: { ad: 'Ali' }, can: { ad: 'Can' } }, uidler: { ua: 'ali', uc: 'can' } }); assert.ok(b.yaz('ua', 'odalar/ABCD', { kurucu: 'ali', durum: 'lobi', oyun: 'kafatopu', oyuncular: { ali: { ad: 'Ali' } }, ...oda })); return b; };
const gir = (b, u = 'ug') => b.yaz(u, `odalar/ABCD/oyuncular/m_${u}`, { ad: 'Ayşe', katilma: 5, cevrimici: true });
test('misafir yalnız linki paylaşılmış odaya girer, odaların listesini göremez', () => {
  const b = kur(); assert.ok(!b.oku('ug', 'odalar/ABCD')); assert.ok(!gir(b)); assert.ok(b.yaz('uc', 'odalar/ABCD/misafir', true)); assert.ok(b.oku('ug', 'odalar/ABCD')); assert.ok(!b.oku('ug', 'odalar'));
  assert.ok(!b.yaz('ug', 'odalar/ABCD/durum', 'oyun'), 'girmeden dokunamaz'); assert.ok(!b.yaz('ug', 'odalar/ABCD/oyuncular/can', { ad: 'x' })); assert.ok(!b.yaz('ug', 'odalar/ABCD/oyuncular/m_ug', { ad: 'x'.repeat(25) })); assert.ok(gir(b));
  assert.ok(b.yaz('ug', 'odalar/ABCD/hazir/m_ug', 1)); assert.ok(b.yaz('ug', 'odalar/ABCD/oyuncular/m_ug/cevrimici', false)); assert.ok(b.yaz('ug', 'odalar/ABCD/oyuncular/m_ug', null), 'çıkabilir');
});
test('misafir odayı silemez, kurucu olamaz, çıkarılınca dönemez, yeni oda kuramaz', () => {
  const b = kur({ misafir: true }); assert.ok(gir(b)); assert.ok(!b.yaz('ug', 'odalar/ABCD', null)); assert.ok(!b.yaz('ug', 'odalar/ABCD/kurucu', 'm_ug')); assert.ok(!b.yaz('ug', 'odalar/ZZZZ', { kurucu: 'm_ug' }));
  assert.ok(b.yaz('ua', 'odalar/ABCD/atilan/m_ug', { ad: 'Ayşe', z: 1 })); assert.ok(!b.yaz('ug', 'odalar/ABCD/hazir/m_ug', 1)); assert.ok(!b.yaz('ug', 'odalar/ABCD/atilan', null)); assert.ok(b.yaz('ua', 'odalar/ABCD/oyuncular/m_ug', null)); assert.ok(!gir(b));
});
test('gizli kart ve oy: misafir yalnız kendininkini okur ve yazar', () => {
  const b = kur({ misafir: true }); assert.ok(b.yaz('ua', 'gizli/ABCD', { ali: { k: 1 }, m_ug: { k: 2 } })); assert.ok(!b.oku('ug', 'oylar/ABCD/1')); assert.ok(gir(b));
  assert.ok(b.oku('ug', 'gizli/ABCD/m_ug')); assert.ok(!b.oku('ug', 'gizli/ABCD/ali')); assert.ok(!b.oku('ug', 'gizli/ABCD')); assert.ok(!b.yaz('ug', 'gizli/ABCD/ali', { k: 3 }));
  assert.ok(b.yaz('ug', 'oylar/ABCD/1/m_ug', 'ali')); assert.ok(!b.yaz('ug', 'oylar/ABCD/1/ali', 'x')); assert.ok(b.oku('ug', 'oylar/ABCD/1')); assert.ok(!b.oku('ux', 'oylar/ABCD/1')); assert.ok(!b.yaz('ux', 'oylar/ABCD/1/m_ux', 'ali'), 'odada olmayan oy veremez');
  for (const p of ['coin', 'sohbet', 'cevrimici', 'kmasa', 'oyunsonu']) assert.ok(!b.oku('ug', p), p);
});
test('kart oyunu: misafir kendi elini görür, rakibinkini göremez', () => {
  const b = new Benzetim(K, { uyeler: { ali: { ad: 'Ali' } }, uidler: { ua: 'ali' } }); const y = (u, p, v) => b.yaz(u, p, v);
  for (const oyun of ['pisti', 'batak', 'yuzbir', 'tombala', 'penalti', 'lingo', 'kelimeislem']) assert.ok(y('ua', `mmasa/${oyun}`, { oyun, bahis: 0, sure: 60, kurucu: 'ali', ad: 'Ali', ek: 1, z: S, oturan: { ua: true }, oyuncu: { 0: { u: 'ali', z: S, ad: 'Ali' } } }), oyun);
  for (const oyun of ['poker', 'zar', 'antep', 'istif']) assert.ok(!y('ua', 'mmasa/x', { oyun, bahis: 0, sure: 60, kurucu: 'ali', ad: 'Ali', ek: 1, z: S }), oyun);
  assert.ok(y('ug', 'mmasa/pisti/oturan/ug', true)); assert.ok(y('ug', 'mmasa/pisti/oyuncu/1', { u: 'm_ug', z: S, ad: 'Ayşe' })); const deste = { d: 'm_ug', z: S, e: { 0: [1, 2, 3, 4], 1: [5, 6, 7, 8] }, p: [9, 10, 11, 12] };
  assert.ok(!y('ug', 'mkart/pisti/1', deste), 'başlamadan dağıtılmaz'); assert.ok(y('ug', 'mmasa/pisti/basla', { z: S })); assert.ok(!y('ux', 'mkart/pisti/1', { ...deste, d: 'm_ux' })); assert.ok(!y('ug', 'mkart/pisti/1', { ...deste, d: 'ali' })); assert.ok(y('ug', 'mkart/pisti/1', deste)); assert.ok(!y('ua', 'mkart/pisti/1', { ...deste, d: 'ali' }));
  assert.ok(b.oku('ug', 'mkart/pisti/1/z')); assert.ok(b.oku('ug', 'mkart/pisti/1/e/1')); assert.ok(!b.oku('ug', 'mkart/pisti/1/e/0')); assert.ok(b.oku('ua', 'mkart/pisti/1/e/0')); assert.ok(!b.oku('ua', 'mkart/pisti/1/e/1')); assert.ok(!b.oku('ug', 'mkart/pisti/1'));
  assert.ok(!b.oku('ug', 'mkart/pisti/1/p/0')); assert.ok(!y('ux', 'mkacek/pisti/1/0', '*')); assert.ok(!y('ug', 'mkacek/pisti/1/0', 'ali')); assert.ok(y('ug', 'mkacek/pisti/1/0', 'm_ug')); assert.ok(b.oku('ug', 'mkart/pisti/1/p/0')); assert.ok(!b.oku('ua', 'mkart/pisti/1/p/0'));
  assert.ok(!y('ug', 'macik/pisti/1/p/0', 10)); assert.ok(y('ug', 'macik/pisti/1/p/0', 9)); assert.ok(!y('ug', 'macik/pisti/1/e/0/0', 1)); assert.ok(!y('ug', 'macik/pisti/1/e/1/0', 6)); assert.ok(y('ug', 'macik/pisti/1/e/1/0', 5)); assert.ok(b.oku('ua', 'macik/pisti'));
});
test('sıralama kaydı: misafir yazılmaz, en az iki üye yoksa kayıt olmaz', () => {
  assert.ok(misafirMi('m_abc')); assert.ok(!misafirMi('mehmet')); const k = (...l) => ({ o: 'kapis', y: 'ali', k: Object.fromEntries(l.map((u, i) => [u, { g: i ? 0 : 1 }])) });
  assert.deepEqual(uyeKaydi(k('ali', 'm_x', 'can')), k('ali', 'can')); assert.equal(uyeKaydi(k('ali', 'm_x')), null); assert.deepEqual(uyeKaydi(k('ali', 'can')), k('ali', 'can')); assert.equal(uyeKaydi({ ...k('ali', 'can'), y: 'm_x' }), null);
});
test('sonucu yazacak telefon: kurucu yoksa önce bağlı üye, sonra misafir', () => {
  const p = (katilma, cevrimici = true) => ({ ad: 'x', katilma, cevrimici }); assert.equal(yonetenKim({ kurucu: 'ali', oyuncular: { ali: p(1, false), m_x: p(2), can: p(3) } }), 'can'); assert.equal(yonetenKim({ kurucu: 'ali', oyuncular: { ali: p(1, false), m_x: p(2) } }), 'm_x'); assert.equal(yonetenKim({ kurucu: 'ali', oyuncular: { ali: p(1), can: p(0) } }), 'ali');
});
