import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEGERLER, degerBul, takimDegeri, VARSAYILAN_DEGER } from '../../src/oyunlar/kapis/degerler.js';
import { PAKETLER } from '../../src/oyunlar/kapis/paketler.js';

test('her paketin her seçeneğinin 1–100 arası değeri var, fazlası yok', () => {
  for (const p of PAKETLER) {
    const d = DEGERLER[p.id];
    assert.ok(d, p.id);
    for (const s of p.secenekler) assert.ok(Number.isInteger(d[s]) && d[s] >= 1 && d[s] <= 100, `${p.id}: ${s}`);
    assert.deepEqual(Object.keys(d).sort(), [...p.secenekler].sort(), `${p.id} fazla/eksik değer`);
  }
});

test('degerBul ve takimDegeri', () => {
  assert.equal(degerBul('kahvalti', 'Menemen'), 92);
  assert.equal(degerBul('kahvalti', 'Yok böyle'), VARSAYILAN_DEGER);
  assert.equal(degerBul('bilinmeyen', 'x'), VARSAYILAN_DEGER);
  const t = takimDegeri('kahvalti', [{ secenek: 'Menemen', fiyat: 5 }, { secenek: 'Simit', fiyat: 2 }]);
  assert.equal(t.toplam, 177);
  assert.deepEqual(t.kalemler[1], { secenek: 'Simit', fiyat: 2, deger: 85 });
});

test('degerKarari: Claude hakem biçiminde karar; puan slot başına ortalama, kazanan en yüksek toplam', async () => {
  const { degerKarari } = await import('../../src/oyunlar/kapis/degerler.js');
  const oyun = { ayar: { takimBoyu: 2 }, tur: { kategori: 'Kahvaltı tabağı' }, oyuncular: [
    { ad: 'Ali', takim: [{ secenek: 'Menemen', fiyat: 5 }, { secenek: 'Simit', fiyat: 3 }] },
    { ad: 'Ayşe', takim: [{ secenek: 'Bal-kaymak', fiyat: 9 }] },
  ] };
  const k = degerKarari(oyun);
  assert.equal(k.winner, 'Ali');
  assert.deepEqual(k.teams.map((t) => [t.player, t.score]), [['Ali', 89], ['Ayşe', 48]]);
  assert.deepEqual(k.teams[0].comments[0], { pick: 'Menemen', note: 'değeri 92 · 5 TL\'ye alındı' });
  assert.match(k.summary, /177/);
});
