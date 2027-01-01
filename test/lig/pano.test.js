import { test } from 'node:test'; import assert from 'node:assert/strict';
import { panoYazilari, panoYeri } from '../../src/oyunlar/lig/uc/pano.js'; import { KULUPLER } from '../../src/oyunlar/lig/kadro.js';
const ev = KULUPLER[0]; const SPONSOR = ['GARAJ LİGİ SPONSORU MÜRSEL AMCA', 'MÜRSEL AMCA ALLAH RAZI OLSUN'];
test('saha kenarında iki sponsor yazısı da vardır ve her ikinci pano sponsorundur', () => {
  const l = panoYazilari(ev, 'TRENDYOL SÜPER LİG', 'STAT'); for (const y of SPONSOR) assert.ok(l.some((x) => x.yazi === y), y); l.forEach((x, i) => assert.equal(SPONSOR.includes(x.yazi), i % 2 === 1)); for (const y of ['TRENDYOL SÜPER LİG', ev.ad.toLocaleUpperCase('tr'), 'STAT']) assert.ok(l.some((x) => x.yazi === y), y);
});
test('yedi panoluk uzun kenarda her an iki sponsor yazısı birden okunur', () => { const l = panoYazilari(ev, 'L', 'S'); for (let z = 0; z < 60; z += 1.3) { const g = new Set(Array.from({ length: 7 }, (_, i) => l[panoYeri(i + 1, z, l.length).sira].yazi)); for (const y of SPONSOR) assert.ok(g.has(y), `${y} ${z}`); } });
test('yazı sola akar, dokunun dışına taşmaz ve başa dönüşü görünmez', () => {
  let once = null; for (let z = 0; z < 40; z += 0.05) { const { dk } = panoYeri(3, z, 8); assert.ok(dk[0] >= 0 && dk[0] + dk[2] <= 1 && dk[1] >= 0 && dk[1] + dk[3] <= 1); if (once !== null) { const f = (dk[0] - once + 0.5) % 0.5; assert.ok(f > 0 && f < 0.02, `${z}: ${f}`); } once = dk[0]; }
});
