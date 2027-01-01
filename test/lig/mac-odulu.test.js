import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Benzetim } from '../platform/kural-benzetim.js';
import { KULUPLER } from '../../src/oyunlar/lig/kadro.js';
import { canliKur, macOdulYatir, sezonKaydi, aksam } from '../../src/oyunlar/lig/canli.js';
import { sezonuKur, macOdulu, macOdulleri, MAC_ODUL, GOL_ODUL, GOL_GECE, GUN_SAYISI } from '../../src/oyunlar/lig/grup.js';
import { takvim } from '../../src/oyunlar/lig/takvim.js';
import { defter, ligGunu, ligOdulu } from '../../src/platform/coin-mantik.js';

const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8'));
const TS = { '.sv': 'timestamp' }; const GUN = 86400_000; const DK = 60_000; const T0 = Date.now(); const BAS = aksam(T0, 2); const son = (l) => l.reduce((t, x) => t + x.n, 0);
const uyeler = { a: { ad: 'A', yonetici: true }, b: { ad: 'B' }, c: { ad: 'C' } };
const L = { no: 1, tohum: 'o', onceki: null, sira: ['a', 'b', 'c'], tercih: { a: 'gs', b: 'fb', c: 'bjk' }, karar: {}, islem: {} };

test('galibiyet 3000, beraberlik 1000, yenilgi 300; penaltıyla kazanan galip sayılır', () => {
  assert.deepEqual(MAC_ODUL.lig, { g: 3000, b: 1000, m: 300 }); const n = (skor, k, pen) => macOdulu({ e: 1, d: 2, skor, pen }, k).n;
  assert.deepEqual([n([2, 0], 1), n([2, 0], 2), n([1, 1], 1), n([1, 1], 2), n([0, 3], 2)], [3000, 300, 1000, 1000, 3000]);
  assert.deepEqual([n([1, 1], 1, [4, 2]), n([1, 1], 2, [4, 2]), n([0, 0], 2, [3, 4])], [3000, 1000, 3000]);
});
test('Avrupa maçlarının ödülü kupaya göre değişir', () => {
  const n = (kupa) => [[[2, 0]], [[1, 1]], [[0, 1]], [[1, 1], [4, 2]], [[1, 1], [2, 4]]].map(([skor, pen]) => macOdulu({ e: 1, d: 2, skor, pen, kupa }, 1).n);
  assert.deepEqual(n('sl'), [41000, 15000, 3000, 38000, 15000]); assert.deepEqual(n('al'), [15000, 6000, 1000, 12000, 6000]); assert.deepEqual(n('kl'), [13000, 4000, 500, 10000, 4000]); assert.deepEqual(n('tk'), [5000, 1000, 1000, 5000, 1000], 'Türkiye Kupası’nda gol ödülü yok');
  const s = sezonuKur({ ...L, sira: ['a', 'b', 'c', 'e'], tercih: { ...L.tercih, e: 'ts' } }, GUN_SAYISI); const l = macOdulleri(s); const tutar = { sl: [35000, 12000, 3000], al: [9000, 3000, 1000], kl: [7000, 1000, 500], lig: [3000, 1000, 300] };
  for (const [u, c] of [['a', 'sl'], ['b', 'sl'], ['c', 'al'], ['e', 'kl']]) { const t = new Map(takvim(s, s.sahip[u]).filter((m) => m.kupa !== 'tk').map((m) => [m.gun, m])); const x = l.filter((y) => y.u === u && y.kupa !== 'tk'); assert.ok(x.filter((y) => t.get(y.gun).kupa === c).length >= 6); for (const y of x) { const m = t.get(y.gun); const gol = m.kupa && m.gece >= GOL_GECE ? m.skor[m.e === y.k ? 0 : 1] : 0; assert.equal(y.gol ?? 0, gol * GOL_ODUL); assert.ok(tutar[m.kupa ?? 'lig'].includes(y.n - gol * GOL_ODUL)); } }
});
test('Avrupa’da atılan her gol 3000 coin; süren sezonda oynanmış ilk gecenin ödülü değişmez, penaltı atışları sayılmaz', () => {
  assert.equal(GOL_ODUL, 3000); assert.equal(GOL_GECE, 1); const m = (gece) => ({ e: 1, d: 2, skor: [2, 3], kupa: 'sl', gece }); const grup = (no) => ({ grup: true, no });
  assert.deepEqual([macOdulu(m(0), 2, grup(1)).n, macOdulu(m(1), 2, grup(1)).n, macOdulu(m(1), 1, grup(1)).n, macOdulu(m(0), 2, grup(2)).n], [35000, 44000, 9000, 44000]); assert.equal(macOdulu({ ...m(8), skor: [1, 1], pen: [5, 4] }, 1, grup(1)).n, 38000);
});
test('her üyenin oynanan her maçı, lig ve Avrupa, bir kez ödül alır', () => {
  assert.deepEqual(macOdulleri(sezonuKur(L, 0)), []);
  for (const gun of [1, 9, GUN_SAYISI]) { const s = sezonuKur(L, gun); const l = macOdulleri(s); assert.equal(new Set(l.map((x) => `${x.u}|${x.gun}|${x.kupa === 'tk'}`)).size, l.length); assert.ok(l.every((x) => x.gun < gun));
    for (const [u, k] of Object.entries(s.sahip)) assert.equal(l.filter((x) => x.u === u).length, takvim(s, k).filter((m) => m.skor).length); }
  const s = sezonuKur(L, GUN_SAYISI); const l = macOdulleri(s).filter((x) => x.u === 'a'); assert.ok(l.length > 34, 'Avrupa maçları da sayılır');
  const lig = s.sonuc.flat().filter(([e, d]) => e === s.sahip.a || d === s.sahip.a).map(([e, , x, y]) => (x === y ? 1000 : (x > y) === (e === s.sahip.a) ? 3000 : 300)); assert.equal(son(l.slice()) >= lig.reduce((a, b) => a + b, 0), true);
});
/** Kuralları işleten sahte sunucu. */
function sunucu() {
  const d = new Benzetim(K, { uyeler, uidler: { ua: 'a', ub: 'b', uc: 'c' } }); const s = { d, z: T0, yazma: 0, kes: false }; const al = (p) => p.split('/').filter(Boolean).reduce((o, k) => o?.[k] ?? null, d.veri);
  const okur = (uid, p) => { const e = Date.now; Date.now = () => s.z; try { return d.oku(uid, p); } finally { Date.now = e; } };
  s.G = (uid, ben) => ({ ben, simdi: () => s.z, geri() {}, veri: () => ({ uyeler, hediye: d.veri.coin?.hediye ?? {} }), kullanilabilir: () => 1000, sira: async () => [],
    async oku(p) { if (!okur(uid, p)) throw new Error('izin yok'); return structuredClone(al(p)); }, async dinle(p, f) { f(structuredClone(al(p))); return () => {}; },
    async guncelle(v) { if (s.kes) throw new Error('bağlantı yok'); for (const [p, x] of Object.entries(v)) { if (!d.yaz(uid, p, x, s.z)) throw new Error(`izin yok: ${p}`); s.yazma++; } } });
  assert.ok(d.yaz('ua', 'lig/sezon/1', sezonKaydi({ bas: BAS, sira: ['a', 'b', 'c'], puan: [3, 2, 1], tohum: 'o', v: 'a' }), T0));
  for (const [u, k] of [['a', 'gs'], ['b', 'fb'], ['c', 'bjk']]) { assert.ok(d.yaz(`u${u}`, `lig/tercih/1/${u}`, k, T0)); assert.ok(d.yaz(`u${u}`, `lig/katilim/1/${u}`, TS, T0)); }
  return s;
}
test('yöneticinin telefonu ödülleri yazar: kurallardan geçer, yarım kalan tamamlanır, iki kez ödenmez', async () => {
  const s = sunucu(); const G = s.G('ua', 'a'); assert.equal((await macOdulYatir(G)).gun, 0); assert.equal(s.yazma, 0, 'maç oynanmadan ödeme olmaz');
  s.z = BAS + 30_000; assert.equal((await macOdulYatir(G)).gun, 0, 'son saniyede giden taktik kaçmasın diye bir dakika beklenir'); assert.equal(s.yazma, 0);
  s.z = BAS + 2 * DK; assert.equal((await macOdulYatir(G)).gun, 1); assert.equal(s.yazma, 3); assert.ok(Object.keys(s.d.veri.coin.hediye).every((id) => ligOdulu(id)));
  await macOdulYatir(G); assert.equal(s.yazma, 3, 'ikinci kez ödenmez');
  s.kes = true; s.z = BAS + 8 * GUN + 2 * DK; await assert.rejects(macOdulYatir(G)); s.kes = false; assert.equal((await macOdulYatir(G)).gun, 9);
  const l = macOdulleri(sezonuKur({ ...L, ac: (g) => BAS + (g - 1) * GUN, simdi: s.z }, 9)); const h = s.d.veri.coin.hediye; assert.ok(l.some((x) => x.n > 10_000), 'Şampiyonlar Ligi ödülü tek kayda sığmaz'); assert.equal(s.yazma, l.reduce((t, x) => t + Math.ceil(x.n / 10_000), 0)); assert.ok(Object.values(h).every((x) => x.n <= 10_000)); await macOdulYatir(G); assert.equal(s.yazma, Object.keys(h).length, 'parçalı ödül de iki kez ödenmez'); for (const u of ['a', 'b', 'c']) assert.equal(son(Object.values(h).filter((x) => x.u === u)), son(l.filter((x) => x.u === u)));
  const once = defter({}).uye('b').bakiye; const D = defter({ hediye: h, dokum: 'b' }); assert.equal(D.uye('b').bakiye - once, son(l.filter((x) => x.u === 'b'))); assert.ok(D.satir.every((x) => x.t === 'lig'), 'dökümde Garaj Ligi olarak görünür');
});
test('üye kendine maç ödülü yazamaz', async () => { const s = sunucu(); s.z = BAS + 2 * DK; await assert.rejects(macOdulYatir(s.G('ub', 'b'))); assert.equal(s.yazma, 0); });
test('sezon bitince ödül düğmesi ödenmemiş maçları da kapsar; ödenmiş maç yeniden sayılmaz', async () => {
  const s = sunucu(); const G = s.G('ua', 'a'); s.z = BAS + 40 * GUN + 2 * DK; await macOdulYatir(G); const once = s.yazma; s.z = BAS + 47 * GUN; const O = canliKur(G); for (let i = 0; i < 50 && O.ekran(); i++) await new Promise((r) => { setTimeout(r, 5); });
  const x = sezonuKur(O.L(), O.gun(), 'a'); assert.match(O.serit(x), /dağıtılmayı bekliyor/); O.eylem('odul', x); await new Promise((r) => { setTimeout(r, 20); }); O.kapat(); const h = Object.entries(s.d.veri.coin.hediye); assert.ok(h.length > once);
  assert.equal(son(h.filter(([id]) => id.startsWith('mac')).map(([, y]) => y)), son(macOdulleri(x))); assert.doesNotMatch(O.serit(x), /dağıtılmayı bekliyor/);
});
test('ana sayfa oynanan gün sayısını lig ile aynı bilir', () => {
  const s = sezonKaydi({ bas: BAS, sira: ['a'], puan: [1], tohum: 't', v: 'a' }); const eski = { ...s, gun: Object.fromEntries(Object.entries(s.gun).slice(0, 40)) };
  for (const y of [s, eski]) for (const [z, n] of [[T0, 0], [BAS - 1, 0], [BAS, 1], [BAS + 39 * GUN, 40], [BAS + 40 * GUN, 41], [BAS + 46 * GUN, 47], [BAS + 90 * GUN, GUN_SAYISI]]) assert.deepEqual(ligGunu({ 1: { gun: {} }, 2: y }, z), { no: 2, n });
  assert.deepEqual(ligGunu(null, BAS), { no: 0, n: 0 }); assert.deepEqual([ligOdulu('mac1-3-u01'), ligOdulu('lig1-0-2'), ligOdulu('mbx2k9q0ab1c')], ['mac', 'lig', null]); assert.ok(KULUPLER.length);
});
