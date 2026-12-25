import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { armaAdresi, armaHtml, basHarf } from '../../src/platform/arma.js';
import { karne } from '../../src/platform/oyuncu-detay.js';
import { formaModeli } from '../../src/platform/oyuncu-uc.js';

const oku = (f) => JSON.parse(readFileSync(new URL(`../../data/${f}`, import.meta.url), 'utf8'));
test('lig ve form listesindeki her kulübün arması bulunur, kimlik ile ad aynı armayı verir', () => {
  for (const m of [...oku('maclar.json').maclar, ...oku('iddaa.json').maclar]) for (const t of [m.ev, m.dep]) { const u = armaAdresi(t); assert.ok(u, t.ad); assert.equal(armaAdresi({ id: '', ad: t.ad }), u, t.ad); }
  for (const l of Object.values(oku('maclar.json').form)) for (const m of l) assert.ok(armaAdresi({ id: '', ad: m.rakip }), m.rakip);
});
test('bilinmeyen kulüpte resim yok, baş harfler kalır ve ad güvenli yazılır', () => {
  assert.equal(armaAdresi({ id: 'x', ad: 'Ajax' }), null); assert.equal(basHarf('İstanbul Başakşehir'), 'İB'); assert.equal(basHarf(''), '?');
  const h = armaHtml({ id: 'x', ad: '<b>' }, '<i'); assert.ok(!h.includes('<img') && h.includes('&lt;'));
});
test('karne: gol, kart ve gol yememe vurgulanır', () => {
  const k = Object.fromEntries(karne({ dk: 90, gol: 2, kk: 0, sari: 1, kir: 1, ilk: false, ye: 0, at: 2 }).map(([a, b, v]) => [a, [b, v]]));
  assert.deepEqual(k.Gol, [2, 'iyi']); assert.deepEqual(k['Sarı kart'], [1, 'sari']); assert.deepEqual(k['Kırmızı kart'], [1, 'kotu']); assert.deepEqual(k['Yenen gol'], [0, 'iyi']); assert.equal(k.Kadro[0], 'Yedek');
});
test('üç takımın ve kalecinin forma modeli bozuk nokta içermez', () => { for (const t of ['gs', 'fb', 'bjk', 'kaleci']) { const v = formaModeli(t); assert.ok(v.length > 1000 && v.length % 30 === 0 && v.every(Number.isFinite), t); } });
test('ayrıntılı karne: gelen sayılar kutu olur, gelmeyen kutu olmaz; kalecide kurtarış öne geçer', () => {
  const t = { dk: 90, gol: 1, kk: 0, sari: 0, kir: 0, ilk: true, ye: 1, at: 2, as: 2, sut: 4, isb: 1, faul: 0 }; const ad = (s, k) => karne(s, k).map(([a]) => a);
  assert.deepEqual(ad(t), ['Süre', 'Gol', 'Asist', 'Şut', 'İsabetli şut', 'Faul']); const k = Object.fromEntries(karne({ ...t, tc: 3, ak: 0, xg: 0.8, xa: 0.05, kp: 2, cal: 1, ik: 6, sari: 1 }).map(([a, b, v]) => [a, [b, v]]));
  assert.deepEqual([k.Asist, k['Top çalma'], k['Araya girme'], k.xG, k.xA, k['Sarı kart']], [[2, 'iyi'], [3, 'iyi'], [0, ''], ['0,80', 'iyi'], ['0,05', ''], [1, 'sari']]);
  assert.deepEqual(ad({ ...t, kur: 4 }, true).slice(0, 3), ['Süre', 'Kurtarış', 'Yenen gol']);
});
