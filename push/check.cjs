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
    assert.equal(calls.filter(x => x === 'fcm.googleapis.com').length, 3);
  } finally { await mf.dispose(); }
});
