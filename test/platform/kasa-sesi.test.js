import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sesiHazirla, kasaSesi, zarSesi } from '../../src/platform/kasa-sesi.js';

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
