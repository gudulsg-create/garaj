import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sesiHazirla, kasaSesi, zarSesi, masaSesi, dagitimSesi } from '../../src/platform/kasa-sesi.js';

test('Kasa sesi sadece yeni galibiyette ve bir defa çalar', (t) => {
  const handlers = {};
  let notes = 0; let rolls = 0; let samples;
  const param = { setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} };
  globalThis.document = { addEventListener(k, fn) { handlers[k] = fn; } };
  globalThis.window = { AudioContext: class {
    state = 'running';
    currentTime = 0;
    sampleRate = 48000;
    createBuffer(_, size) { samples = new Float32Array(size); return { getChannelData: () => samples }; }
    createBufferSource() { return { connect() {}, start() { rolls++; } }; }
    createGain() { return { gain: param, connect() {} }; }
    createOscillator() { return { frequency: param, connect() {}, start() { notes++; }, stop() {} }; }
  } };
  t.after(() => { delete globalThis.window; delete globalThis.document; });
  sesiHazirla();
  handlers.touchend();
  zarSesi();
  assert.equal(rolls, 1);
  assert.ok(samples.some(x => Math.abs(x) > 0.1));
  assert.ok(samples.every(x => Math.abs(x) < 1));
  zarSesi();
  assert.equal(rolls, 2);
  masaSesi('tas');
  assert.ok(samples.some(v => Math.abs(v) > 0.15));
  const el = { el: 1, faz: 'oyna', tahta: 0 };
  dagitimSesi('pisti', { faz: 'dagit' }, el, false);
  assert.equal(rolls, 4);
  assert.ok(samples.slice(24000).some(v => Math.abs(v) > 0.05));
  dagitimSesi('pisti', el, el, false);
  assert.equal(rolls, 4);
  dagitimSesi('poker', el, { ...el, tahta: 3 }, true);
  dagitimSesi('batak', el, el, true, 'o|1-2');
  dagitimSesi('yuzbir', { ...el, tas: [[1]] }, { ...el, tas: [[]] }, true);
  assert.equal(rolls, 7);
  kasaSesi('kayip', false);
  kasaSesi('eski', true, 30000);
  assert.equal(notes, 0);
  kasaSesi('yeni', true);
  const ilk = notes;
  assert.ok(ilk > 0);
  kasaSesi('yeni', true);
  assert.equal(notes, ilk);
  kasaSesi('ikinci', true);
  assert.equal(notes, ilk * 2);
});
