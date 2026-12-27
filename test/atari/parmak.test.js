import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tekParmak, tumParmaklar } from '../../src/oyunlar/atari/parmak.js';
import { tekerKur, tekerAdim, birak, birakIste } from '../../src/oyunlar/atari/teker.js';

const alan = () => { const d = {}; const yakalanan = []; return { yakalanan, addEventListener: (ad, f) => { (d[ad] ??= []).push(f); }, setPointerCapture: (i) => yakalanan.push(i), at: (ad, pointerId, x = 0) => d[ad]?.forEach((f) => f({ pointerId, x, preventDefault() {} })) }; };
const kayitli = (secenek = {}) => { const c = alan(); const l = []; tekParmak(c, { bas: (e) => { l.push(`bas${e.pointerId}`); return secenek.bas?.(e); }, kay: (e) => l.push(`kay${e.pointerId}`), kalk: (e) => l.push(`kalk${e.pointerId}`), iptal: () => l.push('iptal'), sonBasan: secenek.sonBasan }); return { c, l }; };

test('tek parmak: ilk basan yönetir, ikinci parmak ne sürükler ne bırakır', () => {
  const { c, l } = kayitli(); c.at('pointerdown', 1); c.at('pointerdown', 2); c.at('pointermove', 2); c.at('pointerup', 2); c.at('pointermove', 1); c.at('pointerup', 1); c.at('lostpointercapture', 1); assert.deepEqual(l, ['bas1', 'kay1', 'kalk1']); assert.deepEqual(c.yakalanan, [1]);
  c.at('pointerdown', 2); c.at('pointerup', 2); assert.deepEqual(l.slice(3), ['bas2', 'kalk2'], 'ilk parmak kalkınca ikincisi yeniden basabilir');
});
test('tek parmak: iptal ve yakalama kopması parmağı bırakır, takılı kalmaz', () => { for (const ad of ['pointercancel', 'lostpointercapture']) { const { c, l } = kayitli(); c.at('pointerdown', 1); c.at(ad, 2); assert.deepEqual(l, ['bas1']); c.at(ad, 1); c.at('pointermove', 1); c.at('pointerdown', 3); assert.deepEqual(l, ['bas1', 'iptal', 'bas3']); } });
test('tek parmak: son basan yönetsin istenirse eski parmak susar; istenmeyen dokunuş sahiplenmez', () => {
  const { c, l } = kayitli({ sonBasan: true }); c.at('pointerdown', 1); c.at('pointerdown', 2); c.at('pointermove', 1); c.at('pointerup', 1); c.at('pointermove', 2); assert.deepEqual(l, ['bas1', 'bas2', 'kay2']);
  const r = kayitli({ bas: () => false }); r.c.at('pointerdown', 1); r.c.at('pointermove', 1); r.c.at('pointerup', 1); assert.deepEqual(r.l, ['bas1']); assert.deepEqual(r.c.yakalanan, []);
});
test('tüm parmaklar: süzülme son parmak kalkınca biter', () => { const c = alan(); const l = []; tumParmaklar(c, () => l.push('bas'), () => l.push('birak')); c.at('pointerdown', 1); c.at('pointerdown', 2); c.at('pointerup', 1); assert.deepEqual(l, ['bas', 'bas']); c.at('pointercancel', 2); c.at('lostpointercapture', 2); assert.deepEqual(l, ['bas', 'bas', 'birak']); });

const say = (s) => s.teker.length;
test('Koliye Düşür: bekleme dolmadan bırakılan eşya kaybolmaz, süre dolunca düşer', () => {
  const s = tekerKur(() => 0.1); assert.ok(birakIste(s, 100)); const n = say(s); assert.equal(birakIste(s, 260), false, 'bekleme sürüyor'); assert.equal(say(s), n); let sn = 0; while (say(s) === n && sn < 2) { tekerAdim(s, 1 / 120); sn += 1 / 120; }
  assert.equal(say(s), n + 1, 'sıradaki dokunuş düşmeliydi'); assert.ok(Math.abs(sn - 0.5) < 0.02, `bekleme süresi değişmez: ${sn}`); assert.ok(Math.abs(s.teker.at(-1).x - 260) < 5); for (let i = 0; i < 120; i++) tekerAdim(s, 1 / 120); assert.equal(say(s), n + 1, 'istek bir kez kullanılır');
});
test('Koliye Düşür: sırada tek istek durur, biten oyunda istek kalmaz', () => {
  const s = tekerKur(() => 0.1); birak(s, 60); birakIste(s, 100); birakIste(s, 300); const n = say(s); for (let i = 0; i < 70; i++) tekerAdim(s, 1 / 120); assert.equal(say(s), n + 1); assert.ok(Math.abs(s.teker.at(-1).x - 300) < 5, 'son istenen yer geçerli');
  const b = tekerKur(() => 0.1); birak(b, 60); birakIste(b, 100); b.bitti = true; const m = say(b); for (let i = 0; i < 90; i++) tekerAdim(b, 1 / 120); assert.equal(say(b), m);
});
