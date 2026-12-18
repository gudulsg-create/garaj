import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sesiHazirla, kasaSesi } from '../../src/platform/kasa-sesi.js';

test('Kasa sesi sadece yeni galibiyette ve bir defa çalar', (t) => {
  const handlers = {};
  let notes = 0;
  const param = { setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} };
  globalThis.document = { addEventListener(k, fn) { handlers[k] = fn; } };
  globalThis.window = { AudioContext: class {
    state = 'running';
    currentTime = 0;
    createGain() { return { gain: param, connect() {} }; }
    createOscillator() { return { frequency: param, connect() {}, start() { notes++; }, stop() {} }; }
  } };
  t.after(() => { delete globalThis.window; delete globalThis.document; });
  sesiHazirla();
  handlers.touchend();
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
