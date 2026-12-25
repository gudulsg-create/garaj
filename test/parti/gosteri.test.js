import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kapisDurumu, onlineKapisDurumu, soylemeDurumu, yarisDurumu } from '../../src/parti/gosteri.js';
import { yeniOyun, turBaslat, teklifVer, pasGec } from '../../src/oyunlar/kapis/oyun.js';
import { kapisKur, kapisKategori, kapisHamle } from '../../src/platform/online-kapis-mantik.js';
import * as sy from '../../src/oyunlar/soyleme/oyun.js';
import * as by from '../../src/oyunlar/yarisma/oyun.js';

const sec = Array.from({ length: 12 }, (_, i) => `Seçenek ${i}`); const taslak = { oyuncular: ['Ali', ''], takimlar: ['Mavi', 'Kırmızı'] };
test('Kapış!: teklif veren raketini kaldırır, pas geçen söner, satılan seçenek alanıyla duyurulur', () => {
  let o = turBaslat(yeniOyun({ oyuncular: ['Ali', 'Bora'], butce: 20, takimBoyu: 3 }), { kategori: 'Deneme', secenekler: sec }); const S = (oyun) => ({ ekran: 'artirma', oyun, taslak }); const ilk = o.tur.siradaki; let d = kapisDurumu(S(o)); assert.equal(d.satis, null); assert.equal(d.tabela.buyuk, sec[0]); assert.equal(d.kisiler.find((k) => k.sirada).ad, ilk);
  o = teklifVer(o, ilk, 3); d = kapisDurumu(S(o)); const k = d.kisiler.find((x) => x.ad === ilk); assert.ok(k.lider && k.teklif === 3); assert.match(d.tabela.alt, /3 TL/);
  o = pasGec(o); d = kapisDurumu(S(o)); assert.deepEqual([d.satis.sec, d.satis.kime, d.satis.fiyat], [sec[0], ilk, 3]); assert.equal(d.kisiler.find((x) => x.ad === ilk).takim, 1); assert.equal(d.tabela.buyuk, sec[1]);
});
test('Kapış!: kurulumda boş isim soluk, hakem kararında kürsü ve tek birinci', () => {
  const kur = kapisDurumu({ ekran: 'kurulum', oyun: null, taslak }); assert.deepEqual(kur.kisiler.map((k) => k.bos), [false, true]); const o = turBaslat(yeniOyun({ oyuncular: ['Ali', 'Bora'], butce: 20, takimBoyu: 3 }), { kategori: 'D', secenekler: sec });
  const S = { ekran: 'hakem', oyun: o, taslak, karar: { winner: 'Bora', teams: [{ player: 'Ali', score: 40 }, { player: 'Bora', score: 80 }] } }; const d = kapisDurumu(S); assert.deepEqual(d.kisiler.map((k) => [k.puan, k.birinci]), [[0.5, false], [1, true]]); assert.ok(d.konfeti); assert.equal(kapisDurumu({ ...S, karar: null }, true).tabela.buyuk, 'Hakem düşünüyor');
});
test('online Kapış!: kişiler üye kimliğiyle gelir, sona kadar oynanınca kürsü kurulur', () => {
  let K = kapisKategori(kapisKur({ oyuncular: [{ id: 'u1', ad: 'Ali' }, { id: 'u2', ad: 'Bora' }], butce: 10, takimBoyu: 3 }), { id: 'x', ad: 'Deneme', secenekler: sec }, () => 0.5); assert.deepEqual(onlineKapisDurumu(K).kisiler.map((k) => k.id), ['u1', 'u2']);
  for (let i = 0; i < 60 && K.ekran === 'artirma'; i++) { const t = K.oyun.tur; const id = K.ids[K.oyun.oyuncular.findIndex((p) => p.ad === t.siradaki)]; K = kapisHamle(K, id, t.teklif ? { tur: 'pas' } : { tur: 'teklif', miktar: 1 }); } assert.equal(K.ekran, 'skor'); const d = onlineKapisDurumu(K); assert.ok(d.kisiler.every((k) => k.puan >= 0 && k.puan <= 1)); assert.equal(d.kisiler.filter((k) => k.birinci).length, K.kazananlar.length);
});
test('Söyleme!: her hamlede yeni kart numarası; bitişte kazanan takım', () => {
  const deste = Array.from({ length: 30 }, (_, i) => ({ kelime: `k${i}`, yasak: ['a', 'b', 'c', 'd', 'e'] })); let m = sy.elBaslat(sy.yeniMac({ takimlar: ['Mavi', 'Kırmızı'], sure: 60, pasHakki: 3, hedef: 30, deste }), 0); const S = (mac) => ({ ekran: 'el', mac, taslak }); const a = soylemeDurumu(S(m), 60); m = sy.dogru(m); const b = soylemeDurumu(S(m), 58);
  assert.notEqual(a.kart.no, b.kart.no); assert.equal(b.say.dogru, 1); assert.equal(b.kart.yasak.length, 5); assert.equal(soylemeDurumu({ ...S(m), mac: { ...m, kazanan: 'Kırmızı' } }).birinci, 1); assert.equal(soylemeDurumu({ ekran: 'kurulum', mac: null, taslak }).takimlar[0].puan, null);
});
test('Bilgi Yarışı: doğru şık cevap verilene kadar sahnede yok', () => {
  const sorular = Array.from({ length: 24 }, (_, i) => ({ soru: `Soru ${i}?`, dogru: 'x', yanlis: ['w', 'y', 'z'], kategori: 'Genel' })); let m = by.yeniMac({ takimlar: ['Mavi', 'Kırmızı'], soruSayisi: 20, sorular }); const S = (mac) => ({ ekran: 'oyun', mac, taslak });
  assert.equal(yarisDurumu(S(m)).ekran, 'hazir'); m = by.soruBaslat(m, 0); const d = yarisDurumu(S(m), 20); assert.equal(d.dogru, null); assert.ok(!JSON.stringify(d).includes('dogruIdx')); const dg = by.siradakiSoru(m).dogruIdx; const y = by.cevapla(m, (dg + 1) % 4, 1000); const c = yarisDurumu(S(y), 20); assert.deepEqual([c.dogru, c.elenen.length], [null, 1]); assert.match(c.soru.ust, /çalabilir/);
  const s = yarisDurumu(S(by.cevapla(y, dg, 2000))); assert.deepEqual([s.dogru, s.son, s.cevaplayan], [dg, 'iyi', 1]);
});
