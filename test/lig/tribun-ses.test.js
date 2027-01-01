import { test } from 'node:test'; import assert from 'node:assert/strict';
import { ortamSesi, olaySesi, dikissiz, tribunSesKur } from '../../src/oyunlar/lig/tribun-ses.js';
const D = (o = {}) => ({ mot: 50, yemek: 0, bilet: 0, ates: 0, dolu: 0.8, cosku: 0.3, ...o }); const K = (o = {}) => ({ acilis: false, yeni: [], tekrar: false, atak: false, kor: null, ad: null, dk: 5, ...o });
const top = (x) => x.ugultu + x.cosku + x.davul;
test('ses stat büyüdükçe ve taraftar coştukça yükselir', () => {
  const [a, b, c] = [1, 2, 3].map((n) => top(ortamSesi(K(), D(), n))); assert.ok(a > 0 && a < b && b < c);
  assert.ok(top(ortamSesi(K(), D({ cosku: 0.9 }), 2)) > b);
});
test('davul yalnız destek alan ya da çok coşkulu tribünde çalar, koreografide güçlenir', () => {
  assert.equal(ortamSesi(K(), D(), 3).davul, 0); const y = ortamSesi(K(), D({ yemek: 1 }), 3).davul; assert.ok(y > 0); assert.ok(ortamSesi(K({ kor: { davul: true } }), D({ yemek: 1 }), 3).davul > y); assert.ok(ortamSesi(K(), D({ cosku: 0.8 }), 3).davul > 0);
});
test('ev sahibi atağında tribün yükselir, deplasman atağında o kadar yükselmez', () => {
  const s = ortamSesi(K(), D(), 2).cosku; const e = ortamSesi(K({ atak: true, ad: { t: 0 } }), D(), 2).cosku; const d = ortamSesi(K({ atak: true, ad: { t: 1 } }), D(), 2).cosku; assert.ok(e > d && d >= s);
});
test('olaylar: ev golü patlama, deplasman golü uzaktan ve suskunluk, kaçan topa "ooo", fauller düdük', () => {
  const e = olaySesi({ tur: 'gol', t: 0 }, D()); const d = olaySesi({ tur: 'gol', t: 1 }, D()); assert.equal(e.l[0].ad, 'gol'); assert.ok(d.l[0].uzak && d.l[0].g < e.l[0].g / 3 && d.sus > 0 && !e.sus);
  for (const t of ['kurtaris', 'direk', 'kacti']) { const a = olaySesi({ tur: t, t: 0 }, D()); const b = olaySesi({ tur: t, t: 1 }, D()); assert.equal(a.l[0].ad, 'ooo'); assert.ok(b.l[0].g < a.l[0].g); }
  for (const t of ['sari', 'ikinci', 'kirmizi', 'sakat']) assert.equal(olaySesi({ tur: t, t: 0 }, D()).l[0].ad, 'duduk'); assert.deepEqual(olaySesi({ tur: 'degis', t: 0 }, D()).l, []);
});
test('tarafsız sahada iki takımın golü de aynı kutlanır', () => { const d = D({ notr: 1 }); assert.deepEqual(olaySesi({ tur: 'gol', t: 1 }, d), olaySesi({ tur: 'gol', t: 0 }, d)); });
test('döngünün sonu başına sıçramadan bağlanır', () => { const v = Float32Array.from({ length: 1000 }, (_, i) => i / 1000); const o = dikissiz(v, 100); assert.equal(o.length, 900); assert.ok(Math.abs(o[0] - v[900]) < 0.02); assert.ok(Math.abs(o[899] - o[0]) < 0.02); assert.equal(o[500], v[500]); });
// Sahte ses bağlamı: çalınan kaynakları ve kazançları sayar.
const sahte = () => { const cal = []; const par = (value = 0) => ({ value, setTargetAtTime(v) { this.value = v; }, setValueAtTime(v) { this.value = v; }, cancelScheduledValues() {} }); const dugum = (x = {}) => ({ connect(h) { this.h = h; return h; }, disconnect() { this.ayri = true; }, ...x });
  const c = { currentTime: 0, state: 'running', sampleRate: 100, destination: {}, createGain: () => dugum({ gain: par(1) }), createBiquadFilter: () => dugum({ frequency: par() }), createBuffer: (_, n) => ({ getChannelData: () => new Float32Array(n), copyToChannel() {}, duration: n / 100 }), createBufferSource: () => dugum({ start(t = 0) { cal.push(this); this.t = t; }, stop() { this.durdu = true; } }), decodeAudioData: async (a) => ({ ad: a, length: 400, sampleRate: 100, duration: 4, getChannelData: () => new Float32Array(400) }), resume: async () => {} }; return { c, cal }; };
const kur = (depo = {}, acik = true) => { const s = sahte(); const t = tribunSesKur({ ortam: () => ({ ctx: s.c, cikis: s.c.destination }), sesAcik: () => acik, getir: async (ad) => ad, depo: { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = v; } } }); return { ...s, t, depo }; };
const bekle = () => new Promise((r) => setTimeout(r, 5));
test('maç başlayınca döngüler çalar, düdük öter, maç kapanınca hepsi durur', async () => {
  const { t, cal } = kur(); t.basla(D({ yemek: 1 }), 3); await bekle(); assert.equal(cal.filter((x) => x.loop).length, 3); t.kare(K({ acilis: true }), false); const n = cal.length; t.kare(K(), false); assert.equal(cal.length, n + 1); t.sus(); assert.ok(cal.filter((x) => x.loop).every((x) => x.durdu));
});
test('spiker konuşurken tribün kısılır', async () => { const { t } = kur(); t.basla(D(), 2); await bekle(); t.kare(K(), false); const a = t.seviye(); t.kare(K(), true); assert.ok(t.seviye() < a && t.seviye() > 0); });
test('Tribün düğmesi kapatır ve seçim hatırlanır; Garaj sesi kapalıysa hiç çalmaz', async () => {
  const a = kur(); assert.equal(a.t.acik(), true); assert.equal(a.t.degistir(), false); assert.equal(a.depo['garaj-tribun'], '0'); a.t.basla(D(), 2); await bekle(); assert.equal(a.cal.length, 0); assert.equal(kur(a.depo).t.acik(), false);
  const b = kur({}, false); b.t.basla(D(), 2); await bekle(); assert.equal(b.cal.length, 0);
});
test('ses dosyası gelmezse maç sessiz sürer, hata çıkmaz', async () => { const s = sahte(); const t = tribunSesKur({ ortam: () => ({ ctx: s.c, cikis: {} }), sesAcik: () => true, getir: async () => { throw new Error('404'); }, depo: { getItem: () => null, setItem() {} } }); t.basla(D(), 1); await bekle(); t.kare(K({ yeni: [{ tur: 'gol', t: 0 }] }), false); t.sus(); assert.equal(s.cal.length, 0); });
test('indirme bitmeden maç kapanırsa ses sonradan başlamaz', async () => { const { t, cal } = kur(); t.basla(D(), 2); t.sus(); await bekle(); assert.equal(cal.length, 0); });
test('son düdükten sonra ses kendiliğinden söner; ekran kapanınca kısılır, dönünce açılır', async () => {
  const { t, cal } = kur(); t.basla(D(), 2); await bekle(); t.kare(K(), false); t.kis(0); assert.equal(t.seviye(), 0); t.kare(K(), false); assert.ok(t.seviye() > 0.5); const n = cal.length; t.bitis(0); assert.equal(cal.length, n + 4); assert.equal(t.seviye(), 0); const m = cal.length; t.kare(K({ yeni: [{ tur: 'gol', t: 0 }] }), false); assert.equal(cal.length, m); t.sus();
});
test('maç durdurulunca sonradan gelen kare sesi geri açmaz, devam edince açılır', async () => { const { t } = kur(); t.basla(D(), 2); await bekle(); t.kare(K(), false); t.dur(true); t.kare(K(), false); assert.equal(t.seviye(), 0.15); t.dur(false); t.kare(K(), false); assert.ok(t.seviye() > 0.5); });
