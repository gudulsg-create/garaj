// Garaj Ligi — grup sezonu (saf). Sonuç hiçbir yere yazılmaz: yalnız kararlar kaydedilir, sezon her telefonda baştan oynatılır ve aynı çıkar.
// Kayıtlar: tercih {üye: "gs,fb,…"}, karar {gün: {üye: {t, on, k?: kupa kadrosu}}}, islem {gün: {kimlik: {u, z, tur, …}}}. Gün 0, ilk maçın oynandığı gündür.
import { seriIlerle } from './giris-serisi.js';
import { KULUPLER, LIG_N, kadroKur } from './kadro.js';
import { DIZILIS, TARZ, CIZGI, MARKAJ, SERTLIK, VARSAYILAN } from './motor.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, enIyi, duzelt, puanDurumu, menajerPuani, KULUP_BILGI, HAFTA, kurIlerle, gunDurumu, yanli } from './sezon.js';
import { formSurumu, trGunu } from './form.js';
import { yeniKalan, yeniYazi, al, sat, pazarlik, teklifRet, coinEkle, tasi, donem, satEngel, enAzBedel, kadrosu, bagli, bosKasa, transferHakki, HAK_YOK, GIRIS, girisUcreti, kadroSinir } from './transfer.js';
import { firsatAc, firsatBul, firsatTeklif, firsatCek, firsatIlerle, firsatTur, firsatTurlu, FIRSAT_ARA, SON_TUR } from './firsat.js';
import { KUPA, GECE_SAYISI, kupaSampiyonu } from './kupa.js';
import { tkSampiyonu, tkFinalisti, TK_ODUL } from './turkiye.js';
import { takvim } from './takvim.js';
import { ANTRENMAN } from './antrenman.js';
import { antrenmanli, gunYoklamasi, antAnahtari } from './uc-antrenman.js';
import { HARCA, harcaUygula, fiyatYenile } from './tribun.js';
import { gorevOku, formaKur, yeniKural } from './gorev.js';
import { KIS_GUN, HAK_AN } from './kis-kural.js';
import { YILBASI_AN, yilbasiVar, yilbasiVer } from './yilbasi.js';
import { altyapiGunu, ALTYAPI_AN, GENC_N } from './altyapi.js';
import { OTO_ILK, otoTemiz, otoUygula, otoPazar, otoFirsat, otoCevap } from './oto.js';

const GUN_MS = 86400_000;
export const GUN_SAYISI = HAFTA + GECE_SAYISI;
/** Bu kadar gün hiç girmeyenin ilk 11'ini yardımcı antrenör kurar. */
export const YOK_GUN = 3;
export const kilit = (bas, gun) => bas + gun * GUN_MS;
/** Kulüp tercihleri ilk maçtan bir gün önce kapanır; o andan ilk maça kadar transfer yapılabilir. */
export const secimBiter = (bas) => bas - GUN_MS;
/** Şu ana kadar kaç gün oynandı? */
export const oynanan = (bas, simdi) => Math.max(0, Math.min(GUN_SAYISI, Math.floor((simdi - bas) / GUN_MS) + 1));

/** Sırası gelen, listesindeki boş ilk kulübü alır; listesi bittiyse kalanların en güçlüsünü. Liste vermeyen o sezon oynamaz. → {üye: kulüp no} */
export function kulupDagit(sira, tercih) {
  const bos = new Set(KULUP_BILGI.map((_, i) => i)); const guclu = [...bos].sort((a, b) => KULUP_BILGI[a].sira - KULUP_BILGI[b].sira); const s = {};
  for (const u of sira) { if (typeof tercih?.[u] !== 'string') continue; const l = tercih[u].split(',').map((id) => KULUPLER.findIndex((k, i) => i < LIG_N && k.id === id)); const k = [...l, ...guclu].find((x) => bos.has(x)); if (k === undefined) continue; s[u] = k; bos.delete(k); }
  return s;
}
/** Seçimde yer. sıradaki üyenin listesinden bir kulübün kesin kalması için kaç kulüp daha yazması gerekir? */
export const listeEksigi = (yer, liste) => Math.max(0, Math.min(yer, LIG_N) - liste.length);
/** Listeyi garanti oluncaya kadar en güçlü kulüplerle tamamlar; elle seçilenler başta kalır. yer: 1'den başlar, 0 ise sırada değil. */
export function otoListe(yer, liste = []) {
  const kalan = KULUP_BILGI.map((_, i) => i).filter((k) => !liste.includes(k)).sort((a, b) => KULUP_BILGI[a].sira - KULUP_BILGI[b].sira);
  return [...liste, ...kalan.slice(0, listeEksigi(yer, liste))];
}
const T0 = { ...VARSAYILAN, dizilis: '4-3-3' };
/** Kupa kadrosu kayıtta yer tutmasın diye oyuncu başına iki harfle yazılır; boş yer '--'. */
export const kadroYaz = (on) => on.map((i) => (i === null ? '--' : i.toString(36).padStart(2, '0'))).join('');
/** Kaydı okur; kadro değilse null. Olmayan ya da ikinci kez yazılan oyuncunun yeri boş kalır. */
export function kadroOku(x, k) { if (typeof x !== 'string' || !/^([0-9a-z]{2}|--){11}$/.test(x)) return null; return kadroTemiz(x.match(/../g).map((y) => (y === '--' ? null : parseInt(y, 36))), k); }
const kadroTemiz = (l, k) => { const gor = new Set(); return l.map((i) => { if (!Number.isInteger(i) || !KULUPLER[k].oyuncular[i] || gor.has(i)) return null; gor.add(i); return i; }); };
/** Yedeklerden çıkarılan oyuncular, oyuncu başına iki harf. */
export const disiYaz = (l) => l.map((i) => i.toString(36).padStart(2, '0')).join('');
const DISI_SINIR = 20;
const disiOku = (x, k) => (typeof x === 'string' && /^([0-9a-z]{2})+$/.test(x) && x.length <= DISI_SINIR * 2 ? [...new Set(x.match(/../g).map((y) => parseInt(y, 36)))].filter((i) => KULUPLER[k].oyuncular[i]) : []);
/** Veritabanından gelen taktik kaydını denetler; bozuk alan varsayılana döner. */
export function temizKarar(x, k) {
  let v = x; if (typeof x === 'string') try { v = JSON.parse(x); } catch { return null; } if (!v || typeof v !== 'object' || !Array.isArray(v.on) || v.on.length !== 11) return null; const t = v.t ?? {}; const sayi = (n) => (Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 50); const biri = (l, a) => (Object.hasOwn(l, t[a]) ? t[a] : T0[a]);
  return { taktik: { dizilis: biri(DIZILIS, 'dizilis'), tarz: biri(TARZ, 'tarz'), baski: sayi(t.baski), tempo: sayi(t.tempo), cizgi: biri(CIZGI, 'cizgi'), markaj: biri(MARKAJ, 'markaj'), sertlik: biri(SERTLIK, 'sertlik') }, on: kadroTemiz(v.on, k), on2: kadroOku(v.k, k), disi: disiOku(v.x, k), calisma: Object.hasOwn(ANTRENMAN, v.c) ? v.c : 'denge', oto: otoTemiz(v.o), elle: otoTemiz(v.e), gorev: gorevOku(v.r), giris: v.g === 1 || v.g === 2, yalniz: v.g === 2 };
}
/** Bir transfer işlemini uygular; kurala uymayanı yok sayar. Olmazsa nedenini döner. */
export function islemUygula(s, x) {
  const k = s.sahip[x.u]; if (k === undefined) return 'Bu üye ligde değil.'; const oyuncu = (a, i) => Number.isInteger(a) && Number.isInteger(i) && KULUPLER[a]?.oyuncular[i];
  if (x.tur === 'al') return oyuncu(x.k, x.i) ? al(s, k, x.k, x.i) : 'Oyuncu yok.';
  if (x.tur === 'sat') return oyuncu(k, x.i) && !oyuncu(k, x.i).gitti ? sat(s, k, x.i) : 'Oyuncu yok.';
  if (x.tur === 'coin') return Number.isInteger(x.n) && x.n > 0 && coinEkle(s, k, x.n) ? null : 'Bu dönem ekleyebileceğin coin doldu.';
  if (x.tur === 'harca') return harcaUygula(s, k, x);
  if (x.tur === 'teklif' && firsatBul(s, x.k, x.i)) return firsatTeklif(s, k, x.k, x.i, x.p);
  if (x.tur === 'teklif') { if (donem(s) < 0) return 'Transfer dönemi kapalı.'; const o = oyuncu(x.k, x.i); if (yeniKural(s) && o && !o.gitti && x.k !== k && !s.insan.includes(x.k)) return pazarlik(s, k, x.k, x.i, x.p); if (!o || o.gitti || x.k === k || !s.insan.includes(x.k)) return 'Bu oyuncuya teklif verilemez.'; if (!(x.p >= 0.1 && x.p <= 500)) return 'Teklif geçersiz.'; const yn = yeniKalan(s, x.k, x.i); if (yn) return yeniYazi(yn); if (x.p < enAzBedel(o)) return `Bu oyuncu için en az ${enAzBedel(o).toLocaleString('tr-TR')} milyon € teklif edilir.`; if (transferHakki(s, k) < 1) return HAK_YOK; if (bosKasa(s, k) < x.p) return 'Kasandaki para yetmiyor.'; s.teklif = s.teklif.filter((y) => !(y.alici === k && y.k === x.k && y.i === x.i)); s.teklif.push({ id: x.id, alici: k, k: x.k, i: x.i, p: Math.round(x.p * 10) / 10 }); return null; }
  if (x.tur === 'ret' && x.r === undefined && x.k === k) return Number.isInteger(x.i) ? teklifRet(s, k, x.i) : 'Oyuncu yok.'; // kulübün teklifini geri çevirir
  if (x.tur === 'ret' && x.r === undefined) { const l = s.teklif.filter((y) => !(y.alici === k && y.k === x.k && y.i === x.i)); if (l.length === s.teklif.length) return firsatCek(s, k, x.k, x.i); s.teklif = l; return null; } // arkadaşa ya da artırmaya verdiği teklifi geri çeker
  if (x.tur === 'kabul' || x.tur === 'ret') { const t = s.teklif.find((y) => y.id === x.r && y.k === k); if (!t) return 'Teklif artık geçerli değil.'; const kalan = s.teklif.filter((y) => y !== t); if (x.tur === 'ret') { s.teklif = kalan; return null; }
    if (donem(s) < 0) return 'Transfer dönemi kapalı.'; if (KULUPLER[k].oyuncular[t.i].gitti) return 'Bu oyuncu artık kadronda değil.'; const e = satEngel(k, t.i); if (e) return e; if (bosKasa(s, t.alici) < t.p) return 'Teklifi verenin parası kalmamış.'; if (transferHakki(s, t.alici) < 1) return 'Teklifi verenin transfer hakkı kalmamış.'; if (kadrosu(t.alici).length + bagli(s, t.alici).n >= kadroSinir()) return 'Teklifi verenin kadrosu dolu.'; s.teklif = kalan.filter((y) => !(y.k === k && y.i === t.i)); tasi(s, k, t.i, t.alici, t.p); return null; }
  return 'Bilinmeyen işlem.';
}
/** Son hesaplanan gün başları. Gün içinde gelen her işlemde bütün sezon yeniden oynatılmasın diye geçmişi değişmeyen sezon buradan alınır. */
const GUN_BASI = new Map();
/**
 * Sezonu baştan, verilen güne kadar oynatır; o günün transferleri de işlenmiş olur.
 * L: {no, tohum, onceki, sira: [üye], tercih, karar, islem, ac?, simdi?, ad?}, ben: bakan üye. ad(u): üyenin adı, altyapıdaki genç o adla görünür. ac(g): günün açılış saati; verilirse artırmalar iki saatte bir yenilenir. Maç sonuçları kimin baktığından bağımsızdır.
 */
export function sezonuKur(L, gun, ben = null) {
  const son = Math.min(gun, GUN_SAYISI); const anahtar = JSON.stringify([L.no, L.tohum, L.onceki, L.sira, L.tercih, ben, son, formSurumu(), !!L.ac, L.sira.map((u) => L.ad?.(u) ?? 0), Array.from({ length: Math.max(0, son) }, (_, g) => [L.karar?.[g] ?? 0, L.islem?.[g] ?? 0, antAnahtari(L, g)])]);
  let s = GUN_BASI.get(anahtar); if (s) { s = structuredClone(s); kadroKur(s.tr, s.alt, s.kur); } else { s = gunBasi(L, son, ben); GUN_BASI.set(anahtar, structuredClone(s)); if (GUN_BASI.size > 3) GUN_BASI.delete(GUN_BASI.keys().next().value); }
  if (gun < GUN_SAYISI) { islemler(L, s, gun); antrenmanaGel(L, s, gun); }
  for (const [k, m] of Object.entries(s.menajer)) m.on = duzelt(KULUPLER[k], gunDurumu(s, Number(k)), m.taktik.dizilis, m.on);
  const m = s.menajer[s.kulup]; if (m) { s.taktik = { ...m.taktik }; s.on = [...m.on]; s.disi = [...(m.disi ?? [])]; s.calisma = m.calisma; s.oto = m.oto; s.elle = ''; s.gorev = m.gorev ?? null; } formaKur(s); return s;
}
/** Dilim kapanırken yola çıkmış teklif: oyuncu artık artırmada değildir, kulübüyle pazarlığa da dönüşmez. */
const GEC_KALAN = 120_000;
/** Günün işlemlerini saat sırasıyla uygular; bitti: gün kapandı, bütün artırmalar da kapanır. */
function islemler(L, s, g, bitti = false) {
  const ac = L.ac && firsatTurlu(L.no ?? 1, g) ? L.ac(g) : null; const ilerle = (z) => { if (ac !== null) firsatIlerle(s, firsatTur(ac, z), otoFirsat); };
  const gecti = (x) => ac !== null && x.tur === 'teklif' && (x.z - ac) % FIRSAT_ARA < GEC_KALAN && !firsatBul(s, x.k, x.i) && (s.firsatDun ?? []).some((y) => y.k === x.k && y.i === x.i);
  const hak = () => { if (g === KIS_GUN && s.hakBas !== undefined && !s.hakYeni) { ilerle(HAK_AN - 1); s.hakYeni = true; } };
  const yilbasi = () => { if (!s.yilbasi && yilbasiVar(L.no ?? 1, g, ac)) { ilerle(YILBASI_AN - 1); yilbasiVer(s); ilerle(YILBASI_AN); } };
  const genc = () => { if (!s.alt && g === altyapiGunu(s.no)) altyapiKur(s, L); };
  for (const x of Object.entries(L.islem?.[g] ?? {}).map(([id, y]) => ({ ...y, id })).sort((a, b) => a.z - b.z || (a.id < b.id ? -1 : 1))) { if (x.z >= ALTYAPI_AN) genc(); if (x.z >= HAK_AN) hak(); if (x.z >= YILBASI_AN) yilbasi(); ilerle(x.z); if (gecti(x)) continue; if (!islemUygula(s, x)) { const m = s.menajer[s.sahip[x.u]]; if (m) m.son = Math.max(m.son, g); } }
  if (bitti || !(L.simdi < ALTYAPI_AN)) genc(); if (bitti || !(L.simdi < HAK_AN)) hak(); if (bitti || !(L.simdi < YILBASI_AN)) yilbasi();
  if (ac !== null) firsatIlerle(s, bitti ? SON_TUR : firsatTur(ac, L.simdi), otoFirsat);
}
/** Altyapıdan gelen 54 genci kadrolara katar. */
function altyapiKur(s, L) {
  s.alt = { n: s.tr.length, bas: s.gun, g: s.gun, t: s.tohum, u: L.sira, ad: Object.fromEntries(L.sira.map((u) => [u, L.ad?.(u) ?? ''])) };
  for (let k = 0; k < s.durum.length; k++) for (let n = 0; n < GENC_N; n++) s.durum[k].push({ kond: 92, moral: 70, sakat: 0, ceza: 0, sari: 0, gol: 0, asist: 0, mac: 0 }); kadroKur(s.tr, s.alt, s.kur);
}
/** Günde üç antrenman varken menajerlerin o gün girdikleri; yoksa iz bırakmaz. */
const antrenmanaGel = (L, s, g) => { for (const m of Object.values(s.menajer)) if (antrenmanli(L, g)) m.ant = gunYoklamasi(L, g, m.u); else delete m.ant; };
/** Sezonu baştan oynatıp verilen günün sabahını döner; o günün işlemleri henüz yoktur. */
function gunBasi(L, gun, ben) {
  const sahip = kulupDagit(L.sira, L.tercih); const s = yeniSezon(sahip[ben] ?? -1, L.tohum, L.no ?? 1, L.onceki ?? null); s.grup = 1; s.sahip = sahip; s.insan = Object.values(sahip).sort((a, b) => a - b); s.teklif = []; s.menajer = {}; s.giris = {}; s.gun = 0; s.taktik = { ...T0 }; s.firsat = null; firsatAc(s); // artırma, insan kulüpleri belli olunca yeniden açılır
  for (const [u, k] of Object.entries(sahip)) s.menajer[k] = { u, taktik: { ...T0 }, on: yanli(s, k, enIyi(KULUPLER[k], s.durum[k], T0.dizilis).on, T0.dizilis), son: -1, calisma: 'denge', oto: OTO_ILK };
  const kis = () => kurIlerle(s, L.ac ? trGunu(L.ac(s.gun)) : null); // form, günün açıldığı tarihteki kayıttan okunur
  if (altyapiGunu(s.no) === 0) altyapiKur(s, L); kis(); fiyatYenile(s); for (let g = 0; g < gun; g++) {
    islemler(L, s, g, true); const elle = {};
    for (const [k0, m] of Object.entries(s.menajer)) { const k = Number(k0); const v = temizKarar(L.karar?.[g]?.[m.u], k); s.giris[k] = seriIlerle(s.giris[k], !!v?.giris); m.on2 = v && !v.yalniz ? v.on2 : null; if (v && !v.yalniz) { m.taktik = v.taktik; m.on = v.on; m.disi = v.disi; m.calisma = v.calisma; m.oto = v.oto; if (v.gorev) m.gorev = v.gorev; elle[k] = v.elle; m.son = g; } if (g - m.son >= YOK_GUN) m.on = yanli(s, k, enIyi(KULUPLER[k], gunDurumu(s, k), m.taktik.dizilis).on, m.taktik.dizilis); m.elle = elle[k] ?? ''; } antrenmanaGel(L, s, g);
    otoCevap(s); for (const [k, m] of Object.entries(s.menajer)) otoUygula(s, Number(k), m, elle[k]);
    if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); s.gun++; if (s.alt) { s.alt = { ...s.alt, g: s.gun }; kadroKur(s.tr, s.alt, s.kur); } kis(); if (s.no === 1 && s.gun === KIS_GUN) s.hakBas = s.tr.length; if (donem(s) < 0) s.teklif = []; /* dönem kapanınca bekleyen teklifler düşer */ if (s.gun < GUN_SAYISI) otoPazar(s); fiyatYenile(s);
  }
  return s;
}
/** Menajer sıralaması: hedefini en çok aşan üstte. [{u, k, sira, puan}] */
export function menajerler(s) { const t = puanDurumu(s.sonuc); return Object.entries(s.sahip).map(([u, k]) => { const sira = t.findIndex((x) => x.k === k) + 1; return { u, k, sira, puan: menajerPuani(sira, KULUP_BILGI[k].hedef) }; }).sort((a, b) => b.puan - a.puan || a.sira - b.sira); }
/** Kulübün her maçından sonra menajerine giden Sevap Coin: lig ve kupalarda galibiyet, beraberlik, yenilgi. */
export const MAC_ODUL = { lig: { g: 3000, b: 1000, m: 300 }, sl: { g: 35_000, b: 12_000, m: 3000 }, al: { g: 9000, b: 3000, m: 1000 }, kl: { g: 7000, b: 1000, m: 500 }, tk: { g: 5000, b: 1000, m: 1000 } };
export const MAC_ODUL_AD = { g: 'Galibiyet', b: 'Beraberlik', m: 'Yenilgi' };
/** Avrupa maçında atılan her gol için ek coin; penaltı atışları sayılmaz. İlk sezonda ilk gece (31 Aralık) bu kuraldan önce oynanıp ödendi, ödül ikinci geceden (4 Ocak 20.30) başlar. Yayından sonra değiştirilmez. */
export const GOL_ODUL = 3000;
export const GOL_GECE = 1;
const golOdulu = (m, i, s) => (['sl', 'al', 'kl'].includes(m.kupa) && !(s?.grup && s.no === 1 && m.gece < GOL_GECE) ? m.skor[i] * GOL_ODUL : 0);
/** Tek maçın ödülü. m: {e, d, skor, pen?, kupa?, gece?}. Penaltılarda kazanan galip, kaybeden berabere sayılır. → {tur, n, gol?}; gol, n'nin gollerden gelen kısmıdır. */
export function macOdulu(m, k, s = null) { const i = m.e === k ? 0 : 1; const fark = m.skor[i] - m.skor[1 - i]; const tur = fark > 0 || (fark === 0 && m.pen && m.pen[i] > m.pen[1 - i]) ? 'g' : fark === 0 ? 'b' : 'm'; const gol = golOdulu(m, i, s); return { tur, n: MAC_ODUL[m.kupa ?? 'lig'][tur] + gol, ...(gol ? { gol } : {}) }; }
/** Üyelerin şu ana kadar oynanan bütün maçları, lig ve kupalar: [{u, k, gun, kupa?, tur, n, gol?}] */
export const macOdulleri = (s) => Object.entries(s.sahip).flatMap(([u, k]) => takvim(s, k).filter((m) => m.skor).map((m) => ({ u, k, gun: m.gun, ...(m.kupa ? { kupa: m.kupa } : {}), ...macOdulu(m, k, s) })));
/** Sezonun coin hareketleri: giriş, kasaya eklenen, bitince ödüller. Girişler şampiyon ve sezonun menajeri arasında bölünür. [{u, n, ne}] */
/** Ligi ilk üçte bitirenlerin ödülü (Sevap Coin). */
export const LIG_ODUL = [25_000, 20_000, 15_000];
export const LIG_ODUL_AD = ['Süper Lig şampiyonu', 'Süper Lig ikincisi', 'Süper Lig üçüncüsü'];
export function coinHareketleri(s) {
  const kim = Object.fromEntries(Object.entries(s.sahip).map(([u, k]) => [k, u])); const giris = girisUcreti(s.no); const l = giris ? Object.keys(s.sahip).map((u) => ({ u, n: -giris, ne: 'Sezona giriş' })) : []; for (const [a, n] of Object.entries(s.ek)) l.push({ u: kim[a.split('|')[0]], n: -n, ne: 'Kulüp kasasına' }); for (const [k, t, n] of s.harcanan ?? []) l.push({ u: kim[k], n: -n, ne: HARCA[t].ad });
  if (s.gun < GUN_SAYISI) return l; /* ücretsiz ilk sezonda da ödül aynıdır */ const yari = Object.keys(s.sahip).length * GIRIS / 2; const ver = (k, n, ne) => { if (kim[k]) l.push({ u: kim[k], n, ne }); };
  puanDurumu(s.sonuc).slice(0, 3).forEach((x, i) => ver(x.k, LIG_ODUL[i], LIG_ODUL_AD[i])); const m = menajerler(s)[0]; if (m) l.push({ u: m.u, n: 5000 + yari, ne: 'Sezonun menajeri' }); for (const [c, x] of Object.entries(KUPA)) ver(kupaSampiyonu(s.kupa[c]), x.coin, `${x.ad} şampiyonu`); ver(tkSampiyonu(s.tk), TK_ODUL[0], 'Türkiye Kupası şampiyonu'); ver(tkFinalisti(s.tk), TK_ODUL[1], 'Türkiye Kupası finalisti'); return l;
}
