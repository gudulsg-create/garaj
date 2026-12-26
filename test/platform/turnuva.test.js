import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../../src/platform/turnuva-mantik.js';
import { defter, ayrilan } from '../../src/platform/coin-mantik.js';
import { Benzetim } from './kural-benzetim.js';

const b = T.baslama(1); const S = 3600_000; const kisiler = (n) => Array.from({ length: n }, (_, i) => `u${i}`); const kayit = (n, oyun = 'kapak') => ({ 1: { [oyun]: Object.fromEntries(kisiler(n).map((u) => [u, { z: b - S, b }])) } });
const mac = (m, kazanan, z, ek = {}) => ({ oyun: 'kapak', bahis: 1, tur: m.ad, izin: { 0: m.a, 1: m.b }, kurucu: m.a, z: z - 900, oyuncu: { 0: { u: m.a }, 1: { u: m.b } }, basla: { z: z - 500 }, ...(kazanan === undefined ? {} : { sonuc: { pay: kazanan ? { [kazanan]: 2 } : { [m.a]: 1, [m.b]: 1 }, z } }), ...ek });
const an = (x) => Date.parse(`${x}+03:00`);
test('günlük takvim: kayıt 20.00 kapanır, maçlar 21.00–22.00, her gün tek oyun', () => {
  assert.equal(T.kayitTurnuvasi(an('2026-12-25T17:00:00')), 101); assert.equal(T.kayitTurnuvasi(an('2026-12-25T19:59:59')), 101); assert.equal(T.kayitTurnuvasi(an('2026-12-25T20:00:00')), 102); assert.equal(T.kayitTurnuvasi(an('2026-12-26T19:00:00')), 102);
  assert.equal(T.baslama(101), an('2026-12-25T21:00:00')); assert.equal(T.kapanis(102), an('2026-12-26T20:00:00')); assert.equal(T.bitisi(101), an('2026-12-25T22:00:00')); assert.equal(T.sonTurnuva(an('2026-12-20T00:00:00')), null); assert.equal(T.sonTurnuva(an('2026-12-25T00:00:00')), 1); assert.equal(T.sonTurnuva(an('2026-12-25T20:00:00')), 101);
  for (let n = 101; n < 111; n++) { assert.equal(T.oyunlari(n).length, 1); assert.ok(T.GUN_AYAR[T.oyunlari(n)[0]]); assert.notDeepEqual(T.oyunlari(n), T.oyunlari(n + 1)); } assert.equal(T.bitisi(1), an('2026-12-27T22:00:00'), 'süren haftalık turnuva yerinde kalır');
});
const D = T.baslama(101); const dk = 60000; const gkayit = (n) => ({ 101: { penalti: Object.fromEntries(kisiler(n).map((u) => [u, { z: D - 2 * S, b: T.kapanis(101) }])) } });
const gmac = (m, kazanan, bas, bit) => ({ oyun: 'penalti', bahis: 1, tur: m.ad, izin: { 0: m.a, 1: m.b }, kurucu: m.a, z: bas - 5000, oyuncu: { 0: { u: m.a, z: bas - 5000 }, 1: { u: m.b, z: bas - 2000 } }, basla: { z: bas }, ...(bit ? { sonuc: { pay: kazanan ? { [kazanan]: 2 } : { [m.a]: 1, [m.b]: 1 }, z: bit } } : {}) });
test('günlük turnuva: rakip ve saat bir saat önceden belli, 4–18 kişi bir saatte biter', () => {
  assert.deepEqual(T.maclarim('u0', gkayit(4), {}, {}, D - S - 1), []); const [ben] = T.maclarim('u0', gkayit(4), {}, {}, D - S); assert.equal(ben.m.acilis, D); assert.ok(ben.m.a && ben.m.b); assert.equal(T.girilir(ben.m, D - 1), false); assert.equal(T.girilir(ben.m, D), true);
  for (let n = 4; n <= 18; n++) {
    const k = gkayit(n); const km = {}; const R = Math.ceil(Math.log2(n)); let a = T.agac(101, 'penalti', k, {}, D);
    for (let r = 0; r < R; r++) { const ac = D + (r * S) / R; for (const m of a.turlar[r].filter((x) => x.neden !== 'bay')) { assert.equal(m.acilis, r ? D + ((r - 1) * S) / R + 4 * dk : ac, 'önceki tur bitince açılır'); assert.equal(m.vade, ac); km[`${r}${m.ad}`] = gmac(m, m.b, ac + dk, ac + 4 * dk); } a = T.agac(101, 'penalti', k, T.turnuvaMaclari({}, km), ac + 5 * dk); }
    assert.equal(Object.keys(km).length, n - 1); assert.ok(a.sampiyon.z < T.bitisi(101)); assert.equal(defter({ turnuva: k, kmasalar: km, simdi: T.bitisi(101) }).uye(a.sampiyon.u).bakiye, 3250 + 250 * n);
  }
});
test('günlük turnuva: gelmeyen 5 dakikada elenir, berabere yeniden, süren maç beklenir, sonuç sonradan değişmez', () => {
  const k = gkayit(4); const m = T.agac(101, 'penalti', k, {}, D).turlar[0][0]; const coz = (km, t) => T.agac(101, 'penalti', k, T.turnuvaMaclari({}, km), t).turlar[0][0]; const tek = { ...gmac(m, null, D + 6000), oyuncu: { 0: { u: m.b, z: D + 1000 } }, basla: undefined };
  assert.equal(coz({ x: tek }, D + 5 * dk).kazanan, undefined); assert.deepEqual([coz({ x: tek }, D + 6 * dk).kazanan, coz({ x: tek }, D + 6 * dk).neden], [m.b, 'gelmedi']); assert.equal(coz({}, D + 6 * dk).neden, 'kura');
  const gec = { ...gmac(m, m.a, D + 7 * dk, D + 9 * dk) }; gec.oyuncu = { 0: { u: m.b, z: D + 1000 }, 1: { u: m.a, z: D + 7 * dk } }; assert.equal(coz({ x: gec }, D + 10 * dk).kazanan, m.b, 'geç gelen sonucu değiştiremez');
  const ber = gmac(m, null, D + dk, D + 4 * dk); const y = coz({ x: ber }, D + 5 * dk); assert.deepEqual([y.kazanan, y.tekrar, y.gelme], [undefined, true, D + 9 * dk]); assert.equal(T.masaKimligi(y, {}, { x: ber }), `t${m.ad}-1`); assert.equal(coz({ x: ber, y: { ...gmac(m, m.a, D + 5 * dk, D + 8 * dk) } }, D + 9 * dk).kazanan, m.a);
  const suren = gmac(m, null, D + 2 * dk); assert.equal(coz({ x: suren }, D + 41 * dk).suruyor, true, 'süresi uzayan maç kurayla kesilmez'); assert.equal(coz({ x: suren }, D + 42 * dk).neden, 'kura'); assert.equal(coz({ x: { ...suren, iptal: 5, basla: undefined } }, D + dk).masa, undefined);
});
test('günlük turnuva: az kişi olunca 20.00’de, oynanmayan haftalık kayıtta hemen iade', () => {
  const d = (t, tur) => defter({ turnuva: tur, simdi: t }).uye('u0').bakiye; assert.equal(d(D - S - 1, gkayit(3)), 750); assert.equal(d(D - S, gkayit(3)), 1000);
  const eski = { 2: { tavla: { u0: { z: an('2026-12-25T10:00:00'), b: T.baslama(2) }, u1: { z: an('2026-12-25T10:00:00'), b: T.baslama(2) }, u2: { z: 1, b: T.baslama(2) }, u3: { z: 1, b: T.baslama(2) } } } }; assert.equal(d(an('2026-12-25T18:00:00'), eski), 1000); assert.equal(d(an('2027-01-10T18:00:00'), eski), 1000); assert.deepEqual(T.oduller(eski, {}, {}, an('2027-01-10T18:00:00')), []);
});
test('turnuva: 4–18 kişilik ağaç oynanıp biter, tek şampiyon 500 coin alır', () => {
  for (let n = 4; n <= 18; n++) {
    const k = kayit(n); const km = {}; let z = b + S; let a = T.agac(1, 'kapak', k, {}, z); const R = Math.ceil(Math.log2(n)); assert.equal(a.turlar.length, R); let oynanan = 0;
    for (let i = 0; i < 40 && !a.sampiyon; i++) { const m = a.turlar.flat().find((x) => x.a && x.b && !x.kazanan); km[`m${i}`] = mac(m, i % 2 ? m.a : m.b, (z += 60000)); oynanan++; a = T.agac(1, 'kapak', k, T.turnuvaMaclari({}, km), z + 1); }
    assert.equal(oynanan, n - 1); const d = defter({ turnuva: k, kmasalar: km, simdi: z + 1 }); assert.equal(d.uye(a.sampiyon.u).bakiye, 1450 + 50 * n); assert.equal(kisiler(n).reduce((t, u) => t + d.uye(u).bakiye, 0), n * 1000 + 500, 'maçların kendisi coin oynatmaz');
  }
});
test('turnuva: az kişi, geç kayıt, yanlış masa, berabere, gelmeyen ve kura', () => {
  assert.ok(T.agac(1, 'kapak', kayit(3), {}, b).iptal); const g = kayit(4); g[1].kapak.u3.z = b + 5; assert.equal(T.katilanlar(1, 'kapak', g).length, 3); g[1].kapak.u3 = { z: b - 5, b: b + 99 }; assert.equal(T.katilanlar(1, 'kapak', g).length, 3);
  const k = kayit(4); const ilk = T.agac(1, 'kapak', k, {}, b + 1).turlar[0][0]; const coz = (km, t) => T.agac(1, 'kapak', k, T.turnuvaMaclari({}, km), t).turlar[0][0];
  assert.equal(coz({ x: mac(ilk, 'u9', b + S, { izin: { 0: 'u8', 1: 'u9' } }) }, b + 2 * S).kazanan, undefined); assert.equal(coz({ x: mac(ilk, null, b + S) }, b + 2 * S).kazanan, undefined, 'berabere maç yeniden oynanır'); assert.equal(coz({ x: mac(ilk, null, b + S), y: mac(ilk, ilk.b, b + 2 * S) }, b + 3 * S).kazanan, ilk.b);
  const bekler = mac(ilk, undefined, b + S, { oyuncu: { 0: { u: ilk.b } }, basla: undefined }); const s = coz({ x: bekler }, ilk.son + 1); assert.deepEqual([s.kazanan, s.neden], [ilk.b, 'gelmedi']); assert.equal(coz({}, ilk.son + 1).neden, 'kura'); assert.equal(coz({}, ilk.son + 1).kazanan, coz({}, ilk.son + 9e7).kazanan);
  const gec = mac(ilk, undefined, ilk.son); assert.equal(coz({ x: gec }, ilk.son + 60000).kazanan, undefined, 'süren maç bir saat beklenir'); assert.equal(coz({ x: { ...gec, sonuc: { pay: { [ilk.a]: 2 }, z: ilk.son + 1200000 } } }, ilk.son + 3e6).kazanan, ilk.a);
  assert.equal(T.maclarim('u0', k, {}, {}, b + 5).length, 1); assert.equal(ayrilan({}, ilk.a, { x: { ...bekler, oyuncu: { 0: { u: ilk.a } } } }), 0);
});
test('kural: turnuva kaydı ve masası', () => {
  const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const z = { '.sv': 'timestamp' }; const n = Date.now(); const d = new Benzetim(K, { uyeler: { a: { ad: 'A' }, b: { ad: 'B' }, c: { ad: 'C' } }, uidler: { ua: 'a', ub: 'b', uc: 'c' }, turnuva: { 1: { kapak: { c: { z: 5, b: 10 } } } } });
  assert.ok(d.yaz('ua', 'turnuva/1/kapak/a', { z, b: n + 9e9 })); for (const x of [['ua', 'turnuva/1/kapak/b', { z, b: n + 9e9 }], ['ub', 'turnuva/1/kapak/b', { z, b: 5 }], ['ub', 'turnuva/1/kapak/b', { z: 4, b: n + 9e9 }], ['ub', 'turnuva/x/kapak/b', { z, b: n + 9e9 }], ['uc', 'turnuva/1/kapak/c', null], [null, 'turnuva/1/kapak/a', null]]) assert.equal(d.yaz(...x), false, JSON.stringify(x)); assert.ok(d.yaz('ua', 'turnuva/1/kapak/a', null));
  const m = { oyun: 'kapak', bahis: 1, sure: 600, ek: 13, kurucu: 'a', z, oyuncu: { 0: { u: 'a', z } }, tur: '1-kapak-0-0', izin: { 0: 'a', 1: 'b' } }; assert.ok(d.yaz('ua', 'kmasa/m1', m)); assert.equal(d.yaz('uc', 'kmasa/m1/oyuncu/1', { u: 'c', z }), false, 'başkası oturamaz'); assert.ok(d.yaz('ub', 'kmasa/m1/oyuncu/1', { u: 'b', z }));
  assert.ok(d.yaz('ua', 'kmasa/m2', { ...m, oyun: 'tombala', tur: undefined, izin: undefined })); assert.ok(d.yaz('uc', 'kmasa/m2/oyuncu/9', { u: 'c', z })); assert.ok(d.yaz('uc', 'kmasa/m2/basla', { z })); assert.ok(d.yaz('uc', 'khamle/m2/0', { h: 'k', u: 'c', z }), 'onuncu koltuk da oynar'); assert.equal(d.yaz('ub', 'khamle/m2/1', { h: 'k', u: 'b', z }), false);
  const t = { oyun: 'tavla', bahis: 0, sure: 600, kurucu: 'a', olusturma: z, tur: '2-tavla-0-0', izin: { 0: 'a', 1: 'b' } }; assert.ok(d.yaz('ua', 'masalar/t1', t)); assert.equal(d.yaz('uc', 'masalar/t1/katilim', { uye: 'c', zaman: z }), false); assert.ok(d.yaz('ub', 'masalar/t1/katilim', { uye: 'b', zaman: z })); assert.ok(d.yaz('ua', 'masalar/t2', { ...t, tur: undefined, izin: undefined })); assert.ok(d.yaz('uc', 'masalar/t2/katilim', { uye: 'c', zaman: z }));
});
test('turnuva girişi: 50 coin düşer, kurulamazsa geri gelir, sürerken oyunda görünür', () => {
  const d = (n, t) => defter({ turnuva: kayit(n), simdi: t }).uye('u0');
  assert.deepEqual(d(3, b - 1), { bakiye: 950, oyunda: 50 }); assert.deepEqual(d(3, b + 1), { bakiye: 1000, oyunda: 0 }); assert.deepEqual(d(4, b + 1), { bakiye: 950, oyunda: 50 });
});
test('turnuva ücreti: zamdan önce kaydolan 50, sonra kaydolan 250 öder; ödül gerçek girişlerin toplamıdır', () => {
  const k = gkayit(4); k[101].penalti.u0.z = an('2026-12-25T12:00:00'); assert.deepEqual([T.ucret(an('2026-12-25T16:59:59')), T.ucret(an('2026-12-25T17:00:00'))], [50, 250]); assert.equal(T.odul(101, 'penalti', k), 2500 + 50 + 750);
  const d = defter({ turnuva: k, simdi: D - S - 1 }); assert.deepEqual([d.uye('u0').bakiye, d.uye('u1').bakiye], [950, 750]); assert.equal(T.odul(1, 'kapak', kayit(5)), 750, 'haftalık turnuva eski ödülüyle biter');
});
test('günlük turnuva: ilk tur uzarsa final geç açılır ama en az 10 dakikası olur', () => {
  const k = gkayit(4); const [x, y] = T.agac(101, 'penalti', k, {}, D).turlar[0]; const km = { x: gmac(x, x.a, D + 2 * dk, D + 41 * dk), y: gmac(y, y.a, D + dk, D + 5 * dk) }; const [f] = T.agac(101, 'penalti', k, T.turnuvaMaclari({}, km), D + 42 * dk).turlar[1];
  assert.deepEqual([f.a, f.b, f.acilis, f.son], [x.a, y.a, D + 41 * dk, D + 60 * dk]); km.x = gmac(x, x.a, D + 2 * dk, D + 41 * dk);
  const k9 = gkayit(9); const g = T.agac(101, 'penalti', k9, {}, D + 60 * dk).turlar.flat().filter((m) => m.acilis); assert.ok(g.length && g.every((m) => m.son - m.acilis >= 10 * dk));
});

test('takvim öne alındı: eski kapanış saatiyle yapılan kayıtlar sayılır, kapanıştan sonraki sayılmaz', () => {
  const k = { 101: { penalti: { a: { z: an('2026-12-25T18:00:00'), b: an('2026-12-26T20:00:00') }, b: { z: an('2026-12-25T19:30:00'), b: an('2026-12-25T20:00:00') }, c: { z: an('2026-12-25T19:20:00'), b: an('2026-12-26T20:00:00') } } }, 102: { pisti: { d: { z: an('2026-12-25T17:30:00'), b: an('2026-12-27T20:00:00') } } } };
  assert.deepEqual(T.katilanlar(101, 'penalti', k).sort(), ['a', 'b']); assert.deepEqual(T.katilanlar(102, 'pisti', k), ['d']); assert.deepEqual(T.oyunlari(101), ['penalti']);
});

test('özel akşam turnuvası: 25 Aralık 22.45 (22.30 ertelendi), kayıt başlayana kadar açık, günlük takvim yerinde kalır', () => {
  const O = 901; const B = an('2026-12-25T22:45:00'); const E = an('2026-12-25T22:30:00'); assert.deepEqual(T.katilanlar(O, 'penalti', { [O]: { penalti: { a: { z: E - 1, b: E }, b: { z: E + 5, b: B }, c: { z: E - 1, b: E + 1 } } } }).sort(), ['a', 'b'], 'ertelemeden önceki kayıt geçerli'); assert.equal(T.kayitTurnuvasi(an('2026-12-25T22:15:00')), O); assert.equal(T.kayitTurnuvasi(B - 1), O); assert.equal(T.kayitTurnuvasi(B), 102); assert.equal(T.kayitTurnuvasi(an('2026-12-25T21:30:00')), 102); assert.equal(T.gunlukKayit(an('2026-12-25T22:15:00')), 102);
  assert.deepEqual([T.baslama(O), T.kapanis(O), T.bitisi(O)], [B, B, B + S]); assert.deepEqual(T.oyunlari(O), ['penalti']); assert.equal(T.sonTurnuva(B - 1), 101); assert.equal(T.sonTurnuva(B), O); assert.equal(T.sonTurnuva(an('2026-12-25T23:19:59')), O); assert.equal(T.sonTurnuva(an('2026-12-26T20:00:00')), 102);
  const k = { [O]: { penalti: Object.fromEntries(kisiler(5).map((u) => [u, { z: B - 5 * dk, b: B }])) } }; const km = {}; assert.equal(T.siradakiMacim('u0', k, {}, {}, B - 1), null);
  for (let r = 0, t = B; r < 3; r++, t = B + (r * S) / 3) { const a = T.agac(O, 'penalti', k, T.turnuvaMaclari({}, km), t); for (const m of a.turlar[r].filter((x) => x.neden !== 'bay')) { assert.ok(T.girilir(m, t)); km[m.ad] = gmac(m, m.b, t + dk, t + 4 * dk); } }
  const s = T.agac(O, 'penalti', k, T.turnuvaMaclari({}, km), B + S).sampiyon; assert.equal(defter({ turnuva: k, kmasalar: km, simdi: B + S }).uye(s.u).bakiye, 1000 - 250 + 2500 + 1250);
  k[O].penalti = { u0: k[O].penalti.u0 }; assert.equal(defter({ turnuva: k, simdi: B + 1 }).uye('u0').bakiye, 1000, 'dört kişi olmazsa iade');
});
test('tur bitince sonraki tur beklemeden açılır, gelmeyen yine planlı saate göre elenir', () => {
  const k = gkayit(4); const [x, y] = T.agac(101, 'penalti', k, {}, D).turlar[0]; const km = { x: gmac(x, x.a, D + dk, D + 4 * dk) }; const fin = (t) => T.agac(101, 'penalti', k, T.turnuvaMaclari({}, km), t).turlar[1][0];
  assert.equal(fin(D + 5 * dk).acilis, D + 30 * dk, 'öbür maç sürerken beklenir'); km.y = gmac(y, y.b, D + 2 * dk, D + 6 * dk); const f = fin(D + 6 * dk); assert.equal(f.acilis, D + 6 * dk); assert.ok(T.girilir(f, D + 6 * dk)); assert.equal(f.gelme, D + 35 * dk);
  assert.equal(fin(D + 20 * dk).kazanan, undefined, 'erken açıldı diye kimse elenmez'); km.f = gmac({ ...f }, y.b, D + 7 * dk, D + 10 * dk); assert.deepEqual(T.agac(101, 'penalti', k, T.turnuvaMaclari({}, km), D + 10 * dk).sampiyon, { u: y.b, z: D + 10 * dk });
});
test('yeniden başlatılan turnuva: 23.30, eski kayıtlar geçerli, giriş 0, tek şampiyona 1000', () => {
  const O = 903; const B = an('2026-12-25T23:30:00'); const E = an('2026-12-25T23:20:00'); assert.equal(T.kayitTurnuvasi(B - 1), O); assert.equal(T.kayitTurnuvasi(B), 102); assert.equal(T.sonTurnuva(B), O); assert.equal(T.sonTurnuva(an('2026-12-26T19:59:59')), O); assert.deepEqual([T.ucret(B - 1, O), T.ucret(B - 1, 102)], [0, 250]);
  const [y, ...eski] = kisiler(4); const k = { 902: { penalti: Object.fromEntries(eski.map((u) => [u, { z: E - 5 * dk, b: E }])) }, [O]: { penalti: { [y]: { z: B - dk, b: B } } } }; assert.equal(T.katilanlar(O, 'penalti', k).length, 4); assert.equal(T.odul(O, 'penalti', k), 1000); assert.ok(T.devralindi(eski[0], O, 'penalti', k)); assert.ok(!T.devralindi(y, O, 'penalti', k));
  const km = { es: { ...gmac({ a: eski[0], b: eski[1], ad: '902-penalti-0-0' }, eski[0], E + dk, E + 4 * dk) } }; for (let r = 0; r < 2; r++) { const t = B + r * 4 * dk; for (const m of T.agac(O, 'penalti', k, T.turnuvaMaclari({}, km), t).turlar[r]) { assert.ok(T.girilir(m, t)); km[m.ad] = gmac(m, m.b, t + dk, t + 4 * dk); } }
  assert.equal(T.agac(902, 'penalti', k, {}, B).iptal, true); assert.equal(T.acilisGecidi(k, E + dk), null); const od = T.oduller(k, {}, km, B + 9 * dk); assert.deepEqual(od.map((x) => [x.no, x.n]), [[O, 1000]]); const df = defter({ turnuva: k, kmasalar: km, simdi: B + 9 * dk }); assert.equal(kisiler(4).reduce((t, u) => t + df.uye(u).bakiye, 0), 5000);
  const A = T.baslama(901); const e = { 901: { penalti: Object.fromEntries(kisiler(4).map((u) => [u, { z: A - 5 * dk, b: A }])) } }; const [m] = T.agac(901, 'penalti', e, {}, A).turlar[0]; const x = T.siradakiMacim(m.a, e, {}, { q: gmac(m, null, A + 3 * dk) }, E + 5 * dk); assert.equal(x.no, 901); assert.ok(x.m.suruyor);
});
test('en üstteki şampiyon: son biten ücretli turnuvanınki, ücretsiz turnuva yerini almaz', () => {
  const l = [{ u: 'a', no: 101, z: 10 }, { u: 'b', no: 901, z: 20 }, { u: 'c', no: 902, z: 30 }]; assert.equal(T.ucretliSampiyon(l).u, 'b'); assert.equal(T.ucretliSampiyon([...l, { u: 'd', no: 102, z: 40 }]).u, 'd'); assert.equal(T.ucretliSampiyon([l[2]]), null); assert.equal(T.ucretliSampiyon([]), null);
});
test('geri sayım ve açılış geçidi: başlangıca, sürerken bitişe sayar; geçit ilk beş dakikada', () => {
  const B = T.baslama(102); const k = { 102: { pisti: Object.fromEntries(kisiler(4).map((u) => [u, { z: T.kapanis(102) - dk, b: T.kapanis(102) }])) } }; const say = (t, kk = k) => T.geriSayim(kk, {}, {}, t);
  assert.deepEqual(say(T.kapanis(102) - dk), { no: 102, oyun: 'pisti', hedef: B, suruyor: false }); assert.deepEqual(say(B - dk), { no: 102, oyun: 'pisti', hedef: B, suruyor: false }); assert.deepEqual(say(B + dk), { no: 102, oyun: 'pisti', hedef: T.bitisi(102), suruyor: true }); assert.equal(say(B + dk, {}).no, 103); assert.equal(say(T.bitisi(102) + dk).no, 103);
  assert.equal(T.acilisGecidi(k, B - 1), null); assert.equal(T.acilisGecidi(k, B).kisi.length, 4); assert.equal(T.acilisGecidi(k, B + 5 * dk), null); assert.equal(T.acilisGecidi({}, B), null);
});
test('karttaki katıl tuşu ücreti yazar ve yalnız coin yetiyorsa doğrudan kaydeder', () => {
  assert.deepEqual(T.katilTusu(250, 5300), { yazi: 'Katıl, 250 coin', katil: true }); assert.deepEqual(T.katilTusu(0, 0), { yazi: 'Ücretsiz katıl', katil: true }); assert.deepEqual(T.katilTusu(250, 100), { yazi: 'Coin yetmiyor, giriş 250 coin', katil: false });
});
