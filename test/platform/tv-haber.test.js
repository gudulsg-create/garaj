import test from 'node:test';
import assert from 'node:assert/strict';
import { tvHaberleri } from '../../src/platform/duyuru-mantik.js';
import { tvKartlari, kartYazisi, kartEylemi, seritYazilari, yeniSayisi } from '../../src/platform/tv-mantik.js';
import { televizyon } from '../../src/platform/tv-duvar-uc.js';
import { TV_AKIS } from '../../src/platform/tv-uc.js';
import { yerlestir } from '../../src/uc/matris.js';

const an = (s) => Date.parse(`${s}+03:00`); const ONCE = an('2027-01-02T20:00:00'); const SONRA = an('2027-01-05T12:00:00'); const ad = (u) => u;
const d = (z) => ({ uyeler: { a: { ad: 'Ali Kaya' }, b: { ad: 'Bora Tan' } }, simdi: z, haberler: tvHaberleri(z), gunler: [{ id: 'dugun', uye: 'a', hedef: an('2027-03-15T00:00:00'), geldi: false, sus: false, kat: 1 }], masalar: { x: { oyun: 'tavla', bahis: 0, kurucu: 'a', katilim: { uye: 'b', zaman: z - 9 }, sonuc: { kazanan: 'a', zaman: z - 5 } } } });
const kur = () => { const a = new Map(); return { t: 3, dt: 0.016, oran: 0.5, az: false, ag(k, f) { if (!a.has(k)) a.set(k, f()); return a.get(k); }, y: (k, h) => h, gecen: () => 2, onceki: () => null, yazi: () => ({}), foto: () => null }; };

test('akışın başında antrenman, röportaj ve genç haberi durur, 7 Ocak’ta iner', () => {
  const l = tvKartlari(d(ONCE)); assert.deepEqual(l.slice(0, 3).map((k) => [k.tur, k.oyun]), [['haber', 'antrenman'], ['haber', 'roportaj'], ['haber', 'gencler']]); assert.deepEqual(l.map((k) => k.tur), ['haber', 'haber', 'haber', 'gun', 'mac']);
  assert.deepEqual(tvHaberleri(an('2027-01-07T00:00:00')), []); assert.deepEqual(tvHaberleri(an('2027-01-02T10:00:00')), []);
});
test('yazılar kuralı söyler: günde üç antrenman, röportaj yanıtlanmazsa antrenman sayılmaz', () => {
  const [a, r, g] = tvKartlari(d(ONCE)).map((k) => kartYazisi(k, ad)); assert.match(a.baslik, /günde 3’e çıkıyor/); assert.match(a.alt, /4 Ocak/); assert.match(r.alt, /beş soru/); assert.match(r.alt, /yapılmamış sayılır/); assert.match(g.alt, /20 yaşından küçük/); assert.match(g.alt, /en çok 3/); assert.match(g.alt, /4 Ocak/);
  assert.match(kartYazisi(tvKartlari(d(SONRA))[0], ad).baslik, /artık günde 3/); for (const y of [a, r]) assert.equal(y.etiket, 'Garaj Ligi');
});
test('haber kartı ligi açar, şeritte akar ve bir kez yeni sayılır', () => {
  const l = tvKartlari(d(ONCE)); assert.deepEqual(kartEylemi(l[0], 'a'), { tur: 'git', href: '#lig', yazi: 'Ligi aç' }); assert.match(seritYazilari(l, ad)[0], /^Garaj Ligi: Antrenman/); assert.equal(yeniSayisi(l, l[0].z), 1, 'yalnız maç');
  for (const k of l) assert.match(k.id, /^\S{1,50}$/); assert.equal(new Set(l.map((k) => k.id)).size, l.length);
});
test('haber kartları akışta ve televizyonda 3B çizilir', () => {
  for (const oyun of ['antrenman', 'roportaj', 'gencler']) {
    const k = { tur: 'haber', oyun, esit: true, levha: { ust: 'Garaj Ligi', buyuk: 'GÜNDE 3' }, kisi: [], baslik: 'Antrenman', rozet: 'YENİ' }; const l = []; televizyon(kur(), l, yerlestir(0, 0, 0), { no: 'x', sira: 0, adet: 2, yeni: 1, serit: [], kart: k });
    const s = TV_AKIS.kare(kur(), { p: 0, kart: [k] }).l; for (const x of [...l, ...s]) assert.ok(x.a && [...x.m].every(Number.isFinite), oyun); assert.ok(s.length > 60 && s.length < 400, String(s.length));
  }
});
