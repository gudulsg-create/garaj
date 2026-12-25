import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../src/oyunlar/kafatopu/kafatopu.js';
import * as A from '../../src/oyunlar/kafatopu/mac.js';
import { botKur } from '../../src/oyunlar/kafatopu/bot.js';

const rast = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; const T = K.TUSLAR;
const G = Object.keys(K.GUCLER); const Y = Object.keys(K.YETENEKLER); const yuru = (s, tus, n) => { for (let i = 0; i < n; i++) K.macAdim(s, tus); return s; }; const oyunda = (guc) => yuru(K.macKur(guc), [0, 0], 181);
function oyna(a, b, no) { const r = rast(no * 977 + 1); const s = K.macKur([[G[no % G.length], Y[no % Y.length]], [G[(no * 7 + 3) % G.length], Y[(no * 5 + 2) % Y.length]]], 60); const l = [botKur(0, a, r), botKur(1, b, r)]; for (let i = 0; i < 60 * 300 && !s.bitti; i++) { K.macAdim(s, l.map((f) => f(s, K.ADIM))); const { x, y } = s.top; assert.ok(x >= 0 && x <= K.W && y >= 0 && y <= K.ZEMIN && s.o.every((p) => p.x > 0 && p.x < K.W && p.y < K.ZEMIN), `maç ${no}: saha dışı`); } return s; }

test('kafa topu: bot maçları hep biter, gol olur, usta bot acemiyi yener', () => { let usta = 0; let gol = 0; for (let i = 0; i < 40; i++) { const s = oyna(0.92, 0.2, i); assert.ok(s.bitti, `maç ${i} bitmedi`); usta += K.kazanan(s) === 0; gol += s.skor[0] + s.skor[1]; } assert.ok(usta >= 28, `usta ${usta}/40`); assert.ok(gol / 40 > 2 && gol / 40 < 16, `ortalama ${gol / 40}`); });
test('kafa topu: geri sayımda kimse kıpırdamaz, sonra yürür ve zıplar', () => { const s = K.macKur(); yuru(s, [T.sag, T.sol], 100); assert.equal(s.o[0].x, 150); assert.equal(s.faz, 'hazir'); yuru(s, [T.sag | T.zipla, 0], 95); assert.equal(s.faz, 'oyun'); assert.ok(s.o[0].x > 150 && s.o[0].vy !== 0); });
test('kafa topu: kaleye giren top gol, santra golü yiyene doğru', () => { const s = oyunda(); Object.assign(s.top, { x: K.W - 60, y: 270, vx: 500, vy: 0 }); s.o[1].x = 300; yuru(s, [0, 0], 30); assert.deepEqual(s.skor, [1, 0]); assert.equal(s.faz, 'gol'); yuru(s, [0, 0], 120); assert.equal(s.faz, 'hazir'); assert.ok(s.top.vx > 0); });
test('kafa topu: üst direğin üstünden geçen top gol değildir', () => { const s = oyunda(); Object.assign(s.top, { x: K.W - 80, y: K.KALE.ust - 60, vx: 400, vy: 0 }); yuru(s, [0, 0], 12); assert.deepEqual(s.skor, [0, 0]); });
test('kafa topu: vuruş topu rakip kaleye yollar', () => { const s = oyunda(); const p = s.o[0]; Object.assign(s.top, { x: p.x + 50, y: K.ZEMIN - 14, vx: 0, vy: 0 }); yuru(s, [T.vur, 0], 8); assert.ok(s.top.vx > 200 && s.top.vy < 0); });
test('kafa topu: güç dolmadan açılmaz; her gücün etkisi görülür', () => {
  const ac = (g) => { const s = oyunda([g, 'dev']); s.o[0].dolu = 0.5; K.macAdim(s, [T.guc, 0]); assert.equal(s.say.guc, 0); K.macAdim(s, [0, 0]); s.o[0].dolu = 1; K.macAdim(s, [T.guc, 0]); assert.equal(s.say.guc, 1); return s; };
  const d = yuru(ac('dev'), [0, 0], 40); assert.ok(d.o[0].r > K.KAFA_R * 1.3); yuru(d, [0, 0], 330); assert.ok(Math.abs(d.o[0].r - K.KAFA_R) < 0.1); const f = ac('fren'); const x = f.o[1].x; f.top.x = 60; yuru(f, [0, T.sol], 60); assert.ok(Math.abs(f.o[1].x - x) < 3);
  const y = ac('yag'); const n = oyunda(['dev', 'dev']); for (const s of [y, n]) { s.top.x = 100; s.o[1].x = 500; s.o[1].vx = 0; yuru(s, [0, T.sol], 15); } assert.ok(500 - y.o[1].x < (500 - n.o[1].x) * 0.5); const t = ac('turbo'); Object.assign(t.top, { x: t.o[0].x + 40, y: t.o[0].y, vx: -200, vy: 0 }); yuru(t, [0, 0], 2); assert.ok(t.top.vx > 700 && t.alev > 0);
});
test('kafa topu: yeni güçler', () => {
  const ac = (g, y = '') => { const s = oyunda([g, ['dev', y]]); s.o[0].dolu = 1; K.macAdim(s, [T.guc, 0]); assert.equal(s.sonGuc, 0); return s; };
  const t = ac('ters'); const x = t.o[1].x; t.top.x = 60; yuru(t, [0, T.sol], 30); assert.ok(t.o[1].x > x + 10); const c = ac('cuce'); yuru(c, [0, 0], 40); assert.ok(c.o[1].r < K.KAFA_R * 0.7); assert.ok(Math.abs(ac('cuce', 'kaya').o[1].cuce - 2.5) < 0.05);
  const k = ac('kepenk'); k.o[0].x = 300; Object.assign(k.top, { x: 120, y: 290, vx: -500, vy: 0 }); yuru(k, [0, 0], 30); assert.deepEqual(k.skor, [0, 0]); assert.ok(k.top.vx > 0); const m = ac('miknatis'); Object.assign(m.top, { x: 420, y: 150, vx: 0, vy: 0 }); m.o[1].x = 560; yuru(m, [0, 0], 60); assert.ok(m.top.x < 330);
  const h = ac('korna'); assert.ok(h.o[1].vx > 100); const kos = (s) => { s.top.x = 560; yuru(s, [T.sag, 0], 25); return s.o[0].x - 150; }; assert.ok(kos(ac('nitro')) > kos(ac('cuce')) * 1.3);
});
test('kafa topu: yetenekler maç boyu işler', () => {
  const kur = (y) => { const s = oyunda([['dev', y], 'dev']); s.top.x = 560; return s; }; const yol = (y) => yuru(kur(y), [T.sag, 0], 30).o[0].x; assert.ok(yol('ruzgar') > yol('') + 5); const boy = (y) => yuru(kur(y), [T.zipla, 0], 20).o[0].y; assert.ok(boy('yayli') < boy('') - 10);
  assert.ok(kur('koca').o[0].r > K.KAFA_R); const dolu = (y) => yuru(kur(y), [0, 0], 240).o[0].dolu; assert.ok(dolu('sarj') > dolu('') + 0.05); const vur = (y) => { const s = kur(y); Object.assign(s.top, { x: s.o[0].x + 50, y: K.ZEMIN - 14, vx: 0, vy: 0 }); return yuru(s, [T.vur, 0], 8).top.vx; }; assert.ok(vur('demir') > vur('') + 30);
});
test('kafa topu: eşitlikte altın gol, o da yoksa berabere', () => { const s = oyunda(); s.kalan = 0.01; yuru(s, [0, 0], 2); assert.ok(s.altin && !s.bitti); s.o[1].x = 300; yuru(s, [0, 0], 100); s.kalan = 0.01; yuru(s, [0, 0], 3); assert.ok(s.bitti); assert.equal(K.kazanan(s), -1); });
test('kafa topu: gücü kimlik belirler, bütün güçler ve yetenekler dağılır', () => { assert.equal(K.gucBul('ali'), K.gucBul('ali')); assert.equal(new Set(Array.from({ length: 200 }, (_, i) => K.gucBul(`uye-${i}`))).size, G.length); assert.equal(new Set(Array.from({ length: 200 }, (_, i) => K.yetenekBul(`uye-${i}`))).size, Y.length); });
test('kafa topu: özet yazılıp okununca maç aynı sürer, bozuk özet reddedilir', () => { const s = oyunda([['turbo', 'koca'], ['yag', 'yayli']]); yuru(s, [T.sag, T.sol | T.zipla], 40); const e = K.ac(K.paketle(s)); yuru(s, [T.sag, 0], 20); yuru(e, [T.sag, 0], 20); assert.ok(Math.hypot(s.top.x - e.top.x, s.top.y - e.top.y) < 2 && Math.abs(s.o[0].x - e.o[0].x) < 1); for (const b of ['', '[]', '{"a":1}', null, `[${Array(54).fill('"x"')}]`]) assert.equal(K.ac(b), null); });

const kisi = (k, c = true) => ({ ad: `K${k}`, katilma: k, cevrimici: c });
test('kafa topu online: kazanan kalır, en çok bekleyen girer, ayrılan atlanır', () => {
  const oda = { oyuncular: { a: kisi(1), b: kisi(2), c: kisi(3), d: kisi(4) } }; assert.equal(A.sonrakiIkili({ oyuncular: { a: kisi(1), b: kisi(2, false) } }), null); oda.mac = A.yeniMac(oda, 60, 1); assert.deepEqual(oda.mac.ikili, { a: 'a', b: 'b' }); oda.galip = { g1: 'b' };
  oda.mac = A.yeniMac(oda, 60, 1); assert.deepEqual(oda.mac.ikili, { a: 'b', b: 'c' }); oda.galip.g2 = 'c'; oda.mac = A.yeniMac(oda, 60, 1); assert.deepEqual(oda.mac.ikili, { a: 'c', b: 'd' }); oda.galip.g3 = 'c'; oda.mac = A.yeniMac(oda, 7, 1); assert.deepEqual(oda.mac.ikili, { a: 'c', b: 'a' }); assert.equal(oda.mac.sure, 90);
  oda.galip.g4 = 'c'; oda.oyuncular.c.cevrimici = false; assert.deepEqual(A.sonrakiIkili(oda), ['a', 'b']); assert.deepEqual(A.sonrakiIkili({ oyuncular: { a: kisi(1), b: kisi(2) }, mac: { no: 1, ikili: { a: 'a', b: 'b' } }, galip: { g1: 'b' } }), ['b', 'a']);
});
test('kafa topu online: gecikmeli özet kendi tuşlarınla bugüne yürür', () => { const s = oyunda(); const y = K.paketle(s); const e = A.ilerlet(y, 1000, 1200, { gecmis: [{ n: 1, t: 1000, g: T.sol }], islenen: 0, ben: 1 }); assert.ok(e.o[1].x < s.o[1].x - 10); const i = A.ilerlet(y, 1000, 1200, { ben: -1 }); assert.ok(Math.abs(i.o[1].x - s.o[1].x) < 1); assert.ok(A.ilerlet(y, 1000, 99999).t - s.t < 0.4); assert.equal(A.ilerlet('x', 1, 2), null); });
test('kafa topu online: susan rakip kopmuş sayılır', () => { const m = { z: 1000 }; assert.ok(!A.koptuMu(m, null, 5000, true)); assert.ok(A.koptuMu(m, null, 12000, true)); assert.ok(!A.koptuMu(m, 11000, 12000, true)); assert.ok(A.koptuMu(m, 11000, 12000, false)); });
test('kafa topu: 3B modeller sağlam ve hafif', async () => { const { KAFA_MODEL } = await import('../../src/oyunlar/kafatopu/uc.js'); for (const [ad, f] of Object.entries(KAFA_MODEL)) { const v = f(); assert.ok(v.length % 30 === 0 && v.length > 300 && v.every(Number.isFinite), ad); assert.ok(v.length / 10 < 60000, `${ad}: ${v.length / 10}`); } });
