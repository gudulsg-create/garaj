// Kaptan, duran topçular, forma numaraları; lig euro primi ve Avrupa maç coinleri.
import test from 'node:test'; import assert from 'node:assert/strict';
import { KULUPLER, LIG_N, kadroKur } from '../../src/oyunlar/lig/kadro.js';
import { GOREV, gorevOku, gorevYaz, gorevli, numaralar, formaKur, formaVer, noYaz, yeniKural } from '../../src/oyunlar/lig/gorev.js';
import { yeniSezon, haftaOyna, taraf, LIG_PRIM } from '../../src/oyunlar/lig/sezon.js';
import { sezonuKur, temizKarar } from '../../src/oyunlar/lig/grup.js';
import { macOyna, VARSAYILAN } from '../../src/oyunlar/lig/motor.js'; import { kadrosu, coinEkle } from '../../src/oyunlar/lig/transfer.js'; import { anlat } from '../../src/oyunlar/lig/anlatim.js'; import { gorevEkrani } from '../../src/oyunlar/lig/ui-gorev.js'; import { kurgula } from '../../src/oyunlar/lig/uc/kurgu.js';
const saha = (k) => kadrosu(k).filter((o) => o.mv !== 'K');

test('görev kaydı kısa yazılır ve aynen okunur; bozuk kayıt boş sayılır', () => {
  const g = { kaptan: 3, pen: 12, frikik: null, korner: 7, forma: { 3: 10, 12: 99 } }; assert.deepEqual(gorevOku(gorevYaz(g)), g); assert.equal(gorevOku(undefined), null); assert.equal(gorevOku(5), null);
  assert.deepEqual(gorevOku('x,-1,2.5,999|a.b,3.0,4.100,5.7'), { kaptan: null, pen: null, frikik: null, korner: null, forma: { 5: 7 } });
  const dolu = { kaptan: 31, pen: 31, frikik: 31, korner: 31, forma: Object.fromEntries(Array.from({ length: 45 }, (_, i) => [i + 10, 99 - i])) }; const v = JSON.stringify({ t: { ...VARSAYILAN, dizilis: '4-2-3-1' }, on: Array(11).fill(44), c: 'savunma', o: 'kdtbsacfy', e: 'kdtbsacfy', g: 1, r: gorevYaz(dolu) }); assert.ok(v.length <= 500, `${v.length}`);
});
test('numara seçilince oyuncu onu giyer; o numaranın sahibi eskisini alır, kimse aynı numarayı giymez', () => {
  kadroKur([]); const s = yeniSezon(0, 'n', 1); const [a, b] = saha(0); const g = formaVer(s, a.i, b.no); s.gorev = { ...gorevOku(''), forma: g }; formaKur(s); assert.equal(noYaz(a), b.no); assert.equal(noYaz(b), a.no); const l = kadrosu(0).map(noYaz); assert.equal(new Set(l).size, l.length);
  assert.equal(a.no, KULUPLER[0].oyuncular[a.i].no, 'asıl numara durur, gerçek lig verisi onunla eşleşir'); s.gorev = null; formaKur(s); assert.equal(noYaz(a), a.no);
  const m = numaralar([{ i: 0, no: 7 }, { i: 1, no: 7 }, { i: 2, no: 9 }], { 2: 7 }); assert.equal(new Set(m.values()).size, 3); assert.equal(m.get(2), 7);
});
test('görevli sahadaysa o, değilse sahadaki en uygun oyuncu alır', () => {
  const s = yeniSezon(0, 'g', 1); const l = saha(0); s.gorev = { ...gorevOku(''), pen: l[2].i }; assert.equal(gorevli(s, 0, 'pen', l), l[2].i); const eksik = l.filter((o) => o !== l[2]); assert.ok(eksik.some((o) => o.i === gorevli(s, 0, 'pen', eksik)));
  for (const g of Object.keys(GOREV)) for (let k = 0; k < LIG_N; k++) { const i = gorevli(s, k, g, kadrosu(k)); assert.ok(KULUPLER[k].oyuncular[i]); if (g !== 'kaptan') assert.notEqual(KULUPLER[k].oyuncular[i].mv, 'K'); }
});
const oyna = (s, t, gorev) => { s.gorev = gorev; const [A, B] = [taraf(s, 0, 1, true), taraf(s, 1, 0, false)]; return { A, B, x: macOyna(A, B, t, {}) }; };
test('duran topçu golü ya da asisti yazdırır ama skoru değiştirmez', () => {
  const s = yeniSezon(0, 'd', 1); const l = taraf(s, 0, 1, true).on.filter((y) => y.yer === 'D'); const g = { ...gorevOku(''), pen: l[0].o.i, frikik: l[1].o.i, korner: l[0].o.i }; const say = { pen: 0, frikik: 0, korner: 0, gol: 0 };
  for (let n = 0; n < 500; n++) {
    const a = oyna(s, `d${n}`, null); const b = oyna(s, `d${n}`, g); const { gorevli: _, ...A } = a.A; const { gorevli: __, ...B } = a.B; const yok = macOyna(A, B, `d${n}`, {}); assert.deepEqual([a.x.skor, a.x.sut, a.x.topa, a.x.sure], [yok.skor, yok.sut, yok.topa, yok.sure]); assert.deepEqual([b.x.skor, b.x.sut, b.x.sure], [yok.skor, yok.sut, yok.sure]); assert.ok(yok.olay.every((o) => !('n' in o)));
    for (const o of b.x.olay) if (!o.t && ['gol', 'penalti'].includes(o.tur)) { say.gol++; const cikti = b.x.olay.some((y) => y.dk <= o.dk && !y.t && (y.o2 === l[0].o.i || y.o2 === l[1].o.i || y.o === l[0].o.i || y.o === l[1].o.i) && ['degis', 'sakat', 'kirmizi', 'ikinci', 'eksik'].includes(y.tur)); if (cikti) continue; if (o.tur === 'penalti') { assert.equal(o.o, l[0].o.i); say.pen++; } if (o.n === 'frikik') { assert.equal(o.o, l[1].o.i); assert.equal(o.o2, undefined); say.frikik++; } if (o.n === 'korner') { assert.equal(o.o2, l[0].o.i); assert.notEqual(o.o, o.o2); say.korner++; } }
  }
  assert.ok(say.pen > 5 && say.frikik > 5 && say.korner > 20, JSON.stringify(say)); assert.ok(say.frikik < say.gol * 0.1 && say.korner < say.gol * 0.25);
});
test('frikik ve korner golü anlatılır, 3B sahnesi kurulur', () => {
  const s = yeniSezon(0, 'k', 1); let f = 0; let k = 0; for (let n = 0; n < 6; n++) { const m = haftaOyna(s); assert.equal(m.kap.length, 2); m.kap.forEach((i, t) => assert.ok(m.on[t].includes(i))); for (const o of m.olay) if (o.n) { assert.match(anlat(m, o), o.n === 'frikik' ? /frikik/i : /korner/i); o.n === 'frikik' ? f++ : k++; } const K = kurgula(m); assert.ok(Number.isFinite(K.sure)); }
  const m = haftaOyna(s); const i = m.olay.findIndex((o) => o.tur === 'gol'); for (const n of ['frikik', 'korner']) { const o = m.olay[i] ?? { dk: 30, t: 0, tur: 'gol', o: m.on[0][9] }; const y = { ...m, olay: [{ ...o, n, o2: n === 'korner' ? m.on[o.t].find((q) => q !== o.o && q !== m.on[o.t][0]) : undefined }] }; const K = kurgula(y); for (let t = 0; t < K.sure; t += 0.5) { const p = K.top(K.an(t).p ?? t); assert.ok([p].flat(2).every((v) => typeof v !== 'number' || Number.isFinite(v))); } }
});
const L = { no: 1, tohum: 'o', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem: {} };
test('lig maçından sonra kasaya 3 milyon, 750 bin ya da 350 bin € prim girer; ilk iki gün eskisi gibidir', () => {
  assert.deepEqual(LIG_PRIM, { g: 3, b: 0.75, m: 0.35 }); assert.equal(yeniKural({ grup: 1, no: 1, gun: 1 }), false); assert.equal(yeniKural({ grup: 1, no: 1, gun: 2 }), true); assert.equal(yeniKural({ grup: 1, no: 2, gun: 0 }), true);
  const s = yeniSezon(-1, 'p', 1); const once = [...s.kasa]; s.grup = 1; s.no = 1; s.gun = 1; s.insan = []; const z = structuredClone(s); z.gun = 2; haftaOyna(s); kadroKur([]); haftaOyna(z); assert.deepEqual(s.tr, z.tr); const galip = (l, k) => { const [e, , x, y] = l.sonuc[0].find(([a, b]) => a === k || b === k); return Math.sign(x - y) * (e === k ? 1 : -1); };
  for (let k = 0; k < LIG_N; k++) { const f = galip(z, k); const p = { 1: 3, 0: 0.75, '-1': 0.35 }[f] + (f > 0 ? 0.3 : 0) - (galip(s, k) > 0 ? 0.3 : 0); assert.ok(Math.abs(z.kasa[k] - s.kasa[k] - p) < 0.051, `${k} ${z.kasa[k]} ${s.kasa[k]} ${p}`); } // iki günün maç dengesi farklı, sonuçları ayrı çıkabilir
  assert.ok(once.length);
  for (const k of z.kasa) assert.equal(Math.round(k * 100) / 100, k); kadroKur([]);
});
test('grupta görev ertesi güne taşınır; eski sürümden gelen kayıt görevleri silmez', () => {
  const k = KULUPLER.findIndex((x) => x.id === 'gs'); kadroKur([]); const o = saha(k)[3]; const v = { t: { ...VARSAYILAN, dizilis: '4-3-3' }, on: Array(11).fill(null), c: 'denge', o: 'kdtbsa', e: '', g: 1 }; const r = gorevYaz({ ...gorevOku(''), kaptan: o.i, forma: { [o.i]: 77 } });
  const x = { ...L, karar: { 2: { a: JSON.stringify({ ...v, r }) }, 3: { a: JSON.stringify(v) } } }; assert.equal(temizKarar(x.karar[2].a, k).gorev.kaptan, o.i); const s = sezonuKur(x, 5, 'a'); assert.equal(s.gorev.kaptan, o.i); assert.equal(noYaz(KULUPLER[k].oyuncular[o.i]), 77); const t = sezonuKur(L, 5, 'a'); assert.equal(noYaz(KULUPLER[k].oyuncular[o.i]), o.no); assert.deepEqual(s.sonuc, t.sonuc);
});
test('coin eklemesi yeni kuralda kuruşuna kadar durur', () => { const s = yeniSezon(0, 'c', 1); s.kasa[0] = 10.35; coinEkle(s, 0, 100); assert.equal(s.kasa[0], 11.35); });
test('görev ekranı: dört görev, bütün kadro ve 99 numara; seçilen işaretli, başkasının numarası kimin olduğunu söyler', () => {
  kadroKur([]); const s = yeniSezon(0, 'e', 1); const esc = (x) => String(x).replace(/</g, '&lt;'); const [a, b] = saha(0); s.gorev = { ...gorevOku(''), pen: b.i }; const h = gorevEkrani(s, { esc, uc: true, oy: a.i }); assert.doesNotMatch(h, /undefined|NaN|null/);
  for (const g of Object.keys(GOREV)) { const x = h.match(new RegExp(`<select id="gr-${g}"[\\s\\S]*?</select>`))[0]; assert.match(x, /Otomatik/); for (const o of kadrosu(0)) assert.equal(x.includes(`value="${o.i}"`), g === 'kaptan' || o.mv !== 'K'); assert.equal(x.includes(`value="${b.i}" selected`), g === 'pen'); }
  const no = [...h.matchAll(/data-fno="(\d+)"/g)].map((x) => Number(x[1])); assert.deepEqual(no, Array.from({ length: 99 }, (_, i) => i + 1)); assert.match(h, new RegExp(`data-fno="${a.no}"[^>]*aria-pressed="true"`)); assert.ok(h.match(new RegExp(`data-fno="${b.no}"[^>]*>`))[0].includes(esc(b.ad))); assert.match(h, new RegExp(`data-uc="vitrin"[^>]*data-no="${a.no}"`));
});
