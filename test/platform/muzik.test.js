import test from 'node:test';
import assert from 'node:assert/strict';
import { muzikVar, muzikDurumu } from '../../src/platform/muzik.js';

test('maç müziği yalnız sitede gömülür', () => {
  assert.equal(muzikVar('gudulsg-create.github.io'), true);
  for (const ana of ['claude.ai', 'x.claudeusercontent.com', 'github.io.kotu.com', '']) assert.equal(muzikVar(ana), false);
});
test('oynatıcı iletisi: yalnız YouTube dinlenir, bozuk ileti yok sayılır', () => {
  const yt = 'https://www.youtube-nocookie.com';
  assert.equal(muzikDurumu(yt, '{"event":"onStateChange","info":1}'), 1);
  assert.equal(muzikDurumu(yt, '{"event":"infoDelivery","info":{"playerState":0}}'), 0);
  assert.equal(muzikDurumu(yt, '{"event":"infoDelivery","info":{"volume":50}}'), null);
  assert.equal(muzikDurumu(yt, 'bozuk'), null); assert.equal(muzikDurumu(yt, null), null);
  assert.equal(muzikDurumu('https://kotu.com', '{"event":"onStateChange","info":1}'), null);
});
