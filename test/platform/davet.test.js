import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Benzetim } from './kural-benzetim.js';
import { davetListesi, gelenDavetler } from '../../src/platform/davet-mantik.js';
const K = JSON.parse(fs.readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8'));
const S = { '.sv': 'timestamp' }; const t = 1797000000000;
const kapak = { oyun: 'kapak', bahis: 50, sure: 120, kurucu: 'ali', ek: 16, z: t, oyuncu: { 0: { u: 'ali', z: t } } };

test('davet: yalnız açık ve yeri olan masanın daveti görünür', () => {
  const D = { can: { a: { k: 'ali', y: 'oyun', z: t } } }; const g = (d, m, ek = 0) => gelenDavetler(d, 'can', {}, { a: m }, t + 1000 + ek).length;
  assert.equal(g(D, kapak), 1); assert.equal(g(D, { ...kapak, iptal: t }), 0); assert.equal(g(D, { ...kapak, basla: { z: t } }), 0); assert.equal(g(D, { ...kapak, oyuncu: { ...kapak.oyuncu, 1: { u: 'efe', z: t } } }), 0); assert.equal(g(D, undefined), 0);
  assert.equal(g({ can: { a: { ...D.can.a, c: 'red' } } }, kapak), 0); assert.equal(g(D, kapak, 3 * 3600_000), 0);
  const l = davetListesi({ uyeler: { ali: { ad: 'Ali' }, can: { ad: 'Can' }, efe: { ad: 'Efe' }, yok: { ad: 'Arda' } }, burada: { efe: { u: 1 } }, davet: D, oturan: ['ali'], id: 'a', bahis: 50, bakiye: (u) => (u === 'yok' ? 10 : 100), t: t + 1000 });
  assert.deepEqual(l.map((x) => [x.u, x.burada, x.durum]), [['efe', true, 'hazir'], ['can', false, 'cagrildi'], ['yok', false, 'yetmez']]);
});
test('davet kuralları: üye kendi adına çağırır, yalnız çağrılan geri çevirir; ışığı herkes kendi yakar', () => {
  const b = new Benzetim(K, { uyeler: { ali: { ad: 'Ali' }, can: { ad: 'Can' }, efe: { ad: 'Efe' } }, uidler: { ua: 'ali', uc: 'can', ue: 'efe' }, kmasa: { a: kapak } }); const y = (u, p, v) => b.yaz(u, p, v); const d = { k: 'ali', y: 'oyun', z: S };
  assert.ok(!y('ux', 'davet/can/a', d)); assert.ok(!y('ue', 'davet/can/a', d)); assert.ok(!y('ua', 'davet/ali/a', d)); assert.ok(!y('ua', 'davet/yok/a', d)); assert.ok(!y('ua', 'davet/can/olmayan', d)); assert.ok(y('ua', 'davet/can/a', d));
  assert.ok(!y('ue', 'davet/can/a/c', 'red')); assert.ok(!y('ua', 'davet/can/a', { ...d, c: 'red' })); assert.ok(y('uc', 'davet/can/a/c', 'red')); assert.ok(y('ua', 'davet/can/a', d), 'yeniden çağırabilir'); assert.ok(!y('ue', 'davet/can/a', null)); assert.ok(y('uc', 'davet/can/a', null));
  assert.ok(y('ua', 'burada/ali/ua', S)); assert.ok(!y('ua', 'burada/can/ua', S)); assert.ok(!y('ua', 'burada/ali/uc', S)); assert.ok(y('ua', 'burada/ali/ua', null)); assert.ok(!b.oku('ux', 'davet'));
});
