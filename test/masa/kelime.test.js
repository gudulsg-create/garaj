import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from '../../src/masa/lingo.js';
import * as K from '../../src/masa/kelimeislem.js';
import { kelimeler, kelimeMi, uretec, HARFLER } from '../../src/masa/kelime-ortak.js';
import { kmasaOynat, KMASA, TOPLU, KNEDEN } from '../../src/masa/kmasa-mantik.js';
import { botAgaci, agacYaz, botIsi, botDurumu } from '../../src/masa/bot-masa.js';

const z0 = 1000; const masa = (oyun, ek, uye = ['a', 'b']) => ({ oyun, bahis: 100, ek, sure: TOPLU[oyun], basla: { z: z0 }, oyuncu: Object.fromEntries(uye.map((u, i) => [i, { u }])) });
test('sözlük: açılan liste sıralı, tekrarsız, doğru uzunlukta', () => {
  for (let n = 3; n <= 9; n++) { const l = kelimeler(n); assert.ok(l.length > 700, n); assert.equal(new Set(l).size, l.length); assert.ok(l.every((k) => k.length === n && [...k].every((h) => HARFLER.includes(h)))); }
  for (const k of ['kalem', 'gelmek', 'şemsiye', 'ağaç']) assert.ok(kelimeMi(k), k); assert.ok(!kelimeMi('xyz') && !kelimeMi('aaaaa'));
});
test('lingo: soruların hepsi sözlükte, işaretleme aynı harfi fazla saymaz', () => {
  for (const n of [4, 5, 6]) { const l = L.sorulacak(n); assert.ok(l.length > 150); assert.equal(new Set(l).size, l.length); assert.ok(l.every((k) => k.length === n && kelimeMi(k))); assert.equal(new Set(L.lingoKelimeleri('t', n)).size, 5); }
  assert.deepEqual(L.isaretle('kalem', 'kalem'), [2, 2, 2, 2, 2]); assert.deepEqual(L.isaretle('kaka', 'kara'), [2, 2, 0, 2]); assert.deepEqual(L.isaretle('araba', 'baraj'), [1, 1, 1, 1, 0]);
});
test('lingo masası: puan, tekrar, geçersiz tahmin, eşitlikte önce bitiren, süre', () => {
  const m = masa('lingo', 5); const w = L.lingoKelimeleri(`q|${z0}`, 5); const hepsi = (u, z) => w.map((k, i) => ({ h: `t|${i}|0|${k}`, u, z: z + i }));
  const a = kmasaOynat('q', m, [...hepsi('a', 2000), ...hepsi('a', 2100)]); assert.equal(a.s.oyuncu[0].puan, 500); assert.ok(a.s.oyuncu[0].bitti && !a.s.bitti); assert.equal(a.uyari.length, 0);
  const b = kmasaOynat('q', m, [...hepsi('b', 2000), ...hepsi('a', 3000)]).s; assert.deepEqual(b.bitti.kazanan, [1]); assert.deepEqual(b.bitti.pay, [0, 200]);
  const g = kmasaOynat('q', m, [{ h: 't|0|0|zzzzz', u: 'a', z: 2000 }]); assert.equal(g.s.oyuncu[0].tahmin[0].length, 0); assert.ok(g.s.aktif[0]);
  const yanlis = kelimeler(5).filter((k) => k[0] === w[0][0] && k !== w[0]).slice(0, 5); const y = kmasaOynat('q', m, yanlis.map((k, i) => ({ h: `t|0|${i}|${k}`, u: 'a', z: 2000 }))).s; assert.equal(y.oyuncu[0].k, 1); assert.equal(y.oyuncu[0].puan, 0);
  const s = kmasaOynat('q', m, [{ h: `t|0|0|${w[0]}`, u: 'b', z: 2000 }, { h: 'x|0', u: 'a', z: z0 + TOPLU.lingo * 1000 + 1 }]).s; assert.deepEqual(s.bitti.kazanan, [1]); assert.ok(KNEDEN[s.bitti.neden]);
  assert.deepEqual(kmasaOynat('q', m, [{ h: 'q', u: 'b', z: 2000 }]).s.bitti.pay, [200, 0]);
});
test('kelime sorusu: 8 harf, en iyi kelime yazılabilir ve en yüksek puanlı; joker yarım puan', () => {
  for (let i = 0; i < 40; i++) { const q = K.kelimeSorusu(`k${i}`); assert.equal(q.harf.length, 8); const p = K.kelimePuani(q.iyi, q.harf); assert.ok(p >= 55); assert.ok(K.yazilanlar(q.harf, 6).every((k) => K.kelimePuani(k, q.harf) <= p)); }
  const h = [...'kalemsrt']; assert.equal(K.kelimePuani('kalem', h), 50); assert.equal(K.kelimePuani('kelam', h), 50); assert.equal(K.jokerYeri('kalıp', h), null); assert.equal(K.kelimePuani('kale', [...'kalmsrtn']), 35); assert.equal(K.kelimePuani('klm', h), 0);
});
test('işlem sorusu: her sorunun tam çözümü var; kural dışı işlem sayılmaz', () => {
  for (let i = 0; i < 400; i++) { const q = K.islemSorusu(`i${i}`); assert.equal(q.sayi.length, 6); assert.ok(q.hedef >= 101 && q.hedef <= 999); assert.equal(K.adimlariCoz(q.sayi, q.cozum).at(-1).v, q.hedef); }
  const s = [1, 2, 3, 4, 5, 100]; assert.equal(K.enYakin(K.adimlariCoz(s, '5*2,6+4'), 304), 305); assert.equal(K.adimlariCoz(s, '5*2,5+4'), null); assert.equal(K.adimlariCoz(s, '0-1'), null); assert.equal(K.adimlariCoz(s, '4/1'), null); assert.equal(K.adimlariCoz(s, '1+1'), null); assert.equal(K.islemPuani(305, 304), 90); assert.equal(K.islemPuani(null, 304), 0); assert.equal(K.islemPuani(500, 304), 0);
});
test('bir kelime bir işlem masası: soru açılmadan cevap sayılmaz, geç cevap 0, puanı çok olan kazanır', () => {
  const m = masa('kelimeislem', 1); const [k, i] = K.kiSorulari(`q|${z0}`, 1); const h = (u, z, ara = 1000) => [{ h: 's|0', u, z }, { h: `c|0|${k.iyi}`, u, z: z + ara }, { h: 's|1', u, z: z + ara + 1 }, { h: `c|1|${i.cozum}`, u, z: z + ara + 9 }];
  assert.equal(kmasaOynat('q', m, [{ h: `c|0|${k.iyi}`, u: 'a', z: 2000 }]).s.oyuncu[0].q, 0);
  const r = kmasaOynat('q', m, [...h('a', 2000), ...h('b', 3000, 69000)]).s; assert.equal(r.oyuncu[0].puan, K.kelimePuani(k.iyi, k.harf) + 100); assert.equal(r.oyuncu[1].puan, 100); assert.ok(r.oyuncu[1].cevap[0].gec); assert.deepEqual(r.bitti.kazanan, [0]); assert.deepEqual(r.bitti.pay, [200, 0]);
  const bos = kmasaOynat('q', m, [{ h: 's|0', u: 'a', z: 2000 }, { h: 'c|0|', u: 'a', z: 2100 }, { h: 's|1', u: 'a', z: 2200 }, { h: 'c|1|0+0', u: 'a', z: 2300 }]); assert.equal(bos.s.oyuncu[0].puan, 0); assert.ok(bos.s.oyuncu[0].bitti); assert.equal(bos.uyari.length, 0);
  assert.ok(i.cozum.length < 190);
});
test('botlar iki oyunu da süre içinde bitirir; oyuncu bitirince bekletmez', () => {
  for (const [oyun, ek] of [['lingo', 5], ['lingo', 6], ['kelimeislem', 3]]) for (let d = 0; d < 4; d++) {
    const id = `b${d}`; const a = botAgaci(id, { oyun, bahis: 0, ek, bot: 3 }, { id: 'ben' }, z0); let t = z0; const yaz = (y, v) => agacYaz(a, y, v, t); let s;
    const son = z0 + TOPLU[oyun] * 1000; let dur = 0; while (t < son && dur < 40) { const is = botIsi(a, id, yaz, () => t); if (is?.yap) { is.yap(); dur = 0; } else { t += 5000; } s = botDurumu(a, id).s; if ([1, 2, 3].every((i) => s.oyuncu[i].bitti)) break; }
    assert.ok([1, 2, 3].every((i) => s.aktif[i] && s.oyuncu[i].bitti), `${oyun} ${d}`); assert.ok(!s.bitti);
  }
  const a = botAgaci('h', { oyun: 'lingo', bahis: 0, ek: 5, bot: 2 }, { id: 'ben' }, z0); lingoBitirBen(a); const yaz = (y, v) => agacYaz(a, y, v, 9000); for (let i = 0; i < 80 && !botDurumu(a, 'h').s.bitti; i++) botIsi(a, 'h', yaz, () => 9000)?.yap?.(); assert.ok(botDurumu(a, 'h').s.bitti);
});
function lingoBitirBen(a) { L.lingoKelimeleri(`h|${z0}`, 5).forEach((k, i) => agacYaz(a, `hamle/h/${botDurumu(a, 'h').n}`, { h: `t|${i}|0|${k}`, u: 'ben', z: 2000 + i }, 2000)); }
test('veritabanı kuralları ve masa listesi yeni oyunları tanır', () => {
  const r = readFileSync('firebase/database.rules.json', 'utf8'); assert.equal(r.match(/lingo\|kelimeislem\)\$/g).length, 2); for (const k of ['lingo', 'kelimeislem']) { assert.equal(KMASA[k].az, 2); assert.equal(KMASA[k].en, 6); }
});
