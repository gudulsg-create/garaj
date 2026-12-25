import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

/** sw.js'i sahte önbellek ve ağla çalıştırır. */
function kur({ surum = '7.0.2', kopya = null, ag = true, surumGelir = true }) {
  const dinle = {}; const depo = new Map(kopya ? [['./index.html', `<footer>Garaj ${kopya} ·</footer>`]] : []); const istekler = [];
  const cevap = (metin) => ({ ok: true, status: 200, metin, clone: () => cevap(metin), text: async () => metin, json: async () => JSON.parse(metin) });
  const c = { match: async (k) => (depo.has(k) ? cevap(depo.get(k)) : undefined), put: async (k, r) => { depo.set(typeof k === 'string' ? k : k.url, r.metin); }, add: async () => {} };
  const fetch = async (u) => { const y = typeof u === 'string' ? u : u.url; istekler.push(y); if (!ag) throw new TypeError('ağ yok'); if (y.includes('surum.json')) return surumGelir ? cevap(JSON.stringify({ surum })) : new Promise(() => {}); return cevap(`<footer>Garaj ${surum} ·</footer>`); };
  vm.runInNewContext(readFileSync('sw.js', 'utf8'), { self: { addEventListener: (a, f) => { dinle[a] = f; }, location: { origin: 'https://x.github.io' }, skipWaiting() {}, clients: { claim: async () => {} } }, caches: { open: async () => c, match: c.match, keys: async () => [], delete: async () => true }, fetch, URL, Response: { error: () => 'hata' }, setTimeout: (f, ms, v) => setTimeout(f, ms / 50, v), Promise, Date });
  return { istekler, depo, ac: async () => { const bekle = []; let s; dinle.fetch({ request: { method: 'GET', mode: 'navigate', url: 'https://x.github.io/garaj/?s=1' }, respondWith: (p) => { s = p; }, waitUntil: (p) => bekle.push(p) }); const r = await s; await Promise.all(bekle); return r.metin.match(/\d+\.\d+\.\d+/)[0]; } };
}
test('sayfa açılışı: aynı sürüm telefondan açılır, yeni sürüm bir kez iner', async () => {
  const ilk = kur({}); assert.equal(await ilk.ac(), '7.0.2'); assert.equal(await ilk.ac(), '7.0.2'); assert.equal(ilk.istekler.filter((u) => !u.includes('surum.json')).length, 1, 'ikinci açılışta sayfa inmez');
  const eski = kur({ kopya: '7.0.1' }); assert.equal(await eski.ac(), '7.0.2'); assert.match(eski.depo.get('./index.html'), /7\.0\.2/);
});
test('sayfa açılışı: ağ yoksa ya da sürüm sorusu takılırsa telefondaki kopya açılır', async () => { assert.equal(await kur({ kopya: '7.0.1', ag: false }).ac(), '7.0.1'); assert.equal(await kur({ kopya: '7.0.1', surumGelir: false }).ac(), '7.0.1'); });
