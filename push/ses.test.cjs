// Seslendirme ucu: yerel Worker testi. Speechify'a, Firebase'e veya telefona gerçek istek gitmez.
const { Miniflare, convertV4MiniflareOptions } = require('miniflare');
const { buildSync } = require('esbuild');
const assert = require('node:assert/strict');
const { test } = require('node:test');

const derle = () => buildSync({ entryPoints: ['worker.mjs'], bundle: true, format: 'esm', external: ['cloudflare:workers'], write: false }).outputFiles[0].text;
async function kur({ anahtar = 'deneme', uye = 'u1', yanit } = {}) {
  const giden = [];
  const mf = new Miniflare(convertV4MiniflareOptions({ workers: [{
    name: 'garaj', modules: [{ type: 'ESModule', path: 'worker.mjs', contents: derle() }], compatibilityDate: '2026-02-01',
    durableObjects: { PUSH: { className: 'Garaj', useSQLite: true }, SES: { className: 'Ses', useSQLite: true } },
    bindings: anahtar ? { SPEECHIFY_API_KEY: anahtar } : {},
    outboundService: async (req) => {
      const u = new URL(req.url); if (u.hostname !== 'api.speechify.ai') return new Response(JSON.stringify(uye && uye + u.pathname.length + u.pathname.replace(/\W/g, '')));
      const g = { yol: u.pathname, yetki: req.headers.get('authorization'), govde: await req.json() }; giden.push(g);
      return yanit?.(giden.length) ?? Response.json({ audio_data: Buffer.from('ses' + giden.length).toString('base64'), billable_characters_count: g.govde.input.replace(/<[^>]+>/g, '').length });
    },
  }] }));
  const iste = (b, ek = {}) => mf.dispatchFetch('https://test.local/ses', { method: 'POST', headers: { Origin: 'https://gudulsg-create.github.io', Authorization: 'Bearer demo', 'Content-Type': 'application/json', ...ek }, body: JSON.stringify({ uid: 'user', m: 'Gol!', s: 'yusuf', h: 0, p: 0, ...b }) });
  return { giden, iste, kapat: () => mf.dispose() };
}

test('üyeye seslendirir; aynı cümle ikinci kez satın alınmaz', async () => {
  const k = await kur(); try {
    const a = await k.iste({ m: 'Fenerbahçe & <Gol>', h: 20, p: -8 }); assert.equal(a.status, 200); assert.equal(a.headers.get('content-type'), 'audio/mpeg'); assert.equal(await a.text(), 'ses1');
    const b = await k.iste({ m: 'Fenerbahçe & <Gol>', h: 20, p: -8 }); assert.equal(await b.text(), 'ses1'); assert.equal(k.giden.length, 1);
    const g = k.giden[0]; assert.equal(g.yol, '/v1/audio/speech'); assert.equal(g.yetki, 'Bearer deneme'); assert.equal(g.govde.model, 'simba-3.5'); assert.equal(g.govde.language, 'tr-TR'); assert.equal(g.govde.voice_id, 'yusuf');
    assert.equal(g.govde.input, '<speak><prosody rate="+20%" pitch="-8%">Fenerbahçe &amp; &lt;Gol&gt;</prosody></speak>'); assert.ok(!JSON.stringify(g.govde).includes('user'), 'kimlik gitmez');
    assert.equal(await (await k.iste({ m: 'Fenerbahçe & <Gol>', s: 'elif' })).text(), 'ses2'); assert.equal(k.giden[1].govde.input, '<speak>Fenerbahçe &amp; &lt;Gol&gt;</speak>');
  } finally { await k.kapat(); }
});
test('aynı anda istenen cümle bir kez üretilir', async () => {
  const k = await kur(); try { const l = await Promise.all([1, 2, 3, 4].map(() => k.iste({}))); for (const r of l) assert.equal(await r.text(), 'ses1'); assert.equal(k.giden.length, 1); } finally { await k.kapat(); }
});
test('üye olmayana, yabancı siteye ve bozuk isteğe üretmez', async () => {
  const k = await kur({ uye: null }); try { assert.equal((await k.iste({})).status, 403); assert.equal((await k.iste({}, { Origin: 'https://baska.example' })).status, 403); } finally { await k.kapat(); }
  const b = await kur(); try { for (const x of [{ m: '' }, { m: 'a'.repeat(401) }, { s: 'baska' }, { h: 900 }, { p: '"x' }, { m: 5 }]) assert.equal((await b.iste(x)).status, 400, JSON.stringify(x).slice(0, 40)); assert.equal(b.giden.length, 0); } finally { await b.kapat(); }
  assert.equal(k.giden.length, 0);
});
test('anahtar yoksa kapalı der; aylık hak bitince yeniden denemez', async () => {
  const a = await kur({ anahtar: '' }); try { const r = await a.iste({}); assert.equal(r.status, 503); assert.equal(a.giden.length, 0); } finally { await a.kapat(); }
  const b = await kur({ yanit: () => Response.json({ error: { code: 'payment_required' } }, { status: 402 }) }); try { assert.equal((await b.iste({})).status, 402); assert.equal((await b.iste({ m: 'Başka.' })).status, 402); assert.equal(b.giden.length, 1); } finally { await b.kapat(); }
});
test('haber hakkı dolunca haber durur, maç anlatımı sürer', async () => {
  const k = await kur(); try { const mt = (i) => `${i} `.padEnd(400, 'a'); let son; for (let i = 0; i < 1200 && (son?.status ?? 200) === 200; i++) son = await k.iste({ uid: 'u' + i, s: 'elif', m: mt(i) }); assert.equal(son.status, 402); assert.equal((await son.json()).error, 'haber-hak'); assert.equal((await k.iste({ uid: 'mac', m: 'Gol!' })).status, 200); } finally { await k.kapat(); }
});
test('hız sınırına takılınca bir kez bekleyip yeniden dener', async () => {
  const k = await kur({ yanit: (n) => (n === 1 ? Response.json({}, { status: 429, headers: { 'Retry-After': '1' } }) : null) }); try { const r = await k.iste({}); assert.equal(r.status, 200); assert.equal(k.giden.length, 2); } finally { await k.kapat(); }
});
test('haber sesi aya yayılır, maç anlatımına hak kalır', async () => {
  const { hakVar, AYLIK } = await import('./ses-hak.mjs'); const g = (x) => Date.parse(`2027-01-${x}T12:00:00Z`);
  assert.equal(hakVar('elif', 0, 100, g('01')), true); assert.equal(hakVar('elif', 60000, 100, g('01')), false); assert.equal(hakVar('elif', 60000, 100, g('10')), true); assert.equal(hakVar('yusuf', 60000, 100, g('01')), true); assert.equal(hakVar('yusuf', AYLIK, 1, g('31')), false); assert.ok(AYLIK <= 333000);
});
