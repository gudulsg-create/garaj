import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sucKur, sucTurBaslat, sucOylamayiKapat, sucSonrakiTur } from '../../src/platform/online-suc-mantik.js';

const oyuncular = (n) => Array.from({ length: n }, (_, i) => ({ id: `u${i + 1}`, ad: `Ad${i + 1}` }));
const kur = (ek = {}) => sucKur({ oyuncular: oyuncular(7), hirsiz: 1, azmettirici: 1, sure: 2, ...ek });
const kotuler = (k) => k.ids.filter((id) => ['hirsiz', 'azmettirici'].includes(k.gizli[id].rol));
const masumlar = (k) => k.ids.filter((id) => !kotuler(k).includes(id));

test('sucKur: herkese rolü, kötülere ortakları; açık durumda rol yok', () => {
  const k = kur();
  const roller = Object.values(k.gizli).map((g) => g.rol).sort();
  assert.deepEqual(roller, ['azmettirici', 'cellat', 'hakim', 'hirsiz', 'koylu', 'koylu', 'koylu']);
  const [a, b] = kotuler(k);
  assert.deepEqual(k.gizli[a].ortaklar, [k.gizli[b] && `Ad${b.slice(1)}`]);
  assert.deepEqual(k.gizli[masumlar(k)[0]].ortaklar, []);
  for (const w of ['hirsiz', 'azmettirici', 'hakim', 'cellat', 'koylu']) assert.equal(JSON.stringify(k.acik).includes(w), false, w);
  assert.equal(k.acik.faz, 'kart');
  assert.throws(() => sucKur({ oyuncular: oyuncular(4), hirsiz: 1, azmettirici: 1 }), /5/);
});

test('tur: oylama süreli; tek en çok oy → idam, rol açıklanmaz', () => {
  let k = kur();
  let r = sucTurBaslat(k.tam, k.ids, k.acik, 1000);
  assert.equal(r.acik.faz, 'oylama');
  assert.equal(r.acik.bitis, 121000);
  const m = masumlar(k);
  r = sucOylamayiKapat(r.tam, k.ids, r.acik, { [m[0]]: m[1], [m[2]]: m[1] }, 2000);
  assert.equal(r.acik.faz, 'sonuc');
  assert.deepEqual(r.acik.son, { id: m[1] });
  assert.equal(r.acik.canli[m[1]], false);
  r = sucSonrakiTur(r.tam, k.ids, r.acik);
  assert.equal(r.acik.faz, 'gunduz');
});

test('eşitlik → 1 dk tekrar oylama yalnız adaylar arasında', () => {
  const k = kur();
  let r = sucTurBaslat(k.tam, k.ids, k.acik, 0);
  r = sucOylamayiKapat(r.tam, k.ids, r.acik, { u1: 'u2', u3: 'u4' }, 5000);
  assert.equal(r.acik.faz, 'oylama');
  assert.deepEqual(r.acik.adaylar, ['u2', 'u4']);
  assert.equal(r.acik.bitis, 65000);
  assert.equal(r.acik.oylamaNo, 2);
});

test('kötüler yakalanınca masumlar kazanır; sonuç rolleri ve ceza ekibini açar', () => {
  const k = kur();
  const [a, b] = kotuler(k); const m = masumlar(k)[0];
  let r = sucTurBaslat(k.tam, k.ids, k.acik, 0);
  r = sucOylamayiKapat(r.tam, k.ids, r.acik, { [m]: a }, 0);
  r = sucTurBaslat(r.tam, k.ids, sucSonrakiTur(r.tam, k.ids, r.acik).acik, 0);
  r = sucOylamayiKapat(r.tam, k.ids, r.acik, { [m]: b }, 0);
  assert.equal(r.acik.faz, 'bitti');
  assert.equal(r.acik.kazanan, 'masum');
  const hakim = k.ids.find((id) => k.gizli[id].rol === 'hakim');
  const cellat = k.ids.find((id) => k.gizli[id].rol === 'cellat');
  assert.deepEqual(r.acik.sonuc.ceza, { karar: [hakim], uygulayan: [cellat] });
  assert.equal(r.acik.sonuc.roller[a].rol, k.gizli[a].rol);
});
