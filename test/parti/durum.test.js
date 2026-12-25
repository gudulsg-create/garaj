import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kelimeDurumu, sucDurumu, onlineDurum } from '../../src/parti/durum.js';
import { yeniOyun, oylamayaGec, ele } from '../../src/oyunlar/kimfarkli/oyun.js';
import * as suc from '../../src/oyunlar/sucortagi/oyun.js';
import { oyunuKur, sonrakiTur, oylamaBaslat, oylamayiKapat } from '../../src/platform/online-mantik.js';
import { sucKur, sucTurBaslat, sucOylamayiKapat } from '../../src/platform/online-suc-mantik.js';

const adlar = ['Ali', 'Bora', 'Can', 'Deniz', 'Efe', 'Fatih', 'Gani', 'Hakan']; const ids = adlar.map((_, i) => `u${i}`); const j = (x) => JSON.stringify(x);
/** Aynı oyunu rolleri bir kaydırarak verir: sahne rolü sızdırmıyorsa iki sahne birebir aynıdır. */
const kaydir = (o, alanlar) => ({ ...o, oyuncular: o.oyuncular.map((p, i, l) => { const q = l[(i + 1) % l.length]; return { ...p, ...Object.fromEntries(alanlar.map((a) => [a, q[a]])) }; }) });
const kisi = (d, id) => d.kisiler.find((k) => k.id === id);

test('kelime oyunu: açıklanana kadar kimin imposter olduğu sahneden anlaşılmaz', () => {
  const o = yeniOyun({ adlar, cift: ['ELMASEKERI', 'PAMUKHELVA'], sure: 1, imposter: 2, rastgele: () => 0.3 }); const p = { tema: 'ajan', kotu: 'ajan', k: 40 };
  for (const [ekran, oyun] of [['dagitim', o], ['oyun', o], ['oyun', oylamayaGec(o, 0)]]) {
    const S = { ekran, oyun, dagitim: { acik: 3, gorulen: [0, 1] }, secili: 2, esitSecim: [], taslak: { adlar } }; const d = j(kelimeDurumu(S, p)); assert.equal(d, j(kelimeDurumu({ ...S, oyun: kaydir(oyun, ['imposter', 'kelime']) }, p)), ekran); assert.ok(!/ELMA|PAMUK|fotr|imposter/.test(d));
  }
});
test('kelime oyunu: elenen rolüyle görünür, bitişte kazananlar kutlar', () => {
  let o = oylamayaGec(yeniOyun({ adlar, cift: ['a', 'b'], imposter: 2, rastgele: () => 0.3 }), 0); const imp = o.oyuncular.map((x, i) => (x.imposter ? i : -1)).filter((i) => i >= 0); const S = (oyun) => ({ ekran: 'oyun', oyun, dagitim: {}, secili: null, esitSecim: [], taslak: { adlar } }); const p = { tema: 'garaj', kotu: 'imposter' };
  o = ele(o, imp[0]); let d = kelimeDurumu(S(o), p); assert.equal(kisi(d, `${imp[0]}`).sapka, 'fotr'); assert.equal(d.kisiler.filter((k) => k.sapka).length, 1, 'öteki imposter hâlâ gizli'); assert.match(d.tabela.buyuk, /İmposter/);
  o = ele(oylamayaGec(o, 0), imp[1]); d = kelimeDurumu(S(o), p); assert.equal(o.kazanan, 'masum'); assert.ok(d.konfeti); assert.deepEqual(d.kisiler.filter((k) => k.zip).length, 6);
});
test('Suç Ortağı: dağıtım, gece ve gündüz sahnesi rolden bağımsızdır; roller bitişte açılır', () => {
  const o = suc.yeniOyun({ adlar, hirsiz: 1, azmettirici: 1, sure: 1, rastgele: () => 0.4 }); const gun = suc.idam(suc.turBaslat(o, 0), 7);
  for (const [ekran, oyun, ek] of [['dagitim', o, {}], ['gece', o, { sn: 5, geceMetin: 'Hırsız ve azmettirici gözünü açsın' }], ['gunduz', o, {}], ['gunduz', suc.turBaslat(o, 0), { k: 30 }], ['gunduz', gun, {}]]) {
    if (oyun.kazanan) continue; const S = { ekran, oyun, dagitim: { sira: 2, acik: false }, gece: {}, secili: null, esitSecim: [], sonOlen: null, taslak: { adlar } }; const d = sucDurumu(S, ek); assert.equal(j(d), j(sucDurumu({ ...S, oyun: kaydir(oyun, ['rol']) }, ek)), ekran); assert.ok(d.kisiler.every((k) => !k.sapka)); if (ekran === 'gece') assert.ok(d.kisiler.every((k) => k.uyku));
  }
  const S = { ekran: 'bitis', oyun: { ...o, kazanan: 'kotu' }, dagitim: {}, taslak: { adlar } }; assert.equal(sucDurumu(S).kisiler.filter((k) => k.sapka === 'maske').length, 2);
});
test('online masa: ben önde otururum, rol bitişe kadar yok, oy verenin kime verdiği görünmez', () => {
  const oyuncular = adlar.map((ad, i) => ({ id: ids[i], ad })); const oda = { oyuncular: Object.fromEntries(ids.map((id) => [id, {}])), hazir: { u1: true } }; const ortak = { oda, ben: 'u3', ad: (id) => adlar[ids.indexOf(id)] };
  let { tam, acik } = oyunuKur({ oyuncular, cift: ['GIZLIBIR', 'GIZLIIKI'], mod: 'farkli', imposter: 2, sure: 1, rastgele: () => 0.3 }); let d = onlineDurum({ a: acik, ...ortak }); assert.equal(d.kisiler[0].id, 'u3'); assert.equal(d.kisiler[0].kart, 'bak'); assert.equal(d.kisiler.length, 8);
  ({ tam, acik } = sonrakiTur(tam, ids, acik)); d = onlineDurum({ a: acik, ...ortak, sirada: 'u0', son: (id) => (id === 'u1' ? 'tatlı' : '') }); assert.equal(d.odak, 'u0'); assert.equal(kisi(d, 'u1').alt, 'tatlı'); assert.ok(d.kisiler.every((k) => !k.sapka));
  ({ tam, acik } = oylamaBaslat(tam, ids, acik, 0)); const oylar = { u3: 'u5', u1: 'u6' }; d = onlineDurum({ a: acik, ...ortak, oylar, k: 9 }); assert.deepEqual(d.kisiler.filter((k) => k.sec).map((k) => k.id), ['u5'], 'yalnız kendi oyum'); assert.equal(kisi(d, 'u1').alt, 'oy verdi'); assert.ok(d.tabela.acil); assert.ok(!/GIZLI/.test(j(d)));
  const imp = ids[tam.oyuncular.findIndex((p) => p.imposter)]; ({ tam, acik } = oylamayiKapat(tam, ids, acik, Object.fromEntries(ids.filter((x) => x !== imp).map((x) => [x, imp])), 0)); d = onlineDurum({ a: acik, ...ortak }); assert.equal(kisi(d, imp).cikti, true); assert.match(d.tabela.buyuk, /İmposter/);
});
test('online Suç Ortağı: ölen mezar olur, rolü bitişe kadar görünmez', () => {
  const oyuncular = adlar.map((ad, i) => ({ id: ids[i], ad })); const ortak = { oda: { oyuncular: Object.fromEntries(ids.map((id) => [id, {}])) }, ben: 'u0', ad: (id) => adlar[ids.indexOf(id)], suc: true }; let { tam, acik } = sucKur({ oyuncular, rastgele: () => 0.4 }); ({ tam, acik } = sucTurBaslat(tam, ids, acik, 0)); const koylu = ids[tam.oyuncular.findIndex((p) => p.rol === 'koylu')]; ({ tam, acik } = sucOylamayiKapat(tam, ids, acik, Object.fromEntries(ids.filter((x) => x !== koylu).map((x) => [x, koylu])), 0));
  const d = onlineDurum({ a: acik, ...ortak }); assert.equal(kisi(d, koylu).olu, true); assert.ok(!/Köylü|Hırsız|maske|Hakim/.test(j(d))); assert.match(d.tabela.buyuk, /öldü/);
  const son = onlineDurum({ a: { ...acik, faz: 'bitti', kazanan: 'kotu', sonuc: { roller: Object.fromEntries(ids.map((id, i) => [id, { ad: adlar[i], rol: tam.oyuncular[i].rol }])) } }, ...ortak }); assert.equal(son.kisiler.filter((k) => k.sapka === 'maske').length, 2); assert.ok(son.konfeti);
});
