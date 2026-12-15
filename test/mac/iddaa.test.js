import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as I from '../../src/platform/iddaa-mantik.js';
import { defter } from '../../src/platform/coin-mantik.js';
import { maclariKur, siradakiHafta } from '../../araclar/iddaa.mjs';

const sezon = () => JSON.parse(readFileSync(new URL('./ornek/sezon-2026-27.json', import.meta.url), 'utf8'));
const T = (s) => Date.parse(`2026-12-${s}:00+03:00`);
const mac = (id, gun, skor = null, ek = {}) => ({ macId: id, hafta: 16, tarih: `2026-12-${gun}:00+03:00`, skor, oran: { MS1: 2, MSX: 3, MS2: 4 }, ...ek });
const harita = (...l) => Object.fromEntries(l.map((m) => [m.macId, m]));
const kupon = (yatir, zaman, sec) => ({ yatir, zaman: T(zaman), sec: Object.fromEntries(Object.entries(sec).map(([id, [s, o]]) => [id, { s, o }])) });

test('her seçenek skora göre doğru sonuçlanır', () => {
  const tutan = (ev, dep) => I.PAZARLAR.flatMap((p) => p.sec.map(([k]) => k)).filter((k) => I.secimTuttu(k, { ev, dep })).join(' ');
  assert.equal(tutan(2, 1), 'MS1 CS1X CS12 UST VAR');
  assert.equal(tutan(0, 0), 'MSX CS1X CSX2 ALT YOK');
  assert.equal(tutan(0, 2), 'MS2 CS12 CSX2 ALT YOK');
});

test('gerçek sezon verisinden 16. hafta: 9 maç, makul oranlar, favoriler doğru', () => {
  const s = sezon(); const l = maclariKur(s.fikstur, [], s.detay, T('15T23:00'));
  assert.equal(l.length, 9); assert.ok(l.every((m) => m.hafta === 16 && m.tarih && !m.iade));
  for (const m of l) {
    const pay = 1 / m.oran.MS1 + 1 / m.oran.MSX + 1 / m.oran.MS2;
    assert.ok(pay > 1.12 && pay < 1.18, `${m.macId} ${pay}`);
    for (const o of Object.values(m.oran)) assert.ok(o === null || (o >= 1.03 && o <= 50));
  }
  const gs = l.find((m) => m.macId === '317925'); assert.ok(gs.oran.MS1 < 1.4 && gs.oran.MS2 > 5);
});

test('yayınlanan oran sabit kalır, hafta bitince sonraki hafta açılır', () => {
  const s = sezon(); const ilk = maclariKur(s.fikstur, [], s.detay, T('15T23:00'));
  const sonraki = { ...s.fikstur.at(-1), hafta: 17, macId: 'y1', skor: null };
  const f = [...s.fikstur.map((m) => (m.hafta === 16 ? { ...m, skor: { ev: 5, dep: 0 } } : m)), sonraki];
  assert.equal(siradakiHafta(f, ilk), 17);
  const iki = maclariKur(f, ilk, {}, T('22T01:00'));
  assert.equal(iki.length, 10); assert.deepEqual(iki.find((m) => m.macId === '317925').oran, ilk.find((m) => m.macId === '317925').oran);
  assert.deepEqual(iki.find((m) => m.macId === '317925').skor, { ev: 5, dep: 0 });
});

test('ertelenen maç iade olur, karar kalıcıdır ve sonraki haftayı tutmaz', () => {
  const s = sezon(); const ilk = maclariKur(s.fikstur, [], s.detay, T('15T23:00'));
  const f = s.fikstur.map((m) => (m.hafta === 16 && m.macId !== '317919' ? { ...m, skor: { ev: 1, dep: 0 } } : m));
  f.push({ ...f.at(-1), hafta: 17, macId: 'y1', skor: null });
  assert.equal(maclariKur(f, ilk, {}, T('22T12:00')).find((m) => m.macId === '317919').iade, undefined);
  const e = maclariKur(f, ilk, { 317919: { tarih: '2027-01-27T20:00:00+03:00' } }, T('22T12:00'));
  assert.equal(e.find((m) => m.macId === '317919').iade, true); assert.equal(siradakiHafta(f, e), 17);
  const g = f.map((m) => (m.macId === '317919' ? { ...m, skor: { ev: 3, dep: 0 } } : m));
  assert.equal(maclariKur(g, e, {}, T('30T12:00')).find((m) => m.macId === '317919').skor, null);
});

test('resmî oran girilince yerine geçer, eksik girilen tür Garaj oranıyla kalır', () => {
  const r = I.oranBirlestir({ MS1: 2, MSX: 3, MS2: 4, ALT: 1.8, UST: 1.7 }, { MS1: 1.5, MSX: 3.6, MS2: 4.2, ALT: 2 });
  assert.equal(r.kaynak, 'iddaa'); assert.equal(r.oran.MS1, 1.5); assert.equal(r.oran.ALT, 1.8); assert.equal(r.oran.CS1X, 1.05);
});

test('kupon: hepsi tutarsa öder, biri yatarsa yatar, iade 1,00 sayılır', () => {
  const m = harita(mac('a', '18T20:00', { ev: 1, dep: 0 }), mac('b', '19T20:00', { ev: 1, dep: 1 }), mac('c', '20T20:00'), mac('d', '20T20:00', null, { iade: true }));
  const s = (sec) => I.kuponSonucu(kupon(100, '17T10:00', sec), m);
  assert.deepEqual([s({ a: ['MS1', 2], b: ['MSX', 3] }).durum, s({ a: ['MS1', 2], b: ['MSX', 3] }).odenen], ['tuttu', 600]);
  assert.equal(s({ a: ['MS2', 4], c: ['MS1', 2] }).durum, 'yatti');
  assert.equal(s({ a: ['MS1', 2], c: ['MS1', 2] }).durum, 'bekliyor');
  assert.equal(s({ a: ['MS1', 2], d: ['MS1', 2] }).odenen, 200);
  assert.deepEqual([s({ d: ['MS1', 2] }).durum, s({ d: ['MS1', 2] }).odenen], ['iade', 100]);
});

test('hile korumaları: maç başladıktan sonra, şişirilmiş oran, fazla coin', () => {
  const m = harita(mac('a', '18T20:00', { ev: 1, dep: 0 }), mac('b', '20T20:00'));
  assert.equal(I.kuponSonucu(kupon(100, '18T20:00', { a: ['MS1', 2] }), m).durum, 'gecersiz');
  assert.equal(I.kuponSonucu(kupon(100, '17T10:00', { a: ['MS1', 90] }), m).odenen, 200);
  const d = defter({ kuponlar: { h16: { u: { x: kupon(800, '17T10:00', { b: ['MS1', 2] }), y: kupon(300, '17T11:00', { b: ['MS2', 4] }) } } }, maclar: Object.values(m) });
  assert.deepEqual([d.uye('u'), d.kupon.h16.u[1].durum], [{ bakiye: 200, oyunda: 800 }, 'gecersiz']);
});

test('kazanılan coin maç bitince oynanır, bitmeden oynanamaz', () => {
  const maclar = [mac('a', '18T20:00', { ev: 1, dep: 0 }), mac('b', '20T20:00')]; const x = kupon(1000, '17T10:00', { a: ['MS1', 2] });
  const b = (y) => defter({ kuponlar: { h16: { u: { x, y } } }, maclar }).uye('u').bakiye;
  assert.equal(b(kupon(1500, '19T10:00', { b: ['MS1', 2] })), 500); assert.equal(b(kupon(1500, '18T20:30', { b: ['MS1', 2] })), 2000);
});

test('hafta ve sezon tablosu; başka haftanın maçıyla kupon sayılmaz', () => {
  const l = [mac('a', '18T20:00', { ev: 1, dep: 0 }), mac('z', '28T20:00', null, { hafta: 17 })];
  const k = { h16: { u1: { x: kupon(100, '17T10:00', { a: ['MS1', 2] }) }, u2: { x: kupon(500, '17T10:00', { a: ['MSX', 3] }) } }, h17: { u2: { x: kupon(500, '17T10:00', { a: ['MS1', 2] }) } } };
  assert.equal(I.aktifHafta(l), 17); assert.ok(I.haftaBitti(l, 16)); assert.ok(!I.haftaBitti(l, 17));
  const d = defter({ kuponlar: k, maclar: l });
  assert.deepEqual(I.sezonTablosu(d.kupon, l), [{ uyeId: 'u1', kar: 100, hafta: 1, birinci: 1 }, { uyeId: 'u2', kar: -500, hafta: 1, birinci: 0 }]);
  assert.deepEqual(I.haftaTablosu(d.kupon.h17), []);
});
