// Garaj Ligi — para ve transfer (saf): oyuncu değeri, kulüp kasası, dönemler, günün listesi, alım ve satım. Paralar milyon €.
import { KULUPLER, LIG_N, SERBEST, kadroKur, gencYeri } from './kadro.js';
import { zar, karistir, kis } from './ortak.js';
import { yeniKural } from './gorev.js';
import { kisKurali, duzenKurali } from './kis-kural.js';
import { calTasi, gunSirasi } from './birey.js';
import { ALTYAPI_PRIM } from './altyapi.js';

export const GIRIS = 500;
/** Grup sezonuna giriş: ilk sezon ücretsiz. src/platform/coin-mantik.js aynı kuralı uygular. */
export const girisUcreti = (no) => (no === 1 ? 0 : GIRIS);
/** Dönem başına kasaya eklenebilen coin. src/platform/coin-mantik.js'teki LIG_EK aynı olmalı. */
export const EK_SINIR = 5000;
/** Kadroda en çok kaç oyuncu olur? Altyapıdan üç genç gelince sınır da üç artar. */
export const KADRO_SINIR = 32;
export const kadroSinir = () => KADRO_SINIR + gencYeri();
export const COIN_M = 100; // 100 coin = 1 milyon €
const yuvar = (x) => Math.round(x * 10) / 10;
/** Süper Lig kulübünün, bot da olsa, bir dönemde kadrosuna katabileceği oyuncu: listeden, arkadaştan ya da açık artırmadan. İkinci dönem ara transferle başlar ve hak yenilenir. */
export const TRANSFER_HAK = 4;
const yari = (hafta) => (hafta >= DONEM[1].a ? 1 : 0);
/** Kasa yeni kuralda 10 bin €'ya kadar tutulur ki 750 ve 350 binlik primler yuvarlanmasın; önceki günler eskisi gibi. */
const kasaYuvar = (s, x) => (yeniKural(s) ? Math.round(x * 100) / 100 : yuvar(x));
/** a ve b: dönemin ilk ve son haftası (0'dan). eski: ilk sezonun başındaki kısa dönemin son haftası. */
export const DONEM = [{ ad: 'Sezon başı transfer dönemi', a: 0, b: 9, eski: 3 }, { ad: 'Ara transfer dönemi', a: 17, b: 20 }];
/** Açık dönemin sırası; kapalıysa -1. */
export const donem = (s) => DONEM.findIndex((d) => s.hafta >= d.a && s.hafta <= (kisKurali(s) ? d.b : d.eski ?? d.b));
export function deger(o) { const y = o.yas ?? 22; return Math.max(0.1, yuvar(0.25 * Math.exp((o.guc - 60) / 5.6) * (y < 22 ? 1.35 : y < 25 ? 1.2 : y < 29 ? 1 : y < 31 ? 0.8 : y < 33 ? 0.55 : 0.3))); }
export const kadrosu = (k) => KULUPLER[k].oyuncular.filter((o) => !o.gitti);
const enIyi11 = (k) => [...kadrosu(k)].sort((a, b) => b.guc - a.guc || a.i - b.i).slice(0, 11);
export const kulupGucu = (k) => enIyi11(k).reduce((t, o) => t + o.guc, 0) / 11;
export const ilkKasa = (k) => yuvar(3 * Math.exp((kulupGucu(k) - 69) / 5.8));
export const macGeliri = (k) => yuvar(0.25 * Math.exp((kulupGucu(k) - 70) / 9));

const gun = (s) => `${s.tohum}|${s.hafta}|${s.kg ?? 0}`;
export const verebilir = (k, o) => { if (o.bot) return false; const l = kadrosu(k); return l.length > (k < LIG_N ? 20 : 14) && (o.mv !== 'K' || l.filter((x) => x.mv === 'K').length > 2); };
/** Kulübün kalan transfer hakkı; önde olduğu artırmalar da haktan sayılır. Avrupa kulüplerinde ve eski kuralda sınır yoktur; ilk sezonda HAK_AN'dan beri yalnız yeni kuraldan sonraki transferler sayılır (s.hakBas: o günün başındaki transfer sayısı). */
export function transferHakki(s, k) {
  if (k >= LIG_N || !kisKurali(s)) return Infinity; const y = yari(s.hafta); return Math.max(0, TRANSFER_HAK - s.tr.filter((x, n) => x[2] === k && n >= (s.hakYeni ? s.hakBas : s.kur?.bot ?? 0) && yari(x[4]) === y).length - bagli(s, k).n);
}
export const HAK_YOK = `Bu dönemki ${TRANSFER_HAK} transfer hakkın doldu.`;
/** Açık artırmada önde olduğun teklifler: {n: oyuncu sayısı, p: ayrılan para}. */
export const bagli = (s, k) => (s.firsat?.l ?? []).reduce((t, x) => (x.alici === k ? { n: t.n + 1, p: t.p + x.p } : t), { n: 0, p: 0 });
export const bosKasa = (s, k) => kasaYuvar(s, s.kasa[k] - bagli(s, k).p);
/** Günün transfer listesi: her gün 12 oyuncu, rayiç fiyata yakın. [{k, i, ucret}] */
export function pazar(s) {
  if (donem(s) < 0) return []; const r = zar(`${gun(s)}|pazar`); const insan = s.insan ?? [s.kulup]; const l = [];
  const cek = (n, uygun) => { const a = karistir(uygun, r); for (const [k, o] of a) { if (n <= 0) break; if (l.some((x) => x.k === k)) continue; l.push({ k, i: o.i, ucret: yuvar(deger(o) * (0.9 + r() * 0.35)) }); n--; } };
  const taban = (k) => { const T = KULUPLER[k].oyuncular.filter((o) => o.i < KULUPLER[k].taban); return T; }; // liste gün içinde değişmesin diye asıl kadrodan çekilir, sonra gidenler elenir
  const lig = [...Array(LIG_N).keys()].filter((k) => !insan.includes(k)); const avr = KULUPLER.map((_, k) => k).slice(LIG_N, SERBEST);
  const sirali = (k) => [...taban(k)].sort((a, b) => b.guc - a.guc || a.i - b.i);
  cek(3, lig.flatMap((k) => sirali(k).slice(12, 22).map((o) => [k, o]))); cek(4, lig.flatMap((k) => sirali(k).slice(4, 13).map((o) => [k, o]))); cek(12 - l.length, avr.flatMap((k) => sirali(k).slice(6).filter((o) => o.mv !== 'K').map((o) => [k, o])));
  return l.filter(({ k, i }) => !KULUPLER[k].oyuncular[i].gitti && verebilir(k, KULUPLER[k].oyuncular[i]));
}
/** Oyuncunun bugünkü fiyatı: listedeyse liste fiyatı, değilse kulübünün istediği (as oyuncu daha pahalı). */
export function istenen(s, k, i) { const x = pazar(s).find((y) => y.k === k && y.i === i); if (x) return x.ucret; const o = KULUPLER[k].oyuncular[i]; return yuvar(deger(o) * (enIyi11(k).includes(o) ? 1.7 : 1.35)); }
/** Alım neden olmaz? Olursa null. */
export function engel(s, alici, k, i, ucret = istenen(s, k, i)) {
  const o = KULUPLER[k].oyuncular[i]; if (s.firsat?.l.some((x) => x.k === k && x.i === i)) return 'Şu an açık artırmada; Fırsat bölümünden teklif ver.'; if (k === SERBEST) return 'Boştaki oyuncu yalnız açık artırmayla alınır.'; if (donem(s) < 0) return 'Transfer dönemi kapalı.'; if (!o || o.gitti || k === alici) return 'Bu oyuncu artık o kulüpte değil.'; if ((s.insan ?? [s.kulup]).includes(k)) return 'Bu kulübün menajeri var; önce onunla anlaşmalısın.';
  if (o.bot) return 'Bu oyuncu satılık değil.'; if (!verebilir(k, o)) return 'Kulübü kadrosu daraldığı için satmıyor.'; if (transferHakki(s, alici) < 1) return HAK_YOK; if (kadrosu(alici).length + bagli(s, alici).n >= kadroSinir()) return `Kadron dolu: en çok ${kadroSinir()} oyuncu.`; if (bosKasa(s, alici) < ucret) return s.kasa[alici] < ucret ? 'Kasandaki para yetmiyor.' : 'Paranın bir kısmı açık artırmadaki teklifine ayrıldı.'; return null;
}
/** Yeni alınan oyuncu bu kadar maç günü satılamaz; alıp aynı gün kârla satmak olmasın. */
export const YENI_MAC = 3;
/** Oyuncunun satılabilmesine kaç maç günü kaldı? Yeni kuraldan önce gelenler ve kulübün kendi oyuncuları için 0. */
export function yeniKalan(s, k, i) { const g = s.durum[k]?.[i]?.geldi; return g === undefined ? 0 : Math.max(0, g + YENI_MAC - gunSirasi(s)); }
export const yeniYazi = (n) => `Yeni transfer, ${n} maç sonra satılabilir.`;
/** Oyuncuyu taşır: kadro, durum, kasa ve geçmiş birlikte ilerler. */
export function tasi(s, k, i, alici, ucret) {
  const o = KULUPLER[k].oyuncular[i]; const dolu = new Set(kadrosu(alici).map((x) => x.no)); let no = o.no; if (dolu.has(no)) for (no = 2; dolu.has(no); no++);
  const eski = k < LIG_N ? s.durum[k][i] : null; if (k < LIG_N) { s.durum[k][i] = { ...eski, gol: 0, asist: 0, mac: 0, gitti: 1 }; s.kasa[k] = kasaYuvar(s, s.kasa[k] + ucret); }
  if (s.teklif) s.teklif = s.teklif.filter((x) => !(x.k === k && x.i === i)); // giden oyuncuya bekleyen teklifler düşer
  if (alici < LIG_N) { s.durum[alici].push({ ...(eski ? { ...eski, ...calTasi(s, eski), moral: Math.min(100, eski.moral + 10) } : { kond: 92, moral: 70, sakat: 0, ceza: 0, sari: 0, gol: 0, asist: 0, mac: 0 }), ...(duzenKurali(s) ? { geldi: gunSirasi(s), uyum: 0 } : {}) }); s.kasa[alici] = kasaYuvar(s, s.kasa[alici] - ucret); }
  s.tr = [...s.tr, [k, i, alici, no, s.hafta, ucret]]; kadroKur(s.tr, s.alt, s.kur); return KULUPLER[alici].oyuncular.length - 1;
}
export function al(s, alici, k, i) { const ucret = istenen(s, k, i); const e = engel(s, alici, k, i, ucret); if (e) return e; tasi(s, k, i, alici, ucret); return null; }
/** Menajersiz kulüple pazarlık: kulüp o gün istediğinin %85'i ile tamamı arasında gizli bir alt sınır tutar; bir oyuncu için günde bu kadar düşük teklif dinler. */
export const PAZARLIK_HAK = 3;
const razi = (s, k, i, ucret) => yuvar(ucret * (0.85 + zar(`${gun(s)}|razi|${k}|${i}`)() * 0.15));
const pazarlikAdi = (s, alici, k, i) => `${gun(s)}|${alici}|${k}|${i}`;
export const pazarlikHak = (s, alici, k, i) => PAZARLIK_HAK - (s.geri?.[pazarlikAdi(s, alici, k, i)] ?? 0);
export const geriYazi = (k, kalan) => `${KULUPLER[k].ad} teklifini az buldu. ${kalan > 0 ? `Bugün ${kalan} teklif hakkın kaldı.` : 'Bugün başka teklif dinlemez.'}`;
/** İstenen tutarı teklif eder. Kabulde oyuncu o fiyata gelir (kulüp istediğinden fazlasını almaz) ve null döner; olmazsa nedeni döner. */
export function pazarlik(s, alici, k, i, p) {
  const t = yuvar(p); if (!(t >= 0.1 && t <= 500)) return 'Teklif geçersiz.'; const ucret = istenen(s, k, i); const son = Math.min(t, ucret); const e = engel(s, alici, k, i, son); if (e) return e; if (son === ucret) { tasi(s, k, i, alici, ucret); return null; }
  const h = pazarlikHak(s, alici, k, i); if (h < 1) return 'Kulüp bugün başka teklif dinlemiyor. İstediği fiyattan alabilirsin.'; if (son >= razi(s, k, i, ucret)) { tasi(s, k, i, alici, son); return null; }
  (s.geri ??= {})[pazarlikAdi(s, alici, k, i)] = PAZARLIK_HAK - h + 1; return geriYazi(k, h - 1);
}
/** İlk grup sezonu sürerken eklendi: bu günden önceki teklifler eskisi gibi kalır. */
const KRAL_GUN = 2;
/** Gol ve asist krallığının ilk beşi, en az iki gol ya da asistle: [{k, i}]. */
export function krallar(s) {
  if (s.grup && s.no === 1 && s.gun < KRAL_GUN) return []; const l = []; for (const a of ['gol', 'asist']) l.push(...s.durum.flatMap((D, k) => D.map((d, i) => ({ k, i, n: d[a], mac: d.mac, gitti: d.gitti }))).filter((x) => x.n > 1 && !x.gitti).sort((x, y) => y.n - x.n || x.mac - y.mac || x.k - y.k || x.i - y.i).slice(0, 5));
  return l.filter((x, n) => l.findIndex((y) => y.k === x.k && y.i === x.i) === n).map(({ k, i }) => ({ k, i }));
}
/** Krala her gün teklif gelir: değerinin 1,5–2,2 katı, düzeyi en uygun Avrupa kulüplerinden. */
function kralTeklifi(s, k, i) {
  const o = KULUPLER[k].oyuncular[i]; const r = zar(`${gun(s)}|kral|${k}|${i}`); const l = KULUPLER.map((_, j) => j).filter((j) => j >= LIG_N && j !== SERBEST && kadrosu(j).length < kadroSinir()).sort((a, b) => Math.abs(KULUPLER[a].duzey - o.guc) - Math.abs(KULUPLER[b].duzey - o.guc) || a - b).slice(0, 8);
  return l.length ? { k: l[Math.floor(r() * l.length)], ucret: yuvar(deger(o) * (1.5 + r() * 0.7)), kral: 1 } : null;
}
/** Oyuncuna bugün gelen teklif: {k, ucret} ya da null (bugün ilgilenen yok). */
export function teklif(s, k, i) {
  if (donem(s) < 0 || reddedildi(s, k, i) || yeniKalan(s, k, i)) return null; if (krallar(s).some((x) => x.k === k && x.i === i)) return kralTeklifi(s, k, i); const o = KULUPLER[k].oyuncular[i]; const r = zar(`${gun(s)}|teklif|${k}|${i}`); if (r() < 0.25) return null; const insan = s.insan ?? [s.kulup]; const ucret = yuvar(deger(o) * (0.72 + r() * 0.38));
  const l = KULUPLER.map((_, j) => j).filter((j) => j !== k && j !== SERBEST && !insan.includes(j) && kadrosu(j).length + bagli(s, j).n < kadroSinir() && Math.abs(KULUPLER[j].duzey - o.guc + 1) < 5 && (j >= LIG_N || (bosKasa(s, j) >= ucret && transferHakki(s, j) > 0))); return l.length ? { k: l[Math.floor(r() * l.length)], ucret: Math.max(0.1, ucret) } : null;
}
/** Üyeler arası en düşük bedel: değerin %60'ı. Yıldızlar bedavaya el değiştirmesin. */
export const enAzBedel = (o) => Math.max(0.1, Math.ceil(deger(o) * 6) / 10);
export function satEngel(k, i) { const l = kadrosu(k); const o = KULUPLER[k].oyuncular[i]; if (l.length <= 18) return 'En az 18 oyuncun kalmalı.'; if (o.mv === 'K' && l.filter((x) => x.mv === 'K').length <= 2) return 'En az 2 kalecin kalmalı.'; return null; }
/** Kulübün teklifini geri çevirir: oyuncu o gün satılamaz, oto da satmaz. Ertesi gün yeni teklif gelebilir. */
export function teklifRet(s, k, i) { const o = KULUPLER[k].oyuncular[i]; if (!o || o.gitti || !teklif(s, k, i)) return 'Bugün teklif yok.'; (s.red ??= {})[`${k}|${i}`] = gun(s); return null; }
export const reddedildi = (s, k, i) => s.red?.[`${k}|${i}`] === gun(s);
export function sat(s, k, i) { const n = yeniKalan(s, k, i); if (n) return yeniYazi(n); const t = teklif(s, k, i); const e = !t ? 'Bugün teklif yok.' : satEngel(k, i); if (e) return e; tasi(s, k, i, t.k, t.ucret); return null; }
/** Coini kulüp kasasına çevirir; dönem başına sınır var. Eklenen coini döner. */
export function coinEkle(s, k, coin) { const d = donem(s); if (d < 0) return 0; s.ek ??= {}; const a = `${k}|${d}`; const n = kis(coin, 0, EK_SINIR - (s.ek[a] ?? 0)); if (n > 0) { s.ek[a] = (s.ek[a] ?? 0) + n; s.kasa[k] = kasaYuvar(s, s.kasa[k] + n / COIN_M); } return n; }
export const ekKalan = (s, k) => (donem(s) < 0 ? 0 : EK_SINIR - (s.ek?.[`${k}|${donem(s)}`] ?? 0));
/** Bu ilk 11'in altyapı primi: gençlerden biri başladıysa 5, yoksa 0. */
export const gencPrimi = (s, k, on) => (s.alt && on.some((i) => i !== null && KULUPLER[k].oyuncular[i].alt) ? ALTYAPI_PRIM : 0);
export function gencGeliri(s, k, on) { const p = gencPrimi(s, k, on); if (!p) return; gelir(s, k, p); (s.gencPrim ??= {})[k] = (s.gencPrim[k] ?? 0) + 1; }
export function gelir(s, k, m) { s.kasa[k] = kasaYuvar(s, s.kasa[k] + m); }
/** Açık dönemde her maç gününden önce iki bot kulüp günün listesinden oyuncu alır. */
export function botTransfer(s) {
  if (donem(s) < 0) return; const r = zar(`${gun(s)}|bot`); const insan = s.insan ?? [s.kulup]; const bot = karistir([...Array(LIG_N).keys()].filter((k) => !insan.includes(k)), r).slice(0, 2);
  for (const b of bot) { const g = kulupGucu(b); const l = pazar(s).filter((x) => { const o = KULUPLER[x.k].oyuncular[x.i]; return x.ucret <= s.kasa[b] * 0.7 && o.guc >= g - 2 && o.mv !== 'K' && !engel(s, b, x.k, x.i, x.ucret); }).sort((x, y) => KULUPLER[y.k].oyuncular[y.i].guc - KULUPLER[x.k].oyuncular[x.i].guc || x.k - y.k); if (l[0]) tasi(s, l[0].k, l[0].i, b, l[0].ucret); }
}
