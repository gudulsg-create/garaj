import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Benzetim } from './kural-benzetim.js';
import { tvKartlari, yeniSayisi, kartYazisi, kartEylemi, tepkiMetni, yorumMetni, akisOku, TEPKILER, YORUM_SINIR } from '../../src/platform/tv-mantik.js';

const DK = 60_000; const SAAT = 60 * DK; const T = 1798300000000;
const U = { a: { ad: 'Ali Kaya' }, b: { ad: 'Bora Tan' }, c: { ad: 'Cem Su' }, d: { ad: 'Deniz Ay' } }; const ad = (u) => U[u].ad.split(' ')[0];
const masa = (oyun, k, u, kazanan, z, ek = {}) => ({ oyun, bahis: 0, kurucu: k, katilim: { uye: u, zaman: z - 5 }, sonuc: { kazanan, zaman: z }, ...ek });
const kmasa = (oyun, kim, kz, z, ek = {}) => ({ oyun, bahis: 0, z: z - 9, oyuncu: Object.fromEntries(kim.map((u, i) => [i, { u, z: z - 9 + i }])), basla: { z: z - 5 }, sonuc: { kz, z }, ...ek });
const kart = (ek) => tvKartlari({ uyeler: U, simdi: T, ...ek });

test('kayıt yokken akış boş döner, eksik alanlar hata vermez', () => { assert.deepEqual(tvKartlari({}), []); assert.deepEqual(kart({ masalar: null, skor: null, sonuc: null, lig: null }), []); });
test('biten maç karta dönüşür; yenisi önce gelir, süren ve kapalı oyunlar gelmez', () => {
  const l = kart({ masalar: { x1: masa('tavla', 'a', 'b', 'b', T - 5 * SAAT), x2: { oyun: 'dama', kurucu: 'a', katilim: { uye: 'b', zaman: T } } }, kmasalar: { k1: kmasa('batak', ['a', 'b', 'c', 'd'], '02', T - SAAT), k2: kmasa('poker', ['a', 'b'], '0', T) } });
  assert.deepEqual(l.map((x) => [x.tur, x.oyun, x.kazanan]), [['mac', 'batak', ['a', 'c']], ['mac', 'tavla', ['b']]]); assert.equal(l[1].z, T - 5 * SAAT);
});
test('aynı ikilinin peş peşe maçları tek kartta toplanır; kart kimliği ilk maçta kalır', () => {
  const m = { x1: masa('tavla', 'a', 'b', 'a', T - 100 * DK), x2: masa('tavla', 'b', 'a', 'a', T - 60 * DK) }; const ilk = kart({ masalar: { x1: m.x1 } })[0]; const [k, ...diger] = kart({ masalar: { ...m, x3: masa('tavla', 'a', 'b', 'b', T - 20 * DK) } });
  assert.equal(diger.length, 0); assert.equal(k.id, ilk.id); assert.deepEqual([k.adet, k.skor, k.kazanan, k.z], [3, { a: 2, b: 1 }, ['a'], T - 20 * DK]);
  assert.equal(kart({ masalar: { ...m, x4: masa('tavla', 'a', 'b', 'b', T + 5 * SAAT) } }).length, 2, 'araya saatler girerse ayrı kart');
  assert.equal(kart({ masalar: { ...m, x4: masa('dama', 'a', 'b', 'b', T - 30 * DK) } }).length, 2, 'başka oyun ayrı kart');
});
test('eşit biten dizi ve berabere maç kazanan göstermez', () => {
  const k = kart({ masalar: { x1: masa('dama', 'a', 'b', 'a', T - 9 * DK), x2: masa('dama', 'a', 'b', 'b', T) } })[0]; assert.deepEqual(k.kazanan, []); assert.equal(kartYazisi(k, ad).baslik, 'Eşitlik: 1 – 1');
  const y = kartYazisi(kart({ masalar: { x1: masa('dama', 'a', 'b', 'berabere', T) } })[0], ad); assert.equal(y.baslik, 'Berabere'); assert.match(y.alt, /Ali ile Bora/);
});
test('oda oyununun gol ve raund skoru, üst üste galibiyet ve aradaki toplam karta girer', () => {
  const s = (g, pa, pb, z) => ({ o: 'kafatopu', z, y: 'a', k: { a: { g: g === 'a' ? 1 : 0, p: pa }, b: { g: g === 'b' ? 1 : 0, p: pb } } });
  const l = kart({ sonuc: { r0: s('b', 1, 2, T - 90 * SAAT), r1: s('a', 3, 1, T - 60 * SAAT), r2: s('a', 4, 0, T - 30 * SAAT), r3: s('a', 5, 2, T) } });
  assert.deepEqual([l[0].skor, l[0].seri, l[0].arada], [{ a: 5, b: 2 }, 3, { a: 3, b: 1 }]); assert.equal(l[1].seri, 0, 'üçten kısa seri yazılmaz');
  const y = kartYazisi(l[0], ad); assert.equal(y.baslik, 'Ali kazandı'); assert.match(y.alt, /5 – 2/); assert.match(y.alt, /[Üü]st üste 3/);
});
test('kısaltılmış adla biten cümlede çift nokta olmaz', () => {
  const y = kartYazisi(kart({ kmasalar: { k: kmasa('batak', ['a', 'b', 'c', 'd'], '0', T) } })[0], (u) => `${ad(u)} K.`); assert.match(y.alt, /Deniz K\.$/); assert.doesNotMatch(y.alt, /\.\./);
});
test('listeden çıkan üyenin maçı gösterilmez', () => {
  assert.equal(kart({ masalar: { x1: masa('tavla', 'a', 'yok', 'yok', T) } }).length, 0); assert.deepEqual(kart({ kmasalar: { k: kmasa('batak', ['a', 'b', 'c', 'yok'], '0', T) } })[0].kim, ['a', 'b', 'c']); assert.equal(kart({ kmasalar: { k: kmasa('batak', ['a', 'b', 'c', 'yok'], '3', T) } }).length, 0, 'kazanan silindiyse maç berabere sanılmasın');
});
test('tek kişilik oyunda zirve rekor, diğerleri kendi en iyisi olur', () => {
  const l = kart({ skor: { kacak: { a: { p: 500, z: T - 3 }, b: { p: 1240, z: T - 2 }, yok: { p: 9999, z: T } } } }); assert.deepEqual(l.map((x) => [x.tur, x.oyun, x.kim[0], x.sira]), [['rekor', 'kacaklastik', 'b', 1], ['eniyi', 'kacaklastik', 'a', 2]]);
  assert.equal(kartYazisi(l[0], ad).baslik, 'Rekor: 1.240'); assert.match(kartYazisi(l[0], ad).alt, /Bora.*Ali.*500/); assert.match(kartYazisi(l[1], ad).alt, /2\. sırada/);
  const once = l[0].id; assert.notEqual(kart({ skor: { kacak: { b: { p: 1300, z: T } } } })[0].id, once, 'yeni rekor yeni karttır');
});
test('lig ödülleri maç günü kartında toplanır; sezon sayacı ayrı karttır', () => {
  const hediye = { 'mac1-3-a': { u: 'a', n: 3000, z: T - 5 }, 'mac1-3-b': { u: 'b', n: 300, z: T - 5 }, 'mac1-3-c': { u: 'c', n: 5000, z: T - 4 }, 'mac1-4-a': { u: 'a', n: 1000, z: T }, 'dogum-a': { u: 'a', n: 3000, z: T } };
  const l = kart({ hediye }); assert.deepEqual(l.map((x) => [x.tur, x.gun]), [['liggun', 4], ['liggun', 3]]); assert.deepEqual(l[1].kazanan, ['c', 'a']); assert.deepEqual(l[0].kazanan, []); assert.equal(kartYazisi(l[1], ad).baslik, 'Cem ve Ali kazandı');
  const gun = { g0: { a: T + SAAT, k: T + 9 * SAAT } }; const s = kart({ lig: { 1: { gun } }, ligKatilim: {}, ben: 'a', hediye }).find((x) => x.tur === 'lig'); assert.equal(s.hedef, T + SAAT); assert.match(kartYazisi(s, ad).baslik, /[Tt]akım seçimi/);
});
test('en çok 60 kart gelir ve kimlikler benzersizdir', () => {
  const masalar = Object.fromEntries(Array.from({ length: 90 }, (_, i) => [`x${i}`, masa('tavla', 'a', 'b', 'a', T - i * 5 * SAAT)])); const l = kart({ masalar }); assert.equal(l.length, 60); assert.equal(new Set(l.map((x) => x.id)).size, 60); assert.equal(l[0].z, T); assert.ok(l.every((x) => /^\S{1,50}$/.test(x.id)));
});
test('yeni sayısı son bakıştan sonra gelenleri sayar', () => { const l = kart({ masalar: { x1: masa('tavla', 'a', 'b', 'a', T - 9 * SAAT), x2: masa('tavla', 'a', 'c', 'a', T) } }); assert.equal(yeniSayisi(l, 0), 2); assert.equal(yeniSayisi(l, T - SAAT), 1); assert.equal(yeniSayisi(l, T), 0); });
test('rövanş: kaybeden ya da kazanan rakibini, dışarıdan bakan kazananı çağırır', () => {
  const k = kart({ masalar: { x1: masa('tavla', 'a', 'b', 'a', T) } })[0]; assert.deepEqual(kartEylemi(k, 'b'), { tur: 'salon', oyun: 'tavla', kime: ['a'], yazi: 'Rövanş iste' }); assert.deepEqual(kartEylemi(k, 'a').kime, ['b']); assert.deepEqual(kartEylemi(k, 'c'), { tur: 'salon', oyun: 'tavla', kime: ['a'], yazi: 'Meydan oku' });
  const o = kart({ sonuc: { r: { o: 'dovus', z: T, y: 'a', k: { a: { g: 1, p: 2 }, b: { g: 0, p: 1 } } } } })[0]; assert.deepEqual(kartEylemi(o, 'b'), { tur: 'oda', oyun: 'dovus', kime: ['a'], yazi: 'Rövanş için oda kur' });
  const r = kart({ skor: { ucus: { a: { p: 9, z: T } } } })[0]; assert.deepEqual(kartEylemi(r, 'b'), { tur: 'git', href: '#ucankafa', yazi: 'Rekoru kır' }); assert.equal(kartEylemi(r, 'a').yazi, 'Yeniden oyna');
});
test('tepki: herkesin son tepkisi sayılır, geri alınan düşer; yorumlar eskiden yeniye', () => {
  const [T1, T2] = Object.keys(TEPKILER); const n = (u, m, z) => ({ u, m, z }); const k = { 1: n('a', tepkiMetni('m1', T1), 1), 2: n('a', tepkiMetni('m1', T2), 2), 3: n('b', tepkiMetni('m1', T2), 3), 4: n('c', tepkiMetni('m1', T1), 4), 5: n('c', tepkiMetni('m1', null), 5), 6: n('a', yorumMetni('m1', '  Helal  olsun '), 7), 7: n('b', yorumMetni('m1', 'Yok artık'), 6), 8: n('b', 'bozuk', 8), 9: n('b', 'm1 t sahte', 9), 10: n('yok', tepkiMetni('m1', T1), 10) };
  const x = akisOku(k, U).m1; assert.deepEqual(x.say, { [T2]: 2 }); assert.deepEqual(x.kimin, { a: T2, b: T2 }); assert.deepEqual(x.yorum.map((y) => [y.id, y.u, y.m]), [['7', 'b', 'Yok artık'], ['6', 'a', 'Helal olsun']]);
  assert.equal(yorumMetni('m1', '   '), null); assert.ok(yorumMetni('m'.repeat(50), 'x'.repeat(500)).length <= 200); assert.ok(YORUM_SINIR >= 100);
});
test('canlı kural: üye kendi adına tepki verir; başkası adına veremez, misafir okuyamaz', () => {
  const K = JSON.parse(fs.readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const d = new Benzetim(K, { uyeler: U, uidler: { ua: 'a', ub: 'b' } }); const n = { u: 'a', m: tepkiMetni('m1', 'ates'), z: { '.sv': 'timestamp' } };
  assert.equal(d.yaz('ua', 'sohbet/tv/x1', n), true); assert.equal(d.yaz('ub', 'sohbet/tv/x2', n), false); assert.equal(d.yaz('ub', 'sohbet/tv/x1', { ...n, u: 'b' }), false);
});
test('kupa gecesinde bölünen büyük ödül tek üye sayılır; Şampiyonlar Ligi yenilgisi ve Avrupa beraberliği galibiyet sayılmaz, kupa galibiyeti sayılır', async () => {
  const { GUNLER } = await import('../../src/oyunlar/lig/takvim.js'); const { LIG_KUPA_GUN } = await import('../../src/platform/tv-mantik.js'); assert.deepEqual(LIG_KUPA_GUN, GUNLER.filter((x) => x.gece !== undefined).map((x) => x.gun));
  const h = {}; const ver = (u, n, ek = '') => { for (let p = 0; p * 10_000 < n; p++) h[`mac1-16-${u}${ek}${p ? `-${p + 1}` : ''}`] = { u, n: Math.min(10_000, n - p * 10_000), z: 1000 }; };
  ver('a', 35_000); ver('a', 1000, '-t'); ver('b', 12_000); ver('b', 5000, '-t'); ver('c', 3000); const [k] = kart({ hediye: h }); assert.deepEqual([...k.kim].sort(), ['a', 'b', 'c']); assert.deepEqual([...k.kazanan].sort(), ['a', 'b']);
  const t = {}; for (const [u, n] of [['a', 3000], ['b', 12_000 - 10_000], ['c', 3000]]) t[`mac1-16-${u}`] = { u, n, z: 1 }; assert.deepEqual(kart({ hediye: t })[0].kazanan, []);
});
