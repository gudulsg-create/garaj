import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dunyaKur, cisimEkle, fizikAdim, darbe, cisimSil } from '../../src/uc/fizik.js';

const kos = (d, sn) => { for (let i = 0; i < sn * 120; i++) fizikAdim(d, 1 / 120); };
const kutu = (d, x, y, o) => cisimEkle(d, { sekil: 'kutu', x, y, en: 30, boy: 30, ...o });
const top = (d, x, vx) => cisimEkle(d, { sekil: 'daire', r: 10, x, y: 0, vx, sekme: 1 });

test('on katlı kule uyur, darbe uyandırır, destek silinince düşer', () => {
  const d = dunyaKur(); const yer = kutu(d, 0, 30, { yogunluk: 0, en: 500 });
  const l = Array.from({ length: 10 }, (_, i) => kutu(d, 0, -30 * i));
  kos(d, 10);
  l.forEach((c, i) => assert.ok(c.uyku && Math.hypot(c.x, c.y + 30 * i) < 1));
  darbe(l[9], 10 * l[9].m, 0, 0, -280); assert.ok(l[9].va && !l[9].uyku);
  cisimSil(d, yer); kos(d, 0.5); assert.ok(l[0].y > 90);
});

test('eğimde Coulomb eşiği', () => {
  for (const mu of [0.25, 0.6]) {
    const d = dunyaKur(); const aci = Math.atan(0.4);
    kutu(d, 0, 0, { en: 1200, aci, surtunme: mu, yogunluk: 0 });
    const c = kutu(d, 30 * Math.sin(aci), -30 * Math.cos(aci), { aci, surtunme: mu });
    kos(d, 2); assert.ok(mu < 0.4 ? c.x > 100 : c.uyku && c.x < 12);
  }
});

test('esnek çarpışma momentumu korur, enerji artmaz', () => {
  const d = dunyaKur({ g: 0 }); const a = top(d, -40, 200); const b = top(d, 40, -100);
  kos(d, 1); assert.ok(Math.abs(a.vx + 100) < 1e-6 && Math.abs(a.vx + b.vx - 100) < 1e-6);
  assert.ok(a.vx ** 2 + b.vx ** 2 <= 50000.001);
});

test('yuvarlanmada kayma söner, sürtünme enerji üretmez', () => {
  const d = dunyaKur(); kutu(d, 0, 25, { en: 1500, yogunluk: 0 }); const c = top(d, 0, 300);
  for (let i = 0; i < 240; i++) {
    fizikAdim(d, 1 / 120); assert.ok(c.vx ** 2 + c.vy ** 2 + 50 * c.va ** 2 <= 90000.01);
  }
  assert.ok(c.va > 0 && Math.abs(c.vx - 10 * c.va) < 0.01 && Math.abs(d.temas[0].kayma) < 0.01);
});

test('hızlı top ince duvardan geçmez', () => {
  const d = dunyaKur({ g: 0 }); kutu(d, 0, 0, { en: 1, yogunluk: 0 });
  const c = top(d, -50, 14000); fizikAdim(d, 1 / 60);
  assert.ok(c.x < -10 && c.vx < 0 && d.temas.some((p) => p.guc > 0));
});

test('esnek top art arda sekmelerde bırakıldığı yüksekliği aşmaz', () => {
  const d = dunyaKur({ duvar: { alt: 210 } }); const c = top(d, 0, 0);
  for (let i = 0; i < 2400; i++) { fizikAdim(d, 1 / 120); assert.ok(c.y > -0.1); }
});

test('bir adımın alt temasları tek normal darbede toplanır', () => {
  const d = dunyaKur({ duvar: { alt: 10 } }); const c = top(d, 0, 0);
  fizikAdim(d, 1 / 60);
  assert.equal(d.temas.length, 1); assert.ok(Math.abs(d.temas[0].guc / c.m - 15) < 1e-6);
});

test('merkez dışı çarpışma kutuyu döndürür ve doğrusal momentumu korur', () => {
  const d = dunyaKur({ g: 0 }); const a = top(d, -60, 200); a.y = -10;
  const b = kutu(d, 0, 0, { aci: 0.1 }); kos(d, 0.3);
  assert.ok(Math.abs(b.va) > 0.1);
  assert.ok(Math.abs(a.m * a.vx + b.m * b.vx - 200 * a.m) < 1e-6);
});

test('ağır dairelerin arasında kalan küçük daire ezilip kalmaz', async () => {
  const S = await import('../../src/oyunlar/atari/teker.js'); const { rastKur } = await import('../../src/oyunlar/atari/kacak-yaris.js');
  let enUzun = 0;
  for (let no = 1; no <= 12; no++) {
    const r = rastKur(no * 7919); const s = S.tekerKur(r); let once = new Map();
    for (let i = 0; i < 9000 && !s.bitti; i++) {
      if (i % 66 === 0) S.birak(s, r() * S.W); S.tekerAdim(s, 1 / 120); if (i % 4) continue; const simdi = new Map();
      for (const a of s.teker) for (const b of s.teker) {
        if (a.id >= b.id || a.r + b.r - Math.hypot(a.x - b.x, a.y - b.y) < 0.2 * Math.min(a.r, b.r)) continue;
        const k = `${a.id}/${b.id}`; simdi.set(k, (once.get(k) ?? 0) + 1); enUzun = Math.max(enUzun, simdi.get(k) / 30);
      }
      once = simdi;
    }
  }
  assert.ok(enUzun < 1, `beşte birinden çok iç içe kalma: ${enUzun.toFixed(2)} sn`);
});
