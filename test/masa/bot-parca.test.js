// Satranç ve dama botu hesabını parçalara böler: ekran donmaz, seçtiği hamle değişmez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { botHesabi, parcaliHesap } from '../../src/masa/bot-zeka.js';
import { satrancKur, satrancUygula, satrancHamleleri, kareAdi } from '../../src/masa/satranc.js';
import { damaKur, damaUygula, damaHamleleri, damaKodu } from '../../src/masa/dama.js';

const rast = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
// Bölünmeden önceki botun (9.0.1) aynı tohum ve aynı düğüm sınırıyla (3904) seçtiği hamleler
const ESKI = {
  satranc: 'f2f4 g8f6 g1f3 e7e5 e2e4 b5a4 a4b5 b5a4 e2e4 f7f5 e2e4 e7e5 g1f3 d7d5 a1a4 f6h5 e2e4 g7g5 g1f3 g7g5 c1e3 d7d5 e2e4 e7e5',
  dama: 'd3-d4 e6-e5 c3-c4 a6-b6 b4xb6xb8 c7-b7 b8xb4 g6-g5 b4xb8 a6-a5 a2-a3 h7-h6 h8xh5xb5 a6xa4 b3-a3 e6-e5 a3xa5 d6-d5 f3-f4 e5xe3xe1 a2-a3 d6-d5 a5-a6 a1xa3xa6',
};
const OYUN = { satranc: [satrancKur, satrancUygula, (s) => satrancHamleleri(s).map((h) => kareAdi(h[0]) + kareAdi(h[1]) + (h[2] ?? ''))], dama: [damaKur, damaUygula, (s) => damaHamleleri(s).map(damaKodu)] };
/** Sahte saat: hesabın her durağı 1 birim, parçaların arası 50 birim sürer. */
function hesapla(oyun, s, tohum, dilim) {
  let t = 0; const g = botHesabi(oyun, s, rast(tohum)); const sayan = { next: (v) => { t++; return g.next(v); } }; const h = parcaliHesap(sayan, 243, dilim, () => t);
  const parca = []; let sonuc; do { const once = t; sonuc = h(); parca.push(t - once); t += 50; } while (sonuc === undefined); return { sonuc, parca };
}
for (const oyun of ['satranc', 'dama']) test(`${oyun} botu: parçalara bölünen hesap eski botla aynı hamleyi seçer`, () => {
  const [kur, uygula, secenekler] = OYUN[oyun]; const eski = ESKI[oyun].split(' '); let s = kur(); const yol = rast(77); let bolunen = 0;
  for (let i = 0; i < 24; i++) {
    const { sonuc, parca } = hesapla(oyun, s, i + 1, 5); assert.equal(sonuc, eski[i], `${i}. hamle`); assert.equal(hesapla(oyun, s, i + 1, Infinity).sonuc, eski[i]); assert.ok(Math.max(...parca) <= 5); bolunen += parca.length > 1;
    const l = secenekler(s); s = uygula(s, l[Math.floor(yol() * l.length)]);
  }
  assert.ok(bolunen >= 15, `${bolunen} hamle bölündü`);
});
test('bölünen hesap yalnız ağır oyunlarda kullanılır', () => { for (const oyun of ['tavla', 'pisti', 'batak', 'kapak']) assert.equal(botHesabi(oyun, {}), null); });
