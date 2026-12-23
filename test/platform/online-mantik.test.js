import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oySay, oyunuKur, acikDurum, oylamayiKapat, sonrakiTur, sonuc, siradaki, soyledikleri } from '../../src/platform/online-mantik.js';

const oyuncular = (n) => Array.from({ length: n }, (_, i) => ({ id: `u${i + 1}`, ad: `Ad${i + 1}` }));
const kur = (ek = {}) => oyunuKur({ oyuncular: oyuncular(7), cift: ['Simit', 'Poğaça'], mod: 'ajan', imposter: 2, sure: 0, ipucu: ['Sabah', 'Vapur'], ...ek });

test('oySay: en çok oyu alanlar, adaylar dışındaki ve geçersiz oylar sayılmaz', () => {
  assert.deepEqual(oySay({ u1: 'u2', u3: 'u2', u4: 'u5' }, ['u1', 'u2', 'u3', 'u4', 'u5']), { sayim: { u2: 2, u5: 1 }, enCok: ['u2'], verilen: 3 });
  assert.deepEqual(oySay({ u1: 'u2', u3: 'u5' }, ['u1', 'u2', 'u3', 'u5']).enCok, ['u2', 'u5']);
  assert.deepEqual(oySay({ u1: 'u9', u2: 'u3' }, ['u1', 'u2', 'u3'], ['u3', 'u1']), { sayim: { u3: 1 }, enCok: ['u3'], verilen: 1 });
  assert.deepEqual(oySay({ u1: 'u2', u9: 'u2' }, ['u1', 'u2']).verilen, 1, 'oyundan olmayanın oyu sayılmaz');
  assert.deepEqual(oySay(null, ['u1']).enCok, []);
});

test('oyunuKur ajan modu: ajanlara kelime yok, farklı ipuçları; masumlara ortak kelime', () => {
  const k = kur();
  const ajanlar = Object.entries(k.gizli).filter(([, g]) => g.ajan);
  const masumlar = Object.entries(k.gizli).filter(([, g]) => !g.ajan);
  assert.equal(ajanlar.length, 2);
  assert.equal(masumlar.length, 5);
  assert.deepEqual(ajanlar.map(([, g]) => g.ipucu).sort(), ['Sabah', 'Vapur']);
  assert.ok(ajanlar.every(([, g]) => g.kelime == null));
  assert.equal(new Set(masumlar.map(([, g]) => g.kelime)).size, 1);
  assert.equal(k.acik.faz, 'kart');
  assert.equal(k.acik.tur, 1);
  for (const w of ['imposter', 'kelime', 'ipucu"', 'Simit', 'Poğaça']) assert.equal(JSON.stringify(k.acik).includes(w), false, `açık durumda ${w} yok`);
  assert.deepEqual(k.ids, ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7']);
});

test('oyunuKur farklı modu: imposterlar yakın kelimeyi alır, bilmez', () => {
  const k = kur({ mod: 'farkli', ipucu: null });
  const kel = Object.values(k.gizli).map((g) => g.kelime);
  assert.equal(new Set(kel).size, 2);
  assert.ok(Object.values(k.gizli).every((g) => g.ajan === undefined));
});

test('oyunuKur yetersiz oyuncuda hata', () => {
  assert.throws(() => oyunuKur({ oyuncular: oyuncular(5), cift: ['A', 'B'], mod: 'ajan', imposter: 2 }), /6/);
});

test('oylamayiKapat: tek en çok oy → eleme ve sonuç fazı; eşitlik → tekrar oylama', () => {
  let k = kur();
  let a = { ...k.acik, faz: 'oylama', oylamaNo: 1 };
  const imp = k.ids.filter((id, i) => k.tam.oyuncular[i].imposter);
  let r = oylamayiKapat(k.tam, k.ids, a, { u1: imp[0], u2: imp[0] }, 0);
  assert.equal(r.acik.faz, 'sonuc');
  assert.deepEqual(r.acik.son, { id: imp[0], imposter: true });
  assert.equal(r.acik.canli[imp[0]], false);
  const t = oylamayiKapat(k.tam, k.ids, a, { u1: 'u3', u2: 'u4' }, 1000);
  assert.equal(t.acik.faz, 'oylama');
  assert.deepEqual(t.acik.adaylar, ['u3', 'u4']);
  assert.equal(t.acik.oylamaNo, 2);
  const bos = oylamayiKapat(k.tam, k.ids, a, {}, 0);
  assert.equal(bos.acik.faz, 'oylama', 'kimse oy vermediyse oylama sürer');
  assert.equal(bos.acik.oylamaNo, 2);
});

test('sonrakiTur ve bitiş: kazanan çıkınca sonuç bütün rolleri açar', () => {
  let k = kur();
  const imp = k.ids.filter((id, i) => k.tam.oyuncular[i].imposter);
  const masum = k.ids.find((id) => !imp.includes(id)); // oy veren her zaman oyunda kalan bir masum
  let tam = k.tam; let a = { ...k.acik, faz: 'oylama', oylamaNo: 1 };
  let r = oylamayiKapat(tam, k.ids, a, { [masum]: imp[0] }, 0);
  r = sonrakiTur(r.tam, k.ids, r.acik);
  assert.equal(r.acik.faz, 'ipucu');
  assert.equal(r.acik.tur, 2);
  r = oylamayiKapat(r.tam, k.ids, { ...r.acik, faz: 'oylama', oylamaNo: r.acik.oylamaNo + 1 }, { [masum]: imp[1] }, 0);
  assert.equal(r.acik.kazanan, 'masum');
  assert.equal(r.acik.faz, 'bitti');
  const s = r.acik.sonuc;
  assert.equal(s.masumKelime != null, true);
  assert.equal(Object.keys(s.roller).length, 7);
  assert.equal(s.roller[imp[0]].imposter, true);
});

test('acikDurum ipucu sırası canlıları içerir', () => {
  const k = kur();
  assert.deepEqual(acikDurum(k.tam, k.ids, k.acik).ipucuSira, k.ids);
  assert.equal(sonuc(k.tam, k.ids).roller.u1.ad, 'Ad1');
});

test('aynı lakaplı iki oyuncu karışmaz', () => {
  const o = oyuncular(7); o[3].ad = 'Ad1'; const k = kur({ oyuncular: o }); assert.deepEqual(k.acik.ipucuSira, k.ids); assert.equal(sonuc(k.tam, k.ids).roller.u4.ad, 'Ad1'); assert.equal(sonuc(k.tam, k.ids).roller.u2.ad, 'Ad2');
});
test('söz sırası: söyleyen geçer, odadan çıkan atlanır, tur değişince baştan başlar', () => {
  const k = kur(); const a = k.acik; assert.equal(siradaki(a, null), 'u1'); const soz = { t1: { u1: { m: 'sıcak' }, u2: { m: '' } } }; assert.equal(siradaki(a, soz), 'u3'); assert.equal(siradaki(a, soz, (id) => id !== 'u3'), 'u4');
  assert.equal(siradaki(a, { t1: Object.fromEntries(k.ids.map((id) => [id, { m: '' }])) }), null); assert.equal(siradaki({ ...a, tur: 2 }, soz), 'u1'); assert.deepEqual(soyledikleri({ ...soz, t2: { u1: { m: 'sabah' } }, t10: { u1: { m: 'son' } } }, 'u1'), ['sıcak', 'sabah', 'son']); assert.deepEqual(soyledikleri(soz, 'u2'), ['–']); assert.deepEqual(soyledikleri(null, 'u2'), []);
});
test('eleme sonrası kimin kime oy verdiği açılır, geçersiz oylar açılmaz', () => {
  const k = kur(); const r = oylamayiKapat(k.tam, k.ids, { ...k.acik, faz: 'oylama', oylamaNo: 1 }, { u1: 'u2', u3: 'u2', u4: 'u5', u9: 'u2' }, 0); assert.deepEqual(r.acik.sonOy, { u1: 'u2', u3: 'u2', u4: 'u5' });
});
