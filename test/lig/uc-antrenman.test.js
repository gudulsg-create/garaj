// Günde üç antrenman: saat seçimi, yoklama, etki, kayıt kuralları ve ekran.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { ANT_GUN, ANT_PAY, ANT_ILK, antrenmanli, saatOku, saatleri, saatDuzelt, saatSecenek, yoklama, antrenmanToplami, antrenmanlarYap, antrenmanDurumu, antrenmanPlani } from '../../src/oyunlar/lig/uc-antrenman.js';
import { ANTRENMAN } from '../../src/oyunlar/lig/antrenman.js'; import { sezonuKur } from '../../src/oyunlar/lig/grup.js'; import { elPayi } from '../../src/oyunlar/lig/kis-kural.js';
import { sezonKaydi, canliKur, aksam } from '../../src/oyunlar/lig/canli.js'; import { antrenmanEkrani, kapanis } from '../../src/oyunlar/lig/ui-oto.js'; import { Benzetim } from '../platform/kural-benzetim.js';
const S = 3600_000; const GUN = 24 * S; const A0 = Date.parse('2026-12-26T20:30:00+03:00'); const ac = (g) => A0 + g * GUN; const an = (g, saat) => ac(g) + (3.5 + saat) * S;

test('yalnız 8. günden sonra ve açılış saati bilinen grupta işler', () => {
  assert.equal(ANT_GUN, 8); assert.equal(new Date(an(8, 10)).toISOString(), '2027-01-04T07:00:00.000Z', '4 Ocak 10.00'); assert.equal(antrenmanli({ no: 1, ac }, 7), false); assert.ok(antrenmanli({ no: 1, ac }, 8)); assert.ok(antrenmanli({ no: 2, ac }, 0)); assert.equal(antrenmanli({ no: 1 }, 20), false);
});
test('saatler: tam saat, 8–18 arası, en az 3 saat ara; seçmeyende 10, 14, 18; yeni seçim kendi gününden başlar', () => {
  assert.deepEqual(saatOku('8,11,14'), [8, 11, 14]); for (const x of ['7,11,14', '8,10,14', '8,11,19', '8,11', '8,11,14,17', 'a', null, 5, '14,11,8', '08,11,14']) assert.equal(saatOku(x), null, String(x));
  const k = { g9: '8,12,16', g11: '12,15,18', g12: 'bozuk' }; assert.deepEqual([8, 9, 10, 11, 13].map((g) => saatleri(k, g)), [ANT_ILK, [8, 12, 16], [8, 12, 16], [12, 15, 18], [12, 15, 18]]); assert.deepEqual(saatleri(undefined, 9), [10, 14, 18]);
  assert.deepEqual([0, 1, 2].map(saatSecenek), [[8, 9, 10, 11, 12], [11, 12, 13, 14, 15], [14, 15, 16, 17, 18]]);
  for (let i = 0; i < 3; i++) for (const h of saatSecenek(i)) for (const bas of [[8, 11, 14], [12, 15, 18], [10, 14, 18]]) { const l = [...bas]; l[i] = h; const y = saatDuzelt(l, i); assert.equal(y[i], h); assert.ok(saatOku(y.join(',')), y.join()); }
});
test('yoklama: saatinde ve bir saat içinde giren sayılır', () => {
  const h = [10, 14, 18]; const a = ac(8); const k = (c, s) => ({ c, z: an(8, s) });
  assert.deepEqual(yoklama({ s1: k('hucum', 10), s2: k('pas', 14.99), s3: k('dinlen', 18.9) }, h, a), ['hucum', 'pas', 'dinlen']); assert.deepEqual(yoklama({ s1: k('hucum', 9.99), s2: k('pas', 15), s3: k('uydurma', 18.5) }, h, a), []); assert.deepEqual(yoklama(undefined, h, a), []); assert.deepEqual(yoklama({ s1: { c: 'hucum' }, s2: 4 }, h, a), []);
});
test('üç antrenman eskinin 1,2 katıdır, biri 0,4 katı, hiçbiri sıfır', () => {
  assert.equal(ANT_PAY, 0.4); const D = () => [{ kond: 80, sakat: 0 }, { kond: 70, sakat: 2 }]; const d = D(); const e = antrenmanlarYap(d, ['hucum', 'hucum', 'hucum']); assert.ok(Math.abs(e.huc - ANTRENMAN.hucum.huc * 1.2) < 1e-9); assert.equal(e.sav, 0); assert.deepEqual(d.map((x) => x.kond), [78.8, 70]); assert.ok(e.risk > 1.1 && e.risk < 1.13);
  const b = D(); assert.deepEqual(antrenmanlarYap(b, []), { huc: 0, sav: 0, orta: 0, risk: 1 }); assert.deepEqual(b, D(), 'kaçıranın kondisyonu düşmez'); const c = D(); antrenmanlarYap(c, ['dinlen']); assert.equal(c[0].kond, 81.2); assert.equal(antrenmanToplami(['dinlen', 'hucum']).kond, 0.8);
});
const SIRA = ['a', 'b', 'c']; const karar = (x = {}) => JSON.stringify({ t: {}, on: Array(11).fill(null), c: 'savunma', o: 'kdtbsa', e: '', g: 1, ...x });
const L = (ek = {}) => ({ no: 1, tohum: 'ua', onceki: null, sira: SIRA, tercih: { a: 'gs', b: 'fb', c: 'bjk' }, karar: {}, islem: {}, ac, simdi: ac(12), ad: (u) => u, ...ek });
test('motor: 8. günden önce aynı, sonra giren etki alır, girmeyen almaz, botlar değişmez', () => {
  const hep = Object.fromEntries(SIRA.map((u) => [u, Object.fromEntries([1, 2, 3].map((n) => [`s${n}`, { c: 'hucum', z: an(8, ANT_ILK[n - 1]) + 5 }]))])); const gun8 = { 8: { b: hep.b } };
  const eski = (x) => sezonuKur(L(x), 8, 'b'); const A = eski(); const B = eski({ antrenman: { 7: { b: hep.b } } }); assert.deepEqual(B.sonuc, A.sonuc); assert.deepEqual(B.durum, A.durum);
  const s = sezonuKur(L({ antrenman: gun8 }), 9, 'b'); const y = sezonuKur(L(), 9, 'b'); const k = s.sahip; assert.ok(Math.abs(s.ant[k.b].huc - 1.8) < 1e-9); assert.deepEqual(s.ant[k.a], { huc: 0, sav: 0, orta: 0, risk: 1 }); assert.deepEqual(y.ant[k.b], { huc: 0, sav: 0, orta: 0, risk: 1 }); const bot = [...Array(18).keys()].find((i) => !Object.values(k).includes(i)); assert.deepEqual(s.ant[bot], y.ant[bot]); assert.ok(s.ant[bot].huc + s.ant[bot].sav + s.ant[bot].orta > 0 || s.ant[bot].risk < 1);
  const gec = sezonuKur(L({ antrenman: gun8, saat: { b: { g8: '8,11,14' } } }), 9, 'b'); assert.ok(Math.abs(gec.ant[k.b].huc) < 1e-9, '10, 14 ve 18’de giren, 8, 11, 14 saatlerinin dışında kalır'); const yeni = sezonuKur(L({ antrenman: gun8, saat: { b: { g9: '8,11,14' } } }), 9, 'b'); assert.ok(Math.abs(yeni.ant[k.b].huc - 1.8) < 1e-9, 'yarının saati bugünü bozmaz');
});
test('elle yönetim payı: antrenman kararı girilince sayılır', () => {
  const g = (ant, e = '') => { const s = sezonuKur(L({ karar: { 7: { b: karar() }, 8: { b: karar({ e }) } }, antrenman: { 8: ant ? { b: { s1: { c: 'pas', z: an(8, 10) } } } : {} } }), 8, 'b'); s.giris[s.kulup] = { ...s.giris[s.kulup], b: 1 }; s.menajer[s.kulup].elle = e; return elPayi(s, s.kulup); }; assert.equal(g(false), 0); assert.equal(g(false, 'a'), 0); assert.ok(Math.abs(g(true) - 1 / 6) < 1e-9);
});
test('bugünün durumu ve saat seçiminin hangi güne sayılacağı', () => {
  const x = (z, ek = {}) => antrenmanDurumu({ ...L(), saat: { b: { g8: '9,13,17' } }, antrenman: { 8: { b: { s1: { c: 'pas', z: an(8, 9.5) } } } }, ...ek }, 'b', 8, z); const d = x(an(8, 13.2)); assert.deepEqual(d.l.map((y) => [y.n, y.saat, y.d, y.c ?? null]), [[1, 9, 'yapildi', 'pas'], [2, 13, 'acik', null], [3, 17, 'bekliyor', null]]); assert.equal(d.l[1].bit, an(8, 14)); assert.deepEqual(d.yapilan, ['pas']); assert.equal(x(an(8, 14)).l[1].d, 'kacti');
  assert.deepEqual([x(an(8, 7.9)).hedef, x(an(8, 8)).hedef], [8, 9]); assert.deepEqual(d.saatler, [9, 13, 17]); assert.equal(antrenmanDurumu(L(), 'b', 7, an(7, 12)).basliyor, true); assert.equal(antrenmanDurumu(L(), 'b', 7, an(7, 12)).hedef, 8); assert.equal(antrenmanDurumu(L(), 'b', 6, an(6, 12)).hedef, 8); assert.equal(antrenmanDurumu({ ...L(), ac: undefined }, 'b', 9, 0), null);
});
test('bildirim planı: geçerli ve gelecek saatler, gece yarısından başlar', () => {
  const p = antrenmanPlani({ ...L(), saat: { b: { g9: '8,11,14', g10: '9,12,15', g12: '10,13,16' } } }, 'b', 10, 47); assert.deepEqual(p.plan, [{ z: an(10, 0), h: [9, 12, 15] }, { z: an(12, 0), h: [10, 13, 16] }]); assert.equal(p.son, ac(47)); assert.deepEqual(antrenmanPlani(L(), 'b', 6, 47).plan, [{ z: an(8, 0), h: [10, 14, 18] }]);
});

const R = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' }; const uyeler = { a: { ad: 'A', yonetici: true }, b: { ad: 'B' }, c: { ad: 'C' } }; const T0 = Date.now(); const BAS = aksam(T0, 2);
const kur = () => { const d = new Benzetim(R, { uyeler, uidler: { ua: 'a', ub: 'b', uc: 'c' } }); d.yaz('ua', 'lig/sezon/1', sezonKaydi({ bas: BAS, sira: SIRA, puan: [4, 2, 1], tohum: 't1', v: 'a' }), T0); d.yaz('ub', 'lig/katilim/1/b', TS, T0); d.yaz('ub', 'lig/tercih/1/b', 'fb', T0); return d; };
const A8 = BAS + 7 * GUN; const okur = (d, uid, p, now) => { const e = Date.now; Date.now = () => now; try { return d.oku(uid, p); } finally { Date.now = e; } };
test('kural: antrenman kaydı bir kez, kendi adına, sunucu saatiyle ve gün içinde; kilide kadar gizli', () => {
  const d = kur(); const y = 'lig/antrenman/1/g8/b'; const z = A8 + 14 * S; const v = { c: 'pas', z: TS };
  for (const [u, p, x, t] of [['uc', `${y}/s1`, v, z], ['ub', `${y}/s4`, v, z], ['ub', `${y}/s1`, { c: 'hile', z: TS }, z], ['ub', `${y}/s1`, { c: 'pas', z: z - 5 }, z], ['ub', `${y}/s1`, { ...v, x: 1 }, z], ['ub', `${y}/s1`, v, A8 - 5], ['ub', `${y}/s1`, v, A8 + GUN], ['ub', y, { s1: v }, z], ['uc', 'lig/antrenman/1/g8/c/s1', v, z]]) assert.equal(d.yaz(u, p, x, t), false, JSON.stringify([u, p, x]));
  assert.equal(d.yaz('ub', `${y}/s1`, v, z), false, 'röportajsız antrenman sayılmaz'); assert.ok(d.yaz('ub', 'lig/roportaj/1/g8/b/s1', { q: '01a02b03c04a05b', z: TS }, z));
  assert.ok(d.yaz('ub', `${y}/s1`, v, z)); assert.equal(d.yaz('ub', `${y}/s1`, { c: 'hucum', z: TS }, z + 5), false); assert.equal(d.yaz('ub', `${y}/s1`, null, z + 5), false); assert.ok(okur(d, 'ub', y, z)); assert.equal(okur(d, 'uc', y, z), false); assert.equal(okur(d, 'uc', 'lig/antrenman/1/g8', A8 + GUN - 1), false); assert.ok(okur(d, 'uc', 'lig/antrenman/1/g8', A8 + GUN));
});
test('kural: saat seçimi yalnız kendi adına ve o sabah 08.00’e kadar', () => {
  const d = kur(); const y = 'lig/saat/1/b/g8'; const son = A8 + 11.5 * S; for (const [u, x, t] of [['uc', '8,11,14', son - 9], ['ub', '8,11,19', son - 9], ['ub', '7,11,14', son - 9], ['ub', 5, son - 9], ['ub', '8,11,14', son]]) assert.equal(d.yaz(u, y, x, t), false, String(x)); assert.ok(d.yaz('ub', y, '8,11,14', son - 9)); assert.ok(d.yaz('ub', y, '9,12,18', son - 5)); assert.ok(okur(d, 'uc', 'lig/saat/1', T0)); assert.equal(d.yaz('ub', 'lig/saat/1/b/g99', '8,11,14', T0), false);
});
test('canlı: antrenmana girilir, saat seçilir, öteki telefon kilitten sonra aynı etkiyi görür', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] }); const d = kur(); d.yaz('uc', 'lig/katilim/1/c', TS, T0); d.yaz('uc', 'lig/tercih/1/c', 'gs', T0); let z = A8 + 13.6 * S; const din = new Set(); const al = (p) => p.split('/').reduce((o, k) => o?.[k] ?? null, d.veri); const bekle = async () => { for (let i = 0; i < 6; i++) await new Promise((r) => { setTimeout(r, 3); }); };
  const G = (uid, ben) => ({ ben, simdi: () => z, geri() {}, veri: () => ({ uyeler, hediye: {} }), kullanilabilir: () => 0, sira: async () => [], oku: async (p) => { if (!okur(d, uid, p, z)) throw new Error(p); return structuredClone(al(p)); }, guncelle: async (v) => { for (const [p, x] of Object.entries(v)) if (!d.yaz(uid, p, x, z)) throw new Error(p); din.forEach((f) => f()); }, dinle: async (p, f) => { assert.ok(okur(d, uid, p, z), p); const h = () => f(structuredClone(al(p))); din.add(h); h(); return () => din.delete(h); } });
  const B = canliKur(G('ub', 'b')); await bekle(); t.mock.timers.tick(2000); await bekle(); assert.equal(B.ekran(), null); assert.equal(B.gun(), 8); assert.deepEqual(B.antrenman().l.map((x) => x.d), ['acik', 'bekliyor', 'bekliyor']); B.antrenmanGir(1, 'hucum', { q: '01a02b03c04a05b' }); assert.equal(B.antrenman().l[0].d, 'yapildi'); await bekle(); assert.equal(B.hata(), ''); assert.equal(d.veri.lig.antrenman[1].g8.b.s1.c, 'hucum');
  B.antrenmanGir(2, 'pas', { q: '01a02b03c04a05b' }); await bekle(); assert.equal(d.veri.lig.antrenman[1].g8.b.s2, undefined, 'saati gelmeyen antrenman gönderilmez'); B.saatSec([8, 12, 16]); await bekle(); assert.equal(d.veri.lig.saat[1].b.g9, '8,12,16'); assert.deepEqual(B.antrenman().saatler, [8, 12, 16]); assert.equal(B.antrenman().hedef, 9); assert.deepEqual(B.antrenmanPlani().plan.map((x) => x.h), [[10, 14, 18], [8, 12, 16]]);
  const C0 = canliKur(G('uc', 'c')); await bekle(); t.mock.timers.tick(2000); await bekle(); assert.equal(C0.L().antrenman[8]?.b, undefined, 'kilitten önce gizli'); z = A8 + GUN + 9; t.mock.timers.tick(2000); await bekle(); t.mock.timers.tick(2000); await bekle(); const e = [B, C0].map((o) => { assert.equal(o.ekran(), null); const s = sezonuKur(o.L(), 9, o.ben); return s.ant[s.sahip.b]; }); assert.deepEqual(e[0], e[1]); assert.ok(Math.abs(e[0].huc - 0.6) < 1e-9); B.kapat(); C0.kapat();
});
test('kapanış saatinin eki doğru yazılır', () => { assert.deepEqual([8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((saat) => kapanis({ saat }).split(' ')[0]), ['09.00’da', '10.00’da', '11.00’de', '12.00’de', '13.00’te', '14.00’te', '15.00’te', '16.00’da', '17.00’de', '18.00’de', '19.00’da']); });
test('ekran: açık antrenmana girilir, kaçan ve yapılan görünür, saatler seçilir', () => {
  const s = sezonuKur(L(), 8, 'b'); const d = antrenmanDurumu({ ...L(), antrenman: { 8: { b: { s1: { c: 'pas', z: an(8, 10) } } } } }, 'b', 8, an(8, 14.5)); const h = antrenmanEkrani(s, { kond: 84, tesis: 'T', uc: true, ant: d, antS: null }); assert.match(h, /data-antgir="2"/); assert.doesNotMatch(h, /data-antgir="[13]"/); assert.match(h, /10\.00/); assert.match(h, /Pas/); assert.match(h, /15\.00’te kapanır/); assert.match(h, /antrenman bir saat açık kalır/); assert.equal((h.match(/<select/g) ?? []).length, 3); assert.match(h, /data-is="antsaat"[^>]*disabled/); assert.match(antrenmanEkrani(s, { kond: 84, tesis: 'T', uc: false, ant: d, antS: [8, 11, 14] }), /data-is="antsaat"(?![^>]*disabled)/);
  const o = antrenmanDurumu(L(), 'b', 7, an(7, 12)); const e = antrenmanEkrani(sezonuKur(L(), 7, 'b'), { kond: 84, tesis: 'T', uc: false, ant: o, antS: null }); assert.match(e, /data-calisma="pas"/, '8. günden önce bugünkü tek antrenman sürer'); assert.match(e, /4 Ocak/); assert.match(e, /<select/);
});
test('bildirim ve duyurular bir saat der, geç kalan bildirim antrenman kapanınca düşer', () => {
  const oku = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8'); assert.match(oku('sw.js'), /Bir saat içinde gir/); assert.match(oku('src/platform/duyuru-mantik.js'), /antrenman bir saat açık kalır/); for (const f of ['sw.js', 'src/platform/duyuru-mantik.js', 'src/oyunlar/lig/ui-oto.js']) assert.doesNotMatch(oku(f), /iki saat (içinde gir|açık kalır)/i, f);
  assert.ok(Number(oku('push/worker.mjs').match(/'antrenman'\?(\d+)/)[1]) <= 3600);
});
