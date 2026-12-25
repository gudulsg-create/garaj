import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/masa/tombala.js';
import * as P from '../../src/masa/pisti.js';
import * as N from '../../src/masa/penalti.js';
import * as Z from '../../src/masa/zar.js';
import { kmasaOynat, karistir, yeterli, KNEDEN } from '../../src/masa/kmasa-mantik.js';

test('tombala: kartlar kurallı (5×3, sütun aralığı, artan), çekiliş 1–90 birer kez', () => {
  for (let i = 0; i < 400; i++) { const k = T.kartUret(`k${i}`); assert.ok(k.every((s) => s.filter(Boolean).length === 5)); for (let c = 0; c < 9; c++) { const l = k.map((s) => s[c]).filter(Boolean); assert.ok(l.length >= 1 && l.length <= 3); l.forEach((x, j) => { assert.equal(x === 90 ? 8 : Math.floor(x / 10), c); if (j) assert.ok(x > l[j - 1]); }); } }
  assert.equal(new Set(T.cekilisSirasi('a')).size, 90); assert.equal(Math.max(...T.cekilisSirasi('a')), 90);
});
test('tombala: önce basan alır, erken basan sayılmaz, basılmazsa kendiliğinden gider; pay tutar', () => {
  const kur = () => T.tombalaKur({ n: 3, bahis: 100, ek: 1, tohum: 'x', z: 0 }); const s = kur(); const zaman = (k) => T.GIRIS + (k - 1) * T.ARA; const sir = [0, 1, 2].sort((a, b) => s.an[a][0] - s.an[b][0]); const ilk = zaman(s.an[sir[0]][0]);
  T.tombalaUygula(s, sir[0], 'c|0', null, ilk - 10); assert.equal(s.odul[0], null); T.tombalaUygula(s, sir[0], 'c|0', null, ilk + 900); assert.deepEqual(s.odul[0].kim, [sir[0]]);
  const b = kur(); T.tombalaUygula(b, 0, 'k', null, ilk + 14000); assert.equal(b.odul[0], null); T.tombalaUygula(b, 0, 'k', null, ilk + 15000); assert.ok(b.odul[0].kendi && b.odul[0].kim.includes(sir[0]));
  for (let i = 0; i < 60; i++) { const q = T.tombalaBitir(T.tombalaKur({ n: 2 + (i % 9), bahis: 33, ek: 1 + (i % 3), tohum: `q${i}`, z: 5 })); assert.equal(q.bitti.pay.reduce((x, y) => x + y, 0), q.n * 33); assert.ok(q.odul.every(Boolean)); }
});
const pistiOyna = (n, ek, sec) => { const s = P.pistiKur({ n, ilk: 1 % n, bahis: 10, ek }); let d; const ortam = { deste: () => true, deger: (el, r) => { const [a, j] = r.split('-'); return (a === 'p' ? d.p : d.e[a])?.[j] ?? null; } }; let adim = 0; while (!s.bitti) { if (s.faz === 'dagit') { d = P.pistiDagit(s, karistir); const l = [...Object.values(d.e).flat(), ...(d.p ?? [])]; assert.equal(new Set(l).size, l.length); P.pistiIlerle(s, ortam); continue; } const i = s.sira; P.pistiUygula(s, i, `o|${sec(s, i)}`, ortam.deger); assert.ok(++adim < 5000); } return s; };
test('pişti: deste eksiksiz döner, her destede pişti dışında 16 puan vardır, 2 ve 4 kişi biter', () => {
  for (let i = 0; i < 80; i++) { const s = pistiOyna(i % 2 ? 4 : 2, 1, (q, k) => q.elde[k][i % q.elde[k].length]); const [g] = s.gecmis; const ek = g.alinan[0] === g.alinan[1] ? 13 : 16; const top = g.puan[0] + g.puan[1]; assert.ok(top >= ek && (top - ek) % 10 === 0, `${top}`); assert.equal(g.alinan[0] + g.alinan[1], 52); assert.equal(s.bitti.pay.reduce((a, b) => a + b, 0), s.n * 10); }
  const u = pistiOyna(4, 5, (q, k) => q.elde[k][0]); assert.ok(Math.max(...u.puan) >= 51); assert.equal(u.bitti.kazanan.length, 2); assert.equal((u.bitti.kazanan[0] + u.bitti.kazanan[1]) % 2, 0, 'eşler birlikte kazanır');
});
test('pişti: alma, vale ve pişti puanları', () => {
  const s = P.pistiKur({ n: 2, ilk: 0, bahis: 0, ek: 1 }); Object.assign(s, { faz: 'oyna', sira: 0, elde: [['0-0', '0-1'], ['1-0', '1-1']], yer: [5] }); const v = { '0-0': 18, '1-0': 22, '0-1': 9, '1-1': 35 }; const d = (e, r) => v[r];
  P.pistiUygula(s, 0, 'o|0-0', d); assert.equal(s.son.pisti, 10); assert.deepEqual(s.puan, [10, 0]); P.pistiUygula(s, 1, 'o|1-0', d); assert.equal(s.yer.length, 1); P.pistiUygula(s, 0, 'o|0-1', d); assert.equal(s.son.pisti, 20); assert.equal(s.puan[0], 10 + 20 + 2); assert.equal(P.kartPuani(39), 2); assert.equal(P.kartPuani(34), 3);
  assert.throws(() => P.pistiUygula(s, 0, 'o|0-1', d));
  const w = P.pistiKur({ n: 2, ilk: 0, bahis: 0, ek: 1 }); Object.assign(w, { faz: 'oyna', sira: 0, elde: [['0-0'], ['1-0']], yer: [7] }); P.pistiUygula(w, 0, 'o|0-0', () => 9); assert.equal(w.son.aldi, true); assert.equal(w.son.pisti, 0, 'vale başka kartı alırsa pişti olmaz');
});
test('pişti masası: 3 kişiyle başlamaz, kalkanın tarafı kaybeder', () => { const m = { oyun: 'pisti' }; assert.deepEqual([1, 2, 3, 4, 5].map((n) => yeterli(m, n)), [false, true, false, true, false]); assert.equal(yeterli({ oyun: 'pisti', izin: {} }, 4), false); const s = P.pistiKur({ n: 4, ilk: 0, bahis: 10, ek: 1 }); P.pistiDus(s, 2); assert.deepEqual(s.bitti.pay, [0, 20, 0, 20]); });
const tuz = (x) => `${x}`.padEnd(16, 'z');
const tur = (s, a, b) => { const t = s.tur; N.penaltiUygula(s, 0, `h|${N.muhur(a, tuz('a' + t), s.tohum, t)}`); N.penaltiUygula(s, 1, `h|${N.muhur(b, tuz('b' + t), s.tohum, t)}`); N.penaltiUygula(s, 1, `r|${b}|${tuz('b' + t)}`); N.penaltiUygula(s, 0, `r|${a}|${tuz('a' + t)}`); };
test('penaltı: kurtarış kuralları ve denge', () => {
  assert.equal(N.vurus(0, false, 3, 99), 'kurtardi'); assert.equal(N.vurus(0, true, 3, 99), 'gol'); assert.equal(N.vurus(0, true, 0, 99), 'kurtardi'); assert.equal(N.vurus(0, true, 1, 5), 'aut'); assert.equal(N.vurus(0, false, 1, 5), 'gol');
  const o = (sert) => { let g = 0; for (let b = 0; b < 6; b++) for (let a = 0; a < 6; a++) for (let x = 0; x < 100; x++) g += N.vurus(b, sert, a, x) === 'gol'; return g / 3600; }; assert.ok(Math.abs(o(true) - o(false)) < 0.03, `${o(true)} ${o(false)}`);
});
test('penaltı: mühür değiştirilemez, erken açılmaz, fark kapanmazsa biter, eşitlikte uzar', () => {
  const s = N.penaltiKur({ bahis: 100, ek: 3, tohum: 'k' }); assert.throws(() => N.penaltiUygula(s, 0, `r|0p0|${tuz('a1')}`)); N.penaltiUygula(s, 0, `h|${N.muhur('0p0', tuz('a1'), 'k', 1)}`); assert.deepEqual(N.penaltiBekleyen(s), [1]); assert.throws(() => N.penaltiUygula(s, 0, 'h|abcdef')); assert.throws(() => N.penaltiUygula(s, 0, `r|0p0|${tuz('a1')}`), undefined, 'rakip mühürlemeden açılamaz');
  N.penaltiUygula(s, 1, `h|${N.muhur('0p1', tuz('b1'), 'k', 1)}`); assert.throws(() => N.penaltiUygula(s, 0, `r|1p0|${tuz('a1')}`), undefined, 'seçim değiştirilemez');
  const g = N.penaltiKur({ bahis: 100, ek: 3, tohum: 'k' }); tur(g, '0p0', '0p1'); assert.deepEqual(g.skor, [1, 0]); tur(g, '0p0', '0p1'); assert.deepEqual(g.bitti.pay, [200, 0]); assert.equal(g.gecmis.length, 2);
  const e = N.penaltiKur({ bahis: 100, ek: 3, tohum: 'k' }); for (let i = 0; i < 8; i++) { assert.equal(e.bitti, null); tur(e, '0p0', '0p0'); } assert.deepEqual(e.bitti.pay, [100, 100]);
});
test('zar: en yüksek kazanır, eşitler yeniden atar, süresi dolanın zarı atılır, hep biter', () => {
  const m = (n, ek) => ({ oyun: 'zar', bahis: 50, ek, sure: 60, basla: { z: 1000 }, oyuncu: Object.fromEntries(Array.from({ length: n }, (_, i) => [i, { u: `u${i}` }])) }); const say = Array(13).fill(0); let uzadi = 0;
  for (let k = 0; k < 300; k++) { const n = 2 + (k % 9); const ek = [1, 3, 5][k % 3]; const l = []; let z = 2000 + k * 977; for (;;) { const s = kmasaOynat(`z${k}`, m(n, ek), l).s; if (s.bitti) { assert.equal(s.bitti.pay.reduce((a, b) => a + b, 0), n * 50); assert.equal(s.bitti.kazanan.length, 1); assert.equal(s.puan[s.bitti.kazanan[0]], Math.max(...s.puan)); s.gecmis.forEach((g) => g.zar.forEach((x) => { if (x) say[x[0] + x[1]]++; })); if (s.gecmis.length > ek) uzadi++; break; } l.push({ h: 'z', u: `u${Z.zarBekleyen(s)[0]}`, z: (z += 313) }); assert.ok(l.length < 400); } }
  const top = say.reduce((a, b) => a + b, 0); assert.ok(Math.abs(say[7] / top - 1 / 6) < 0.03 && Math.abs(say[2] / top - 1 / 36) < 0.015); assert.ok(uzadi > 10);
  const g = kmasaOynat('q', m(3, 1), [{ h: 'o|1', u: 'u0', z: 5000 }, { h: 'o|1', u: 'u0', z: 62000 }, { h: 'o|1', u: 'u2', z: 62100 }]); assert.ok(g.s.zar[1] && !g.s.zar[0]); assert.equal(g.uyari.length, 1); assert.ok(KNEDEN.zar);
});
const at = (s, sec, kac) => { const [v, k] = [s.vuran, 1 - s.vuran]; const n = `y${s.no}`; const [tv, tk] = [tuz(`v${s.no}`), tuz(`k${s.no}`)]; N.penaltiUygula(s, k, `a|${N.muhur(kac, tk, s.tohum, n)}`); N.penaltiUygula(s, v, `a|${N.muhur(sec, tv, s.tohum, n)}`); N.penaltiUygula(s, v, `b|${sec}|${tv}`); N.penaltiUygula(s, k, `b|${kac}|${tk}`); };
const sirali = (ek = 3) => { const s = N.penaltiKur({ bahis: 100, ek, tohum: 'k' }); N.penaltiHazir(s, 0); assert.equal(s.mod, null); N.penaltiHazir(s, 1); assert.equal(s.mod, 'sirali'); return s; };
test('penaltı sıralı: bir oyuncu vurur öbürü kurtarır, sonra yer değişir', () => {
  const s = sirali(); const ilk = s.vuran; assert.throws(() => N.penaltiUygula(structuredClone(s), 0, `b|1660|${tuz('a')}`)); at(s, '1660', '1'); assert.equal(s.skor[ilk], 1); assert.equal(s.vuran, 1 - ilk); assert.deepEqual([s.son.i, s.son.sonuc], [ilk, 'gol']); at(s, '1630', '3'); assert.equal(s.skor[1 - ilk], 0); assert.equal(s.son.sonuc, 'kurtardi'); assert.equal(s.vuran, ilk);
  const m = N.muhur('4', tuz('q'), 'k', 'y3'); N.penaltiUygula(s, 0, `a|${m}`); N.penaltiUygula(s, 1, `a|${N.muhur('0', tuz('w'), 'k', 'y3')}`); assert.throws(() => N.penaltiUygula(s, 0, `b|4|${tuz('q')}`)); N.penaltiUygula(s, 0, 'h|abcdef'); assert.equal(s.faz, 'ac', 'geç gelen klasik hamle yok sayılır');
});
test('penaltı sıralı: fark kapanmazsa biter, eşitlikte ikişer uzar, sonunda iade', () => {
  const s = sirali(); const ilk = s.vuran; for (let i = 0; i < 4; i++) { assert.equal(s.bitti, null); at(s, '1660', s.vuran === ilk ? '1' : '0'); } assert.deepEqual(s.bitti.kazanan, [ilk]);
  const u = sirali(); for (let i = 0; i < 6; i++) at(u, '1660', '0'); assert.equal(u.bitti, null); const v = u.vuran; at(u, '1660', '1'); assert.equal(u.bitti, null, 'öbürünün vuruş hakkı var'); at(u, '1660', '0'); assert.deepEqual(u.bitti.kazanan, [v]);
  const e = sirali(); for (let i = 0; i < 16; i++) { assert.equal(e.bitti, null); at(e, '1660', '0'); } assert.deepEqual(e.bitti.pay, [100, 100]);
});
test('penaltı: rakibin sayfası eskiyse klasik düzen, hazır işareti eskisinde etkisiz', () => { const s = N.penaltiKur({ bahis: 0, ek: 3, tohum: 'k' }); N.penaltiHazir(s, 0); tur(s, '0p0', '0p1'); assert.equal(s.mod, 'klasik'); N.penaltiHazir(s, 1); assert.equal(s.mod, 'klasik'); assert.deepEqual(s.skor, [1, 0]); });
test('penaltı sıralı: topa vurulan nokta, güç ve kaleci', () => {
  assert.deepEqual([[0, 8], [4, 8], [8, 8], [0, 0], [4, 0], [8, 0]].map(([x, y]) => N.hedefBolge(x, y)), [0, 1, 2, 3, 4, 5]); const v = N.siraliVurus;
  assert.equal(v(1, 7, 60, 0, 0), 'kurtardi'); assert.equal(v(1, 7, 60, 3, 0), 'gol'); assert.equal(v(1, 7, 30, 3, 0), 'kurtardi', 'yavaş topa yetişir'); assert.equal(v(1, 7, 30, 2, 0), 'gol'); assert.equal(v(4, 8, 60, 1, 0), 'kurtardi'); assert.equal(v(4, 0, 60, 5, 0), 'gol');
  assert.equal(v(1, 7, 80, 2, 0), 'gol', 'temiz vuruş auta gitmez'); assert.equal(v(1, 7, 99, 2, 40), 'aut'); assert.ok(N.autSansi(0, 8, 99) > N.autSansi(1, 7, 99));
});
test('turnuvadan çıkana dönüş süresi: hamle süresi bitince 90 saniye daha düşürülemez', () => {
  const z = Date.parse('2026-12-25T23:20:00+03:00'); const m = (ek, bz = z) => ({ oyun: 'penalti', bahis: 1, ek: 5, sure: 45, kurucu: 'a', z: bz - 9000, oyuncu: { 0: { u: 'a', z: bz - 8000 }, 1: { u: 'b', z: bz - 7000 } }, basla: { z: bz }, ...ek });
  const oyna = (mm, sn) => { const bz = mm.basla.z; const l = { 0: { h: 'x|9', u: 'a', z: bz + 100 }, 1: { h: 'x|9', u: 'b', z: bz + 200 } }; const s = kmasaOynat('t', mm, l, {}, {}); const d = s.bekleyen[0]; const kalan = d ? 'a' : 'b'; return kmasaOynat('t', mm, { ...l, 2: { h: `x|${d}`, u: kalan, z: s.son + sn * 1000 } }, {}, {}); };
  const tur = { tur: '902-penalti-0-0' }; assert.equal(!!oyna(m(tur), 46).s.bitti, false, 'süre biter bitmez elenmez'); assert.equal(!!oyna(m(tur), 134).s.bitti, false); assert.equal(!!oyna(m(tur), 136).s.bitti, true); assert.equal(!!oyna(m({}), 46).s.bitti, true, 'turnuva dışında eskisi gibi'); assert.equal(!!oyna(m(tur, z - 1800000), 46).s.bitti, true, 'eski sayfayla süren maç değişmez');
});
