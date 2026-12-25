import { test } from 'node:test';
import assert from 'node:assert/strict';
import { espnOku, kutuOku, birlestir } from '../../araclar/istatistik.mjs';
import { haftaIstatistigi } from '../../src/platform/oyuncu-kart.js';

test('ESPN: takım aksansız adla bulunur, oynamayan ve numarasız oyuncu atlanır', () => {
  const st = (o) => Object.entries(o).map(([name, value]) => ({ name, value })); const o = { rosters: [{ team: { displayName: 'Besiktas' }, roster: [{ jersey: '10', stats: st({ appearances: 1, goalAssists: 1, totalShots: 3, shotsOnTarget: 2, foulsCommitted: 1 }) }, { jersey: '9', stats: st({ appearances: 0 }) }, { stats: st({ appearances: 1 }) }] }] };
  assert.deepEqual(espnOku(o, 'bjk'), { 10: { as: 1, sut: 3, isb: 2, faul: 1 } }); assert.deepEqual(espnOku(o, 'gs'), {}); assert.deepEqual(espnOku(null, 'gs'), {});
});
test('Highlightly: top çalma, araya girme ve xG okunur; istatistik dizi de tek kayıt da olabilir', () => {
  const s = { assists: 0, shotsTotal: 2, shotsOnTarget: 1, fouledOthers: 1, goalsSaved: 0, tacklesTotal: 3, interceptionsTotal: 2, passesKey: 1, dribblesSuccessful: 1, duelsWon: 6, expectedGoals: 0.4567 }; const t = (x) => [{ team: { name: 'Fenerbahçe' }, players: [{ shirtNumber: 91, minutesPlayed: 90, matchRating: '7.4', statistics: x }, { shirtNumber: 1, minutesPlayed: 0, statistics: x }] }];
  const b = { as: 0, sut: 2, isb: 1, faul: 1, kur: 0, tc: 3, ak: 2, kp: 1, cal: 1, ik: 6, xg: 0.46, not: 7.4 }; assert.deepEqual(kutuOku(t(s), 'fb'), { 91: b }); assert.deepEqual(kutuOku(t([s]), 'fb'), { 91: b }); assert.deepEqual(kutuOku({ message: 'x' }, 'fb'), {});
});
test('kaynaklar birleşir ve oyuncunun hafta kaydına eklenir', () => {
  const ek = birlestir({ 10: { as: 1, sut: 3 } }, { 10: { sut: 4, tc: 2 }, 5: { tc: 1 } }); assert.deepEqual(ek, { 10: { as: 1, sut: 4, tc: 2 }, 5: { tc: 1 } });
  const h = { bjk: { rakip: 'X', evMi: true, at: 1, ye: 0, l: [{ no: 10, ad: 'ORKUN KÖKÇÜ', ilk: true, gol: 0, kk: 0, kir: 0, dk: 90, sari: 0 }], ek } }; const s = haftaIstatistigi({ t: 'bjk', no: 10, ad: 'Orkun Kökçü' }, h); assert.deepEqual([s.as, s.tc, s.dk], [1, 2, 90]);
});
