import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { seriIlerle, girisEtkisi, GIRIS_BASAMAK, seriKarti } from '../../src/oyunlar/lig/giris-serisi.js';
import { sezonuKur, temizKarar } from '../../src/oyunlar/lig/grup.js';
import { taraf } from '../../src/oyunlar/lig/sezon.js';
import { canliKur, sezonKaydi, aksam } from '../../src/oyunlar/lig/canli.js';
import { Benzetim } from '../platform/kural-benzetim.js';

const gir = (n) => { let x; for (let i = 0; i < n; i++) x = seriIlerle(x, true); return x; };
const L = (karar) => ({ no: 1, tohum: 'gs', onceki: null, sira: ['a', 'b'], tercih: { a: 'erz', b: 'fb' }, karar, islem: {} });
const kayit = (g) => JSON.stringify({ t: {}, on: Array(11).fill(null), c: 'denge', o: 'kdtbsa', e: '', g });
test('seri büyür, 7’de durur; kaçırılan gün sıfırlamaz, bir basamak düşürür', () => { assert.deepEqual([1, 3, 7, 12].map((n) => gir(n).n), [1, 3, 7, 7]); const d = (n) => seriIlerle(gir(n), false); assert.deepEqual([7, 5, 3, 2, 1].map((n) => d(n).n), [3, 1, 1, 0, 0]); assert.equal(d(7).b, false); });
test('etki basamakla artar, o gün girmeyene işlemez', () => { const e = [1, 2, 3, 6, 7].map((n) => girisEtkisi({ giris: { 4: gir(n) } }, 4)); assert.deepEqual(e.map((x) => x.guc), [0, 0, 1, 1, 2]); assert.ok(e[0].kond < e[2].kond && e[2].kond < e[4].kond); assert.deepEqual(girisEtkisi({ giris: { 4: seriIlerle(gir(7), false) } }, 4), { kond: 0, guc: 0 }); assert.deepEqual(girisEtkisi({}, 4), { kond: 0, guc: 0 }); assert.deepEqual(GIRIS_BASAMAK.map((x) => x.gun), [1, 3, 7]); });
test('her telefon seriyi taktik kayıtlarından kurar; eski kayıtlar giriş sayılmaz', () => {
  const s = sezonuKur(L({ 2: { a: kayit(2) }, 3: { a: kayit(1) }, 4: { a: kayit(2) } }), 5, 'b'); assert.equal(s.giris[s.sahip.a].n, 3); assert.equal(s.giris[s.sahip.b].n, 0);
  const y = sezonuKur(L({ 0: { a: kayit(undefined) }, 1: { a: kayit(undefined) } }), 2, 'b'); assert.equal(y.giris[y.sahip.a].n, 0);
});
test('seri oyuncuların kondisyonuna ve gücüne maçta eklenir, kayıtlı kondisyon değişmez', () => {
  const s = sezonuKur(L({}), 4, 'a'); const k = s.sahip.a; const once = taraf(s, k, 0, true); const kayitli = JSON.stringify(s.durum[k]); s.giris = { [k]: gir(7) }; const sonra = taraf(s, k, 0, true); const e = girisEtkisi(s, k);
  sonra.on.forEach((x, i) => { assert.ok(Math.abs(x.hoca - (once.on[i].hoca ?? 0) - 2) < 1e-9); assert.equal(x.kond, Math.min(100, once.on[i].kond + e.kond)); }); assert.equal(JSON.stringify(s.durum[k]), kayitli);
});
test('yalnız giriş kaydı taktiği, 11’i ve antrenmanı değiştirmez', () => { const g2 = JSON.stringify({ t: { dizilis: '5-4-1', tarz: 'kontra' }, on: Array(11).fill(null), c: 'huc', o: '', e: '', g: 2 }); const a = sezonuKur(L({ 0: { a: g2 } }), 1, 'a'); const b = sezonuKur(L({}), 1, 'a'); assert.deepEqual(a.taktik, b.taktik); assert.equal(a.oto, b.oto); assert.equal(a.calisma, b.calisma); assert.deepEqual([temizKarar(g2, 0).giris, temizKarar(g2, 0).yalniz], [true, true]); assert.equal(temizKarar(kayit(1), 0).yalniz, false); });
test('gösterge: gün sayısı, bu akşamki etki ve sıradaki basamak yazar', () => { const h = (n) => seriKarti({ giris: { 3: gir(n) } }, 3); assert.match(h(1), /1 gün/); assert.match(h(1), /2 gün daha/); assert.match(h(4), /3 gün daha/); assert.match(h(7), /En yüksek/); assert.equal((h(4).match(/class="gs-kup yan/g) ?? []).length, 4); assert.doesNotMatch(h(7), /undefined|NaN/); });

const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' }; const bekle = (n = 5) => new Promise((r) => { setTimeout(r, n); });
test('canlıda: ligi açmak bir kez giriş yazar, bugünkü taktiği ezmez, saklanan kayıt okunmadan yazmaz', async () => {
  const T0 = Date.now(); const BAS = aksam(T0, 2); const d = new Benzetim(K, { uyeler: { a: { ad: 'A', yonetici: true }, b: { ad: 'B' } }, uidler: { ua: 'a', ub: 'b' } }); const simdi = BAS - 9000;
  assert.ok(d.yaz('ua', 'lig/sezon/1', sezonKaydi({ bas: BAS, sira: ['a', 'b'], puan: [1, 0], tohum: 't', v: 'a' }), T0)); assert.ok(d.yaz('ub', 'lig/katilim/1/b', TS, T0)); const al = (p) => p.split('/').reduce((o, k) => o?.[k] ?? null, d.veri); let ac; const kapi = new Promise((r) => { ac = r; }); let yazma = 0;
  const G = { ben: 'b', ad: (u) => u, simdi: () => simdi, yonetici: () => false, kullanilabilir: () => 0, veri: () => ({}), sira: async () => [], oku: async (p) => { if (/karar\/1\/g0\/b/.test(p)) await kapi; return al(p); }, guncelle: async (v) => { for (const [p, x] of Object.entries(v)) { yazma++; if (!d.yaz('ub', p, x, simdi)) throw new Error(p); } }, dinle: async (p, f) => { f(al(p)); return () => {}; } };
  const O = canliKur(G); await bekle(30); const k = { t: {}, on: Array(11).fill(null), c: 'denge', o: 'k', e: '' }; assert.equal(O.gir(k), false); ac(); await bekle(20); assert.equal(O.gir(k), true); O.kaydet(); await bekle(20); assert.equal(JSON.parse(al('lig/karar/1/g0/b')).g, 2); assert.equal(O.gir(k), true); O.kaydet(); await bekle(20); assert.equal(yazma, 1);
  O.kararYaz({ ...k, c: 'huc', g: 1 }); O.kaydet(); await bekle(20); O.gir(k); O.kaydet(); await bekle(20); const son = JSON.parse(al('lig/karar/1/g0/b')); assert.equal(son.c, 'huc'); assert.equal(son.g, 1); O.kapat();
});
