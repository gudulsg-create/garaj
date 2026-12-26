import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as U from '../../src/oyunlar/atari/ucus.js';
import * as P from '../../src/oyunlar/atari/parca.js';
import * as T from '../../src/oyunlar/atari/teker.js';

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

const esya = (id, k, x, y) => ({ id, k, x, y, vx: 0, vy: 0, va: 0, aci: 0, yas: 2, ez: 0 });
test('koli: değişim, zincir, sallama hakkı ve sınırlar', () => {
  const s = T.tekerKur(rastgele(8)); const k = s.siradaki;
  assert.ok(T.degistir(s)); assert.equal(s.eldeki, k); assert.equal(T.degistir(s), false);
  s.teker.push(esya(1, 0, 20, 480), esya(2, 0, 46, 480), esya(3, 1, 33, 449));
  for (let i = 0; i < 12; i++) T.tekerAdim(s, 1 / 120);
  assert.equal(s.zincir, 2); assert.equal(s.puan, 7); assert.equal(s.pat[1].kat, 2);
  assert.ok(T.birak(s, 40)); assert.ok(!s.degisti);
  s.teker.push(esya(8, 6, 140, 430), esya(9, 6, 258, 430)); T.tekerAdim(s, 1 / 120);
  assert.equal(s.sallama, 3); assert.ok(T.salla(s, -1)); assert.equal(s.sallama, 2);
  for (let i = 0; i < 360; i++) {
    T.tekerAdim(s, 1 / 120);
    for (const t of s.teker) assert.ok(t.x >= t.r && t.x <= T.W - t.r && t.y <= T.H - t.r);
  }
  assert.ok(s.sarsinti < 0.01 && !s.pat.length);
});

test('koli: 120 cisim ve iki adım boyu', () => {
  const kos = (hz) => {
    const s = T.tekerKur(rastgele(3));
    for (let i = 0; i < 120; i++) s.teker.push(esya(i + 1, (i + Math.floor(i / 10)) % 2, 18 + (i % 10) * 35, 480 - Math.floor(i / 10) * 33));
    const bas = performance.now();
    for (let i = 0; i < hz * 2; i++) T.tekerAdim(s, 1 / hz);
    console.log('120 cisim', hz, 'Hz, fizik adımı başına ms', ((performance.now() - bas) / 240).toFixed(3));
    assert.equal(s.teker.length, 120); assert.equal(s.bitti, false);
    assert.ok(s.teker.every((c) => Number.isFinite(c.aci + c.x + c.y) && Math.abs(c.vy) < 900)); return s;
  };
  const a = kos(60); const b = kos(120); assert.equal(a.puan, b.puan); assert.deepEqual(a.teker, b.teker);
});

test('koli: aynı tohumlarda rastgele, eş hedefli ve değişimli bırakışlar', () => {
  const puanlar = [];
  for (const ad of ['acemi', 'orta', 'iyi']) {
    let puan = 0;
    for (const tohum of [5, 31, 93]) {
      const s = T.tekerKur(rastgele(tohum)); const sec = rastgele(tohum + 1);
      const hedef = (k) => s.teker.filter((c) => c.k === k && !s.teker.some((b) =>
        b.y < c.y && Math.abs(b.x - c.x) < b.r + c.r)).sort((a, b) => a.y - b.y)[0];
      for (let i = 0; i < 40 && !s.bitti; i++) {
        if (ad === 'iyi' && !hedef(s.eldeki) && hedef(s.siradaki)) T.degistir(s);
        const x = sec() * T.W;
        assert.ok(T.birak(s, ad === 'acemi' ? x : hedef(s.eldeki)?.x ?? x));
        for (let j = 0; j < 102; j++) T.tekerAdim(s, 1 / 120);
      }
      puan += s.puan;
    }
    puanlar.push(puan); console.log(ad, 'kolide ortalama puan', Math.round(puan / 3));
  }
  assert.ok(puanlar[2] > puanlar[1] && puanlar[1] > puanlar[0]);
});


test('koli: aynı büyüklük ikinci kez hak vermez, zincir söner', () => {
  const s = T.tekerKur(rastgele(77)); s.sallama = 1;
  for (const y of [400, 150]) {
    s.teker.push(esya(1, 6, 100, y), esya(2, 6, 218, y));
    T.tekerAdim(s, 1 / 120); assert.equal(s.sallama, 2);
  }
  assert.equal(s.zincir, 2); assert.ok(s.zincirSure > 0);
  for (let i = 0; i < 360; i++) T.tekerAdim(s, 1 / 120);
  assert.equal(s.zincir, 0); assert.equal(s.zincirSure, 0);
  const { rast, ...durum } = s; const kopya = structuredClone(durum);
  T.tekerAdim(kopya, 1 / 120); T.tekerAdim(s, 1 / 120);
  assert.deepEqual(kopya.teker, s.teker);
});

test('koli: birleşme komşuya aynı adımda yer açar, hız sıçramaz', () => {
  const s = T.tekerKur(rastgele(2));
  s.teker.push(esya(1, 0, 100, 250), esya(2, 0, 126, 250), esya(3, 2, 113, 213));
  T.tekerAdim(s, 1 / 120); const [a, b] = s.teker;
  assert.ok(a.y < 213 && b.y - a.y > 42.9);
  assert.ok(Math.max(Math.abs(a.vy), Math.abs(b.vy)) < 20);
});
