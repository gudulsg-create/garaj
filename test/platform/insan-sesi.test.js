import { test } from 'node:test';
import assert from 'node:assert/strict';
import { insanTonu, insanMotoru } from '../../src/platform/insan-sesi-mantik.js';

const bekle = () => new Promise((r) => setImmediate(r));
function kur({ uye = true, yanit = () => 'klip' } = {}) {
  const istek = []; const calan = []; const cihazda = []; let an = 0; let iptal = 0; const sayac = [];
  class Cihaz { constructor(t) { this.text = t; } }
  const cihaz = { getVoices: () => [{ name: 'Yelda', lang: 'tr-TR', voiceURI: 'y', localService: true }], speak: (u) => cihazda.push(u), cancel: () => { iptal++; } };
  const m = insanMotoru({ cihaz, Cihaz, hazir: () => uye, simdi: () => an, sonra: (f, ms) => { const x = { f, z: an + ms }; sayac.push(x); return x; }, birak: (x) => { const i = sayac.indexOf(x); if (i >= 0) sayac.splice(i, 1); },
    getir: async (x) => { istek.push(x); const r = await yanit(x, istek.length); if (r instanceof Error) throw r; return r; }, cal: (klip, bitti) => { const c = { klip, bitti, durdu: false, dur: () => { c.durdu = true; }, sure: 2 }; calan.push(c); return c; } });
  const soz = (t, ses = 'yusuf', ek = {}) => { const u = new m.Soz(t); u.voice = m.motor.getVoices().find((v) => v.insan === ses) ?? null; u.rate = 1; u.pitch = 1; u.olay = []; for (const o of ['start', 'end', 'error']) u[`on${o}`] = () => u.olay.push(o); return Object.assign(u, ek); };
  const ilerle = (ms) => { an += ms; for (const x of sayac.filter((y) => y.z <= an)) { sayac.splice(sayac.indexOf(x), 1); x.f(); } };
  return { ...m, istek, calan, cihazda, soz, ilerle, iptal: () => iptal };
}
const hata = (kod) => Object.assign(new Error(kod), { kod });

test('robot için yazılmış hız ve perde insan sesinde yumuşar, yönü korunur', () => {
  assert.deepEqual(insanTonu(1, 1), { h: 0, p: 0 }); const c = insanTonu(0.8, 1.8); assert.ok(c.h < 0 && c.p > 6 && c.p <= 12); const u = insanTonu(0.84, 0.9); assert.ok(u.h < 0 && u.p < 0); assert.ok(insanTonu(1.05, 1.12).p > 0);
  for (const r of [0.5, 0.93, 1.27, 2]) for (const p of [0.5, 0.97, 1.33, 2]) { const t = insanTonu(r, p); assert.equal(Math.abs(t.h % 5), 0); assert.equal(Math.abs(t.p % 2), 0); assert.ok(Math.abs(t.h) <= 25 && Math.abs(t.p) <= 12); }
});
test('üyede insan sesleri başta gelir, üye değilse yalnız telefonun sesi kalır', () => {
  assert.deepEqual(kur().motor.getVoices().map((v) => v.name), ['Yusuf', 'Elif', 'Yelda']); assert.deepEqual(kur({ uye: false }).motor.getVoices().map((v) => v.name), ['Yelda']);
});
test('sözler sırayla çalar, başlangıç ve bitiş bildirilir, aynı söz bir kez istenir', async () => {
  const k = kur(); const a = k.soz('Gol!'); const b = k.soz('Gol!'); k.motor.speak(a); k.motor.speak(b); await bekle(); assert.deepEqual(a.olay, ['start']); assert.deepEqual(b.olay, []); assert.equal(k.calan.length, 1);
  k.calan[0].bitti(); await bekle(); assert.deepEqual(a.olay, ['start', 'end']); assert.deepEqual(b.olay, ['start']); assert.equal(k.istek.length, 1); assert.deepEqual(k.istek[0], { m: 'Gol!', s: 'yusuf', h: 0, p: 0 }); assert.equal(k.cihazda.length, 0);
});
test('susturunca çalan durur, sıradaki başlamaz, geç gelen ses çalmaz', async () => {
  const k = kur(); k.motor.speak(k.soz('a')); k.motor.speak(k.soz('b')); await bekle(); k.motor.cancel(); assert.equal(k.calan[0].durdu, true); k.calan[0].bitti(); await bekle(); assert.equal(k.calan.length, 1); assert.equal(k.iptal(), 1);
  let ver; const g = kur({ yanit: () => new Promise((r) => { ver = r; }) }); g.motor.speak(g.soz('c')); await bekle(); g.motor.cancel(); ver('klip'); await bekle(); assert.equal(g.calan.length, 0);
});
test('hak bitince ya da bağlantı kopunca söz telefonun sesiyle sürer, bir süre yeniden denenmez', async () => {
  for (const kod of ['hak', 'kapali', 'ag']) {
    const k = kur({ yanit: () => hata(kod) }); const a = k.soz('Gol!', 'yusuf', { rate: 1.2, pitch: 1.4 }); k.motor.speak(a); await bekle(); assert.equal(k.cihazda.length, 1, kod); const u = k.cihazda[0]; assert.equal(u.text, 'Gol!'); assert.equal(u.lang, 'tr-TR'); assert.equal(u.rate, 1.2); assert.equal(u.voice, undefined); u.onstart(); u.onend(); assert.deepEqual(a.olay, ['start', 'end']);
    assert.equal(k.motor.getVoices().length, 1); k.ilerle(11 * 60000); assert.equal(k.motor.getVoices().length, 3);
  }
});
test('geç kalan ses atlanır; üst üste üç kez gecikirse telefonun sesine geçilir', async () => {
  const k = kur({ yanit: () => new Promise(() => {}) }); for (let i = 0; i < 3; i++) { assert.equal(k.motor.getVoices().length, 3); const a = k.soz(`s${i}`, 'elif'); k.motor.speak(a); await bekle(); k.ilerle(4000); await bekle(); assert.deepEqual(a.olay, ['error']); } assert.equal(k.motor.getVoices().length, 1); assert.equal(k.cihazda.length, 0);
});
test('telefon sesi seçiliyse doğrudan telefon okur', async () => {
  const k = kur(); const a = k.soz('Merhaba'); a.voice = k.motor.getVoices()[2]; k.motor.speak(a); await bekle(); assert.equal(k.istek.length, 0); assert.equal(k.cihazda[0].voice.name, 'Yelda'); k.cihazda[0].onend(); assert.deepEqual(a.olay, ['end']);
});
test('hazırlık sözleri tek tek önden indirir; yenisi eskisinin yerine geçer', async () => {
  const k = kur(); const v = k.motor.getVoices()[0]; const s = (text) => ({ text, voice: v, rate: 1, pitch: 1 }); k.motor.hazirla([s('1'), s('2'), s('3')]); for (let i = 0; i < 8; i++) await bekle(); assert.deepEqual(k.istek.map((x) => x.m), ['1', '2', '3']); k.motor.speak(k.soz('2')); await bekle(); assert.equal(k.istek.length, 3);
  const d = kur(); d.motor.hazirla([s('1'), s('2')]); d.motor.hazirla([s('9')]); for (let i = 0; i < 8; i++) await bekle(); assert.deepEqual(d.istek.map((x) => x.m), ['1', '9']);
});
test('söz sürerken okunan yer bildirilir', async () => {
  const k = kur(); const yer = []; const a = k.soz('on harfli.', 'elif', { onboundary: (e) => yer.push(e.charIndex) }); k.motor.speak(a); await bekle(); k.ilerle(1000); assert.ok(yer.at(-1) >= 4 && yer.at(-1) <= 6, String(yer)); k.calan[0].bitti(); k.ilerle(1000); assert.equal(yer.length, 1);
});
test('acele söz kısa bekler, gecikmesi sesi kapatmaz; susturmak hazırlığı durdurmaz', async () => {
  const k = kur({ yanit: () => new Promise(() => {}) }); for (let i = 0; i < 4; i++) { const a = k.soz(`s${i}`, 'yusuf', { bekle: 1200 }); k.motor.speak(a); await bekle(); k.ilerle(1300); await bekle(); assert.deepEqual(a.olay, ['error']); } assert.equal(k.motor.getVoices().length, 3);
  const d = kur(); const v = d.motor.getVoices()[0]; d.motor.hazirla(['1', '2'].map((text) => ({ text, voice: v, rate: 1, pitch: 1 }))); d.motor.cancel(); for (let i = 0; i < 6; i++) await bekle(); assert.equal(d.istek.length, 2);
});
test('haber hakkı dolunca yalnız haber sesi telefona döner, maç sesi kalır', async () => {
  const k = kur({ yanit: () => hata('haber-hak') }); const a = k.soz('Haber.', 'elif'); k.motor.speak(a); await bekle(); assert.equal(k.cihazda.length, 1); assert.deepEqual(k.motor.getVoices().map((v) => v.name), ['Yusuf', 'Yelda']); k.ilerle(61 * 60000); assert.equal(k.motor.getVoices().length, 3);
});
