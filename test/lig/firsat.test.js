import test from 'node:test';
import assert from 'node:assert/strict';
import { KULUPLER, LIG_N, SERBEST } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, HAFTA } from '../../src/oyunlar/lig/sezon.js';
import { firsatTeklif, firsatCek, firsatEngel, enAz } from '../../src/oyunlar/lig/firsat.js';
import { bagli, bosKasa, engel, pazar, teklif, kadrosu, KADRO_SINIR } from '../../src/oyunlar/lig/transfer.js';
import { kupaKulupleri } from '../../src/oyunlar/lig/kupa.js';
import { sezonuKur, islemUygula } from '../../src/oyunlar/lig/grup.js';

test('boştaki oyuncular orta güçte, adları başka kulüpte yok; pazarda ve kupada görünmezler', () => {
  yeniSezon(0, 'f0'); const adlar = new Set(KULUPLER.slice(0, SERBEST).flatMap((k) => k.oyuncular.map((o) => o.ad)));
  for (const o of KULUPLER[SERBEST].oyuncular) { assert.ok(o.guc >= 70 && o.guc <= 79, o.ad); assert.ok(!adlar.has(o.ad), o.ad); assert.ok(['K', 'D', 'DO', 'O', 'OF', 'F'].includes(o.mv)); }
  const s = yeniSezon(0, 'f1'); assert.ok(pazar(s).every((x) => x.k !== SERBEST)); for (const o of kadrosu(0)) assert.notEqual(teklif(s, 0, o.i)?.k, SERBEST); assert.ok(engel(s, 0, SERBEST, 0)); assert.ok(Object.values(s.kupa).every((K) => !kupaKulupleri(K).includes(SERBEST)));
});
test('sezonun her günü 2 fırsat çıkar; kazanan parayı öder ve oyuncu ona geçer, para eksiye düşmez', () => {
  const s = yeniSezon(3, 'f2'); let aldim = 0; let gun = 0;
  while (s.hafta < HAFTA) {
    assert.equal(s.firsat.l.length, 2, `gün ${gun}`); const dun = new Set((s.firsatDun ?? []).map((x) => `${x.k}|${x.i}`)); assert.ok(s.firsat.l.every((x) => !dun.has(`${x.k}|${x.i}`)));
    for (const x of s.firsat.l) for (let n = 0; n < 40 && !firsatTeklif(s, 3, x.k, x.i, enAz(x)); n++);
    const benim = s.firsat.l.filter((x) => x.alici === 3); const n = kadrosu(3).length; const kasa = s.kasa[3]; assert.ok(bosKasa(s, 3) >= 0); assert.ok(n + bagli(s, 3).n <= KADRO_SINIR); const p = bagli(s, 3).p; const tr = s.tr.length;
    if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); assert.equal(kadrosu(3).length, n + benim.length); assert.ok(s.kasa[3] >= kasa - p - 0.06); assert.ok(s.tr.length >= tr + benim.length); aldim += benim.length; gun++; assert.ok(s.kasa.every((x) => x >= 0));
  }
  assert.equal(gun, 47); assert.ok(aldim > 0); assert.equal(s.firsat.l.length, 0);
});
test('önde olan kendini yükseltemez, düşük ve paranın yetmediği teklif geçmez, ayrılan para başka transfere gitmez', () => {
  const s = yeniSezon(0, 'f3'); const [x, y] = s.firsat.l; x.alici = null; x.p = null; x.teklif = []; y.alici = null; s.insan = [...Array(LIG_N).keys()]; const t = enAz(x);
  assert.ok(firsatEngel(s, 0, x.k, x.i, t - 0.1)); assert.ok(firsatEngel(s, 0, x.k, x.i, NaN)); assert.ok(firsatEngel(s, 0, x.k, x.i, s.kasa[0] + 1)); assert.equal(firsatTeklif(s, 0, x.k, x.i, s.kasa[0]), null); assert.ok(firsatEngel(s, 0, x.k, x.i, 499)); assert.ok(firsatEngel(s, 0, y.k, y.i, enAz(y)));
  s.insan = [0]; const m = pazar(s)[0]; assert.match(engel(s, 0, m.k, m.i), /ayrıldı/); s.kasa[1] = 400; assert.equal(firsatTeklif(s, 1, x.k, x.i, enAz(x)), null); assert.equal(engel(s, 0, m.k, m.i), null);
});
test('grupta en yüksek teklif kazanır; kim bakarsa baksın aynı sonuç çıkar', () => {
  const L = { no: 1, tohum: 'fg', onceki: null, sira: ['a', 'b', 'c'], tercih: { a: 'gs', b: 'fb', c: 'bjk' }, karar: {}, islem: {} }; const [x] = sezonuKur(L, 0, 'a').firsat.l; const t = (u, z, p) => ({ u, z, tur: 'teklif', k: x.k, i: x.i, p });
  L.islem[0] = { p1: t('a', 1, 20), p2: t('b', 2, 20.5), p3: t('b', 3, 22), p4: t('c', 4, 22.1), p5: t('a', 5, 24) };
  const g = ['a', 'b', 'c', null].map((u) => { const s = sezonuKur(L, 0, u); return JSON.stringify(s.firsat); }); assert.equal(new Set(g).size, 1); const f = JSON.parse(g[0]).l[0]; assert.deepEqual(f.teklif.slice(-3).map((y) => y[1]), [20, 22, 24]);
  const son = ['a', 'b', 'c', null].map((u) => { const s = sezonuKur(L, 9, u); return JSON.stringify([s.tr, s.kasa, s.sonuc, s.firsat]); }); assert.equal(new Set(son).size, 1); const s = sezonuKur(L, 1, 'a'); assert.ok(s.tr.some(([k, i, b, , , p]) => k === x.k && i === x.i && b === s.kulup && p === 24));
});
const temiz = (s) => { for (const x of s.firsat.l) { x.alici = null; x.p = null; x.teklif = []; } s.insan = [...Array(LIG_N).keys()]; return s.firsat.l[0]; };
test('teklif geri çekilince oyuncu bir önceki teklifi verene döner, para serbest kalır', () => {
  const s = yeniSezon(0, 'g1'); const x = temiz(s); const p = enAz(x); assert.equal(firsatTeklif(s, 1, x.k, x.i, p), null); const q = enAz(x); assert.equal(firsatTeklif(s, 0, x.k, x.i, q), null); const kasa = s.kasa[0]; assert.ok(bosKasa(s, 0) < kasa);
  assert.equal(firsatCek(s, 0, x.k, x.i), null); assert.equal(x.alici, 1); assert.equal(x.p, p); assert.deepEqual(x.teklif, [[1, p]]); assert.equal(bosKasa(s, 0), kasa); assert.equal(firsatTeklif(s, 0, x.k, x.i, enAz(x)), null, 'yeniden teklif verebilir');
});
test('tek teklif geri çekilince artırma teklifsiz kalır; teklifi olmayan ve kapanan artırma çekemez', () => {
  const s = yeniSezon(0, 'g2'); const x = temiz(s); assert.ok(firsatCek(s, 0, x.k, x.i)); firsatTeklif(s, 0, x.k, x.i, enAz(x)); assert.equal(firsatCek(s, 0, x.k, x.i), null); assert.equal(x.alici, null); assert.equal(x.p, null); assert.deepEqual(x.teklif, []); assert.ok(enAz(x) > 0); assert.ok(firsatCek(s, 0, 0, 0));
});
test('geçilen de teklifini çeker; öndeki sonra çekilirse artık ona dönmez', () => {
  const s = yeniSezon(0, 'g3'); const x = temiz(s); firsatTeklif(s, 1, x.k, x.i, enAz(x)); const p = x.p; firsatTeklif(s, 0, x.k, x.i, enAz(x)); firsatTeklif(s, 2, x.k, x.i, enAz(x)); assert.equal(firsatCek(s, 0, x.k, x.i), null); assert.equal(x.alici, 2); firsatCek(s, 2, x.k, x.i); assert.deepEqual([x.alici, x.p], [1, p]);
});
test('parasını başka yere bağlamış eski teklif sahibine dönmez', () => {
  const s = yeniSezon(0, 'g4'); const x = temiz(s); const y = s.firsat.l[1]; firsatTeklif(s, 1, x.k, x.i, enAz(x)); firsatTeklif(s, 0, x.k, x.i, enAz(x)); assert.equal(firsatTeklif(s, 1, y.k, y.i, s.kasa[1]), null); firsatCek(s, 0, x.k, x.i); assert.equal(x.alici, null); assert.ok(bosKasa(s, 1) >= 0);
});
test('grupta geri çekme herkeste aynı işler; çekilen oyuncu geçmez, arkadaşa verilen teklifin reddi etkilenmez', () => {
  const L = { no: 1, tohum: 'gg', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem: {} }; const [x] = sezonuKur(L, 0, 'a').firsat.l; L.islem[0] = { p1: { u: 'a', z: 1, tur: 'teklif', k: x.k, i: x.i, p: 25 }, p2: { u: 'a', z: 2, tur: 'ret', k: x.k, i: x.i } };
  const g = ['a', 'b', null].map((u) => { const s = sezonuKur(L, 1, u); return JSON.stringify([s.tr, s.kasa, s.sonuc]); }); assert.equal(new Set(g).size, 1); const s = sezonuKur(L, 1, 'a'); assert.ok(!s.tr.some(([k, i, b]) => k === x.k && i === x.i && b === s.kulup));
  assert.equal(islemUygula(sezonuKur(L, 0, 'a'), { u: 'a', tur: 'ret', r: 'yok' }), 'Teklif artık geçerli değil.');
});
