// Garaj Dövüşü — alıştırma: hiç dövüş oyunu oynamamış birine sekiz adımda oynanışı öğretir. Rakip yalnız adımın gerektirdiğini yapar.
import { TUS, CAN, GUC, RAUND_SURE } from './dovus.js';

const vurdu = (s, h) => s.olay.some((o) => o.ad === 'vurdu' && o.i === 0 && (!h || o.h === h));
/** yazi: ne yapılacak, bitti(s): yapıldı mı, rakip(s): kuklanın tuşları */
export const DERS = [
  { yazi: 'Yön topunu rakibe doğru it ve yaklaş.', bitti: (s) => Math.abs(s.o[0].x - s.o[1].x) < 900 },
  { yazi: 'Yumruk tuşuna bas.', bitti: (s) => vurdu(s) },
  { yazi: 'Yumruk değer değmez bir daha bas. Peş peşe vuruşlar birbirine bağlanır.', bitti: (s) => s.olay.some((o) => o.ad === 'vurdu' && o.i === 0 && o.seri > 1) },
  { yazi: 'Rakip vuracak. Topu ondan uzağa çek ve tut: savunursun.', bitti: (s) => s.olay.some((o) => o.ad === 'savundu' && o.i === 1), rakip: (s) => (Math.abs(s.o[0].x - s.o[1].x) > 1000 ? TUS.SOL : s.k % 80 < 3 ? TUS.YUMRUK : 0) },
  { yazi: 'Şimdi rakip savunuyor, yumruk işlemez. Yanına git, Yumruk ile Tekme’ye birlikte bas: tutup fırlatırsın.', bitti: (s) => vurdu(s, 'tut'), rakip: (s) => (Math.abs(s.o[0].x - s.o[1].x) < 1500 && s.o[0].d === 'vur' ? (s.o[1].x > s.o[0].x ? TUS.SAG : TUS.SOL) : 0) },
  { yazi: 'Topu aşağı çek ve Tekme’ye bas. Çelme rakibi yere düşürür.', bitti: (s) => vurdu(s, 'celme') },
  { yazi: 'Rakip zıplıyor. Yaklaşınca topu aşağı çek ve Yumruk’a bas: aparkat havadakini düşürür.', bitti: (s) => vurdu(s, 'aparkat'), rakip: (s) => (s.k % 95 < 3 ? TUS.YUKARI : 0) },
  { yazi: 'Güç çubuğun doldu. Güç tuşuna bas!', bitti: (s) => s.olay.some((o) => o.ad === 'yereDustu') && s.dersOzel, guc: true },
];
export function dersKur() { return { no: 0, bekle: 0 }; }
/** Her kareden sonra çağrılır; adım bitince kısa bir ara verir. → 'devam' | 'gecti' | 'bitti' */
export function dersAdim(d, s) {
  s.sure = RAUND_SURE; for (const f of s.o) if (f.d === 'dur' || f.can < 300) f.can = CAN; const a = DERS[d.no]; if (s.olay.some((o) => o.ad === 'ozel' && o.i === 0)) s.dersOzel = true; s.o[0].guc = a.guc && !s.dersOzel ? GUC : 0; s.o[1].guc = 0;
  if (d.bekle) { if (--d.bekle) return 'devam'; if (d.no === DERS.length - 1) return 'bitti'; d.no++; return 'gecti'; }
  if (a.guc && s.dersOzel && s.o[0].d === 'dur' && !s.mermi.length && !a.bitti(s)) { d.bekle = 30; return 'tamam'; } if (a.bitti(s)) { d.bekle = 55; return 'tamam'; } return 'devam';
}
export const dersRakip = (d, s) => (d.bekle ? 0 : DERS[d.no].rakip?.(s) ?? 0);
