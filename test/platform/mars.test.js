import test from 'node:test';
import assert from 'node:assert/strict';
import { kapanis } from '../../src/platform/turnuva-mantik.js';
import { MARS, marsKur } from '../../src/platform/mars.js';

const aralik = { tam: [28, 34], mac: [12, 15], giris: [3, 5], zafer: [7, 10] };
for (const [bicim, [alt, ust]] of Object.entries(aralik)) {
  test(bicim + ' için süre, perde ve dört sesin yürüyüşü', () => {
    const { partiler, toplam, vurus, sure } = MARS[bicim];
    assert.ok(sure >= alt && sure <= ust && vurus > 0 && toplam * vurus <= sure);
    for (const l of Object.values(partiler)) {
      let t = 0;
      for (const [p, n, guc] of l) {
        assert.ok(p === null || (Number.isInteger(p) && p >= 28 && p <= 88));
        assert.ok(n > 0 && guc >= 0 && guc <= 1.2);
        t += n;
      }
      assert.equal(t, toplam);
    }
    const sesler = ['bas', 'tenor', 'alto', 'soprano'].map((ad) => partiler[ad].flatMap(([p, n]) => Array(n * 2).fill(p)));
    for (const [i, a] of sesler.entries()) for (const b of sesler.slice(i + 1)) {
      for (let k = 1; k < a.length; k++) {
        if (![a[k - 1], a[k], b[k - 1], b[k]].every(Boolean)) continue;
        if ((a[k] - a[k - 1]) * (b[k] - b[k - 1]) <= 0) continue;
        assert.ok((b[k] - a[k]) % 12 !== 7 || (b[k - 1] - a[k - 1]) % 12 !== 7);
      }
    }
  });
}

test('Koro dört sesle birlikte girer, maçta ilk beş saniyeye yetişir', () => {
  for (const [bicim, { partiler, vurus }] of Object.entries(MARS)) {
    const girisler = ['bas', 'tenor', 'alto', 'soprano'].map((ad) => {
      let t = 0;
      for (const [p, n, guc] of partiler[ad]) {
        if (p !== null && guc > 0) return t * vurus;
        t += n;
      }
      assert.fail(bicim + ' içinde ' + ad + ' eksik');
    });
    const [an] = girisler;
    assert.ok(girisler.every((t) => t === an));
    if (bicim === 'tam') assert.ok(an >= 10);
    else if (bicim === 'mac') assert.ok(an < 5);
    else assert.equal(an, 0);
  }
});

function sahte() {
  const kaynaklar = [];
  const deger = () => ({ setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} });
  const dugum = () => ({ connect() {}, disconnect() { this.koptu = true; }, frequency: deger(), gain: deger(), detune: deger(), Q: deger() });
  function kaynak(osilator) {
    const o = { ...dugum(), osilator, sonlar: [], start(t) { this.bas = t; }, stop(t) { this.sonlar.push(t); } };
    kaynaklar.push(o);
    return o;
  }
  return {
    kaynaklar, currentTime: 2, sampleRate: 8000, destination: dugum(),
    createGain: dugum, createBiquadFilter: dugum, createConvolver: dugum, createWaveShaper: dugum,
    createDynamicsCompressor: () => ({ ...dugum(), threshold: {}, ratio: {}, knee: {}, attack: {}, release: {} }),
    createBuffer: (n, boy) => ({ getChannelData: () => new Float32Array(boy) }),
    createOscillator: () => kaynak(true), createBufferSource: () => kaynak(false),
  };
}

test('Marş zamanlanır, biten kaynak ayrılır, durdur gelecekteki notaları da keser', () => {
  for (const bicim of Object.keys(aralik)) {
    const ctx = sahte();
    const bas = 3;
    const kayit = marsKur(ctx, ctx.destination, { bas, bicim });
    assert.equal(kayit.sure, MARS[bicim].sure);
    const olay = [];
    for (const o of ctx.kaynaklar) {
      const [bit] = o.sonlar;
      assert.ok(o.bas >= bas && bit > o.bas && bit <= bas + kayit.sure);
      if (o.osilator) olay.push([o.bas, 1], [bit, -1]);
    }
    let sayi = 0, tepe = 0;
    for (const [, fark] of olay.sort((a, b) => a[0] - b[0])) {
      sayi += fark;
      tepe = Math.max(tepe, sayi);
    }
    assert.ok(tepe > 10 && tepe <= 60);
    const ilk = ctx.kaynaklar.find((o) => o.sonlar[0] < bas + 1);
    ilk.onended();
    ctx.currentTime = bas + 1;
    kayit.durdur();
    kayit.durdur();
    for (const o of ctx.kaynaklar) {
      assert.equal(o.sonlar.length, o === ilk ? 1 : 2);
      if (o !== ilk) {
        assert.ok(o.sonlar[1] <= ctx.currentTime + 0.15);
        o.onended();
      }
      assert.ok(o.koptu);
    }
  }
});

test('Takdim yalnız yeni masada oyuncuya bir kez gösterilir', async () => {
  const gorunen = new Set();
  const depo = new Map([['garaj-ses', '0']]);
  globalThis.localStorage = { getItem: (k) => depo.get(k), setItem: (k, v) => depo.set(k, v) };
  globalThis.document = {
    body: { append(el) { gorunen.add(el); } },
    createElement() { return { remove() { gorunen.delete(this); } }; },
    addEventListener() {}, removeEventListener() {},
  };
  try {
    const { takdim } = await import('../../src/platform/toren.js');
    const m = { tur: '101-penalti-0-0', oyun: 'penalti', basla: { z: 100 } };
    const kim = [{ u: 'a' }, { u: 'b' }];
    const d = { turnuva: { 101: { penalti: Object.fromEntries(['a', 'b', 'c', 'd'].map((u) => [u, { z: 1, b: kapanis(101) }])) } } };
    const veri = { id: 't101-penalti-0-0-0', m, kim, d, uye: 'a', yas: 30, av: () => '', ad: (u) => u, oyun: 'Penaltı' };
    assert.equal(takdim({ ...veri, uye: 'izleyici' }), undefined);
    assert.equal(takdim({ ...veri, yas: 15000 }), undefined);
    assert.equal(takdim({ ...veri, d: {} }), undefined);
    const kapat = takdim(veri);
    assert.equal(gorunen.size, 1);
    const [el] = gorunen;
    assert.match(el.innerHTML, /Yarı final/);
    el.onclick();
    assert.equal(gorunen.size, 0);
    kapat();
    assert.equal(takdim(veri), undefined);
    const tekrar = takdim({ ...veri, id: 't101-penalti-0-0-1', uye: 'b' });
    assert.equal(gorunen.size, 1);
    tekrar();
    assert.equal(gorunen.size, 0);
  } finally {
    delete globalThis.document;
    delete globalThis.localStorage;
  }
});

test('Ortak anahtar kasa ve masa seslerini susturur, gizli sekmede de çalışır', async () => {
  const ctx = sahte();
  ctx.state = 'running';
  ctx.addEventListener = () => {};
  const depo = new Map([['garaj-ses', '0']]);
  let dokun;
  globalThis.window = { AudioContext: class { constructor() { return ctx; } } };
  globalThis.document = { addEventListener(ad, f) { if (ad === 'pointerdown') dokun = f; } };
  globalThis.localStorage = { getItem: (k) => depo.get(k), setItem: (k, v) => depo.set(k, v) };
  try {
    const s = await import('../../src/platform/kasa-sesi.js?ayar');
    s.sesiHazirla();
    dokun();
    assert.equal(s.sesBaglami(), ctx);
    assert.equal(s.sesAcik(), false);
    const cal = (id) => { s.kasaSesi(id, true); s.zarSesi(); s.masaSesi('kart'); };
    cal('a');
    assert.equal(ctx.kaynaklar.length, 0);
    assert.equal(s.sesDegistir(), true);
    assert.equal(depo.get('garaj-ses'), '1');
    cal('b');
    const n = ctx.kaynaklar.length;
    assert.ok(n > 2);
    assert.equal(s.sesDegistir(), false);
    assert.equal(depo.get('garaj-ses'), '0');
    cal('c');
    assert.equal(ctx.kaynaklar.length, n);
    globalThis.localStorage = { getItem() { throw Error(); }, setItem() { throw Error(); } };
    const gizli = await import('../../src/platform/kasa-sesi.js?gizli');
    assert.equal(gizli.sesAcik(), true);
    assert.equal(gizli.sesDegistir(), false);
  } finally {
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.localStorage;
  }
});
