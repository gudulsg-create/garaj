import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { spikerCoz, spikerKur3 } from '../../src/oyunlar/lig/uc/spiker3.js';
import { basinPenceresi, menajerGorunusu, yuzuGiydir, esofmanRengi, MASA_Y } from '../../src/oyunlar/lig/uc/basin3.js';
const dosya = () => { const b = readFileSync('basin/menajer.bin'); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };

test('menajer dosyası çözülür: eşofmanlı gövde, baş ve üç oturma hareketi', () => { const V = spikerCoz(dosya()); assert.equal(V.parca.length, 2); assert.ok(V.sira.every((i) => i < V.kose)); assert.deepEqual(Object.keys(V.hareket), ['sakin', 'omuz', 'dusun']); assert.ok(V.mimik.kirp.i.length > 20); });
test('menajer masada oturur: başı 1,35-1,5 metrede, elleri masanın üstünde kalır, hareketler sırayla döner', () => {
  const V = spikerCoz(dosya()); const s = spikerKur3(V, ['sakin', 'dusun', 'sakin', 'omuz']); const el = []; const no = V.kemik.indexOf('L Hand'); for (let i = 0; i < V.kose; i++) if (V.veri[i * 24 + 16] === no && V.veri[i * 24 + 20] > 200) el.push(i); assert.ok(el.length > 5); const duruslar = new Set();
  for (let n = 0; n < 260; n++) { const v = s.kare(n * 0.25, 0.25, { goz: [0, 1.2, 3] }); const y = new Int16Array(v.buffer, v.byteOffset, v.byteLength / 2); let ust = -1e9; for (let i = 0; i < V.kose; i++) ust = Math.max(ust, y[i * 12 + 1]); assert.ok(ust > 13000 && ust < 15400, `${n}: ${ust}`); for (const i of el) assert.ok(y[i * 12 + 1] > (MASA_Y - 0.02) * 1e4, `${n}: el ${y[i * 12 + 1]}`); duruslar.add(Math.round(ust / 150)); }
  assert.ok(duruslar.size > 2, 'kıpırdamadan durmaz');
});
test('pencere: masa yazı bandının hemen üstünde, menajerin başı ve masadaki eşyalar her ekranda görünür', () => {
  for (const [W, H, bant] of [[390, 490, 190], [320, 420, 200], [860, 484, 150], [390, 620, 210], [1200, 675, 180]]) { const [sol, sag, alt, ust] = basinPenceresi(W, H, bant); assert.ok(Math.abs((sag - sol) / (ust - alt) - W / H) < 1e-9); assert.ok(sag >= 0.579, `${W} ${sag}`); assert.ok(ust >= 1.53, `${W} ${ust}`); assert.ok(Math.abs(alt + (ust - alt) * (bant / H) - 0.5) < 1e-9); }
});
test('ligdeki 18 kulübün menajerleri birbirinden farklı görünür, aynı kulübünki hep aynı kalır', () => {
  const l = Array.from({ length: 18 }, (_, k) => JSON.stringify(menajerGorunusu(k))); assert.equal(new Set(l).size, 18); assert.deepEqual(menajerGorunusu(5), menajerGorunusu(5)); assert.equal(new Set(l.map((x) => JSON.parse(x).yuz)).size, 7); for (let k = 0; k < 130; k++) { const g = menajerGorunusu(k); assert.ok(g.yuz >= 0 && g.yuz < 7 && g.sac.length === 3 && g.ten.length === 3); } assert.ok(menajerGorunusu(undefined).ten);
});
test('her yüz aynı gövdeye oturur: yalnız baş değişir, boynun altı yerinde kalır', () => {
  const V = spikerCoz(dosya()); const ilk = Math.min(...V.sira.subarray(V.parca[1][0])); const eski = new Int16Array(V.veri.buffer.slice(0)); for (let y = 1; y < 7; y++) { const b = readFileSync(`basin/y${y}.bin`); assert.equal(b.length, (V.kose - ilk) * 9); const Y = yuzuGiydir(V, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); const p = new Int16Array(Y.veri.buffer); let en = 0; for (let i = 0; i < V.kose; i++) { const f = Math.hypot(...[0, 1, 2].map((e) => p[i * 12 + e] - eski[i * 12 + e])); if (i < ilk || eski[i * 12 + 1] < 14900) assert.ok(f < 2, `${y} ${i} ${f}`); en = Math.max(en, f); } assert.ok(en > 60 && en < 600, `${y}: ${en}`); }
  assert.deepEqual(new Int16Array(V.veri.buffer), eski, 'asıl model değişmez');
});
test('eşofman kulübün rengidir, simsiyah ve bembeyaz kumaş gibi yumuşar', () => { const k = esofmanRengi('#ff0000'); assert.ok(k[0] > 0.7 && k[1] < 0.05); assert.ok(esofmanRengi('#000000').every((x) => x > 0.01)); assert.ok(esofmanRengi('#ffffff').every((x) => x < 0.85)); });
