import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SORU_SAYILARI, SURE, yeniMac, soruBaslat, cevapla, sonraki, kalanSure, siradakiSoru } from '../../src/oyunlar/yarisma/oyun.js';

const soru = (i, kategori = 'Spor') => ({ kategori, soru: `Soru ${i}?`, dogru: `D${i}`, yanlis: [`Y${i}a`, `Y${i}b`, `Y${i}c`] });
const BANKA = Array.from({ length: 50 }, (_, i) => soru(i, i % 2 ? 'Spor' : 'Müzik'));
const mac = (ek = {}) => yeniMac({ takimlar: ['Mavi', 'Kırmızı'], soruSayisi: 20, sorular: BANKA, ...ek });
const dogruIdx = (m) => siradakiSoru(m).dogruIdx;
const yanlisIdx = (m) => (dogruIdx(m) + 1) % 4;

test('sabitler', () => {
  assert.deepEqual(SORU_SAYILARI, [20, 30, 40]);
  assert.equal(SURE, 20);
});

test('yeniMac doğrulama', () => {
  assert.throws(() => yeniMac({ takimlar: ['A'], soruSayisi: 20, sorular: BANKA }), /2/);
  assert.throws(() => yeniMac({ takimlar: ['A', 'B', 'C', 'D', 'E'], soruSayisi: 20, sorular: BANKA }), /4/);
  assert.throws(() => yeniMac({ takimlar: ['A', 'a'], soruSayisi: 20, sorular: BANKA }), /farklı/i);
  assert.throws(() => yeniMac({ takimlar: ['A', ' '], soruSayisi: 20, sorular: BANKA }), /ad/i);
  assert.throws(() => yeniMac({ takimlar: ['A', 'B'], soruSayisi: 25, sorular: BANKA }), /20, 30/);
  assert.throws(() => yeniMac({ takimlar: ['A', 'B'], soruSayisi: 20, sorular: BANKA.slice(0, 4) }), /soru/i);
});

test('yeniMac soru sayısı kadar soru seçer, şıkları karıştırır, az soru varsa hepsini alır', () => {
  const m = mac();
  assert.equal(m.sorular.length, 20);
  for (const s of m.sorular) {
    assert.equal(s.secenekler.length, 4);
    assert.equal(new Set(s.secenekler).size, 4);
    assert.match(s.secenekler[s.dogruIdx], /^D\d+$/);
  }
  assert.equal(new Set(m.sorular.map((s) => s.soru)).size, 20);
  assert.equal(yeniMac({ takimlar: ['A', 'B'], soruSayisi: 40, sorular: BANKA.slice(0, 12) }).sorular.length, 12);
  assert.equal(m.asama, 'hazir');
  assert.deepEqual(m.takimlar.map((t) => t.puan), [0, 0]);
});

test('doğru cevap +1, kategori sayılır, sıradaki takım değişir', () => {
  let m = soruBaslat(mac(), 0);
  assert.equal(m.asama, 'cevap');
  assert.equal(m.cevaplayan, 0);
  assert.equal(m.bitis, 20_000);
  const kat = siradakiSoru(m).kategori;
  m = cevapla(m, dogruIdx(m), 1000);
  assert.equal(m.asama, 'sonuc');
  assert.equal(m.takimlar[0].puan, 1);
  assert.equal(m.takimlar[0].kategoriler[kat], 1);
  assert.deepEqual(m.son, { takim: 0, dogru: true, calma: false, secilen: siradakiSoru(m).dogruIdx });
  m = soruBaslat(sonraki(m), 2000);
  assert.equal(m.cevaplayan, 1);
});

test('yanlışta rakip çalar; çalan doğruysa +1', () => {
  let m = soruBaslat(mac(), 0);
  const y = yanlisIdx(m);
  m = cevapla(m, y, 5000);
  assert.equal(m.asama, 'calma');
  assert.equal(m.cevaplayan, 1);
  assert.equal(m.bitis, 25_000);
  assert.deepEqual(m.elenen, [y]);
  assert.throws(() => cevapla(m, y, 6000), /elendi/i);
  m = cevapla(m, dogruIdx(m), 6000);
  assert.equal(m.takimlar[1].puan, 1);
  assert.equal(m.takimlar[0].puan, 0);
  assert.equal(m.son.calma, true);
});

test('çalma da yanlışsa veya süre biterse kimse puan almaz', () => {
  let m = soruBaslat(mac(), 0);
  m = cevapla(m, null, 20_000); // süre doldu
  assert.equal(m.asama, 'calma');
  m = cevapla(m, null, 40_000); // çalan pas
  assert.equal(m.asama, 'sonuc');
  assert.equal(m.son.dogru, false);
  assert.deepEqual(m.takimlar.map((t) => t.puan), [0, 0]);
  assert.throws(() => cevapla(m, 0, 0), /soru/i);
});

test('3 takımda çalma hakkı sıradaki takımdan sonrakine geçer', () => {
  let m = soruBaslat(yeniMac({ takimlar: ['A', 'B', 'C'], soruSayisi: 20, sorular: BANKA }), 0);
  m = soruBaslat(sonraki(cevapla(m, dogruIdx(m), 0)), 0);
  m = soruBaslat(sonraki(cevapla(m, dogruIdx(m), 0)), 0);
  assert.equal(m.cevaplayan, 2);
  m = cevapla(m, yanlisIdx(m), 0);
  assert.equal(m.cevaplayan, 0);
});

test('sorular bitince kazanan belirlenir, beraberlikte hepsi', () => {
  let m = yeniMac({ takimlar: ['A', 'B'], soruSayisi: 20, sorular: BANKA.slice(0, 6) });
  for (let i = 0; i < 6; i++) {
    m = soruBaslat(m, 0);
    m = cevapla(m, i < 4 ? dogruIdx(m) : null, 0);
    if (m.asama === 'calma') m = cevapla(m, null, 0);
    m = sonraki(m);
  }
  assert.equal(m.asama, 'bitti');
  assert.deepEqual(m.kazanan, ['A', 'B']);
  assert.throws(() => soruBaslat(m, 0), /bitti/i);
});

test('kalanSure', () => {
  const m = soruBaslat(mac(), 1000);
  assert.equal(kalanSure(m, 1000), 20);
  assert.equal(kalanSure(m, 20_500), 1);
  assert.equal(kalanSure(m, 99_000), 0);
});

test('aynı gruptaki sorulardan bir maçta en fazla biri çıkar', () => {
  const banka = [...BANKA.slice(0, 30), { ...soru(100), grup: 'g' }, { ...soru(101), grup: 'g' }, { ...soru(102), grup: 'g' }];
  for (let k = 0; k < 20; k++) {
    const m = yeniMac({ takimlar: ['A', 'B'], soruSayisi: 40, sorular: banka });
    assert.ok(m.sorular.filter((s) => /^Soru 10[012]\?$/.test(s.soru)).length <= 1);
  }
});

test('soru sayısı takım sayısının katına yuvarlanır: herkes eşit soru alır', () => {
  assert.equal(yeniMac({ takimlar: ['A', 'B', 'C'], soruSayisi: 20, sorular: BANKA }).sorular.length, 18);
  assert.equal(yeniMac({ takimlar: ['A', 'B', 'C', 'D'], soruSayisi: 30, sorular: BANKA }).sorular.length, 28);
  assert.equal(yeniMac({ takimlar: ['A', 'B', 'C'], soruSayisi: 40, sorular: BANKA.slice(0, 17) }).sorular.length, 15);
});
