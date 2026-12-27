import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SEKMELER, sekmeDurumu, eskiYol, geriYolu, yolEkle } from '../../src/platform/gezinti.js';

test('dört sekme vardır; her gezinti sayfası tek sekmeye bağlıdır', () => {
  assert.deepEqual(SEKMELER.map(([id]) => id), ['garaj', 'oyunlar', 'turnuvalar', 'grup']); const s = (h) => sekmeDurumu(h).sekme;
  assert.equal(s(''), 'garaj'); assert.equal(s('#'), 'garaj'); assert.equal(s('#sohbet'), 'garaj', 'sohbet ana sayfadadır'); for (const h of ['#oyunlar', '#salon/tavla']) assert.equal(s(h), 'oyunlar', h);
  for (const h of ['#turnuvalar', '#turnuva', '#mac', '#onbir']) assert.equal(s(h), 'turnuvalar', h); for (const h of ['#grup', '#bulusma', '#siralama', '#siralama/coin', '#nasil/tavla']) assert.equal(s(h), 'grup', h);
  for (const h of ['#bildirim', '#gunluk', '#profil', '#dokum']) assert.deepEqual(sekmeDurumu(h), { goster: true, sekme: null }, h);
});
test('oyunda, masada, odada, TV’de ve ligde alt menü yoktur', () => { for (const h of ['#kapis', '#dovus', '#masa/a', '#oyun/a', '#oda/ABCD', '#bot/x', '#misafir/x', '#tv', '#lig', '#giris']) assert.equal(sekmeDurumu(h).goster, false, h); });
test('eski adresler yeni yerine gider, ötekilere dokunulmaz', () => {
  const y = { '#salon': '#oyunlar', '#salon/sohbet': '#sohbet', '#salon/sira': '#siralama/coin', '#online': '#oyunlar', '#misafir': '#oyunlar', '#istatistik': '#siralama/istatistik' }; for (const [a, b] of Object.entries(y)) assert.equal(eskiYol(a), b, a);
  for (const h of ['', '#', '#salon/tavla', '#misafir/x1', '#oda/ABCD', '#masa/a', '#profil']) assert.equal(eskiYol(h), null, h); for (const b of Object.values(y)) assert.equal(eskiYol(b), null);
});
test('geri: gelinen gezinti sayfası, yoksa verilen yer; oyuna geri atmaz', () => {
  assert.equal(geriYolu('#oyunlar', '#gunluk', '#'), '#oyunlar'); assert.equal(geriYolu('', '#gunluk', '#grup'), '#'); assert.equal(geriYolu(null, '#gunluk', '#'), '#'); assert.equal(geriYolu('#gunluk', '#gunluk', '#'), '#'); assert.equal(geriYolu('#oyun/a', '#gunluk', '#'), '#'); assert.equal(geriYolu('#salon/tavla', '#nasil/tavla', '#nasil'), '#salon/tavla');
});
test('kaynakta kaldırılan sayfalara bağlantı kalmadı', () => {
  for (const f of ['ana', 'salon', 'oyunlar-sayfasi', 'turnuvalar', 'grup', 'bildirimler', 'misafir', 'online', 'masa', 'kmasa', 'turnuva', 'istatistik', 'dokum', 'tv', 'bot', 'devam']) assert.doesNotMatch(readFileSync(new URL(`../../src/platform/${f}.js`, import.meta.url), 'utf8'), /['"]#(salon|online|misafir|istatistik|salon\/(sohbet|sira))['"]/, f);
});
test('geri iki sayfa arasında döngüye girmez: geri dönüş yığından düşer', () => {
  let y = []; for (const h of ['', '#gunluk', '#dokum', '#gunluk']) y = yolEkle(y, h); assert.deepEqual(y, ['', '#gunluk']); assert.equal(geriYolu(y.at(-2), y.at(-1), '#grup'), '#');
  assert.deepEqual(yolEkle(['#oyunlar'], '#oyunlar'), ['#oyunlar']); let z = []; for (let i = 0; i < 50; i++) z = yolEkle(z, `#nasil/${i}`); assert.equal(z.length, 20);
});
