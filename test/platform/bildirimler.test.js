import test from 'node:test';
import assert from 'node:assert/strict';
import { bildirimListesi } from '../../src/platform/bildirimler-mantik.js';

test('bekleyen bir şey yoksa liste boştur', () => { assert.deepEqual(bildirimListesi({}), []); assert.deepEqual(bildirimListesi({ davet: [], sohbet: 0, cark: false, anket: '' }), []); });
test('hepsi tek listede; acil olan üstte, her biri tek yere götürür', () => {
  const l = bildirimListesi({ mac: { baslik: 'Maçın başladı', alt: 'Rakibin Ada', acik: true }, davet: [{ ad: 'Can', oyun: 'tavla', oyunAdi: 'Tavla', coin: 100, yol: '#masa/x' }], cark: true, anket: 'Cuma nerede?', sohbet: 3 });
  assert.deepEqual(l.map((x) => x.tur), ['mac', 'davet', 'anket', 'cark', 'sohbet']); assert.deepEqual(l.map((x) => x.href), ['#turnuva', '#masa/x', '#bulusma', '#gunluk', '#sohbet']); assert.equal(new Set(l.map((x) => x.href)).size, l.length);
  assert.match(l[1].baslik, /Can seni çağırıyor/); assert.match(l[1].alt, /Tavla, 100 coin/); assert.match(l[4].baslik, /3 yeni mesaj/);
});
test('ilerideki maç davetten sonra gelir; coinsiz davet öyle yazılır', () => {
  const l = bildirimListesi({ mac: { baslik: 'Maçın 21.00’de', alt: '', acik: false }, davet: [{ ad: 'Can', oyun: 'dama', oyunAdi: 'Dama', coin: 0, yol: '#masa/y' }] }); assert.deepEqual(l.map((x) => x.tur), ['davet', 'mac']); assert.match(l[0].alt, /coinsiz/);
});
test('misafirin bot sayısı oyunun kişi sayısına yeter', async () => {
  const { varsayilanBot, botSayilari } = await import('../../src/masa/bot-masa.js'); const { KMASA } = await import('../../src/masa/kmasa-mantik.js');
  assert.equal(varsayilanBot('tavla'), 1); for (const [k, o] of Object.entries(KMASA)) { assert.ok(varsayilanBot(k) + 1 >= o.az, k); assert.ok(botSayilari(k).includes(varsayilanBot(k)), k); }
});
