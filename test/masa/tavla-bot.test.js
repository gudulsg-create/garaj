// Tavla botu yolları ortak bellekle arar; bellek yalnız hızı değiştirir, seçilen hamleyi değiştirmez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tavlaKur, tavlaAra, tavlaUygula } from '../../src/masa/tavla.js';
import { tavlaHamle } from '../../src/masa/bot-zeka.js';

const rast = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
test('tavla botu ortak bellekle ve belleksiz aynı hamleyi seçer', () => {
  let hamle = 0; let cift = 0;
  for (let no = 0; no < 4; no++) {
    let z = 1797000000000 + no * 7919; let s = tavlaKur(`bellek${no}`, z);
    for (let i = 0; i < 400 && !s.bitti; i++) {
      const yollar = []; const bellek = new Map(); const ortak = tavlaHamle(s, rast(i + 1), (yol) => { const a = tavlaAra(s, yol, bellek); if (yollar.length < 40) yollar.push([yol, a]); return a; });
      assert.equal(tavlaHamle(s, rast(i + 1)), ortak); assert.equal(tavlaHamle(s, rast(i + 1), (yol) => tavlaAra(s, yol)), ortak, `oyun ${no} hamle ${i}`);
      for (const [yol, a] of yollar) assert.deepEqual(a, tavlaAra(s, yol));
      hamle++; cift += s.zar[0] === s.zar[1]; z += 5000; s = tavlaUygula(s, ortak, z);
    }
    assert.ok(s.bitti, `oyun ${no} bitti`);
  }
  assert.ok(hamle > 100 && cift > 10, `${hamle} hamle, ${cift} çift zar`);
});
