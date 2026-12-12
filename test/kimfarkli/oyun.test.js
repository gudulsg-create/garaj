import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SURELER, ayarHatasi, yeniOyun, ipucuSirasi, oylamayaGec, kalanSure, esitlik, ele, geriAl, kazananBul } from '../../src/oyunlar/kimfarkli/oyun.js';

const adlar = (n) => Array.from({ length: n }, (_, i) => `O${i + 1}`);
const imp = (o) => o.oyuncular.map((p, i) => (p.imposter ? i : -1)).filter((i) => i >= 0);
const masum = (o) => o.oyuncular.map((p, i) => (!p.imposter ? i : -1)).filter((i) => i >= 0);

test('SURELER', () => assert.deepEqual(SURELER, [0, 1, 2, 3]));

test('ayarHatasi', () => {
  assert.equal(ayarHatasi({ adlar: adlar(6) }), null);
  assert.match(ayarHatasi({ adlar: adlar(5) }), /6/);
  assert.match(ayarHatasi({ adlar: adlar(17) }), /16/);
  assert.match(ayarHatasi({ adlar: ['A', 'B', 'C', 'D', 'E', ''] }), /ad/i);
  assert.match(ayarHatasi({ adlar: ['A', 'a', 'C', 'D', 'E', 'F'] }), /farklı/i);
});

test('yeniOyun: 2 imposter aynı yakın kelimeyi, kalanlar ana kelimeyi alır', () => {
  const o = yeniOyun({ adlar: adlar(7), cift: ['Çay', 'Kahve'], sure: 2 });
  assert.equal(imp(o).length, 2);
  const { masum: m, imposter: k } = o.kelimeler;
  assert.deepEqual([m, k].sort(), ['Kahve', 'Çay'].sort());
  for (const p of o.oyuncular) assert.equal(p.kelime, p.imposter ? k : m);
  assert.ok(o.oyuncular.every((p) => p.canli));
  assert.equal(o.tur, 1);
  assert.equal(o.faz, 'ipucu');
  assert.equal(o.ayar.sure, 2);
  assert.throws(() => yeniOyun({ adlar: adlar(6), cift: ['Çay', 'çay'] }), /farklı/i);
  assert.throws(() => yeniOyun({ adlar: adlar(6), cift: ['Çay'] }), /çift/i);
  assert.throws(() => yeniOyun({ adlar: adlar(6), cift: ['A', 'B'], sure: 4 }), /süre/i);
});

test('yeniOyun rastgele ile hangi kelimenin çoğunluğa gittiği değişir', () => {
  const a = yeniOyun({ adlar: adlar(6), cift: ['A', 'B'], rastgele: () => 0.1 });
  const b = yeniOyun({ adlar: adlar(6), cift: ['A', 'B'], rastgele: () => 0.9 });
  assert.notEqual(a.kelimeler.masum, b.kelimeler.masum);
});

test('ipucuSirasi canlıları her tur bir kaydırarak verir', () => {
  let o = yeniOyun({ adlar: adlar(6), cift: ['A', 'B'] });
  assert.deepEqual(ipucuSirasi(o), ['O1', 'O2', 'O3', 'O4', 'O5', 'O6']);
  o = oylamayaGec(o, 0);
  o = ele(o, 1);
  if (o.kazanan) return;
  assert.equal(o.tur, 2);
  assert.deepEqual(ipucuSirasi(o), ['O3', 'O4', 'O5', 'O6', 'O1']);
});

test('oylamayaGec süreli ve süresiz', () => {
  let o = yeniOyun({ adlar: adlar(6), cift: ['A', 'B'], sure: 2 });
  o = oylamayaGec(o, 1000);
  assert.equal(o.faz, 'oylama');
  assert.equal(o.bitis, 121000);
  assert.equal(kalanSure(o, 1000), 120);
  const s = oylamayaGec(yeniOyun({ adlar: adlar(6), cift: ['A', 'B'], sure: 0 }), 1000);
  assert.equal(s.bitis, null);
  assert.equal(kalanSure(s, 1000), null);
});

test('6 kişide (2 imposter) ilk masum elenince 3 masum kalır, imposterlar kazanır', () => {
  let o = oylamayaGec(yeniOyun({ adlar: adlar(6), cift: ['A', 'B'] }), 0);
  o = ele(o, masum(o)[0]);
  assert.equal(o.kazanan, 'imposter');
  assert.throws(() => ele(o, masum(o)[1]), /bitti/i);
});

test('iki imposter elenince masumlar kazanır; ipucu fazına döner', () => {
  let o = oylamayaGec(yeniOyun({ adlar: adlar(7), cift: ['A', 'B'] }), 0);
  const [a, b] = imp(o);
  assert.throws(() => ele(yeniOyun({ adlar: adlar(7), cift: ['A', 'B'] }), a), /oylama/i);
  o = ele(o, a);
  assert.equal(o.kazanan, null);
  assert.equal(o.faz, 'ipucu');
  assert.equal(o.son, a);
  o = ele(oylamayaGec(o, 0), b);
  assert.equal(o.kazanan, 'masum');
  assert.equal(kazananBul(o), 'masum');
});

test('eşitlik: adaylar dışı ve ölü reddedilir', () => {
  let o = oylamayaGec(yeniOyun({ adlar: adlar(8), cift: ['A', 'B'], sure: 1 }), 0);
  assert.throws(() => esitlik(o, [0], 0), /2/);
  o = esitlik(o, [0, 1, 2], 5000);
  assert.equal(o.bitis, 65000);
  assert.throws(() => esitlik(o, [0, 3], 0), /aday/i);
  assert.throws(() => ele(o, 3), /aday/i);
  const s = esitlik(oylamayaGec(yeniOyun({ adlar: adlar(8), cift: ['A', 'B'], sure: 0 }), 0), [0, 1], 0);
  assert.equal(s.bitis, null);
});

test('geriAl son elemeyi geri alır, oylamaya döner', () => {
  let o = oylamayaGec(yeniOyun({ adlar: adlar(6), cift: ['A', 'B'] }), 0);
  const i = masum(o)[0];
  o = geriAl(ele(o, i));
  assert.equal(o.kazanan, null);
  assert.equal(o.oyuncular[i].canli, true);
  assert.equal(o.tur, 1);
  assert.equal(o.faz, 'oylama');
  assert.throws(() => geriAl(o), /geri/i);
});

test('ipucuyaDon tekrar oylamada reddedilir, normal oylamada ipucuna döner', async () => {
  const { ipucuyaDon } = await import('../../src/oyunlar/kimfarkli/oyun.js');
  let o = oylamayaGec(yeniOyun({ adlar: adlar(7), cift: ['A', 'B'], sure: 1 }), 0);
  const d = ipucuyaDon(o);
  assert.equal(d.faz, 'ipucu');
  assert.equal(d.bitis, null);
  o = esitlik(o, [0, 1], 0);
  assert.throws(() => ipucuyaDon(o), /tekrar/i);
});

test('geriAl tekrar oylamadaki adayları geri getirir', () => {
  let o = oylamayaGec(yeniOyun({ adlar: adlar(8), cift: ['A', 'B'] }), 0);
  o = esitlik(o, [2, 5], 0);
  o = geriAl(ele(o, 2));
  assert.deepEqual(o.adaylar, [2, 5]);
  assert.throws(() => ele(o, 3), /aday/i);
});

test('esitlik ipucu fazında reddedilir', () => {
  const o = yeniOyun({ adlar: adlar(6), cift: ['A', 'B'] });
  assert.throws(() => esitlik(o, [0, 1], 0), /oylama/i);
});

test('imposter sayısı 2 veya 3; 3 için en az 7 oyuncu', async () => {
  const { IMPOSTER_SECENEK } = await import('../../src/oyunlar/kimfarkli/oyun.js');
  assert.deepEqual(IMPOSTER_SECENEK, [2, 3]);
  assert.match(ayarHatasi({ adlar: adlar(6), imposter: 3 }), /7/);
  assert.equal(ayarHatasi({ adlar: adlar(7), imposter: 3 }), null);
  assert.match(ayarHatasi({ adlar: adlar(7), imposter: 4 }), /2 veya 3/);
  const o = yeniOyun({ adlar: adlar(9), cift: ['A', 'B'], imposter: 3 });
  assert.equal(imp(o).length, 3);
  assert.equal(o.ayar.imposter, 3);
  assert.equal(imp(yeniOyun({ adlar: adlar(9), cift: ['A', 'B'] })).length, 2, 'varsayılan 2 (eski kayıtlar)');
  assert.throws(() => yeniOyun({ adlar: adlar(6), cift: ['A', 'B'], imposter: 3 }), /7/);
});

test('3 imposter, 7 kişi: bir masum elenince 3-3 olur, imposterlar kazanır', () => {
  let o = oylamayaGec(yeniOyun({ adlar: adlar(7), cift: ['A', 'B'], imposter: 3 }), 0);
  o = ele(o, masum(o)[0]);
  assert.equal(o.kazanan, 'imposter');
});

test('10 kişi, 3 imposter: 3 masum kalınca imposterlar kazanır, önce hepsi yakalanırsa masumlar', () => {
  let o = oylamayaGec(yeniOyun({ adlar: adlar(10), cift: ['A', 'B'], imposter: 3 }), 0);
  const ms = masum(o);
  for (let i = 0; i < 3; i++) { o = oylamayaGec(ele(o, ms[i]), 0); assert.equal(o.kazanan, null); }
  o = ele(o, ms[3]);
  assert.equal(o.kazanan, 'imposter', '3 masum kaldı');
  let p = oylamayaGec(yeniOyun({ adlar: adlar(10), cift: ['A', 'B'], imposter: 3 }), 0);
  for (const i of imp(p)) { p = ele(p, i); if (!p.kazanan) p = oylamayaGec(p, 0); }
  assert.equal(p.kazanan, 'masum');
});

test('2 imposter için en az 6, 3 imposter için en az 7 oyuncu', () => {
  assert.match(ayarHatasi({ adlar: adlar(5), imposter: 2 }), /6/);
  assert.equal(ayarHatasi({ adlar: adlar(6), imposter: 2 }), null);
  assert.equal(ayarHatasi({ adlar: adlar(7), imposter: 3 }), null);
});
