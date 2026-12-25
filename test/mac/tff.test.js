import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fiksturOku, puanOku, macDetayOku, ozetCikar, TAKIMLAR } from '../../araclar/tff.mjs';

const ornek = (f) => readFileSync(new URL(`./ornek/${f}`, import.meta.url), 'utf8');

test('fiksturOku haftaları, takımları, skorları okur', () => {
  const f = fiksturOku(ornek('fikstur.html'));
  assert.deepEqual([...new Set(f.map((m) => m.hafta))], [1, 2, 3, 15, 16]);
  const ilk = f[0];
  assert.deepEqual(ilk, { hafta: 1, macId: '317790', ev: { id: '3604', ad: 'GALATASARAY A.Ş.' }, dep: { id: '3199', ad: 'ARCA ÇORUM FK' }, skor: { ev: 2, dep: 2 } });
  assert.equal(f.find((m) => m.macId === '317910').skor, null, 'oynanmamış maçın skoru yok');
});

test('macDetayOku stadyum, tarih ve hakemi okur', () => {
  assert.deepEqual(macDetayOku(ornek('mac.html')), { stadyum: 'GAZİANTEP STADYUMU', sehir: 'GAZİANTEP', tarih: '2026-12-14T20:00:00+03:00', hakem: 'MEHMET TÜRKMEN' });
  assert.deepEqual(macDetayOku('<html></html>'), { stadyum: null, sehir: null, tarih: null, hakem: null });
});

test('ozetCikar: her takımın son 5 maçı (en yeni önce) ve sıradaki maçı', () => {
  const f = fiksturOku(ornek('fikstur.html'));
  const o = ozetCikar(f);
  assert.deepEqual(Object.keys(TAKIMLAR), ['gs', 'fb', 'bjk']);
  for (const k of ['gs', 'fb', 'bjk']) {
    assert.ok(o.form[k].length <= 5);
    for (const m of o.form[k]) { assert.ok(['G', 'B', 'M'].includes(m.sonuc)); assert.ok(m.skor); }
  }
  const gs1 = o.form.gs.at(-1); // örnekteki en eski GS maçı: 1. hafta 2-2
  assert.deepEqual([gs1.hafta, gs1.sonuc, gs1.rakip], [1, 'B', 'ARCA ÇORUM FK']);
  assert.ok(o.siradaki.every((m) => m.skor === null));
  assert.ok(o.siradaki.some((m) => m.macId === '317910'), 'BJK\'nin oynanmamış maçı sıradakilerde');
  assert.equal(new Set(o.siradaki.map((m) => m.macId)).size, o.siradaki.length, 'derbi iki kez yazılmaz');
});
test('puan cetveli: sıra, takım ve sekiz sütun okunur; eksik satır atlanır', () => {
  const h = (id, ad, l) => `<tr><td><b><a id="x_ctl01_lnkTakim" href="Default.aspx?pageId=28&amp;kulupID=${id}">${ad}</a></b></td>${l.map((n) => `<td><span id="s">${n}</span></td>`).join('')}</tr>`;
  assert.deepEqual(puanOku(h('3604', '1.GALATASARAY A.Ş.', [16, 12, 3, 1, 38, 20, 18, 39]) + h('3610', '2.EYÜPSPOR', [16, 1, 1, 14, 4, 41, -37, 4]) + h('1', '3.EKSİK', [1, 2])), [{ id: '3604', ad: 'GALATASARAY A.Ş.', o: 16, g: 12, b: 3, m: 1, a: 38, y: 20, av: 18, p: 39 }, { id: '3610', ad: 'EYÜPSPOR', o: 16, g: 1, b: 1, m: 14, a: 4, y: 41, av: -37, p: 4 }]); assert.deepEqual(puanOku('<p>yok</p>'), []);
});
