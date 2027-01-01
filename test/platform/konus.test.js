import { test } from 'node:test';
import assert from 'node:assert/strict';

const soz = []; let iptal = 0; const depo = {};
globalThis.localStorage ??= { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = v; }, removeItem() {} };
globalThis.window ??= globalThis; globalThis.location ??= { protocol: 'https:', hash: '' };
window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } }; window.speechSynthesis = { getVoices: () => [], speak: (u) => soz.push(u), cancel: () => { iptal++; } };
const { konus, konusmaSus, uyeAdiMi } = await import('../../src/platform/insan-sesi.js'); const { coinVerisi } = await import('../../src/platform/coin.js');

test('giriş yapılmamışsa oyun duyurusunu telefon hemen okur, yenisi eskisini keser', () => {
  konus('Masumlar kazandı!'); assert.equal(soz.length, 1); assert.equal(soz[0].text, 'Masumlar kazandı!'); assert.equal(soz[0].lang, 'tr-TR'); const n = iptal; konus('Süre doldu, oylayın!'); assert.equal(iptal, n + 1); assert.equal(soz.at(-1).text, 'Süre doldu, oylayın!'); konusmaSus(); assert.equal(iptal, n + 2);
});
test('yalnız üyenin adı sesli okunabilir', () => { coinVerisi().uyeler = { u1: { ad: 'Lakap', gercekAd: 'Deneme Üye' } }; assert.equal(uyeAdiMi('Lakap'), true); assert.equal(uyeAdiMi('Deneme Üye'), true); assert.equal(uyeAdiMi('Misafir Kişi'), false); coinVerisi().uyeler = {}; });
