import test from 'node:test';
import assert from 'node:assert/strict';
import { cikisSorusu, cikisTuslari, sonraSorulur } from '../../src/platform/masa-cikis-mantik.js';

const m = (ek = {}) => ({ oyun: 'tavla', bahis: 0, kurucu: 'ali', ...ek });
test('bekleyen masayı yalnız açan kapatır; sayfadan çıktıktan sonra da sorulur', () => {
  const s = cikisSorusu({ m: m(), u: 'ali', durum: 'acik' }); assert.equal(s.tip, 'iptal'); assert.equal(s.tus, 'Masayı kapat'); assert.ok(s.sonradan);
  assert.equal(cikisSorusu({ m: m(), u: 'can', durum: 'acik' }), null); assert.equal(cikisSorusu({ m: m(), u: null, durum: 'acik' }), null); assert.equal(cikisSorusu({ m: null, u: 'ali', durum: null }), null);
  for (const durum of ['iptal', 'bitti']) assert.equal(cikisSorusu({ m: m(), u: 'ali', durum, oyunda: true }), null, durum);
});
test('turnuva masası çıkarken kapatılamaz', () => { for (const durum of ['acik', 'oyun']) assert.equal(cikisSorusu({ m: m({ tur: '1-0-0' }), u: 'ali', durum, oyunda: true }), null); });
test('süren oyunda kapatmak çekilmektir: coin sonucu açıkça yazar, oyunda değilse sorulmaz', () => {
  const s = cikisSorusu({ m: m({ bahis: 1500 }), u: 'ali', durum: 'oyun', oyunda: true, kisi: 2 }); assert.equal(s.tip, 'cekil'); assert.match(s.yazi, /1\.500 coini rakibin alır/); assert.ok(!s.sonradan);
  assert.match(cikisSorusu({ m: m(), u: 'ali', durum: 'oyun', oyunda: true, kisi: 2 }).yazi, /rakibin kazanır/);
  const k = cikisSorusu({ m: m({ bahis: 50 }), u: 'ali', durum: 'oyun', oyunda: true, kisi: 4 }); assert.equal(k.tus, 'Masadan kalk'); assert.match(k.yazi, /50 coinin ortada kalır/);
  assert.equal(cikisSorusu({ m: m(), u: 'ali', durum: 'oyun', oyunda: false }), null); assert.equal(cikisSorusu({ m: m(), u: 'can', durum: 'oyun', oyunda: true }), null);
});
test('bot masası: yarım oyun kapatılabilir', () => { const s = cikisSorusu({ m: m(), u: 'ali', durum: 'oyun', bot: true, oyunda: true }); assert.equal(s.tip, 'bot'); assert.ok(s.sonradan); assert.equal(cikisSorusu({ m: m(), u: 'ali', durum: 'bitti', bot: true }), null); });
test('başka bir oyuna geçerken araya girmez', () => { for (const h of ['', '#', '#salon', '#profil', '#salon/tavla', '#misafir', '#oyunlar', '#turnuvalar', '#grup', '#bildirim', '#sohbet']) assert.ok(sonraSorulur(h), h); for (const h of ['#oyun/a', '#masa/a', '#oda/ABCD', '#bot/x', '#misafir/x', '#gece', '#giris']) assert.ok(!sonraSorulur(h), h); });
test('pencerede ilk ve ana tuş oyunu korur, silen tuş en altta kırmızı yazıdır', () => {
  const q = cikisSorusu({ m: m(), u: 'ali', durum: 'oyun', bot: true, oyunda: true }); assert.equal(q.tus, 'Oyunu sil');
  assert.deepEqual(cikisTuslari(q, false), [['kalsin', 'Sonra devam ederim', 'ana'], ['don', 'Masada kal', ''], ['kapat', 'Oyunu sil', 'mc-sil']]);
  assert.equal(cikisTuslari(q, true)[1][1], 'Masaya dön');
});
