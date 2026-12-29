import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KULUPLER, LIG_N, SERBEST } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, HAFTA, FIKSTUR } from '../../src/oyunlar/lig/sezon.js';
import { KUPA, GECE_SAYISI, LIG_GECE, KUPA_HAFTA, geceAdi, geceMaclari, ligTablo, kupaKulupleri, kupaSampiyonu, kupaMaci, kazanan } from '../../src/oyunlar/lig/kupa.js';
import { GUN_SAYISI } from '../../src/oyunlar/lig/grup.js';
import { takvim, bekleyen, haftaMaclari } from '../../src/oyunlar/lig/takvim.js';

const no = (id) => KULUPLER.findIndex((k) => k.id === id); const adi = (ad) => KULUPLER.findIndex((k) => k.ad === ad);
const oyna = (s) => { while (s.hafta < HAFTA) { if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); } return s; };

test('Süper Lig fikstürü gerçeğin aynısı', () => {
  assert.equal(FIKSTUR.length, 34); const c = new Set(); for (const h of FIKSTUR) { assert.equal(new Set(h.flatMap((m) => [m.e, m.d])).size, 18); h.forEach((m) => c.add(`${m.e}-${m.d}`)); } assert.equal(c.size, 306);
  const var_ = (h, e, d) => FIKSTUR[h - 1].some((m) => m.e === no(e) && m.d === no(d)); assert.ok(var_(1, 'gs', 'corum')); assert.ok(var_(4, 'fb', 'bjk')); assert.ok(var_(15, 'fb', 'ts')); assert.ok(var_(16, 'kasimpasa', 'fb'));
});
test('Avrupa: üç kupada 36 takım; Türk takımlarının rakipleri gerçek fikstürden', () => {
  const s = yeniSezon(0, 'avr'); for (const c of Object.keys(KUPA)) { const K = s.kupa[c]; assert.equal(new Set(kupaKulupleri(K)).size, 36); assert.ok(kupaKulupleri(K).every((k) => k < SERBEST)); }
  const yol = (id, c) => Array.from({ length: LIG_GECE }, (_, g) => { const m = geceMaclari(s.kupa[c], g).find((x) => x.e === no(id) || x.d === no(id)); return m ? `${m.e === no(id) ? 'ev' : 'dep'} ${KULUPLER[m.e === no(id) ? m.d : m.e].ad}` : null; });
  assert.deepEqual(yol('gs', 'sl'), ['dep Sporting', 'ev Barcelona', 'dep Lille', 'ev Stuttgart', 'ev Aston Villa', 'dep AEK Atina', 'ev Feyenoord', 'dep Paris SG']);
  assert.deepEqual(yol('fb', 'sl'), ['ev Roma', 'dep Aston Villa', 'ev Slavia Prag', 'ev Liverpool', 'dep Şahtar Donetsk', 'dep LASK', 'ev Villarreal', 'dep Atlético Madrid']);
  assert.deepEqual(yol('bjk', 'al'), ['ev Marsilya', 'dep Hoffenheim', 'ev Crystal Palace', 'dep Celtic', 'ev Hapoel Beer Şeva', 'dep Leverkusen', 'ev Union Saint-Gilloise', 'dep Omonia']);
  assert.deepEqual(yol('ts', 'kl'), [null, 'dep KuPS', 'ev Hearts', 'ev Freiburg', 'dep CSKA Sofya', 'ev Jablonec', 'dep Kızılyıldız', null]);
});
test('sonraki sezonda ilk dört, gerçek fikstürdeki dört Türk takımının yerini alır', () => {
  const onceki = [no('konya'), no('rize'), no('gs'), no('amed'), ...[...Array(LIG_N).keys()].filter((k) => ![no('konya'), no('rize'), no('gs'), no('amed')].includes(k))]; const s = yeniSezon(0, 'son', 2, onceki); const biz = (c) => kupaKulupleri(s.kupa[c]).filter((k) => k < LIG_N);
  assert.deepEqual([biz('sl').sort(), biz('al'), biz('kl')], [[no('konya'), no('rize')].sort(), [no('gs')], [no('amed')]]); assert.deepEqual(geceMaclari(s.kupa.sl, 1).find((m) => m.e === no('konya')), { e: no('konya'), d: adi('Barcelona') });
});
test('kupa sezonu: 8 lig gecesi, play-off, son 16, çeyrek, yarı, final; ilk 8 play-off oynamaz', () => {
  assert.equal(GECE_SAYISI, 13); assert.equal(KUPA_HAFTA.length, GECE_SAYISI); assert.ok(KUPA_HAFTA.every((h, i) => h < HAFTA && (!i || h > KUPA_HAFTA[i - 1]))); assert.equal(GUN_SAYISI, 47);
  for (const t of ['a', 'b', 'c', 'd']) { const s = oyna(yeniSezon(0, t)); assert.equal(s.kg, 13);
    for (const [c, K] of Object.entries(s.kupa)) {
      assert.deepEqual(K.m.map((x) => x.length), [...(c === 'kl' ? [0, 18, 18, 18, 18, 18, 18, 0] : Array(8).fill(18)), 8, 8, 4, 2, 1]); const T = ligTablo(K); assert.equal(T.length, 36); assert.ok(T.every((z) => z.o === (c === 'kl' ? 6 : 8))); assert.ok(T.every((z, i) => !i || T[i - 1].p >= z.p));
      const yer = (k) => T.findIndex((z) => z.k === k); K.m[8].forEach(([e, d]) => { assert.ok(yer(e) >= 8 && yer(e) < 16); assert.ok(yer(d) >= 16 && yer(d) < 24); }); K.m[9].forEach(([e, d]) => { assert.ok(yer(e) < 8); assert.ok(yer(d) >= 8); }); assert.equal(new Set(K.m[8].flatMap(([e, d]) => [e, d])).size, 16);
      for (let g = 9; g < 13; g++) { const kaz = K.m[g - 1].map(kazanan); const oynayan = K.m[g].flatMap(([e, d]) => [e, d]); assert.ok(kaz.every((k) => oynayan.includes(k))); } assert.equal(kupaSampiyonu(K), kazanan(K.m[12][0]));
    } }
});
test('kulüpler arası gerçekçi sonuç: Avrupa maçlarında gol ortalaması ve güçlünün üstünlüğü ölçülü', () => {
  let gol = 0; let n = 0; let ust = 0; let alt = 0; for (let i = 0; i < 6; i++) { const s = oyna(yeniSezon(0, `o${i}`)); for (const K of Object.values(s.kupa)) for (const m of K.m.slice(0, 8).flat()) { if (m[0] < LIG_N || m[1] < LIG_N) continue; gol += m[2] + m[3]; n++; const f = KULUPLER[m[0]].duzey - KULUPLER[m[1]].duzey; if (Math.abs(f) >= 6) { if ((m[2] - m[3]) * f > 0) ust++; else if ((m[2] - m[3]) * f < 0) alt++; } } }
  assert.ok(gol / n > 2.2 && gol / n < 3.4, `${gol / n}`); assert.ok(ust > alt * 2 && alt > ust * 0.05, `${ust} ${alt}`);
});
test('geceler Türkçe adlanır, Konferans Ligi kendi sırasıyla sayılır', () => { assert.equal(geceAdi('sl', 0), '1. hafta maçı'); assert.equal(geceAdi('kl', 1), '1. hafta maçı'); assert.equal(geceAdi('kl', 6), '6. hafta maçı'); assert.equal(geceAdi('al', 8), 'Play-off turu'); assert.equal(geceAdi('sl', 12), 'Final'); });
test('takvim: takımın 34 lig ve bütün Avrupa maçları gün sırasıyla, oynanan skoruyla görünür', () => {
  const s = yeniSezon(no('gs'), 'tak'); const bas = takvim(s, no('gs')); assert.equal(bas.filter((x) => !x.kupa).length, 34); assert.equal(bas.filter((x) => x.kupa).length, 8); assert.ok(bas.every((x) => !x.skor)); assert.ok(bas.every((x, i) => !i || x.gun > bas[i - 1].gun)); assert.equal(bas[0].gun, 0); assert.equal(bas.find((x) => x.kupa).gun, 4); assert.equal(bas.at(-1).gun, 46);
  assert.equal(takvim(s, no('rize')).filter((x) => x.kupa !== 'tk').length, 34); for (let i = 0; i < 20; i++) if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); const y = takvim(s, no('gs')); assert.ok(y.filter((x) => x.gun < 20).every((x) => x.skor?.length === 2)); assert.ok(y.filter((x) => x.gun >= 20).every((x) => !x.skor)); assert.equal(y.find((x) => !x.skor).gun >= 20, true);
  oyna(s); const son = takvim(s, no('gs')); const T = ligTablo(s.kupa.sl); const sira = T.findIndex((z) => z.k === no('gs')); assert.equal(son.some((x) => x.kupa && x.gece >= 8), sira < 24); assert.ok(son.every((x) => x.skor)); assert.equal(kupaMaci(s.kupa, no('gs'), 0).c, 'sl');
});
const avr = (l) => l.filter((x) => x.kupa !== 'tk');
test('bekleyen eleme geceleri: kupadaki kulüp için görünür, elenince ve kupada olmayan için kalkar; durum cümlesi hep dolu', async () => {
  const { kupaDurumu } = await import('../../src/oyunlar/lig/ui-pazar.js'); const { kupaYeri } = await import('../../src/oyunlar/lig/kupa.js'); const s = yeniSezon(no('gs'), 'bek'); assert.equal(avr(bekleyen(s, no('rize'))).length, 0); assert.equal(avr(bekleyen(s, no('gs'))).length, 5); assert.match(kupaDurumu(s, no('ts')), /7\. haftadan/); assert.match(kupaDurumu(s, no('gs')), /4\. haftadan/);
  while (s.hafta < HAFTA) { if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); for (const id of ['gs', 'fb', 'bjk', 'ts']) { const c = kupaDurumu(s, no(id)); assert.ok(c && !/undefined|null|NaN/.test(c), c); const K = Object.values(s.kupa).find((x) => kupaKulupleri(x).includes(no(id))); if (kupaYeri(K, no(id)).elendi) { assert.match(c, /bitti|elendin/); assert.equal(avr(bekleyen(s, no(id))).length, 0); } } }
});
test('haftanın bütün maçları: dokuz maç, oynanan hafta skorlarıyla, gelecek hafta skorsuz', () => {
  const s = yeniSezon(0, 'hf'); for (let i = 0; i < 6; i++) if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s);
  for (let h = 0; h < HAFTA; h++) { const { gun, l } = haftaMaclari(s, h); assert.equal(l.length, 9); assert.equal(new Set(l.flatMap((m) => [m.e, m.d])).size, 18); assert.ok(l.every((m) => (h < s.hafta ? m.skor.length === 2 : m.skor === null))); assert.equal(gun, takvim(s, 0).find((x) => x.hafta === h).gun); }
  assert.deepEqual(haftaMaclari(s, 1).l.map((m) => [m.e, m.d, ...m.skor]).sort(), s.sonuc[1].map((m) => m.slice(0, 4)).sort());
});
test('haftanın maçları ekranı: varsayılan son oynanan hafta, bütün skorlar, haftalar arası geçiş', async () => {
  const { haftaEkrani } = await import('../../src/oyunlar/lig/ui-fikstur.js'); const s = yeniSezon(0, 'he'); const y = { arma: (k) => `[${k}]`, esc: (x) => x, tarih: (g) => `gün ${g}`, menAd: (k) => (k === 0 ? 'Deneme' : '') };
  const bas = haftaEkrani(s, null, y); assert.match(bas, /1\. hafta/); assert.doesNotMatch(bas, /class="skor-k"/); assert.match(bas, /data-fxh="-1"[^>]*disabled/);
  haftaOyna(s); haftaOyna(s); const h = haftaEkrani(s, null, y); assert.match(h, /2\. hafta/); assert.equal(h.match(/class="skor-k"/g).length, 9); for (const [e, d, a, b] of s.sonuc[1]) { assert.ok(h.includes(KULUPLER[e].ad) && h.includes(KULUPLER[d].ad)); assert.ok(h.includes(`${a} - ${b}`)); }
  assert.match(h, /data-fxh="0"/); assert.match(h, /data-fxh="2"/); assert.match(h, /Deneme/); assert.match(h, /class="ben"/); assert.match(haftaEkrani(s, 33, y), /data-fxh="34"[^>]*disabled/);
});
