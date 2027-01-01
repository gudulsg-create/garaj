// Yerel Worker testi. Gerçek üyeye, Firebase'e veya telefona istek göndermez.
const { Miniflare, convertV4MiniflareOptions } = require('miniflare');
const { buildSync } = require('esbuild');
const { randomBytes, createECDH } = require('node:crypto');
const assert = require('node:assert/strict');
const { test } = require('node:test');

test('Üyeliği doğrular ve şifreli deneme bildirimi gönderir', async () => {
  const script = buildSync({ entryPoints: ['worker.mjs'], bundle: true, format: 'esm',
    external: ['cloudflare:workers'], write: false }).outputFiles[0].text;
  const calls = [];
  const mf = new Miniflare(convertV4MiniflareOptions({ workers: [{
    name: 'garaj', modules: [{ type: 'ESModule', path: 'worker.mjs', contents: script }],
    compatibilityDate: '2026-02-01',
    durableObjects: { PUSH: { className: 'Garaj', useSQLite: true }, SES: { className: 'Ses', useSQLite: true } },
    outboundService: async req => {
      calls.push(new URL(req.url).hostname);
      if (req.method === 'POST') assert.equal(req.headers.get('content-encoding'), 'aes128gcm');
      return new Response(JSON.stringify('deneme'));
    },
  }] }));
  try {
    const headers = { Origin: 'https://gudulsg-create.github.io', Authorization: 'Bearer demo', 'Content-Type': 'application/json' };
    const sub = { endpoint: 'https://fcm.googleapis.com/fcm/send/example', keys: {
      auth: randomBytes(16).toString('base64url'), p256dh: createECDH('prime256v1').generateKeys('base64url'),
    } };
    const r = await mf.dispatchFetch('https://test.local/', { headers, method: 'POST',
      body: JSON.stringify({ type: 'subscribe', uid: 'user', sub }) });
    assert.equal(r.status, 200);
    assert.deepEqual(calls, ['garaj-oyun-default-rtdb.europe-west1.firebasedatabase.app', 'fcm.googleapis.com']);
    // Hayırlı cumalar: aynı saat iki kez tetiklense de bir kez gider, sonraki saatte yine gider.
    const w = await mf.getWorker('garaj'); const saat = Date.parse('2026-12-25T14:00:00Z');
    for (const t of [saat, saat, saat + 7 * 86400000]) await w.scheduled({ cron: '0 8,14 * * FRI', scheduledTime: new Date(t) });
    const giden = () => calls.filter(x => x === 'fcm.googleapis.com').length; assert.equal(giden(), 3);
    // Lig antrenmanı: planın geçerli gününde, seçilen saatte bir kez gider; sezon bitince susar.
    const iste = b => mf.dispatchFetch('https://test.local/', { headers, method: 'POST', body: JSON.stringify({ type: 'antrenman', uid: 'user', ...b }) });
    const g = Date.parse('2027-01-03T21:00:00Z'); const S = 3600000; const son = g + 3 * 24 * S; // 4 Ocak 00.00 Türkiye
    for (const k of [{ plan: [], son }, { plan: [{ z: g, h: [7, 11, 14] }], son }, { plan: [{ z: g, h: [8, 11] }], son }, { plan: [{ z: g, h: [8, 11, 14] }] }]) assert.equal((await iste(k)).status, 400);
    assert.equal((await iste({ uid: 'baska', plan: [{ z: g, h: [8, 11, 14] }], son })).status, 404, 'bildirimi kapalı cihaz');
    assert.equal((await iste({ plan: [{ z: g + 24 * S, h: [9, 12, 15] }, { z: g, h: [8, 11, 14] }], son })).status, 200);
    const calis = async z => { const n = giden(); await w.scheduled({ cron: '0 5-15 * * *', scheduledTime: new Date(z) }); return giden() - n; };
    assert.deepEqual([await calis(g - 13 * S), await calis(g + 8 * S), await calis(g + 8 * S), await calis(g + 9 * S), await calis(g + 11 * S), await calis(g + 32 * S), await calis(g + 33 * S)], [0, 1, 0, 0, 1, 0, 1]);
    assert.equal((await mf.dispatchFetch('https://test.local/', { headers, method: 'POST', body: JSON.stringify({ type: 'subscribe', uid: 'user', sub }) })).status, 200); assert.equal(await calis(son - 24 * S + 12 * S), 1, 'yeniden abonelik planı silmez'); assert.equal(await calis(son + 9 * S), 0);
  } finally { await mf.dispose(); }
});
