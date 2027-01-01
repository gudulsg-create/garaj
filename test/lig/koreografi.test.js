import { test } from 'node:test'; import assert from 'node:assert/strict';
import { tribunDurumu, koreografi } from '../../src/oyunlar/lig/koreografi.js'; import { harcaUygula, fiyatlari } from '../../src/oyunlar/lig/tribun.js'; import { yeniSezon, haftaOyna, FIKSTUR } from '../../src/oyunlar/lig/sezon.js';
import { koltuklar } from '../../src/oyunlar/lig/uc/koltuk.js';
const al = (s, k, t, i = 0) => assert.equal(harcaUygula(s, k, { t, n: fiyatlari(s, k, t)[i] }), null);
test('desteksiz maçta koreografi yoktur, açılış uzamaz', () => { const s = yeniSezon(0, 'kor', 1); const k = koreografi(tribunDurumu(s, 0), 3); assert.deepEqual([k.kart, k.tifo, k.mesale, k.atki, k.sure], [0, 0, 0, 0, 0]); });
test('her destek kendi görüntüsünü getirir: yemek bayrak ve davul, çeyrek indirim atkı, yarım indirim kart, ateşleme tifo ve meşale', () => {
  const D = (...l) => { const s = yeniSezon(0, 'kor', 1); for (const [t, i] of l) al(s, 0, t, i); return koreografi(tribunDurumu(s, 0), 2); };
  const y = D(['yemek']); assert.ok(y.bayrak > 0 && y.davul && !y.kart && !y.tifo); const a = D(['bilet', 0]); assert.ok(a.atki > 0 && !a.kart); const b = D(['bilet', 1]); assert.ok(b.kart > 0); const c = D(['oates']); assert.ok(c.tifo > 0 && c.mesale > 0 && c.konfeti > 0);
  const h = D(['yemek'], ['bilet', 1], ['oates']); assert.ok(h.kart && h.tifo && h.davul && h.bayrak > y.bayrak && h.sure > c.sure && h.sure > b.sure);
});
test('koreografi stadın katıyla büyür', () => { const s = yeniSezon(0, 'kor', 1); al(s, 0, 'bilet', 1); al(s, 0, 'oates'); al(s, 0, 'yemek'); const d = tribunDurumu(s, 0); const [a, b, c] = [1, 2, 3].map((n) => koreografi(d, n)); for (const x of ['kart', 'tifo', 'mesale', 'bayrak']) assert.ok(a[x] < b[x] && b[x] < c[x], x); });
test('bilet indirimi tribünü doldurur, motivasyon coşturur', () => { const s = yeniSezon(0, 'kor', 1); const a = tribunDurumu(s, 0); al(s, 0, 'bilet', 1); const b = tribunDurumu(s, 0); assert.ok(a.dolu >= 0.5 && b.dolu > a.dolu && b.dolu <= 1 && b.cosku > a.cosku); });
test('maçın özeti ev sahibinin o günkü desteğini taşır; sonuç aynı kalır, ertesi gün destek biter', () => {
  const k = FIKSTUR[0][0].e; const s = yeniSezon(k, 'kor', 1); al(s, k, 'bilet', 1); al(s, k, 'oates'); const m = haftaOyna(s); assert.equal(m.trb.bilet, 2); assert.equal(m.trb.ates, 1); const d = tribunDurumu(s, k); assert.equal(d.bilet, 0); assert.equal(d.ates, 0);
});
test('koltuklar: kat arttıkça çoğalır, merdivenler boş kalır, hepsi saha çevresindedir, deplasman köşesi vardır', () => {
  const [a, b, c] = [1, 2, 3].map((n) => koltuklar(n)); const say = (x) => x.reduce((t, y) => t + y.n, 0); assert.ok(say(a) > 4000 && say(b) > say(a) && say(c) > say(b) && say(c) < 45000); assert.equal(c.length, 3);
  for (const kat of c) for (let i = 0; i < kat.n; i += 97) { const [x, y, z] = kat.v.subarray(i * 9); assert.ok(Math.abs(x) > 60 || Math.abs(z) > 42, `${x} ${z}`); assert.ok(y > 1.4); } assert.ok(c.some((kat) => { for (let i = 0; i < kat.n; i++) if (kat.v[i * 9 + 5]) return true; return false; }));
});
import { dilimle, kutuGorunur } from '../../src/oyunlar/lig/uc/koltuk.js';
test('tribün dilimleri: hiçbir koltuk kaybolmaz, her koltuk kendi dilimindedir, arkadaki dilim çizilmez', () => {
  const [k] = koltuklar(1); const { v, l } = dilimle(k.v, 12); assert.equal(v.length, k.v.length); assert.equal(l.reduce((t, x) => t + x.n, 0), k.n); const top = (a) => a.reduce((t, x, i) => t + (i % 9 < 3 ? x : 0), 0); assert.ok(Math.abs(top(v) - top(k.v)) < 5);
  for (const d of l) for (let i = d.bas; i < d.bas + d.n; i += 31) for (let j = 0; j < 3; j++) assert.ok(v[i * 9 + j] >= d.kutu[j] - 0.01 && v[i * 9 + j] <= d.kutu[j + 3] + 0.01);
  const pv = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, -1, 0, 0, -0.2, 0]); // başlangıçta durur, -z'ye bakar
  assert.equal(kutuGorunur(pv, [-5, 0, -60, 5, 5, -50]), true); assert.equal(kutuGorunur(pv, [-5, 0, 50, 5, 5, 60]), false); assert.equal(kutuGorunur(pv, [200, 0, -60, 220, 5, -50]), false);
});
