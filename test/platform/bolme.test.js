import test from 'node:test';
import assert from 'node:assert/strict';
import { duraklar, durakSec, komsuDurak, bolmeAlir, sinirla } from '../../src/platform/bolme.js';

test('duraklar: küçükten büyüğe dizilir, sohbete her zaman yer kalır', () => {
  for (const yuk of [500, 599, 744, 860]) for (const sira of [1, 3, 5]) {
    const d = duraklar(yuk, 62, sira); assert.ok(d.sohbet < d.orta && d.orta < d.oda, `${yuk}/${sira} ${JSON.stringify(d)}`); assert.ok(yuk - d.orta >= 200, 'orta hâlde sohbet okunur'); assert.ok(yuk - d.oda >= 100, 'oda büyükken yazma kutusu görünür'); assert.ok(d.sohbet >= 62, 'oda başlığın altında kaybolmaz');
  }
});
test('kalabalıkta oda büyür', () => assert.ok(duraklar(744, 62, 3).orta > duraklar(744, 62, 1).orta));
test('bırakınca en yakın durağa, hızlı çekince yönündeki durağa gider', () => {
  const d = { sohbet: 200, orta: 420, oda: 620 }; assert.equal(durakSec(400, 0, d), 'orta'); assert.equal(durakSec(250, 0, d), 'sohbet'); assert.equal(durakSec(560, 0, d), 'oda');
  assert.equal(durakSec(430, 1, d), 'oda'); assert.equal(durakSec(410, -1, d), 'sohbet'); assert.equal(durakSec(230, 1, d), 'orta'); assert.equal(durakSec(620, 1, d), 'oda'); assert.equal(durakSec(200, -1, d), 'sohbet');
});
test('komşu durak uçta kalır', () => { assert.equal(komsuDurak('orta', 1), 'oda'); assert.equal(komsuDurak('orta', -1), 'sohbet'); assert.equal(komsuDurak('oda', 1), 'oda'); assert.equal(komsuDurak('sohbet', -1), 'sohbet'); });
test('sohbette parmak: yukarı itince önce sohbet büyür, büyükken mesajlar kayar; aşağı çekince mesajların başında küçülür', () => {
  assert.equal(bolmeAlir({ dy: -5, durum: 'orta', tepede: false }), true); assert.equal(bolmeAlir({ dy: -5, durum: 'sohbet', tepede: false }), false);
  assert.equal(bolmeAlir({ dy: 5, durum: 'sohbet', tepede: false }), false, 'eski mesajlar okunur'); assert.equal(bolmeAlir({ dy: 5, durum: 'sohbet', tepede: true }), true); assert.equal(bolmeAlir({ dy: 5, durum: 'oda', tepede: true }), false); assert.equal(bolmeAlir({ dy: 0, durum: 'orta', tepede: true }), false);
});
test('sürükleme durakların dışına çıkmaz', () => { const d = { sohbet: 200, orta: 420, oda: 620 }; assert.equal(sinirla(100, d), 200); assert.equal(sinirla(900, d), 620); assert.equal(sinirla(333, d), 333); });
