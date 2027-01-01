import { test } from 'node:test'; import assert from 'node:assert/strict';
import { KIS_GUN, kisKurali, sariCezasi, kulvarda, cezaYaz, elPayi, elCarpani, EL_GUC } from '../../src/oyunlar/lig/kis-kural.js';
import { KULUPLER, LIG_N, SERBEST } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, enIyi, oynar, gunDurumu, gucEki, yedekler, puanDurumu, taraf, FIKSTUR } from '../../src/oyunlar/lig/sezon.js';
import { kulupGucu, kadrosu, tasi, engel, donem, verebilir, pazar, al, transferHakki, TRANSFER_HAK } from '../../src/oyunlar/lig/transfer.js';
import { sezonuKur, temizKarar, disiYaz } from '../../src/oyunlar/lig/grup.js';
import { formYukle, formGunu, formEki } from '../../src/oyunlar/lig/form.js';
import { firsatEngel } from '../../src/oyunlar/lig/firsat.js';
import { kadroEtkisi, yildizKaybi } from '../../src/oyunlar/lig/kimya.js';
import { otoUygula } from '../../src/oyunlar/lig/oto.js';
import { oyuncuAra, ARA_ILK } from '../../src/oyunlar/lig/ara.js';
import { VARSAYILAN } from '../../src/oyunlar/lig/motor.js';
import { kulupFormu, kaydaEkle, aylar } from '../../araclar/lig/form.mjs';

const oyna = (s) => (kupaSirasi(s) ? kupaOyna(s) : haftaOyna(s)); const K = (id) => KULUPLER.findIndex((k) => k.id === id); const T0 = { ...VARSAYILAN, dizilis: '4-3-3' };
const L = (ek = {}) => ({ no: 1, tohum: 'kis', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem: {}, ...ek }); const kr = (ek) => JSON.stringify({ t: T0, on: Array(11).fill(null), c: 'denge', o: '', e: '', g: 1, ...ek });
test('yeni kurallar süren sezonda 5. günden önce işlemez', () => { assert.equal(kisKurali({ grup: 1, no: 1, gun: KIS_GUN - 1 }), false); assert.equal(kisKurali({ grup: 1, no: 1, gun: KIS_GUN }), true); assert.equal(kisKurali({ grup: 1, no: 2, gun: 0 }), true); assert.equal(kisKurali({}), true); assert.equal(donem(sezonuKur(L(), 4, 'a')), -1); assert.equal(donem(sezonuKur(L(), 5, 'a')), 0); assert.equal(donem(sezonuKur(L(), 12, 'a')), 0); assert.equal(donem(sezonuKur(L(), 13, 'a')), -1); });
test('Avrupa kulübü en iyi oyuncularını satsa da gücü düşmez; yerine gelen bot satılmaz ve aramada çıkmaz', () => {
  const s = yeniSezon(0, 'bot'); for (const id of ['e86', 'e103', KULUPLER.find((k) => k.kupa === 'kl').id]) {
    const k = K(id); const g = kulupGucu(k); const n = kadrosu(k).length; for (let i = 0; i < 6; i++) { const o = [...kadrosu(k)].filter((x) => !x.bot && verebilir(k, x)).sort((a, b) => b.guc - a.guc)[0]; tasi(s, k, o.i, 0, 1); } assert.ok(Math.abs(kulupGucu(k) - g) < 1e-9, id); assert.equal(kadrosu(k).length, n); assert.equal(new Set(kadrosu(k).map((o) => o.no)).size, n);
    const b = kadrosu(k).find((o) => o.bot); s.kasa[0] = 900; assert.match(engel(s, 0, k, b.i, 1), /satılık değil/); assert.ok(!oyuncuAra(s, { ...ARA_ILK, kulup: String(k) }).l.some((x) => KULUPLER[k].oyuncular[x.i].bot)); }
});
test('süren sezonda önceden zayıflayan Avrupa kulüpleri de 5. günde eski gücüne döner, sezon boyu düşmez', () => {
  const p = (f) => KULUPLER.slice(LIG_N, SERBEST).map((_, i) => f(i + LIG_N)); yeniSezon(-1, 'x'); const ilk = p(kulupGucu); const o = Object.fromEntries(Array.from({ length: 30 }, (_, g) => [g, { a: kr({ o: 'kdtbsapyf' }), b: kr({ o: 'kdtbsapyf' }) }]));
  for (const g of [5, 12, 30]) { const s = sezonuKur(L({ karar: o }), g, 'a'); assert.ok(s.tr.length); p(kulupGucu).forEach((x, i) => assert.ok(x >= ilk[i] - 1e-9, `${g} ${KULUPLER[i + LIG_N].ad}`)); }
});
test('oyuncu formu 10, 15, 20, 25 ve 30. haftadan sonra o günkü gerçek kayıttan okunur; yazılmamış günde öncekine bakılır', () => {
  const o = KULUPLER[0].oyuncular.find((x) => x.ilk === 0 && x.guc < 90); const ac = (g) => Date.parse('2026-12-26T20:30:00+03:00') + g * 86400_000; try {
    formYukle({ gunler: { '2027-01-05': { gs: { [o.no]: 2 } }, '2027-01-14': { gs: { [o.no]: -1 } } } }); assert.equal(formGunu('2027-01-04'), null); assert.equal(formGunu('2027-01-13'), '2027-01-05'); const guc = (g) => { sezonuKur(L({ ac, simdi: ac(g) }), g, 'a'); return KULUPLER[0].oyuncular[o.i].guc - o.ham; };
    assert.deepEqual([12, 13, 18].map(guc), [0, 2, 2]); const h15 = sezonuKur(L({ ac, simdi: ac(21) }), 21, 'a'); assert.equal(h15.hafta, 15); assert.equal(h15.kur.form, '2027-01-14'); assert.equal(KULUPLER[0].oyuncular[o.i].guc - o.ham, -1); assert.equal(guc(12), 0);
  } finally { formYukle({}); yeniSezon(-1, 'x'); }
});
test('form kaydı: yazılmış gün değişmez, aynı form yeni gün açmaz, okunamayan kulüp eskisinde kalır', () => {
  let v = { gunler: {} }; v = kaydaEkle(v, '2027-01-05', { gs: { 9: 2 }, fb: {} }); v = kaydaEkle(v, '2027-01-05', { gs: { 9: -1 } }); assert.deepEqual(v.gunler['2027-01-05'].gs, { 9: 2 }); v = kaydaEkle(v, '2027-01-06', { gs: { 9: 2 } }); assert.deepEqual(Object.keys(v.gunler), ['2027-01-05']); v = kaydaEkle(v, '2027-01-07', { fb: { 7: 1 } }); assert.deepEqual(v.gunler['2027-01-07'], { fb: { 7: 1 }, gs: { 9: 2 } }); assert.equal(v.bakildi, '2027-01-07');
  const m = (gol, at, ye) => [{ no: '9', ad: 'Mauro Test', s: { dk: 90, gol, kk: 0, sari: 0, kir: 0, at, ye } }]; assert.deepEqual(kulupFormu('9|Mauro Test|F|30\n10|Oynamayan Biri|O|22', [m(1, 2, 0), m(2, 3, 0), m(1, 1, 0)]), { 9: 2 }); assert.deepEqual(kulupFormu('9|Mauro Test|F|30', [m(0, 0, 3)]), {}); assert.deepEqual([80, 74, 68, 60, 0].map(formEki), [2, 1, 0, -1, 0]); assert.deepEqual(aylar('2027-01-05'), ['202611', '202612', '202701']);
});
test('ceza yalnız kendi kulvarında çekilir, sakatlık her kulvarda geçerlidir', () => {
  assert.deepEqual([3, 4, 6, 8].map((n) => sariCezasi('lig', n)), [false, true, false, true]); assert.deepEqual([3, 4, 5, 6].map((n) => sariCezasi('avr', n)), [false, true, false, true]);
  const s = yeniSezon(K('gs'), 'cz'); while (!kupaSirasi(s)) oyna(s); const k = s.kulup; const [a, b, c] = enIyi(KULUPLER[k], s.durum[k], '4-3-3').on.slice(1, 4); Object.assign(s.durum[k][a], { ceza: 2, sakat: 0 }); Object.assign(s.durum[k][b], { cezaA: 1, ceza: 0, sakat: 0 }); s.durum[k][c].sakat = 3;
  const D = gunDurumu(s, k); assert.deepEqual([a, b, c].map((i) => oynar(D[i])), [true, false, false], 'Avrupa gecesi'); assert.deepEqual([a, b, c].map((i) => oynar(kulvarda(s, s.durum[k], 'lig')[i])), [false, true, false]); assert.equal(cezaYaz({ ceza: 1, cezaA: 2 }), 'ligde 1 maç, Avrupa’da 2 maç');
  kupaOyna(s); assert.equal(s.durum[k][a].ceza, 2, 'lig cezası Avrupa’da erimez'); assert.equal(s.durum[k][b].cezaA, 0); assert.ok(!s.sonMac.on.flat().includes(undefined));
});
test('sezon boyunca cezalı oyuncu cezalı olduğu kulvarda oynamaz', () => {
  const s = yeniSezon(K('gs'), 'cz2'); s.oto = 'kdtbsa'; s.elle = ''; let n = 0; let sariA = 0; while (s.hafta < 34) { sariA = Math.max(sariA, ...s.durum.flat().map((d) => d.sariA ?? 0)); const kg = kupaSirasi(s); const D = s.durum.map((d) => kulvarda(s, d, kg ? 'avr' : 'lig').map((x) => !!x.ceza)); otoUygula(s, s.kulup, s); const m = oyna(s); if (!m || m.kupa === 'tk') continue; [m.e, m.d].forEach((k, i) => { if (k < LIG_N) for (const o of m.on[i]) { assert.ok(!D[k][o]); n++; } }); } assert.ok(n > 700); assert.ok(sariA > 1); assert.ok(s.durum.flat().every((d) => !(d.sariA > 2)), 'çeyrek finalden sonra silinir');
});
test('elle yönetim oyunculara güç, doğru taktiğe daha çok pay katar; hepsi otoda ya da o gün girmeyende etkisi yoktur', () => {
  const s = yeniSezon(0, 'el'); s.elle = ''; s.oto = 'kdtbsa'; assert.equal(elPayi(s, 0), 0); const t = gucEki(s, 0, s.on, '4-3-3', true)(KULUPLER[0].oyuncular[0]); s.oto = ''; assert.equal(elPayi(s, 0), 1); assert.ok(Math.abs(gucEki(s, 0, s.on, '4-3-3', true)(KULUPLER[0].oyuncular[0]) - t - EL_GUC) < 1e-9); s.oto = 'kdtbsa'; s.elle = 'kdt'; assert.equal(elPayi(s, 0), 0.5); assert.equal(elPayi(s, 1), 0, 'bot kulüp');
  assert.equal(elCarpani(1.2, 0.9, 0, 0), 1.2); assert.ok(elCarpani(1.2, 0.9, 1, 0) > 1.2); assert.ok(elCarpani(0.9, 1.2, 1, 0) > 0.9); assert.ok(Math.abs(elCarpani(1.3, 1.3, 1, 0) - 1.3) < 1e-9, 'iki yana birden açılan oyun pay almaz');
  const g = sezonuKur(L({ karar: { 5: { a: kr({ g: undefined }), b: kr({}) } } }), 6, 'a'); assert.equal(elPayi(g, g.sahip.a), 0); assert.equal(elPayi(g, g.sahip.b), 1);
});
test('elle iyi kurulan plan, aynı kararları otoya bırakmaktan çok puan getirir', () => {
  const p = (oto) => { let t = 0; for (let i = 0; i < 10; i++) { const s = yeniSezon(K('konya'), `ep${i}`); s.elle = ''; while (s.hafta < 34) { s.oto = 'kdtbsa'; otoUygula(s, s.kulup, s); s.oto = oto; oyna(s); } t += puanDurumu(s.sonuc).find((x) => x.k === s.kulup).p; } return t / 10; }; const [e, o] = [p(''), p('kdtbsa')]; assert.ok(e > o + 4, `${e} ${o}`);
});
test('yedekte oturan yıldız kimyayı düşürmez, moralini kaybetmez; sahadaki yıldız kalabalığı az düşürür', () => {
  const s = yeniSezon(-1, 'ky'); const k = K('gs'); const on = enIyi(KULUPLER[k], s.durum[k], '4-3-3').on; const a = kadroEtkisi(s, k, on); const [x, i] = (() => { for (let q = LIG_N; q < SERBEST; q++) for (const o of KULUPLER[q].oyuncular) if (o.guc >= 88 && o.mv === 'F') return [q, o.i]; return null; })(); const y = tasi(s, x, i, k, 1); assert.equal(kadroEtkisi(s, k, on).kimya, a.kimya); s.durum[k][y].moral = 70; for (let h = 0; h < 3; h++) { s.durum[k][y].sakat = 9; oyna(s); } assert.ok(s.durum[k][y].moral >= 60);
  const eski = { ...s, grup: 1, no: 1, gun: 3 }; if (a.cok) assert.ok(kadroEtkisi(s, k, on).kimya > kadroEtkisi(eski, k, on).kimya);
});
test('yedeklerden çıkarılan oyuncu kulübeye girmez, oto da oynatmaz; kayıt kısa yazılır', () => {
  const s = yeniSezon(0, 'yd'); s.oto = 'kdtbsa'; s.elle = ''; const yd = yedekler(KULUPLER[0], s.durum[0], s.on); s.disi = [s.on[10], yd[1], yd[2]]; otoUygula(s, 0, s); const m = FIKSTUR[0].find((x) => x.e === 0 || x.d === 0); const T = taraf(s, 0, m.e === 0 ? m.d : m.e, m.e === 0); for (const i of s.disi) { assert.ok(!T.on11.includes(i)); assert.ok(!T.yedek.some((x) => x.o.i === i)); } assert.equal(new Set(T.on11).size, 11);
  const v = temizKarar(kr({ x: disiYaz([3, 20, 35]) }), 0); assert.deepEqual(v.disi, [3, 20].concat(KULUPLER[0].oyuncular[35] ? [35] : [])); assert.deepEqual(temizKarar(kr({ x: '<b>' }), 0).disi, []); assert.deepEqual(temizKarar(kr({}), 0).disi, []); assert.ok(kr({ on: Array(11).fill(99), k: 'zz'.repeat(11), x: 'zz'.repeat(20), o: 'kdtbsapyf', e: 'kdtbsapyf', r: `10,11,12,13|${Array(15).fill('30.88').join(',')}` }).length < 500);
});
test('dönem başına en çok 4 transfer: liste, arkadaş ve artırma birlikte sayılır, ara transferde yenilenir, satış serbesttir', () => {
  const s = yeniSezon(0, 'hk'); s.kasa[0] = 900; s.firsat.l = []; assert.equal(transferHakki(s, 0), TRANSFER_HAK); let n = 0; for (const x of pazar(s)) if (!al(s, 0, x.k, x.i)) n++; assert.equal(n, 4); const [y] = pazar(s); assert.match(engel(s, 0, y.k, y.i, 1), /4 transfer hakkın doldu/); assert.equal(transferHakki(s, LIG_N), Infinity);
  s.firsat.l = [{ k: SERBEST, i: 0, alici: null, p: null, teklif: [] }]; assert.match(firsatEngel(s, 0, SERBEST, 0, 100), /hakkın doldu/); s.hafta = 17; assert.equal(transferHakki(s, 0), 4); s.firsat.l[0].alici = 0; s.firsat.l[0].p = 1; assert.equal(transferHakki(s, 0), 3, 'önde olduğun artırma da haktan düşer');
});
test('sezon boyunca hiçbir kulüp 18 oyuncunun altına düşmez, Süper Lig kulübü dönemde 4 transferi aşmaz', () => {
  const o = Object.fromEntries(Array.from({ length: 47 }, (_, g) => [g, { a: kr({ o: 'kdtbsapyf' }), b: kr({ o: 'kdtbsapyf' }) }]));
  for (const no of [1, 2]) for (const g of [5, 13, 24, 30, 46]) { const s = sezonuKur(L({ no, karar: o, ac: (x) => 1e12 + x * 864e5, simdi: 1e12 + g * 864e5 + 1e7 }), g, 'a'); for (let k = 0; k < SERBEST; k++) assert.ok(kadrosu(k).length >= 18, `${no} ${g} ${KULUPLER[k].ad} ${kadrosu(k).length}`); for (let k = 0; k < LIG_N; k++) for (const y of [0, 1]) assert.ok(s.tr.filter((t, i) => i >= (s.hakBas ?? s.kur.bot) && t[2] === k && (t[4] >= 17 ? 1 : 0) === y).length <= 4); }
});
test('yıldız kaybı ilk sezonda 4. günden, kupa gecesinden başlayarak yumuşar', () => { const g = (gun) => yildizKaybi({ grup: 1, no: 1, gun }, 4); assert.deepEqual([3, 4, 5].map(g), [16, 3, 3]); });
