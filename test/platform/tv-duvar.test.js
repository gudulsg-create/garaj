import test from 'node:test';
import assert from 'node:assert/strict';
import { TV_DUVAR, EKRAN, ekranYerleri, isinAgi } from '../../src/platform/tv-duvar-uc.js';
import { seritYazilari } from '../../src/platform/tv-mantik.js';

const kur = (oran = 1.1) => { const a = new Map(); return { t: 3, dt: 0.016, oran, az: false, ag(ad, f) { if (!a.has(ad)) a.set(ad, f()); return a.get(ad); }, y: (ad, h) => h, gecen: () => 0.2, onceki: () => null, yazi: () => ({}), foto: () => null, aglar: a }; };
const kisi = (n, g) => Array.from({ length: n }, (_, i) => ({ id: `u${i}`, i, ad: `Ad${i}`, galip: i < g }));
const kart = (tur, n, g) => ({ tur, oyun: 'tavla', esit: !g, levha: { ust: 'Tavla', buyuk: '5 – 2' }, kisi: kisi(n, g), baslik: 'Ad kazandı', rozet: 'YENİ' });

test('her kart türü, boş yayın ve ekrana giriş sahnesi geçerli çizilir', () => {
  for (const k of [kart('mac', 2, 1), kart('mac', 5, 4), kart('mac', 2, 0), kart('rekor', 1, 1), kart('kupa', 1, 1), kart('lig', 0, 0), kart('liggun', 6, 3), null]) for (const oran of [1.1, 2.4]) {
    const q = TV_DUVAR.kare(kur(oran), { no: 'x', sira: 2, adet: 5, yeni: 1, serit: ['Tavla: Ada kazandı'], kart: k, gir: oran > 2 }); assert.ok(q.l.length > 20 && q.l.length < 260, `${k?.tur} ${q.l.length}`); for (const x of q.l) assert.ok(x.a && [...x.m].every(Number.isFinite), k?.tur); assert.equal(q.dokun[0].id, 'tv');
  }
});
test('ekrana girince kamera yaklaşır', () => { const d = { no: 'x', sira: 0, adet: 1, yeni: 0, serit: [], kart: null }; const a = TV_DUVAR.kare(kur(), d); const b = TV_DUVAR.kare(kur(), { ...d, gir: true }); assert.ok(b.goz[2] < a.goz[2] * 0.6); });
test('yayındaki herkes ekranın içinde kalır, kazanan önce gelir', () => {
  for (const [n, g] of [[1, 1], [2, 1], [2, 0], [3, 1], [6, 4]]) { const y = ekranYerleri(kisi(n, g), n === 1); assert.ok(y.length && y.length <= 4); for (const p of y) assert.ok(Math.abs(p.x) + 0.42 * p.o < EKRAN.en / 2, `${n}/${g} ${p.x}`); if (g) assert.ok(y.some((p) => p.galip)); }
});
test('arkadaki ışınlar ekran boşluğundan taşmaz', () => { for (const s of [0, 1, 2]) { const v = isinAgi(s); assert.ok(v.length > 100); for (let i = 0; i < v.length; i += 10) assert.ok(Math.abs(v[i]) <= EKRAN.en / 2 + 0.121 && Math.abs(v[i + 1]) <= EKRAN.boy / 2 + 0.121); } });
test('haber şeridi en yeni altı kartı kısa yazar', () => {
  const l = [{ id: 'x', tur: 'mac', oyun: 'tavla', kim: ['a', 'b'], kazanan: ['a'], z: 5 }]; const s = seritYazilari(l, (u) => u.toUpperCase()); assert.equal(s.length, 1); assert.match(s[0], /^Tavla: A kazandı$/); assert.equal(seritYazilari(Array(9).fill(l[0]), (u) => u).length, 6); assert.deepEqual(seritYazilari([], (u) => u), []);
});
