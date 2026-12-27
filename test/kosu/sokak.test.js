import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { esyaCoz, KATMAN } from '../../src/oyunlar/kosu/kurucu.js';
import { sokakKur, engelKur, bitisKur, pufKur, blokSec, BLOK, CESIT } from '../../src/oyunlar/kosu/sokak.js';
import { ENGEL } from '../../src/oyunlar/atari/kacak.js';

const b = readFileSync('kosu/esya.bin'); const E = esyaCoz(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); const S = await sokakKur(E); const say = Object.keys(KATMAN).length;
const sinir = (a) => { const e = [[9e9, -9e9], [9e9, -9e9], [9e9, -9e9]]; for (let i = 0; i < a.veri.length; i += 8) for (let j = 0; j < 3; j++) { e[j][0] = Math.min(e[j][0], a.veri[i + j]); e[j][1] = Math.max(e[j][1], a.veri[i + j]); } return e; };

test('sokak parçaları sağlam: sayılar düzgün, sıralar köşe içinde, telefon için hafif', () => {
  for (const a of [...S.blok, ...S.ust, S.ufuk, bitisKur(E), pufKur(E)]) { const n = a.veri.length / 8; const u = new Uint8Array(a.veri.buffer); let kotu = 0; for (let i = 0; i < n; i++) { for (const j of [0, 1, 2, 4, 5]) if (!Number.isFinite(a.veri[i * 8 + j])) kotu++; if (u[i * 32 + 28] >= say) kotu++; } for (const i of a.sira) if (i >= n) kotu++; assert.equal(kotu, 0); assert.equal(a.sira.length % 3, 0); assert.ok(a.temel <= a.sira.length); }
  for (const a of S.blok) { assert.ok(a.sira.length / 3 < 26000, `yakın ${a.sira.length / 3}`); assert.ok(a.temel / 3 < 4000, `uzak ${a.temel / 3}`); const [, , z] = sinir(a); assert.ok(z[0] > -BLOK - 0.6 && z[1] < 0.6); }
});
test('koşu yolu açık: 2,2 m altında sokaktan yola taşan bir şey yok', () => { for (const a of S.blok) for (let i = 0; i < a.veri.length; i += 8) if (a.veri[i + 1] > 0.02 && a.veri[i + 1] < 2.2) assert.ok(Math.abs(a.veri[i]) > 3.2, `x ${a.veri[i].toFixed(2)} y ${a.veri[i + 1].toFixed(2)}`); });
test('her yol metresinde geçerli bir parça var; avlulu blokta boşta kemer olmaz', () => { for (let i = -20; i < 900; i++) { const q = blokSec(i); assert.ok(Number.isInteger(q.tur) && q.tur >= 0 && q.tur < CESIT); assert.ok(q.ust >= -1 && q.ust < 4); if (q.ust === 0) assert.ok(q.tur % 5 !== 2 && (q.tur * 3 + 2) % 5 !== 2); } });
test('görünen engel fizikteki ölçüde: boyu, uzunluğu ve şeridi tutar', () => {
  for (const hafif of [false, true]) { const G = engelKur(E, hafif); assert.deepEqual(Object.keys(G).sort(), Object.keys(ENGEL).sort()); for (const [t, l] of Object.entries(G)) for (const a of l) { const [x, y, z] = sinir(a); const k = ENGEL[t]; assert.ok(x[0] > -1.25 && x[1] < 1.25, `${t} en ${x}`); assert.ok(y[0] > -0.02, `${t} yerde`); if (k.gec === 'zipla') assert.ok(y[1] < k.boy + 0.25, `${t} boy ${y[1].toFixed(2)}`); if (k.tepe) assert.ok(Math.abs(y[1] - k.tepe) < 0.35, `${t} tepe ${y[1].toFixed(2)}`); assert.ok(z[1] < 0.6 && z[0] > -k.b - 0.6, `${t} uzunluk ${z}`); } }
});
test('dokular ve lisans yerinde', () => { for (const [k, m] of Object.entries(KATMAN)) if (!['duz', 'kilim', 'tabela', 'yaprak', 'cizgi'].includes(k)) for (const e of ['r', 'n']) assert.ok(existsSync(`kosu/${k}-${e}.webp`), k + m); assert.match(readFileSync('kosu/LISANS.txt', 'utf8'), /CC0[\s\S]*Rocketbox[\s\S]*MIT License/); });
