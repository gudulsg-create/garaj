import test from 'node:test';
import assert from 'node:assert/strict';
import { televizyon, EKRAN, ekranYerleri, isinAgi } from '../../src/platform/tv-duvar-uc.js';
import { yerlestir } from '../../src/uc/matris.js';
import { seritYazilari } from '../../src/platform/tv-mantik.js';

const kur = (oran = 1.1) => { const a = new Map(); return { t: 3, dt: 0.016, oran, az: false, ag(ad, f) { if (!a.has(ad)) a.set(ad, f()); return a.get(ad); }, y: (ad, h) => h, gecen: () => 0.2, onceki: () => null, yazi: () => ({}), foto: () => null, aglar: a }; };
const kisi = (n, g) => Array.from({ length: n }, (_, i) => ({ id: `u${i}`, i, ad: `Ad${i}`, galip: i < g }));
const kart = (tur, n, g) => ({ tur, oyun: 'tavla', esit: !g, levha: { ust: 'Tavla', buyuk: '5 – 2' }, kisi: kisi(n, g), baslik: 'Ad kazandı', rozet: 'YENİ' });

test('her kart türü ve boş yayın geçerli çizilir', () => {
  for (const k of [kart('mac', 2, 1), kart('mac', 5, 4), kart('mac', 2, 0), kart('rekor', 1, 1), kart('kupa', 1, 1), kart('lig', 0, 0), kart('liggun', 6, 3), null]) for (const oran of [1.1, 2.4]) {
    const l = []; televizyon(kur(oran), l, yerlestir(1, 0, -1, 0, -0.6), { no: 'x', sira: 2, adet: 5, yeni: 1, serit: ['Tavla: Ada kazandı'], kart: k }); assert.ok(l.length > 20 && l.length < 260, `${k?.tur} ${l.length}`); for (const x of l) assert.ok(x.a && [...x.m].every(Number.isFinite), k?.tur);
  }
});
test('yayındaki herkes ekranın içinde kalır, kazanan önce gelir', () => {
  for (const [n, g] of [[1, 1], [2, 1], [2, 0], [3, 1], [6, 4]]) { const y = ekranYerleri(kisi(n, g), n === 1); assert.ok(y.length && y.length <= 4); for (const p of y) assert.ok(Math.abs(p.x) + 0.42 * p.o < EKRAN.en / 2, `${n}/${g} ${p.x}`); if (g) assert.ok(y.some((p) => p.galip)); }
});
test('arkadaki ışınlar ekran boşluğundan taşmaz', () => { for (const s of [0, 1, 2]) { const v = isinAgi(s); assert.ok(v.length > 100); for (let i = 0; i < v.length; i += 10) assert.ok(Math.abs(v[i]) <= EKRAN.en / 2 + 0.121 && Math.abs(v[i + 1]) <= EKRAN.boy / 2 + 0.121); } });
test('haber şeridi en yeni altı kartı kısa yazar', () => {
  const l = [{ id: 'x', tur: 'mac', oyun: 'tavla', kim: ['a', 'b'], kazanan: ['a'], z: 5 }]; const s = seritYazilari(l, (u) => u.toUpperCase()); assert.equal(s.length, 1); assert.match(s[0], /^Tavla: A kazandı$/); assert.equal(seritYazilari(Array(9).fill(l[0]), (u) => u).length, 6); assert.deepEqual(seritYazilari([], (u) => u), []);
});
