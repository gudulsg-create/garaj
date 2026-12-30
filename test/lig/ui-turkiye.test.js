import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KULUPLER, LIG_N } from '../../src/oyunlar/lig/kadro.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, puanDurumu, HAFTA, KULUP_BILGI } from '../../src/oyunlar/lig/sezon.js';
import { kupaEkrani } from '../../src/oyunlar/lig/ui-pazar.js';
import { tkDurumu, biletler, biletNotu } from '../../src/oyunlar/lig/ui-turkiye.js';
import { fiksturEkrani } from '../../src/oyunlar/lig/ui-fikstur.js';
import { haberler } from '../../src/oyunlar/lig/haber.js';
import { TK_GECE, tkSampiyonu } from '../../src/oyunlar/lig/turkiye.js';

const y = { arma: (k) => `[${k}]`, esc: (x) => String(x).replace(/</g, '&lt;'), uc: true, menAd: (k) => (k === 0 ? 'Ali <b>' : ''), tarih: (g) => `gün${g}`, stat3: () => '', statSatir: () => '', oranli: () => '', acik: null };
const sonra = (s, tur) => { while (s.hafta < HAFTA && s.tk.m.length <= tur) { if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); } return s; }; const TEMIZ = /undefined|NaN|null|\[object|Ali <b>/;
test('kupa sayfası: beş tur, çekilmemiş kura bekler, 3D kupa vitrini; şampiyon belli olunca adı yazar', () => {
  const s = yeniSezon(0, 'ekr'); const h = () => kupaEkrani(s, 'tk', y.arma, y); let x = h(); assert.match(x, /data-kp="tk"[^>]*aria-pressed="true"/); assert.equal((x.match(/class="tk-tur/g) ?? []).length, 5); assert.equal((x.match(/class="tk-mac/g) ?? []).length, 2); assert.match(x, /data-uc="toren"[^>]*data-tk/); assert.doesNotMatch(x, TEMIZ);
  sonra(s, 0); x = h(); assert.equal((x.match(/class="tk-mac/g) ?? []).length, 10); sonra(s, 4); x = h(); assert.equal((x.match(/class="tk-mac/g) ?? []).length, 17); assert.match(x, new RegExp(`şampiyonu</small><b>${KULUPLER[tkSampiyonu(s.tk)].ad}`)); assert.doesNotMatch(x, TEMIZ); assert.match(kupaEkrani(s, 'sl', y.arma, y), /data-kp="tk"/);
  const e = yeniSezon(0, 'e'); delete e.tk; assert.doesNotMatch(kupaEkrani(e, 'tk', y.arma, y), /data-kp="tk"/);
});
test('durum cümlesi her kulüp ve her tur için doludur', () => {
  const s = yeniSezon(0, 'dur'); const bak = () => { for (let k = 0; k < LIG_N; k++) { const c = tkDurumu(s, k); assert.ok(c && !TEMIZ.test(c), c); } }; bak(); for (let t = 0; t < 5; t++) { sonra(s, t); bak(); } assert.match(tkDurumu(s, tkSampiyonu(s.tk)), /şampiyonu/);
});
test('kupa gecesinin haberi sonuçları ve sıradaki kurayı yazar; aynı gece iki maçı olanın iki maç haberi olur', () => {
  const s = yeniSezon(0, 'hab'); for (let t = 0; t < 5; t++) { sonra(s, t); const l = haberler(s); const tk = l.find((x) => x.etiket === 'Türkiye Kupası' && !x.mac); assert.ok(tk, `tur ${t}`); assert.doesNotMatch(JSON.stringify(l), /undefined|NaN/); assert.equal(/kura/i.test(JSON.stringify(tk)), t < 4); if (s.ilkMac) assert.equal(l.filter((x) => x.mac).length, 2); if (t === 1) assert.ok(s.ilkMac); }
});
test('fikstür sayfasında kupa satırları ve bekleyen turlar görünür', () => {
  const s = yeniSezon(0, 'fk'); for (const id of [0, KULUP_BILGI.findIndex((x) => x.sira === 18)]) { const h = fiksturEkrani(s, id, y); assert.match(h, /Türkiye Kupası/); assert.doesNotMatch(h, TEMIZ); } sonra(s, 4); const w = tkSampiyonu(s.tk); const h = fiksturEkrani(s, w, y); assert.match(h, /Final, tarafsız saha/); assert.doesNotMatch(h, TEMIZ); assert.equal(TK_GECE.length, 5);
});
test('kupa kadrosu seçimi: iki maç da yazılır, seçilen kadronun türü ve tek dokunuşla yedek düğmesi görünür', async () => {
  const { kupaKadroSec, kadroTuru } = await import('../../src/oyunlar/lig/ui-turkiye.js'); const { yedekOn } = await import('../../src/oyunlar/lig/sezon.js'); const s = yeniSezon(0, 'ks'); while (!(kupaSirasi(s) && s.kg === TK_GECE[1])) if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s);
  s.donus = true; assert.equal(kadroTuru(s), 'oto'); let h = kupaKadroSec(s, true, y); assert.match(h, /data-kk="0"[^>]*aria-pressed="false"/); assert.match(h, /data-kk="1"[^>]*aria-pressed="true"/); assert.match(h, /data-is="kkyedek"/); assert.match(h, /Yardımcı antrenör/); assert.doesNotMatch(h, TEMIZ);
  s.on2 = yedekOn(s, 0, s.taktik.dizilis, s.on); assert.equal(kadroTuru(s), 'yedek'); assert.match(kupaKadroSec(s, true, y), /data-is="kkyedek"[^>]*aria-pressed="true"/); s.on2 = [...s.on]; assert.equal(kadroTuru(s), 'ayni'); s.on2[3] = yedekOn(s, 0, s.taktik.dizilis, s.on)[3]; assert.equal(kadroTuru(s), 'ozel');
  assert.doesNotMatch(kupaKadroSec(s, false, y), /kkyedek/); kupaOyna(s); assert.equal(kupaKadroSec(s, true, y), '');
});
test('Avrupa bileti kupa sayfasında, şampiyonun durumunda ve final haberinde yazar', () => {
  const s = yeniSezon(0, 'blt'); assert.match(kupaEkrani(s, 'tk', y.arma, y), /gelecek sezon Avrupa Ligi/); sonra(s, 4); assert.match(tkDurumu(s, tkSampiyonu(s.tk)), /Avrupa bileti/); assert.match(JSON.stringify(haberler(s).find((x) => x.etiket === 'Türkiye Kupası' && !x.mac)), /gelecek sezon Avrupa Ligi/);
});
test('puan durumunda gelecek sezonun Avrupa biletleri: 1-2 Şampiyonlar, 3 Avrupa, 4 Konferans Ligi; kupa şampiyonu belli olunca işaretlenir', () => {
  const s = yeniSezon(-1, 'b2'); const sira = () => puanDurumu(s.sonuc).map((x) => x.k); let b = biletler(s); assert.deepEqual(sira().slice(0, 5).map((k) => b.get(k)), ['sl', 'sl', 'al', 'kl', undefined]); assert.equal(b.size, 4);
  while (s.hafta < HAFTA) { if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); } b = biletler(s); const w = tkSampiyonu(s.tk); assert.ok(sira().indexOf(w) > 3); assert.equal(b.get(w), 'al'); assert.equal(b.size, 5); assert.deepEqual(sira().slice(0, 4).map((k) => b.get(k)), ['sl', 'sl', 'al', 'kl']);
  for (const x of ['Şampiyonlar Ligi', 'Avrupa Ligi', 'Konferans Ligi', 'Türkiye Kupası']) assert.ok(biletNotu().includes(x)); assert.doesNotMatch(biletNotu(), TEMIZ);
});
