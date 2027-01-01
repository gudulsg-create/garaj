import { test } from 'node:test'; import assert from 'node:assert/strict';
import { KULUPLER } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, krallik, puanDurumu } from '../../src/oyunlar/lig/sezon.js';
import { haberler } from '../../src/oyunlar/lig/haber.js';
import { okunur } from '../../src/oyunlar/lig/haber-ses.js';
import { sayfalar, yanPano, altYazi, bultenEkrani, yayinKur, SAYFA_EN } from '../../src/oyunlar/lig/ui-bulten.js';
const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`); const arma = (k) => `[arma${k}]`;
const sezon = (n) => { const s = yeniSezon(2, 'bulten', 1); for (let i = 0; i < n; i++) haftaOyna(s); return s; };

test('her haber okunabilir uzunlukta sayfalara bölünür, tek kelimesi kaybolmaz', () => {
  for (const n of [1, 5, 12]) { const h = haberler(sezon(n)); const l = sayfalar(h); assert.equal(new Set(l.map((x) => x.i)).size, h.length); for (const x of l) assert.ok(x.metin && x.metin.length <= SAYFA_EN, x.metin);
    h.forEach((x, i) => assert.equal(l.filter((y) => y.i === i).map((y) => y.metin).join(' '), [x.ozet, ...x.govde].join(' '))); }
});
test('yan pano sırayla gol krallığı, asist krallığı ve puan durumunu gösterir; ilk beş', () => {
  const s = sezon(6); const [a, b, c] = [0, 1, 2].map((n) => yanPano(s, n)); assert.deepEqual([a.ad, b.ad, c.ad], ['Gol krallığı', 'Asist krallığı', 'Puan durumu']); for (const x of [a, b, c]) assert.equal(x.l.length, 5);
  const g = krallik(s)[0]; assert.deepEqual(a.l[0], { k: g.k, ad: a.l[0].ad, n: g.n }); assert.ok(KULUPLER[g.k].oyuncular[g.i].ad.endsWith(a.l[0].ad.split(' ').at(-1))); assert.equal(c.l[0].k, puanDurumu(s.sonuc)[0].k); assert.equal(yanPano(s, 3).ad, 'Gol krallığı');
});
test('alt yazı son haftanın dokuz sonucunu yazar', () => { const s = sezon(3); const l = altYazi(s); assert.equal(l.length, 9); const [e, d, x, y] = s.sonuc.at(-1)[0]; assert.equal(l[0], `${KULUPLER[e].ad} ${x}-${y} ${KULUPLER[d].ad}`); });
test('bülten ekranı: başlık, etiket, pano, alt yazı ve düğmeler; adlar kaçışlı', () => {
  const s = sezon(4); const l = haberler(s, { menajer: () => '<i>x' }); const h = bultenEkrani(s, l, { arma, esc, uc: true, sayfa: 0, durak: false, sesli: false, sesVar: true }); assert.ok(h.includes(esc(l[0].baslik))); assert.ok(h.includes(esc(l[0].etiket))); assert.match(h, /data-uc="studyo"/); assert.match(h, /Gol krallığı/); for (const x of ['b-geri', 'b-dur', 'b-ileri', 'b-ses']) assert.ok(h.includes(`data-is="${x}"`), x); assert.doesNotMatch(h, /<i>x|undefined|NTV/);
  assert.doesNotMatch(bultenEkrani(s, l, { arma, esc, uc: false, sayfa: 0, sesVar: false }), /b-ses|data-uc/);
});
test('yayın kendiliğinden ilerler, durunca bekler, sonda başa döner', () => {
  const y = yayinKur({ motor: null, Soz: null }); const l = haberler(sezon(3)); const p = sayfalar(l); y.kur(l); let t = 0; const ileri = (sn) => { let n = 0; for (let i = 0; i < sn * 4; i++) { t += 250; if (y.kare(t)) n++; } return n; };
  assert.equal(y.durum().sayfa, 0); ileri(3); assert.equal(y.durum().sayfa, 0, 'okunmadan geçmez'); ileri(12); assert.ok(y.durum().sayfa >= 1); y.durdur(); const d = y.durum().sayfa; ileri(60); assert.equal(y.durum().sayfa, d); y.durdur(); const n = ileri(p.length * 14); assert.ok(n >= p.length, 'tur tamamlandı');
});
test('ileri ve geri düğmesi haberden habere atlar', () => { const y = yayinKur({ motor: null, Soz: null }); const l = haberler(sezon(3)); const p = sayfalar(l); y.kur(l); y.git(1); assert.equal(y.durum().sayfa, p.findIndex((x) => x.i === 1)); y.git(-1); assert.equal(y.durum().sayfa, 0); y.git(-1); assert.equal(p[y.durum().sayfa].i, l.length - 1); });
test('sesli okumada söz bitmeden sayfa geçmez; kapatınca susar; Türkçe ses yoksa düğme çıkmaz', () => {
  let son = null; let iptal = 0; const motor = { getVoices: () => [{ name: 'Tolga', lang: 'tr-TR', localService: true }], speak: (u) => { son = u; }, cancel: () => { iptal++; } }; class Soz { constructor(x) { this.text = x; } }
  const y = yayinKur({ motor, Soz, sonra: (f) => f() }); const l = haberler(sezon(3)); const p = sayfalar(l); y.kur(l); assert.equal(y.sesVar(), true); let t = 0; y.kare(t); const okunan = []; const bitir = () => { const b = []; for (let u = null; u !== son;) { u = son; b.push(u.text); u.onstart(); u.onend(); } okunan.push(b.join(' ')); }; y.sesDegis(); assert.equal(son.lang, 'tr-TR'); assert.ok(son.text.startsWith(okunur(l[0].baslik)));
  for (let i = 0; i < 16; i++) y.kare(t += 250); assert.equal(y.durum().sayfa, 0); bitir(); assert.ok(y.kare(t += 250)); assert.equal(y.durum().sayfa, 1); bitir(); assert.equal(okunan[1], okunur(p[1].metin), 'başlık bir kez okunur'); const o = iptal; y.sesDegis(); assert.ok(iptal > o); assert.equal(y.durum().sesli, false); y.sesDegis(); y.birak(); assert.equal(y.durum().sesli, false); assert.equal(y.durum().sayfa, 1);
  assert.equal(yayinKur({ motor: { getVoices: () => [{ name: 'x', lang: 'en-US' }] }, Soz }).sesVar(), false);
});
test('yeni haberler gelince yayın baştan başlar, aynı haberlerde yerinde kalır', () => { const y = yayinKur({ motor: null, Soz: null }); const a = haberler(sezon(3)); y.kur(a); y.git(1); const n = y.durum().sayfa; y.kur(haberler(sezon(3))); assert.equal(y.durum().sayfa, n); y.kur(haberler(sezon(4))); assert.equal(y.durum().sayfa, 0); });
test('spikerin sözü: sayfa açılınca başlar, harf harf ilerler; durunca ve ses kapanınca susar', () => {
  const y = yayinKur({ motor: null, Soz: null }); assert.equal(y.soyle(0).metin, ''); const l = haberler(sezon(3)); const p = sayfalar(l); y.kur(l); const a = y.soyle(1000); assert.ok(a.metin.includes(l[0].baslik) && a.metin.includes(p[0].metin)); assert.equal(a.hz, 0); assert.equal(y.soyle(3000).hz, 2); y.durdur(); assert.equal(y.soyle(4000).metin, ''); y.durdur(); assert.equal(y.soyle(9000).hz, 0);
});
test('sesli okumada ağız ses başlayınca oynar, sözle eşlenir, bitince durur', () => {
  let u = null; const motor = { getVoices: () => [{ name: 'Tolga', lang: 'tr-TR', localService: true }], speak: (x) => { u = x; }, cancel() {} }; class Soz { constructor(x) { this.text = x; } }
  const y = yayinKur({ motor, Soz, sonra: () => 0 }); y.kur(haberler(sezon(3))); y.sesDegis(); assert.equal(y.soyle(1000).metin, '', 'ses henüz başlamadı'); u.onstart(); assert.equal(y.soyle(2000).metin, u.text); assert.equal(y.soyle(3000).hz, 1); u.onboundary({ charIndex: 10 }); assert.ok(Math.abs(y.soyle(3100).hz - 10 * 0.062) < 0.01); assert.ok(y.soyle(900000).hz < u.text.length * 0.062, 'ses sürdükçe ağız oynar'); u.onend(); assert.equal(y.soyle(900100).metin, '');
});
