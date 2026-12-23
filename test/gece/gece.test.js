import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../../src/oyunlar/gece/gece.js';
import { sehirKur, KUTU, NOKTA } from '../../src/oyunlar/gece/sehir.js';
import * as M from '../../src/oyunlar/gece/model.js';
import { AZAMI, KOSU, katSuresi } from '../../src/oyunlar/ucus/tur.js';

test('şehir: aynı tur aynı şehir, binalar farklı boyda, pist yakınında alçak', () => {
  assert.deepEqual(G.bolgeKur(7, 0), G.bolgeKur(7, 0)); assert.notDeepEqual(G.bolgeKur(7, 0), G.bolgeKur(8, 0));
  for (let t = 1; t < 30; t++) {
    const { bina } = G.bolgeKur(1000000 + t, 0); assert.ok(bina.length > 20 && new Set(bina.map((b) => Math.round(b.h))).size > 8);
    bina.forEach((b, i) => { assert.ok(b.x >= G.PIST && b.x + b.w <= G.ARALIK); if (i) assert.ok(b.x > bina[i - 1].x + bina[i - 1].w); if (Math.min(b.x - G.PIST, G.ARALIK - b.x - b.w) < 40) assert.ok(b.h <= 5.01); });
  }
});
test('rota: garajdan koşar, kesintisiz kalkar, 50 kata kadar hiçbir binaya değmez', () => {
  const g = G.rota(-KOSU); assert.deepEqual([g.x, g.y, g.durum], [G.GARAJ_X, 0, 'bekle']); assert.equal(G.rota(-500).durum, 'kos'); let once = G.rota(-KOSU + 1);
  for (let ms = -KOSU + 10; ms <= katSuresi(AZAMI); ms += 10) { const r = G.rota(ms); assert.ok(r.x >= once.x && r.x - once.x < 1, `ileri ${ms}`); assert.ok(Math.abs(r.y - once.y) < 0.5, `yükseklik ${ms}`); assert.ok(Math.abs(r.aci - once.aci) < 0.08, `açı ${ms} ${once.aci} ${r.aci}`); once = r; }
  for (let t = 1; t <= 200; t++) { const { bina } = G.bolgeKur(1000000 + t, 0); for (let ms = 0; ms <= katSuresi(AZAMI); ms += 100) { const r = G.rota(ms); for (const b of bina) if (r.x + 8 > b.x && r.x - 8 < b.x + b.w) assert.ok(r.y > b.h + 2, `tur ${t} ms ${ms}`); } }
});
test('şehir kutuları: ön sıradaki binalar bire bir, arka sıralar kesilmez', () => {
  for (const n of [0, 1]) {
    const b = G.bolgeKur(11, n); const v = sehirKur(b, n, 11); assert.equal(v.kutu.length % KUTU, 0); assert.equal(v.nokta.length % NOKTA, 0); assert.ok(v.kutu.every(Number.isFinite) && v.nokta.every(Number.isFinite));
    const k = Array.from({ length: v.kutu.length / KUTU }, (_, i) => v.kutu.slice(i * KUTU, i * KUTU + KUTU)); const sira = k.filter((q) => q[9] === 0 && q[2] === 0); assert.equal(sira.length, b.bina.length);
    b.bina.forEach((q, i) => { assert.ok(Math.abs(sira[i][0] + n * G.ARALIK - q.x - q.w / 2) < 0.01 && Math.abs(sira[i][4] - q.h) < 0.01 && Math.abs(sira[i][3] - q.w) < 0.01); });
    for (const z of [-64, -150, -300]) { const s = k.filter((q) => q[9] === 0 && q[1] === 0 && Math.abs(q[2] - z) < 3.1).sort((a, c) => a[0] - c[0]); assert.ok(s.length > 15); assert.ok(new Set(s.map((q) => Math.round(q[4]))).size > 8); s.forEach((q, i) => i && assert.ok(q[0] - q[3] / 2 - (s[i - 1][0] + s[i - 1][3] / 2) < 9)); }
  }
});
test('modeller: sonlu köşeler, tekerler yerde, pervane burunda', () => {
  const u = M.ucakModeli(); assert.equal(u.length % (M.KOSE * 3), 0); assert.ok(u.every(Number.isFinite)); let alt = 9; let on = -9; for (let i = 0; i < u.length; i += M.KOSE) { alt = Math.min(alt, u[i + 1]); on = Math.max(on, u[i]); } assert.ok(Math.abs(alt) < 0.06, String(alt)); assert.ok(on > 3.8 && on < 4.5);
  for (const f of [M.pervaneModeli, M.zeplinModeli, M.koliModeli, M.agacModeli, M.atlayanModeli, () => M.parasutModeli(0xf2604a, 0xfff1d0), () => M.bulutModeli(() => 0.5)]) { const v = f(); assert.ok(v.length > 100 && v.length % (M.KOSE * 3) === 0 && v.every(Number.isFinite)); }
});
test('yolcu kafaları: herkese ayrı yer, çakışma yok, en çok iki sıra, gövdenin üstünde', () => {
  assert.deepEqual(G.koltuklar(0).yer, []); for (let bin = 1; bin <= 30; bin++) for (let n = 1; n <= bin; n++) { // bin: binen, n: uçakta kalan
    const uzat = G.uzatma(bin); const { r, yer } = G.koltuklar(n, uzat); assert.equal(yer.length, Math.min(n, G.EN_COK_KAFA)); assert.ok(r > (n <= 17 ? 0.7 : 0.5) && r < 1.2, `${n} kişide yarıçap ${r}`);
    yer.forEach((a, i) => { assert.ok(a.x > -6.2 - uzat && a.x < 3 && a.y > 2.7, `${n} ${i}`); for (const b of yer.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > r * 1.45, `${n}: ${i} çakışıyor`); });
    for (const a of yer) assert.ok(yer.filter((b) => Math.abs(b.x - a.x) < r * 0.5).length <= 2, 'üst üste en çok iki kafa');
  } assert.ok(G.uzatma(17) > G.uzatma(3));
});
test('uzayan uçak: burun ve tekerler aynı yerde, kuyruk geride', () => {
  const uc = (u) => { const v = M.ucakModeli(u); assert.ok(v.every(Number.isFinite)); let a = 9; let b = -9; for (let i = 0; i < v.length; i += M.KOSE) { a = Math.min(a, v[i]); b = Math.max(b, v[i]); } return [a, b]; }; const [k0, b0] = uc(0); const [k1, b1] = uc(5.2); assert.equal(b0, b1); assert.ok(Math.abs(k0 - 5.2 - k1) < 0.001);
});
