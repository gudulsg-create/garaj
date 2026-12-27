import { test } from 'node:test';
import assert from 'node:assert/strict';
import { otoDug, otoNot, otoDokun, elleYap, antrenmanEkrani, yardimciSerit } from '../../src/oyunlar/lig/ui-oto.js';
import { ANTRENMAN } from '../../src/oyunlar/lig/antrenman.js';
import { OTO, OTO_ILK } from '../../src/oyunlar/lig/oto.js';

const S = (ek = {}) => ({ oto: OTO_ILK, elle: '', calisma: 'denge', neden: { a: 'Güçler birbirine yakın.', t: 'Kadrona göre seçildi.' }, ...ek });
test('her kararın oto düğmesi durumunu söyler', () => {
  for (const [h, ad] of OTO) { const b = otoDug(S({ oto: h }), h); assert.match(b, /role="switch"/); assert.match(b, /aria-checked="true"/); assert.ok(b.includes(ad)); assert.match(otoDug(S({ oto: '' }), h), /aria-checked="false"/); }
});
test('elle dokununca oto o gün susar; düğme önce otoya döndürür, sonra kapatır', () => {
  const s = S(); elleYap(s, 't'); assert.equal(s.elle, 't'); assert.equal(s.oto, OTO_ILK); assert.match(otoDug(s, 't'), /aria-checked="false"/); assert.match(otoNot(s, 't'), /yarın/); otoDokun(s, 't'); assert.equal(s.elle, ''); assert.match(otoDug(s, 't'), /aria-checked="true"/); otoDokun(s, 't'); assert.ok(!s.oto.includes('t')); assert.equal(otoNot(s, 't'), ''); otoDokun(s, 't'); assert.ok(s.oto.includes('t')); const e = S({ oto: '' }); elleYap(e, 'k'); assert.equal(e.elle, '');
});
test('oto seçiminin nedeni yazılır', () => { assert.match(otoNot(S(), 't'), /Kadrona göre/); });
test('antrenman ekranı beş çalışmayı, seçili olanın etkisini ve bugünkü kondisyonu gösterir', () => {
  const h = antrenmanEkrani(S({ calisma: 'pas', elle: 'a' }), { kond: 83.4, tesis: 'Deneme Tesisleri', uc: true }); for (const [k, x] of Object.entries(ANTRENMAN)) { assert.ok(h.includes(`data-calisma="${k}"`)); assert.ok(h.includes(x.ad)); } assert.match(h, /data-uc="antrenman"/); assert.ok(h.includes(ANTRENMAN.pas.not)); assert.match(h, /83/); assert.equal((h.match(/aria-pressed="true"/g) ?? []).length, 1);
});
test('yardımcı şeridi sportif kararları sayar, tek dokunuşla hepsini değiştirir', () => {
  assert.match(yardimciSerit(S()), /data-is="hepsielle"/); const y = yardimciSerit(S({ oto: 'kd' })); assert.match(y, /6 kararın 2/); assert.match(y, /data-is="hepsioto"/);
});
