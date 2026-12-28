import { test } from 'node:test'; import assert from 'node:assert/strict';
import { kadroEtkisi, yasOrtalamasi, yeniDenge, DENGE_GUN, YILDIZ_GUC } from '../../src/oyunlar/lig/kimya.js';
import { yeniSezon, haftaOyna, taraf, enIyi, hocaKati, KULUP_BILGI, FIKSTUR } from '../../src/oyunlar/lig/sezon.js';
import { harcaUygula } from '../../src/oyunlar/lig/tribun.js';
import { macOyna, VARSAYILAN } from '../../src/oyunlar/lig/motor.js';
import { KULUPLER, LIG_N } from '../../src/oyunlar/lig/kadro.js';
import { tasi } from '../../src/oyunlar/lig/transfer.js';
import { sezonuKur } from '../../src/oyunlar/lig/grup.js';
import { kimyaKarti } from '../../src/oyunlar/lig/ui-kimya.js';

const K = (ad) => KULUPLER.findIndex((x) => x.kisa === ad); const on11 = (s, k) => enIyi(KULUPLER[k], s.durum[k], '4-3-3').on; const L = { no: 1, tohum: 'tg', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem: {} };
const bul = (f) => { for (let a = LIG_N; a < KULUPLER.length - 1; a++) for (const o of KULUPLER[a].oyuncular) if (!o.gitti && f(o)) return [a, o.i]; return null; };
test('yeni denge süren sezonda belirlenen günden önce işlemez, tek başına oyunda ve sonraki sezonda hep işler', () => { assert.equal(yeniDenge({ grup: 1, no: 1, gun: DENGE_GUN - 1 }), false); assert.equal(yeniDenge({ grup: 1, no: 1, gun: DENGE_GUN }), true); assert.equal(yeniDenge({ grup: 1, no: 2, gun: 0 }), true); assert.equal(yeniDenge({}), true); });
test('aynı 11 oynadıkça kimya artar, 11 değişince düşer', () => {
  const s = yeniSezon(-1, 'k', 1); const k = K('ERZ'); const on = on11(s, k); const once = kadroEtkisi(s, k, on).kimya; s.birlik = { [k]: Array(5).fill(on) }; const cok = kadroEtkisi(s, k, on).kimya; assert.ok(cok > once + 10); const baska = [...on]; const yd = KULUPLER[k].oyuncular.filter((o) => !on.includes(o.i) && o.mv !== 'K').slice(0, 4).map((o) => o.i); yd.forEach((i, n) => { baska[n + 5] = i; }); assert.ok(kadroEtkisi(s, k, baska).kimya < cok - 10);
});
test('oynanan 11 hatırlanır, en çok son beş maç', () => { const s = yeniSezon(-1, 'k', 1); for (let i = 0; i < 7; i++) haftaOyna(s); for (let k = 0; k < LIG_N; k++) { assert.equal(s.birlik[k].length, 5); assert.equal(s.birlik[k][0].length, 11); } });
test('yanlış mevki, düşük moral ve dörtten çok yıldız kimyayı düşürür; etki −2,5 ile +2,5 arasındadır', () => {
  const s = yeniSezon(-1, 'k', 1); const k = K('KOC'); const on = on11(s, k); const a = kadroEtkisi(s, k, on, '4-3-3').kimya; const ters = [...on]; [ters[1], ters[10]] = [ters[10], ters[1]]; assert.ok(kadroEtkisi(s, k, ters, '4-3-3').kimya < a); for (const d of s.durum[k]) d.moral = 5; const m = kadroEtkisi(s, k, on, '4-3-3'); assert.ok(m.kimya < a); const g = kadroEtkisi(s, K('GS'), on11(s, K('GS'))); assert.ok(g.cok >= 1); for (let i = 0; i < LIG_N; i++) assert.ok(Math.abs(kadroEtkisi(s, i, on11(s, i)).kimyaGuc) <= 2.5);
});
test('iki genç ve iki tecrübeli birlikteyse +1 güç; eksikse kaç kişi gerektiği bilinir', () => {
  const s = yeniSezon(-1, 'k', 1); const e = kadroEtkisi(s, K('ERZ'), on11(s, K('ERZ'))); assert.equal(e.genc, 0); assert.equal(e.karma, 0); const m = kadroEtkisi(s, K('KSM'), on11(s, K('KSM'))); assert.ok(m.genc >= 2 && m.tecrube >= 2); assert.equal(m.karma, 1);
});
test('dünya yıldızı zayıf takımda güçlü takımdakinden çok etki yapar; sakatlanınca etki gider', () => {
  const s = yeniSezon(-1, 'k', 1); const k = K('ERZ'); const [a, i] = bul((o) => o.mv === 'F' && o.guc >= YILDIZ_GUC && o.guc <= 86); const y = tasi(s, a, i, k, 0); const e = kadroEtkisi(s, k, on11(s, k)); assert.equal(e.yildiz.i, y); const g = kadroEtkisi(s, K('GS'), on11(s, K('GS'))); assert.ok(e.yildiz.n > g.yildiz.n + 0.3 && e.yildiz.n <= 2); s.durum[k][y].sakat = 3; assert.equal(kadroEtkisi(s, k, on11(s, k)).yildiz, null);
});
test('etki maça giren bütün oyunculara eklenir', () => { const s = yeniSezon(-1, 'k', 1); const m = FIKSTUR[0][0]; const T = taraf(s, m.e, m.d, true); const e = kadroEtkisi(s, m.e, T.on11, T.t.dizilis); assert.ok(e.toplam); for (const x of [...T.on, ...T.yedek]) assert.ok(Math.abs(x.hoca - e.toplam) < 1e-9); });
test('aynı hoca zayıf takımda daha güçlüdür; süren sezonun eski günlerinde herkeste 1,5', () => {
  const s = yeniSezon(-1, 'k', 1); assert.equal(hocaKati(s, K('GS')), 1.5); assert.ok(hocaKati(s, K('KOC')) > 3 && hocaKati(s, K('ERZ')) > hocaKati(s, K('KOC')) && hocaKati(s, K('EYP')) > hocaKati(s, K('ERZ')) && hocaKati(s, K('EYP')) <= 5); for (let k = 0; k < LIG_N; k++) assert.equal(hocaKati({ grup: 1, no: 1, gun: 0 }, k), 1.5);
});
test('yeni dengede güç farkı daha az, taktik ve antrenman daha çok sayılır', () => {
  const s = yeniSezon(-1, 'k', 1); const [z, g] = [K('ERZ'), K('GS')]; const A = taraf(s, z, g, true); const B = taraf(s, g, z, false); const V = { ...VARSAYILAN, dizilis: '4-3-3' }; const oran = (t, ant, denge) => { let n = 0; for (let i = 0; i < 700; i++) { const x = macOyna({ ...A, t, ant }, { ...B, t: V }, `d${i}`, { ayrinti: false, denge }); n += x.skor[0] > x.skor[1]; } return n / 700; }; const bos = { huc: 0, sav: 0, orta: 0, risk: 1 }; const iyi = { ...V, tarz: 'kontra', baski: 70 }; const h = { huc: 0, sav: 1.5, orta: 0, risk: 1.1 }; const [e0, y0, y1] = [oran(V, bos, false), oran(V, bos, true), oran(iyi, h, true)]; assert.ok(y0 > e0 + 0.04, `${e0} ${y0}`); assert.ok(y1 > y0 + 0.04, `${y0} ${y1}`);
});
test('süren sezonun oynanmış günleri yeni dengeden etkilenmez', () => { const s = sezonuKur(L, DENGE_GUN - 1, 'a'); const T = taraf(s, 0, 1, true); assert.ok(T.on.every((x) => !x.hoca)); assert.ok(taraf(sezonuKur(L, DENGE_GUN, 'a'), 0, 1, true).on.some((x) => x.hoca)); });
test('ekran: kimya puanı, nedenleri, eksik genç ve yıldız yazar', () => { const s = yeniSezon(K('ERZ'), 'k', 1); const h = kimyaKarti(s, { esc: (x) => x }); for (const x of ['Takım kimyası', 'Birlikte oynama', 'Doğru mevki', 'Moral', 'Yaş dengesi', '2 genç', 'Dünya yıldızı']) assert.ok(h.includes(x), x); assert.doesNotMatch(h, /undefined|NaN|null/); const g = yeniSezon(K('GS'), 'k', 1); assert.match(kimyaKarti(g, { esc: (x) => x }), /yıldız/); assert.ok(KULUP_BILGI.length); void harcaUygula; });
test('yaş ortalaması yaşı bilinmeyeni saymaz; kimya kartında ilk 11’in ortalaması yazar', () => { assert.equal(yasOrtalamasi([{ yas: 20 }, { yas: 25 }, {}, { yas: 0 }]), 22.5); assert.equal(yasOrtalamasi([{}]), null); const s = yeniSezon(K('ERZ'), 'k', 1); const o = yasOrtalamasi(s.on.map((i) => KULUPLER[s.kulup].oyuncular[i])); assert.ok(kimyaKarti(s, { esc: (x) => x }).includes(`İlk 11’in yaş ortalaması ${o.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}`)); });
