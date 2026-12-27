import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANTRENMAN, otoAntrenman, antrenmanYap } from '../../src/oyunlar/lig/antrenman.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, HAFTA } from '../../src/oyunlar/lig/sezon.js';
import { kupasi } from '../../src/oyunlar/lig/kupa.js';
import { macOyna, VARSAYILAN } from '../../src/oyunlar/lig/motor.js';

test('beş çalışma vardır; güç veren çalışma yorar, dinlenme kondisyon toplar, sınırlar aşılmaz', () => {
  assert.deepEqual(Object.keys(ANTRENMAN), ['denge', 'dinlen', 'hucum', 'savunma', 'pas']);
  const D = () => [{ kond: 90, sakat: 0 }, { kond: 99, sakat: 0 }, { kond: 30, sakat: 0 }, { kond: 70, sakat: 2 }]; const a = D(); antrenmanYap(a, 'dinlen'); assert.deepEqual(a.map((x) => x.kond), [93, 100, 33, 70]);
  const b = D(); const e = antrenmanYap(b, 'hucum'); assert.deepEqual(b.map((x) => x.kond), [89, 98, 30, 70]); assert.ok(e.huc > 0 && !e.sav); const c = D(); assert.deepEqual(antrenmanYap(c, 'uydurma'), { huc: 0, sav: 0, orta: 0, risk: 1 }); assert.equal(c[0].kond, 90);
});
test('oto çalışma: yorgunsa dinlenir, güçlü rakibe savunma, zayıfa hücum, dengi rakibe dengeli', () => {
  assert.equal(otoAntrenman(72, 9)[0], 'dinlen'); assert.equal(otoAntrenman(92, -6)[0], 'savunma'); assert.equal(otoAntrenman(92, 6)[0], 'hucum'); assert.equal(otoAntrenman(92, 0)[0], 'denge'); assert.equal(otoAntrenman(92, null)[0], 'dinlen'); assert.match(otoAntrenman(72, 0)[1], /72/);
});
const takim = (ant, tarz = 'pas') => ({ t: { ...VARSAYILAN, dizilis: '4-3-3', tarz }, yedek: [], ant, on: ['K', 'D', 'D', 'D', 'D', 'O', 'O', 'O', 'F', 'F', 'F'].map((mv, i) => ({ o: { i, mv, guc: 75, yas: 25 }, yer: mv, kond: 90, moral: 55 })) });
test('hücum çalışması gol attırır, savunma çalışması gol yedirmez, pas çalışması topu getirir', () => {
  const E = (x) => antrenmanYap([], x); const oyna = (a) => { let x = 0; let y = 0; let t = 0; for (let i = 0; i < 1500; i++) { const m = macOyna(takim(a), takim(), `m${i}`, { tarafsiz: true, ayrinti: false }); x += m.skor[0]; y += m.skor[1]; t += m.topa; } return [x, y, t / 1500]; };
  const n = oyna(); assert.ok(oyna(E('hucum'))[0] > n[0] * 1.04); assert.ok(oyna(E('savunma'))[1] < n[1] * 0.96); assert.ok(oyna(E('pas'))[2] > n[2] + 2);
});
test('kupa gecesi maçı olmayan kulübün oyuncuları dinlenir', () => {
  const s = yeniSezon(0, 'din'); while (!kupaSirasi(s)) haftaOyna(s); const bos = [...Array(18).keys()].filter((k) => !kupasi(s.kupa, k)); assert.ok(bos.length > 10); const ort = (k) => s.durum[k].reduce((t, d) => t + d.kond, 0) / s.durum[k].length; const once = bos.map(ort); const ceza = bos.map((k) => s.durum[k].map((d) => [d.ceza, d.sakat])); kupaOyna(s);
  bos.forEach((k, i) => { assert.ok(ort(k) > once[i], `${k}`); assert.deepEqual(s.durum[k].slice(0, ceza[i].length).map((d) => [d.ceza, d.sakat]), ceza[i]); });
});
test('topa sahip olma maçın bütününün ortalamasıdır', () => {
  for (let i = 0; i < 400; i++) { const m = macOyna(takim(), takim(undefined, 'kontra'), `t${i}`, { tarafsiz: true, ayrinti: false }); const k = m.olay.find((x) => ['kirmizi', 'ikinci'].includes(x.tur) && x.dk > 80); if (!k) continue; assert.ok(Math.abs(m.topa - 60) <= 3, `${m.topa}`); }
});
test('eski kayıtlı deneme sezonu antrenmansız da oynanır; sezon aynı girdide aynı biter', () => {
  const oyna = (c) => { const s = yeniSezon(0, 'ant'); s.calisma = c; for (let i = 0; i < 12; i++) if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); return s; }; assert.deepEqual(oyna('oto').sonuc, oyna().sonuc); assert.notDeepEqual(oyna('dinlen').sonuc, oyna('hucum').sonuc); assert.equal(HAFTA, 34);
});
