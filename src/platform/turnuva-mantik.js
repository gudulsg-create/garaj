// Garaj — haftalık turnuva (saf). Eleme ağacı hiçbir yere yazılmaz: kayıtlardan ve oynanan maçlardan hesaplanır, herkeste aynı çıkar.
// Kayıt perşembe başlar, çarşamba 21.00'de kapanır; maçlar pazar 22.00'ye kadar oynanır. Turların süresi eşit bölünür.
import { karma } from '../masa/ortak.js';
import { oturanlar } from '../masa/kmasa-mantik.js';

const SAAT = 3600_000; const GUN = 24 * SAAT; const HAFTA = 7 * GUN;
const BAZ = Date.parse('2026-12-23T21:00:00+03:00'); // 1. turnuvanın başlangıcı
export const SAMPIYON = 500;
export const GIRIS = 50; // katılım coini; hepsi şampiyonun ödülüne eklenir
export const odul = (kisi) => SAMPIYON + GIRIS * kisi;
export const EN_AZ_KISI = 4;
const UZATMA = SAAT; // son dakikada başlayan maçın bitmesi için
const IKILI = [['pisti', 'kapak'], ['tavla', 'penalti'], ['satranc', 'istif']]; // her hafta sıradaki ikili
export const AYAR = { pisti: { ek: 5, sure: 600, not: '51 puan' }, kapak: { ek: 16, sure: 600, not: '2 gol' }, penalti: { ek: 5, sure: 600, not: '5 atış' }, istif: { ek: 2, sure: 600, not: '70 yük' }, tavla: { sure: 600, not: 'tek oyun' }, satranc: { sure: 600, not: 'tek oyun' } };
export const IKI_KISILIK = ['tavla', 'satranc']; // "masalar" kaydını kullananlar

export const baslama = (no) => BAZ + (no - 1) * HAFTA;
export const kayitAcilis = (no) => baslama(no) - 6 * GUN - 21 * SAAT;
export const bitisi = (no) => baslama(no) + 4 * GUN + SAAT;
export const oyunlari = (no) => IKILI[(no - 1) % IKILI.length];
/** Kaydı açık olan turnuva; her an tam bir tanesi açıktır (çarşamba 21.00 ile perşembe arası yok). */
export const kayitTurnuvasi = (t) => { const no = Math.floor((t - kayitAcilis(1)) / HAFTA) + 1; return no >= 1 && t < baslama(no) ? no : null; };
/** Son başlayan turnuva (maçları sürüyor ya da bitti). */
export const sonTurnuva = (t) => { const no = Math.floor((t - BAZ) / HAFTA) + 1; return no >= 1 ? no : null; };

/** Geçerli kayıtlar, kura sırasıyla. */
export function katilanlar(no, oyun, kayit) { return Object.entries(kayit?.[no]?.[oyun] ?? {}).filter(([, k]) => k?.b === baslama(no) && k.z < k.b).map(([u]) => u).sort((a, b) => karma(`${no}|${oyun}|${a}`) - karma(`${no}|${oyun}|${b}`)); }
export const macAdi = (no, oyun, r, j) => `${no}-${oyun}-${r}-${j}`;

/** Masayı ortak biçime çevirir: {id, acildi, gelen: [üye], basladi, bitti, kazanan: üye | null (berabere)}. */
function macKaydi(id, m) {
  if (m.olusturma !== undefined) return { id, acildi: m.olusturma, gelen: [m.kurucu, m.katilim?.uye].filter(Boolean), basladi: m.katilim?.zaman, bitti: m.sonuc?.zaman, kazanan: m.sonuc && m.sonuc.kazanan !== 'berabere' ? m.sonuc.kazanan : null, iptal: !!m.iptal };
  const p = Object.entries(m.sonuc?.pay ?? {}).sort((a, b) => b[1] - a[1]); return { id, acildi: m.z, gelen: oturanlar(m).map((x) => x.u), basladi: m.basla?.z, bitti: m.sonuc?.z, kazanan: p.length && p[0][1] > (p[1]?.[1] ?? 0) ? p[0][0] : null, iptal: !!m.iptal };
}
/** Turnuva masalarını maç adına göre toplar. */
export function turnuvaMaclari(masalar, kmasalar) { const g = {}; for (const l of [masalar, kmasalar]) for (const [id, m] of Object.entries(l ?? {})) if (m.tur && m.izin) (g[m.tur] ??= []).push({ ...macKaydi(id, m), izin: [m.izin[0], m.izin[1]].sort().join('|') }); for (const l of Object.values(g)) l.sort((a, b) => a.acildi - b.acildi); return g; }

/**
 * Eleme ağacı: {kisi, iptal, turlar: [[{a, b, ad, son, kazanan, neden, masa, z}]], sampiyon: {u, z} | null}
 * neden: 'mac' oynandı, 'bay' rakipsiz geçti, 'gelmedi' rakibi masaya gelmedi, 'kura' maç oynanmadı.
 */
export function agac(no, oyun, kayit, maclar, t) {
  const kisi = katilanlar(no, oyun, kayit); const bas = baslama(no); if (t < bas) return { kisi, turlar: [], sampiyon: null }; if (kisi.length < EN_AZ_KISI) return { kisi, iptal: true, turlar: [], sampiyon: null };
  const R = Math.ceil(Math.log2(kisi.length)); const bay = 2 ** R - kisi.length; const kuyruk = [...kisi]; const turlar = []; const aralik = (bitisi(no) - bas) / R;
  for (let r = 0; r < R; r++) {
    const son = bas + (r + 1) * aralik; turlar.push(Array.from({ length: 2 ** (R - 1 - r) }, (_, j) => {
      const ad = macAdi(no, oyun, r, j); const m = r ? { a: turlar[r - 1][2 * j].kazanan, b: turlar[r - 1][2 * j + 1].kazanan } : { a: kuyruk.shift(), b: j < bay ? undefined : kuyruk.shift() }; Object.assign(m, { ad, son });
      if (!r && m.b === undefined) return { ...m, kazanan: m.a, neden: 'bay', z: bas }; if (!m.a || !m.b) return m;
      const l = (maclar[ad] ?? []).filter((x) => x.izin === [m.a, m.b].sort().join('|') && !x.iptal && x.gelen.every((u) => u === m.a || u === m.b)); const oyn = l.find((x) => x.kazanan && x.basladi <= son && x.bitti <= son + UZATMA); if (oyn) return { ...m, kazanan: oyn.kazanan, neden: 'mac', masa: oyn.id, z: oyn.bitti };
      const acik = l.filter((x) => !x.bitti).at(-1); m.masa = acik?.id; m.suruyor = !!acik?.basladi; if (t < son || (m.suruyor && acik.basladi <= son && t < son + UZATMA)) return m;
      const bekleyen = [...new Set(l.filter((x) => !x.basladi && x.acildi <= son).flatMap((x) => x.gelen))]; const z = acik?.basladi && acik.basladi <= son ? son + UZATMA : son; if (bekleyen.length === 1) return { ...m, kazanan: bekleyen[0], neden: 'gelmedi', z };
      return { ...m, kazanan: karma(`${ad}|kura`) % 2 ? m.a : m.b, neden: 'kura', z };
    }));
  }
  const f = turlar[R - 1][0]; return { kisi, turlar, sampiyon: f.kazanan ? { u: f.kazanan, z: f.z } : null };
}
/** Bitmiş turnuvaların şampiyonluk ödülleri: [{u, n, z, no, oyun}]. */
export function oduller(kayit, masalar, kmasalar, t) {
  const l = []; const nolar = Object.keys(kayit ?? {}).map(Number).filter((n) => Number.isInteger(n) && n >= 1 && baslama(n) <= t); if (!nolar.length) return l; const m = turnuvaMaclari(masalar, kmasalar);
  for (const no of nolar) for (const oyun of oyunlari(no)) { const a = agac(no, oyun, kayit, m, t); if (a.sampiyon) l.push({ ...a.sampiyon, n: odul(a.kisi.length), no, oyun }); } return l;
}
/** Ödenen giriş coinleri: [{u, z, no, oyun, iade: geri verildiği an | null}]. Dört kişi olmazsa giriş geri verilir. */
export function girisler(kayit, t) { return Object.keys(kayit ?? {}).map(Number).filter((n) => Number.isInteger(n) && n >= 1).flatMap((no) => oyunlari(no).flatMap((oyun) => { const l = katilanlar(no, oyun, kayit); const iade = l.length < EN_AZ_KISI && t >= baslama(no) ? baslama(no) : null; return l.map((u) => ({ u, z: kayit[no][oyun][u].z, no, oyun, iade })); })); }
/** Üyenin şu an oynayabileceği turnuva maçları: [{no, oyun, r, m, R}]. */
export function maclarim(u, kayit, masalar, kmasalar, t) { const no = sonTurnuva(t); if (!no || !u) return []; const g = turnuvaMaclari(masalar, kmasalar); return oyunlari(no).flatMap((oyun) => { const a = agac(no, oyun, kayit, g, t); return a.turlar.flatMap((l, r) => l.filter((m) => m.a && m.b && !m.kazanan && (m.a === u || m.b === u)).map((m) => ({ no, oyun, r, m, R: a.turlar.length }))); }); }
export const turAdi = (r, R) => ['Final', 'Yarı final', 'Çeyrek final', 'Son 16', 'Son 32'][R - 1 - r] ?? `${r + 1}. tur`;
