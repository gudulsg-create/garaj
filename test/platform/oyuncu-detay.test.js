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
