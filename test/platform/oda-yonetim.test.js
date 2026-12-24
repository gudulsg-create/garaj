import { test } from 'node:test';
import assert from 'node:assert/strict';
import { odayiDuzelt, atildiMi } from '../../src/platform/oda-mantik.js';
import { acikOdalar } from '../../src/platform/lobi-mantik.js';
import { oyunuKur, oylamaBaslat, sonrakiTur, oyundanCikar } from '../../src/platform/online-mantik.js';
import { sucKur, sucTurBaslat, sucCikar } from '../../src/platform/online-suc-mantik.js';
import { kapisKur, kapisKategori, kapisHamle, kapisCikar } from '../../src/platform/online-kapis-mantik.js';

const kisiler = (n) => Array.from({ length: n }, (_, i) => ({ id: `u${i + 1}`, ad: `Ad${i + 1}` }));

test('oda: çıkarılan kişi ve adsız kayıt listede görünmez, kurucusuz oda yok sayılır', () => {
  const o = { kurucu: 'a', oyuncular: { a: { ad: 'A' }, b: { cevrimici: true }, c: { ad: 'C' } }, atilan: { c: { ad: 'C', z: 1 } } };
  assert.deepEqual(Object.keys(odayiDuzelt(o).oyuncular), ['a']); assert.equal(atildiMi(o, 'c'), true); assert.equal(atildiMi(o, 'a'), false);
  assert.equal(odayiDuzelt({ oyuncular: { b: { cevrimici: false } } }), null); assert.equal(odayiDuzelt(null), null);
  assert.equal(atildiMi({ kurucu: 'a', atilan: { a: { ad: 'A' } } }, 'a'), false); // kurucu çıkarılamaz
});

test('açık oda listesi çıkarılanı saymaz', () => {
  const o = { X: { kurucu: 'a', oyun: 'kapis', durum: 'lobi', olusturma: 1000, oyuncular: { a: { ad: 'A', cevrimici: true }, b: { cevrimici: true } }, atilan: { b: { ad: 'B' } } } };
  const l = acikOdalar(o, 2000, { a: { oda: 'X' } }); assert.equal(l.length, 1); assert.equal(l[0].kisi, 1);
});

const kelime = (n) => oyunuKur({ oyuncular: kisiler(n), cift: ['çay', 'kahve'], mod: 'farkli', imposter: 2, sure: 2, rastgele: () => 0.4 });
const bol = (k) => [k.ids.filter((_, i) => k.tam.oyuncular[i].imposter), k.ids.filter((_, i) => !k.tam.oyuncular[i].imposter)];

test('kelime: çıkarılan elenir, sıradan düşer, rolü yazılır, oyun sürer', () => {
  const k = kelime(8); const [imp, masum] = bol(k); const s = sonrakiTur(k.tam, k.ids, k.acik);
  const r = oyundanCikar(s.tam, k.ids, s.acik, masum[0], 0);
  assert.equal(r.acik.canli[masum[0]], false); assert.equal(r.acik.ipucuSira.includes(masum[0]), false); assert.equal(r.acik.faz, 'ipucu'); assert.equal(r.acik.tur, s.acik.tur); assert.deepEqual(r.acik.cikan, { [masum[0]]: false });
  assert.equal(oyundanCikar(r.tam, k.ids, r.acik, masum[0], 0), null); assert.equal(oyundanCikar(r.tam, k.ids, r.acik, 'yok', 0), null);
  const a = oyundanCikar(r.tam, k.ids, r.acik, imp[0], 0); const b = oyundanCikar(a.tam, k.ids, a.acik, imp[1], 0);
  assert.equal(a.acik.faz, 'ipucu'); assert.equal(b.acik.faz, 'bitti'); assert.equal(b.acik.kazanan, 'masum'); assert.equal(b.acik.son, null); assert.ok(b.acik.sonuc.roller[imp[0]].imposter);
});

test('kelime: oylamada biri çıkarılırsa oylama yeniden açılır', () => {
  const k = kelime(8); const [, masum] = bol(k); const s = oylamaBaslat(k.tam, k.ids, k.acik, 0);
  const adaylar = [masum[0], masum[1]]; const tam = { ...s.tam, adaylar: adaylar.map((x) => k.ids.indexOf(x)) };
  const r = oyundanCikar(tam, k.ids, { ...s.acik, adaylar }, masum[0], 5000);
  assert.equal(r.acik.oylamaNo, s.acik.oylamaNo + 1); assert.equal(r.acik.adaylar, null); assert.equal(r.tam.adaylar, null); assert.equal(r.acik.bitis, 125000); assert.equal(r.tam.bitis, 125000);
});

test('Suç Ortağı: çıkarılanın rolü gizli kalır; kötüler bitince oyun biter', () => {
  const k = sucKur({ oyuncular: kisiler(7), hirsiz: 1, azmettirici: 1, sure: 2 }); const kotu = k.ids.filter((id) => ['hirsiz', 'azmettirici'].includes(k.gizli[id].rol));
  const s = sucTurBaslat(k.tam, k.ids, k.acik, 0); const r = sucCikar(s.tam, k.ids, s.acik, kotu[0], 1000);
  assert.equal(r.acik.faz, 'oylama'); assert.equal(r.acik.oylamaNo, s.acik.oylamaNo + 1); assert.equal(r.acik.canli[kotu[0]], false); assert.deepEqual(r.acik.cikan, { [kotu[0]]: true }); assert.equal(r.acik.sonuc, null);
  const b = sucCikar(r.tam, k.ids, r.acik, kotu[1], 2000); assert.equal(b.acik.faz, 'bitti'); assert.equal(b.acik.kazanan, 'masum'); assert.equal(sucCikar(b.tam, k.ids, b.acik, k.ids[0], 0), null);
});

const kapis = (n = 4) => kapisKategori(kapisKur({ oyuncular: kisiler(n), butce: 10, takimBoyu: 3 }), { id: 'test', ad: 'Test', secenekler: Array.from({ length: 12 }, (_, i) => `S${i}`) }, () => 0.5);
const tutarli = (K) => { const adlar = K.oyun.oyuncular.map((p) => p.ad); assert.equal(K.ids.length, adlar.length); if (K.ekran === 'artirma') { assert.ok(adlar.includes(K.oyun.tur.siradaki)); assert.ok(K.oyun.tur.aktif.every((a) => adlar.includes(a))); } };

test('Kapış: sırası gelen, lider ya da bekleyen çıkarılınca artırma sürer', () => {
  let K = kapis(); let r = kapisCikar(K, 'u1'); tutarli(r); assert.deepEqual(r.ids, ['u2', 'u3', 'u4']); assert.equal(r.oyun.tur.siradaki, 'Ad2'); assert.equal(K.ids.length, 4);
  K = kapisHamle(K, 'u1', { tur: 'teklif', miktar: 2 }); r = kapisCikar(K, 'u1'); tutarli(r); assert.equal(r.oyun.tur.teklif, null); assert.equal(r.oyun.tur.sira, 0); // liderin teklifi düşer, seçenek baştan
  r = kapisCikar(K, 'u2'); tutarli(r); assert.equal(r.oyun.tur.siradaki, 'Ad3'); assert.equal(r.oyun.tur.teklif.oyuncu, 'Ad1');
  r = kapisCikar(K, 'u4'); tutarli(r); assert.equal(r.oyun.tur.siradaki, 'Ad2');
  K = kapisHamle(kapisHamle(K, 'u2', { tur: 'pas' }), 'u3', { tur: 'pas' }); r = kapisCikar(K, 'u4'); tutarli(r); assert.equal(r.oyun.oyuncular[0].takim.length, 1); // tek rakip çıkınca lidere satılır
  assert.equal(kapisCikar(K, 'yok'), null);
});

test('Kapış: iki kişiden biri çıkarsa oyun sürmez; skor ekranında da çıkarılabilir', () => {
  assert.equal(kapisCikar(kapis(2), 'u2'), 'bitti');
  let K = kapis(3); let n = 0; while (K.ekran === 'artirma' && n++ < 300) { const id = K.ids[K.oyun.oyuncular.findIndex((p) => p.ad === K.oyun.tur.siradaki)]; K = kapisHamle(K, id, K.oyun.tur.teklif ? { tur: 'pas' } : { tur: 'teklif', miktar: 1 }); }
  const r = kapisCikar(K, 'u1'); assert.equal(r.ekran, 'skor'); assert.equal(r.sonuc.some((x) => x.id === 'u1'), false); assert.ok(r.kazananlar.length && !r.kazananlar.includes('u1'));
});
