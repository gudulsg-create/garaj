import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { efekt, palet } from '../../src/platform/efekt.js';
import { gorsel } from '../../src/platform/efekt-gorsel.js';
import { penaltiSirali } from '../../src/platform/penalti-ekran.js';
import { vurusAni } from '../../src/platform/penalti-stad.js';
import { sesiHazirla, sesBaglami, sesCikisi, sesDegistir } from '../../src/platform/kasa-sesi.js';

test('Kaynaklarda kullanılan her efekt palette var', () => {
  const kok = join(import.meta.dirname,'../../src');
  let adet = 0;
  for (const yol of readdirSync(kok,{recursive:true}).filter(f => f.endsWith('.js'))) {
    const kod = readFileSync(join(kok,yol),'utf8');
    for (const [,ad] of kod.matchAll(/\befekt\s*\(\s*['"]([^'"]+)['"]/g)) {
      assert.ok(Object.hasOwn(palet,ad), yol + ' ' + ad);
      adet++;
    }
  }
  assert.ok(adet > 60);
});

test('Palet tek çıkışı kullanır, kaynaklar durur, sessizlik ve sınırlar korunur', t => {
  const olay = {};
  const liste = [];
  globalThis.document = { addEventListener(k,f) { olay[k] = f; } };
  globalThis.window = { AudioContext: class {
    state = 'running';
    sampleRate = 44100;
    currentTime = 0;
    createGain() { return { gain:{}, connect() {} }; }
    createBuffer(_,n,hz) {
      const veri = new Float32Array(n);
      return { duration:n/hz, getChannelData:() => veri };
    }
    createBufferSource() {
      const k = { playbackRate:{}, connect(x) { this.hedef = x; },
        start(an) { this.bas = an; }, stop(an) { this.son = an; },
        disconnect() { this.kapali = true; } };
      liste.push(k);
      return k;
    }
  } };
  t.after(() => { delete globalThis.document; delete globalThis.window; });
  sesiHazirla();
  olay.pointerdown();
  const ctx = sesBaglami();
  sesDegistir();
  for (const ad of Object.keys(palet)) efekt(ad);
  assert.equal(liste.length,0);
  sesDegistir();
  for (const ad of Object.keys(palet)) {
    ctx.currentTime += 3;
    efekt(ad);
    assert.equal(liste.length,1,ad);
    const k = liste.pop();
    assert.equal(k.hedef,sesCikisi());
    assert.equal(k.bas,ctx.currentTime);
    assert.ok(k.son > k.bas && k.son-k.bas < 2,ad);
    const d = k.buffer.getChannelData(0);
    assert.ok(d.every(Number.isFinite) && d.some(v => Math.abs(v) > .01),ad);
    k.onended();
    assert.ok(k.kapali);
  }
  ctx.currentTime += 3;
  const an = ctx.currentTime;
  for (const sure of [0,.039,.04,.079,.08]) efekt('kart',{an:an+sure});
  assert.equal(liste.length,3);
  for (const ad of Object.keys(palet)) efekt(ad);
  assert.equal(liste.length,24);
  liste.shift().onended();
  efekt('kart',{an:an+.2});
  assert.equal(liste.length,24);
  for (const k of liste.splice(0)) k.onended();

  // Eski vuruş ve tekrar çizim sessiz kalır.
  for (const sonuc of ['gol','kurtardi','aut']) {
    ctx.currentTime += 10;
    const son = { i:0, guc:76, sonuc };
    const s = { son, vur:[[son],[]], skor:[0,0], bitti:true, atis:5 };
    const e = { s, b:0, av:() => '', yerel:{ stad:null } };
    const ciz = () => penaltiSirali.ciz(e,() => '');
    ciz();
    assert.equal(liste.length,0);
    s.vur[0].push(son);
    ciz();
    ciz();
    assert.equal(liste.length,sonuc === 'aut' ? 6 : 7);
    const bas = liste[0].bas - .065;
    assert.ok(Math.abs(liste[4].bas-bas-.620) < .0001);
    for (const k of liste.slice(5)) assert.ok(Math.abs(k.bas-bas-vurusAni(son)/1000) < .0001);
    for (const k of liste.splice(0)) k.onended();
  }
});

test('Tuval 140 parçayla sınırlı, geçici ve hareket azaltıldığında kapalı', t => {
  let azalt = true;
  let tuval, kare;
  const c = new Proxy({}, { get:() => () => {} });
  Object.assign(globalThis,{
    innerWidth:360, innerHeight:640, matchMedia:() => ({matches:azalt}),
    requestAnimationFrame(f) { kare = f; return 1; },
    document:{
      body:{ append(x) { tuval = x; } },
      createElement() { return { style:{}, setAttribute(){}, getContext:() => c, remove() { tuval = null; } }; }
    }
  });
  t.after(() => { for (const k of ['innerWidth','innerHeight','matchMedia','requestAnimationFrame','document']) delete globalThis[k]; });
  gorsel('konfeti');
  assert.equal(tuval,undefined);
  azalt = false;
  for (const ad of ['coin','yildiz','toz','kivilcim','konfeti']) gorsel(ad);
  assert.equal(gorsel('konfeti'),140);
  assert.match(tuval.style.cssText,/pointer-events:none/);
  const bas = performance.now();
  for (let i=1; i<40 && tuval; i++) kare(bas+50*i);
  assert.equal(tuval,null);
});
