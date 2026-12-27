import test from 'node:test';
import assert from 'node:assert/strict';
import { sayacMetni, havaiFisek, kar } from '../../src/platform/gun-uc.js';
import { televizyon, EKRAN } from '../../src/platform/tv-duvar-uc.js';
import { TV_AKIS } from '../../src/platform/tv-uc.js';
import { ODA } from '../../src/platform/oda-uc.js';
import { yerlestir } from '../../src/uc/matris.js';

const kur = (oran = 1.1, t = 3) => { const a = new Map(); const yazilar = []; return { t, dt: 0.016, oran, az: false, yazilar, ag(ad, f) { if (!a.has(ad)) a.set(ad, f()); return a.get(ad); }, y: (ad, h) => h, gecen: () => 2, onceki: () => null, yazi: (slot, k) => { yazilar.push(k); return {}; }, foto: () => null }; };
const saglam = (l) => { for (const x of l) assert.ok(x.a?.length && [...x.m].every(Number.isFinite)); };
const kart = (gun, geldi) => ({ tur: 'gun', oyun: 'gun', gun, geldi, hedef: Date.now() + (geldi ? -5000 : 4 * 86400_000 + 3661_000), esit: true, levha: { ust: 'Yılbaşı', buyuk: '4 gün' }, kisi: gun === 'dugun' ? [{ id: 'u13', i: 4, ad: 'Cem', galip: false }] : [], baslik: 'x', rozet: 'YAKINDA' });

test('kalan süre gün ve saate bölünür, geçince sıfırda durur', () => { assert.deepEqual(sayacMetni(4 * 86400_000 + 3661_000), { gun: 4, saat: '01:01:01' }); assert.deepEqual(sayacMetni(59_000), { gun: 0, saat: '00:00:59' }); assert.deepEqual(sayacMetni(-9), { gun: 0, saat: '00:00:00' }); });
test('sayaç yayını televizyonda, akışta ve telefonda geçerli çizilir; kalan süre ekrana yazılır', () => {
  for (const g of ['yilbasi', 'dugun']) for (const geldi of [false, true]) for (const oran of [0.5, 1.1, 2.4]) {
    const K = kur(oran); const l = []; televizyon(K, l, yerlestir(1, 0, -1, 0, -0.6), { no: 'x', sira: 0, adet: 6, yeni: 0, serit: [], kart: kart(g, geldi) }); saglam(l); assert.ok(l.length < 300, String(l.length)); if (!geldi) assert.ok(K.yazilar.some((y) => /4\|01:01/.test(y)), g);
    const q = TV_AKIS.kare(kur(oran), { p: 0, kart: [kart(g, geldi), kart('yilbasi', false)], patla: null }); saglam(q.l);
  }
});
test('kar ve havai fişek ekran boşluğundan taşmaz', () => {
  for (let t = 0; t < 12; t += 0.37) { const l = []; const K = kur(1, t); kar(K, l, [0, 0, 0], EKRAN.en, 1.4, 0.4, 30); havaiFisek(K, l, [0, 0, 0], EKRAN.en, 1.4); saglam(l); for (const x of l) { assert.ok(Math.abs(x.m[12]) <= EKRAN.en / 2); assert.ok(Math.abs(x.m[13]) <= 0.7); } }
});
test('oda önemli günde süslenir, öteki günlerde eskisi gibidir', () => {
  const d = (sus) => ({ ben: 'u1', sus, kisi: [{ id: 'u1', i: 1, ad: 'Ada', kisa: 'Garajda' }, { id: 'u2', i: 2, ad: 'Bora', kisa: '' }], tv: { no: 'x', sira: 0, adet: 0, yeni: 0, serit: [], kart: null } }); const say = (sus, oran) => { const q = ODA.kare(kur(oran), d(sus)); saglam(q.l); return q.l.length; };
  for (const oran of [0.85, 1.9]) { assert.ok(say('yilbasi', oran) > say(null, oran) + 10); assert.ok(say('dugun', oran) > say(null, oran) + 3); }
});
