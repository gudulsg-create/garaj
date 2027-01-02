// iPhone: spiker sessiz modda da duyulur; internet sesi gelmeyince telefonun kendi sesi konuşabilir.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const kaynak = (f) => readFileSync(new URL(`../../src/platform/${f}`, import.meta.url), 'utf8');
function ortam({ hat = true } = {}) {
  const d = {}; const soz = []; const nav = hat ? { audioSession: { type: 'auto' } } : {}; const belge = { addEventListener: (x, f) => { d[x] = f; } };
  class Soz { constructor(t) { this.text = t; } }
  globalThis.window = { navigator: nav, speechSynthesis: { speak: (u) => soz.push(u), cancel() {} }, SpeechSynthesisUtterance: Soz, AudioContext: class { state = 'running'; createGain() { return { gain: {}, connect() {} }; } addEventListener() {} resume() { return Promise.resolve(); } } };
  return { nav, soz, belge, dokun: () => d.pointerdown({ type: 'pointerdown' }), kalk: () => d.touchend({ type: 'touchend' }) };
}
const al = (n) => import(`../../src/platform/kasa-sesi.js?${n}`);
test('konuşma başlarken ses hattı medya olur, sessiz mod spikeri susturmaz', async (t) => { t.after(() => { delete globalThis.window; }); const o = ortam(); const m = await al('a'); m.konusmaHatti(); assert.equal(o.nav.audioSession.type, 'playback'); });
test('mikrofon açıkken hat telefona bırakılır, kapanınca konuşma yine duyulur', async (t) => { t.after(() => { delete globalThis.window; }); const o = ortam(); const m = await al('b'); m.konusmaHatti(); m.mikrofonHatti('oda', true); assert.equal(o.nav.audioSession.type, 'auto'); m.konusmaHatti(); assert.equal(o.nav.audioSession.type, 'auto'); m.mikrofonHatti('oda', false); m.konusmaHatti(); assert.equal(o.nav.audioSession.type, 'playback'); });
test('ses hattı ayarı olmayan tarayıcıda hata çıkmaz', async (t) => { t.after(() => { delete globalThis.window; }); ortam({ hat: false }); const m = await al('c'); m.konusmaHatti(); m.mikrofonHatti('oda', true); m.mikrofonHatti('oda', false); });
test('telefonun kendi sesi ilk dokunuşta bir kez, duyulmadan açılır', async (t) => { t.after(() => { delete globalThis.window; }); const o = ortam(); const m = await al('d'); m.sesiHazirla(o.belge); assert.equal(o.soz.length, 0); o.dokun(); assert.equal(o.soz.length, 0); o.kalk(); o.kalk(); assert.equal(o.soz.length, 1); assert.equal(o.soz[0].volume, 0); });
test('konuşma ve mikrofon yerleri hattı ayarlar', () => { assert.match(kaynak('insan-sesi.js'), /konusmaHatti\(\)/); for (const f of ['ses.js', 'konusma.js']) { assert.match(kaynak(f), /mikrofonHatti\('\w+', true\)[\s\S]*getUserMedia/); assert.match(kaynak(f), /mikrofonHatti\('\w+', false\)/); } });
