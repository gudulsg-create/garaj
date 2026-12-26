import test from 'node:test';
import assert from 'node:assert/strict';
import { lingo, kelimeislem } from '../../src/platform/kelime-ekran.js';

const ekran = () => {
  const o = { puan: 0, k: 0, tahmin: [[]], q: 0, cevap: [], ac: 1 };
  const s = { oyuncu: [o], aktif: [true], kelime: ['balık'], soru: [{ harf: [...'kalemtor'] }, { sayi: [1, 3, 4, 7, 25, 75], hedef: 584 }] };
  return { s, m: {}, yerel: {}, b: 0, simdi: () => 2, ad: () => 'Sen', av: () => '', saat: '', id: 'deneme' };
};

test('Lingo yazı ve ret olaylarını hücreye bağlar, aynı çizimde numara artmaz', () => {
  const e = ekran(); lingo.ciz(e); e.yerel.yaz = 'ba'; e.yerel.ret = 4;
  const html = lingo.ciz(e);
  assert.match(html, /data-k="l0-1"[^>]*data-kaynak="ka"/);
  assert.equal(html.match(/data-ret="4"/g).length, 5);
  assert.equal(lingo.ciz(e), html);
  e.s.oyuncu[0].tahmin[0].push('balık'); e.s.oyuncu[0].k = 1; e.yerel.son = undefined;
  const sonuc = lingo.ciz(e);
  assert.equal(sonuc.match(/data-hareket="bildi"/g).length, 5);
  assert.match(sonuc, /data-k="l0-4"[^>]*data-g="384"/);
});

test('Kelime taşı gidip dönerken aynı kimliği taşır, işlem sonucu iki kaynağını bildirir', () => {
  const e = ekran(); const ciz = () => kelimeislem.ciz(e);
  const ilk = ciz(); e.yerel.t.sec.push({ i: 3, h: 'e' });
  assert.match(ciz(), /data-k="h0-3" data-yer="cevap1"/);
  e.yerel.t.sec.pop(); assert.equal(ciz(), ilk);
  e.s.oyuncu[0].q = 1; assert.match(ciz(), /data-hareket="makara"/);
  e.yerel.t.adim.push('3*5');
  assert.match(ciz(), /data-k="n1-6"[^>]*data-birles="n1-3,n1-5"[^>]*>525</);
});
