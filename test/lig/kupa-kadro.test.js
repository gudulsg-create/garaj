import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KULUPLER } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, oynar, enIyi, ikiMac, kupaOn, yedekOn, tahminiDurum } from '../../src/oyunlar/lig/sezon.js';
import { sezonuKur, temizKarar, kadroYaz, kadroOku } from '../../src/oyunlar/lig/grup.js';
import { TK_GECE } from '../../src/oyunlar/lig/turkiye.js';
import { GUNLER } from '../../src/oyunlar/lig/takvim.js';
import { VARSAYILAN } from '../../src/oyunlar/lig/motor.js';

const T0 = { ...VARSAYILAN, dizilis: '4-3-3' }; const gece = GUNLER.find((x) => x.gece === TK_GECE[1]).gun;
const L = (karar = {}) => ({ no: 1, tohum: 'kk', onceki: null, sira: ['a', 'b', 'c'], tercih: { a: 'gs', b: 'fb', c: 'konya' }, karar, islem: {} });
const kr = (on, ek = {}) => JSON.stringify({ t: T0, on, c: 'denge', o: '', g: 1, ...ek });
const kupaKadrosu = (s) => { const m = s.sonMac; assert.equal(m.kupa, 'tk'); return m.on[m.e === s.kulup ? 0 : 1]; }; const avrKadrosu = (s) => { const m = s.ilkMac; return m.on[m.e === s.kulup ? 0 : 1]; };
const ortak = (a, b) => a.filter((i) => b.includes(i)).length;

test('kupa kadrosu kısa yazılır ve geri okunur; bozuk kayıt yok sayılır, on beş forma değişmiş kayıt 500 karaktere sığar', () => {
  const on = [0, 5, 7, 11, 20, 3, null, 1, 2, 9, 10]; assert.equal(kadroYaz(on).length, 22); assert.deepEqual(kadroOku(kadroYaz(on), 0), on); for (const x of [undefined, null, 5, '', 'abc', 'zz'.repeat(12)]) assert.equal(kadroOku(x, 0), null); assert.deepEqual(kadroOku('00'.repeat(11), 0), [0, ...Array(10).fill(null)]); assert.equal(kadroOku('zz'.repeat(11), 0).every((i) => i === null), true);
  assert.ok(kr(Array(11).fill(99), { o: 'kdtbsapyf', e: 'kdtbsapyf', k: kadroYaz(Array(11).fill(99)), r: `10,11,12,13|${Array(15).fill('30.88').join(',')}` }).length < 420);
  assert.deepEqual(temizKarar(kr(on, { k: kadroYaz(on) }), 0).on2, on); assert.equal(temizKarar(kr(on), 0).on2, null);
});
test('yalnız aynı gece iki maçı olan kulübe ikinci kadro hakkı doğar', () => {
  const s = sezonuKur(L(), gece, 'a'); assert.ok(ikiMac(s, s.kulup)); const k = sezonuKur(L(), gece, 'c'); assert.equal(ikiMac(k, k.kulup), null); assert.equal(ikiMac(sezonuKur(L(), gece - 1, 'a'), 0), null);
});
test('menajer kupaya yedeklerle çıkar: Avrupa kadrosu değişmez, aslar dinç kalır', () => {
  const s = sezonuKur(L(), gece, 'a'); const as = enIyi(KULUPLER[s.kulup], s.durum[s.kulup], '4-3-3').on; const yed = yedekOn(s, s.kulup, '4-3-3', as); assert.equal(new Set(yed).size, 11); assert.equal(ortak(yed, as), 0); assert.equal(KULUPLER[s.kulup].oyuncular[yed[0]].mv, 'K');
  const a = sezonuKur(L({ [gece]: { a: kr(as) } }), gece + 1, 'a'); const b = sezonuKur(L({ [gece]: { a: kr(as, { k: kadroYaz(yed) }) } }), gece + 1, 'a'); assert.deepEqual(avrKadrosu(b), avrKadrosu(a)); assert.deepEqual(b.ilkMac.skor, a.ilkMac.skor); assert.ok(ortak(kupaKadrosu(a), as) >= 9, 'seçim yoksa ve oto kapalıysa aynı kadro'); assert.ok(ortak(kupaKadrosu(b), yed) >= 10);
  const ort = (s2) => as.reduce((t, i) => t + s2.durum[s2.kulup][i].kond, 0) / 11; assert.ok(ort(b) > ort(a) + 6);
});
test('kupa kadrosu yalnız o gece geçerlidir; Avrupa maçında sakatlanan ya da atılan kupada oynamaz', () => {
  const s = sezonuKur(L(), gece, 'a'); const as = enIyi(KULUPLER[0], s.durum[0], '4-3-3').on; const yed = yedekOn(s, 0, '4-3-3', as); const x = sezonuKur(L({ [gece]: { a: kr(as, { k: kadroYaz(yed) }) } }), gece + 2, 'a'); assert.ok(!x.menajer[0].on2); assert.ok(ortak(x.sonMac.on[x.sonMac.e === 0 ? 0 : 1], as) >= 8);
  for (const t of ['s1', 's2', 's3', 's4', 's5', 's6']) { const y = sezonuKur({ ...L(), tohum: t }, gece + 1, 'a'); if (!y.ilkMac) continue; const i0 = y.ilkMac.e === 0 ? 0 : 1; const cikan = y.ilkMac.olay.filter((o) => o.t === i0 && ['sakat', 'kirmizi', 'ikinci'].includes(o.tur)).map((o) => o.o); for (const i of cikan) assert.ok(!kupaKadrosu(y).includes(i)); }
});
test('ilk 11 otodaysa yardımcı antrenör kupaya yorulanları dinlendirir; elle seçilen yine geçerlidir', () => {
  const s = sezonuKur(L(), gece + 1, 'a'); assert.ok(ortak(kupaKadrosu(s), avrKadrosu(s)) <= 7); assert.equal(new Set(kupaKadrosu(s)).size, 11);
});
test('kupa kadrosu ekranı: seçilmediyse tahmini kadroyu, seçildiyse seçileni gösterir; tahmin Avrupa’da oynayanı yorgun sayar', () => {
  const s = yeniSezon(0, 'ek'); while (!(kupaSirasi(s) && s.kg === TK_GECE[1])) if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); s.oto = ''; assert.deepEqual(kupaOn(s), s.on); const T = tahminiDurum(s); const saha = s.on.find((i) => i !== null && KULUPLER[0].oyuncular[i].mv !== 'K'); assert.ok(T[saha].kond < s.durum[0][saha].kond - 9); const bos = s.durum[0].findIndex((d, i) => oynar(d) && !s.on.includes(i)); assert.equal(T[bos].kond, s.durum[0][bos].kond);
  s.donus = true; assert.ok(ortak(kupaOn(s), s.on) <= 8); s.on2 = yedekOn(s, 0, s.taktik.dizilis, s.on); assert.deepEqual(kupaOn(s), s.on2); kupaOyna(s); assert.equal(s.on2, null);
});
