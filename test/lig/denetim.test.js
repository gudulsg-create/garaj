// Sezon açılmadan yapılan denetimde bulunan kusurlar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ekle, haberler } from '../../src/oyunlar/lig/haber.js';
import { anlat, kisaAd } from '../../src/oyunlar/lig/anlatim.js';
import { KULUPLER, LIG_N } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, puanDurumu, enIyi, HAFTA } from '../../src/oyunlar/lig/sezon.js';
import { sezonuKur, islemUygula } from '../../src/oyunlar/lig/grup.js';
import { kadrosu, deger, teklif, bosKasa, bagli, KADRO_SINIR } from '../../src/oyunlar/lig/transfer.js';
import { firsatTeklif, enAz } from '../../src/oyunlar/lig/firsat.js';

test('kulüp adlarının ekleri', () => {
  for (const [a, t, b] of [['Gençlerbirliği', 'i', 'Gençlerbirliği’ni'], ['Gençlerbirliği', 'e', 'Gençlerbirliği’ne'], ['Gençlerbirliği', 'de', 'Gençlerbirliği’nde'], ['Gençlerbirliği', 'den', 'Gençlerbirliği’nden'], ['Gençlerbirliği', 'in', 'Gençlerbirliği’nin'], ['Ajax', 'de', 'Ajax’ta'], ['Celtic', 'de', 'Celtic’te'], ['PSV', 'i', 'PSV’yi'], ['Paris SG', 'i', 'Paris SG’yi'], ['OFI', 'i', 'OFI’yi'], ['Iberia 1999', 'i', 'Iberia 1999’u'], ['Iberia 1999', 'den', 'Iberia 1999’dan']]) assert.equal(ekle(a, t), b);
});
test('aynı kulüpte iki oyuncunun kısa adı aynı değil', () => { for (const k of KULUPLER.slice(0, LIG_N)) { const l = k.oyuncular.map((o) => kisaAd(o.ad)); assert.equal(new Set(l).size, l.length, `${k.ad}: ${l.filter((x, i) => l.indexOf(x) !== i)}`); } });
test('anlatım: ikinci atılan oyuncuda iki kişi eksik yazar, kalecisi olmayan kurtarış adsız kalmaz', () => {
  const m = { e: 0, d: 1, h: 3, t: [{ tarz: 'pas' }, { tarz: 'pas' }], olay: [{ dk: 20, t: 0, tur: 'kirmizi', o: 3 }, { dk: 60, t: 0, tur: 'ikinci', o: 4 }, { dk: 70, t: 1, tur: 'kurtaris', o: 9, o2: null }] }; assert.match(anlat(m, m.olay[0]), /bir kişi eksik/); assert.match(anlat(m, m.olay[1]), /iki kişi eksik/); assert.doesNotMatch(anlat(m, m.olay[2]), /kaleci {2}|kaleci çıkardı|^ /);
});
test('haber: ilk haftalarda hedefin gerisinde denmez, "fark attı" başlığı azınlıkta', () => {
  const s = yeniSezon(8, 'hb'); let fark = 0; let n = 0; while (s.hafta < HAFTA) { if (kupaSirasi(s)) { kupaOyna(s); continue; } haftaOyna(s); const l = haberler(s); const y = JSON.stringify(l); if (s.hafta < 6) assert.doesNotMatch(y, /hedefin gerisinde/); const h = l.find((x) => x.etiket === 'Süper Lig'); n++; fark += /fark attı/.test(h.baslik); } assert.ok(fark < n * 0.4, `${fark}/${n}`);
});
test('üyeler arasında yıldız bedavaya geçemez', () => {
  const s = sezonuKur({ no: 1, tohum: 'uc', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem: {} }, 0, 'a'); const o = [...kadrosu(s.sahip.b)].sort((x, y) => y.guc - x.guc)[5]; assert.match(islemUygula(s, { u: 'a', id: 'x', tur: 'teklif', k: s.sahip.b, i: o.i, p: 0.1 }), /en az/); s.kasa[s.sahip.a] = 500; assert.equal(islemUygula(s, { u: 'a', id: 'y', tur: 'teklif', k: s.sahip.b, i: o.i, p: Math.ceil(deger(o) * 6.1) / 10 }), null);
});
test('açık artırmada parası bağlı kulübe oyuncu satılmaz', () => {
  let bakilan = 0; for (let t = 0; t < 40; t++) { const s = yeniSezon(0, `ks${t}`); const x = s.firsat.l[0]; for (let j = 1; j < LIG_N; j++) { s.kasa[j] = enAz(x) + 0.1; } for (const o of kadrosu(0)) { const y = teklif(s, 0, o.i); if (!y || y.k >= LIG_N) continue; x.alici = y.k; x.p = s.kasa[y.k]; x.teklif = [[y.k, x.p]]; const z = teklif(s, 0, o.i); bakilan++; if (z && z.k < LIG_N) assert.ok(bosKasa(s, z.k) >= z.ucret && kadrosu(z.k).length + bagli(s, z.k).n < KADRO_SINIR); } } assert.ok(bakilan > 0, 'örnek yok'); assert.ok(firsatTeklif);
});
test('baskı ve tempoyu sıfırlamak sezonu kazandırmaz', () => {
  const p = (b) => { let t = 0; for (let i = 0; i < 30; i++) { const s = yeniSezon(8, `bt${i}`); s.calisma = 'denge'; while (s.hafta < HAFTA) { s.taktik = { ...s.taktik, baski: b, tempo: b }; s.on = enIyi(KULUPLER[8], s.durum[8], s.taktik.dizilis).on; if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); } t += puanDurumu(s.sonuc).find((x) => x.k === 8).p; } return t / 30; }; const [a, o, c] = [0, 50, 100].map(p); assert.ok(a < o + 4 && c < o + 4, `${a} ${o} ${c}`);
});
test('gün başı hafızası: ikinci hesap baştan hesapla aynı, geçmiş değişince yeniden hesaplanır', () => {
  const L = (x = {}) => ({ no: 1, tohum: 'hf', onceki: null, sira: ['a', 'b', 'c'], tercih: { a: 'gs', b: 'fb', c: 'konya' }, karar: { 1: { a: JSON.stringify({ t: { tarz: 'kanat', dizilis: '4-4-2' }, on: Array(11).fill(null), c: 'pas', o: 'kpyf' }) }, ...x.karar }, islem: { ...x.islem } });
  const taze = (l, g, b) => JSON.stringify(sezonuKur({ ...l, tohum: 'hf' }, g, b)); const coin = { 3: { q: { u: 'a', z: 1, tur: 'coin', n: 500 } } };
  const ilk = taze(L(), 3, 'a'); assert.equal(taze(L(), 3, 'a'), ilk); const islemli = taze(L({ islem: coin }), 3, 'a'); assert.notEqual(islemli, ilk); assert.equal(taze(L(), 3, 'a'), ilk, 'bugünkü işlem hafızayı bozmaz');
  taze(L(), 12, 'b'); taze(L(), 14, 'c'); taze(L(), 4, 'a'); taze(L(), 5, 'a'); assert.equal(taze(L({ islem: coin }), 3, 'a'), islemli, 'hafızadan düşünce de aynı');
  const sonra = sezonuKur(L(), 3, 'a'); const kadro = JSON.stringify(KULUPLER.map((k) => k.oyuncular.length)); sezonuKur(L(), 30, 'b'); sezonuKur(L(), 3, 'a'); assert.equal(JSON.stringify(KULUPLER.map((k) => k.oyuncular.length)), kadro, 'kadrolar da o güne döner'); assert.ok(sonra);
  assert.notEqual(taze(L({ karar: { 2: { a: JSON.stringify({ t: { tarz: 'uzun', baski: 100, tempo: 100 }, on: Array(11).fill(null), c: 'hucum', o: '' }) } } }), 3, 'a'), ilk, 'geçmiş karar değişirse yeniden hesaplanır');
  const t0 = performance.now(); sezonuKur(L(), 40, 'a'); const t1 = performance.now(); sezonuKur(L({ islem: { 40: { q: { u: 'a', z: 1, tur: 'coin', n: 500 } } } }), 40, 'a'); const t2 = performance.now(); assert.ok(t2 - t1 < (t1 - t0) / 3, `${t1 - t0} ${t2 - t1}`);
});
