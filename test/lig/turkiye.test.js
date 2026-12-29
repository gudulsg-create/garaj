import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KULUPLER, LIG_N } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, rakibi, HAFTA, KULUP_BILGI, ozetAdi, sezonSirasi } from '../../src/oyunlar/lig/sezon.js';
import { kazanan, kupasi, geceAdi, katilanlar, kupaKulupleri, geceMaclari, LIG_GECE, KUPALAR, KUPA } from '../../src/oyunlar/lig/kupa.js';
import { TK_GECE, TK_ODUL, TK_PRIM, tkTuru, tkMaclari, tkMaci, tkSampiyonu, tkKaybi } from '../../src/oyunlar/lig/turkiye.js';
import { sezonuKur, macOdulu, macOdulleri, coinHareketleri, MAC_ODUL, GUN_SAYISI } from '../../src/oyunlar/lig/grup.js';
import { takvim, bekleyen, GUNLER } from '../../src/oyunlar/lig/takvim.js';

const L = (x = {}) => ({ no: 1, tohum: 'tk', onceki: null, sira: ['a', 'b', 'c', 'd'], tercih: { a: 'gs', b: 'fb', c: 'konya', d: 'eyup' }, karar: {}, islem: {}, ...x });
const oyna = (s, dur = () => false) => { while (s.hafta < HAFTA && !dur(s)) { if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); } return s; };
const gun = (tur) => GUNLER.find((x) => x.gece === TK_GECE[tur]).gun;

test('kupa geceleri 4, 12, 21, 29 Ocak ve 6 Şubat; ilk sezonda sıradaki maç günlerinden sonradır', () => {
  const bas = Date.parse('2026-12-27T20:30:00+03:00'); assert.deepEqual(TK_GECE.map((_, t) => new Date(bas + gun(t) * 86400_000).toISOString().slice(0, 10)), ['2027-01-04', '2027-01-12', '2027-01-21', '2027-01-29', '2027-02-06']); assert.equal(tkTuru(0), -1); assert.equal(tkTuru(TK_GECE[2]), 2);
});
test('18 takım, tek maç: ön elemede Avrupa’da olmayan en güçsüz dört takım, sonra 8, 4, 2, 1 maç; tek şampiyon', () => {
  for (const t of ['x1', 'x2', 'x3']) {
    const s = yeniSezon(-1, t); const avr = Object.values(s.kupa).flatMap((K) => Object.values(K.yer)); const guclu = KULUP_BILGI.map((x, i) => [x.sira, i]).filter(([, i]) => !avr.includes(i)).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    assert.deepEqual(tkMaclari(s.tk, 0).flatMap((m) => [m.e, m.d]).sort(), guclu.slice(-4).sort()); assert.deepEqual(tkMaclari(s.tk, 1), [], 'son 16 kurası ön elemeden sonra çekilir'); oyna(s);
    assert.deepEqual(s.tk.m.map((l) => l.length), [2, 8, 4, 2, 1]); assert.equal(new Set(s.tk.m[1].flatMap((m) => [m[0], m[1]])).size, 16); const yasayan = new Set(KULUP_BILGI.keys());
    for (const l of s.tk.m) for (const m of l) { assert.ok(yasayan.has(m[0]) && yasayan.has(m[1])); assert.equal(m.length, m[2] === m[3] ? 6 : 4); if (m.length > 4) assert.notEqual(m[4], m[5]); yasayan.delete(kazanan(m) === m[0] ? m[1] : m[0]); }
    assert.deepEqual([...yasayan], [tkSampiyonu(s.tk)]); assert.equal(tkKaybi(s.tk, tkSampiyonu(s.tk)), -1);
  }
});
test('kupa oynanana kadar hiçbir şey değişmez, ilk gecede lig sıralaması ve Avrupa sonuçları aynı kalır', () => {
  const s = oyna(yeniSezon(-1, 'ay'), (x) => x.kg === TK_GECE[0] && kupaSirasi(x)); assert.deepEqual(s.tk.m, []); const once = structuredClone(s.sonuc); const b = structuredClone(s); b.tk = undefined; kupaOyna(s); kupaOyna(b); assert.deepEqual(s.sonuc, once); assert.deepEqual(s.kupa, b.kupa); assert.equal(s.tk.m.length, 1);
  const oynayan = new Set(s.tk.m[0].flatMap((m) => [m[0], m[1]])); for (let k = 0; k < LIG_N; k++) if (!oynayan.has(k)) assert.deepEqual(s.durum[k], b.durum[k], KULUPLER[k].ad);
});
test('aynı gece Avrupa ve kupa oynayan takım iki kat yorulur, arada dinlenmez; kupada oynayan da dinlenemez', () => {
  const s = oyna(yeniSezon(0, 'yor'), (x) => x.kg === TK_GECE[1] && kupaSirasi(x)); const once = structuredClone(s.durum); const tek = structuredClone(s); tek.tk = undefined; kupaOyna(tek); kupaOyna(s); const ort = (D, k, f = () => true) => { const l = once[k].map((_, i) => i).filter((i) => f(i)); return l.reduce((t, i) => t + D[k][i].kond, 0) / l.length; };
  const on = s.sonMac.on[s.sonMac.e === 0 ? 0 : 1]; const f = (i) => on.includes(i) && KULUPLER[0].oyuncular[i].mv !== 'K'; assert.ok(ort(tek.durum, 0, f) - ort(s.durum, 0, f) > 6, 'ikinci maç da yorar'); assert.ok(ort(s.durum, 0, f) < ort(once, 0, f) - 8);
  const k = KULUPLER.findIndex((x) => x.id === 'konya'); assert.ok(ort(s.durum, k) < ort(tek.durum, k)); for (const D of s.durum) for (const o of D) assert.ok(o.kond >= 30 && o.kond <= 100);
  assert.equal(s.ilkMac.kupa, 'sl'); assert.equal(s.sonMac.kupa, 'tk'); assert.equal(s.sonMac.gece, 1); assert.notEqual(ozetAdi(s.ilkMac), ozetAdi(s.sonMac)); assert.ok(s.ozet[ozetAdi(s.sonMac)]); haftaOyna(s); assert.equal(s.ilkMac, null);
});
test('Avrupa’da olmayan takımın kupa maçı izlenir, rakibi antrenmanda bilinir', () => {
  const k = KULUPLER.findIndex((x) => x.id === 'eyup'); const s = oyna(yeniSezon(k, 'iz'), (x) => x.kg === TK_GECE[0] && kupaSirasi(x)); const m = tkMaci(s.tk, k, 0); assert.equal(rakibi(s, k), m.e === k ? m.d : m.e); const x = kupaOyna(s); assert.equal(x.kupa, 'tk'); assert.equal(s.sonMac, x); assert.equal(s.ilkMac, null); assert.equal(geceAdi('tk', x.gece), 'Ön eleme'); assert.equal(KUPALAR.tk.ad, 'Türkiye Kupası'); assert.ok(!('tk' in KUPA));
});
test('fikstür: kupa maçları kendi gecesinde, aynı gecedeki Avrupa maçından sonra; bilinmeyen turlar bekleyende', () => {
  const s = yeniSezon(-1, 'fx'); const eyup = KULUPLER.findIndex((x) => x.id === 'eyup'); assert.equal(takvim(s, eyup).filter((x) => x.kupa === 'tk').length, 1); assert.deepEqual(bekleyen(s, eyup).map((x) => x.gece), [1, 2, 3, 4]); assert.equal(bekleyen(s, 0).filter((x) => x.kupa === 'tk').length, 4);
  oyna(s); for (let k = 0; k < LIG_N; k++) { const l = takvim(s, k); const t = l.filter((x) => x.kupa === 'tk'); assert.equal(t.length, s.tk.m.flat().filter((m) => m[0] === k || m[1] === k).length); for (const x of t) { assert.equal(x.gun, gun(x.gece)); assert.ok(x.skor); } assert.deepEqual(l.map((x) => x.gun), l.map((x) => x.gun).sort((a, b) => a - b)); assert.ok(!bekleyen(s, k).some((x) => x.kupa === 'tk')); }
  const iki = takvim(s, 0).filter((x) => x.gun === gun(1)); assert.deepEqual(iki.map((x) => x.kupa), [kupasi(s.kupa, 0), 'tk']); const eski = yeniSezon(0, 'es'); delete eski.tk; assert.ok(takvim(eski, 0).length > 34); bekleyen(eski, 0); oyna(eski);
});
test('ödüller: galibiyet 5.000, yenilgi 1.000; şampiyon 20.000, finalist 10.000; tur başına kasaya para', () => {
  assert.deepEqual(MAC_ODUL.tk, { g: 5000, b: 1000, m: 1000 }); assert.deepEqual(TK_ODUL, [20_000, 10_000]); assert.deepEqual(TK_PRIM, [1, 1.5, 2, 3, 5]); assert.equal(macOdulu({ e: 1, d: 2, skor: [1, 1], pen: [2, 4], kupa: 'tk' }, 1).n, 1000); assert.equal(macOdulu({ e: 1, d: 2, skor: [1, 1], pen: [2, 4], kupa: 'tk' }, 2).n, 5000);
  const s = sezonuKur(L({ sira: KULUPLER.slice(0, 18).map((_, i) => `u${i}`), tercih: Object.fromEntries(KULUPLER.slice(0, 18).map((k, i) => [`u${i}`, k.id])) }), GUN_SAYISI); const l = macOdulleri(s).filter((x) => x.kupa === 'tk'); assert.equal(l.length, 34); assert.equal(l.reduce((t, x) => t + x.n, 0), 17 * 6000);
  const o = coinHareketleri(s).filter((x) => /Türkiye Kupası/.test(x.ne)); const [f] = s.tk.m[4]; assert.deepEqual(o.map((x) => [s.sahip[x.u], x.n]), [[kazanan(f), 20_000], [kazanan(f) === f[0] ? f[1] : f[0], 10_000]]);
});
test('aynı kayıt her telefonda aynı kupayı verir', () => { const oz = (u) => { const s = sezonuKur(L(), GUN_SAYISI, u); return JSON.stringify([s.tk, s.sonuc, s.kasa, s.durum]); }; assert.equal(oz('a'), oz('d')); assert.equal(oz('a'), oz(null)); });
test('gelecek sezon: lig 1. ve 2. Şampiyonlar, 3. Avrupa, 4. Konferans Ligi’ne; kupa şampiyonu Avrupa Ligi’ne ayrıca katılır', () => {
  const l = Array.from({ length: LIG_N }, (_, i) => (i + 5) % LIG_N); const duz = { sl: [5, 6], al: [7], kl: [8] }; assert.deepEqual(katilanlar(l), duz, 'kupasız eski kayıt');
  assert.deepEqual(katilanlar([...l, 12]), { sl: [5, 6], al: [7, 12], kl: [8] }); for (const w of [5, 6, 7]) assert.deepEqual(katilanlar([...l, w]), duz, 'zaten daha iyi ya da aynı kupada'); assert.deepEqual(katilanlar([...l, 8]), { sl: [5, 6], al: [7, 8], kl: [9] }, 'dördüncü kupayı alırsa Konferans bileti beşinciye geçer');
});
test('Avrupa Ligi’ndeki ikinci Türk takımı yabancı bir kulübün yerine girer: 36 takım, lig aşamasında iki Türk takımı eşleşmez, ilk sezon değişmez', () => {
  const l = Array.from({ length: LIG_N }, (_, i) => i); const s = yeniSezon(-1, 'ek', 2, [...l, 12]); const K = s.kupa.al; const k = kupaKulupleri(K); assert.equal(new Set(k).size, 36); assert.deepEqual([...new Set(k)].filter((x) => x < LIG_N).sort((a, b) => a - b), [2, 12]); assert.equal(kupasi(s.kupa, 12), 'al'); assert.equal(kupasi(s.kupa, 2), 'al');
  let n = 0; for (let g = 0; g < LIG_GECE; g++) for (const m of geceMaclari(K, g)) { assert.ok(m.e >= LIG_N || m.d >= LIG_N); if (m.e === 12 || m.d === 12) n++; } assert.equal(n, LIG_GECE); assert.equal(new Set(kupaKulupleri(yeniSezon(-1, 'ek').kupa.al)).size, 36); assert.equal(kupaKulupleri(yeniSezon(-1, 'ek').kupa.al).filter((x) => x < LIG_N).length, 1);
  oyna(s); assert.equal(K.m.length, 13); assert.equal(s.tk.on.includes(12), false); assert.equal(takvim(s, 12).filter((x) => x.kupa === 'al').length >= LIG_GECE, true);
});
test('sezon sırası kupa şampiyonunu da taşır; sonraki sezon kupa kadrosu buna göre kurulur', () => {
  let gordu = 0; for (const t of ['a2', 'a3', 'a7', 'a8', 'a11', 'a13']) { const s = oyna(yeniSezon(-1, t)); const o = sezonSirasi(s); const w = tkSampiyonu(s.tk); assert.equal(o.length, LIG_N + 1); assert.equal(o[LIG_N], w); assert.equal(new Set(o).size, LIG_N); const y = yeniSezon(-1, `${t}y`, 2, o); const c = kupasi(y.kupa, w); assert.equal(c, o.indexOf(w) < 2 ? 'sl' : 'al'); if (o.indexOf(w) > 3) gordu++; assert.equal(Object.values(y.kupa).flatMap((K) => Object.values(K.yer)).length, o.indexOf(w) < 3 ? 4 : 5); }
  assert.ok(gordu, 'lig sırasıyla bilet alamayan bir şampiyon da denendi'); const eski = oyna(yeniSezon(-1, 'e')); delete eski.tk; assert.equal(sezonSirasi(eski).length, LIG_N);
});
