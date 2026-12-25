import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../src/oyunlar/atari/kacak.js';

const rastgele = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; const DT = 1 / 120; const sabit = () => { const s = K.kacakKur(() => 0.5); s.sira = 1e9; return s; };
/** Öndeki sıraya bakıp açık şeride geçen, gerekiyorsa zıplayan ya da yatan oyuncu; insan gibi 0,16 sn gecikir. */
function oyuncu(s) {
  const on = s.engel.filter((e) => e.d + K.ENGEL[e.t].b > s.yol - 0.4).sort((a, b) => a.d - b.d); if (!on.length) return; const d = on[0].d; if (d - s.yol > s.hiz * 0.95) return; const sira = on.filter((e) => e.d < d + 0.1);
  const engel = (i) => sira.find((e) => e.serit === i); const iyi = [0, 1, 2].filter((i) => !engel(i) || K.ENGEL[engel(i).t].gec !== 'kac').sort((a, b) => Math.abs(a - s.serit) * 2 + (engel(a) ? 1 : 0) - Math.abs(b - s.serit) * 2 - (engel(b) ? 1 : 0)); assert.ok(iyi.length, 'geçilemeyen sıra');
  if (iyi[0] !== s.serit) { K.kacakHareket(s, iyi[0] > s.serit ? 'sag' : 'sol'); return; } const e = engel(s.serit); if (!e) return; const ara = d - s.yol;
  if (K.ENGEL[e.t].gec === 'zipla' && ara < s.hiz * 0.24 && s.y === 0) K.kacakHareket(s, 'zipla'); if (K.ENGEL[e.t].gec === 'yat' && ara < s.hiz * 0.2 && s.y === 0 && !s.yat) K.kacakHareket(s, 'yat');
}
test('kaçak lastik: yol hep geçilebilir, dikkatli oyuncu 3000 metreyi aşar', () => {
  for (let t = 1; t <= 25; t++) { const s = K.kacakKur(rastgele(t * 977)); for (let i = 0; i < 120 * 200 && !s.bitti && s.yol < 3000; i++) { if (i % 6 === 0) oyuncu(s); K.kacakAdim(s, DT); } assert.ok(s.yol >= 3000, `tohum ${t}: ${Math.floor(s.yol)} m, ${s.carpan}`); assert.ok(s.somun > 50); assert.ok(s.engel.length < 40 && s.esya.length < 90); }
});
test('kaçak lastik: hiç dokunmayan bir yere çarpar, hız artar, puan metre ve somundan', () => {
  let carpan = 0; for (let t = 1; t <= 10; t++) { const s = K.kacakKur(rastgele(t * 31)); for (let i = 0; i < 120 * 60 && !s.bitti; i++) K.kacakAdim(s, DT); carpan += s.bitti; } assert.equal(carpan, 10);
  const s = sabit(); const h = s.hiz; for (let i = 0; i < 1200; i++) K.kacakAdim(s, DT); assert.ok(s.hiz > h && s.hiz < 27); s.somun = 3; assert.equal(K.puani(s), Math.floor(s.yol) + 15);
});
test('kaçak lastik: koniden zıplanır, bariyerden yatılır, kamyonetten kaçılır, kalkan bir kez kurtarır', () => {
  const dene = (t, h, ek = {}) => { const s = Object.assign(sabit(), ek); s.engel.push({ id: 1, t, serit: 1, d: 3.2 }); K.kacakHareket(s, h); for (let i = 0; i < 100; i++) K.kacakAdim(s, DT); return s; };
  assert.equal(dene('koni', 'zipla').bitti, false); assert.equal(dene('koni', 'yat').bitti, true); assert.equal(dene('bariyer', 'yat').bitti, false); assert.equal(dene('bariyer', 'zipla').bitti, true); assert.equal(dene('kamyonet', 'zipla').bitti, true); assert.equal(dene('kamyonet', 'sag').bitti, false);
  const k = dene('minibus', '', { kalkan: true }); assert.equal(k.bitti, false); assert.equal(k.kalkan, false);
  const m = sabit(); m.miknatis = 5; m.esya.push({ id: 1, t: 'somun', serit: 2, d: 10, y: 0.6 }); for (let i = 0; i < 200; i++) K.kacakAdim(m, DT); assert.equal(m.somun, 1); const u = sabit(); assert.ok(K.kacakHareket(u, 'sol')); assert.equal(K.kacakHareket(u, 'sol'), false);
});

test('kaçak lastik: 3B modeller sağlam ve hafif', async () => {
  const { KACAK_MODEL, ufukOrani } = await import('../../src/oyunlar/atari/kacak-uc.js'); for (const [ad, f] of Object.entries(KACAK_MODEL)) { const v = f(); assert.ok(v.length % 30 === 0 && v.length > 300, ad); assert.ok(v.every(Number.isFinite), ad); assert.ok(v.length / 10 < 90000, `${ad}: ${v.length / 10} köşe`); } assert.ok(ufukOrani(360 / 560) > 0.1 && ufukOrani(360 / 560) < 0.5);
});
