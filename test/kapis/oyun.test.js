import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  yeniOyun, turBaslat, teklifTavani, teklifVer, sat, pas, pasGec,
  turBittiMi, puanEkle, serialize, deserialize,
} from '../../src/oyunlar/kapis/oyun.js';

const SECENEKLER = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const oyunla = (ayar = {}) =>
  turBaslat(yeniOyun({ oyuncular: ['Ali', 'Ayşe', 'Can'], ...ayar }), { kategori: 'Test', secenekler: SECENEKLER });

test('yeniOyun geçersiz oyuncu listelerini reddeder', () => {
  assert.throws(() => yeniOyun({ oyuncular: ['Ali'] }));
  assert.throws(() => yeniOyun({ oyuncular: ['1', '2', '3', '4', '5', '6', '7', '8', '9'] }));
  assert.equal(yeniOyun({ oyuncular: ['1', '2', '3', '4', '5', '6', '7', '8'] }).oyuncular.length, 8);
  assert.throws(() => yeniOyun({ oyuncular: ['Ali', '  '] }));
  assert.throws(() => yeniOyun({ oyuncular: ['Ali', 'ali '] }));
});

test('yeniOyun varsayılanları ve isim kırpma', () => {
  const o = yeniOyun({ oyuncular: [' Ali ', 'Ayşe'] });
  assert.equal(o.ayar.butce, 20);
  assert.equal(o.ayar.takimBoyu, 5);
  assert.equal(o.oyuncular[0].ad, 'Ali');
  assert.equal(o.oyuncular[0].butce, 20);
  assert.deepEqual(o.oyuncular[0].takim, []);
  assert.equal(o.oyuncular[0].toplamPuan, 0);
});

test('yeniOyun ayar sınırlarını uygular', () => {
  assert.throws(() => yeniOyun({ oyuncular: ['A', 'B'], butce: 4 }));
  assert.throws(() => yeniOyun({ oyuncular: ['A', 'B'], butce: 101 }));
  assert.throws(() => yeniOyun({ oyuncular: ['A', 'B'], takimBoyu: 2 }));
  assert.throws(() => yeniOyun({ oyuncular: ['A', 'B'], takimBoyu: 9 }));
  assert.throws(() => yeniOyun({ oyuncular: ['A', 'B'], butce: 3, takimBoyu: 5 }));
});

test('teklifTavani boş yer başına 1 TL ayırır', () => {
  const o = oyunla();
  assert.equal(teklifTavani(o, 'Ali'), 16);
});

test('teklifVer tavanı ve mevcut teklifi kontrol eder', () => {
  let o = oyunla();
  assert.throws(() => teklifVer(o, 'Ali', 17));
  assert.throws(() => teklifVer(o, 'Ali', 0));
  o = teklifVer(o, 'Ali', 3);
  assert.deepEqual(o.tur.teklif, { oyuncu: 'Ali', miktar: 3 });
  assert.throws(() => teklifVer(o, 'Ayşe', 3));
  assert.throws(() => teklifVer(o, 'Bilinmeyen', 5));
  o = teklifVer(o, 'Ayşe', 4);
  assert.equal(o.tur.teklif.oyuncu, 'Ayşe');
});

test('sat kazanana ekler, bütçeyi düşürür, sırayı ilerletir', () => {
  let o = teklifVer(oyunla(), 'Ali', 5);
  const once = o;
  o = sat(o);
  assert.equal(once.oyuncular[0].butce, 20, 'saf fonksiyon: eski nesne değişmez');
  assert.equal(o.oyuncular[0].butce, 15);
  assert.deepEqual(o.oyuncular[0].takim, [{ secenek: 'A', fiyat: 5 }]);
  assert.equal(o.tur.sira, 1);
  assert.equal(o.tur.teklif, null);
});

test('teklifsiz sat pas gibi davranır', () => {
  const o = sat(oyunla());
  assert.equal(o.tur.sira, 1);
  assert.ok(o.oyuncular.every((p) => p.takim.length === 0));
  assert.equal(pas(oyunla()).tur.sira, 1);
});

// Sıradaki oyuncu teklif verir, diğerleri pas geçer: seçenek ona satılır.
const al = (o, ad, miktar) => {
  while (o.tur.siradaki !== ad) o = pasGec(o);
  o = teklifVer(o, ad, miktar);
  while (o.tur.teklif) o = pasGec(o);
  return o;
};

test('kalan para tavanı: 3 TL, 3 boş yer -> 1', () => {
  let o = turBaslat(yeniOyun({ oyuncular: ['Ali', 'Ayşe'], butce: 20, takimBoyu: 5 }), { kategori: 'T', secenekler: SECENEKLER });
  o = al(o, 'Ali', 16);
  o = al(o, 'Ali', 1);
  assert.equal(o.oyuncular[0].butce, 3);
  assert.equal(teklifTavani(o, 'Ali'), 1);
});

test('dolu takımın tavanı 0 ve teklif veremez', () => {
  let o = turBaslat(yeniOyun({ oyuncular: ['Ali', 'Ayşe'], takimBoyu: 3 }), { kategori: 'T', secenekler: SECENEKLER });
  for (let i = 0; i < 3; i++) o = al(o, 'Ali', 1);
  assert.equal(teklifTavani(o, 'Ali'), 0);
  assert.throws(() => teklifVer(o, 'Ali', 1));
});

test('turBittiMi: seçenekler bitince veya herkes dolunca', () => {
  let o = turBaslat(yeniOyun({ oyuncular: ['Ali', 'Ayşe'], takimBoyu: 3 }), { kategori: 'T', secenekler: ['A', 'B'] });
  assert.equal(turBittiMi(o), false);
  o = pas(pas(o));
  assert.equal(turBittiMi(o), true);
  assert.throws(() => sat(o));

  let p = turBaslat(yeniOyun({ oyuncular: ['Ali', 'Ayşe'], takimBoyu: 3 }), { kategori: 'T', secenekler: SECENEKLER });
  for (let i = 0; i < 3; i++) p = al(p, 'Ali', 1);
  for (let i = 0; i < 3; i++) p = al(p, 'Ayşe', 1);
  assert.equal(turBittiMi(p), true);
});

test('turBaslat takımları ve bütçeleri sıfırlar, toplam puan kalır', () => {
  let o = sat(teklifVer(oyunla(), 'Ali', 5));
  o = puanEkle(o, { Ali: 80, 'Ayşe': 60, Can: 40 });
  o = turBaslat(o, { kategori: 'Yeni', secenekler: SECENEKLER });
  assert.equal(o.oyuncular[0].butce, 20);
  assert.deepEqual(o.oyuncular[0].takim, []);
  assert.equal(o.oyuncular[0].toplamPuan, 80);
  assert.equal(o.tur.kategori, 'Yeni');
});

test('turBaslat boş veya tekrarlı seçenek listesini temizler', () => {
  const o = turBaslat(yeniOyun({ oyuncular: ['A', 'B'] }), { kategori: 'T', secenekler: [' X ', 'x', '', 'Y'] });
  assert.deepEqual(o.tur.secenekler, ['X', 'Y']);
  assert.throws(() => turBaslat(yeniOyun({ oyuncular: ['A', 'B'] }), { kategori: 'T', secenekler: [] }));
});

test('serialize / deserialize gidiş-dönüş', () => {
  const o = teklifVer(oyunla(), 'Ali', 2);
  assert.deepEqual(deserialize(serialize(o)), o);
  assert.throws(() => deserialize('{bozuk'));
  assert.throws(() => deserialize('{"x":1}'));
});

test('lider kendi teklifini geçemez', () => {
  const o = teklifVer(oyunla(), 'Ali', 3);
  assert.throws(() => teklifVer(o, 'Ali', 4));
});

test('gerekenSecenek oyuncu x takım boyu', async () => {
  const { gerekenSecenek } = await import('../../src/oyunlar/kapis/oyun.js');
  assert.equal(gerekenSecenek(yeniOyun({ oyuncular: ['A', 'B', 'C', 'D'], takimBoyu: 5 })), 20);
  assert.equal(gerekenSecenek(yeniOyun({ oyuncular: ['A', 'B'], takimBoyu: 3 })), 6);
});

test('sıralı teklif: sıra döner, pas geçen çıkar, son kalan alır', () => {
  let o = oyunla();
  assert.equal(o.tur.siradaki, 'Ali');
  assert.deepEqual(o.tur.aktif, ['Ali', 'Ayşe', 'Can']);
  assert.throws(() => teklifVer(o, 'Ayşe', 2), /sıra/i);
  o = teklifVer(o, 'Ali', 2);
  assert.equal(o.tur.siradaki, 'Ayşe');
  o = teklifVer(o, 'Ayşe', 3);
  assert.equal(o.tur.siradaki, 'Can');
  o = pasGec(o);
  assert.deepEqual(o.tur.aktif, ['Ali', 'Ayşe']);
  assert.equal(o.tur.siradaki, 'Ali');
  o = pasGec(o);
  assert.equal(o.tur.sira, 1, 'tek kişi kalınca otomatik satılır');
  assert.deepEqual(o.oyuncular[1].takim, [{ secenek: 'A', fiyat: 3 }]);
  assert.equal(o.oyuncular[1].butce, 17);
  assert.equal(o.tur.teklif, null);
  assert.equal(o.tur.siradaki, 'Ayşe', 'bir sonraki seçeneği sıradaki oyuncu açar');
  assert.deepEqual(o.tur.aktif, ['Ayşe', 'Can', 'Ali']);
});

test('herkes pas geçerse seçenek satılmaz, sıradakine geçer', () => {
  let o = oyunla();
  o = pasGec(pasGec(pasGec(o)));
  assert.equal(o.tur.sira, 1);
  assert.ok(o.oyuncular.every((p) => p.takim.length === 0));
});

test('dolu takım ve tavanı yetmeyen sıradan atlanır', () => {
  let o = turBaslat(yeniOyun({ oyuncular: ['Ali', 'Ayşe', 'Can'], takimBoyu: 3, butce: 5 }), { kategori: 'T', secenekler: SECENEKLER });
  for (let i = 0; i < 3; i++) o = al(o, 'Ali', 1);
  assert.ok(!o.tur.aktif.includes('Ali'));
  assert.notEqual(o.tur.siradaki, 'Ali');
  // Ayşe 3 TL verir (tavan 3); Can'ın tavanı 3, geçemez: otomatik çıkar ve Ayşe alır.
  while (o.tur.siradaki !== 'Ayşe') o = pasGec(o);
  const sira = o.tur.sira;
  o = teklifVer(o, 'Ayşe', 3);
  assert.equal(o.tur.sira, sira + 1);
  assert.equal(o.oyuncular[1].takim.length, 1);
});

test('pasGec tur bitince hata verir', () => {
  let o = turBaslat(yeniOyun({ oyuncular: ['Ali', 'Ayşe'], takimBoyu: 3 }), { kategori: 'T', secenekler: ['A'] });
  o = pasGec(pasGec(o));
  assert.equal(turBittiMi(o), true);
  assert.equal(o.tur.siradaki, null);
  assert.throws(() => pasGec(o), /bitti/i);
});

test('deserialize eski kayda teklif sırasını ekler', () => {
  const o = oyunla();
  const eski = { ...o, tur: { kategori: 'Test', secenekler: SECENEKLER, sira: 1, teklif: { oyuncu: 'Ali', miktar: 2 } } };
  const d = deserialize(JSON.stringify(eski));
  assert.equal(d.tur.siradaki, 'Ayşe');
  assert.deepEqual(d.tur.aktif, ['Ayşe', 'Can', 'Ali']);
  assert.equal(d.tur.teklif, null);
});
