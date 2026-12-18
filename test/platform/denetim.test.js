import test from 'node:test';
import assert from 'node:assert/strict';
import { defter } from '../../src/platform/coin-mantik.js';
import { kaynaklar, enBuyukler, masaKontrol, kmasaKontrol, botKontrol, rakipler, uyeMasalari } from '../../src/platform/denetim-mantik.js';
import { masaOynat } from '../../src/masa/masa-mantik.js';
import { kmasaOynat } from '../../src/masa/kmasa-mantik.js';
import { botHamle } from '../../src/masa/bot-zeka.js';
const T = 1797000000000;
const kur = () => { const m = { oyun: 'tavla', bahis: 100, sure: 600, kurucu: 'a', katilim: { uye: 'b', zaman: T } }; const h = []; for (let i = 0; i < 900; i++) { const o = masaOynat('t1', m, h); if (o.s.bitti) return { m, h, k: o.kim[o.s.bitti.kazanan] }; h.push({ h: botHamle('tavla', o.s), u: o.kim[o.s.sira], z: T + (i + 1) * 1000 }); } };
test('döküm bakiyeyi birebir açıklar', () => {
  const g = { a: { 20798: Date.parse('2026-12-11T10:00:00+03:00') } }; const masalar = { x: { oyun: 'tavla', bahis: 100, kurucu: 'a', katilim: { uye: 'b', zaman: T }, sonuc: { kazanan: 'a', zaman: T + 9 } } }; const bot = { a: { q: { o: 'zar', b: 50, n: 2, z: T + 20, s: { p: 0, z: T + 30 } } } }; const kasa = { a: { s1: { o: 'slot', b: 10, z: T + 40 } } };
  const d = defter({ gunluk: g, masalar, bot, kasa, simdi: T + 99, dokum: 'a' }); const k = kaynaklar(d.satir); assert.equal(1000 + k.reduce((t, x) => t + x.net, 0), d.uye('a').bakiye); assert.equal(d.satir.at(-1).b, d.uye('a').bakiye); assert.equal(k.find((x) => x.t === 'masa').net, 100); assert.equal(k.find((x) => x.t === 'bot').net, -50); assert.equal(k.find((x) => x.t === 'slot').adet, 1); assert.deepEqual(enBuyukler(d.satir)[0].net, 100); assert.deepEqual(defter({ gunluk: g }).satir, []);
});
test('uydurma masa sonucu yakalanır, gerçek sonuç, çekilme ve süre kabul edilir', () => {
  const { m, h, k } = kur(); const r = (s, l = h) => masaKontrol('t1', { ...m, sonuc: s }, l); const z = T + 1e6; const diger = k === 'a' ? 'b' : 'a';
  assert.equal(r({ kazanan: k, neden: 'topladi', yazan: k, zaman: z }), 'tamam'); assert.equal(r({ kazanan: diger, neden: 'topladi', yazan: diger, zaman: z }), 'farkli');
  const yarim = h.slice(0, 5); assert.equal(r({ kazanan: 'a', neden: 'mars', yazan: 'a', zaman: z }, yarim), 'farkli'); assert.equal(r({ kazanan: 'a', neden: 'cekildi', yazan: 'b', zaman: z }, yarim), 'tamam'); assert.equal(r({ kazanan: 'a', neden: 'cekildi', yazan: 'a', zaman: z }, yarim), 'farkli');
  const o = masaOynat('t1', m, yarim); const bekleyen = o.kim[1 - o.s.sira]; assert.equal(r({ kazanan: bekleyen, neden: 'sure', yazan: bekleyen, zaman: o.bitis + 5 }, yarim), 'tamam'); assert.equal(r({ kazanan: bekleyen, neden: 'sure', yazan: bekleyen, zaman: o.bitis - 60000 }, yarim), 'farkli'); assert.equal(r({ kazanan: 'berabere', neden: 'anlasma', yazan: 'a', zaman: z }, yarim), 'farkli');
});
test('çok kişilik masa: pay hamlelerle karşılaştırılır', () => {
  const m = { oyun: 'zar', bahis: 50, ek: 1, sure: 60, basla: { z: T }, oyuncu: { 0: { u: 'a', z: 1 }, 1: { u: 'b', z: 2 } } }; const h = {}; let o; for (let i = 0; i < 40; i++) { o = kmasaOynat('z1', m, h, {}, {}); if (o.s.bitti) break; h[i] = { h: 'z', u: o.kim[o.bekleyen[0]].u, z: T + (i + 1) * 999 }; }
  const pay = { a: o.s.bitti.pay[0], b: o.s.bitti.pay[1] }; assert.equal(kmasaKontrol('z1', { ...m, sonuc: { pay } }, h), 'tamam'); assert.equal(kmasaKontrol('z1', { ...m, sonuc: { pay: { a: pay.b, b: pay.a } } }, h), 'farkli'); assert.equal(kmasaKontrol('p1', { ...m, oyun: 'pisti', sonuc: { pay } }, {}, {}, {}), 'eksik');
});
test('bot ve rakip izleri', () => {
  const b = botKontrol({ a: { o: 'satranc', b: 50, n: 2, z: T, s: { p: 100, z: T + 2000 } }, c: { o: 'zar', b: 50, n: 4, z: T, s: { p: 200, z: T + 9000 } }, d: { o: 'zar', b: 50, n: 4, z: T, s: { p: 170, z: T + 9000 } }, e: { o: 'zar', b: 10, n: 2, z: T } }); assert.deepEqual([b.oyun, b.kazandi, b.kisa.length, b.tuhaf.length, b.yarim], [3, 3, 1, 1, 1]);
  const m = Object.fromEntries([0, 1, 2].map((i) => [`m${i}`, { oyun: 'tavla', bahis: 100, kurucu: 'b', katilim: { uye: 'a', zaman: T }, sonuc: { kazanan: 'a', zaman: T + 5000 } }])); const g = { m0: true, m1: true, m2: true }; assert.deepEqual(rakipler('a', m, {}, g), [{ r: 'b', oyun: 3, kazandi: 3, hizli: 3, net: 300 }]); assert.equal(uyeMasalari('a', m, {}, g).length, 3);
});
