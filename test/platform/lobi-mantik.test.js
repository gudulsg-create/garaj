import { test } from 'node:test';
import assert from 'node:assert/strict';
import { garajdakiler, acikOdalar, eskiOdalar, cagriGoster, CAGRI_SURE, ODA_OMUR } from '../../src/platform/lobi-mantik.js';

const SAAT = 3600000;

test('sabitler', () => {
  assert.equal(CAGRI_SURE, 120000);
  assert.equal(ODA_OMUR, 86400000);
});

test('garajdakiler: yasaklılar çıkar, ben ilk, sonra ada göre', () => {
  const r = garajdakiler({ u2: { ad: 'Zeki' }, u1: { ad: 'Ali', oyun: 'kimfarkli', oda: 'ABCD' }, me: { ad: 'Ben' }, kotu: { ad: 'X' } }, { kotu: true }, 'me');
  assert.deepEqual(r.map((x) => x.id), ['me', 'u1', 'u2']);
  assert.deepEqual(r[1], { id: 'u1', ad: 'Ali', oda: 'ABCD', oyun: 'kimfarkli' });
  assert.deepEqual(r[0], { id: 'me', ad: 'Ben', oda: null, oyun: null });
  assert.deepEqual(garajdakiler(null, null, 'me'), []);
});

test('acikOdalar: yalnız lobi durumundaki 24 saatten genç odalar, en yeni önce', () => {
  const simdi = 100 * SAAT;
  const odalar = {
    ESKI: { oyun: 'kapis', kurucu: 'a', durum: 'lobi', olusturma: simdi - 25 * SAAT, oyuncular: { a: { ad: 'A' } } },
    OYUN: { oyun: 'kapis', kurucu: 'a', durum: 'oyun', olusturma: simdi - SAAT, oyuncular: { a: { ad: 'A' } } },
    BIRI: { oyun: 'kimfarkli', kurucu: 'a', durum: 'lobi', olusturma: simdi - 2 * SAAT, oyuncular: { a: { ad: 'Ali' } } },
    YENI: { oyun: 'sucortagi', kurucu: 'b', durum: 'lobi', olusturma: simdi - SAAT, oyuncular: { b: { ad: 'Bora' }, a: { ad: 'Ali' } } },
  };
  const cevrimici = { a: { ad: 'Ali', oda: 'BIRI' }, b: { ad: 'Bora', oda: 'YENI' } };
  assert.deepEqual(acikOdalar(odalar, simdi, cevrimici), [
    { kod: 'YENI', oyun: 'sucortagi', kurucuAd: 'Bora', kisi: 2 },
    { kod: 'BIRI', oyun: 'kimfarkli', kurucuAd: 'Ali', kisi: 1 },
  ]);
  assert.deepEqual(acikOdalar(null, simdi, cevrimici), []);
});

test('acikOdalar: kurucusu o odada çevrimiçi olmayan odalar gizlenir', () => {
  const simdi = 100 * SAAT;
  const odalar = {
    TERK: { oyun: 'kapis', kurucu: 'a', durum: 'lobi', olusturma: simdi - SAAT, oyuncular: { a: { ad: 'Ali' } } },
    GITTI: { oyun: 'kapis', kurucu: 'b', durum: 'lobi', olusturma: simdi - SAAT, oyuncular: { b: { ad: 'Bora' } } },
    CANLI: { oyun: 'kapis', kurucu: 'c', durum: 'lobi', olusturma: simdi - SAAT, oyuncular: { c: { ad: 'Can' } } },
  };
  // a başka odaya geçmiş, b uygulamayı kapatmış, c odasında
  const cevrimici = { a: { ad: 'Ali', oda: 'BASKA' }, c: { ad: 'Can', oda: 'CANLI' } };
  assert.deepEqual(acikOdalar(odalar, simdi, cevrimici).map((o) => o.kod), ['CANLI']);
  assert.deepEqual(acikOdalar(odalar, simdi, null), []);
});

test('oyundaMi: online oyun kabı ya da tek telefon oyunu sayfası', async () => {
  const { oyundaMi } = await import('../../src/platform/lobi-mantik.js');
  assert.equal(oyundaMi({ sayfa: 'oyun', oyunKabi: false }), true);
  assert.equal(oyundaMi({ sayfa: 'oda', oyunKabi: true }), true);
  assert.equal(oyundaMi({ sayfa: 'oda', oyunKabi: false }), false);
  assert.equal(oyundaMi({ sayfa: 'ana', oyunKabi: false }), false);
});

test('eskiOdalar: 24 saatten eski ya da tarihsiz odalar', () => {
  const simdi = 100 * SAAT;
  const r = eskiOdalar({ A: { olusturma: simdi - 25 * SAAT }, B: { olusturma: simdi - SAAT }, C: { oyun: 'x' } }, simdi);
  assert.deepEqual(r.sort(), ['A', 'C']);
  assert.deepEqual(eskiOdalar(null, simdi), []);
});

test('cagriGoster: süresi geçen, kendi, geçilen çağrılar ve oyun sırasında gizli', () => {
  const simdi = 1000000;
  const cagrilar = {
    GELECEK: { kimden: 'a', zaman: simdi + 60000 },
    TAZE: { kimden: 'a', ad: 'Ayşe', oyun: 'kimfarkli', zaman: simdi - 30000 },
    DAHA: { kimden: 'b', ad: 'Bora', oyun: 'kapis', zaman: simdi - 10000 },
    ESKI: { kimden: 'a', ad: 'Ayşe', oyun: 'kapis', zaman: simdi - 121000 },
    BENIM: { kimden: 'me', ad: 'Ben', oyun: 'kapis', zaman: simdi - 1000 },
    GECTIM: { kimden: 'c', ad: 'Can', oyun: 'kapis', zaman: simdi - 1000 },
  };
  const ayar = { simdi, benId: 'me', gecilenler: new Set(['GECTIM']), oyunda: false };
  assert.deepEqual(cagriGoster(cagrilar, ayar).map((c) => c.kod), ['DAHA', 'TAZE']);
  assert.deepEqual(cagriGoster(cagrilar, ayar)[1], { kod: 'TAZE', kimden: 'a', ad: 'Ayşe', oyun: 'kimfarkli', zaman: simdi - 30000 });
  assert.deepEqual(cagriGoster(cagrilar, { ...ayar, oyunda: true }), []);
  assert.deepEqual(cagriGoster(null, ayar), []);
});
