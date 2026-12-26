import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parmakKur } from '../../src/oyunlar/dovus/parmak.js';

const YUM = 16; const TEK = 32; const kol = (id, x = 0, y = 0) => ({ id, yer: 'kol', x, y }); const tus = (id, yer) => ({ id, yer, x: 0, y: 0 });
test('ikinci parmak yön kolunu ilk parmaktan alamaz, kalkınca da kol çalışmayı sürdürür', () => {
  const P = parmakKur(); assert.equal(P.esle([kol(1)]).kol.id, 1); assert.equal(P.esle([kol(2, 9), kol(1, -5)]).kol.id, 1); const s = P.esle([kol(1, -6)]); assert.equal(s.kol.id, 1); assert.equal(s.kol.x, -6);
});
test('kalktığı duyulmayan parmak sonraki dokunuşta silinir', () => {
  const P = parmakKur(); P.esle([kol(1), tus(2, YUM)]); const s = P.esle([kol(3)]); assert.equal(s.kol.id, 3); assert.equal(s.tus, 0); assert.equal(P.esle([]).kol, null);
});
test('ilk parmak kalkınca kolda bekleyen ikinci parmak devralır', () => { const P = parmakKur(); P.esle([kol(1), kol(2)]); assert.equal(P.esle([kol(2)]).kol.id, 2); });
test('tuş yalnız ilk dokunuşta basılmış sayılır, basılı kaldığı sürece açık kalır', () => {
  const P = parmakKur(); let s = P.esle([tus(1, YUM)]); assert.deepEqual([s.tus, s.basildi], [YUM, YUM]); s = P.esle([tus(1, YUM), tus(2, TEK)]); assert.deepEqual([s.tus, s.basildi], [YUM | TEK, TEK]); s = P.esle([tus(2, TEK)]); assert.deepEqual([s.tus, s.basildi], [TEK, 0]); assert.equal(P.esle([tus(1, YUM)]).basildi, YUM);
});
