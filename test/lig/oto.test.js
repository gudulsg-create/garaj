import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OTO, OTO_ILK, otoTemiz, otoUygula, otoPazar, otoCevap, beklenen } from '../../src/oyunlar/lig/oto.js';
import { sezonuKur, temizKarar, GUN_SAYISI } from '../../src/oyunlar/lig/grup.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, puanDurumu, oynar, enIyi } from '../../src/oyunlar/lig/sezon.js';
import { KULUPLER } from '../../src/oyunlar/lig/kadro.js';
import { VARSAYILAN, DIZILIS, TARZ } from '../../src/oyunlar/lig/motor.js';
import { kadrosu, deger, kadroSinir, kulupGucu } from '../../src/oyunlar/lig/transfer.js';

const T0 = { ...VARSAYILAN, dizilis: '4-3-3' }; const men = (s, k, ek = {}) => ({ taktik: { ...T0 }, on: enIyi(KULUPLER[k], s.durum[k], '4-3-3').on, calisma: 'denge', oto: OTO_ILK, ...ek });
test('dokuz karar vardır; sportif olanlar baştan oto, para işleri elle', () => {
  assert.equal(OTO.length, 9); assert.equal(new Set(OTO.map(([h]) => h)).size, 9); assert.equal(OTO_ILK, 'kdtbsa'); assert.equal(otoTemiz('kkxa<'), 'ka'); assert.equal(otoTemiz(5), ''); assert.equal(otoTemiz(undefined), '');
});
test('oto yalnız kendi alanına dokunur; bugün elle yapılan seçim korunur', () => {
  const s = yeniSezon(0, 'o1'); const k = 0; const m = men(s, k, { oto: '' }); const once = JSON.stringify(m); otoUygula(s, k, m); assert.equal(JSON.stringify({ ...m, neden: undefined }), once);
  const a = men(s, k, { oto: 't' }); otoUygula(s, k, a); assert.deepEqual({ ...a.taktik, tarz: 0 }, { ...T0, tarz: 0 }); assert.ok(TARZ[a.taktik.tarz]); assert.ok(a.neden.t);
  const b = men(s, k, { oto: 'kdtbsa' }); b.taktik.tarz = 'uzun'; b.taktik.baski = 5; b.calisma = 'pas'; otoUygula(s, k, b, 'tba'); assert.equal(b.taktik.tarz, 'uzun'); assert.equal(b.taktik.baski, 5); assert.equal(b.calisma, 'pas'); assert.ok(DIZILIS[b.taktik.dizilis]);
});
test('oto ilk 11: on bir ayrı ve oynayabilen oyuncu; sakat ve cezalı çıkar; elle seçilen on bir yeni dizilişe aynı oyuncularla yerleşir', () => {
  const s = yeniSezon(2, 'o2'); s.durum[2][0].sakat = 3; s.durum[2][5].ceza = 1; const m = men(s, 2); otoUygula(s, 2, m); assert.equal(new Set(m.on).size, 11); assert.ok(m.on.every((i) => i !== null && oynar(s.durum[2][i])));
  const e = men(s, 2, { oto: 'd' }); const once = [...e.on].sort(); otoUygula(s, 2, e); assert.deepEqual([...e.on].sort(), once);
});
test('oto rakibin bu akşamki gizli taktiğini kullanmaz', () => {
  const L = { no: 1, tohum: 'giz', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem: {} }; const s = sezonuKur(L, 0, 'a'); const m = men(s, s.kulup); otoUygula(s, s.kulup, m); s.menajer[s.sahip.b].taktik.tarz = 'sut'; const n = men(s, s.kulup); otoUygula(s, s.kulup, n); assert.deepEqual(m, n);
});
test('karar kaydı: çalışma ve oto alanları okunur, eski kayıt elle sayılır, kayıt 500 karaktere sığar', () => {
  const on = Array.from({ length: 11 }, (_, i) => i); const v = temizKarar(JSON.stringify({ t: T0, on, c: 'hucum', o: 'kd<', e: 'k' }), 0); assert.equal(v.calisma, 'hucum'); assert.equal(v.oto, 'kd'); assert.equal(v.elle, 'k'); const e = temizKarar({ t: T0, on }, 0); assert.equal(e.oto, ''); assert.equal(e.calisma, 'denge');
  assert.ok(JSON.stringify({ t: { dizilis: '4-2-3-1', tarz: 'kontra', baski: 100, tempo: 100, cizgi: 'orta', markaj: 'alan', sertlik: 'yumusak' }, on: Array(11).fill(199), c: 'savunma', o: 'kdtbsapyf', e: 'kdtbsapyf' }).length < 300);
});
const lig = (ek) => ({ no: 1, tohum: 'oto', onceki: null, sira: ['a', 'b', 'c'], tercih: { a: 'gs', b: 'konya', c: 'eyup' }, karar: {}, islem: {}, ...ek }); const kr = (o, ek = {}) => JSON.stringify({ t: T0, on: Array(11).fill(null), c: 'denge', o, ...ek });
test('hiç girmeyenin takımı sezon boyu oto yönetilir; sezon herkeste aynıdır', () => {
  const x = sezonuKur(lig(), GUN_SAYISI, 'a'); const y = sezonuKur(lig(), GUN_SAYISI, 'c'); assert.deepEqual(x.sonuc, y.sonuc); assert.deepEqual(x.kasa, y.kasa); const m = x.menajer[x.kulup]; assert.equal(m.oto, OTO_ILK); assert.ok(m.neden.a);
  assert.equal(x.tr.filter((t) => Object.values(x.sahip).includes(t[2])).length, 0, 'para işleri izinsiz yapılmaz');
});
test('para işleri otoda: transfer kadroyu güçlendirir, kasa eksiye düşmez, coin harcanmaz, ilk 11 satılmaz', () => {
  const karar = Object.fromEntries(Array.from({ length: GUN_SAYISI }, (_, g) => [g, { b: kr('kdtbsapyf'), c: kr('kdtbsapyf') }])); const x = sezonuKur(lig({ karar }), 30, 'b'); const k = x.kulup; const gir = x.tr.filter((t) => t[2] === k); assert.ok(gir.length > 0); assert.ok(Object.values(x.sahip).every((c) => x.kasa[c] >= 0 && kadrosu(c).length <= kadroSinir() && kadrosu(c).length >= 18)); assert.deepEqual(x.ek, {});
  const guc = kulupGucu(k); sezonuKur(lig(), 30, 'b'); assert.ok(guc >= kulupGucu(k)); const ayni = sezonuKur(lig({ karar }), 30, 'c'); assert.deepEqual(ayni.tr, x.tr);
});
test('tekliflere oto cevap: iyi para gelirse yedek satılır, as oyuncu ucuza gitmez', () => {
  const L = lig(); const s = sezonuKur(L, 0, 'a'); const [a, b] = [s.sahip.a, s.sahip.b]; const l = [...kadrosu(b)].sort((x, y) => y.guc - x.guc); const as = l[0]; const yedek = l.filter((o) => o.mv !== 'K').at(-3); s.teklif = [{ id: 'x', alici: a, k: b, i: as.i, p: deger(as) * 1.2 }, { id: 'y', alici: a, k: b, i: yedek.i, p: Math.max(0.2, deger(yedek) * 1.5) }]; s.menajer[b].oto = 'y'; const n = kadrosu(b).length;
  otoCevap(s); assert.equal(s.teklif.length, 0); assert.equal(kadrosu(b).length, n - 1); assert.ok(kadrosu(b).some((o) => o.i === as.i)); s.teklif = [{ id: 'z', alici: a, k: b, i: as.i, p: 1 }]; s.menajer[b].oto = ''; otoCevap(s); assert.equal(s.teklif.length, 1);
});
test('oto taktik hep aynı varsayılanla oynayandan geri kalmaz', () => {
  const p = (oto, kl) => { let t = 0; for (let i = 0; i < 14; i++) { const s = yeniSezon(kl, `d${i}`); while (s.hafta < 34) { s.oto = oto; otoUygula(s, kl, s); s.oto = 'kdtbsa'; if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); } t += puanDurumu(s.sonuc).find((x) => x.k === kl).p; } return t / 14; }; for (const kl of [0, 8]) { const [a, b] = [p('kdtbsa', kl), p('k', kl)]; assert.ok(a >= b - 1.5, `${kl}: ${a} ${b}`); }
});
test('oto, zayıf rakibin kapanacağını hesaba katar; arkadaşın takımında son planına bakar', () => {
  const s = yeniSezon(0, 'bk'); s.sonT = { 5: { ...T0, cizgi: 'on', baski: 70 } }; const b = beklenen(s, 5, 9); assert.equal(b.cizgi, 'geri'); assert.ok(b.baski < 50); s.menajer = { 5: {} }; assert.equal(beklenen(s, 5, 9).cizgi, 'on'); assert.equal(beklenen(s, 6, 9).cizgi, 'geri'); assert.equal(beklenen(yeniSezon(0, 'x'), null, 0).cizgi, 'orta');
});
