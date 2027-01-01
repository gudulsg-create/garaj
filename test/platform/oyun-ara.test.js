import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gorunurOyun, KISI, sade, ara, SALON_OYUNLARI, ES_AD, TURLER, oyunTuru } from '../../src/platform/oyun-ara-mantik.js';
import { OYUNLAR, TEK_OYUNLAR } from '../../src/platform/oyunlar.js';
import { kapaliMasa } from '../../src/platform/kapali-masa.js';
import { KMASA } from '../../src/masa/kmasa-mantik.js';
import { MASA_OYUNLARI } from '../../src/masa/masa-mantik.js';

const L = [['yuzbir', '101'], ['batak', 'Batak'], ['pisti', 'Pişti'], ['satranc', 'Satranç'], ['kapak', 'Kapak Maçı'], ['kacaklastik', 'Kaçak Puf'], ['kafatopu', 'Kafa Topu'], ['ucankafa', 'Uçan Kafa'], ['dovus', 'Garaj Dövüşü'], ['kimfarkli', 'Kim Farklı?'], ['lingo', 'Lingo Türkiye'], ['irtifa', 'Yüksek İrtifa']].map(([id, ad]) => ({ id, ad }));
const b = (s) => ara(L, s);
test('Türkçe harf ve büyük küçük harf fark etmez', () => { assert.equal(sade('Yüksek İRTİFA'), 'yuksek irtifa'); assert.equal(sade('Şıkça Öğün'), 'sikca ogun'); assert.deepEqual(b('SATRANC'), ['satranc']); assert.deepEqual(b('pisti'), ['pisti']); assert.deepEqual(b('yuksek ir'), ['irtifa']); });
test('bilardo Türkçe ve başka adlarıyla bulunur, masa türündedir', () => { const l = [{ id: 'bilardo', ad: 'Bilardo' }]; for (const q of ['bil', 'pool', '8 top', 'ıstaka']) assert.deepEqual(ara(l, q), ['bilardo'], q); assert.equal(oyunTuru('bilardo'), 'masa'); });
test('adı yazılanla başlayan önde gelir', () => { assert.deepEqual(b('kafa').slice(0, 2), ['kafatopu', 'ucankafa']); assert.equal(b('ka')[0], 'kapak'); assert.deepEqual(b('puf'), ['kacaklastik']); });
test('başka adıyla da bulunur', () => { assert.ok(b('okey').includes('yuzbir')); assert.ok(b('street fighter').includes('dovus')); assert.ok(b('imposter').includes('kimfarkli')); assert.ok(b('wordle').includes('lingo')); });
test('boş aramada hepsi, bulunmayanda boş döner', () => { assert.equal(b('').length, L.length); assert.equal(b('  ').length, L.length); assert.deepEqual(b('zzz'), []); });
test('salonda açık olan her oyun listede, kapalı olan yok', () => { const acik = [...Object.keys(MASA_OYUNLARI), ...Object.keys(KMASA)].filter((k) => !kapaliMasa(k)).sort(); assert.deepEqual([...SALON_OYUNLARI].sort(), acik); assert.ok(Object.values(ES_AD).every((x) => x === sade(x))); });
test('her oyun tek türdedir; süzgeçler birbirine karışmaz', () => { const t = new Set(TURLER.map(([k]) => k)); for (const id of [...SALON_OYUNLARI, ...[...OYUNLAR, ...TEK_OYUNLAR].map((o) => o.id)]) assert.ok(t.has(oyunTuru(id)), id); assert.equal(oyunTuru('tavla'), 'masa'); assert.equal(oyunTuru('kapis'), 'parti'); assert.equal(oyunTuru('dovus'), 'aksiyon'); });
test('her oyun kartında kişi sayısı yazar', () => { for (const o of [...OYUNLAR, ...TEK_OYUNLAR]) assert.match(KISI[o.id] ?? '', /^\d+(–\d+|\+)? kişi$/, o.id); });
test('birini çağırırken yalnız davet giden masa oyunları listelenir; arama yazılınca tür süzgeci kalkar', () => {
  assert.ok(gorunurOyun('tavla', { cagri: true, tur: 'hepsi' })); assert.ok(!gorunurOyun('kapis', { cagri: true, tur: 'hepsi' })); assert.ok(gorunurOyun('kapis', { cagri: false, tur: 'hepsi' }));
  assert.ok(gorunurOyun('tavla', { cagri: true, tur: 'parti' }), 'önceden seçili tür çağrıda listeyi boşaltmaz');
  const t = oyunTuru('tavla'); const baska = TURLER.map(([k]) => k).find((k) => k !== t && k !== 'hepsi'); assert.ok(!gorunurOyun('tavla', { tur: baska })); assert.ok(gorunurOyun('tavla', { tur: baska, aranan: true }));
});
