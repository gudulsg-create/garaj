import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dongu } from '../../src/oyunlar/atari/cizim.js';
import { macKur, adim } from '../../src/oyunlar/dovus/dovus.js';
import { botKur, botTus } from '../../src/oyunlar/dovus/bot.js';
import { agirMi, yarimKare } from '../../src/oyunlar/dovus/agir.js';
import { hedefDurus } from '../../src/oyunlar/dovus/durus.js';

/** Döngüyü verilen kare zamanlarıyla çalıştırır; her çizimden önce atılan adım sayılarını döner. */
function kareler(zamanlar) {
  const eski = [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, performance.now]; let sirada = null; globalThis.requestAnimationFrame = (f) => { sirada = f; return 1; }; globalThis.cancelAnimationFrame = () => {}; performance.now = () => zamanlar[0];
  try { let n = 0; const l = []; const dur = dongu(1 / 60, () => { n++; }, () => { l.push(n); n = 0; }); for (const t of zamanlar.slice(1)) sirada(t); dur(); return l; } finally { [globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, performance.now] = eski; }
}
test('60 Hz ekranda zaman damgası oynasa da her karede tam bir adım atılır', () => {
  let t = 3; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647 - 0.5; };
  const titrek = kareler(Array.from({ length: 600 }, (_, i) => 5 + (i * 1000) / 60 + r() * 1.2)); assert.ok(titrek.slice(1).every((n) => n === 1), `adımlar: ${[...new Set(titrek)]}`);
  const tam = kareler(Array.from({ length: 600 }, (_, i) => Math.round((i * 1000) / 60))); assert.ok(tam.slice(1).every((n) => n === 1), 'Safari zamanı tam milisaniye verir');
});
test('120 Hz, 30 Hz ve düşen karede oyun hızı değişmez', () => {
  const topla = (l) => l.reduce((a, b) => a + b, 0); const sirala = (hz, n) => Array.from({ length: n + 1 }, (_, i) => (i * 1000) / hz);
  for (const [hz, n] of [[120, 1200], [30, 300], [90, 900], [144, 1440], [75, 750]]) { const a = topla(kareler(sirala(hz, n))); assert.ok(Math.abs(a - 600) <= 2, `${hz} Hz: ${a}`); }
  assert.deepEqual(kareler([0, 1000 / 60, 50, 200 / 3]).slice(1), [2, 1]);
});
test('nakavtta görüntü donmaz: ağır çekimin her karesi ilerler', () => {
  const s = macKur(['penalti', 'koz']); const a = botKur('zor', 3); const b = botKur('kolay', 4); while (s.faz !== 'nakavt' || s.dur) adim(s, botTus(a, s, 0), botTus(b, s, 1));
  assert.ok(!s.o[1].can); let yarim = false; let tik = 0; let once = null;
  while (agirMi(s)) { tik++; let g; if ((yarim = !yarim)) g = yarimKare(s); else { adim(s, 0, 0); g = s; } const y = JSON.stringify([g.o[1].x, g.o[1].y, g.o[1].t]); assert.notEqual(y, once, `${tik}. kare dondu`); once = y; g.o.forEach((f, i) => assert.ok(f.y >= 0 && hedefDurus(f, g, i)[0].every(Number.isFinite))); }
  assert.ok(tik > 40 && tik < 110, `${tik} kare`);
});
test('yarım kare asıl durumu değiştirmez; darbe duruşunda ağır çekim yok', () => { const s = macKur(); const y = JSON.stringify(s); yarimKare(s); assert.equal(JSON.stringify(s), y); assert.ok(!agirMi(s)); s.faz = 'nakavt'; s.kazanan = 0; s.o[1].can = 0; assert.ok(agirMi(s)); s.dur = 5; assert.ok(!agirMi(s)); });
