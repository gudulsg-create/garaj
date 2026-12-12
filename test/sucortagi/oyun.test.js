import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SURELER, ayarHatasi, yeniOyun, kotuMu, ortaklar, turBaslat, kalanSure, esitlik, idam, geriAl, kazananBul, cezaEkibi } from '../../src/oyunlar/sucortagi/oyun.js';

const adlar = (n) => Array.from({ length: n }, (_, i) => `O${i + 1}`);
const sayi = (o, rol) => o.oyuncular.filter((p) => p.rol === rol).length;
const idx = (o, rol) => o.oyuncular.findIndex((p) => p.rol === rol);
const hepsi = (o, rol) => o.oyuncular.map((p, i) => (p.rol === rol ? i : -1)).filter((i) => i >= 0);

test('SURELER dakika seçenekleri', () => assert.deepEqual(SURELER, [1, 2, 3, 5]));

test('ayarHatasi geçersiz kurulumları yakalar', () => {
  assert.equal(ayarHatasi({ adlar: adlar(5), hirsiz: 1, azmettirici: 1 }), null);
  assert.match(ayarHatasi({ adlar: adlar(4), hirsiz: 1, azmettirici: 1 }), /5/);
  assert.match(ayarHatasi({ adlar: adlar(17), hirsiz: 1, azmettirici: 1 }), /16/);
  assert.match(ayarHatasi({ adlar: adlar(6), hirsiz: 0, azmettirici: 1 }), /hırsız/i);
  assert.match(ayarHatasi({ adlar: adlar(6), hirsiz: 2, azmettirici: 1 }), /masum/i); // 3 kötü – 3 masum
  assert.match(ayarHatasi({ adlar: ['A', 'B', 'C', 'D', ' '], hirsiz: 1, azmettirici: 1 }), /ad/i);
  assert.match(ayarHatasi({ adlar: ['A', 'a', 'C', 'D', 'E'], hirsiz: 1, azmettirici: 1 }), /farklı/i);
  assert.throws(() => yeniOyun({ adlar: adlar(4) }), /5/);
});

test('yeniOyun rolleri doğru sayıda dağıtır', () => {
  const o = yeniOyun({ adlar: adlar(7), hirsiz: 2, azmettirici: 1, sure: 2 });
  assert.equal(sayi(o, 'hirsiz'), 2);
  assert.equal(sayi(o, 'azmettirici'), 1);
  assert.equal(sayi(o, 'hakim'), 1);
  assert.equal(sayi(o, 'cellat'), 1);
  assert.equal(sayi(o, 'koylu'), 2);
  assert.deepEqual(o.oyuncular.map((p) => p.ad), adlar(7));
  assert.ok(o.oyuncular.every((p) => p.canli));
  assert.equal(o.ayar.sure, 2);
  assert.equal(o.tur, 1);
  assert.equal(o.kazanan, null);
  assert.ok(kotuMu('hirsiz') && kotuMu('azmettirici') && !kotuMu('hakim') && !kotuMu('koylu'));
});

test('ortaklar sadece kötülere diğer kötüleri gösterir', () => {
  const o = yeniOyun({ adlar: adlar(8), hirsiz: 2, azmettirici: 1 });
  const k = [...hepsi(o, 'hirsiz'), ...hepsi(o, 'azmettirici')];
  assert.deepEqual(ortaklar(o, k[0]).sort(), k.slice(1).map((i) => o.oyuncular[i].ad).sort());
  assert.deepEqual(ortaklar(o, idx(o, 'hakim')), []);
});

test('idam ve kazanma: 2 kötü–2 masum sürer, 2–1 kötüler kazanır', () => {
  let o = yeniOyun({ adlar: adlar(5), hirsiz: 1, azmettirici: 1 });
  o = idam(o, idx(o, 'koylu'));
  assert.equal(o.kazanan, null);
  assert.equal(o.tur, 2);
  o = idam(o, idx(o, 'hakim'));
  assert.equal(o.kazanan, 'kotu');
});

test('bütün kötüler ölünce masumlar kazanır', () => {
  let o = yeniOyun({ adlar: adlar(6), hirsiz: 1, azmettirici: 1 });
  o = idam(o, idx(o, 'hirsiz'));
  assert.equal(o.kazanan, null);
  o = idam(o, idx(o, 'azmettirici'));
  assert.equal(o.kazanan, 'masum');
  assert.throws(() => idam(o, idx(o, 'koylu')), /bitti/i);
});

test('idam ölüyü reddeder, yeni nesne döner', () => {
  const o = yeniOyun({ adlar: adlar(6) });
  const o2 = idam(o, 0);
  assert.equal(o.oyuncular[0].canli, true);
  assert.throws(() => idam(o2, 0), /ölü|canlı/i);
});

test('eşitlik: adaylar dışı ve ölü aday reddedilir, tekrar daraltılabilir', () => {
  let o = turBaslat(yeniOyun({ adlar: adlar(7) }), 0);
  assert.throws(() => esitlik(o, [1], 0), /2/);
  o = idam(o, 6);
  assert.throws(() => esitlik(o, [1, 6], 0), /canlı/i);
  o = esitlik(o, [0, 1, 2], 1000);
  assert.deepEqual(o.adaylar, [0, 1, 2]);
  assert.equal(o.bitis, 61000);
  assert.throws(() => esitlik(o, [0, 3], 0), /aday/i);
  o = esitlik(o, [0, 1], 0);
  assert.throws(() => idam(o, 2), /aday/i);
  o = idam(o, 1);
  assert.equal(o.adaylar, null);
  assert.equal(o.bitis, null);
});

test('turBaslat ve kalanSure', () => {
  const o = turBaslat(yeniOyun({ adlar: adlar(5), sure: 3 }), 10_000);
  assert.equal(o.bitis, 190_000);
  assert.equal(kalanSure(o, 10_000), 180);
  assert.equal(kalanSure(o, 189_500), 1);
  assert.equal(kalanSure(o, 500_000), 0);
  assert.equal(kalanSure({ ...o, bitis: null }, 0), 0);
});

test('geriAl bitmiş oyunu da geri açar', () => {
  let o = yeniOyun({ adlar: adlar(5) });
  const h = idx(o, 'hirsiz'); const a = idx(o, 'azmettirici');
  o = idam(idam(o, h), a);
  assert.equal(o.kazanan, 'masum');
  o = geriAl(o);
  assert.equal(o.kazanan, null);
  assert.equal(o.oyuncular[a].canli, true);
  assert.equal(o.tur, 2);
  assert.throws(() => geriAl(geriAl(o)), /geri/i);
});

test('cezaEkibi kazanana göre, azmettirici yoksa hırsızlar uygular', () => {
  let o = yeniOyun({ adlar: adlar(6) });
  const ad = (r) => o.oyuncular[idx(o, r)].ad;
  assert.throws(() => cezaEkibi(o), /bitmedi/i);
  let m = idam(idam(o, idx(o, 'hirsiz')), idx(o, 'azmettirici'));
  assert.deepEqual(cezaEkibi(m), { karar: [ad('hakim')], uygulayan: [ad('cellat')] });
  const k = idam(idam(o, idx(o, 'koylu')), idx(o, 'hakim'));
  const k2 = idam(k, idx(o, 'cellat'));
  assert.deepEqual(cezaEkibi(k2), { karar: [ad('hirsiz')], uygulayan: [ad('azmettirici')] });
  o = yeniOyun({ adlar: adlar(5), hirsiz: 1, azmettirici: 0 });
  m = o;
  while (!m.kazanan) m = idam(m, m.oyuncular.findIndex((p) => p.canli && !kotuMu(p.rol)));
  assert.equal(m.kazanan, 'kotu');
  const hn = o.oyuncular[idx(o, 'hirsiz')].ad;
  assert.deepEqual(cezaEkibi(m), { karar: [hn], uygulayan: [hn] });
});

test('kazananBul doğrudan', () => {
  const o = yeniOyun({ adlar: adlar(5) });
  assert.equal(kazananBul(o), null);
});
