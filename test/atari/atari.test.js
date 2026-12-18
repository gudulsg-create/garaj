import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as U from '../../src/oyunlar/atari/ucus.js';
import * as P from '../../src/oyunlar/atari/parca.js';
import * as T from '../../src/oyunlar/atari/teker.js';
import * as S from '../../src/oyunlar/atari/sapan.js';

const rastgele = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };

test('uçan kafa: dokunmazsan düşersin, boşluğu izleyen 40 engel geçer', () => {
  const d = U.ucusKur(rastgele(5)); U.zipla(d); for (let i = 0; i < 600 && !d.bitti; i++) U.ucusAdim(d, 1 / 60); assert.ok(d.bitti); assert.equal(d.gecilen, 0);
  for (const t of [3, 11, 77]) {
    const s = U.ucusKur(rastgele(t)); U.zipla(s);
    for (let i = 0; i < 12000 && !s.bitti && s.gecilen < 40; i++) { const e = s.engel.find((x) => x.x + U.ENGEL_W / 2 > U.KAFA_X - U.KAFA_R); if (s.y > (e ? e.orta : U.H / 2) + 28) U.zipla(s); U.ucusAdim(s, 1 / 60); }
    assert.ok(s.gecilen >= 40, `tohum ${t}: ${s.gecilen}`); assert.ok(s.puan >= s.gecilen);
  }
});

test('parça birleştir: kayma, tek birleşme, puan, bitiş', () => {
  const kur = (l) => ({ taslar: l.flatMap((k, i) => (k ? [{ id: i + 1, k, yer: i }] : [])), sonId: 99, puan: 0 });
  const oku = (s) => { const l = Array(16).fill(0); for (const t of s.taslar) l[t.yer] = t.k; return l; };
  const s = kur([1, 1, 1, 1, 2, 0, 0, 2, 0, 1, 0, 2, 0, 0, 0, 0]); const r = P.kaydir(s, 'sol');
  assert.ok(r); assert.deepEqual(oku(s).slice(0, 12), [2, 2, 0, 0, 3, 0, 0, 0, 1, 2, 0, 0]); assert.equal(s.puan, 4 + 4 + 8); assert.equal(r.giden.length, 6);
  const a = kur([1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0]); P.kaydir(a, 'asagi'); assert.deepEqual([8, 12].map((i) => oku(a)[i]), [2, 2]);
  assert.equal(P.kaydir(kur([1, 2, 0, 0]), 'sol'), null);
  assert.equal(P.parcaBitti(kur([1, 2, 1, 2, 2, 1, 2, 1, 1, 2, 1, 2, 2, 1, 2, 1])), true); assert.equal(P.parcaBitti(kur([1, 1, 1, 2, 2, 1, 2, 1, 1, 2, 1, 2, 2, 1, 2, 1])), false);
  const y = P.parcaKur(rastgele(4)); assert.equal(y.taslar.length, 2);
});

test('teker düşür: eşler birleşir, farklılar birleşmez, çizgiyi aşan yığın bitirir', () => {
  const s = T.tekerKur(rastgele(9)); const kos = (n) => { for (let i = 0; i < n * 120; i++) T.tekerAdim(s, 1 / 120); };
  s.eldeki = 0; assert.ok(T.birak(s, 180)); assert.equal(T.birak(s, 180), false); kos(1.5); s.eldeki = 0; T.birak(s, 182); kos(2);
  assert.deepEqual(s.teker.map((x) => x.k), [1]); assert.ok(s.puan > 0);
  s.eldeki = 3; T.birak(s, 100); kos(2); assert.equal(s.teker.length, 2);
  for (const x of s.teker) { const r = T.TEKER[x.k].r; assert.ok(x.x > r - 2 && x.x < T.W - r + 2 && x.y < T.H - r + 2); }
  const d = T.tekerKur(rastgele(9)); for (let n = 0; n < 200 && !d.bitti; n++) { d.eldeki = n % 2 ? 4 : 3; T.birak(d, 180); for (let i = 0; i < 70; i++) T.tekerAdim(d, 1 / 120); } assert.ok(d.bitti);
});

test('sapan: yapılar kendiliğinden yıkılmaz', () => {
  S.BOLUMLER.forEach((_, b) => { const s = S.sapanKur(b); const ilk = s.cisim.map((c) => [c.x, c.y]); for (let i = 0; i < 480; i++) S.sapanAdim(s, 1 / 120); assert.equal(s.cisim.length, ilk.length, `bölüm ${b + 1}`); s.cisim.forEach((c, i) => assert.ok(Math.hypot(c.x - ilk[i][0], c.y - ilk[i][1]) < 4, `bölüm ${b + 1} cisim ${i}`)); });
});

test('sapan: her bölüm verilen atışla geçilebilir', () => {
  const at = (s, g) => { S.firlat(s, g[0], g[1]); for (let i = 0; i < 1400 && s.top; i++) S.sapanAdim(s, 1 / 120); return s; };
  const kalan = (s) => s.cisim.filter((c) => c.tur === 'teneke').length;
  S.BOLUMLER.forEach((_, b) => {
    let s = S.sapanKur(b);
    while (s.atis > 0 && kalan(s)) { let iyi = null; for (let a = -5; a <= 75; a += 5) for (const guc of [0.7, 0.85, 1]) { const r = (a * Math.PI) / 180; const y = at(structuredClone(s), [Math.cos(r) * guc * S.CEKME, -Math.sin(r) * guc * S.CEKME]); if (!iyi || kalan(y) < kalan(iyi)) iyi = y; } s = iyi; }
    assert.equal(kalan(s), 0, `bölüm ${b + 1}`); assert.equal(s.durum, 'kazandi');
  });
});
