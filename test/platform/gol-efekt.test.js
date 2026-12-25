import { test } from 'node:test';
import assert from 'node:assert/strict';
import { golKarari, golGoster, golTemizle } from '../../src/platform/gol-efekt.js';
import { penalti } from '../../src/platform/yeni-ekran.js';
import { vurusAni } from '../../src/platform/penalti-stad.js';

test('İlk açılış, gizli sonuç, tekrar çizim ve eski masa verisi golü tekrarlamaz', () => {
  let once;
  const dene = (no, gizli = false, sonuc = 'gol') => {
    const karar = golKarari(once, no, sonuc, gizli);
    once = karar.gorulen;
    return karar.goster;
  };
  assert.equal(dene(6), false);
  assert.equal(dene(7, true), false);
  assert.equal(dene(7), true);
  assert.equal(dene(7), false);
  assert.equal(dene(6), false);
  assert.equal(dene(8, false, 'santra'), false);
  assert.equal(dene(9), true);
  once = undefined;
  assert.equal(dene(9), false);
});

function ekran(t, sade = true) {
  const katlar = [];
  const olay = new EventTarget();
  const eleman = () => ({
    style: { setProperty() {} }, setAttribute() {}, cocuk: [], textContent: '',
    append(x) { this.cocuk.push(x); }, remove() { this.silindi = true; },
    metin() { return this.textContent + this.cocuk.map(x => x.metin()).join(''); }
  });
  globalThis.window = new EventTarget();
  globalThis.document = Object.assign(olay, {
    createElement: eleman, querySelector: () => null,
    body: { append(x) { katlar.push(x); } }
  });
  globalThis.matchMedia = () => ({ matches: sade });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.after(() => {
    golTemizle();
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.matchMedia;
  });
  return katlar;
}

test('Sıralı penaltı vuruş anından 60 ms sonra bir kere görünür', t => {
  const katlar = ekran(t);
  let an = 100;
  t.mock.method(performance, 'now', () => an);
  const son = { i: 0, guc: 76, sonuc: 'gol' };
  const s = { mod: 'sirali', son, vur: [[son], []], skor: [1, 0], bitti: true, atis: 5 };
  const e = { s, b: 0, yerel: { stad: null }, av: () => '', ad: () => 'Can' };
  penalti.ciz(e);
  s.vur[0].push(son);
  s.skor[0]++;
  penalti.ciz(e);
  an += vurusAni(son) + 59;
  penalti.ciz(e);
  assert.equal(katlar.length, 0);
  an++;
  penalti.ciz(e);
  penalti.ciz(e);
  assert.equal(katlar.length, 1);
  assert.equal(katlar[0].metin(), 'GOL!Can2 – 0');
});

test('Sayfa gizlenince gösteri kalkar ve gizli gol tekrar oynatılmaz', t => {
  const katlar = ekran(t);
  const e = { s: { skor: [1, 0] }, b: 0, yerel: { golNo: 0 }, ad: () => 'O&#39;Neil' };
  const son = { sonuc: 'gol', i: 0 };
  golGoster(e, 1, son, false);
  assert.equal(katlar[0].metin(), "GOL!O'Neil1 – 0");
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.ok(katlar[0].silindi);
  golGoster(e, 2, son, false);
  document.hidden = false;
  golGoster(e, 2, son, false);
  assert.equal(katlar.length, 1);
});

test('Klasikte ilk gol ikinci vuruşu açıklamaz, rakip golü sönüktür', t => {
  const katlar = ekran(t, false);
  let an = 100;
  t.mock.method(performance, 'now', () => an);
  const s = { mod: 'klasik', gecmis: [], skor: [0, 0], bitti: true, atis: 5 };
  const e = { s, b: 1, yerel: { uc: null }, av: () => '', ad: i => ['Ada', 'Can'][i] };
  penalti.ciz(e);
  s.gecmis.push([{ sonuc: 'gol' }, { sonuc: 'gol' }]);
  s.skor = [1, 1];
  penalti.ciz(e);
  assert.equal(katlar.length, 0);
  an += 720;
  penalti.ciz(e);
  assert.equal(katlar[0].metin(), 'GOL!Can1 – 0');
  an += 1700;
  penalti.ciz(e);
  assert.ok(katlar[0].silindi);
  assert.equal(katlar[1].metin(), 'GOL!Ada1 – 1');
  assert.match(katlar[1].className, /gl-rakip/);
  window.dispatchEvent(new Event('pagehide'));
  assert.ok(katlar[1].silindi);
});

test('Kapak oynatması bitince kendi kalesine gol, izleyici ve hareketsiz 1200 ms', t => {
  const katlar = ekran(t);
  const e = { s: { skor: [2, 3] }, b: -1, yerel: {}, ad: i => ['Ece A', 'Ali B'][i] };
  const son = { sonuc: 'gol', gol: 1, o: 0 };
  golGoster(e, 8, son, false);
  golGoster(e, 9, son, true);
  assert.equal(katlar.length, 0);
  golGoster(e, 9, son, false);
  const [kat] = katlar;
  assert.equal(kat.metin(), 'GOL!KENDİ KALESİNE!Ece2 – 3');
  assert.equal(kat.className, 'gl-kat gl-sade');
  assert.deepEqual(kat.cocuk.map(x => x.className), ['gl-kutu']);
  t.mock.timers.tick(1199);
  assert.ok(!kat.silindi);
  t.mock.timers.tick(1);
  assert.ok(kat.silindi);
});
