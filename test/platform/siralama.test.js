import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kursuAyir, sirala, siralamaBolumleri, ligSirasi, sayilirMi, LIG_PUAN, kisiKarnesi, odaMaclari, sucKaydi, kelimeKaydi, kapisKaydi, yarisKaydi, kafaTopuKaydi, dovusKaydi } from '../../src/platform/siralama-mantik.js';
import { Benzetim } from './kural-benzetim.js';

const U = { a: { ad: 'Ali' }, b: { ad: 'Bora' }, c: { ad: 'Cem' }, d: { ad: 'Deniz' } };
const bos = { uyeler: U, masalar: {}, kmasalar: {}, turnuva: {}, defter: { masa: {}, kasa: {}, kupon: {}, seri: {}, uye: () => ({ bakiye: 1000 }) } };
const masa = (oyun, k, u, kazanan, z, bahis = 100, ek = {}) => ({ oyun, bahis, kurucu: k, katilim: { uye: u, zaman: z - 5 }, sonuc: { kazanan, zaman: z }, ...ek });
const bul = (l, id) => l.find((x) => x.id === id); const olcut = (b, id) => b.olcutler.find((x) => x.id === id)?.liste.map((x) => [x.u, x.v, x.sira]);

test('Sıra: eşitler aynı sırayı paylaşır, sonraki sıra atlanır; süre küçükten büyüğe dizilir', () => {
  assert.deepEqual(sirala([['a', 5], ['b', 9], ['c', 5], ['d', 1]]).map((x) => [x.u, x.sira]), [['b', 1], ['a', 2], ['c', 2], ['d', 4]]);
  assert.deepEqual(sirala([['a', 5], ['b', 9]], { artan: true }).map((x) => x.u), ['a', 'b']);
  assert.deepEqual(sirala([['a', null], ['b', NaN], ['c', 0]]).map((x) => x.u), ['c']);
});
test('Salon oyunu: galibiyet, yüzde, seri, oynanan ve net coin ayrı ayrı sıralanır', () => {
  const masalar = { 1: masa('dama', 'a', 'b', 'a', 10), 2: masa('dama', 'a', 'b', 'a', 20), 3: masa('dama', 'b', 'a', 'b', 30), 4: masa('dama', 'a', 'c', 'berabere', 40), 5: masa('tavla', 'c', 'a', 'c', 50), 6: masa('dama', 'yok', 'b', 'yok', 60) };
  const b = siralamaBolumleri({ ...bos, masalar, defter: { ...bos.defter, masa: { 1: true, 2: true, 3: true, 4: true, 5: false } } }); const d = bul(b, 'dama');
  assert.deepEqual(olcut(d, 'galibiyet'), [['a', 2, 1], ['b', 1, 2]]); assert.deepEqual(olcut(d, 'yuzde'), [['a', 50, 1], ['b', 25, 2]], 'üç oyunu olmayan yüzdeye girmez');
  assert.deepEqual(olcut(d, 'seri'), [['a', 2, 1]]); assert.deepEqual(olcut(d, 'coin'), [['a', 100, 1], ['c', 0, 2], ['b', -100, 3]]);
  assert.deepEqual(olcut(d, 'oynanan').slice(0, 2), [['a', 4, 1], ['b', 4, 1]]); assert.equal(bul(b, 'tavla').olcutler.some((o) => o.id === 'coin'), false, 'coini geçersiz masa coine sayılmaz');
  assert.ok(b.every((x) => x.olcutler.every((o) => o.liste.every((y) => U[y.u]))), 'üye olmayan sıralanmaz');
});
test('Çok kişilik masa: ortak kazananlar ve pay sayılır', () => {
  const kmasalar = { k: { oyun: 'pisti', bahis: 50, oyuncu: { 0: { u: 'a' }, 1: { u: 'b' } }, basla: { z: 1 }, sonuc: { kz: '1', pay: { b: 100 }, z: 9 } } }; const b = bul(siralamaBolumleri({ ...bos, kmasalar, defter: { ...bos.defter, masa: { k: true } } }), 'pisti');
  assert.deepEqual(olcut(b, 'galibiyet'), [['b', 1, 1]]); assert.deepEqual(olcut(b, 'coin'), [['b', 50, 1], ['a', -50, 2]]);
});
test('Tek kişilik oyun: rekor, oyun sayısı, toplam ve ortalama', () => {
  const b = bul(siralamaBolumleri({ ...bos, skor: { ucus: { a: { p: 30, z: 2 }, b: { p: 44, z: 3 } } }, tekil: { ucus: { a: { n: 4, t: 80 }, b: { n: 2, t: 50 } } } }), 'ucankafa');
  assert.deepEqual(olcut(b, 'rekor'), [['b', 44, 1], ['a', 30, 2]]); assert.deepEqual(olcut(b, 'oynanan'), [['a', 4, 1], ['b', 2, 2]]); assert.deepEqual(olcut(b, 'toplam'), [['a', 80, 1], ['b', 50, 2]]); assert.deepEqual(olcut(b, 'ortalama'), [['a', 20, 1]], 'ortalama üç oyundan sonra');
});
test('Uçuş: net kazanç, en yüksek çarpan, en büyük kazanç; süren uçuş sayılmaz', () => {
  const kasa = { a: { 1: { o: 'gp', bahis: 100, odeme: 250, bitti: true }, 2: { o: 'gp', bahis: 100, odeme: 0, bitti: true }, 3: { o: 'gp', bahis: 500, odeme: 0, bitti: false } }, b: { 1: { o: 'gp', bahis: 10, odeme: 90, bitti: true } } };
  const b = bul(siralamaBolumleri({ ...bos, defter: { ...bos.defter, kasa } }), 'gece');
  assert.deepEqual(olcut(b, 'net'), [['b', 80, 1], ['a', 50, 2]]); assert.deepEqual(olcut(b, 'carpan'), [['b', 9, 1], ['a', 2.5, 2]]); assert.deepEqual(olcut(b, 'buyuk'), [['a', 150, 1], ['b', 80, 2]]); assert.deepEqual(olcut(b, 'oynanan'), [['a', 2, 1], ['b', 1, 2]]);
});
test('Oda oyunları kalıcı kayıttan sayılır; rol ve süre ölçütleri çıkar', () => {
  const sonuc = { x1: { o: 'sucortagi', z: 5, y: 'a', k: { a: { g: 1, r: 1 }, b: { g: 0, r: 0 }, c: { g: 0, r: 0 } } }, x2: { o: 'kacak', z: 9, y: 'a', m: 1500, k: { a: { g: 0, p: 61000 }, b: { g: 1, p: 58000 }, c: { g: 0 } } }, x3: { o: 'kacak', z: 12, y: 'a', m: 1500, k: { a: { g: 1, p: 57000 }, b: { g: 0, p: 59000 } } } };
  assert.deepEqual(odaMaclari(sonuc).find((x) => x.id === 'x1'), { id: 'x1', oyun: 'sucortagi', z: 5, kim: ['a', 'b', 'c'], kazanan: ['a'] });
  const b = siralamaBolumleri({ ...bos, sonuc }); assert.deepEqual(olcut(bul(b, 'sucortagi'), 'kotu'), [['a', 1, 1]]); assert.deepEqual(olcut(bul(b, 'kacak'), 'sure1500'), [['a', 57000, 1], ['b', 58000, 2]]); assert.deepEqual(olcut(bul(b, 'kacak'), 'galibiyet'), [['a', 1, 1], ['b', 1, 1]]);
});
test('Kafa Topu: galibiyet ve gol sıralanır, beraberlik kimseye yazılmaz, kural kabul eder', () => {
  const z = Date.now(); const l = [kafaTopuKaydi(['a', 'b'], 'a', [4, 2], 'a'), kafaTopuKaydi(['a', 'c'], 'c', [1, 3], 'a'), kafaTopuKaydi(['c', 'b'], 'berabere', [2, 2], 'a'), kafaTopuKaydi(['a', 'b'], 'a', [3, 0], 'a')]; assert.deepEqual(l[0].k, { a: { g: 1, p: 4 }, b: { g: 0, p: 2 } });
  const b = bul(siralamaBolumleri({ ...bos, sonuc: Object.fromEntries(l.map((x, i) => [i, { ...x, z: z + i }])) }), 'kafatopu'); assert.deepEqual(olcut(b, 'galibiyet'), [['a', 2, 1], ['c', 1, 2]]); assert.deepEqual(olcut(b, 'gol'), [['a', 8, 1], ['c', 5, 2], ['b', 4, 3]]);
  const d = kur(); assert.ok(d.yaz('ua', 'oyunsonu/ABCD-1', { ...l[0], z })); assert.equal(d.yaz('ub', 'oyunsonu/ABCD-2', { ...l[0], z }), false);
});
test('Garaj Dövüşü: galibiyet ve aldığı raund sıralanır; oynanmamış dövüş kayda girmez, kural kabul eder', () => {
  const z = Date.now(); const l = [dovusKaydi(['a', 'b'], 'a', [2, 1], 'a'), dovusKaydi(['a', 'c'], 'c', [0, 2], 'c'), dovusKaydi(['a', 'b'], 'a', [1, 0], 'a')]; assert.deepEqual(l[0], { o: 'dovus', y: 'a', k: { a: { g: 1, p: 2 }, b: { g: 0, p: 1 } } });
  assert.equal(dovusKaydi(['a', 'b'], 'berabere', [0, 0], 'a'), null, 'sürüm uyuşmazlığı ya da iki tarafın kopması'); assert.equal(dovusKaydi(['a', 'b'], 'berabere', [1, 1], 'a'), null, 'üç raundun sonunda berabere'); assert.equal(dovusKaydi(['a', 'b'], undefined, [0, 0], 'a'), null);
  const b = bul(siralamaBolumleri({ ...bos, sonuc: Object.fromEntries(l.map((x, i) => [i, { ...x, z: z + i }])) }), 'dovus'); assert.equal(b.ad, 'Garaj Dövüşü'); assert.deepEqual(olcut(b, 'galibiyet'), [['a', 2, 1], ['c', 1, 2]]); assert.deepEqual(olcut(b, 'raund'), [['a', 3, 1], ['c', 2, 2], ['b', 1, 3]]);
  const d = kur(); assert.ok(d.yaz('ua', 'oyunsonu/ABCD-1', { ...l[0], z })); assert.equal(d.yaz('ub', 'oyunsonu/ABCD-1', { ...l[0], y: 'b', z }), false, 'iki telefon da yazar, ilki kalır');
});
const rekor = (h) => Object.fromEntries(Object.entries(h).map(([u, p]) => [u, { p, z: 1 }])); const ozet = (l) => l.map((x) => [x.u, x.puan, x.sira]);
test('Oyun puanı: her oyunda ilk 10 kişi 25-18-15-12-10-8-6-4-2-1 alır, eşitler aynı puanı alır', () => {
  assert.deepEqual(LIG_PUAN, [25, 18, 15, 12, 10, 8, 6, 4, 2, 1]);
  const kim = Array.from({ length: 12 }, (_, i) => `u${String(i).padStart(2, '0')}`); const uyeler = Object.fromEntries(kim.map((u) => [u, { ad: u }])); const l = ligSirasi(siralamaBolumleri({ ...bos, uyeler, skor: { ucus: rekor(Object.fromEntries(kim.map((u, i) => [u, 100 - i]))) } }), kim);
  assert.deepEqual(l.map((x) => x.puan), [25, 18, 15, 12, 10, 8, 6, 4, 2, 1, 0, 0]); assert.equal(l.length, 12, 'puansız üye de listede');
  assert.deepEqual(ozet(ligSirasi(siralamaBolumleri({ ...bos, skor: { ucus: rekor({ a: 9, b: 9, c: 5 }) } }), Object.keys(U))), [['a', 25, 1], ['b', 25, 1], ['c', 15, 3], ['d', 0, 4]]);
});
test('Oyun puanı: 3 kişinin oynamadığı oyun ve uçuşlar sayılmaz; yenilen de oynamış sayılır', () => {
  const kasa = Object.fromEntries(['a', 'b', 'c'].map((u, i) => [u, { 1: { o: 'gp', bahis: 10, odeme: 90 + i, bitti: true } }]));
  const b = siralamaBolumleri({ ...bos, defter: { ...bos.defter, kasa }, skor: { teker: rekor({ a: 7, b: 6 }), ucus: rekor({ c: 3, b: 2, a: 1 }) }, masalar: { 1: masa('dama', 'd', 'a', 'd', 10), 2: masa('dama', 'd', 'b', 'd', 20) } });
  assert.deepEqual(['gece', 'teker', 'ucankafa', 'dama', 'genel'].map((id) => sayilirMi(bul(b, id))), [false, false, true, true, false]);
  assert.deepEqual(ozet(ligSirasi(b, Object.keys(U))), [['d', 25, 1], ['c', 25, 2], ['b', 18, 3], ['a', 15, 4]], 'd ile c puanda eşit, galibiyeti olan d öne geçer');
});
test('Oyun puanı eşitse önce birinciliği, sonra galibiyeti çok olan öne geçer', () => {
  const uyeler = Object.fromEntries('abcdefgh'.split('').map((u) => [u, { ad: u }])); // a: 25 + 0 + 0; b: 10 + 15
  const l = ligSirasi(siralamaBolumleri({ ...bos, uyeler, skor: { ucus: rekor({ a: 9, c: 8, d: 7, e: 6, b: 5 }), teker: rekor({ c: 9, d: 8, b: 7 }) } }), Object.keys(uyeler)); const x = (u) => l.find((y) => y.u === u);
  assert.equal(x('a').puan, 25); assert.equal(x('b').puan, 25); assert.ok(x('a').sira < x('b').sira); assert.deepEqual([x('c').altin, x('c').gumus, x('d').gumus, x('d').bronz], [1, 1, 1, 1]);
});
test('Kimsenin kazanmadığı oyun puan vermez', () => {
  const masalar = { 1: masa('dama', 'a', 'b', 'berabere', 10), 2: masa('dama', 'a', 'c', 'berabere', 20), 3: masa('dama', 'b', 'c', 'berabere', 30) }; const b = siralamaBolumleri({ ...bos, masalar });
  assert.equal(sayilirMi(bul(b, 'dama')), false); assert.ok(ligSirasi(b, Object.keys(U)).every((x) => x.puan === 0));
});
test('Kişi karnesi her oyundan aldığı puanı da verir', () => {
  const b = siralamaBolumleri({ ...bos, skor: { ucus: rekor({ a: 9, b: 5, c: 3, d: 1 }), teker: rekor({ d: 4 }) } });
  assert.deepEqual(kisiKarnesi(b, 'd').map((x) => [x.id, x.sira, x.kisi, x.puan]), [['teker', 1, 1, 0], ['ucankafa', 4, 4, 12]]);
});
test('Hiç kayıt yokken boş döner, bozulmaz', () => { const b = siralamaBolumleri({ uyeler: U }); assert.ok(b.every((x) => x.olcutler.every((o) => o.liste.length))); assert.deepEqual(ligSirasi(siralamaBolumleri({ uyeler: {} })), []); assert.deepEqual(ozet(ligSirasi(b, ['b', 'a'])), [['a', 0, 1], ['b', 0, 1]]); });

const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' };
const kur = () => new Benzetim(K, { uyeler: { a: { ad: 'A' }, b: { ad: 'B' } }, uidler: { ua: 'a', ub: 'b' } });
test('Kayıt biçimleri kurallardan geçer; kayıt değişmez ve silinmez', () => {
  const d = kur(); const z = Date.now();
  const suc = sucKaydi({ no: 7, kazanan: 'masum', sonuc: { roller: { a: { rol: 'azmettirici' }, b: { rol: 'cellat' } } } }, 'sucortagi', 'a'); assert.deepEqual(suc.k, { a: { g: 0, r: 1 }, b: { g: 1, r: 0 } });
  const kel = kelimeKaydi({ no: 7, kazanan: 'imposter', sonuc: { roller: { a: { imposter: true }, b: { imposter: false } } } }, 'kimfarkli', 'a'); assert.deepEqual(kel.k, { a: { g: 1, r: 1 }, b: { g: 0, r: 0 } });
  const kap = kapisKaydi({ ekran: 'skor', no: 7, sonuc: [{ id: 'a', toplam: 410 }, { id: 'b', toplam: 390 }], kazananlar: ['a'] }, 'a'); assert.deepEqual(kap.k, { a: { g: 1, p: 410 }, b: { g: 0, p: 390 } });
  const yar = yarisKaydi({ z: 7, metre: 800 }, [{ id: 'b', durum: 'bitti', b: 30500 }, { id: 'a', durum: 'koptu', b: null }], 'a'); assert.deepEqual([yar.k, yar.m], [{ b: { g: 1, p: 30500 }, a: { g: 0 } }, 800]);
  for (const [i, x] of [suc, kel, kap, yar].entries()) assert.ok(d.yaz('ua', `oyunsonu/ABCD-${i}`, { ...x, z }), x.o);
  assert.ok(d.oku('ub', 'oyunsonu')); assert.equal(d.oku('ux', 'oyunsonu'), false); assert.equal(d.yaz('ua', 'oyunsonu/ABCD-0', null), false); assert.equal(d.yaz('ub', 'oyunsonu/ABCD-0', { ...suc, y: 'b', z }), false);
  const hayir = (v, u = 'ua') => assert.equal(d.yaz(u, 'oyunsonu/YENI-1', v), false); hayir({ ...suc, z }, 'ub'); hayir({ ...suc, z }, 'ux'); hayir({ ...suc, z: z + 9e6 }); hayir({ ...suc, o: 'yok', z }); hayir({ ...suc, z, k: { yok: { g: 1 } } }); hayir({ ...suc, z, k: { a: { g: 5 } } }); hayir({ ...suc, z, fazla: 1 });
});
test('Oyun sayacı yalnız kendine ve yalnız artar', () => {
  const d = kur(); assert.ok(d.yaz('ua', 'tekil/ucus/a', { n: 1, t: 30, z: TS })); assert.ok(d.yaz('ua', 'tekil/ucus/a', { n: 3, t: 70, z: TS })); assert.ok(d.oku('ub', 'tekil'));
  for (const [u, p, v] of [['ub', 'tekil/ucus/a', { n: 4, t: 70, z: TS }], ['ua', 'tekil/ucus/a', { n: 3, t: 90, z: TS }], ['ua', 'tekil/ucus/a', { n: 4, t: 10, z: TS }], ['ua', 'tekil/ucus/a', { n: 900, t: 90, z: TS }], ['ua', 'tekil/ucus/a', null], ['ua', 'tekil/yok/a', { n: 1, t: 1, z: TS }]]) assert.equal(d.yaz(u, p, v), false, JSON.stringify(v));
});
test('listede kürsüdekiler tekrar etmez, puansızlar ayrı durur', () => {
  const l = [['a', 1, 60], ['b', 2, 40], ['c', 3, 30], ['d', 3, 30], ['e', 5, 8], ['f', 6, 0], ['g', 6, 0]].map(([u, sira, puan]) => ({ u, sira, puan }));
  const x = kursuAyir(l, true); assert.deepEqual(x.kursu.map((y) => y.u), ['a', 'b', 'c']); assert.deepEqual(x.liste.map((y) => y.u), ['d', 'e']); assert.deepEqual(x.puansiz.map((y) => y.u), ['f', 'g']);
  assert.deepEqual(kursuAyir(l, false).liste.map((y) => y.u), ['a', 'b', 'c', 'd', 'e'], 'kürsü çizilemiyorsa liste baştan başlar');
});
