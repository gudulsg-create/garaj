import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import * as K from '../../src/oyunlar/atari/kacak.js';
import { rastKur } from '../../src/oyunlar/atari/kacak-yaris.js';
import * as U from '../../src/oyunlar/atari/ucus.js';
import * as P from '../../src/oyunlar/atari/parca.js';

function yol(tohum) {
  const r = rastKur(tohum); let say = 0;
  const s = K.kacakKur(() => { say++; return r(); }, 1500); const liste = [];
  for (let i = 0; i < 30000 && !s.vardi; i++) {
    const id = s.sonId; K.kacakAdim(s, 1 / 120);
    if (id !== s.sonId) for (const e of [...s.engel, ...s.esya]) {
      if (e.id > id) liste.push([e.id, e.t, e.serit, e.d, e.renk, e.y]);
    }
  }
  assert.ok(s.vardi);
  liste.sort((a, b) => a[0] - b[0]);
  return [say, createHash('sha256').update(JSON.stringify(liste)).digest('hex')];
}

test('yarışta eski parkur, eşyalar ve rast çağrıları korunur', () => {
  assert.deepEqual(yol(42), [594, 'e336aa5deb870465c1037fc73944e87b5d9ab0f39030cc7decda9890ce7e21a8']);
  assert.deepEqual(yol(7919), [553, '0489be7b8ab02d23aa0c9fa60ed2fdf2df274cb908dad534a1eb4a89959b3c68']);
});

function kos(s, n, adim = U.ucusAdim, hz = 120) {
  for (let i = 0; i < n; i++) adim(s, 1 / hz);
  return s;
}
function uc() {
  const s = U.ucusKur(() => 0.5); U.zipla(s); kos(s, 1); return s;
}
test('minder üstten bir kez puan verir, yandan bitirir, kalkan tek darbe emer', () => {
  const s = uc(); const e = s.engel[0];
  for (let i = 0; i < 2; i++) {
    e.x = 112; s.y = e.alt.y - 22; s.vy = 240; kos(s, 3);
    assert.ok(!s.bitti && s.vy < 0 && e.alt.ez > 0 && e.alt.ez <= 1);
  }
  assert.equal(s.pat.filter((p) => p.tur === 'yay').length, 1);
  s.kalkan = true;
  for (const b of [false, true]) {
    s.dokunmaz = 0; e.x = 152; s.y = e.alt.y + 15; kos(s, 1);
    assert.equal(s.bitti, b); assert.equal(s.kalkan, false);
    if (!b) assert.ok(s.dokunmaz >= 1.19 && s.vy < 0);
  }
  kos(s, 73); assert.equal(s.pat.length, 0);
});
test('süzülme, nefes ve adım bağımsızlığı', () => {
  const dene = (hz) => {
    const s = uc(); U.tut(s, true); kos(s, hz, U.ucusAdim, hz);
    const n = s.nefes; assert.ok(n < 1 && n >= 0 && s.vy < 200);
    U.tut(s, false); kos(s, hz / 4, U.ucusAdim, hz); assert.ok(s.nefes > n);
    return [s.y, s.vy, s.aci, s.yol];
  };
  assert.deepEqual(dene(60), dene(120));
});
test('sarkaç küçük açı dönemi ve ilk sekiz sabit lamba', () => {
  const s = uc(); const l = s.engel[0].lamba;
  assert.equal(l.aci, 0); l.aci = 0.05; l.va = 0;
  const gecis = [];
  for (let i = 0; i < 400; i++) {
    const a = l.aci; s.engel[0].x = 360; s.y = 220; s.vy = 0; kos(s, 1);
    if (a > 0 && l.aci <= 0) gecis.push(i);
  }
  assert.ok(Math.abs((gecis[1] - gecis[0]) / 120 - 2 * Math.PI * Math.sqrt(l.boy / 1450)) < 0.02);
});

function puf() { const s = K.kacakKur(rastKur(9)); s.sira = 1e6; return s; }
test('20. kapak, turbo, ileri ve yana savrulma, süreler', () => {
  const s = puf(); s.somun = 19; s.x = -0.4;
  s.esya.push({ id: 2, t: 'somun', serit: 1, d: 0, y: 0.6 });
  s.engel.push({ id: 1, t: 'kamyonet', renk: 2, serit: 1, d: 0 });
  kos(s, 1, K.kacakAdim); assert.equal(s.turbo, 3); assert.equal(s.engel.length, 0);
  const u = s.ucan[0]; assert.ok(u.vd > 0 && u.vy > 0 && u.vx > 0);
  assert.equal(s.bonus, 15); assert.equal(K.puani(s), 115);
  kos(s, 301, K.kacakAdim); assert.equal(s.ucan.length, 0);
  kos(s, 60, K.kacakAdim); assert.ok(!s.turbo && s.dokunmaz > 0.77);
});
test('kısa atlayış da ruloyu aşar, havada dönüş korunur', () => {
  const tepe = (kisa) => {
    const s = puf(); kos(s, 60, K.kacakAdim); const w = s.donmeHizi;
    s.engel.push({ t: 'varil', serit: 1, d: s.yol + 3.2 });
    K.kacakHareket(s, 'zipla'); if (kisa) K.birak(s);
    let y = 0;
    for (let i = 0; i < 100; i++) { kos(s, 1, K.kacakAdim); y = Math.max(y, s.y); if (i < 40) assert.equal(s.donmeHizi, w); }
    assert.ok(!s.bitti); return y;
  };
  const k = tepe(true); assert.ok(k >= 0.85 && k < tepe(false) - 0.3);
});
test('hamle, seri, sınır, tek geri alma ve kalıcı seviye', () => {
  const s = P.parcaKur(() => 0); s.geri = 1; s.seri = 2; s.enUst = 6;
  for (const t of s.taslar) t.k = 6;
  const eski = structuredClone(s); const h = P.hamle(s, 'sol', () => 0);
  assert.equal(h.kazanc, 140); assert.equal(s.geri, 2); assert.equal(s.seri, 3);
  assert.ok(P.geriAl(s)); assert.deepEqual(s, { ...eski, enUst: 7 }); assert.ok(!P.geriAl(s));
  P.hamle(s, 'sol', () => 0); assert.equal(s.geri, 1);
  assert.ok(P.geriAl(s)); P.hamle(s, 'sol', () => 0); assert.ok(!P.geriAl(s));
  const a = P.parcaKur(() => 0); P.kaydir(a, 'sol');
  assert.equal(a.taslar.length, 1); assert.equal(a.seri, 0); assert.ok(!P.geriAl(a));
  a.seri = 6; assert.equal(P.hamle(a, 'sag', () => 0).seri, 0);
});


test('uçuş dengesi: karar aralığına göre ilk 40 geçiş', (t) => {
  const ort = [24, 12, 2].map((ara) => {
    let toplam = 0;
    for (let n = 1; n <= 20; n++) {
      const s = U.ucusKur(rastKur(n * 977)); U.zipla(s);
      for (let i = 0; i < 9000 && !s.bitti && s.gecilen < 40; i++) {
        if (i % ara === 0) {
          const e = s.engel.find((e) => e.x > 48);
          if (s.y > (e?.orta ?? 280) + 28) U.zipla(s);
        }
        kos(s, 1);
      }
      toplam += s.gecilen;
    }
    return toplam / 20;
  });
  t.diagnostic(ort.join(' / ')); assert.ok(ort[0] >= 2 && ort[1] > ort[0] && ort[2] >= 39);
});

test('kapak serisi, kıl payı ve üst geçiş sınırı', () => {
  const s = uc();
  for (const [i, e] of s.engel.entries()) {
    e.x = 100; e.somun = e.orta; s.y = e.orta; s.vy = 0; kos(s, 1);
    e.x = 40; kos(s, 1);
    if (i === 2) break;
  }
  assert.equal(s.seri, 3); assert.equal(s.puan, 10);
  const a = uc(); const e = a.engel[0]; e.x = 100; a.y = e.lamba.y + 26; a.vy = 0;
  kos(a, 1); e.x = 39; kos(a, 2); assert.equal(a.puan, 2);
  const b = uc(); b.engel[0].x = 130; b.y = 55; b.vy = 0;
  kos(b, 1); assert.ok(!b.bitti); kos(b, 30); assert.ok(b.bitti);
});

test('yumuşak lamba teması sektirir, sert darbe bitirir', () => {
  for (const hiz of [-65, -350]) {
    const s = uc(); const e = s.engel[0]; e.x = 101; s.y = e.lamba.y + 21.2; s.vy = hiz;
    kos(s, 1); assert.equal(s.bitti, hiz === -350);
    if (!s.bitti) assert.ok(s.vy > 0);
  }
});

test('puf kıl payı serisi dörtle sınırlı, yarışta bonus yok', () => {
  for (const hedef of [0, 800]) {
    const s = puf(); s.hedef = hedef;
    for (let i = 0; i < 5; i++) {
      s.engel.push({ id: i, t: 'koni', d: s.yol, serit: 1 });
      s.y = 0.7; s.vy = 0; kos(s, 13, K.kacakAdim);
    }
    assert.equal(s.seri, hedef ? 0 : 4); assert.equal(s.bonus, hedef ? 0 : 42);
    if (!hedef) assert.ok(s.pat.some((p) => p.tur === 'kil'));
    s.engel.push({ id: 6, t: 'koni', d: s.yol, serit: 0 });
    kos(s, 14, K.kacakAdim); assert.equal(s.seri, 0);
  }
});

test('puf şerit süresi, iniş tamponu ve 60/120 Hz eşitliği', () => {
  const dene = (hz) => {
    const s = puf(); K.kacakHareket(s, 'sol');
    kos(s, hz / 6, K.kacakAdim, hz); assert.ok(Math.abs(s.x + K.SERIT) < 0.11);
    K.kacakHareket(s, 'zipla'); kos(s, hz * 2 / 3, K.kacakAdim, hz);
    assert.equal(K.kacakHareket(s, 'zipla'), false);
    kos(s, hz / 10, K.kacakAdim, hz); assert.ok(s.vy > 0 && s.ez > 0 && !s.tampon);
    delete s.rast; return structuredClone(s);
  };
  assert.deepEqual(dene(60), dene(120));
});

test('boş hamle hak harcamaz, üst seri %50 ve hak üçle sınırlı', () => {
  const s = P.parcaKur(() => 0); s.seri = 8; s.enUst = 7;
  for (const t of s.taslar) t.k = 7;
  assert.equal(P.hamle(s, 'sol', () => 0).kazanc, 384); assert.equal(s.geri, 3);
  const eski = structuredClone(s); assert.equal(P.hamle(s, 'sol', assert.fail), null);
  assert.deepEqual(s, eski); assert.ok(P.geriAl(s)); assert.equal(s.enUst, 8);
});

test('ilk sekiz lamba sabit, dokuzuncu yay üzerinde hareket eder', () => {
  const s = uc(); const gorulen = new Set();
  for (let i = 0; i < 3000 && !s.bitti; i++) {
    const e = s.engel.find((e) => e.x > 48);
    if (s.y > e.orta + 28) U.zipla(s);
    kos(s, 1);
    for (const e of s.engel) {
      const l = e.lamba; gorulen.add(e.id);
      assert.ok(Math.abs(Math.hypot(l.x - e.x, l.y) - l.boy) < 1e-8);
      if (e.id <= 8) assert.equal(Math.abs(l.aci) + Math.abs(l.va), 0);
      else { assert.equal(gorulen.size, 9); assert.ok(l.va !== 0 && l.x !== e.x); return; }
    }
  }
  assert.fail('dokuzuncu lamba oluşmadı');
});

test('puf yüksekten indiğinde ezilir, küçük sekmeden sonra durulur', () => {
  const s = puf(); K.kacakHareket(s, 'zipla'); kos(s, 88, K.kacakAdim);
  assert.ok(s.ez > 0 && s.vy > 0 && s.y < 0.05);
  kos(s, 50, K.kacakAdim); assert.equal(s.y, 0); assert.equal(s.ez, 0);
});
