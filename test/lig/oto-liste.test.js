import test from 'node:test';
import assert from 'node:assert/strict';
import { otoListe, listeEksigi, kulupDagit } from '../../src/oyunlar/lig/grup.js';
import { KULUPLER, LIG_N } from '../../src/oyunlar/lig/kadro.js';
import { KULUP_BILGI } from '../../src/oyunlar/lig/sezon.js';

const idler = (l) => l.map((i) => KULUPLER[i].id).join(',');
const guclu = KULUP_BILGI.map((_, i) => i).sort((a, b) => KULUP_BILGI[a].sira - KULUP_BILGI[b].sira);

test('otomatik liste seçim sırası kadar kulüp yazar, en güçlüden başlar', () => {
  for (const yer of [1, 5, 17]) assert.deepEqual(otoListe(yer), guclu.slice(0, yer));
});
test('öndeki herkes listedeki kulüpleri alsa bile biri kesin kalır', () => {
  const sira = Array.from({ length: 17 }, (_, i) => `u${i}`);
  sira.forEach((ben, i) => { const l = otoListe(i + 1); const tercih = Object.fromEntries(sira.map((u) => [u, idler(guclu)])); tercih[ben] = idler(l); assert.ok(l.includes(kulupDagit(sira, tercih)[ben]), ben); });
});
test('elle seçilenler başta ve kendi sırasında kalır', () => {
  const son = guclu.at(-1); const l = otoListe(4, [son, guclu[1]]); assert.deepEqual(l, [son, guclu[1], guclu[0], guclu[2]]);
  const uzun = guclu.slice(0, 6); assert.deepEqual(otoListe(2, uzun), uzun);
});
test('kulüpten çok üye varsa bütün kulüpler yazılır; sırada olmayana liste çıkmaz', () => {
  const l = otoListe(LIG_N + 3); assert.equal(l.length, LIG_N); assert.equal(new Set(l).size, LIG_N); assert.deepEqual(otoListe(0), []);
});
test('garanti için eksik kulüp sayısı', () => { assert.equal(listeEksigi(5, []), 5); assert.equal(listeEksigi(5, [1, 2, 3]), 2); assert.equal(listeEksigi(5, otoListe(5)), 0); assert.equal(listeEksigi(30, []), LIG_N); });
