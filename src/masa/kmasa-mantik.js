// Garaj — çok kişilik masaların (101, batak, poker, Antep Turu, İstif, Kapak Maçı, sudoku) ortak mantığı: koltuklar, hamleleri baştan oynatma, süre, dağıtım.
import { karma } from './ortak.js';
import { yuzbirKur, yuzbirDagit, yuzbirIlerle, yuzbirUygula, yuzbirDus, yuzbirGec, yuzbirBekleyen } from './yuzbir.js';
import { batakKur, batakDagit, batakIlerle, batakUygula, batakDus } from './batak.js';
import { pokerKur, pokerDagit, pokerIlerle, pokerUygula, pokerDus, pokerBekleyen } from './poker.js';
import { antepKur, antepUygula, antepDus, antepGec } from './antep.js';
import { YUVA, kapakKur, kapakUygula, kapakDus, kapakGec } from './kapak.js';
import { SEKIZ, bilardoKur, bilardoUygula, bilardoDus, bilardoGec } from './bilardo.js';
import { istifKur, istifUygula, istifDus, istifBitir, UZUNLUK, ISTIF_SURE } from './istif.js';
import { tombalaKur, tombalaUygula, tombalaDus, tombalaBitir, TOMBALA_SURE } from './tombala.js';
import { pistiKur, pistiDagit, pistiIlerle, pistiUygula, pistiDus } from './pisti.js';
import { penaltiKur, penaltiUygula, penaltiDus, penaltiBekleyen, penaltiHazir } from './penalti.js';
import { zarKur, zarUygula, zarDus, zarGec, zarBekleyen } from './zar.js';
import { sudokuKur, sudokuUygula, sudokuDus, sudokuSureBitti, ZORLUK } from './sudoku.js';
import { lingoKur, lingoUygula, lingoDus, lingoBitir, HARF_SAYISI, LINGO_SURE } from './lingo.js';
import { kiKur, kiUygula, kiDus, kiBitir, TUR, KI_SURE } from './kelimeislem.js';

const siradaki = (s) => (s.sira >= 0 ? [s.sira] : []);
export const KMASA = {
  yuzbir: { ad: '101', az: 4, en: 4, ek: [[1, 'Tekli'], [2, 'Eşli']], kur: yuzbirKur, dagit: yuzbirDagit, ilerle: yuzbirIlerle, uygula: yuzbirUygula, dus: yuzbirDus, bekleyen: yuzbirBekleyen, acilacak: (s) => (s.faz === 'dagit' ? [0] : []) },
  batak: { ad: 'Batak', az: 4, en: 4, ek: [[1, '1 el'], [3, '3 el'], [5, '5 el']], kur: batakKur, dagit: batakDagit, ilerle: batakIlerle, uygula: batakUygula, dus: batakDus, bekleyen: siradaki, acilacak: () => [] },
  poker: { ad: 'Poker', az: 2, en: 6, ek: [[5, '5 el'], [10, '10 el'], [20, '20 el']], kur: pokerKur, dagit: pokerDagit, ilerle: pokerIlerle, uygula: pokerUygula, dus: pokerDus, bekleyen: pokerBekleyen, acilacak: (s) => (s.faz === 'oyna' || s.faz === 'goster' ? Array.from({ length: s.tahta }, (_, j) => j) : []) },
  antep: { ad: 'Antep Turu', az: 2, en: 6, ek: [[8, '8 tur'], [12, '12 tur'], [18, '18 tur']], kur: antepKur, ilerle: () => {}, uygula: antepUygula, dus: antepDus, bekleyen: siradaki, acilacak: () => [] },
  kapak: { ad: 'Kapak Maçı', az: 2, en: 2, ek: [[YUVA, '2 gol']], kur: kapakKur, ilerle: () => {}, uygula: kapakUygula, dus: kapakDus, bekleyen: siradaki, acilacak: () => [] },
  bilardo: { ad: 'Bilardo', az: 2, en: 2, ek: [[SEKIZ, '8 top'], [5, '3 top, 5 sayı'], [10, '3 top, 10 sayı']], kur: bilardoKur, ilerle: () => {}, uygula: bilardoUygula, dus: bilardoDus, bekleyen: siradaki, acilacak: () => [] },
  istif: { ad: 'İstif', az: 2, en: 6, ek: Object.entries(UZUNLUK).map(([k, [ad]]) => [Number(k), ad]), kur: istifKur, ilerle: () => {}, uygula: istifUygula, dus: istifDus, bekleyen: () => [], acilacak: () => [] },
  pisti: { ad: 'Pişti', az: 2, en: 4, sayilar: [2, 4], ek: [[1, 'Tek deste'], [5, '51 puan'], [10, '101 puan']], kur: pistiKur, dagit: pistiDagit, ilerle: pistiIlerle, uygula: pistiUygula, dus: pistiDus, bekleyen: siradaki, acilacak: (s) => (s.faz === 'dagit' && s.yeni ? [0, 1, 2, 3] : []) },
  penalti: { ad: 'Penaltı', az: 2, en: 2, kartsiz: true, ek: [[3, '3 atış'], [5, '5 atış'], [10, '10 atış']], kur: penaltiKur, ilerle: () => {}, uygula: penaltiUygula, dus: penaltiDus, hazir: penaltiHazir, bekleyen: penaltiBekleyen, acilacak: () => [] },
  zar: { ad: 'Zar', az: 2, en: 10, ek: [[1, 'Tek atış'], [3, '3 tur'], [5, '5 tur']], kur: zarKur, ilerle: () => {}, uygula: zarUygula, dus: zarDus, bekleyen: zarBekleyen, acilacak: () => [] },
  tombala: { ad: 'Tombala', az: 2, en: 10, ek: [[1, '1 kart'], [2, '2 kart'], [3, '3 kart']], kur: tombalaKur, ilerle: () => {}, uygula: tombalaUygula, dus: tombalaDus, bekleyen: () => [], acilacak: () => [] },
  sudoku: { ad: 'Sudoku', az: 2, en: 6, ek: Object.entries(ZORLUK).map(([k, [ad]]) => [Number(k), ad]), kur: sudokuKur, ilerle: () => {}, uygula: sudokuUygula, dus: sudokuDus, bekleyen: () => [], acilacak: () => [] },
  lingo: { ad: 'Lingo Türkiye', az: 2, en: 6, ek: [5, 4, 6].map((k) => [k, HARF_SAYISI[k]]), kur: lingoKur, ilerle: () => {}, uygula: lingoUygula, dus: lingoDus, bekleyen: () => [], acilacak: () => [] },
  kelimeislem: { ad: 'Bir Kelime Bir İşlem', az: 2, en: 6, ek: Object.entries(TUR).map(([k, ad]) => [Number(k), ad]), kur: kiKur, ilerle: () => {}, uygula: kiUygula, dus: kiDus, bekleyen: () => [], acilacak: () => [] },
};
export const SUDOKU_SURE = 1800;
/** Sıra beklemeden herkesin aynı anda oynadığı oyunlar: bütün oyunun süresi (sn) ve süre dolunca olacak. */
export const TOPLU = { sudoku: SUDOKU_SURE, istif: ISTIF_SURE, tombala: TOMBALA_SURE, lingo: LINGO_SURE, kelimeislem: KI_SURE };
/** Süresiz açılabilen masa: kayıtta 7 gün yazar (veri kurallarının izin verdiği en uzun süre), o da dolarsa coinler iade edilir. */
export const SURESIZ = 604800;
export const SURESIZ_OLUR = ['sudoku'];
export const sureliMi = (m) => !(SURESIZ_OLUR.includes(m.oyun) && m.sure === SURESIZ);
/** Masanın gerçek süresi (sn). */
export const masaSuresi = (m) => (sureliMi(m) ? TOPLU[m.oyun] ?? m.sure : SURESIZ);
/** Masaya kaç kişi oturur; turnuva masası hep iki kişiliktir. */
export const sinir = (m) => (m.izin ? { az: 2, en: 2, sayilar: [2] } : KMASA[m.oyun]);
export const yeterli = (m, n) => { const k = sinir(m); return n >= k.az && n <= k.en && (!k.sayilar || k.sayilar.includes(n)); };
/** Gizli bilgisi olmayan sıralı oyunlar: süresi dolanın sırasını herkes geçirebilir. */
export const GEC = { antep: antepGec, kapak: kapakGec, zar: zarGec, bilardo: bilardoGec };
/** Turnuva maçından çıkan ya da bağlantısı kopan, hamle süresi bitince bu kadar daha beklenir (ms). Eski sayfalarla aynı sonucu versin diye bu andan önce başlayan maçlarda yoktur. */
export const DONUS = 90_000;
const DONUS_BASI = Date.parse('2026-12-25T23:12:00+03:00');
const donusPayi = (m) => (m.tur && m.basla?.z >= DONUS_BASI && !TOPLU[m.oyun] && !GEC[m.oyun] && m.oyun !== 'yuzbir' ? DONUS : 0);
const SURE_BITTI = { sudoku: sudokuSureBitti, istif: istifBitir, tombala: tombalaBitir, lingo: lingoBitir, kelimeislem: kiBitir };
export const KNEDEN = { elbitti: 'Elini bitirdi', kalan: 'Diğerleri masadan kalktı', tasbitti: 'Ortada taş bitti, elinde en az ceza kalan kazandı', kimseacmadi: 'Ortada taş bitti, kimse elini açamadı', puan: 'En yüksek puan', kelimepuan: 'En çok puanı toplayan kazandı', zengin: 'Turlar bitti, en zengin olan kazandı', ayrildi: 'Bir oyuncu ayrıldı, ortadaki coin kalanlara bölündü', fis: 'Fişler coine çevrildi', yarim: 'Bulmaca yarım kaldı', cozdu: 'Bulmacayı ilk çözen', istif: 'En çok puanı toplayan kazandı', gol: 'Hedefe ilk ulaşan kazandı', duduk: 'Fiskeler bitti, önde olan kazandı', tombala: 'Tombala yapan kazandı', penalti: 'Penaltılarda önde bitirdi', zar: 'En yüksek zarı attı', sekiz: '8 topu sokan kazandı', erkensekiz: '8 top erken girdi', sekizfaul: '8 faulle girdi', sayi: 'Hedef sayıya ilk ulaşan kazandı', esit: 'Uzatmalarda da eşitlik bozulmadı', suredoldu: 'Süre doldu, kimse çözemedi' };

/** Oturanlar koltuk sırasıyla: [{k: koltuk, u: üye}] (aynı üye iki kez sayılmaz). */
export function oturanlar(m) { const g = new Set(); return Object.keys(m.oyuncu ?? {}).sort().map((k) => ({ k, u: m.oyuncu[k]?.u })).filter((x) => x.u && !g.has(x.u) && g.add(x.u)); }
export const kmasaDurumu = (m) => (m.sonuc ? 'bitti' : m.iptal ? 'iptal' : m.basla ? 'oyun' : 'acik');

/** Güvenli rastgele karıştırma (dağıtan telefonda). */
export function karistir(n) { const a = Array.from({ length: n }, (_, i) => i); const r = new Uint32Array(1); for (let i = n - 1; i > 0; i--) { const sinir = Math.floor(4294967296 / (i + 1)) * (i + 1); do globalThis.crypto.getRandomValues(r); while (r[0] >= sinir); const j = r[0] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/**
 * Hamleleri baştan oynatır. acik: {el: {e: {koltuk: {j: kart}}, p: {j: kart}}} herkese açılmış kartlar, deste: {el: dağıtım zamanı}
 * Süresi dolanı (x) herkes düşürebilir; kural dışı hamle gönderen düşer.
 * Her hamleden önce yedek almak uzun oyunda okumanın neredeyse bütün süresiydi: yedek yalnız kural dışı hamle görülünce, baştan oynatılırken alınır (yedekli).
 * enCok: yalnız ilk bu kadar hamle oynatılır.
 */
export function kmasaOynat(id, m, hamleler, acik, deste, { yedekli = false, enCok = Infinity } = {}) {
  const o = KMASA[m.oyun]; const kim = oturanlar(m); const n = kim.length; const no = Object.fromEntries(kim.map((x, i) => [x.u, i]));
  const s = o.kur({ n, bahis: m.bahis, ek: m.ek, ilk: karma(`${id}|${m.basla.z}`) % n, tohum: `${id}|${m.basla.z}`, z: m.basla.z });
  const deger = (el, ref) => { const [a, j] = ref.split('-'); const x = acik?.[el]; return (a === 'p' ? x?.p?.[j] : x?.e?.[kim[a].k]?.[j]) ?? null; }; const ortam = { deste: (el) => !!deste?.[el], deger };
  let son = m.basla.z; let i = 0; let eksik = false; const uyari = []; let el = 0;
  const ilerle = () => { o.ilerle(s, ortam); if (s.el !== el && deste?.[s.el] && s.faz !== 'dagit') { el = s.el; son = Math.max(son, deste[s.el]); } };
  ilerle();
  for (; i < enCok && hamleler?.[i] && !s.bitti; i++) {
    const h = hamleler[i]; const k = no[h.u]; if (k === undefined) continue;
    if (h.h === 'q') { o.dus(s, k); son = h.z; ilerle(); continue; }
    if (h.h[0] === 'o' && h.h[1] === '|' && GEC[m.oyun]) { // süre doldu: sıra kendiliğinden geçer
      const d = Number(h.h.slice(2)); if (h.z < son + m.sure * 1000 || !o.bekleyen(s, deger).includes(d)) continue;
      uyari.push({ i: d, k: GEC[m.oyun](s, d, h.z) ? 'sure' : 'gec' }); son = h.z; continue;
    }
    if (h.h[0] === 'o' && m.oyun === 'yuzbir') { // süre doldu: sıra kendiliğinden geçer
      const d = Number(h.h.slice(2)); if (h.z < son + m.sure * 1000 || s.faz !== 'oyna' || s.sira !== d) continue;
      uyari.push({ i: d, k: yuzbirGec(s, d) ? 'sure' : 'gec' }); son = h.z; ilerle(); continue;
    }
    if (h.h === 'x|9' && o.hazir) { o.hazir(s, k); continue; }
    if (h.h[0] === 'x') {
      const d = Number(h.h.slice(2)); if (h.z < son + m.sure * 1000 + donusPayi(m)) continue;
      if (TOPLU[m.oyun]) SURE_BITTI[m.oyun](s); else if (o.bekleyen(s, deger).includes(d)) { o.dus(s, d); uyari.push({ i: d, k: 'sure' }); son = h.z; ilerle(); } continue;
    }
    if (!s.aktif[k]) continue;
    const yedek = yedekli && structuredClone(s);
    try { o.uygula(s, k, h.h, deger, h.z); } catch (e) {
      if (!yedekli) return e.message === 'EKSIK' ? { ...kmasaOynat(id, m, hamleler, acik, deste, { enCok: i }), eksik: true } : kmasaOynat(id, m, hamleler, acik, deste, { yedekli: true, enCok });
      Object.assign(s, yedek); if (e.message === 'EKSIK') { eksik = true; break; } o.dus(s, k); uyari.push({ i: k, k: 'kural', neden: e.message }); }
    if (!TOPLU[m.oyun]) son = h.z; ilerle();
  }
  return { s, n: i, son, kim, no, eksik, uyari, deger, bitis: son + m.sure * 1000, dusur: son + m.sure * 1000 + donusPayi(m), bekleyen: s.bitti ? [] : o.bekleyen(s, deger), acilacak: s.bitti ? [] : o.acilacak(s).filter((j) => deger(s.el, `p-${j}`) === null) };
}
