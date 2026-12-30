import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spikerKur, sesSec, sesListesi, soyAd, olaySozu } from '../../src/oyunlar/lig/spiker.js';
import { KULUPLER } from '../../src/oyunlar/lig/kadro.js';

const m = { h: 3, e: 0, d: 1, hakem: 'Deneme Hakem', t: [{ tarz: 'pas' }, { tarz: 'kontra' }], son: 93 };
function kur({ sesler = [{ lang: 'tr-TR', name: 'Yelda' }], depo = {} } = {}) {
  let an = 0; const soz = []; const perde = []; let iptal = 0; const kuyruk = [];
  const motor = { getVoices: () => sesler, speak: (u) => { soz.push(u.text); perde.push(u.pitch); kuyruk.push(u); }, cancel: () => { iptal++; kuyruk.length = 0; } };
  class Soz { constructor(t) { this.text = t; } }
  const s = spikerKur({ motor, Soz, simdi: () => an, depo: { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = v; } } });
  return { s, soz, perde, depo, iptal: () => iptal, ilerle: (ms) => { an += ms; }, ilk: () => kuyruk.shift().onend(), bitir: () => { while (kuyruk.length) kuyruk.shift().onend?.(); } };
}
const kare = (x) => ({ acilis: false, dk: 10, yeni: [], tekrar: false, ad: null, kam: null, ...x });

test('Türkçe ses yoksa susar, liste boşsa dener, erkek ses öndedir', () => {
  assert.equal(sesSec([{ lang: 'en-US', name: 'David' }]), null); assert.equal(sesSec([]), undefined);
  assert.equal(sesSec([{ lang: 'tr-TR', name: 'Yelda' }, { lang: 'tr_TR', name: 'Microsoft Tolga' }]).name, 'Microsoft Tolga');
  const k = kur({ sesler: [{ lang: 'en-US', name: 'David' }] }); k.s.basla(m); assert.equal(k.soz.length, 0); assert.equal(k.s.var(), false);
});
test('okunan adda kısaltma noktası yok', () => { for (const k of KULUPLER) for (const o of k.oyuncular) assert.doesNotMatch(soyAd(o.ad), /\.|undefined/); });
test('her olayın cümlesi eksiksiz', () => {
  for (const tur of ['gol', 'penalti', 'kurtaris', 'direk', 'kacti', 'sari', 'ikinci', 'kirmizi', 'sakat', 'eksik', 'degis']) for (const t of [0, 1]) for (let dk = 1; dk < 12; dk++) for (const o2 of [3, undefined]) {
    const l = olaySozu(m, { dk, t, tur, o: 2, o2 }, [1, 0]); assert.ok(l.length); for (const c of l) assert.doesNotMatch(c, /[{}]|undefined|null/);
  }
});
test('gol süren sözü keser, gol adı ve skor okunur', () => {
  const k = kur(); k.s.basla(m); assert.match(k.soz[0], new RegExp(KULUPLER[0].ad)); const n = k.iptal();
  k.s.kare(kare({ yeni: [{ dk: 10, t: 0, tur: 'gol', o: 5 }] }), { m, sk: [1, 0] });
  assert.equal(k.iptal(), n + 1); assert.match(k.soz[3], /^Go{4,}l!$/); assert.equal(k.soz[4], `${soyAd(KULUPLER[0].oyuncular[5].ad)}!`); assert.ok(k.perde[1] > 1.3 && k.perde[2] > k.perde[1] && k.perde[3] > k.perde[2]); assert.ok(k.perde.at(-1) < 1.2); assert.ok(k.soz.at(-1).includes(`${KULUPLER[0].ad} 1, ${KULUPLER[1].ad} 0`));
});
test('gol anlatılırken gelen kart sırasını bekler, bayatlayan söylenmez', () => {
  const olay = (k) => { k.s.kare(kare({ yeni: [{ dk: 10, t: 0, tur: 'gol', o: 5 }] }), { m, sk: [1, 0] }); const n = k.soz.length; k.s.kare(kare({ yeni: [{ dk: 11, t: 1, tur: 'sari', o: 4 }] }), { m, sk: [1, 0] }); assert.equal(k.soz.length, n); return n; };
  const a = kur(); const n = olay(a); a.ilerle(1500); a.bitir(); assert.equal(a.soz.length, n + 1); assert.match(a.soz.at(-1), /[Ss]arı/);
  const b = kur(); const q = olay(b); b.ilerle(9000); b.bitir(); assert.equal(b.soz.length, q);
});
test('top taşıyan araya girer ama her karede konuşmaz', () => {
  const k = kur(); for (let i = 0; i < 600; i++) { k.ilerle(16); if (i % 60 === 59) k.bitir(); k.s.kare(kare({ ad: { t: 0, i: Math.floor(i / 40) % 9 + 1 } }), { m, sk: [0, 0] }); }
  assert.ok(k.soz.length >= 3 && k.soz.length <= 9, String(k.soz.length));
});
test('özet hızında yalnız olaylar okunur', () => { const k = kur(); for (let i = 0; i < 300; i++) { k.ilerle(16); k.s.kare(kare({ ad: { t: 0, i: i % 9 + 1 } }), { m, sk: [0, 0], ozet: true }); } assert.equal(k.soz.length, 0); });
test('kapatınca susar ve seçim saklanır; Garaj sesi kapalıysa konuşmaz', () => {
  const k = kur(); k.s.basla(m); k.s.degistir(); assert.equal(k.s.acik(), false); assert.equal(k.depo['garaj-spiker'], '0'); const n = k.soz.length; k.s.bitis(m, [0, 0]); assert.equal(k.soz.length, n);
  const s = kur({ depo: { 'garaj-ses': '0' } }); s.s.basla(m); assert.equal(s.soz.length, 0); s.s.degistir(); s.s.basla(m); assert.equal(s.soz.length, 1); assert.equal(s.depo['garaj-spiker'], undefined);
});
test('bitiş olayı söylenmeyen cihazda kilitlenmez', () => { const k = kur(); k.s.basla(m); k.ilerle(20000); k.s.kare(kare({ ad: { t: 0, i: 3 } }), { m, sk: [0, 0] }); assert.equal(k.soz.length, 2); });
test('gol çığlığı bitince yeni pozisyon anlatımı kesebilir', () => {
  const k = kur(); k.s.kare(kare({ yeni: [{ dk: 10, t: 0, tur: 'gol', o: 5 }] }), { m, sk: [1, 0] }); const n = k.soz.length; k.ilerle(2000); for (let i = 0; i < 4; i++) k.ilk();
  k.s.kare(kare({ yeni: [{ dk: 12, t: 1, tur: 'direk', o: 4 }] }), { m, sk: [1, 0] }); assert.equal(k.soz.length, n + 1);
});
test('aynı ad arka arkaya söylenmez', () => {
  const k = kur(); for (let i = 0; i < 40; i++) { k.ilerle(1000); k.bitir(); k.s.kare(kare({ ad: { t: i % 2, i: i % 2 ? 0 : 3 } }), { m, sk: [0, 0] }); k.s.kare(kare({ ad: { t: 0, i: 3 } }), { m, sk: [0, 0] }); }
  const l = k.soz.filter((x) => x.split(' ').length <= 3); for (let i = 1; i < l.length; i++) assert.notEqual(l[i], l[i - 1]);
});
test('cihazdaki ses internettekinden önce gelir; geciken internet sözü iptal olur', () => {
  assert.equal(sesSec([{ lang: 'tr-TR', name: 'Ahmet Online (Natural)', localService: false }, { lang: 'tr-TR', name: 'Yelda', localService: true }]).name, 'Yelda');
  const k = kur({ sesler: [{ lang: 'tr-TR', name: 'Ahmet Online', localService: false }] }); k.s.basla(m); const n = k.iptal(); k.ilerle(2000); k.s.kare(kare({}), { m, sk: [0, 0] }); assert.equal(k.iptal(), n); k.ilerle(1000); k.s.kare(kare({}), { m, sk: [0, 0] }); assert.equal(k.iptal(), n + 1);
});
test('cihazdaki Türkçe sesler okunur adla listelenir, seçilen ses ve tarz saklanıp kullanılır', () => {
  const sesler = [{ lang: 'tr-TR', name: 'Microsoft Tolga - Turkish (Turkey)', voiceURI: 't' }, { lang: 'en-US', name: 'David', voiceURI: 'd' }, { lang: 'tr-TR', name: 'Yelda (Geliştirilmiş)', voiceURI: 'y' }, { lang: 'tr_TR', name: 'Turkish Turkey', voiceURI: 'a' }, { lang: 'tr_TR', name: 'tr-tr-x-ama-local', voiceURI: 'b' }];
  assert.deepEqual(sesListesi(sesler).map((x) => x.ad), ['Tolga', 'Yelda', 'Türkçe ses 1', 'Türkçe ses 2']); assert.equal(sesSec(sesler, 'y').name, sesler[2].name); assert.equal(sesSec(sesler, 'd').voiceURI, 't', 'Türkçe olmayan seçilemez'); assert.equal(sesSec(sesler, 'silinmis').voiceURI, 't');
  const depo = {}; const k = kur({ sesler, depo }); assert.deepEqual([k.s.secim().ses, k.s.secim().tarz], ['', 'cosku']); k.s.sesSecildi('y'); k.s.tarzSecildi('tok'); k.s.tarzSecildi('yok'); k.s.dene(); assert.match(k.soz.join(' '), /Gooooool/); assert.ok(k.perde[0] < 1.35 * 0.8);
  const y = kur({ sesler, depo }); assert.deepEqual([y.s.secim().ses, y.s.secim().tarz], ['y', 'tok']); y.s.degistir(); const n = y.soz.length; y.s.bitis(m, [0, 0]); assert.equal(y.soz.length, n); y.s.dene(); assert.ok(y.soz.length > n, 'kapalıyken de denenir');
});
