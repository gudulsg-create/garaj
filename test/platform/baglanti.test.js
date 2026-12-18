import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { israrliDinle, BEKLEMELER } from '../../src/platform/israr.js';
import { yeniUye } from '../../src/platform/hesap.js';
import { Benzetim } from './kural-benzetim.js';

const bosalt = () => new Promise((r) => setImmediate(r));
function sahne(ek = {}) {
  const x = { acilan: [], kapanan: 0, gelen: [], hata: 0, yenilenen: 0, sira: [], t: 0 };
  x.kapat = israrliDinle((al, kes) => { x.acilan.push({ al, kes }); return () => { x.kapanan++; }; }, (v) => x.gelen.push(v), () => { x.hata++; },
    { yenile: async () => { x.yenilenen++; if (ek.yenileBozuk) throw new Error(); }, bekle: (f, ms) => { x.sira.push({ f, ms }); return x.sira.length; }, iptal: () => { x.sira = []; }, saat: () => x.t });
  x.son = () => x.acilan.at(-1); x.ilerle = async () => { const s = x.sira.shift(); s?.f(); await bosalt(); return s?.ms; };
  return x;
}
test('kesilen dinleme oturumu tazeleyip yeniden bağlanır, kullanıcı hata görmez', async () => {
  const x = sahne(); x.son().al(1); x.son().kes(new Error('permission_denied'));
  assert.equal(x.hata, 0); assert.equal(await x.ilerle(), BEKLEMELER[0]); assert.equal(x.yenilenen, 1); x.son().al(2);
  assert.deepEqual(x.gelen, [1, 2]); assert.equal(x.acilan.length, 2); assert.equal(x.hata, 0);
});
test('izin gerçekten yoksa denemeler biter ve hata bir kez bildirilir', async () => {
  const x = sahne({ yenileBozuk: true }); for (let i = 0; i < BEKLEMELER.length; i++) { x.son().kes(); await x.ilerle(); }
  assert.equal(x.hata, 0); x.son().kes(); assert.equal(x.hata, 1); assert.equal(x.sira.length, 0); x.son().kes(); assert.equal(x.hata, 1);
});
test('uzun süre sağlam kalan dinleme deneme hakkını geri kazanır; kapatınca durur', async () => {
  const x = sahne(); for (let i = 0; i < 6; i++) { x.t += 60_000; x.son().kes(); await x.ilerle(); } assert.equal(x.hata, 0);
  x.son().kes(); x.kapat(); await x.ilerle(); assert.equal(x.acilan.length, 7); x.son().al(9); assert.deepEqual(x.gelen, []);
});
test('yeni üye: kimlik addan, sıra sondan; aynı kişi iki kez eklenmez', () => {
  const l = { a: { ad: 'Çağrı Işık', sira: 3 }, b: { ad: 'B C', sira: 17 } };
  assert.deepEqual(yeniUye('  Şükrü   Ünlü ', l), { id: 'sukru-unlu', ad: 'Şükrü Ünlü', sira: 18 });
  assert.equal(yeniUye('İlker Işın', null).id, 'ilker-isin');
  for (const k of ['', 'a', '!!!', 'x'.repeat(41), 'çağrı ışık', 'b c']) assert.throws(() => yeniUye(k, l), undefined, k);
});
test('kural: kişiyi yalnız yönetici ekler; kimse yönetici yapılamaz, kayıt değişmez', () => {
  const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8'));
  const d = new Benzetim(K, { uyeler: { a: { ad: 'Ali', yonetici: true }, b: { ad: 'Can' } }, uidler: { ua: 'a', ub: 'b' } }); const u = (ek = {}) => ({ ad: 'Yeni Kişi', sira: 4, ...ek });
  for (const x of [['ub', 'uyeler/yeni', u()], ['ux', 'uyeler/yeni', u()], [null, 'uyeler/yeni', u()], ['ua', 'uyeler/yeni', u({ yonetici: true })], ['ua', 'uyeler/yeni', { ad: 'Yeni' }], ['ua', 'uyeler/Yeni Kişi', u()], ['ua', 'uyeler/yeni', u({ ad: 'x'.repeat(41) })], ['ua', 'uyeler/b', u()], ['ua', 'uyeler/b', null], ['ua', 'uyeler/b/yonetici', true], ['ub', 'uyeler/b/yonetici', true]]) assert.equal(d.yaz(...x), false, JSON.stringify(x));
  assert.ok(d.yaz('ua', 'uyeler/yeni', u())); assert.ok(d.yaz('ux', 'pinler/yeni', 'x'.repeat(64)));
});
test('kural: coini yalnız yönetici verir, kayıt değişmez ve silinmez', () => {
  const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const d = new Benzetim(K, { uyeler: { a: { ad: 'Ali', yonetici: true }, b: { ad: 'Can' } }, uidler: { ua: 'a', ub: 'b' } });
  const z = { '.sv': 'timestamp' }; const h = (ek = {}) => ({ u: 'b', n: 1000, v: 'a', z, ...ek }); const Y = 'coin/hediye/x1';
  for (const x of [['ub', Y, h({ v: 'b' })], ['ub', Y, h()], [null, Y, h()], ['ua', Y, h({ v: 'b' })], ['ua', Y, h({ n: 10001 })], ['ua', Y, h({ n: 0 })], ['ua', Y, h({ n: 1.5 })], ['ua', Y, h({ u: 'yok' })], ['ua', Y, h({ ek: 1 })], ['ua', Y, h({ z: 5 })]]) assert.equal(d.yaz(...x), false, JSON.stringify(x));
  assert.ok(d.yaz('ua', Y, h())); assert.equal(d.yaz('ua', Y, h({ n: 5 })), false); assert.equal(d.yaz('ua', Y, null), false);
});
