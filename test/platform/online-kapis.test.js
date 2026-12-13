import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kapisKur, kapisKategori, kapisHamle, kapisDegerle, kapisSonraki } from '../../src/platform/online-kapis-mantik.js';

const oyuncular = [{ id: 'u1', ad: 'Ali' }, { id: 'u2', ad: 'Ayşe' }, { id: 'u3', ad: 'Can' }];
const SEC = Array.from({ length: 12 }, (_, i) => `S${i}`);
const kur = () => kapisKategori(kapisKur({ oyuncular, butce: 10, takimBoyu: 3 }), { id: 'test', ad: 'Test', secenekler: SEC }, () => 0.5);

test('kapisKur ve kategori: artırma ekranı, sıra ilk oyuncuda', () => {
  const K = kur();
  assert.equal(K.ekran, 'artirma');
  assert.deepEqual(K.ids, ['u1', 'u2', 'u3']);
  assert.equal(K.oyun.tur.siradaki, 'Ali');
  assert.equal(K.oyun.tur.secenekler.length, 12);
  assert.throws(() => kapisKur({ oyuncular: oyuncular.slice(0, 1) }), /2/);
});

test('kapisHamle: yalnız sırası gelen teklif verir; pas sırayı geçirir', () => {
  let K = kur();
  assert.throws(() => kapisHamle(K, 'u2', { tur: 'teklif', miktar: 1 }), /Sıra/);
  K = kapisHamle(K, 'u1', { tur: 'teklif', miktar: 2 });
  assert.equal(K.oyun.tur.teklif.oyuncu, 'Ali');
  K = kapisHamle(K, 'u2', { tur: 'pas' });
  K = kapisHamle(K, 'u3', { tur: 'pas' });
  assert.equal(K.oyun.oyuncular[0].takim.length, 1);
  assert.throws(() => kapisHamle(K, 'u9', { tur: 'pas' }), /oyuncu/i);
});

test('atla yalnız kurucuya; tur bitince değerler toplanır, skor ekranı', () => {
  let K = kur();
  assert.equal(K.paketId, 'test');
  assert.throws(() => kapisHamle(K, 'u2', { tur: 'atla' }, 'u1'), /kurucu/i);
  K = kapisHamle(K, 'u1', { tur: 'atla' }, 'u1');
  assert.equal(K.oyun.tur.sira, 1);
  let n = 0;
  while (K.ekran === 'artirma' && n++ < 200) {
    const s = K.oyun.tur.siradaki; const id = K.ids[K.oyun.oyuncular.findIndex((p) => p.ad === s)];
    K = kapisHamle(K, id, K.oyun.tur.teklif ? { tur: 'pas' } : { tur: 'teklif', miktar: 1 });
  }
  assert.equal(K.ekran, 'skor');
  assert.equal(K.sonuc.length, 3);
  assert.ok(K.kazananlar.length >= 1);
});

test('kapisDegerle: takım değer toplamı genel puana eklenir, en yüksek toplam kazanır', () => {
  let K = kapisKategori(kapisKur({ oyuncular, butce: 10, takimBoyu: 3 }), { id: 'kahvalti', ad: 'Kahvaltı', secenekler: ['Menemen', 'Simit', 'Zeytin', 'Pişi'] }, () => 0.5);
  K.oyun.oyuncular[0].takim = [{ secenek: 'Menemen', fiyat: 3 }, { secenek: 'Simit', fiyat: 1 }];
  K.oyun.oyuncular[1].takim = [{ secenek: 'Zeytin', fiyat: 1 }];
  const R = kapisDegerle(K);
  assert.equal(R.ekran, 'skor');
  assert.deepEqual(R.sonuc.map((x) => x.toplam), [177, 76, 0]);
  assert.deepEqual(R.kazananlar, ['u1']);
  assert.deepEqual(R.oyun.oyuncular.map((p) => p.toplamPuan), [177, 76, 0]);
  assert.equal(kapisSonraki(R).ekran, 'kategori');
});
