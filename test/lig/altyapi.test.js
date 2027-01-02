import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sezonuKur, islemUygula } from '../../src/oyunlar/lig/grup.js';
import { KULUPLER, LIG_N, kadroKur } from '../../src/oyunlar/lig/kadro.js';
import { ALTYAPI_GUN, ALTYAPI_AN, ALTYAPI_PRIM, altyapiListesi } from '../../src/oyunlar/lig/altyapi.js';
import { gencPrimi } from '../../src/oyunlar/lig/transfer.js';
import { altyapiKarti, garajGencleri, altyapiDagilimi, gencEtiketi } from '../../src/oyunlar/lig/ui-altyapi.js';
import { kadrosu, deger, enAzBedel, kadroSinir } from '../../src/oyunlar/lig/transfer.js';
import { MEVKI_AD, mevkiKod } from '../../src/oyunlar/lig/mevki.js';

const UYE = ['a', 'b', 'c', 'd', 'e', 'f', 'g']; const AD = { a: 'Ayla Bir', b: 'Baran <b>İki</b>', c: 'Cem Üç', d: 'Derya Dört', e: 'Ece Beş', f: 'Fikret Altı' };
const L = (x = {}) => ({ no: 1, tohum: 'ay', onceki: null, sira: UYE, tercih: { a: 'gs', b: 'fb' }, karar: {}, islem: {}, ad: (u) => AD[u], ...x });
const gencler = () => KULUPLER.slice(0, LIG_N).flatMap((k, n) => k.oyuncular.filter((o) => o.alt && !o.gitti).map((o) => ({ k: n, o })));

test('her takıma üç yerli genç gelir: 54 oyuncu, hepsi 16 yaşında; üyeler 70–83, ötekiler 60–70', () => {
  const s = sezonuKur(L(), ALTYAPI_GUN, 'a'); const l = gencler(); assert.equal(l.length, 54); for (let k = 0; k < LIG_N; k++) { assert.equal(l.filter((x) => x.k === k).length, 3); assert.equal(s.durum[k].length, KULUPLER[k].oyuncular.length); assert.equal(new Set(kadrosu(k).map((o) => o.no)).size, kadrosu(k).length, 'forma numaraları ayrı'); }
  assert.ok(l.every((x) => x.o.yas === 16 && MEVKI_AD[x.o.yer] && mevkiKod(x.o))); const uye = l.filter((x) => x.o.uye); assert.deepEqual(uye.map((x) => x.o.uye).sort(), UYE); assert.ok(uye.every((x) => x.o.guc >= 70 && x.o.guc <= 83)); assert.ok(l.filter((x) => !x.o.uye).every((x) => x.o.guc >= 60 && x.o.guc <= 70));
  assert.equal(new Set(l.map((x) => x.o.ad)).size, 54); assert.ok(l.some((x) => x.o.ad === 'Ayla Bir')); assert.ok(l.every((x) => !/[<>&"]/.test(x.o.ad))); assert.ok(l.find((x) => x.o.uye === 'g').o.ad.length > 4, 'adı bulunamayan üyeye uydurma ad'); assert.ok(kadroSinir() === 35);
});
test('dağılım rastgeledir: takımın gücüne, üyenin sırasına ve kulübüne bağlı değildir', () => {
  const yer = Array(LIG_N).fill(0); const guc = {}; let kendi = 0; const N = 3000; for (let t = 0; t < N; t++) altyapiListesi(`r${t}`, UYE).forEach((o, n) => { if (!o.uye) return; const k = Math.floor(n / 3); yer[k]++; (guc[o.uye] ??= []).push(o.guc); if (o.uye === 'a' && k === 0) kendi++; });
  const bek = (N * UYE.length) / LIG_N; for (const n of yer) assert.ok(Math.abs(n - bek) < bek * 0.12, `${n} / ${bek}`); assert.ok(Math.abs(kendi - N / LIG_N) < 45); for (const u of UYE) { const o = guc[u].reduce((a, b) => a + b, 0) / N; assert.ok(Math.abs(o - 76.5) < 0.4, `${u} ${o}`); assert.equal(Math.min(...guc[u]), 70); assert.equal(Math.max(...guc[u]), 83); }
});
test('Garaj üyeleri sezon sonuna kadar gelişir, hiç gerilemez; ötekiler yalnız 20 yaş altı kuralıyla gelişir', () => {
  const oku = (g) => { sezonuKur(L(), g, 'a'); return Object.fromEntries(gencler().map((x) => [x.o.ad, x.o])); }; const l = [ALTYAPI_GUN, 12, 24, 35, 46, 47].map(oku);
  for (const [ad, o] of Object.entries(l[0])) { const g = l.map((x) => x[ad]?.guc).filter((x) => x !== undefined); if (!o.uye) { assert.ok(g.every((x, i) => !i || x >= g[i - 1])); assert.ok(g.at(-1) - g[0] <= 3, 'yalnız 20 yaş altı gelişimi'); continue; } for (let i = 1; i < g.length; i++) assert.ok(g[i] >= g[i - 1]); if (l[4][ad]) { assert.ok(g.at(-1) - g[0] >= 3, `${ad} ${g}`); assert.ok(g.at(-1) <= 90); assert.equal(l[4][ad].art, l[4][ad].guc - g[0]); } }
});
test('oynanmış günler değişmez; aynı kayıt herkeste aynı sonucu verir, ad sonucu etkilemez', () => {
  sezonuKur(L(), ALTYAPI_GUN - 1, 'a'); assert.equal(gencler().length, 0); assert.equal(kadroSinir(), 32); const oz = (x, u) => { const s = sezonuKur(x, 14, u); return JSON.stringify([s.sonuc, s.tr, s.kasa, s.durum]); }; const a = oz(L(), 'a'); assert.equal(oz(L(), 'b'), a); assert.equal(oz(L(), null), a); assert.equal(oz(L({ ad: undefined }), 'a'), a);
  const s = sezonuKur(L({ no: 2 }), 0, 'a'); assert.equal(gencler().length, 54, 'sonraki sezon ilk günden'); assert.ok(s.alt); kadroKur([]); assert.equal(gencler().length, 0);
});
test('genç oyuncu başka kulübe geçince de tanınır ve gelişmeyi sürdürür', () => {
  const g = ALTYAPI_GUN; const s = sezonuKur(L(), g, 'a'); const { k, o } = gencler().find((x) => x.o.uye && !s.insan.includes(x.k)); const isl = { [g]: { q: { u: 'a', z: 1, tur: 'al', k, i: o.i } } }; s.kasa[s.kulup] = 400; const e = islemUygula(s, isl[g].q); assert.equal(e, null); const y = kadrosu(s.kulup).find((x) => x.uye === o.uye); assert.ok(y.alt); assert.equal(y.guc, o.guc); assert.ok(deger(y) > 0); s.alt.g = 46; kadroKur(s.tr, s.alt); assert.ok(kadrosu(s.kulup).find((x) => x.uye === o.uye).guc > o.guc);
});
test('arkadaşlar arası teklifte %60 alt sınırı vardır', () => {
  const s = sezonuKur(L(), 2, 'a'); const o = [...kadrosu(s.sahip.b)].sort((p, q) => q.guc - p.guc)[3]; const t = { id: 't', u: 'a', tur: 'teklif', k: s.sahip.b, i: o.i }; s.kasa[s.sahip.a] = 300; assert.match(islemUygula(s, { ...t, p: Math.round((enAzBedel(o) - 0.1) * 10) / 10 }), /en az/); assert.equal(islemUygula(s, { ...t, p: enAzBedel(o) }), null);
});
test('ilk 11’inde altyapı oyuncusu başlatan takım o maçtan 5 Mn € kazanır; kaç genç başlarsa başlasın bir kez, yedek kalan sayılmaz', () => {
  const g = ALTYAPI_GUN; const T = { dizilis: '4-3-3' }; const son = (n) => { const s = sezonuKur(L(), g, 'a'); const k = s.kulup; const P = KULUPLER[k].oyuncular; const on = [...s.on]; const genc = P.filter((o) => o.alt && !o.gitti); for (let j = 0; j < n; j++) on[10 - j] = genc[j].i; const x = sezonuKur(L({ karar: { [g]: { a: JSON.stringify({ t: T, on, o: '' }) } } }), g + 1, 'a'); return { kasa: x.kasa[k], n: x.gencPrim?.[k] ?? 0, on: x.sonMac.on[x.sonMac.e === k ? 0 : 1], genc: genc.map((o) => o.i), x, k }; };
  assert.equal(ALTYAPI_PRIM, 5); const [a, b, c] = [0, 1, 3].map(son); assert.ok(!a.on.some((i) => a.genc.includes(i))); assert.equal(a.n, 0); assert.ok(b.on.some((i) => b.genc.includes(i))); assert.equal(b.n, 1); assert.equal(c.on.filter((i) => c.genc.includes(i)).length, 3); assert.equal(c.n, 1);
  assert.equal(gencPrimi(b.x, b.k, b.on), 5); assert.equal(gencPrimi(a.x, a.k, a.on), 0); const e = structuredClone(b.x); delete e.alt; assert.equal(gencPrimi(e, b.k, b.on), 0, 'gençler gelmeden önceki günlerde yok');
});
test('ekran: gençler etiketlenir, kulübün gençleri ve Garaj’ın gençleri listelenir', () => {
  const s = sezonuKur(L(), 24, 'a'); const esc = (x) => String(x).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`); const y = { esc, arma: (k) => `[${KULUPLER[k].id}]` }; const h = altyapiKarti(s, y); assert.equal((h.match(/<li/g) ?? []).length, kadrosu(s.kulup).filter((o) => o.alt).length); assert.match(h, /5 Mn €/); const l = garajGencleri(s, y); assert.equal((l.match(/<li/g) ?? []).length, UYE.length - 1); assert.match(l, /Ayla Bir/); assert.doesNotMatch(h + l, /undefined|NaN/); assert.equal(altyapiKarti(sezonuKur(L(), 1, 'a'), y), ''); assert.equal(garajGencleri(sezonuKur(L(), 1, 'a'), y), '');
});
test('transferi otoya bırakan üyenin gençleri satılmaz', () => {
  const karar = Object.fromEntries(Array.from({ length: 30 }, (_, g) => [g, { a: JSON.stringify({ t: { dizilis: '4-3-3' }, on: Array(11).fill(null), o: 'kdtbsapyf' }) }])); const s = sezonuKur(L({ karar }), 30, 'a'); assert.ok(s.tr.some((t) => t[2] === s.kulup), 'oto transfer yaptı'); const P = KULUPLER[s.kulup].oyuncular; assert.equal(P.filter((o) => o.alt && o.gitti).length, 0); assert.ok(kadrosu(s.kulup).filter((o) => o.alt).length >= 3); assert.ok(kadrosu(s.kulup).length <= kadroSinir());
});
test('ilk sezonda gençler 28 Aralık gecesi, günün ortasında gelir: önceki maçlar ve o ana kadarki transferler aynı kalır', () => {
  assert.equal(ALTYAPI_GUN, 2); assert.equal(new Date(ALTYAPI_AN + 3 * 3600_000).toISOString().slice(0, 10), '2026-12-28'); const g = ALTYAPI_GUN; const x = (y) => L({ simdi: ALTYAPI_AN + 1, ...y });
  sezonuKur(x({ simdi: ALTYAPI_AN - 1 }), g, 'a'); assert.equal(gencler().length, 0); assert.equal(kadroSinir(), 32); const once = sezonuKur(L(), 1, 'a'); assert.ok(!once.alt);
  const s0 = sezonuKur(x({ simdi: ALTYAPI_AN - 1 }), g, 'a'); const k = Array.from({ length: LIG_N }, (_, n) => n).find((n) => !s0.insan.includes(n) && [...kadrosu(n)].some((o) => { const y = structuredClone(s0); y.kasa[y.kulup] = 900; const e = islemUygula(y, { u: 'a', tur: 'al', k: n, i: o.i }); kadroKur(s0.tr, s0.alt); return !e && deger(o) < s0.kasa[s0.kulup] * 0.5; }));
  const o = [...kadrosu(k)].sort((p, q) => deger(p) - deger(q)).find((p) => { const y = structuredClone(s0); const e = islemUygula(y, { u: 'a', tur: 'al', k, i: p.i }); kadroKur(s0.tr, s0.alt); return !e; }); assert.ok(o, 'alınabilecek oyuncu'); const yeni = KULUPLER[s0.kulup].oyuncular.length;
  const al = (z) => ({ [g]: { q: { u: 'a', z, tur: 'al', k, i: o.i } } }); const bak = (z, simdi) => { const s = sezonuKur(x({ islem: al(z), simdi }), g, 'a'); const P = KULUPLER[s.kulup].oyuncular; return { s, sira: P.findIndex((p) => p.ad === o.ad), genc: P.filter((p) => p.alt).map((p) => p.i), n: s.durum[s.kulup].length === P.length }; };
  const a = bak(ALTYAPI_AN - 1000, ALTYAPI_AN - 500); assert.deepEqual([a.sira, a.genc], [yeni, []]); const b = bak(ALTYAPI_AN - 1000, ALTYAPI_AN + 5); assert.deepEqual([b.sira, b.genc, b.n], [yeni, [yeni + 1, yeni + 2, yeni + 3], true], 'önce alınan oyuncunun sırası değişmez'); const c = bak(ALTYAPI_AN + 1000, ALTYAPI_AN + 2000); assert.deepEqual([c.sira, c.genc, c.n], [yeni + 3, [yeni, yeni + 1, yeni + 2], true]);
  const ertesi = sezonuKur(x({ islem: al(ALTYAPI_AN - 1000), simdi: ALTYAPI_AN + 86400_000 }), g + 1, 'a'); assert.equal(KULUPLER[ertesi.kulup].oyuncular[yeni].ad, o.ad); assert.equal(gencler().length, 54); assert.deepEqual(ertesi.sonuc.slice(0, once.sonuc.length), once.sonuc);
});
test('tam liste: 18 kulübün üçer genci, menajeri ve geldiği güçle; transfer ve gelişim listeyi değiştirmez', () => {
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`); const y = { esc, arma: (k) => `[${KULUPLER[k].id}]`, ad: (u) => AD[u] ?? u }; const s = sezonuKur(L(), ALTYAPI_GUN, 'a'); const h = altyapiDagilimi(s, y); const l = altyapiListesi('ay', UYE);
  assert.equal((h.match(/<section/g) ?? []).length, LIG_N); assert.equal((h.match(/<li/g) ?? []).length, 54); for (const o of l) if (!o.uye) assert.ok(h.includes(o.ad), o.ad); assert.match(h, /Ayla Bir/); assert.match(h, /Baran bİki\/b/); assert.doesNotMatch(h, /undefined|NaN|<b>İki/);
  const gs = h.split('<section').find((x) => x.includes('[gs]')); assert.match(gs, /Ayla Bir/, 'menajerin adı'); for (const o of l.slice(0, 3)) assert.ok(gs.includes(`<strong>${o.guc}</strong>`));
  assert.equal(altyapiDagilimi(sezonuKur(L(), 40, 'a'), y).replace(/ class="ben"/g, ''), h.replace(/ class="ben"/g, '')); assert.equal(altyapiDagilimi(sezonuKur(L(), 1, 'a'), y), '');
});
test('silinmiş üyenin yerine gelen uydurma adlı genç “Garaj üyesi” diye gösterilmez', () => {
  const s = sezonuKur(L(), ALTYAPI_GUN, 'a'); const l = gencler().map((x) => x.o); const g = l.find((o) => o.uye === 'g'); const a = l.find((o) => o.uye === 'a'); assert.doesNotMatch(gencEtiketi(g), /üyesi/); assert.match(gencEtiketi(g), /Altyapı/); assert.match(gencEtiketi(a), /Garaj üyesi/); const y = { esc: String, arma: () => '', ad: (u) => AD[u] };
  assert.ok(!garajGencleri(s, y).includes(g.ad)); assert.equal((garajGencleri(s, y).match(/<li/g) ?? []).length, UYE.length - 1); const son = Object.fromEntries((sezonuKur(L(), 46, 'a'), gencler()).map((x) => [x.o.ad, x.o])); if (son[g.ad]) assert.ok(son[g.ad].guc > g.guc, 'gelişimi değişmez');
});
