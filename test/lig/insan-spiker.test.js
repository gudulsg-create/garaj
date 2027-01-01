import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spikerKur, sesSec, sesListesi, olaySozu } from '../../src/oyunlar/lig/spiker.js';
import { haberSesi, haberTonu } from '../../src/oyunlar/lig/haber-ses.js';
import { yayinKur, sayfalar } from '../../src/oyunlar/lig/ui-bulten.js';
import { haberler } from '../../src/oyunlar/lig/haber.js';
import { yeniSezon, haftaOyna } from '../../src/oyunlar/lig/sezon.js';
import { INSAN_SESLERI, insanTonu } from '../../src/platform/insan-sesi-mantik.js';

const TELEFON = [{ lang: 'tr-TR', name: 'Yelda', voiceURI: 'y', localService: true }, { lang: 'tr-TR', name: 'Microsoft Tolga', voiceURI: 't', localService: true }]; const HEPSI = [...TELEFON, ...INSAN_SESLERI];
function kur(depo = {}) {
  const soz = []; const hazir = []; const motor = { getVoices: () => HEPSI, speak: (u) => soz.push(u), cancel() {}, hazirla: (l) => hazir.push(l) }; class Soz { constructor(t) { this.text = t; } }
  return { soz, hazir, motor, Soz, depo: { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = v; } } };
}
const s = yeniSezon(2, 'insan', 1); for (let i = 0; i < 3; i++) haftaOyna(s); const m = s.sonMac;
const kare = (x) => ({ acilis: false, dk: 0, yeni: [], tekrar: false, ad: null, kam: null, ...x });

test('maçı Yusuf, haberi Elif okur; telefonda seçili ses listede kalır', () => {
  assert.equal(sesSec(HEPSI, '').name, 'Yusuf'); assert.equal(sesSec(HEPSI, 't').name, 'Microsoft Tolga'); assert.equal(haberSesi(HEPSI).name, 'Elif'); assert.equal(haberSesi(HEPSI, true).name, 'Elif'); assert.ok(sesListesi(HEPSI).some((x) => x.ad === 'Yusuf'));
  const k = kur({ 'garaj-spiker-ses': 't' }); spikerKur({ ...k, simdi: () => 0 }).basla(m); assert.equal(k.soz[0].voice.name, 'Yusuf', 'robot seslerden yapılmış eski seçim insan sesini kapatmaz');
});
test('sevinç ve üzüntü insan sesinde de duyulur', () => {
  const e = haberSesi(HEPSI); const t = (d) => insanTonu(...haberTonu(e, false, 'avrupa', d)); assert.ok(t(1).p > t(0).p && t(1).h > t(0).h); assert.ok(t(-1).p < t(0).p && t(-1).h < t(0).h);
});
test('maç başında sonraki olaylar önden hazırlanır, söylenince birebir aynı söz ve tonla istenir', () => {
  const k = kur(); const sp = spikerKur({ ...k, simdi: () => 0 }); sp.basla(m); const ilk = k.hazir.at(-1); assert.ok(ilk.length > 0); const x = m.olay[0]; const sk = [0, 0]; if (x.tur === 'gol' || x.tur === 'penalti') sk[x.t]++;
  const l = olaySozu(m, x, sk); l.forEach((c, i) => assert.equal(ilk[i].text, c)); const n = k.soz.length; sp.kare(kare({ dk: x.dk, yeni: [x] }), { m, sk });
  const oz = (u) => [u.text, u.voice.name, u.rate, u.pitch]; assert.deepEqual(k.soz.slice(n).map(oz), ilk.slice(0, l.length).map(oz));
  const once = k.hazir.length; sp.kare(kare({ dk: x.dk }), { m, sk }); assert.equal(k.hazir.length, once, 'her karede yeniden hazırlanmaz'); assert.ok(!k.hazir.at(-1).some((u) => u.text === l.at(-1) && m.olay.filter((y) => y.dk === x.dk).length === 1 && l.length > 3), 'geçen olay yeniden hazırlanmaz');
  sp.kare(kare({ dk: m.olay.at(-1).dk }), { m, sk: m.skor }); assert.ok(k.hazir.at(-1).some((u) => u.text === 'Son düdük!'), 'bitiş de hazırlanır');
});
test('spiker kapalıysa hiçbir söz hazırlanmaz', () => { const k = kur({ 'garaj-spiker': '0' }); spikerKur({ ...k, simdi: () => 0 }).basla(m); assert.equal(k.hazir.length, 0); });
test('bülten sayfanın kalanını ve sonraki sayfayı önden hazırlar; sessizken istemez', () => {
  const k = kur(); const y = yayinKur({ motor: k.motor, Soz: k.Soz, sonra: () => 0 }); const l = haberler(s); y.kur(l); assert.equal(k.hazir.length, 0); y.sesDegis(); assert.equal(k.soz[0].voice.name, 'Elif'); const h = k.hazir.at(-1); assert.ok(h.length >= 1); assert.ok(h.every((u) => u.voice.name === 'Elif' && u.text)); assert.ok(h.every((u) => u.text !== k.soz[0].text)); assert.ok(sayfalar(l).length > 1);
});
test('haber sesi yoksa haberi maç spikeri değil telefonun sesi okur', () => { const l = HEPSI.filter((v) => v.insan !== 'elif'); assert.equal(haberSesi(l).name, 'Yelda'); assert.equal(haberSesi(l.filter((v) => v.insan)), null); });
