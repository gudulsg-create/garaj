// Garaj Ligi — grup sezonu (saf). Sonuç hiçbir yere yazılmaz: yalnız kararlar kaydedilir, sezon her telefonda baştan oynatılır ve aynı çıkar.
// Kayıtlar: tercih {üye: "gs,fb,…"}, karar {gün: {üye: {t, on}}}, islem {gün: {kimlik: {u, z, tur, …}}}. Gün 0, ilk maçın oynandığı gündür.
import { KULUPLER, LIG_N } from './kadro.js';
import { DIZILIS, TARZ, CIZGI, MARKAJ, SERTLIK, VARSAYILAN } from './motor.js';
import { yeniSezon, haftaOyna, kupaOyna, kupaSirasi, enIyi, duzelt, puanDurumu, menajerPuani, KULUP_BILGI, HAFTA } from './sezon.js';
import { al, sat, coinEkle, tasi, donem, satEngel, kadrosu, bagli, bosKasa, GIRIS, KADRO_SINIR } from './transfer.js';
import { firsatAc, firsatBul, firsatTeklif } from './firsat.js';
import { KUPA, kupaSampiyonu } from './kupa.js';
import { karma } from './ortak.js';

const GUN_MS = 86400_000;
export const GUN_SAYISI = HAFTA + 6;
/** Bu kadar gün hiç girmeyenin ilk 11'ini yardımcı antrenör kurar. */
export const YOK_GUN = 3;
export const kilit = (bas, gun) => bas + gun * GUN_MS;
/** Kulüp tercihleri ilk maçtan bir gün önce kapanır; o andan ilk maça kadar transfer yapılabilir. */
export const secimBiter = (bas) => bas - GUN_MS;
/** Şu ana kadar kaç gün oynandı? */
export const oynanan = (bas, simdi) => Math.max(0, Math.min(GUN_SAYISI, Math.floor((simdi - bas) / GUN_MS) + 1));

/**
 * Kulüp seçme sırası: çevrimiçi oyunlar (galibiyet 3, beraberlik 1) ve tek kişilik oyunlardaki grup sıraları yarı yarıya sayılır.
 * online: {üye: {k, b}}, skor: {oyun: {üye: {p}}}. → [{u, puan, on, tek}] en üstten aşağı
 */
export function secimSirasi(uyeler, online = {}, skor = {}) {
  const on = (u) => (online[u]?.k ?? 0) * 3 + (online[u]?.b ?? 0); const tek = Object.fromEntries(uyeler.map((u) => [u, 0]));
  for (const x of Object.values(skor)) { const l = Object.entries(x ?? {}).filter(([u, y]) => u in tek && y?.p > 0); for (const [u, y] of l) tek[u] += uyeler.length - l.filter(([, z]) => z.p > y.p).length; } // birinci en çok puanı alır, eşitler aynı puanı
  const eo = Math.max(1, ...uyeler.map(on)); const et = Math.max(1, ...Object.values(tek));
  return uyeler.map((u) => ({ u, on: on(u), tek: tek[u], puan: Math.round((on(u) / eo) * 500 + (tek[u] / et) * 500) / 10 })).sort((a, b) => b.puan - a.puan || b.on - a.on || karma(a.u) - karma(b.u));
}
/** Sırası gelen, listesindeki boş ilk kulübü alır; listesi bittiyse kalanların en güçlüsünü. Liste vermeyen o sezon oynamaz. → {üye: kulüp no} */
export function kulupDagit(sira, tercih) {
  const bos = new Set(KULUP_BILGI.map((_, i) => i)); const guclu = [...bos].sort((a, b) => KULUP_BILGI[a].sira - KULUP_BILGI[b].sira); const s = {};
  for (const u of sira) { if (typeof tercih?.[u] !== 'string') continue; const l = tercih[u].split(',').map((id) => KULUPLER.findIndex((k, i) => i < LIG_N && k.id === id)); const k = [...l, ...guclu].find((x) => bos.has(x)); if (k === undefined) continue; s[u] = k; bos.delete(k); }
  return s;
}
const T0 = { ...VARSAYILAN, dizilis: '4-3-3' };
/** Veritabanından gelen taktik kaydını denetler; bozuk alan varsayılana döner. */
export function temizKarar(x, k) {
  let v = x; if (typeof x === 'string') try { v = JSON.parse(x); } catch { return null; } if (!v || typeof v !== 'object' || !Array.isArray(v.on) || v.on.length !== 11) return null; const t = v.t ?? {}; const sayi = (n) => (Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 50); const biri = (l, a) => (Object.hasOwn(l, t[a]) ? t[a] : T0[a]);
  const gor = new Set(); const on = v.on.map((i) => { if (!Number.isInteger(i) || !KULUPLER[k].oyuncular[i] || gor.has(i)) return null; gor.add(i); return i; });
  return { taktik: { dizilis: biri(DIZILIS, 'dizilis'), tarz: biri(TARZ, 'tarz'), baski: sayi(t.baski), tempo: sayi(t.tempo), cizgi: biri(CIZGI, 'cizgi'), markaj: biri(MARKAJ, 'markaj'), sertlik: biri(SERTLIK, 'sertlik') }, on };
}
/** Bir transfer işlemini uygular; kurala uymayanı yok sayar. Olmazsa nedenini döner. */
export function islemUygula(s, x) {
  const k = s.sahip[x.u]; if (k === undefined) return 'Bu üye ligde değil.'; const oyuncu = (a, i) => Number.isInteger(a) && Number.isInteger(i) && KULUPLER[a]?.oyuncular[i];
  if (x.tur === 'al') return oyuncu(x.k, x.i) ? al(s, k, x.k, x.i) : 'Oyuncu yok.';
  if (x.tur === 'sat') return oyuncu(k, x.i) && !oyuncu(k, x.i).gitti ? sat(s, k, x.i) : 'Oyuncu yok.';
  if (x.tur === 'coin') return Number.isInteger(x.n) && x.n > 0 && coinEkle(s, k, x.n) ? null : 'Bu dönem ekleyebileceğin coin doldu.';
  if (x.tur === 'teklif' && firsatBul(s, x.k, x.i)) return firsatTeklif(s, k, x.k, x.i, x.p);
  if (x.tur === 'teklif') { if (donem(s) < 0) return 'Transfer dönemi kapalı.'; const o = oyuncu(x.k, x.i); if (!o || o.gitti || x.k === k || !s.insan.includes(x.k)) return 'Bu oyuncuya teklif verilemez.'; if (!(x.p >= 0.1 && x.p <= 500)) return 'Teklif geçersiz.'; if (bosKasa(s, k) < x.p) return 'Kasandaki para yetmiyor.'; s.teklif = s.teklif.filter((y) => !(y.alici === k && y.k === x.k && y.i === x.i)); s.teklif.push({ id: x.id, alici: k, k: x.k, i: x.i, p: Math.round(x.p * 10) / 10 }); return null; }
  if (x.tur === 'kabul' || x.tur === 'ret') { const t = s.teklif.find((y) => y.id === x.r && y.k === k); if (!t) return 'Teklif artık geçerli değil.'; const kalan = s.teklif.filter((y) => y !== t); if (x.tur === 'ret') { s.teklif = kalan; return null; }
    if (donem(s) < 0) return 'Transfer dönemi kapalı.'; if (KULUPLER[k].oyuncular[t.i].gitti) return 'Bu oyuncu artık kadronda değil.'; const e = satEngel(k, t.i); if (e) return e; if (bosKasa(s, t.alici) < t.p) return 'Teklifi verenin parası kalmamış.'; if (kadrosu(t.alici).length + bagli(s, t.alici).n >= KADRO_SINIR) return 'Teklifi verenin kadrosu dolu.'; s.teklif = kalan.filter((y) => !(y.k === k && y.i === t.i)); tasi(s, k, t.i, t.alici, t.p); return null; }
  return 'Bilinmeyen işlem.';
}
/**
 * Sezonu baştan, verilen güne kadar oynatır; o günün transferleri de işlenmiş olur.
 * L: {no, tohum, onceki, sira: [üye], tercih, karar, islem}, ben: bakan üye. Maç sonuçları kimin baktığından bağımsızdır.
 */
export function sezonuKur(L, gun, ben = null) {
  const sahip = kulupDagit(L.sira, L.tercih); const s = yeniSezon(sahip[ben] ?? -1, L.tohum, L.no ?? 1, L.onceki ?? null); s.grup = 1; s.sahip = sahip; s.insan = Object.values(sahip).sort((a, b) => a - b); s.teklif = []; s.menajer = {}; s.gun = 0; s.taktik = { ...T0 }; s.firsat = null; firsatAc(s); // artırma, insan kulüpleri belli olunca yeniden açılır
  for (const [u, k] of Object.entries(sahip)) s.menajer[k] = { u, taktik: { ...T0 }, on: enIyi(KULUPLER[k], s.durum[k], T0.dizilis).on, son: -1 };
  const islemler = (g) => { for (const x of Object.entries(L.islem?.[g] ?? {}).map(([id, y]) => ({ ...y, id })).sort((a, b) => a.z - b.z || (a.id < b.id ? -1 : 1))) { if (!islemUygula(s, x)) { const m = s.menajer[s.sahip[x.u]]; if (m) m.son = Math.max(m.son, g); } } };
  for (let g = 0; g < Math.min(gun, GUN_SAYISI); g++) {
    islemler(g);
    for (const [k0, m] of Object.entries(s.menajer)) { const k = Number(k0); const v = temizKarar(L.karar?.[g]?.[m.u], k); if (v) { m.taktik = v.taktik; m.on = v.on; m.son = g; } if (g - m.son >= YOK_GUN) m.on = enIyi(KULUPLER[k], s.durum[k], m.taktik.dizilis).on; }
    if (kupaSirasi(s)) kupaOyna(s); else haftaOyna(s); s.gun++;
  }
  if (gun < GUN_SAYISI) islemler(gun);
  for (const [k, m] of Object.entries(s.menajer)) m.on = duzelt(KULUPLER[k], s.durum[k], m.taktik.dizilis, m.on);
  const m = s.menajer[s.kulup]; if (m) { s.taktik = { ...m.taktik }; s.on = [...m.on]; } return s;
}
/** Menajer sıralaması: hedefini en çok aşan üstte. [{u, k, sira, puan}] */
export function menajerler(s) { const t = puanDurumu(s.sonuc); return Object.entries(s.sahip).map(([u, k]) => { const sira = t.findIndex((x) => x.k === k) + 1; return { u, k, sira, puan: menajerPuani(sira, KULUP_BILGI[k].hedef) }; }).sort((a, b) => b.puan - a.puan || a.sira - b.sira); }
/** Sezonun coin hareketleri: giriş, kasaya eklenen, bitince ödüller. Girişler şampiyon ve sezonun menajeri arasında bölünür. [{u, n, ne}] */
/** Ligi ilk üçte bitirenlerin ödülü (Sevap Coin). */
export const LIG_ODUL = [25_000, 20_000, 15_000];
export const LIG_ODUL_AD = ['Süper Lig şampiyonu', 'Süper Lig ikincisi', 'Süper Lig üçüncüsü'];
export function coinHareketleri(s) {
  const kim = Object.fromEntries(Object.entries(s.sahip).map(([u, k]) => [k, u])); const l = Object.keys(s.sahip).map((u) => ({ u, n: -GIRIS, ne: 'Sezona giriş' })); for (const [a, n] of Object.entries(s.ek)) l.push({ u: kim[a.split('|')[0]], n: -n, ne: 'Kulüp kasasına' });
  if (s.gun < GUN_SAYISI) return l; const yari = Object.keys(s.sahip).length * GIRIS / 2; const ver = (k, n, ne) => { if (kim[k]) l.push({ u: kim[k], n, ne }); };
  puanDurumu(s.sonuc).slice(0, 3).forEach((x, i) => ver(x.k, LIG_ODUL[i], LIG_ODUL_AD[i])); const m = menajerler(s)[0]; if (m) l.push({ u: m.u, n: 5000 + yari, ne: 'Sezonun menajeri' }); for (const [c, x] of Object.entries(KUPA)) ver(kupaSampiyonu(s.kupa[c]), x.coin, `${x.ad} şampiyonu`); return l;
}
