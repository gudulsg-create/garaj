import { test } from 'node:test'; import assert from 'node:assert/strict'; import { spikerKur } from '../../src/oyunlar/lig/spiker.js';
test('spiker konuşuyor mu: söz sürerken evet, bitince hayır', () => {
  const l = []; const motor = { getVoices: () => [{ name: 'Tolga', lang: 'tr-TR', voiceURI: 'a', localService: true }], speak: (u) => l.push(u), cancel() {} }; const sp = spikerKur({ motor, Soz: class { constructor(t) { this.text = t; } }, simdi: () => 0, depo: { getItem: () => null, setItem() {} } });
  assert.equal(sp.konusuyor(), false); sp.dene(); assert.equal(sp.konusuyor(), true); while (l.length) l.shift().onend(); assert.equal(sp.konusuyor(), false);
});
