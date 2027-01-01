// Transfer ve kimya düzeltmeleri (9.2.2): süren sezonda DUZEN_GUN'den önceki günler aynı kalır.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { DUZEN_GUN, KIS_GUN, HAK_AN, duzenKurali } from '../../src/oyunlar/lig/kis-kural.js';
import { KULUPLER, LIG_N, SERBEST } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, taraf } from '../../src/oyunlar/lig/sezon.js';
import { kadrosu, tasi, teklif, pazar, al, sat, engel, transferHakki, yeniKalan, YENI_MAC, TRANSFER_HAK } from '../../src/oyunlar/lig/transfer.js';
import { sezonuKur, islemUygula } from '../../src/oyunlar/lig/grup.js';
import { kadroEtkisi, birlikYaz } from '../../src/oyunlar/lig/kimya.js';
import { yerPuani, yanDuzen } from '../../src/oyunlar/lig/dizi.js';
import { otoPazar } from '../../src/oyunlar/lig/oto.js';
import { oyuncuAra, ARA_ILK } from '../../src/oyunlar/lig/ara.js';
import { transferEkrani } from '../../src/oyunlar/lig/ui-pazar.js';
import { kimyaKarti } from '../../src/oyunlar/lig/ui-kimya.js';
import { VARSAYILAN } from '../../src/oyunlar/lig/motor.js';

const oyna = (s) => (kupaSirasi(s) ? kupaOyna(s) : haftaOyna(s)); const esc = (x) => String(x); const arma = () => '<i></i>';
const L = (ek = {}) => ({ no: 1, tohum: 'duzen', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem: {}, ...ek });
const kr = (o) => JSON.stringify({ t: { ...VARSAYILAN, dizilis: '4-3-3' }, on: Array(11).fill(null), c: 'denge', o, e: '', g: 1 });
const ekran = (s, tr1, grup = { ad: (u) => u, kilit: () => 1e12 }) => transferEkrani(s, { esc, arma, coin: 0, tr1, ara: { f: { ...ARA_ILK }, n: 20 }, soru: null, mesaj: '', grup });

test('düzeltmeler süren sezonda DUZEN_GUN’den önce işlemez, sonraki sezonlarda baştan geçerlidir', () => {
  assert.deepEqual([DUZEN_GUN - 1, DUZEN_GUN].map((gun) => duzenKurali({ grup: 1, no: 1, gun })), [false, true]); assert.equal(duzenKurali({ grup: 1, no: 2, gun: 0 }), true); assert.equal(duzenKurali({}), true);
});
test('arkadaşa verilen teklif geri çekilir; oyuncu başka kulübe giderse bekleyen teklifler kendiliğinden düşer', () => {
  const s = sezonuKur(L(), DUZEN_GUN, 'b'); const A = s.sahip.a; s.kasa[s.sahip.b] = 900; const o = kadrosu(A).find((x) => x.mv !== 'K' && teklif(s, A, x.i)); const ver = (id) => islemUygula(s, { u: 'b', z: 1, tur: 'teklif', k: A, i: o.i, p: 400, id });
  assert.equal(ver('q1'), null); assert.match(ekran(s, 'al') + ekran(s, 'ara'), /Transfer/); assert.equal(islemUygula(s, { u: 'b', z: 2, tur: 'ret', k: A, i: o.i }), null); assert.equal(s.teklif.length, 0); assert.ok(islemUygula(s, { u: 'b', z: 3, tur: 'ret', k: A, i: o.i }), 'olmayan teklif çekilemez');
  assert.equal(ver('q2'), null); assert.equal(islemUygula(s, { u: 'a', z: 4, tur: 'sat', i: o.i }), null); assert.equal(s.teklif.length, 0);
});
test('bekleyen teklifin yanında geri çekme düğmesi vardır', () => {
  const s = sezonuKur(L(), DUZEN_GUN, 'b'); const A = s.sahip.a; s.kasa[s.sahip.b] = 900; const o = kadrosu(A).sort((x, y) => y.guc - x.guc)[0]; assert.equal(islemUygula(s, { u: 'b', z: 1, tur: 'teklif', k: A, i: o.i, p: 450, id: 'q' }), null);
  const h = transferEkrani(s, { esc, arma, coin: 0, tr1: 'ara', ara: { f: { ...ARA_ILK, ad: o.ad }, n: 20 }, soru: null, mesaj: '', grup: { ad: (u) => u, kilit: () => 1e12 } }); assert.ok(h.includes(`data-cek="${A}|${o.i}"`));
});
test('sakat ve cezalı oyuncu transfer listesinde ve satışta belli olur', () => {
  const s = sezonuKur(L(), DUZEN_GUN, 'a'); const x = pazar(s).find((y) => y.k < LIG_N); s.durum[x.k][x.i].sakat = 7; assert.match(ekran(s, 'al'), /Sakat, 7 maç/); const o = kadrosu(s.kulup)[3]; Object.assign(s.durum[s.kulup][o.i], { sakat: 0, ceza: 2 }); assert.match(ekran(s, 'sat'), /Cezalı: ligde 2 maç/);
});
test('yeni alınan oyuncu üç maç günü satılamaz, arkadaşa da gitmez; önceden gelenler serbesttir', () => {
  const s = sezonuKur(L(), DUZEN_GUN, 'a'); const A = s.sahip.a; const B = s.sahip.b; s.kasa[A] = 900; s.kasa[B] = 900; const x = pazar(s)[0]; assert.equal(al(s, A, x.k, x.i), null); const i = KULUPLER[A].oyuncular.length - 1;
  assert.equal(YENI_MAC, 3); assert.equal(yeniKalan(s, A, i), 3); assert.equal(yeniKalan(s, A, 0), 0); assert.equal(teklif(s, A, i), null); assert.ok(sat(s, A, i)); assert.match(islemUygula(s, { u: 'b', z: 1, tur: 'teklif', k: A, i, p: 400, id: 'q' }), /3 maç sonra/); assert.match(ekran(s, 'sat'), /3 maç sonra satılabilir/);
  oyna(s); assert.equal(yeniKalan(s, A, i), 2); oyna(s); oyna(s); assert.equal(yeniKalan(s, A, i), 0);
  const e = sezonuKur(L(), DUZEN_GUN - 1, 'a'); e.kasa[A] = 900; const y = pazar(e)[0]; assert.equal(al(e, A, y.k, y.i), null); assert.equal(yeniKalan(e, A, KULUPLER[A].oyuncular.length - 1), 0);
});
test('oto yalnız en az 3 güç katan oyuncuya hak harcar', () => {
  const o = Object.fromEntries(Array.from({ length: 20 }, (_, g) => [g, { a: kr('kdtbsapyf'), b: kr('kdtbsapyf') }])); const as = (k, mv) => { const n = { K: 1, D: 4, O: 3, F: 3 }[mv]; return kadrosu(k).filter((x) => x.mv[0] === mv).sort((a, b) => b.guc - a.guc)[n - 1].guc; }; let n = 0;
  for (let t = 0; t < 6; t++) for (const g of [DUZEN_GUN, DUZEN_GUN + 2]) { const s = sezonuKur(L({ tohum: `ot${t}`, karar: o }), g, 'a'); for (const k of s.insan) { s.kasa[k] = 300; const once = s.tr.length; const esk = Object.fromEntries(['K', 'D', 'O', 'F'].map((m) => [m, as(k, m)])); otoPazar(s, [[k, { oto: 'p' }]]); for (const [a, i, b] of s.tr.slice(once)) if (b === k) { n++; const q = KULUPLER[a].oyuncular[i]; assert.ok(q.guc >= esk[q.mv[0]] + 3, `${q.ad} ${q.guc} ${esk[q.mv[0]]}`); } } } assert.ok(n > 0);
});
test('“yalnız alabileceklerim” süzgeci transfer hakkı ya da kadro dolunca arkadaşların oyuncularını da göstermez', () => {
  const s = sezonuKur(L(), DUZEN_GUN, 'a'); s.kasa[s.kulup] = 900; s.firsat.l = []; const f = { ...ARA_ILK, alinir: true }; assert.ok(oyuncuAra(s, f).l.some((x) => x.k === s.sahip.b)); for (const x of pazar(s)) if (transferHakki(s, s.kulup)) al(s, s.kulup, x.k, x.i); assert.equal(transferHakki(s, s.kulup), 0); assert.equal(oyuncuAra(s, f).l.length, 0);
  const h = transferEkrani(s, { esc, arma, coin: 0, tr1: 'ara', ara: { f, n: 20 }, soru: null, mesaj: '', grup: null }); assert.match(h, /Yalnız alabileceklerim/); assert.match(h, /transfer hakkın doldu/i); assert.equal(TRANSFER_HAK, 4);
});
test('mevki uyumu: tam yeri tam, kendi hattının başka yeri yarım, başka hat sıfır; ayrıntısı bilinmeyen hattından tam alır', () => {
  const p = (mv, yer, n) => yerPuani({ mv, yer }, '4-3-3', n); assert.deepEqual([1, 2, 4].map((n) => p('D', 'SĞB', n)), [0.5, 0.5, 1]); assert.equal(p('D', 'SĞB STP', 2), 1); assert.equal(p('O', 'DOS', 2), 0); assert.equal(p('D', '', 1), 1); assert.equal(p('F', 'SNT', 9), 1); assert.equal(p('F', 'SNT', 8), 0.5); assert.equal(p('OF', 'SLK', 8), 1); assert.equal(p('OF', 'SLK', 10), 0.5); assert.equal(p('O', 'MO', 6), 1);
  for (const d of ['4-4-2', '4-2-3-1', '3-5-2', '3-4-3', '5-3-2', '5-4-1']) for (let n = 0; n < 11; n++) assert.ok(Number.isFinite(yerPuani({ mv: 'D', yer: 'STP' }, d, n)));
});
test('otomatik kurulan 11 aynı hat içinde doğru yanına dizilir, oyuncular değişmez, boş yer yerinde kalır', () => {
  const k = { oyuncular: [['K', 'KL'], ['D', 'SĞB'], ['D', 'STP'], ['D', 'STP'], ['D', 'SLB'], ['O', 'MO'], ['O', 'DOS'], ['O', 'OK'], ['OF', 'SĞK'], ['F', 'SNT'], ['OF', 'SLK']].map(([mv, yer], i) => ({ i, mv, yer })) }; const on = Array.from({ length: 11 }, (_, i) => i);
  assert.deepEqual(yanDuzen(k, on, '4-3-3'), [0, 4, 2, 3, 1, 5, 6, 7, 10, 9, 8]); const b = [...on]; b[2] = null; const r = yanDuzen(k, b, '4-3-3'); assert.equal(r[2] === null || r[3] === null, true); assert.deepEqual([...r].filter((x) => x !== null).sort((x, y) => x - y), b.filter((x) => x !== null));
  const s = yeniSezon(-1, 'yd'); for (let c = 0; c < LIG_N; c++) { const T = taraf(s, c, (c + 1) % LIG_N, true); assert.deepEqual(yanDuzen(KULUPLER[c], T.on11, T.t.dizilis), T.on11); }
});
test('yeni transfer, gelmeden önceki maçlarda takımla birlikte sayılmaz; yedekte bekleyenden geride başlar ve beş maçta alışır', () => {
  const s = yeniSezon(0, 'yu'); for (let n = 0; n < 7; n++) oyna(s); const on = [...s.birlik[0].at(-1)]; const n = on.findIndex((i, q) => q > 4 && KULUPLER[0].oyuncular[i].mv === 'O'); const yd = kadrosu(0).find((o) => o.mv === 'O' && !s.birlik[0].some((m) => m.includes(o.i))); const q = KULUPLER.findIndex((k, j) => j >= LIG_N && j < SERBEST && k.oyuncular.some((o) => o.mv === 'O')); const y = tasi(s, q, KULUPLER[q].oyuncular.find((o) => o.mv === 'O').i, 0, 1);
  const b = (i) => { const l = [...on]; l[n] = i; return kadroEtkisi(s, 0, l).birlik; }; if (yd) assert.ok(b(yd.i) > b(y) + 0.03); const ilk = b(y); for (let m = 0; m < 5; m++) { const l = [...on]; l[n] = y; birlikYaz(s, 0, l); } assert.ok(b(y) > ilk + 0.05); assert.equal(b(y), 1);
});
test('kötü kurulan takım güç kaybeder: orta kimya sıfıra yakındır, artı ve eksi aynı genişliktedir', () => {
  const s = yeniSezon(-1, 'ks'); for (let n = 0; n < 10; n++) oyna(s); const l = Array.from({ length: LIG_N }, (_, k) => kadroEtkisi(s, k, s.birlik[k].at(-1), '4-3-3')); assert.ok(l.every((x) => Math.abs(x.kimyaGuc) <= 2.5)); assert.ok(l.some((x) => x.kimyaGuc < 0), 'düşük kimyalı takım eksi alır'); assert.ok(l.some((x) => x.kimyaGuc > 0));
  const e = { ...s, grup: 1, no: 1, gun: DUZEN_GUN - 1 }; assert.ok(Array.from({ length: LIG_N }, (_, k) => kadroEtkisi(e, k, s.birlik[k].at(-1), '4-3-3').kimyaGuc).every((x, k) => x >= l[k].kimyaGuc));
});
test('kimya kartı deplasman katkısını, yerinde oynamayanı ve alışmakta olan transferi yazar', () => {
  const s = yeniSezon(0, 'kk'); for (let n = 0; n < 6; n++) oyna(s); const yas = kadrosu(0).filter((o) => o.yas >= 30 && o.mv !== 'K').slice(0, 2); const on = [...s.on]; yas.forEach((o, n) => { if (!on.includes(o.i)) on[5 + n] = o.i; }); const q = KULUPLER.findIndex((k, j) => j >= LIG_N && j < SERBEST); const y = tasi(s, q, KULUPLER[q].oyuncular.find((o) => o.mv === 'F').i, 0, 1); on[9] = y; const sb = kadrosu(0).find((o) => o.yer === 'SĞB'); if (sb) { const m = on.indexOf(sb.i); if (m >= 0) [on[m], on[1]] = [on[1], on[m]]; else on[1] = sb.i; } s.on = on;
  const h = kimyaKarti(s, { esc }); assert.match(h, /[Dd]eplasmanda .*\+0,\d güç/); assert.match(h, /5 maçta alışır/); if (sb) { assert.ok(h.includes('Yerinde oynamayan')); assert.ok(h.includes('data-is="yandiz"')); }
});
test('süren sezonda düzeltme gününe kadar oynanan her şey aynıdır, yalnız kural günü gelince değişir', () => {
  const s = sezonuKur(L(), DUZEN_GUN, 'a'); assert.ok(s.durum.flat().every((d) => d.geldi === undefined && d.uyum === undefined)); assert.equal(engel(s, s.sahip.a, s.sahip.b, 0, 1), 'Bu kulübün menajeri var; önce onunla anlaşmalısın.');
});
test('ilk sezonda transfer hakkı 31 Aralık 20.30’dan sayılır: önceki alımlar 4 haktan düşmez, ekran bunu yazar', () => {
  const karar = Object.fromEntries([0, 1, 2, 3, 4, 5].map((g) => [g, { a: kr('') }])); const islem = {}; let kac = 0;
  for (const g of [2, 3]) { const s = sezonuKur(L({ karar, islem }), g, 'a'); if (transferHakki(s, s.kulup) !== Infinity) assert.fail('eski günde sınır yok'); const x = pazar(s).filter((y) => y.ucret <= s.kasa[s.kulup] / 2).slice(0, 2); islem[g] = Object.fromEntries(x.map((y, n) => [`i${n}`, { tur: 'al', u: 'a', k: y.k, i: y.i, z: n + 1 }])); }
  const s = sezonuKur(L({ karar, islem }), KIS_GUN, 'a'); kac = s.tr.filter((x) => x[2] === s.kulup).length; assert.ok(kac >= 4, `${kac} alım`); s.firsat.l = []; const sonra = s.tr.slice(s.hakBas).filter((x) => x[2] === s.kulup).length; assert.equal(transferHakki(s, s.kulup), TRANSFER_HAK - sonra); assert.equal(sonra, 0);
  assert.match(ekran(s, 'al'), /4 transfer hakkın var\.<\/b> Haklar 31 Aralık 20\.30’dan sayılır, önceki transferler düşmez\./); s.hafta = 17; assert.doesNotMatch(ekran(s, 'al'), /31 Aralık/);
  const once = sezonuKur(L({ karar, islem, simdi: HAK_AN - 1 }), KIS_GUN, 'a'); once.firsat.l = []; assert.equal(transferHakki(once, once.kulup), 0, 'saat gelmeden eski sayım'); const ert = sezonuKur(L({ karar, islem }), KIS_GUN + 1, 'a'); ert.firsat.l = []; assert.equal(transferHakki(ert, ert.kulup), 4, 'ertesi gün de sürer');
  const s5 = sezonuKur(L({ karar, islem }), KIS_GUN, 'a'); const p = pazar(s5).find((x) => !engel(s5, s5.kulup, x.k, x.i)); assert.ok(p); const g5 = (z) => sezonuKur(L({ karar, islem: { ...islem, [KIS_GUN]: { q: { tur: 'al', u: 'a', k: p.k, i: p.i, z } } } }), KIS_GUN, 'a'); const aldi = (x) => x.tr.some((t) => t[0] === p.k && t[1] === p.i && t[2] === x.kulup); assert.equal(aldi(g5(HAK_AN - 1)), false); assert.equal(aldi(g5(HAK_AN)), true); assert.doesNotMatch(ekran(Object.assign(yeniSezon(0, 'tek'), { oto: '' }), 'al', null), /31 Aralık/);
});
