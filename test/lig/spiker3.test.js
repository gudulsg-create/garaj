import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { spikerCoz, spikerKur3, agiz, HARF_SN } from '../../src/oyunlar/lig/uc/spiker3.js';
const dosya = () => { const b = readFileSync('spiker/spiker.bin'); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };

test('model dosyası çözülür: üç parça, parmaklı iskelet, konuşma ağızları ve hareketler', () => { const V = spikerCoz(dosya()); assert.equal(V.parca.length, 3); assert.equal(V.kemik.length, 50); assert.ok(V.sira.every((i) => i < V.kose)); for (const a of ['AA', 'OO', 'PP', 'kirp', 'gul', 'sol', 'sag']) assert.ok(V.mimik[a].i.length > 30, a); for (const a of ['sakin', 'anlat', 'vurgu']) assert.ok(V.hareket[a].n > 200, a); });
test('ağız harfleri izler: a’da çene açılır, b ve m’de dudak kapanır, boşlukta ve bitince durur', () => {
  const bak = (m, h) => agiz(m, h * HARF_SN); assert.ok(bak('aaaa', 1.5).AA > 0.5); assert.ok(bak('mmmm', 1.5).PP > 0.5); assert.ok(bak('ooöö', 1.5).OO > 0.4); assert.deepEqual(agiz('gol', 99), {}); assert.deepEqual(agiz('', 0), {}); assert.ok(!Object.keys(bak('a    a', 3)).length);
  const m = 'Şampiyon Çıktı, ğüzel 1907 “gol” – İyi!'; for (let t = 0; t < 4; t += 0.02) for (const v of Object.values(agiz(m, t))) assert.ok(v >= 0 && v <= 1);
});
test('her karede bedeni sağlam kalır: ayakları yerde, başı yerinde, sayılar geçerli', () => {
  const V = spikerCoz(dosya()); const s = spikerKur3(V); for (let n = 0; n < 120; n++) { const v = s.kare(n * 0.4, 0.4, { konus: n % 3 ? 'Galatasaray kazandı' : '', hz: n * 0.02, goz: [0.3, 1.5, 3] }); const y = new Int16Array(v.buffer, v.byteOffset, v.byteLength / 2); let alt = 1e9; let ust = -1e9; for (let i = 0; i < V.kose; i++) { const a = y[i * 12 + 1]; alt = Math.min(alt, a); ust = Math.max(ust, a); } assert.ok(alt > -900 && alt < 400, `ayak ${alt}`); assert.ok(ust > 16000 && ust < 18200, `baş ${ust}`); }
});
test('konuşunca dudaklar oynar, susunca durur', () => { const V = spikerCoz(dosya()); const fark = (a, b) => { const k = V.mimik.AA.i; const s = spikerKur3(V); const f = (h, metin) => { s.sifirla(); s.kare(5, 0, { konus: metin, hz: h, goz: null }); const y = s.kare(5, 0, { konus: metin, hz: h, goz: null }); return Array.from(k, (i) => new DataView(y.buffer).getInt16(i * 24 + 2, true)); }; const [p, q] = [f(a, 'aaaaaaaa'), f(b, 'aaaaaaaa')]; return Math.max(...p.map((x, i) => Math.abs(x - q[i]))); }; assert.ok(fark(4 * HARF_SN, 99) > 40); });
