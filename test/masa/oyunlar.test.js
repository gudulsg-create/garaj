import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../../src/masa/satranc.js';
import * as D from '../../src/masa/dama.js';
import * as V from '../../src/masa/tavla.js';
import { masaOynat, taraflar } from '../../src/masa/masa-mantik.js';

const sayS = (s, d) => { const l = S.satrancAdimlari(s, []); return d === 1 ? l.length : l.reduce((t, h) => { const n = S.satrancUygula(s, h.kod); return t + (n.bitti ? 0 : sayS({ ...n, gorulen: {}, yarim: 0 }, d - 1)); }, 0); };
const oyna = (uygula, s, metin) => metin.split(' ').reduce((x, h) => uygula(x, h), s);

test('satranç: bilinen hamle sayıları (perft) tutuyor', () => {
  assert.deepEqual([1, 2, 3].map((d) => sayS(S.satrancKur(), d)), [20, 400, 8902]);
  assert.deepEqual([1, 2].map((d) => sayS(S.satrancKur('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -'), d)), [48, 2039]);
  assert.deepEqual([1, 2, 3].map((d) => sayS(S.satrancKur('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -'), d)), [14, 191, 2812]);
  assert.deepEqual([1, 2].map((d) => sayS(S.satrancKur('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -'), d)), [6, 264]);
});
test('satranç: mat, pat, tekrar, terfi, geçerken alma, rok', () => {
  assert.deepEqual(oyna(S.satrancUygula, S.satrancKur(), 'f2f3 e7e5 g2g4 d8h4').bitti, { kazanan: 1, neden: 'mat' });
  assert.equal(S.satrancUygula(S.satrancKur('7k/5K2/8/6Q1/8/8/8/8 w - -'), 'g5g6').bitti.neden, 'pat');
  assert.equal(oyna(S.satrancUygula, S.satrancKur(), 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8').bitti.neden, 'tekrar');
  assert.equal(S.satrancUygula(S.satrancKur('8/P6k/8/8/8/8/8/K7 w - -'), 'a7a8n').bitti.neden, 'yetersiz');
  assert.equal(oyna(S.satrancUygula, S.satrancKur(), 'e2e4 a7a6 e4e5 d7d5 e5d6').t[27], '.');
  assert.equal(S.satrancUygula(S.satrancKur('4k3/8/8/8/8/8/8/4K2R w K -'), 'e1g1').t[61], 'R');
  assert.throws(() => S.satrancUygula(S.satrancKur(), 'e2e5'));
});

const damaT = (ek, sira = 0) => { const t = Array(64).fill('.'); for (const [k, p] of Object.entries(ek)) t['abcdefgh'.indexOf(k[0]) + (8 - k[1]) * 8] = p; return { t, sira, yarim: 0, gorulen: {}, bitti: null }; };
const kodlar = (s) => D.damaHamleleri(s).map(D.damaKodu).sort();
test('dama: açılış, ileri ve yana gidiş, geri gidememe', () => {
  assert.equal(D.damaHamleleri(D.damaKur()).length, 8);
  assert.deepEqual(kodlar(damaT({ d4: 'o', h8: 'x' })), ['d4-c4', 'd4-d5', 'd4-e4']);
  assert.deepEqual(kodlar(damaT({ d4: 'x', h1: 'o' }, 1)), ['d4-c4', 'd4-d3', 'd4-e4']);
});
test('dama: alma zorunlu, en çok taş alınır, çapraz alınmaz', () => {
  assert.deepEqual(kodlar(damaT({ d4: 'o', d5: 'x', e6: 'x', a1: 'o', a2: 'x' })), ['d4xd6xf6']);
  assert.deepEqual(kodlar(damaT({ d4: 'o', e5: 'x' })), ['d4-c4', 'd4-d5', 'd4-e4']);
});
test('dama: uzaktan alır, geri dönemez, alınan taş hemen kalkar', () => {
  assert.deepEqual(kodlar(damaT({ a1: 'O', a4: 'x', h8: 'x' })), ['a1xa5', 'a1xa6', 'a1xa7', 'a1xa8']);
  const iki = kodlar(damaT({ a1: 'O', a4: 'x', c6: 'x' })); assert.ok(iki.every((x) => x.startsWith('a1xa6x')) && iki.length === 5);
  const n = D.damaUygula(damaT({ a1: 'O', a4: 'x', c6: 'x', h8: 'x' }), 'a1xa6xd6'); assert.equal(n.t.filter((p) => p === 'x').length, 1);
});
test('dama: son sırada dama olur; taşı biten kaybeder; iki dama berabere', () => {
  assert.equal(D.damaUygula(damaT({ b7: 'o', h5: 'x' }), 'b7-b8').t[1], 'O');
  assert.deepEqual(D.damaUygula(damaT({ d4: 'o', d5: 'x' }), 'd4xd6').bitti, { kazanan: 0, neden: 'tastukendi' });
  assert.equal(D.damaUygula(damaT({ b7: 'o', h5: 'X' }), 'b7-b8').bitti.neden, 'yetersiz');
  assert.deepEqual(D.damaAdimlari(damaT({ d4: 'o', d5: 'x', e6: 'x' }), []).map((x) => [x.kod, x.yol.length]), [[null, 2]]);
});

test('tavla: zar dağılımı dengeli, aynı girdide aynı, açılış çift değil', () => {
  const say = Array(7).fill(0); let cift = 0;
  for (let i = 0; i < 36000; i++) { const z = V.zarAt('abc', 1 + (i % 40), 1.7e12 + i * 977); say[z[0]]++; say[z[1]]++; if (z[0] === z[1]) cift++; }
  for (let i = 1; i <= 6; i++) assert.ok(Math.abs(say[i] - 12000) < 400, `${i}: ${say[i]}`); assert.ok(Math.abs(cift - 6000) < 300);
  for (let i = 0; i < 200; i++) { const z = V.zarAt('m', 0, i); assert.notEqual(z[0], z[1]); }
  assert.deepEqual(V.zarAt('q', 3, 55), V.zarAt('q', 3, 55));
});
const tv = (ben, rakip, zar) => { const f = (o) => { const p = Array(26).fill(0); for (const [k, n] of Object.entries(o)) p[k] = n; p[0] += 15 - p.reduce((a, b) => a + b); return p; }; return { p: [f(ben), f(rakip)], sira: 0, n: 5, masaId: 'x', zar, bitti: null }; };
test('tavla: kapı, kırma, kırık taş önce girer, toplama', () => {
  assert.equal(V.tavlaUygula(tv({ 25: 1, 6: 2 }, { 3: 2, 5: 1 }, [3, 5]), '25:5,6:3', 1).p[1][25], 1);
  assert.throws(() => V.tavlaUygula(tv({ 25: 1, 6: 2 }, { 24: 1 }, [3, 5]), '6:3,25:5', 1));
  assert.equal(V.tavlaAra(tv({ 25: 1 }, { 3: 2, 5: 2 }, [3, 5]), []).hedef, 0);
  assert.equal(V.tavlaUygula(tv({ 25: 1 }, { 3: 2, 5: 2 }, [3, 5]), '-', 1).sira, 1);
  assert.deepEqual(V.tavlaUygula(tv({ 2: 1, 1: 1 }, { 5: 3 }, [6, 5]), '2:6,1:5', 1).bitti, { kazanan: 0, neden: 'topladi' });
  assert.deepEqual(V.tavlaAra(tv({ 6: 1, 2: 1 }, { 24: 1 }, [5, 5]), []).adim.map((x) => x.a), [6]);
});
test('tavla: iki zar da oynanmak zorunda, biri olacaksa büyük olan', () => {
  assert.throws(() => V.tavlaUygula(tv({ 24: 2 }, { 5: 1 }, [1, 2]), '24:1', 1));
  const s = tv({ 20: 1, 7: 0 }, { 14: 2 }, [4, 5]); // 20→16→11(kapalı), 20→15→11(kapalı)
  assert.deepEqual(V.tavlaAra(s, []).adim.map((x) => x.kod), ['20:5']);
});

const rastgeleOyun = (oyun, tohum) => {
  const masa = { oyun, kurucu: 'a', bahis: 0, sure: 600, katilim: { uye: 'b', zaman: 1.7e12 + tohum } }; const h = []; let r = tohum;
  const rnd = (n) => { r = (r * 1103515245 + 12345) % 2147483648; return Math.floor(r / 65536) % n; };
  for (let i = 0; i < 900; i++) {
    const m = masaOynat('m1', masa, h); if (m.s.bitti) return { m, h, masa };
    let kod;
    if (oyun === 'tavla') { const yol = []; for (;;) { const a = V.tavlaAra(m.s, yol); if (a.tamam) break; yol.push(a.adim[rnd(a.adim.length)].kod); } kod = yol.join(',') || '-'; } else { const l = oyun === 'satranc' ? S.satrancAdimlari(m.s, []).map((x) => x.kod) : D.damaHamleleri(m.s).map(D.damaKodu); kod = l[rnd(l.length)]; }
    h.push({ h: kod, u: m.kim[m.s.sira], z: masa.katilim.zaman + (i + 1) * 5003 });
    if (oyun !== 'tavla' && h.length > 250) return { m, h, masa };
  }
  return null;
};
test('rastgele oynanan masalar hatasız ilerler, tavla hep biter ve taş sayısı korunur', () => {
  for (let t = 1; t <= 6; t++) {
    const v = rastgeleOyun('tavla', t * 31); assert.ok(v?.m.s.bitti && v.m.s.bitti.neden !== 'gecersiz'); for (const p of v.m.s.p) assert.equal(p.reduce((a, b) => a + b), 15);
  }
  for (const o of ['dama', 'satranc']) { const v = rastgeleOyun(o, 77); assert.ok(v && v.m.s.bitti?.neden !== 'gecersiz'); }
});
test('sırası olmayan ya da kural dışı hamle gönderen kaybeder', () => {
  const masa = { oyun: 'satranc', kurucu: 'a', sure: 60, katilim: { uye: 'b', zaman: 5 } }; const [b, s] = taraflar('m', masa);
  assert.deepEqual(masaOynat('m', masa, [{ h: 'e2e4', u: s, z: 6 }]).s.bitti, { kazanan: 0, neden: 'gecersiz' });
  assert.deepEqual(masaOynat('m', masa, [{ h: 'e2e5', u: b, z: 6 }]).s.bitti, { kazanan: 1, neden: 'gecersiz' });
  assert.equal(masaOynat('m', masa, { 0: { h: 'e2e4', u: b, z: 6 } }).bitis, 60006);
});
