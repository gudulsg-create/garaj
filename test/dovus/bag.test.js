import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hatKur } from '../../src/platform/dovus-bag.js';

const bekle = () => new Promise((r) => { setImmediate(r); });
/** Sahte sunucu ve sahte doğrudan kanal. */
async function kur(t) {
  t.mock.timers.enable({ apis: ['Date'], now: 1e6 }); const yazilan = []; let duy; const kanal = { readyState: 'open', bufferedAmount: 0, giden: [], send(m) { this.giden.push(m); }, close() {} };
  globalThis.RTCPeerConnection = class { constructor() { this.iceGatheringState = 'complete'; this.localDescription = { sdp: 'x' }; } createDataChannel() { return kanal; } async createOffer() { return {}; } async setLocalDescription() {} close() {} };
  const gelen = []; const hat = hatKur({ yol: 'y', ben: 'a', karsi: 'b', kuran: true, ilk: {}, al: (p) => gelen.push(p), tanit() {}, sunucu: { dinle: async (_, f) => { duy = f; return () => {}; }, guncelle: async (_, v) => { yazilan.push(v); } } });
  await bekle(); duy({ h: { o: 1 }, t: 1 }); await bekle(); kanal.onopen(); yazilan.length = 0; t.after(() => { hat.kapat(); delete globalThis.RTCPeerConnection; });
  const sur = async (ms, konus) => { for (let i = 0; i < ms / 20; i++) { t.mock.timers.tick(20); if (konus) kanal.onmessage({ data: JSON.stringify(konus) }); hat.gonder(() => ({ k: i })); if (i % 5 === 0) await bekle(); } await bekle(); };
  return { hat, kanal, yazilan, gelen, sur, paket: () => yazilan.filter((v) => typeof v.p === 'string').length };
}
test('doğrudan hat konuşurken sunucuya paket yazılmaz', async (t) => { const x = await kur(t); await x.sur(2000, { k: 1 }); assert.equal(x.paket(), 0); assert.ok(x.kanal.giden.length > 90); });
test('doğrudan hat susunca yarım saniyede sunucudan sürer, konuşunca geri döner', async (t) => {
  const x = await kur(t); await x.sur(400, { k: 1 }); await x.sur(480); assert.equal(x.paket(), 0); await x.sur(500); assert.ok(x.paket() >= 5, `${x.paket()} paket`); assert.ok(JSON.parse(x.yazilan.find((v) => v.p).p).y, 'karşıya da sunucudan yolla der');
  await x.sur(200, { k: 2 }); const n = x.paket(); await x.sur(1000, { k: 3 }); assert.equal(x.paket(), n);
});
test('karşı taraf beni duymuyorsa paketlerim sunucudan da gider', async (t) => { const x = await kur(t); await x.sur(1000, { k: 1, y: 1 }); assert.ok(x.paket() >= 5); });
