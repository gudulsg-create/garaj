import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../src/oyunlar/atari/kacak.js';

const rastgele = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; const DT = 1 / 120; const sabit = () => { const s = K.kacakKur(() => 0.5); s.sira = 1e9; return s; };
/** Öndeki sıraya bakıp açık şeride geçen, gerekiyorsa zıplayan ya da yatan oyuncu; karar aralığını test belirler. */
function oyuncu(s) {
  const on = s.engel.filter((e) => e.d + K.ENGEL[e.t].b > s.yol - 0.4).sort((a, b) => a.d - b.d); if (!on.length) return; const d = on[0].d; if (d - s.yol > s.hiz * 0.95) return; const sira = on.filter((e) => e.d < d + 0.1);
  const engel = (i) => sira.find((e) => e.serit === i); const iyi = [0, 1, 2].filter((i) => !engel(i) || K.ENGEL[engel(i).t].gec !== 'kac').sort((a, b) => Math.abs(a - s.serit) * 2 + (engel(a) ? 1 : 0) - Math.abs(b - s.serit) * 2 - (engel(b) ? 1 : 0)); assert.ok(iyi.length, 'geçilemeyen sıra');
  if (iyi[0] !== s.serit) { K.kacakHareket(s, iyi[0] > s.serit ? 'sag' : 'sol'); return; } const e = engel(s.serit); if (!e) return; const ara = d - s.yol;
  if (K.ENGEL[e.t].gec === 'zipla' && ara < s.hiz * 0.24 && s.y === 0) K.kacakHareket(s, 'zipla'); if (K.ENGEL[e.t].gec === 'yat' && ara < s.hiz * 0.2 && s.y === 0 && !s.yat) K.kacakHareket(s, 'yat');
}

test('kaçak puf: yol hep geçilebilir, dikkatli oyuncu 3000 metreyi aşar', () => {
  for (let t = 1; t <= 25; t++) { const s = K.kacakKur(rastgele(t * 977)); for (let i = 0; i < 120 * 200 && !s.bitti && s.yol < 3000; i++) { if (i % 6 === 0) oyuncu(s); K.kacakAdim(s, DT); } assert.ok(s.yol >= 3000, `tohum ${t}: ${Math.floor(s.yol)} m, ${s.carpan}`); assert.ok(s.somun > 50); assert.ok(s.engel.length < 40 && s.esya.length < 90); }
});
test('kaçak puf: hiç dokunmayan bir yere çarpar, hız artar, puan metre ve kapaktan', () => {
  let carpan = 0; for (let t = 1; t <= 10; t++) { const s = K.kacakKur(rastgele(t * 31)); for (let i = 0; i < 120 * 60 && !s.bitti; i++) K.kacakAdim(s, DT); carpan += s.bitti; } assert.equal(carpan, 10);
  const s = sabit(); const h = s.hiz; for (let i = 0; i < 1200; i++) K.kacakAdim(s, DT); assert.ok(s.hiz > h && s.hiz < 27); s.somun = 3; assert.equal(K.puani(s), Math.floor(s.yol) + 15);
});
test('kaçak puf: koniden zıplanır, bariyerden yatılır, kamyonetten kaçılır, kalkan bir kez kurtarır', () => {
  const dene = (t, h, ek = {}) => { const s = Object.assign(sabit(), ek); s.engel.push({ id: 1, t, serit: 1, d: 3.2 }); K.kacakHareket(s, h); for (let i = 0; i < 100; i++) K.kacakAdim(s, DT); return s; };
  assert.equal(dene('koni', 'zipla').bitti, false); assert.equal(dene('koni', 'yat').bitti, true); assert.equal(dene('bariyer', 'yat').bitti, false); assert.equal(dene('bariyer', 'zipla').bitti, true); assert.equal(dene('kamyonet', 'zipla').bitti, true); assert.equal(dene('kamyonet', 'sag').bitti, false);
  const k = dene('minibus', '', { kalkan: true }); assert.equal(k.bitti, false); assert.equal(k.kalkan, false);
  const m = sabit(); m.miknatis = 5; m.esya.push({ id: 1, t: 'somun', serit: 2, d: 10, y: 0.6 }); for (let i = 0; i < 200; i++) K.kacakAdim(m, DT); assert.equal(m.somun, 1); const u = sabit(); assert.ok(K.kacakHareket(u, 'sol')); assert.equal(K.kacakHareket(u, 'sol'), false);
});

test('kaçak puf: 3B modeller sağlam ve hafif', async () => {
  const { KACAK_MODEL, ufukOrani } = await import('../../src/oyunlar/atari/kacak-uc.js'); for (const [ad, f] of Object.entries(KACAK_MODEL)) { const v = f(); assert.ok(v.length % 30 === 0 && v.length > 300, ad); assert.ok(v.every(Number.isFinite), ad); assert.ok(v.length / 10 < 90000, `${ad}: ${v.length / 10} köşe`); } assert.ok(ufukOrani(360 / 560) > 0.1 && ufukOrani(360 / 560) < 0.5);
});

test('yarış: çarpan elenmez, turbo yolu geçilmez yapmaz, aynı tohum aynı yolu kurar', async () => {
  const Y = await import('../../src/oyunlar/atari/kacak-yaris.js'); const tam = (t, oyna) => { const s = K.kacakKur(Y.rastKur(t), 800); for (let i = 0; i < 120 * 240 && !s.vardi; i++) { if (oyna && i % 6 === 0 && !s.dustu) oyuncu(s); K.kacakAdim(s, DT); } return s; };
  for (let t = 1; t <= 20; t++) { const iyi = tam(t * 7919, true); assert.ok(iyi.vardi); assert.ok((iyi.carpma ?? 0) <= 1, `tohum ${t}: ${iyi.carpma} çarpma`); const kotu = tam(t * 7919, false); assert.ok(kotu.vardi, 'dokunmayan da bitişe varır'); assert.ok(kotu.sure > iyi.sure); }
  const yol = (h) => { const s = K.kacakKur(Y.rastKur(42), 800); const l = []; let id = 0; for (let i = 0; i < 120 * 60 && !s.vardi; i++) { if (i % h === 0) K.kacakHareket(s, i % 2 ? 'sol' : 'sag'); K.kacakAdim(s, DT); for (const e of s.engel) if (e.id > id) { id = e.id; l.push(`${e.t}${e.serit}@${e.d.toFixed(3)}`); } } return l; }; const a = yol(37); const b = yol(211); const n = Math.min(a.length, b.length); assert.ok(n > 20); assert.deepEqual(a.slice(0, n), b.slice(0, n));
});
test('yarış: sıralama, bitiş, kopan oyuncu, yeni yarış', async () => {
  const Y = await import('../../src/oyunlar/atari/kacak-yaris.js'); const oda = { kurucu: 'a', oyuncular: { b: { ad: 'B', katilma: 2, cevrimici: true }, a: { ad: 'A', katilma: 1, cevrimici: true }, c: { ad: 'C', katilma: 3, cevrimici: false } }, yaris: { no: 4 } };
  const y = Y.yarisKur(oda, 800, 9, 1000); assert.deepEqual(Object.keys(y.katilan), ['a', 'b']); assert.equal(y.no, 5); assert.equal(Y.yarisKur(oda, 777, 9, 0).metre, 1500); assert.equal(Y.yonetenKim(oda), 'a'); oda.oyuncular.a.cevrimici = false; assert.equal(Y.yonetenKim(oda), 'b');
  const bas = 1000 + Y.GERI_SAY; assert.equal(Y.yarisBitti(y, Y.siralama(y, {}, 1500), 1500), false); const s1 = Y.siralama(y, { a: { d: 100, t: bas + 5000 }, b: { d: 140, t: bas + 5000 } }, bas + 5000); assert.deepEqual(s1.map((x) => x.id), ['b', 'a']); assert.equal(Y.yarisBitti(y, s1, bas + 5000), false);
  const k = { a: { d: 800, t: bas + 40000, b: 40000 }, b: { d: 700, t: bas + 41000 } }; const s2 = Y.siralama(y, k, bas + 41000); assert.equal(s2[0].id, 'a'); assert.equal(Y.yarisBitti(y, s2, bas + 41000), false); const s3 = Y.siralama(y, k, bas + 54000); assert.equal(s3[1].durum, 'koptu'); assert.ok(Y.yarisBitti(y, s3, bas + 54000)); assert.equal(Y.siralama(y, k, bas + 41000, (i) => i !== 'b')[1].durum, 'koptu');
  assert.ok(Math.abs(Y.tahmin({ d: 10, h: 20, t: 1000 }, 1200).d - 14) < 1e-9); assert.equal(Y.tahmin({ d: 10, h: 20, t: 0 }, 9000).d, 24); assert.equal(Y.sureYazi(72440), '1:12,4'); assert.equal(Y.galibiyet({ g1: 'a', g2: 'b', g3: 'a' }, 'a'), 2);
});

test('puf dengesi: karar aralığına göre ilk 3000 metre', (t) => {
  const ort = [54, 24, 6].map((ara) => {
    let toplam = 0;
    for (let n = 1; n <= 20; n++) {
      const s = K.kacakKur(rastgele(n * 977));
      for (let i = 0; i < 24000 && !s.bitti && s.yol < 3000; i++) {
        if (i % ara === 0) oyuncu(s);
        K.kacakAdim(s, DT);
      }
      toplam += Math.min(3000, s.yol);
    }
    return Math.round(toplam / 20);
  });
  t.diagnostic(ort.join(' / ')); assert.ok(ort[0] >= 80 && ort[1] > ort[0] && ort[2] === 3000);
});
