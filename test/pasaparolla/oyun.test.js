import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun, basla, cevapla, durdur, duzelt, kalanSure, siradakiSoru, siralama, say, soruSec, dogruMu, birHarf } from '../../src/oyunlar/pasaparolla/oyun.js';
import { HARFLER, SORULAR } from '../../src/oyunlar/pasaparolla/sorular.js';

const cember = (n = 3) => Array.from({ length: n }, (_, i) => ({ h: 'ABC'[i], c: [`c${i}`], s: `s${i}`, d: null }));
const kur = (adlar = ['Ali', 'Veli'], n = 3) => yeniOyun({ adlar, sure: 120, cemberler: adlar.map(() => cember(n)) });

test('doğruda aynı oyuncu sürer, pasta ve yanlışta sıra geçer', () => {
  let o = basla(kur(), 0);
  o = cevapla(o, 'dogru', 1000); assert.equal(o.sira, 0); assert.equal(o.asama, 'oyun'); assert.equal(siradakiSoru(o).h, 'B');
  o = cevapla(o, 'pas', 3000); assert.equal(o.sira, 1); assert.equal(o.asama, 'hazir'); assert.equal(o.oyuncular[0].kalan, 117000);
  assert.equal(kalanSure(o, 999999), 120000, 'sıra beklerken süre durur');
  o = cevapla(basla(o, 5000), 'yanlis', 6000); assert.equal(o.sira, 0); assert.equal(siradakiSoru(o).h, 'C');
});
test('pas geçilen harfe çember dönünce yeniden gelinir', () => {
  let o = basla(kur(['Tek']), 0);
  o = cevapla(o, 'pas', 1); assert.equal(o.asama, 'oyun', 'tek kişide süre durmaz');
  o = cevapla(o, 'dogru', 2); o = cevapla(o, 'yanlis', 3); assert.equal(siradakiSoru(o).h, 'A');
  o = cevapla(o, 'pas', 4); assert.equal(siradakiSoru(o).h, 'A');
  o = cevapla(o, 'dogru', 5); assert.equal(o.asama, 'bitti'); assert.equal(say(o.oyuncular[0], 'dogru'), 2);
});
test('süre dolunca o oyuncu biter, öbürü tek başına durmadan oynar', () => {
  let o = basla(kur(), 0);
  o = cevapla(o, 'dogru', 120000); assert.equal(o.son.sonuc, 'sure'); assert.equal(say(o.oyuncular[0], 'dogru'), 0); assert.equal(o.sira, 1);
  o = cevapla(basla(o, 0), 'pas', 10); assert.equal(o.sira, 1); assert.equal(o.asama, 'oyun');
  o = cevapla(o, 'sure', 200000); assert.equal(o.asama, 'bitti');
});
test('durdurma kalan süreyi saklar', () => {
  const o = durdur(basla(kur(), 0), 20000); assert.equal(o.asama, 'hazir'); assert.equal(o.sira, 0); assert.equal(kalanSure(o, 1e9), 100000);
  assert.equal(durdur(basla(kur(), 0), 1e9).sira, 1);
});
test('karar düzeltme: doğru sayılınca sıra geri gelir, yanlış sayılınca geçer, biten oyunda puan değişir', () => {
  let o = cevapla(basla(kur(), 0), 'yanlis', 1000); o = duzelt(o, 2000);
  assert.equal(o.sira, 0); assert.equal(o.oyuncular[0].cember[0].d, 'dogru'); assert.equal(siradakiSoru(o).h, 'B');
  o = cevapla(basla(o, 0), 'dogru', 500); o = duzelt(o, 1000); assert.equal(o.sira, 1); assert.equal(o.asama, 'hazir'); assert.equal(o.oyuncular[0].kalan, 118000);
  let t = cevapla(basla(kur(['Tek'], 1), 0), 'yanlis', 1); assert.equal(t.asama, 'bitti'); t = duzelt(t, 2); assert.equal(t.asama, 'bitti'); assert.equal(say(t.oyuncular[0], 'dogru'), 1);
  assert.throws(() => duzelt(kur(), 0));
});
test('sıralama: doğru, sonra az yanlış; tam eşitlikte aynı derece', () => {
  const o = kur(['A', 'B', 'C']); const d = [['dogru', 'yanlis', 'pas'], ['dogru', 'pas', 'pas'], ['dogru', 'yanlis', null]];
  d.forEach((l, i) => l.forEach((x, j) => { o.oyuncular[i].cember[j].d = x; }));
  assert.deepEqual(siralama(o).map((x) => [x.ad, x.derece]), [['B', 1], ['A', 2], ['C', 2]]);
});
test('cevap denetimi yazım farkını hoş görür, başka cevabı kabul etmez', () => {
  const baska = new Set(['irlanda', 'izlanda']);
  for (const [y, c] of [['IĞDIR', 'Iğdır'], ['igdir', 'Iğdır'], ['uğurböceği', 'uğur böceği'], ['  Çiğköfte ', 'çiğ köfte'], ['helikoter', 'helikopter'], ['İSTANBUL', 'İstanbul']]) assert.ok(dogruMu(y, [c], baska), y);
  for (const [y, c] of [['', 'arı'], ['ayı', 'arı'], ['İrlanda', 'İzlanda'], ['nar', 'nal'], ['kanepe', 'kanguru']]) assert.ok(!dogruMu(y, [c], baska), y);
  assert.ok(dogruMu('dişçi', ['diş hekimi', 'dişçi'])); assert.ok(birHarf('abc', 'abc')); assert.ok(!birHarf('abcd', 'badc'));
});
test('soru seçimi: oyunculara ayrı sorular, önce hiç sorulmamışlar', () => {
  const ilk = soruSec({ sorular: SORULAR, harfler: HARFLER, adet: 4 }); const c1 = ilk.flat().map((x) => x.c[0]);
  assert.equal(new Set(c1).size, 112);
  const c2 = soruSec({ sorular: SORULAR, harfler: HARFLER, adet: 4, kullanilan: c1 }).flat().map((x) => x.c[0]);
  assert.ok(!c2.some((x) => c1.includes(x)));
});
test('kurulum hataları', () => {
  assert.throws(() => kur(['A', 'a']), /farklı/); assert.throws(() => kur(['']), /adı/); assert.throws(() => kur(['1', '2', '3', '4', '5']), /oyuncu/);
});
