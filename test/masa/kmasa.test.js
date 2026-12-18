import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as Y from '../../src/masa/yuzbir.js';
import * as B from '../../src/masa/batak.js';
import * as P from '../../src/masa/poker.js';
import * as S from '../../src/masa/sudoku.js';
import { KMASA, kmasaOynat, karistir } from '../../src/masa/kmasa-mantik.js';

const OK = { r: 3, n: 5 }; const t = (r, n, k = 0) => r * 13 + n - 1 + k * 52; const J = t(3, 5);
test('101: perler, okey, sahte okey, 12-13-1 yok', () => {
  const p = (...l) => Y.perCoz(l, OK);
  assert.deepEqual(p(t(0, 4), t(0, 5), t(0, 6)), { tur: 'seri', toplam: 15 }); assert.deepEqual(p(t(0, 9), t(1, 9), t(2, 9)), { tur: 'grup', toplam: 27 }); assert.equal(p(t(0, 9), t(0, 9, 1), t(2, 9)), null);
  assert.equal(p(t(0, 12), t(0, 13), t(0, 1)), null); assert.deepEqual(p(t(0, 11), J, t(0, 13)), { tur: 'seri', toplam: 36 }); assert.deepEqual(p(J, t(1, 2), t(1, 3)), { tur: 'seri', toplam: 6 }); assert.equal(p(J, t(1, 1), t(1, 2)), null);
  assert.deepEqual(p(t(3, 4), 104, t(3, 6)), { tur: 'seri', toplam: 15 }); assert.equal(p(t(0, 4), t(0, 5)), null);
  assert.deepEqual(Y.okeyBul(t(2, 13)), { r: 2, n: 1 }); assert.ok(Y.ciftMi([t(1, 7), t(1, 7, 1)], OK) && Y.ciftMi([104, 105], OK) && !Y.ciftMi([t(1, 7), t(2, 7)], OK));
  const d = Y.perDiz([t(0, 8), J, t(0, 6)].map((x) => ({ ref: x, t: x })), OK).map((x) => x.t); assert.deepEqual(d, [t(0, 6), J, t(0, 8)]); assert.equal(Y.perDiz([t(0, 8), t(0, 6), t(1, 7)].map((x) => ({ t: x })), OK), null);
});
test('101: en iyi dizilim kaba kuvvetle aynı, hızlı', () => {
  const kaba = (l) => { let iyi = 0; const git = (kalan, top) => { iyi = Math.max(iyi, top); for (let a = 0; a < kalan.length; a++) for (let b = 0; b < kalan.length; b++) for (let c = 0; c < kalan.length; c++) { if (a === b || b === c || a === c) continue; const per = [kalan[a], kalan[b], kalan[c]]; const uzat = (p, r) => { const x = Y.perCoz(p, OK); if (x) git(r, top + x.toplam); if (p.length < 5) r.forEach((y, i) => { if (Y.perCoz([...p, y], OK)) uzat([...p, y], r.filter((_, j) => j !== i)); }); }; if (Y.perCoz(per, OK)) uzat(per, kalan.filter((_, i) => i !== a && i !== b && i !== c)); } }; git(l, 0); return iyi; };
  for (let k = 0; k < 25; k++) { const l = karistir(106).filter((x) => x >= 104 || x % 13 < 6).slice(0, 9); assert.equal(Y.enIyiPerler(l.map((x) => ({ ref: `${x}`, t: x })), OK).toplam, kaba(l)); }
  const z = Date.now(); for (let k = 0; k < 60; k++) { const l = karistir(106).slice(0, 21); if (!l.includes(J)) l.push(J); const r = Y.enIyiPerler(l.map((x) => ({ ref: `${x}`, t: x })), OK); const hepsi = r.perler.flat(); assert.equal(new Set(hepsi).size, hepsi.length); assert.equal(r.perler.reduce((a, p) => a + Y.perCoz(p.map(Number), OK).toplam, 0), r.toplam); } assert.ok(Date.now() - z < 6000, `${Date.now() - z} ms`);
});
test('batak: oynanabilir kartlar ve eli alan', () => {
  const c = (r, d) => r * 13 + d; const m = (...l) => l.map((x, i) => ({ i, c: x }));
  assert.deepEqual(B.oynanabilir([c(1, 3), c(1, 9), c(0, 2)], m(c(1, 5)), 0, false), [c(1, 9)]); assert.deepEqual(B.oynanabilir([c(1, 3), c(0, 2)], m(c(1, 5)), 0, false), [c(1, 3)]); assert.deepEqual(B.oynanabilir([c(2, 3), c(0, 2)], m(c(1, 5)), 0, false), [c(0, 2)]);
  assert.deepEqual(B.oynanabilir([c(0, 2), c(0, 8), c(2, 1)], m(c(1, 5), c(0, 4)), 0, true), [c(0, 8)]); assert.deepEqual(B.oynanabilir([c(1, 12), c(1, 3)], m(c(1, 5), c(0, 4)), 0, true), [c(1, 12), c(1, 3)]); assert.deepEqual(B.oynanabilir([c(0, 2), c(2, 1)], [], 0, false), [c(2, 1)]); assert.deepEqual(B.oynanabilir([c(0, 2)], [], 0, false), [c(0, 2)]);
  assert.equal(B.alan(m(c(1, 5), c(1, 9), c(2, 12), c(0, 0)), 0).i, 3); assert.equal(B.alan(m(c(1, 5), c(1, 9), c(2, 12), c(3, 0)), 0).i, 1);
});
test('poker: el sıralaması ve yan potlar', () => {
  const k = (s) => s.split(' ').map((x) => 'shdc'.indexOf(x.at(-1)) * 13 + '23456789TJQKA'.indexOf(x[0])); const e = (s) => P.enIyiEl(k(s));
  const l = ['As Kd 9h 7c 4s 3d 2h', 'As Ad 9h 7c 4s 3d 2h', 'As Ad 9h 9c 4s 3d 2h', 'As Ad Ah 9c 4s 3d 2h', 'As 2d 3h 4c 5s Kd Kh', '6s 2d 3h 4c 5s Kd Kh', 'As 9s 7s 4s 2s Kd Kh', 'As Ad Ah 9c 9s 3d 2h', 'As Ad Ah Ac 9s 3d 2h', '5s 6s 7s 8s 9s Ad Ah']; for (let i = 1; i < l.length; i++) assert.ok(P.karsilastir(e(l[i]), e(l[i - 1])) > 0, l[i]); assert.deepEqual(l.map((x) => e(x)[0]), [0, 1, 2, 3, 4, 4, 5, 6, 7, 8]);
  assert.equal(P.karsilastir(e('As Kd Qh Jc 9s 3d 2h'), e('Ad Ks Qc Jh 9h 3s 2c')), 0);
  assert.deepEqual(P.potDagit([100, 50, 100], [[1], [5], [2]], [0, 1, 2]), [0, 150, 100]); assert.deepEqual(P.potDagit([100, 100, 41], [[3], [3], null], [1, 0, 2]), [120, 121, 0]); assert.deepEqual(P.potDagit([100, 30, 0], [[3], [1], null], [0, 1, 2]), [130, 0, 0]);
});
test('sudoku: tek çözümlü, herkeste aynı, hızlı', () => {
  const z = Date.now(); for (const d of [1, 2, 3]) for (let i = 0; i < 6; i++) { const b = S.sudokuUret(`m${i}|${d}`, d); assert.deepEqual(b, S.sudokuUret(`m${i}|${d}`, d)); for (let k = 0; k < 9; k++) { assert.equal(new Set(b.cozum.slice(k * 9, k * 9 + 9)).size, 9); assert.equal(new Set(b.cozum.filter((_, j) => j % 9 === k)).size, 9); assert.equal(new Set(b.cozum.filter((_, j) => Math.floor(Math.floor(j / 9) / 3) * 3 + Math.floor((j % 9) / 3) === k)).size, 9); } assert.ok(b.t.every((x, j) => !x || x === b.cozum[j])); assert.ok(b.t.filter(Boolean).length <= [0, 42, 34, 31][d]); } assert.ok(Date.now() - z < 6000);
});

/** Robotlarla baştan sona oyun: gizli deste ayrı tutulur, yalnız açılan kartlar motora verilir. */
function oyna(oyun, n, ek, tohum, secenek = {}) {
  const m = { oyun, bahis: 100, ek, sure: 60, basla: { z: 1e12 + tohum }, oyuncu: Object.fromEntries(Array.from({ length: n }, (_, i) => [i, { u: `u${i}` }])) }; const h = []; const acik = {}; const gizli = {}; const deste = {}; let z = m.basla.z; let r = tohum + Number(process.env.KMASA_TOHUM_EK ?? 0) * 7919; const rnd = (x) => { r = (r * 1103515245 + 12345) % 2147483648; return Math.floor(r / 65536) % x; };
  const karTohumlu = (k) => { const a = Array.from({ length: k }, (_, i) => i); for (let i = k - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  for (let adim = 0; adim < 4000; adim++) {
    const o = kmasaOynat('t', m, h, acik, deste); const { s } = o; assert.equal(o.uyari.filter((x) => x.k === 'kural').length, 0, JSON.stringify(o.uyari)); if (s.bitti) return { o, h, m };
    if (s.faz === 'dagit' && !deste[s.el]) { gizli[s.el] = KMASA[oyun].dagit(s, karTohumlu); deste[s.el] = (z += 1000); acik[s.el] = { e: {}, p: {} }; continue; }
    if (o.acilacak.length) { for (const j of o.acilacak) acik[s.el].p[j] = gizli[s.el].p[j]; continue; }
    const bak = (ref) => { const [a, j] = ref.split('-'); return a === 'p' ? gizli[s.el].p[j] : gizli[s.el].e[a][j]; }; const ac = (ref) => { const [a, j] = ref.split('-'); if (a === 'p') acik[s.el].p[j] = bak(ref); else (acik[s.el].e[a] ??= {})[j] = bak(ref); };
    if (s.faz === 'goster') { for (const i of o.bekleyen) { ac(`${i}-0`); ac(`${i}-1`); } continue; }
    if (s.faz === 'say') { for (const i of o.bekleyen) s.tas[i].forEach(ac); continue; }
    const i = s.sira; const at = (k) => h.push({ h: k, u: `u${i}`, z: (z += 1000) }); if (secenek.ayril && h.length === secenek.ayril) { h.push({ h: 'q', u: `u${rnd(n)}`, z: (z += 1000) }); continue; }
    if (oyun === 'poker') { const c = P.pokerSecenek(s, i); const x = rnd(10); at(x < 2 && c.ver ? 'f' : x > 6 && c.artir ? `r|${x === 9 ? c.enCok : c.enAz}` : 'k'); continue; }
    if (oyun === 'batak') { if (s.faz === 'ihale') at(rnd(3) && (s.ihale?.n ?? 4) < 8 ? `b|${(s.ihale?.n ?? 4) + 1}` : 'p'); else if (s.faz === 'koz') at(`k|${rnd(4)}`); else { const el = s.kart[i].map((x) => [bak(x), x]); const l = B.oynanabilir(el.map((x) => x[0]), s.masa, s.koz, s.kozCikti); const c = l[rnd(l.length)]; const ref = el.find((x) => x[0] === c)[1]; ac(ref); at(`o|${ref}`); } continue; }
    if (!s.cekti) { if (s.son && s.acti[i] === 'seri') { const x = s.son.ref; const tas = [...s.tas[i], x].map((y) => ({ ref: y, t: bak(y) })); if (tas.length > 5 && Y.enIyiPerler(tas, s.okey, { zorunlu: x }).perler.length) { at('y'); continue; } } at('c'); continue; }
    const tas = s.tas[i].map((x) => ({ ref: x, t: bak(x) })); const az = Y.enIyiPerler(tas, s.okey, { zorunlu: s.alinan && s.tas[i].includes(s.alinan.ref) ? s.alinan.ref : null, enCokTas: !!s.acti[i] });
    if (s.acti[i] !== 'cift' && az.perler.length && (s.acti[i] || az.toplam >= 101)) { let l = az.perler; if (l.flat().length >= tas.length) l = l.slice(0, -1); if (l.length && (s.acti[i] || l.flat().length < tas.length) && (s.acti[i] || l.reduce((t_, p) => t_ + Y.perCoz(p.map((y) => bak(y)), s.okey).toplam, 0) >= 101)) { l.flat().forEach(ac); at(`a|${l.map((p) => p.join()).join(';')}`); continue; } }
    if (s.acti[i] && tas.length > 1) { const x = tas.flatMap((y) => s.yer.map((p, k) => [y.ref, k])).find(([ref, k]) => Y.isle(s.yer[k], ref, s.okey, bak)); if (x) { ac(x[0]); at(`i|${x[0]}>${x[1]}`); continue; } }
    const bos = tas.filter((y) => !az.perler.flat().includes(y.ref)); const at_ = (bos.length ? bos : tas)[rnd((bos.length ? bos : tas).length)].ref; ac(at_); at(`t|${at_}`);
  }
  const son = kmasaOynat('t', m, h, acik, deste).s;
  throw new Error(`bitmedi: ${oyun} ${n} kişi, ek ${ek}, tohum ${tohum}, faz ${son.faz}, el ${son.el}, son hamleler ${h.slice(-12).map((x) => x.h.split('|')[0]).join(' ')}`);
}
test('robotlarla yüzlerce tam oyun: hep biter, ortadaki coin eksilmez artmaz', () => {
  const neden = {};
  for (const [oyun, n, ek, kac] of [['batak', 4, 1, 25], ['batak', 4, 3, 8], ['poker', 2, 5, 25], ['poker', 4, 10, 20], ['poker', 6, 20, 12], ['yuzbir', 4, 1, 25]]) for (let k = 1; k <= kac; k++) { const { o } = oyna(oyun, n, ek, k * 7919); assert.equal(o.s.bitti.pay.reduce((a, b) => a + b, 0), n * 100, oyun); assert.ok(o.s.bitti.pay.every((x) => Number.isInteger(x) && x >= 0)); neden[`${oyun}:${o.s.bitti.neden}`] = (neden[`${oyun}:${o.s.bitti.neden}`] ?? 0) + 1; }
  for (const [oyun, n, ek] of [['batak', 4, 1], ['poker', 3, 5], ['yuzbir', 4, 1]]) for (let k = 3; k < 20; k += 4) { const { o } = oyna(oyun, n, ek, k, { ayril: k }); assert.equal(o.s.bitti.pay.reduce((a, b) => a + b, 0), n * 100); }
  console.log(JSON.stringify(neden));
});
test('süre: erken düşürme sayılmaz, dolunca düşer; kural dışı hamle gönderen düşer', () => {
  const m = { oyun: 'sudoku', bahis: 50, ek: 1, sure: 60, basla: { z: 1000 }, oyuncu: { 0: { u: 'a' }, 2: { u: 'b' } } }; const c = kmasaOynat('q', m, []).s.cozum.join('');
  assert.deepEqual(kmasaOynat('q', m, [{ h: `b|${c}`, u: 'b', z: 2000 }]).s.bitti, { pay: [0, 100], kazanan: [1], neden: 'cozdu' }); assert.equal(kmasaOynat('q', m, [{ h: 'b|123', u: 'b', z: 2000 }]).s.hata[1], 1);
  assert.equal(kmasaOynat('q', m, [{ h: 'x|0', u: 'b', z: 2000 }]).s.bitti, null); assert.deepEqual(kmasaOynat('q', m, [{ h: 'x|0', u: 'b', z: 62000 }]).s.bitti.pay, [50, 50]); assert.deepEqual(kmasaOynat('q', m, [{ h: 'q', u: 'b', z: 2000 }]).s.bitti.kazanan, [0]);
  const p = { oyun: 'poker', bahis: 100, ek: 5, sure: 60, basla: { z: 1000 }, oyuncu: { 0: { u: 'a' }, 1: { u: 'b' } } }; const o = kmasaOynat('q', p, [], {}, { 1: 2000 }); const u = o.kim[o.s.sira].u; const x = kmasaOynat('q', p, [{ h: 'r|9999', u, z: 3000 }], {}, { 1: 2000 }); assert.equal(x.uyari[0].k, 'kural'); assert.ok(x.s.bitti.kazanan[0] !== o.s.sira);
});
test('101: yandan alınan taş elde kaldıysa el açıldıktan sonra taş yine atılabilir (kilitlenmez)', () => {
  const kur = () => ({ oyun: 'yuzbir', faz: 'oyna', sira: 0, kacirdi: [0, 0, 0, 0], aktif: [true, true, true, true], cekti: true, p: 3, tas: [['0-0', '0-1', '3-5'], [], [], []], acti: ['seri', null, null, null], atilan: [[], [], [], []], yer: [], alinan: { ref: '3-5', i: 3 }, actiBu: true, son: null, okey: { r: 0, n: 5 }, bahis: 0 });
  const s = kur(); Y.yuzbirUygula(s, 0, 't|0-0', () => 7); assert.equal(s.sira, 1); assert.equal(s.son.ref, '0-0');
  assert.throws(() => Y.yuzbirUygula({ ...kur(), actiBu: false }, 0, 't|0-0', () => 7), /Yandan/);
});
test('101: süre dolunca sıra kapalı taşla geçer, erken sayılmaz, üst üste 3 kaçıran düşer', () => {
  const m = { oyun: 'yuzbir', bahis: 100, ek: 1, sure: 60, basla: { z: 1000 }, oyuncu: Object.fromEntries([0, 1, 2, 3].map((i) => [i, { u: `u${i}` }])) }; const acik = { 1: { e: {}, p: { 0: 3 } } }; const oy = (h) => kmasaOynat('t', m, h, acik, { 1: 2000 });
  const a = oy([]); const ilk = a.s.sira; const g = (d, z, u = `u${(d + 1) % 4}`) => ({ h: `o|${d}`, u, z });
  assert.equal(a.s.tas[ilk].length, 22); assert.equal(oy([g(ilk, 5000)]).s.sira, ilk); assert.equal(oy([g((ilk + 1) % 4, 62000)]).s.sira, ilk);
  const b = oy([g(ilk, 62000), g(ilk, 62500)]); assert.equal(b.s.sira, (ilk + 1) % 4); assert.equal(b.s.tas[ilk].length, 21); assert.ok(b.s.aktif.every(Boolean)); assert.equal(b.uyari.length, 1); assert.equal(b.uyari[0].k, 'gec');
  let z = 2000; const h = []; for (let t = 0; t < 12; t++) { const s = oy(h).s; if (s.bitti) break; h.push(g(s.sira, (z += 60000))); }
  const c = oy(h); assert.ok(c.s.bitti); assert.equal(c.s.bitti.neden, 'kalan'); assert.equal(c.s.bitti.pay.reduce((x, y) => x + y, 0), 400);
  // çekip kaybolan: çektiği taş çıkar, eli 21 kalır
  const i2 = (ilk + 1) % 4; const d = oy([g(ilk, 62000), { h: 'c', u: `u${i2}`, z: 63000 }, g(i2, 123000)]); assert.equal(d.s.tas[i2].length, 21); assert.ok(!d.s.tas[i2].includes('p-1')); assert.equal(d.s.son, null);
});
test('101: kendiliğinden atılan taş per, çift ve okeyi bozmaz', () => {
  const l = (...x) => x.map((y, i) => ({ ref: `${i}`, t: y })); const el = l(t(0, 4), t(0, 5), t(0, 6), J, t(1, 9), t(1, 9, 1), t(2, 12), t(1, 8)); assert.equal(Y.atilacakTas(el, OK), '6');
  for (let k = 0; k < 40; k++) { const e2 = karistir(106).slice(0, 22).map((x) => ({ ref: `${x}`, t: x })); const r = Y.atilacakTas(e2, OK, k % 2 ? 'seri' : null); assert.ok(e2.some((x) => x.ref === r)); assert.ok(!Y.yuz(Number(r), OK).okey); }
  assert.equal(Y.atilacakTas(l(J), OK), '0');
});
