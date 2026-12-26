import test from 'node:test'; import assert from 'node:assert/strict';
import { KULUPLER, LIG_N, kadroKur } from '../../src/oyunlar/lig/kadro.js'; import { yerler, DIZILIS } from '../../src/oyunlar/lig/motor.js'; import { anlat } from '../../src/oyunlar/lig/anlatim.js';
import { fikstur, yeniSezon, haftaOyna, puanDurumu, enIyi, HAFTA, krallik } from '../../src/oyunlar/lig/sezon.js';
test('18 kulüp, her birinde en az 2 kaleci ve 22 oyuncu, kimse iki kulüpte değil', () => {
  assert.equal(LIG_N, 18); assert.equal(KULUPLER.length, 63); const g = new Map();
  for (const k of KULUPLER.slice(0, 18)) { assert.ok(k.oyuncular.length >= 22, k.ad); assert.ok(k.oyuncular.filter((o) => o.mv === 'K').length >= 2, k.ad); for (const o of k.oyuncular) { assert.ok(o.ad && ['K', 'D', 'O', 'F', 'DO', 'OF', 'DF'].includes(o.mv) && o.guc >= 55 && o.guc <= 95, `${k.ad} ${o.ad}`); assert.ok(!g.has(o.ad), `${o.ad}: ${g.get(o.ad)} ve ${k.ad}`); g.set(o.ad, k.ad); } }
});
test('fikstür: herkes herkesle içeride ve dışarıda bir kez, haftada bir maç', () => { const F = fikstur('a'); assert.equal(F.length, 34); const c = new Set(); for (const h of F) { assert.equal(new Set(h.flatMap((m) => [m.e, m.d])).size, 18); h.forEach((m) => c.add(`${m.e}-${m.d}`)); } assert.equal(c.size, 306); });
test('aynı tohum aynı sezonu verir; sezon 34 hafta sürer, puanlar tutar, anlatım boş kalmaz', () => {
  const oyna = () => { const s = yeniSezon(9, 'x'); while (s.hafta < HAFTA) { const m = haftaOyna(s); assert.ok(m.olay.filter((o) => ['gol', 'penalti'].includes(o.tur)).length === m.skor[0] + m.skor[1]); for (const o of m.olay) assert.ok(!/undefined|\{o/.test(anlat(m, o)) && !/kaleci  /.test(anlat(m, o))); } return s; };
  const a = oyna(); assert.deepEqual(a.sonuc, oyna().sonuc); const t = puanDurumu(a.sonuc); assert.ok(t.every((x) => x.o === 34)); assert.equal(t.reduce((n, x) => n + x.av, 0), 0); assert.equal(a.sonuc.flat().reduce((n, x) => n + x[2] + x[3], 0), a.durum.flat().reduce((n, d) => n + d.gol, 0)); assert.ok(krallik(a)[0].n > 8);
});
test('en iyi 11: her dizilişte 11 ayrı oyuncu, kaleci kalede', () => { const s = yeniSezon(0, 'y'); KULUPLER.slice(0, 18).forEach((k, i) => { for (const d of Object.keys(DIZILIS)) { const { on } = enIyi(k, s.durum[i], d); assert.equal(new Set(on).size, 11); assert.equal(k.oyuncular[on[0]].mv, 'K'); assert.equal(yerler(d).length, 11); } }); });

test('3B kurgu: her olay sırayla görünür, top ve oyuncular sahada kalır, skor tutar', async () => {
  const { kurgula } = await import('../../src/oyunlar/lig/uc/kurgu.js'); const s = yeniSezon(3, 'kurgu', 1);
  for (let h = 0; h < 10; h++) { const m = haftaOyna(s); const k = kurgula(m); assert.equal(k.gor.length, m.olay.length); k.gor.forEach((x, i) => assert.ok(!i || x.t >= k.gor[i - 1].t)); assert.equal(k.sahne.filter((x) => x.gol).length, m.skor[0] + m.skor[1]);
    for (let v = 0; v < k.sure; v += 0.7) { const { t } = k.goruntu(v); const A = k.an(t); assert.ok(k.top(t).every(Number.isFinite)); for (const tk of [0, 1]) for (let i = 0; i < 11; i++) { const { p } = k.oyuncu(A, tk, i); assert.ok(Math.abs(p[0]) < 62 && Math.abs(p[1]) < 40); } } }
});
test("haftanın 11'i: 11 ayrı oyuncu, 1-4-4-2", () => { const s = yeniSezon(0, 'onbir', 1); haftaOyna(s); assert.equal(s.onbir.length, 11); assert.equal(new Set(s.onbir.map(([k, i]) => `${k}|${i}`)).size, 11); assert.equal(KULUPLER[s.onbir[0][0]].oyuncular[s.onbir[0][1]].mv, 'K'); });

const { yeniSezon: ys, kupaOyna, kupaSirasi, tamamla } = await import('../../src/oyunlar/lig/sezon.js'); const T = await import('../../src/oyunlar/lig/transfer.js'); const Kp = await import('../../src/oyunlar/lig/kupa.js');
const tamSezon = (s, once) => { while (s.hafta < HAFTA) { if (kupaSirasi(s)) kupaOyna(s); else { once?.(s); haftaOyna(s); } } return s; };
test('kupalar: 16 takım, bizimkiler ayrı grupta, 6 gecede tek şampiyon; ilk sezon katılımı gerçek', () => {
  for (const onceki of [null, [...Array(18).keys()].reverse()]) for (const t of ['a', 'b', 'c']) {
    const s = ys(0, t, 1, onceki); for (const c of ['sl', 'al', 'kl']) { const K = s.kupa[c]; const hepsi = K.g.flat(); assert.equal(new Set(hepsi).size, 16); assert.ok(K.g.every((g) => g.length === 4 && g.filter((k) => k < 18).length <= 1)); }
    if (!onceki) assert.deepEqual(Object.values(s.kupa).map((K) => K.g.flat().filter((k) => k < 18).map((k) => KULUPLER[k].id).sort()), [['fb', 'gs'], ['bjk'], ['ts']]);
    tamSezon(s); assert.equal(s.kg, 6); for (const K of Object.values(s.kupa)) { assert.deepEqual(K.m.map((x) => x.length), [8, 8, 8, 4, 2, 1]); assert.ok(Number.isInteger(Kp.kupaSampiyonu(K))); for (let g = 0; g < 4; g++) assert.ok(Kp.grupTablo(K, g).every((z) => z.o === 3)); }
  }
});
test('kupa golleri krallığa karışmaz, penaltılar eşit bitmez', () => { const s = tamSezon(ys(0, 'kg')); assert.equal(s.sonuc.flat().reduce((n, x) => n + x[2] + x[3], 0), s.durum.flat().reduce((n, d) => n + d.gol, 0)); for (let i = 0; i < 300; i++) { const [a, b] = Kp.penaltilar(`p${i}`); assert.ok(a !== b && a >= 0 && b >= 0); } });
test('transfer: para ve oyuncu sayısı korunur, dönem dışında kapalı, kayıt yeniden açılınca aynı', () => {
  const s = ys(0, 'tr'); s.kasa[0] = 200; const x = T.pazar(s)[0]; assert.equal(T.pazar(s).length, 12); const ad = KULUPLER[x.k].oyuncular[x.i].ad; const n = T.kadrosu(0).length; assert.equal(T.al(s, 0, x.k, x.i), null); assert.equal(T.kadrosu(0).length, n + 1); assert.equal(KULUPLER[0].oyuncular.at(-1).ad, ad); assert.equal(s.kasa[0], Math.round((200 - x.ucret) * 10) / 10); assert.equal(s.durum[0].length, KULUPLER[0].oyuncular.length); assert.ok(T.al(s, 0, x.k, x.i));
  const sat = T.kadrosu(0).find((o) => T.teklif(s, 0, o.i) && !T.satEngel(0, o.i)); assert.equal(T.sat(s, 0, sat.i), null); assert.equal(T.kadrosu(0).length, n);
  const nolar = T.kadrosu(0).map((o) => o.no); assert.equal(new Set(nolar).size, nolar.length); const kopya = JSON.parse(JSON.stringify(s)); const g = T.kadrosu(0).map((o) => o.ad); kadroKur([]); tamamla(kopya); assert.deepEqual(T.kadrosu(0).map((o) => o.ad), g);
  assert.equal(T.coinEkle(s, 0, 700), 700); assert.equal(T.coinEkle(s, 0, 700), 300); assert.equal(T.coinEkle(s, 0, 100), 0);
  while (s.hafta < 4) haftaOyna(s); assert.equal(T.donem(s), -1); assert.equal(T.pazar(s).length, 0); assert.ok(T.engel(s, 0, 5, 3)); tamSezon(s); assert.ok(s.tr.length > 4); assert.ok(s.kasa.every((k) => k >= 0 && Number.isFinite(k))); s.durum.forEach((D, k) => assert.equal(D.length, KULUPLER[k].oyuncular.length)); for (let k = 0; k < 18; k++) assert.ok(T.kadrosu(k).filter((o) => o.mv === 'K').length >= 2);
});
test('transferli sezon da belirlenimci; eski sürüm kaydı açılır', () => { const o = () => tamSezon(ys(3, 'z'), (s) => { const x = T.pazar(s).find((y) => !T.engel(s, 3, y.k, y.i, y.ucret)); if (x) T.al(s, 3, x.k, x.i); }); const a = o(); assert.deepEqual(a, o()); const e = ys(2, 'eski'); haftaOyna(e); const v1 = { v: 1, no: 1, kulup: 2, tohum: 'eski', hafta: 1, sonuc: e.sonuc, durum: e.durum.map((D, k) => D.slice(0, KULUPLER[k].taban - 1)), taktik: e.taktik, on: e.on, sonMac: e.sonMac }; const y = tamamla(v1); tamSezon(y); assert.equal(y.kg, 6); });

const G = await import('../../src/oyunlar/lig/grup.js'); const M0 = await import('../../src/oyunlar/lig/motor.js');
const uyeler = Array.from({ length: 17 }, (_, i) => `uye-${i}`);
const ornek = () => { const L = { no: 1, tohum: 'grup', sira: uyeler, tercih: Object.fromEntries(uyeler.map((u, i) => [u, i % 2 ? 'gs,fb,bjk,ts' : 'fb,gs'])), karar: {}, islem: {} }; return L; };
test('seçim sırası: en iyi istatistikten aşağı; listede boş kalan ilk kulüp, sonra kalanların en güçlüsü', () => {
  const s = G.secimSirasi(['a', 'b', 'c'], { a: { k: 2, b: 0 }, b: { k: 10, b: 1 } }, { ucus: { c: { p: 900 }, a: { p: 100 } }, sapan: { b: { p: 5 } } }); assert.equal(s[0].u, 'b'); assert.equal(s.length, 3);
  const d = G.kulupDagit(['b', 'a', 'c', 'x'], { a: 'gs,fb', b: 'gs,ts', c: 'gs,fb' }); assert.equal(KULUPLER[d.b].id, 'gs'); assert.equal(KULUPLER[d.a].id, 'fb'); assert.ok(!('x' in d)); assert.equal(KULUPLER[d.c].id, 'bjk');
  assert.equal(new Set(Object.values(G.kulupDagit(uyeler, ornek().tercih))).size, 17);
});
test('grup sezonu: kim bakarsa baksın aynı sonuç; geç, bozuk ve geçersiz kayıt sezonu bozmaz', () => {
  const L = ornek(); const sahip = G.kulupDagit(L.sira, L.tercih); const k0 = sahip['uye-0']; const k1 = sahip['uye-1']; let s = G.sezonuKur(L, 0, 'uye-0'); const x = T.pazar(s).filter((y) => !T.engel(s, k0, y.k, y.i, y.ucret) && !T.engel(s, k1, y.k, y.i, y.ucret))[0]; const i0 = T.kadrosu(k1).find((o) => o.mv === 'O').i;
  L.islem[0] = { b: { u: 'uye-1', z: 20, tur: 'al', k: x.k, i: x.i }, a: { u: 'uye-0', z: 10, tur: 'al', k: x.k, i: x.i }, c: { u: 'uye-0', z: 30, tur: 'coin', n: 1000 }, d: { u: 'uye-0', z: 31, tur: 'coin', n: 500 }, e: { u: 'uye-0', z: 32, tur: 'teklif', k: k1, i: i0, p: 2.5 }, f: { u: 'uye-1', z: 33, tur: 'kabul', r: 'e' }, g: { u: 'yabanci', z: 1, tur: 'al', k: 1, i: 1 }, h: { u: 'uye-2', z: 2, tur: 'al', k: 999, i: -4 } };
  s = G.sezonuKur(L, 0, 'uye-0'); const ad = KULUPLER[x.k].oyuncular[x.i].ad; assert.ok(T.kadrosu(k0).some((o) => o.ad === ad)); assert.ok(!T.kadrosu(k1).some((o) => o.ad === ad)); assert.equal(s.tr.length, 2); assert.equal(s.ek[`${k0}|0`], 1000); assert.ok(KULUPLER[k1].oyuncular[i0].gitti);
  for (let g = 0; g < 40; g++) L.karar[g] = { 'uye-0': JSON.stringify({ t: { ...M0.VARSAYILAN, dizilis: '3-5-2', tarz: 'kontra' }, on: s.on }), 'uye-1': '{bozuk', 'uye-2': JSON.stringify({ t: { dizilis: 'constructor', baski: 1e9 }, on: Array(11).fill(3) }) };
  const a = G.sezonuKur(L, 40, 'uye-0'); const b = G.sezonuKur(L, 40, 'uye-5'); const c = G.sezonuKur(L, 40, null); assert.deepEqual(a.sonuc, b.sonuc); assert.deepEqual(a.sonuc, c.sonuc); assert.deepEqual(a.kupa, c.kupa); assert.deepEqual(a.durum, b.durum); assert.equal(a.hafta, 34); assert.equal(a.kg, 6); assert.ok(a.sonMac && !c.sonMac);
  const ara = G.sezonuKur(L, 12, 'uye-0'); assert.deepEqual(ara.sonuc, a.sonuc.slice(0, ara.hafta)); // geçmiş günler sonradan değişmez
  assert.equal(G.menajerler(a).length, 17); const h = G.coinHareketleri(a); assert.equal(h.filter((y) => y.ne === 'Sezona giriş').length, 17); assert.ok(h.some((y) => y.ne === 'Sezonun menajeri' && y.n === 5000 + 4250));
});
test('taktik sonucu değiştirir, gün hesabı 20.30 kilidine uyar', () => { const L = ornek(); const a = G.sezonuKur(L, 6).sonuc; L.karar[0] = { 'uye-3': JSON.stringify({ t: { dizilis: '5-4-1', tarz: 'uzun', baski: 100, tempo: 0, cizgi: 'geri', markaj: 'adam', sertlik: 'sert' }, on: Array(11).fill(null).map((_, i) => i) }) }; assert.notDeepEqual(G.sezonuKur(L, 6).sonuc, a); const bas = Date.parse('2027-01-04T20:30:00+03:00'); assert.equal(G.oynanan(bas, bas - 1), 0); assert.equal(G.oynanan(bas, bas), 1); assert.equal(G.oynanan(bas, bas + 86400e3 - 1), 1); assert.equal(G.oynanan(bas, bas + 100 * 86400e3), 40); });
