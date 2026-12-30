import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KULUPLER, SERBEST } from '../../src/oyunlar/lig/kadro.js';
import { Benzetim } from '../platform/kural-benzetim.js';
import { canliKur, sezonKaydi, sezonDurumu, aksam, gunu, kulupYaz, kulupOku } from '../../src/oyunlar/lig/canli.js';
import { sezonuKur, coinHareketleri, macOdulleri, LIG_ODUL, LIG_ODUL_AD } from '../../src/oyunlar/lig/grup.js';
import { puanDurumu } from '../../src/oyunlar/lig/sezon.js';
import { donem, girisUcreti } from '../../src/oyunlar/lig/transfer.js';
import { defter, ligCoinleri } from '../../src/platform/coin-mantik.js';

const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8'));
const TS = { '.sv': 'timestamp' }; const GUN = 86400_000; const bekle = () => new Promise((r) => { setTimeout(r, 5); });
const uyeler = { a: { ad: 'A', yonetici: true }, b: { ad: 'B' }, c: { ad: 'C' } };
const kur = () => new Benzetim(K, { uyeler, uidler: { ua: 'a', ub: 'b', uc: 'c' } });
const T0 = Date.now(); const BAS = aksam(T0, 2);
const ac = (d) => d.yaz('ua', 'lig/sezon/1', sezonKaydi({ bas: BAS, sira: ['a', 'b', 'c'], puan: [40, 18, 0], tohum: 't1', v: 'a' }), T0);
/** Kuralı `now` ile okuyan okuma: Benzetim.oku şimdiki saati kullanır. */
const okur = (d, uid, p, now) => { const eski = Date.now; Date.now = () => now; try { return d.oku(uid, p); } finally { Date.now = eski; } };

test('sezonu yalnız yönetici açar, açılan sezon değiştirilemez', () => {
  const d = kur(); const k = (v) => sezonKaydi({ bas: BAS, sira: ['a'], puan: [25], tohum: 't', v });
  assert.equal(d.yaz('ub', 'lig/sezon/1', k('b'), T0), false); assert.ok(ac(d)); assert.equal(ac(d), false); assert.equal(d.yaz('ua', 'lig/sezon/1', null, T0), false);
  assert.equal(new Date(BAS).getUTCHours() * 60 + new Date(BAS).getUTCMinutes(), 17 * 60 + 30);
  assert.deepEqual([sezonDurumu(null, T0), ...[T0, BAS, BAS + 46 * GUN].map((z) => sezonDurumu(d.veri.lig.sezon[1], z))], ['yok', 'secim', 'suruyor', 'bitti']);
});
test('kulüp listesi seçim kapanana kadar gizli, sonra değişmez', () => {
  const d = kur(); ac(d); assert.ok(d.yaz('ub', 'lig/tercih/1/b', 'gs,fb', T0)); assert.ok(d.yaz('ub', 'lig/katilim/1/b', TS, T0));
  assert.equal(d.yaz('uc', 'lig/tercih/1/b', 'bjk', T0), false); assert.equal(okur(d, 'uc', 'lig/tercih/1', T0), false); assert.equal(okur(d, 'uc', 'lig/tercih/1/b', T0), false); assert.ok(okur(d, 'ub', 'lig/tercih/1/b', T0));
  assert.ok(okur(d, 'uc', 'lig/tercih/1', BAS - GUN + 1)); assert.equal(d.yaz('ub', 'lig/tercih/1/b', 'ts', BAS - GUN + 1), false); assert.equal(d.yaz('uc', 'lig/katilim/1/c', TS, BAS - GUN + 1), false);
});
test('taktik 20.30’a kadar gizli ve değişebilir, sonra kilitli', () => {
  const d = kur(); ac(d); d.yaz('ub', 'lig/katilim/1/b', TS, T0); const y = 'lig/karar/1/g0/b';
  assert.ok(d.yaz('ub', y, '{}', BAS - 9)); assert.ok(d.yaz('ub', y, '{"t":1}', BAS - 5)); assert.equal(d.yaz('ub', y, '{}', BAS + 1), false); assert.equal(d.yaz('uc', 'lig/karar/1/g0/c', '{}', BAS - 5), false); assert.equal(d.yaz('uc', y, '{}', BAS - 5), false);
  assert.equal(okur(d, 'uc', 'lig/karar/1/g0', BAS - 5), false); assert.ok(okur(d, 'uc', 'lig/karar/1/g0', BAS + 1)); assert.equal(okur(d, 'uc', 'lig/karar/1', BAS + 1), false);
});
test('işlem ve coin: yalnız kendi adına, yalnız o günün saatinde', () => {
  const d = kur(); ac(d); d.yaz('ub', 'lig/katilim/1/b', TS, T0); const x = { u: 'b', z: TS, tur: 'al', k: 3, i: 4 }; const z = BAS - 9;
  assert.ok(d.yaz('ub', 'lig/islem/1/g0/f1', kulupYaz({ u: 'b', z: TS, tur: 'teklif', k: SERBEST, i: KULUPLER[SERBEST].oyuncular.length - 1, p: 2.4 }), z)); // açık artırma teklifi aynı kurallardan geçer
  assert.ok(d.yaz('ub', 'lig/islem/1/g0/x1', x, z)); assert.equal(d.yaz('ub', 'lig/islem/1/g0/x1', x, z), false);
  for (const [u, p, v, t] of [['uc', 'lig/islem/1/g0/x2', x, z], ['ub', 'lig/islem/1/g1/x2', x, z], ['ub', 'lig/islem/1/g0/x2', x, BAS + 1], ['ub', 'lig/islem/1/g0/x2', { ...x, tur: 'hile' }, z], ['ub', 'lig/islem/1/g0/x2', { ...x, z: 5 }, z], ['ub', 'lig/coin/1/b/c2', { g: 'g0', n: 5000, z: TS }, z], ['uc', 'lig/coin/1/b/c2', { g: 'g0', n: 500, z: TS }, z], ['ub', 'lig/coin/1/b/c2', { g: 'g3', n: 500, z: TS }, z]]) assert.equal(d.yaz(u, p, v, t), false, JSON.stringify([p, v]));
  assert.ok(d.yaz('ub', 'lig/coin/1/b/c1', { g: 'g0', n: 500, z: TS }, z));
});
test('defter: giriş 500, dönem başına en çok 5.000 ek coin, bakiye eksiye düşmez', () => {
  const lig = { katilim: { 2: { b: 10 } }, coin: { 2: { b: { x: { g: 'g0', n: 1000, z: 20 }, y: { g: 'g1', n: 4500, z: 30 }, w: { g: 'g10', n: 500, z: 40 }, v: { g: 'g25', n: 250, z: 50 } } } } };
  assert.deepEqual(ligCoinleri(lig).map((x) => x.n), [500, 1000, 4000, 250]); assert.equal(defter({ lig }).uye('b').bakiye, 0); assert.equal(defter({ lig: { katilim: [null, null, { b: 10 }] } }).uye('b').bakiye, 500); assert.equal(defter({}).uye('b').bakiye, 1000);
});

test('ilk sezona giriş ücretsiz, sonrakiler 500; ödüller aynı kalır', () => {
  assert.deepEqual([1, 2, 3].map(girisUcreti), [0, 500, 500]); assert.deepEqual(ligCoinleri({ katilim: { 1: { b: 10 }, 2: { b: 20 } } }).map((x) => x.n), [500]);
  assert.equal(defter({ lig: { katilim: { 1: { b: 10 } } } }).uye('b').bakiye, 1000); assert.equal(defter({ lig: { katilim: { 1: { b: 10 } }, coin: { 1: { b: { x: { g: 'g0', n: 400, z: 20 } } } } } }).uye('b').bakiye, 600, 'kasaya eklenen coin yine düşer');
  const L = { tohum: 'gr', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem: {} }; const giris = (no) => coinHareketleri(sezonuKur({ ...L, no }, 0)).filter((x) => x.ne === 'Sezona giriş').map((x) => x.n); assert.deepEqual(giris(1), []); assert.deepEqual(giris(2), [-500, -500]);
  const odul = (no) => coinHareketleri(sezonuKur({ ...L, no }, 47)).filter((x) => x.n > 0); assert.deepEqual(odul(2), odul(3)); for (const x of odul(1).filter((y) => LIG_ODUL_AD.includes(y.ne))) assert.equal(x.n, LIG_ODUL[LIG_ODUL_AD.indexOf(x.ne)]); assert.ok(odul(1).length); // 1. sezonun ilk iki günü eski dengeyle oynandı, sonuçları 2. sezonla aynı olmaz
});
test('ilk sezon: coini olmayan da listesini gönderebilir', async () => {
  const s = sunucu(); const B = canliKur({ ...s.G('ub', 'b'), kullanilabilir: () => 0 }); ac(s.d); s.dinleyen.forEach((f) => f()); await bekle(); assert.equal(B.giris(), 0); B.tercihYaz([0, 2]); await bekle(); assert.equal(B.hata(), ''); assert.ok(s.d.veri.lig.katilim[1].b); B.kapat();
});
test('ligin ilk üçü 25.000, 20.000 ve 15.000 coin alır; bölünen ödül kurallardan geçer ve deftere tam yazılır', () => {
  assert.deepEqual(LIG_ODUL, [25_000, 20_000, 15_000]); const L = { no: 1, tohum: 'o', onceki: null, sira: ['a', 'b', 'c'], tercih: { a: 'gs', b: 'fb', c: 'bjk' }, karar: {}, islem: {} }; const gorulen = new Set();
  for (let i = 0; i < 12 && gorulen.size < 3; i++) { const s = sezonuKur({ ...L, tohum: `o${i}` }, 47, 'a'); const t = puanDurumu(s.sonuc).slice(0, 3).map((x) => x.k); const od = coinHareketleri(s).filter((x) => LIG_ODUL_AD.includes(x.ne)); assert.equal(od.length, Object.values(s.sahip).filter((k) => t.includes(k)).length); for (const x of od) { const y = LIG_ODUL_AD.indexOf(x.ne); gorulen.add(y); assert.equal(x.n, LIG_ODUL[y]); assert.equal(s.sahip[x.u], t[y]); } }
  assert.equal(gorulen.size, 3);
  const d = kur(); [10_000, 10_000, 5000].forEach((n, i) => assert.ok(d.yaz('ua', `coin/hediye/lig1-0-${i}`, { u: 'b', n, v: 'a', z: TS }, T0))); assert.equal(defter({ hediye: d.veri.coin.hediye }).uye('b').bakiye, 26_000);
});

test('coin defteri transfer döneminin günlerini lig takvimiyle aynı bilir', () => {
  const L = { no: 2, tohum: 'dn', onceki: null, sira: ['a'], tercih: { a: 'gs' }, karar: {}, islem: {} }; const ilk = (g) => ligCoinleri({ katilim: { 1: { b: 1 } }, coin: { 1: { b: { x: { g: `g${g}`, n: 100, z: 2 } } } } }).length === 1; for (const g of [3, 4, 5, 12, 13]) assert.equal(ilk(g), donem(sezonuKur({ ...L, no: 1 }, g)) >= 0, `ilk sezon, gün ${g}`);
  for (const g of [0, 3, 4, 5, 12, 13, 21, 22, 23, 24, 26, 28, 29, 30, 46]) assert.equal(ligCoinleri({ katilim: { 2: { b: 1 } }, coin: { 2: { b: { x: { g: `g${g}`, n: 100, z: 2 } } } } }).length === 2, donem(sezonuKur(L, g)) >= 0, `gün ${g}`);
});
test('kulüp ve gün kaydı: 99’dan büyük numara kurala sığar, 40 günlük açılmış sezon 47 güne uzar', () => {
  for (const [k, i] of [[3, 4], [99, 17], [100, 0], [121, 17], [SERBEST, KULUPLER[SERBEST].oyuncular.length - 1]]) { const y = kulupYaz({ tur: 'teklif', k, i }); assert.ok(y.k <= 99 && y.i <= 199); assert.deepEqual(kulupOku(y), { tur: 'teklif', k, i }); } assert.deepEqual(kulupOku({ tur: 'sat', i: 4 }), { tur: 'sat', i: 4 });
  const s = sezonKaydi({ bas: BAS, sira: ['a'], puan: [1], tohum: 't', v: 'a' }); const eski = { ...s, gun: Object.fromEntries(Object.entries(s.gun).slice(0, 40)) }; assert.equal(Object.keys(s.gun).length, 47); for (const g of [0, 39, 40, 46]) assert.deepEqual(gunu(eski, g), s.gun[`g${g}`]); assert.equal(sezonDurumu(eski, BAS + 45 * GUN), 'suruyor');
});
/** Kuralları işleten sahte sunucu: iki üyenin telefonu aynı kayda bağlanır. */
function sunucu() {
  const d = kur(); const s = { d, z: T0, dinleyen: new Set(), ret: 0, sira: [{ u: 'c', puan: 43 }, { u: 'a', puan: 18 }, { u: 'b', puan: 0 }] }; const al = (p) => p.split('/').filter(Boolean).reduce((o, k) => o?.[k] ?? null, d.veri);
  s.G = (uid, ben) => ({
    ben, simdi: () => s.z, geri() {}, veri: () => ({ uyeler, hediye: d.veri.coin?.hediye ?? {} }), kullanilabilir: () => 1000, sira: async () => { if (s.siraHata) throw new Error('bağlantı yok'); return s.sira; },
    async oku(p) { if (!okur(d, uid, p, s.z)) throw new Error('izin yok'); return structuredClone(al(p)); },
    async guncelle(v) { for (const [p, x] of Object.entries(v)) if (!d.yaz(uid, p, x, s.z)) { s.ret++; throw new Error(`izin yok: ${p}`); } s.dinleyen.forEach((f) => f()); },
    async dinle(p, f) { assert.ok(okur(d, uid, p, s.z), p); const g = () => f(structuredClone(al(p))); s.dinleyen.add(g); g(); return () => s.dinleyen.delete(g); },
  }); return s;
}
test('canlı: sezon açma, liste, transfer, taktik ve maç iki telefonda aynı sonucu verir', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] }); const s = sunucu(); const A = canliKur(s.G('ua', 'a')); const B = canliKur(s.G('ub', 'b')); await bekle(); const ilerle = async () => { t.mock.timers.tick(2000); await bekle(); await bekle(); };
  assert.match(A.ekran().ek, /Sezonu aç/); assert.equal(B.ekran().ek, ''); globalThis.document = { getElementById: () => ({ value: '2' }) };
  s.siraHata = true; A.eylem('ac', null); await bekle(); await bekle(); assert.equal(s.d.veri.lig?.sezon, undefined, 'sıra okunamadıysa sezon açılmaz'); assert.match(A.hata(), /Sıralama okunamadı/); assert.match(A.ekran().yazi, /Sıralama okunamadı/); assert.match(A.ekran().ek, /Sezonu aç/, 'yönetici yeniden deneyebilir'); s.siraHata = false; A.eylem('ac', null); delete globalThis.document; await bekle(); await bekle();
  assert.equal(A.ekran(), null); assert.equal(s.d.veri.lig.sezon[1].sira, 'c,a,b'); s.sira = [{ u: 'b', puan: 90 }, { u: 'c', puan: 43 }, { u: 'a', puan: 18 }]; assert.deepEqual(B.sirali(), [{ u: 'c', puan: 43 }, { u: 'a', puan: 18 }, { u: 'b', puan: 0 }], 'sezon açıldıktan sonra oynanan oyun sırayı değiştirmez'); assert.ok(B.secimAcik());
  A.tercihYaz([0, 1]); B.tercihYaz([0, 2]); await bekle(); assert.deepEqual(B.katilan().sort(), ['a', 'b']); assert.deepEqual(B.listem(), [0, 2]);
  s.z = BAS - GUN + 1000; await ilerle(); assert.equal(A.ekran(), null); let sa = sezonuKur(A.L(), A.gun(), 'a'); const sb = sezonuKur(B.L(), B.gun(), 'b'); assert.notEqual(sa.kulup, sb.kulup); assert.ok(sa.kulup >= 0 && sb.kulup >= 0);
  B.islemYaz({ tur: 'coin', n: 500 }); await bekle(); assert.equal(A.L().islem[0] && Object.values(A.L().islem[0])[0].n, 500);
  B.kararYaz({ t: {}, on: [] }); await new Promise((r) => { setTimeout(r, 760); }); assert.ok(s.d.veri.lig.karar[1].g0.b);
  s.z = BAS + 1000; await ilerle(); assert.equal(A.gun(), 1); assert.equal(A.ekran(), null); assert.ok(A.L().karar[0].b); sa = sezonuKur(A.L(), 1, 'a'); assert.deepEqual(sa.sonuc, sezonuKur(B.L(), 1, 'b').sonuc); assert.equal(s.ret, 0);
  s.z = BAS + 46 * GUN + 1000; await ilerle(); await ilerle(); assert.equal(A.ekran(), null); sa = sezonuKur(A.L(), 47, 'a'); assert.match(A.serit(sa), /dağıtılmayı bekliyor/); assert.equal(B.serit(sa), ''); A.eylem('odul', sa); await bekle(); assert.equal(s.ret, 0); { const v = Object.values(s.d.veri.coin.hediye); const top = (l) => l.reduce((t, x) => t + x.n, 0); assert.equal(top(v), Math.round(top(coinHareketleri(sa).filter((x) => x.n > 0)) + top(macOdulleri(sa)))); } assert.match(A.serit(sa), /Yeni sezon/);
  globalThis.document = { getElementById: () => ({ value: '3' }) }; A.eylem('ac', sa); delete globalThis.document; await bekle(); await bekle(); assert.ok(s.d.veri.lig.sezon[2].onceki); assert.equal(s.d.veri.lig.sezon[2].sira, 'b,c,a', 'sonraki sezonda da sıra Sıralama’dan gelir'); assert.equal(s.d.veri.lig.sezon[2].puan, '90,43,18'); assert.ok(B.secimAcik()); assert.equal(B.L().onceki.length, 19, 'lig sırası ve kupa şampiyonu'); A.kapat(); B.kapat();
});

test('canlı: 40 günlük kayıtla açılmış sezon 47. güne kadar oynanır, son günlerin tarihi doğru', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] }); const s = sunucu(); const tam = sezonKaydi({ bas: BAS, sira: ['a', 'b', 'c'], puan: [40, 18, 0], tohum: 't1', v: 'a' }); assert.ok(s.d.yaz('ua', 'lig/sezon/1', { ...tam, gun: Object.fromEntries(Object.entries(tam.gun).slice(0, 40)) }, T0));
  const B = canliKur(s.G('ub', 'b')); await bekle(); B.tercihYaz([0]); await bekle(); const git = async (z) => { s.z = z; t.mock.timers.tick(2000); await bekle(); await bekle(); };
  await git(BAS + 38 * GUN + 1000); assert.equal(B.gun(), 39); B.kararYaz({ t: {}, on: [] }); await new Promise((r) => { setTimeout(r, 760); }); assert.ok(s.d.veri.lig.karar[1].g39.b);
  await git(BAS + 43 * GUN + 1000); assert.equal(B.gun(), 44); assert.equal(B.ekran(), null); assert.equal(B.gunSaati(46), BAS + 46 * GUN); assert.equal(B.gunSaati(0), BAS); const x = sezonuKur(B.L(), 44, 'b'); assert.equal(x.hafta + x.kg, 44); assert.doesNotMatch(B.serit(x), /undefined|NaN|Invalid/);
  await git(BAS + 46 * GUN + 1000); assert.equal(B.gun(), 47); assert.equal(B.ekran(), null); B.kapat();
});
test('canlı: taktiğin kaydı izlenir; bağlantı kesilirse söylenir ve kendiliğinden yeniden gönderilir', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] }); const s = sunucu(); const tam = sezonKaydi({ bas: BAS, sira: ['a', 'b', 'c'], puan: [40, 18, 0], tohum: 't1', v: 'a' }); assert.ok(s.d.yaz('ua', 'lig/sezon/1', tam, T0)); const G = s.G('ub', 'b'); const asil = G.guncelle; const B = canliKur(G); await bekle(); B.tercihYaz([0]); await bekle();
  const tur = async (z) => { s.z = z; t.mock.timers.tick(2000); await bekle(); await bekle(); }; await tur(BAS - GUN + 1000); const gorulen = []; B.kayitDinle((x) => gorulen.push(x)); G.guncelle = async () => { throw new Error('bağlantı yok'); };
  B.kararYaz({ t: {}, on: [] }); assert.equal(B.kayit(), 'gidiyor'); B.kaydet(); await bekle(); await bekle(); assert.equal(B.kayit(), 'hata'); assert.equal(s.d.veri.lig.karar?.[1]?.g0?.b, undefined); G.guncelle = asil; await tur(BAS - GUN + 9000); await bekle(); assert.equal(B.kayit(), 'tamam'); assert.ok(s.d.veri.lig.karar[1].g0.b); assert.deepEqual([...new Set(gorulen)], ['gidiyor', 'hata', 'tamam']); B.kapat();
});
test('canlı: kayıtlar uzun süre gelmezse nedeni yazılır', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] }); const s = sunucu(); const G = s.G('ub', 'b'); G.dinle = () => new Promise(() => {}); const B = canliKur(G); await bekle(); assert.match(B.ekran().yazi, /geliyor/); s.z = T0 + 13000; let n = 0; B.dinle(() => { n++; }); t.mock.timers.tick(2000); assert.match(B.ekran().yazi, /nternetini denetle/); assert.ok(n > 0); B.kapat();
});
test('canlı: açık artırma iki saatte bir yenilenir, ekran haber alır; kapanış saati doğru söylenir', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] }); const s = sunucu(); const tam = sezonKaydi({ bas: BAS, sira: ['a', 'b', 'c'], puan: [40, 18, 0], tohum: 't1', v: 'a' }); assert.ok(s.d.yaz('ua', 'lig/sezon/1', tam, T0)); const A = canliKur(s.G('ua', 'a')); const B = canliKur(s.G('ub', 'b')); await bekle(); A.tercihYaz([0]); B.tercihYaz([1]); await bekle();
  const git = async (z) => { s.z = z; t.mock.timers.tick(2000); await bekle(); await bekle(); }; const SA = 3600_000; const x = (O, u) => sezonuKur(O.L(), O.gun(), u); await git(BAS + GUN + SA); assert.equal(B.gun(), 2); assert.equal(B.firsatTurlu(), false); assert.equal(B.firsatBiter(), BAS + 2 * GUN);
  await git(BAS + 2 * GUN + SA); assert.equal(B.gun(), 3); assert.equal(B.firsatTurlu(), true); assert.equal(B.firsatBiter(), BAS + 2 * GUN + 2 * SA); const ilk = x(B, 'b').firsat; let n = 0; B.dinle(() => { n++; }); await git(BAS + 2 * GUN + 1.9 * SA); assert.equal(n, 0); assert.deepEqual(x(B, 'b').firsat, ilk);
  await git(BAS + 2 * GUN + 2 * SA + 1000); assert.ok(n > 0, 'yenilenince ekran çizilir'); const iki = x(B, 'b'); assert.notDeepEqual(iki.firsat, ilk); assert.equal(B.firsatBiter(), BAS + 2 * GUN + 4 * SA);
  const y = iki.firsat.l[0]; s.z += 200_000; const p = Math.floor(iki.kasa[iki.kulup] * 10) / 10; B.islemYaz({ tur: 'teklif', k: y.k, i: y.i, p }); await bekle(); assert.equal(x(A, 'a').firsat.l[0].alici, iki.kulup); await git(BAS + 2 * GUN + 4 * SA + 1000); assert.ok(x(A, 'a').tr.some((q) => q[0] === y.k && q[1] === y.i && q[2] === iki.kulup)); assert.deepEqual(x(A, 'a').tr, x(B, 'b').tr); assert.equal(s.ret, 0); await git(BAS + 3 * GUN - SA); assert.equal(B.firsatBiter(), BAS + 3 * GUN); A.kapat(); B.kapat();
});
