import { test } from 'node:test';
import assert from 'node:assert/strict';
import { devamId } from '../../src/platform/devam.js';

test('devam masası herkes için aynı kimliği alır ve her turda bir artar', () => {
  assert.equal(devamId('mk3x9ab'), 'mk3x9abd1'); assert.equal(devamId('mk3x9abd1'), 'mk3x9abd2'); assert.equal(devamId('mk3x9abd9'), 'mk3x9abd10');
  let id = 'mk3x9ab'; for (let i = 0; i < 500; i++) id = devamId(id); assert.ok(id.length <= 24);
});
