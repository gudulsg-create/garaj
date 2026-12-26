import test from 'node:test';
import assert from 'node:assert/strict';
import { surenSirasi } from '../../src/platform/masalar-mantik.js';

test('sırası bende olan kişi maçı önce, bot oyunları en sonda; aynı türde yeni olan önde', () => {
  const l = [{ id: 'b1', bot: true, sira: true, z: 90 }, { id: 'k1', sira: false, z: 80 }, { id: 'k2', sira: true, z: 10 }, { id: 'b2', bot: true, sira: true, z: 95 }, { id: 'k3', sira: true, z: 20 }];
  assert.deepEqual(surenSirasi(l).map((x) => x.id), ['k3', 'k2', 'k1', 'b2', 'b1']); assert.equal(l[0].id, 'b1');
});
