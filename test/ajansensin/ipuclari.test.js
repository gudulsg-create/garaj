import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ipuclari, IPUCU_SAYISI } from '../../src/oyunlar/ajansensin/ipuclari.js';
import { CIFTLER } from '../../src/oyunlar/kimfarkli/deste.js';

const k = (s) => s.toLocaleLowerCase('tr');

test('destedeki her çiftin 2 farklı ipucu var, ipucu kelimenin kendisi değil', () => {
  for (const { cift } of CIFTLER) {
    const ip = ipuclari(cift);
    assert.ok(ip, cift.join('|'));
    assert.equal(ip.length, 2);
    assert.notEqual(k(ip[0]), k(ip[1]), cift.join('|'));
    for (const x of ip) assert.ok(!cift.map(k).includes(k(x)), cift.join('|'));
  }
  assert.equal(IPUCU_SAYISI, CIFTLER.length);
});

test('çift ters sırada da bulunur, bilinmeyen çift null', () => {
  assert.deepEqual(ipuclari(['Poğaça', 'Simit']), ipuclari(['Simit', 'Poğaça']));
  assert.equal(ipuclari(['Yok', 'Böyle']), null);
});
