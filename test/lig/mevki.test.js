import { test } from 'node:test'; import assert from 'node:assert/strict';
import { KULUPLER, LIG_N, SERBEST, kadroKur } from '../../src/oyunlar/lig/kadro.js';
import { MEVKI_AD, mevkiYaz, mevkiEk, mevkiKisa, mevkiGruplari } from '../../src/oyunlar/lig/mevki.js';
import { yeniSezon, haftaOyna } from '../../src/oyunlar/lig/sezon.js';
const HARF = { KL: 'K', STP: 'D', SLB: 'D', SĞB: 'D', DOS: 'O', MO: 'O', OK: 'O', SLK: 'OF', SĞK: 'OF', SNT: 'F' };
const bul = (id, no) => KULUPLER.find((k) => k.id === id).oyuncular.find((o) => o.no === no);

test('Süper Lig oyuncularının en az yüzde 97’sinin ayrıntılı mevkisi var ve hiçbiri motordaki harfle çelişmez', () => {
  const l = KULUPLER.slice(0, LIG_N).flatMap((k) => k.oyuncular.map((o) => ({ k, o }))); const var_ = l.filter(({ o }) => o.yer); assert.ok(var_.length / l.length >= 0.97, `${var_.length}/${l.length}`);
  for (const { k, o } of [...var_, ...KULUPLER[SERBEST].oyuncular.map((o) => ({ k: KULUPLER[SERBEST], o }))]) for (const y of o.yer.split(' ')) { assert.ok(MEVKI_AD[y], `${k.id} ${o.ad} ${y}`); assert.ok([...HARF[y]].some((h) => o.mv.includes(h)), `${k.id} ${o.ad} ${o.mv} ${y}`); }
});
test('sağ bek, sol bek, stoper, ön libero ve kanatlar ayrı yazılır', () => {
  assert.match(mevkiYaz(bul('gs', 90)), /^Sağ bek/); assert.equal(mevkiYaz(bul('gs', 17)), 'Sol bek'); assert.equal(mevkiYaz(bul('gs', 34)), 'Defansif orta saha'); assert.equal(mevkiYaz(bul('gs', 27)), 'Sol kanat'); assert.equal(mevkiYaz(bul('gs', 10)), 'Sağ kanat'); assert.equal(mevkiYaz(bul('gs', 45)), 'Santrfor'); assert.equal(mevkiYaz(bul('gs', 42)), 'Stoper'); assert.equal(mevkiKisa(bul('gs', 17)), 'SLB');
  assert.equal(mevkiYaz({ mv: 'O', yer: 'MO DOS' }), 'Merkez orta saha, defansif orta saha');
});
test('başlığın altında asıl mevki tekrarlanmaz, yalnız öteki yerleri yazılır', () => { assert.equal(mevkiEk({ mv: 'D', yer: 'SĞB STP' }), 'stoper de oynar'); assert.equal(mevkiEk({ mv: 'O', yer: 'OK SLK SĞK' }), 'sol kanat ve sağ kanat da oynar'); assert.equal(mevkiEk({ mv: 'D', yer: 'STP' }), ''); assert.equal(mevkiEk({ mv: 'D' }), ''); });
test('ayrıntısı bilinmeyen oyuncuda genel mevki yazılır', () => { assert.equal(mevkiYaz({ mv: 'D' }), 'Defans'); assert.equal(mevkiYaz({ mv: 'OF' }), 'Kanat / forvet'); assert.equal(mevkiKisa({ mv: 'O' }), 'ORT'); });
test('kadro gruplara ayrılınca herkes tam bir kez görünür, kaleci önde santrfor sonda', () => {
  for (const k of KULUPLER) { const g = mevkiGruplari(k.oyuncular); const l = g.flatMap((x) => x.l); assert.equal(l.length, k.oyuncular.length); assert.equal(new Set(l).size, l.length); for (const x of g) assert.ok(x.ad && x.l.length); }
  assert.deepEqual(mevkiGruplari(KULUPLER[0].oyuncular).map((x) => x.ad), ['Kaleci', 'Sağ bek', 'Stoper', 'Sol bek', 'Defansif orta saha', 'Merkez orta saha', 'Ofansif orta saha', 'Sağ kanat', 'Sol kanat', 'Santrfor']);
});
test('transfer olan oyuncunun mevkisi yeni kulübünde de durur', () => { kadroKur([[0, 0, 1, 99, 0, 1]]); const l = KULUPLER[1].oyuncular; assert.equal(l.at(-1).yer, KULUPLER[0].oyuncular[0].yer); kadroKur([]); });
test('mevki yalnız gösterimdir: silinse de sezon aynı oynanır', () => {
  const oyna = () => { const s = yeniSezon(3, 'mevki', 1); for (let i = 0; i < 6; i++) haftaOyna(s); return JSON.stringify([s.sonuc, s.durum, s.onbir]); };
  const a = oyna(); const eski = KULUPLER.map((k) => k.oyuncular.map((o) => o.yer)); for (const k of KULUPLER) for (const o of k.oyuncular) delete o.yer; const b = oyna(); KULUPLER.forEach((k, i) => k.oyuncular.forEach((o, j) => { o.yer = eski[i][j]; })); assert.equal(a, b);
});
