// Garaj Ligi — rehabilitasyon ve bireysel antrenör (saf). Kayıt yoksa sezon birebir eskisi gibidir. Oyuncunun durumunda tutulur: reh (bu sakatlığı tedavide), cal (çalışmalarının başladığı günler); ikisi de transferle oyuncuyla gider.
import { KULUPLER } from './kadro.js';
import { kisaAd } from './anlatim.js';

/** Bireysel çalışma bu kadar maç günü sürer, sonunda sezon sonuna kadar 1 güç kazandırır. */
export const BIREY_GUN = 4;
/** Bir oyuncu sezonda en çok bu kadar çalışır. */
export const OYUNCU_EN = 2;
/** Antrenör aynı anda bu kadar oyuncu çalıştırır; ikisi aynı gün başlayabilir. */
export const AYNI_ANDA = 2;
/** Kulübün her yarı sezondaki çalışma hakkı. */
export const YARI_HAK = 5;
/** Sezonun son maç günü; çalışma ondan önce bitmeyecekse başlamaz. */
export const SEZON_SON = 46;
const YARI_HAFTA = 17;
/** Sezonda oynanan maç günü sayısı: lig haftaları ve kupa geceleri. */
export const gunSirasi = (s) => s.hafta + (s.kg ?? 0);
export const yariSezon = (s) => (s.hafta < YARI_HAFTA ? 0 : 1);
/** Rehabilitasyonla kısalan maç sayısı. */
export const kisalan = (n) => Math.floor(n / 2);
const kadrodaki = (k, i) => { const o = Number.isInteger(i) ? KULUPLER[k]?.oyuncular[i] : null; return o && !o.gitti ? o : null; };
const surer = (s, g) => gunSirasi(s) - g < BIREY_GUN;
/** Rehabilitasyondaki oyuncunun sırası, yoksa -1. */
export const rehabdaki = (s, k) => s.durum[k].findIndex((d, i) => d.reh && d.sakat > 0 && kadrodaki(k, i));
/** Bireysel antrenörün çalıştırdığı oyuncuların sıraları. */
export const bireydekiler = (s, k) => s.durum[k].flatMap((d, i) => (d.cal?.some((g) => surer(s, g)) && kadrodaki(k, i) ? [i] : []));
/** Günün sıradaki çalışma kaydı: kulüp günde her türden bir kayıt yazabilir, ikinci çalışma 'bireyb' olur. */
export const bireyTuru = (s, k) => (s.destek?.[k]?.gun?.birey ? 'bireyb' : 'birey');
/** Süren çalışmanın bitmesine kalan maç günü. */
export const bireyKalan = (s, k, i) => Math.max(0, ...(s.durum[k][i].cal ?? []).map((g) => BIREY_GUN - (gunSirasi(s) - g)));
/** Biten çalışmaların oyuncuya eklediği güç. */
export const bireyGucu = (s, k, i) => s.durum[k]?.[i]?.cal?.filter((g) => !surer(s, g)).length ?? 0;
/** Kulübün bu yarı sezonda kalan çalışma hakkı. */
export const bireyHakki = (s, k) => YARI_HAK - (s.destek?.[k]?.birey?.[yariSezon(s)] ?? 0);
/** Giden oyuncunun yanında götürdüğü çalışmalar: yarım kalan sayılmaz. */
export const calTasi = (s, d) => (d?.cal ? { cal: d.cal.filter((g) => !surer(s, g)) } : {});

/** Bu oyuncuya rehabilitasyon neden yapılmaz? Yapılırsa null. */
export function rehabEngel(s, k, i) {
  const o = kadrodaki(k, i); if (!o) return 'Oyuncu kadronda değil.'; const d = s.durum[k][i]; if (!d.sakat) return 'Oyuncu sakat değil.'; const r = rehabdaki(s, k);
  if (r === i) return 'Rehabilitasyonu sürüyor.'; if (r >= 0) return `${kisaAd(KULUPLER[k].oyuncular[r].ad)} iyileşip rehabilitasyonu bitmeden başkasına yapılmaz.`;
  if (!kisalan(d.sakat)) return '1 maç sonra dönüyor, daha kısalmaz.'; return s.destek?.[k]?.gun?.rehab ? 'Bugün yaptın; yarın yeniden yapabilirsin.' : null;
}
/** Bu oyuncuyla bireysel çalışma neden başlamaz? Başlarsa null. */
export function bireyEngel(s, k, i, t = bireyTuru(s, k)) {
  const o = kadrodaki(k, i); if (!o) return 'Oyuncu kadronda değil.'; const d = s.durum[k][i]; const b = bireydekiler(s, k);
  if (b.includes(i)) return 'Çalışması sürüyor.'; if (b.length >= AYNI_ANDA) return `${b.map((x) => kisaAd(KULUPLER[k].oyuncular[x].ad)).join(' ya da ')} bitmeden başkası başlayamaz.`; if (gunSirasi(s) + BIREY_GUN > SEZON_SON) return 'Çalışma sezon sonuna yetişmez.'; if (bireyHakki(s, k) < 1) return 'Bu yarı sezonki hakkın bitti.';
  if ((d.cal?.length ?? 0) >= OYUNCU_EN) return `Bir oyuncu sezonda en çok ${OYUNCU_EN} kez çalışır.`; if (d.sakat) return 'Sakat oyuncu çalışamaz.'; return s.destek?.[k]?.gun?.[t] ? `Bugün ${AYNI_ANDA} çalışma başlattın; yenisi yarın.` : null;
}
/** Engeli olmayan harcamayı uygular. d: kulübün destek kaydı. */
export function bireyUygula(s, k, t, i, d) {
  const x = s.durum[k][i]; if (t === 'rehab') { x.sakat -= kisalan(x.sakat); x.reh = 1; return; }
  x.cal = [...(x.cal ?? []), gunSirasi(s)]; const y = yariSezon(s); d.birey = { ...d.birey, [y]: (d.birey?.[y] ?? 0) + 1 };
}
