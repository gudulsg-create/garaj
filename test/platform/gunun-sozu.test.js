import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gununSozu} from '../../src/platform/gunun-sozu.js';
test('Günün sözü Türkiye saatiyle yılbaşında da tam gece yarısında değişir',()=>{
  const t=Date.parse('2026-12-31T21:00:00Z');
  assert.equal(gununSozu(t-1).yenile,t);
  assert.equal(gununSozu(t).tarih,'1 Ocak');
  assert.notEqual(gununSozu(t-1).metin,gununSozu(t).metin);
  assert.deepEqual(gununSozu(t),gununSozu(t+86399999));
});
test('45 gün boyunca söz tekrarlanmaz ve döngü yeniden başlar',()=>{
  const t=Date.parse('2026-12-19T00:00:00+03:00');
  const soz=i=>gununSozu(t+i*86400000).metin;
  assert.equal(new Set(Array.from({length:45},(_,i)=>soz(i))).size,45);
  assert.equal(soz(0),soz(45));
});
test('her sözün kime ait olduğu yazar',()=>{const t=Date.parse('2026-12-25T09:00:00Z');for(let i=0;i<45;i++){const s=gununSozu(t+i*86400000);assert.ok(s.metin&&s.kimin,s.metin);}});
