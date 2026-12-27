import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { insanCoz, KEMIK } from '../../src/oyunlar/dovus/insan.js';
import { kosucuKur, kosucuDurum } from '../../src/oyunlar/kosu/hareket.js';
import { uygula } from '../../src/uc/matris.js';

const b = readFileSync('dovus/insan.bin'); const E = insanCoz(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)).eklem;
const poz = kosucuKur(JSON.parse(readFileSync('kosu/hareket.json', 'utf8')), E);
const yer = (ke, ad) => uygula(ke.subarray(KEMIK.indexOf(ad) * 16, KEMIK.indexOf(ad) * 16 + 16), E[ad]);
const parmak = (ke, y) => uygula(ke.subarray(KEMIK.indexOf(`${y} Foot`) * 16, KEMIK.indexOf(`${y} Foot`) * 16 + 16), E[`${y} Toe0`]);
const oyna = (g, sn, once = {}) => { const d = kosucuDurum(); let ke; for (let i = 0; i < 90; i++) ke = poz(d, { hiz: 14, dt: 1 / 60, ...once }); for (let i = 0; i < sn * 60; i++) ke = poz(d, { hiz: 14, dt: 1 / 60, ...g }); return ke; };
const uz = (a, c) => Math.hypot(...a.map((v, i) => v - c[i]));

test('kemik boyları hiçbir harekette değişmez, sayılar sağlam kalır', () => {
  for (const g of [{}, { hava: 0.5 }, { hava: -0.5 }, { kay: true }, { sendele: 0.6 }, { dus: 0.7 }, { yan: 1 }]) {
    const ke = oyna(g, 0.5); assert.ok(ke.every(Number.isFinite));
    for (const [a, c] of [['L Thigh', 'L Calf'], ['L Calf', 'L Foot'], ['R UpperArm', 'R Forearm'], ['Neck', 'Head'], ['Pelvis', 'R Thigh']]) assert.ok(Math.abs(uz(yer(ke, a), yer(ke, c)) - uz(E[a], E[c])) < 0.004, `${JSON.stringify(g)} ${a}`);
  }
});
test('koşarken ayaklar yere basar, bacaklar sırayla öne gider, kollar ters çalışır', () => {
  const d = kosucuDurum(); let enaz = 9; let ters = 0; let n = 0; const on = new Set();
  for (let i = 0; i < 120; i++) { const ke = poz(d, { hiz: 14, dt: 1 / 60 }); const [l, r] = [parmak(ke, 'L'), parmak(ke, 'R')]; enaz = Math.min(enaz, l[1], r[1]); on.add(l[2] > r[2]); const kol = yer(ke, 'L Hand')[2] - yer(ke, 'R Hand')[2]; if (Math.abs(l[2] - r[2]) > 0.3) { n++; if (kol * (l[2] - r[2]) < 0) ters++; } }
  assert.ok(enaz > -0.06 && enaz < 0.08, `ayak ${enaz}`); assert.equal(on.size, 2); assert.ok(ters / n > 0.7, `${ters}/${n}`);
});
test('kayarken baş engelin altında, kalça yere yakın; zıplarken dizler karında', () => {
  const k = oyna({ kay: true }, 0.35); assert.ok(yer(k, 'Head')[1] < 0.72, yer(k, 'Head')[1].toFixed(2)); const kalca = yer(k, 'Pelvis')[1]; assert.ok(kalca > 0.12 && kalca < 0.4); for (const y of ['L', 'R']) assert.ok(parmak(k, y)[1] > -0.05, `${y} ayak ${parmak(k, y)[1].toFixed(2)}`); assert.ok(Math.max(parmak(k, 'L')[2], parmak(k, 'R')[2]) > 0.6, 'ayak önde kayar');
  const z = oyna({ hava: 0 }, 0.25); assert.ok(Math.max(yer(z, 'L Calf')[1], yer(z, 'R Calf')[1]) > yer(z, 'Pelvis')[1] - 0.12);
});
test('düşen yere serilir, hareketler sıçramadan geçer', () => {
  const f = oyna({ dus: 1 }, 0.9); assert.ok(yer(f, 'Head')[1] < 0.5 && yer(f, 'Pelvis')[1] < 0.35); for (const y of ['L', 'R']) assert.ok(parmak(f, y)[1] > -0.06);
  const d = kosucuDurum(); let once = null; let en = 0; const sira = [{}, { hava: 0.8 }, { hava: -0.5 }, {}, { kay: true }, {}, { sendele: 0.7 }, {}];
  for (const g of sira) for (let i = 0; i < 24; i++) { const ke = poz(d, { hiz: 16, dt: 1 / 60, ...g }); const h = yer(ke, 'Head'); if (once) en = Math.max(en, uz(h, once)); once = h; } assert.ok(en < 0.22, `baş bir karede ${en.toFixed(2)} m oynadı`);
});
