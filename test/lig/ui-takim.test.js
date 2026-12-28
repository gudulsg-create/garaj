import { test } from 'node:test'; import assert from 'node:assert/strict';
import { KULUPLER, LIG_N, SERBEST } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, puanDurumu } from '../../src/oyunlar/lig/sezon.js';
import { takimEkrani, takimAc } from '../../src/oyunlar/lig/ui-takim.js';
const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const Y = (ek = {}) => ({ arma: (k) => `[arma${k}]`, esc, menAd: () => '', tarih: () => '', uc: true, oy: null, ...ek });

test('her kulübün sayfasında bütün kadrosu, statı ve tesisi durur; giden oyuncu görünmez', () => {
  const s = yeniSezon(0, 'takim', 1); for (let k = 0; k < SERBEST; k++) {
    KULUPLER[k].oyuncular[3].gitti = true; const h = takimEkrani(s, k, Y()); KULUPLER[k].oyuncular[3].gitti = false; assert.doesNotMatch(h, /undefined|NaN|null/, KULUPLER[k].ad); assert.ok(h.includes(esc(KULUPLER[k].ad)));
    for (const o of KULUPLER[k].oyuncular) assert.equal(h.includes(`data-toy="${o.i}"`), o.i !== 3, `${KULUPLER[k].ad} ${o.ad}`);
  }
  const h = takimEkrani(s, 0, Y()); for (const x of ['RAMS Park', '53.387', 'Kemerburgaz Metin Oktay Tesisleri', '<h4>Kaleci</h4>', '<h4>Defans</h4>', '<h4>Orta saha</h4>', '<h4>Hücum</h4>', '<small>SĞB']) assert.ok(h.includes(x), x);
});
test('sıra, puan, oynanan ve sıradaki maç oyundaki sonuçlardan gelir', () => {
  const s = yeniSezon(5, 'takim2', 1); assert.match(takimEkrani(s, 1, Y()), /Henüz maç oynamadı/); for (let i = 0; i < 4; i++) haftaOyna(s); const t = puanDurumu(s.sonuc); const i = t.findIndex((x) => x.k === 1); const h = takimEkrani(s, 1, Y());
  assert.ok(h.includes(`<b>${i + 1}.</b>`)); assert.ok(h.includes(`<b>${t[i].p}</b>`)); assert.equal(h.match(/class="tm-mac[ "]/g).length, 4, 'son üç maç ve sıradaki');
});
test('seçilen oyuncunun kartı: mevkisi, yaşı ve bu sezonki sayıları; seçilmezse en güçlü oyuncu', () => {
  const s = yeniSezon(5, 'takim3', 1); const o = KULUPLER[0].oyuncular.find((x) => x.no === 90); s.durum[0][o.i] = { ...s.durum[0][o.i], mac: 7, gol: 3, asist: 2, sakat: 4 }; const h = takimEkrani(s, 0, Y({ oy: o.i }));
  const kart = h.match(/<div class="tm-oyuncu"[\s\S]*?<\/dl>/)[0]; assert.match(kart, /Singo/); assert.match(kart, /Sağ bek/); assert.match(kart, /<dd>7<\/dd>/); assert.match(kart, /<dd>3<\/dd>/); assert.match(kart, /<dd>2<\/dd>/); assert.match(kart, /Sakat, 4 maç/); assert.ok(h.includes('data-no="90"'));
  const g = Math.max(...KULUPLER[0].oyuncular.filter((x) => x.mv !== 'K').map((x) => x.guc)); assert.ok(takimEkrani(s, 0, Y()).match(/<div class="tm-oyuncu"[\s\S]*?<\/dl>/)[0].includes(`<strong>${g}`));
});
test('arkadaşın adı kaçışlı yazılır, taktiği ve ilk 11’i sızmaz', () => {
  const s = yeniSezon(5, 'takim4', 1); s.menajer = { 0: { u: 'x', taktik: { ...s.taktik, dizilis: '3-5-2' }, on: [1, 2, 3] } }; const h = takimEkrani(s, 0, Y({ menAd: () => '<b>Ali' })); assert.ok(h.includes(esc('<b>Ali'))); assert.doesNotMatch(h, /<b>Ali|3-5-2|İlk 11/);
});
test('Avrupa kulübünün sayfası lig başladıktan sonra da açılır, yalnız kupa maçları görünür', () => {
  const s = yeniSezon(0, 'takim5', 1); haftaOyna(s); const k = KULUPLER.findIndex((x, i) => i >= LIG_N && takimEkrani(s, i, Y()).includes('Sıradaki maç')); assert.ok(k >= LIG_N); const h = takimEkrani(s, k, Y()); assert.doesNotMatch(h, /undefined|NaN|\d+\. hafta/);
});
test('takım adı düğmesi kulübü taşır', () => { assert.match(takimAc(4, 'X'), /<button[^>]*data-takim="4"[^>]*>X<\/button>/); assert.ok(LIG_N > 4); });
