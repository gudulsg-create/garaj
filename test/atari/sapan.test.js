import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../../src/oyunlar/atari/sapan.js';

test('sapan: yapılar kendiliğinden yıkılmaz', () => {
  S.BOLUMLER.forEach((_, b) => { const s = S.sapanKur(b); const ilk = s.cisim.map((c) => [c.x, c.y]); for (let i = 0; i < 600; i++) S.sapanAdim(s, 1 / 120); assert.equal(s.cisim.length, ilk.length, `bölüm ${b + 1}`); s.cisim.forEach((c, i) => assert.ok(Math.hypot(c.x - ilk[i][0], c.y - ilk[i][1]) < 4, `bölüm ${b + 1} cisim ${i}`)); });
});

const at = (s, a, g) => {
  const r = a * Math.PI / 180;
  assert.ok(S.firlat(s, Math.cos(r) * g * S.CEKME, -Math.sin(r) * g * S.CEKME));
  for (let i = 0; i < 1400 && s.durum === 'ucus'; i++) S.sapanAdim(s, 1 / 120);
  assert.equal(s.atis, s.sira.length); return s;
};
const kalan = (s) => s.cisim.filter((c) => c.tur === 'teneke').length;

test('sapan: her bölümde iki ayrı çözüm ve oyuncu benzetimi', { timeout: 25000 }, () => {
  for (const [ad, aralik, gucler] of [['acemi', 15, [1]], ['orta', 10, [0.85, 1]], ['iyi', 5, [0.7, 0.85, 1]]]) {
    const sonuc = [];
    for (let b = 0; b < S.BOLUMLER.length; b++) {
      let s = S.sapanKur(b); let ilk; let kazanc = 0;
      for (let deneme = 0; deneme < (ad === 'iyi' ? 2 : 1); deneme++) {
        s = S.sapanKur(b);
        while (s.atis && kalan(s)) {
          let iyi; let aci;
          for (let a = ad === 'acemi' ? 0 : -5; a <= 75; a += aralik) {
            if (s.atis === S.BOLUMLER[b].sira.length && deneme && Math.abs(a - ilk) < 5) continue;
            for (const g of gucler) {
              const y = at(structuredClone(s), a, g);
              if (!iyi || kalan(y) < kalan(iyi) || (kalan(y) === kalan(iyi) && y.puan > iyi.puan)) { iyi = y; aci = a; }
            }
            if (!kalan(iyi)) break;
          }
          if (!deneme && s.atis === S.BOLUMLER[b].sira.length) ilk = aci;
          s = iyi;
        }
        if (ad === 'iyi') { assert.equal(kalan(s), 0, 'bölüm ' + (b + 1) + ' deneme ' + deneme); assert.equal(s.durum, 'kazandi'); }
        if (!deneme && s.durum === 'kazandi') kazanc = S.BOLUMLER[b].sira.length - s.atis;
      }
      sonuc.push(kazanc);
    }
    console.log(ad, 'atış sayıları (0 geçemedi)', sonuc.join(','));
    assert.ok(sonuc[0]);
  }
});

test('sapan: yol örnekleri 1/15 sn arayla uçuşu izler, her yetenek tek kullanımlık', () => {
  for (const cins of ['yastik', 'basket', 'puf']) {
    const s = S.sapanKur(0); s.sira[0] = cins; assert.equal(S.yetenek(s), false);
    const yol = S.yolTahmin(s, 32, -45); assert.equal(yol.length, 12); S.firlat(s, 32, -45);
    for (const p of yol) {
      for (let i = 0; i < 8; i++) S.sapanAdim(s, 1 / 120);
      assert.ok(Math.hypot(s.top.x - p.x, s.top.y - p.y) < 3);
    }
    const { vx, vy } = s.top;
    assert.equal(S.yetenek(s), true); assert.equal(S.yetenek(s), false);
    assert.ok(cins === 'yastik' ? s.top.r === 27 : cins === 'basket' ? s.top.vy > vy : s.top.vx > vx);
  }
});

test('sapan: sekmeli yol, atış bonusu, yıldız ve efekt ömrü', () => {
  const s = S.sapanKur(0); s.sira[0] = 'basket';
  const yol = S.yolTahmin(s, 22, 20); assert.equal(s.durum, 'nisan');
  assert.ok(S.firlat(s, 22, 20));
  for (const p of yol) {
    for (let j = 0; j < 4; j++) S.sapanAdim(s, 1 / 60);
    assert.ok(Math.hypot(s.top.x - p.x, s.top.y - p.y) < 3);
  }
  const r = at(S.sapanKur(0), 0, 1);
  assert.equal(r.puan, 300); assert.equal(S.YILDIZ(r), 3);
  for (let i = 0; i < 65; i++) S.sapanAdim(r, 1 / 120);
  assert.equal(r.pat.length, 0); assert.equal(r.puan, 300);
});

test('yol izleme: nişan durunca ve 60 ms dolmadan yeniden hesaplamaz', () => {
  let n = 0; const f = S.yolIzle(() => [++n]); const s = S.sapanKur(0);
  f(s, 50, 0, 0); f(s, 50, 0, 500); assert.equal(n, 1);
  f(s, 51, 0, 510); assert.equal(n, 2); f(s, 52, 0, 540); assert.equal(n, 2); f(s, 52, 0, 580); assert.equal(n, 3);
  f({ ...s, atis: 1 }, 52, 0, 581); assert.equal(n, 4);
});
