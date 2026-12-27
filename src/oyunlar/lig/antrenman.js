// Garaj Ligi — antrenman (saf): her maç gününden önce kulüp bir çalışma yapar. Etkisi yalnız o akşamki maçtadır, sezon boyunca güç birikmez.
// Her kulüp, bot da olsa, aynı kurala uyar.
import { kis } from './ortak.js';

/** huc, sav, orta: o maçta hatlara eklenen güç. kond: çalışmadan sonra bütün sağlam oyunculara eklenen kondisyon. risk: o maçtaki sakatlık çarpanı. */
export const ANTRENMAN = {
  denge: { ad: 'Dengeli', huc: 0.5, sav: 0.5, orta: 0.5, kond: 0, risk: 1, not: 'Bütün hatların biraz güçlenir. Yorgunluğu yok.' },
  dinlen: { ad: 'Dinlenme', huc: 0, sav: 0, orta: 0, kond: 3, risk: 0.9, not: 'Takım 3 kondisyon toplar, sakatlık riski azalır. Güç eklemez.' },
  hucum: { ad: 'Hücum', huc: 1.5, sav: 0, orta: 0, kond: -1, risk: 1.1, not: 'Bu akşam hücumun güçlenir. 1 kondisyon harcar, sakatlık riski biraz artar.' },
  savunma: { ad: 'Savunma', huc: 0, sav: 1.5, orta: 0, kond: -1, risk: 1.1, not: 'Bu akşam savunman güçlenir. 1 kondisyon harcar, sakatlık riski biraz artar.' },
  pas: { ad: 'Pas', huc: 0, sav: 0, orta: 5, kond: -1, risk: 1.1, not: 'Bu akşam topa daha çok sahip olursun. 1 kondisyon harcar, sakatlık riski biraz artar.' },
};
const BOS = { huc: 0, sav: 0, orta: 0, risk: 1 };
/** Çalışmayı yaptırır: oyuncuların kondisyonunu yerinde değiştirir, o maçın etkisini döner. */
export function antrenmanYap(durum, secim) {
  const x = Object.hasOwn(ANTRENMAN, secim) ? ANTRENMAN[secim] : null; if (!x) return BOS;
  if (x.kond) for (const d of durum) if (!d.gitti && !d.sakat) d.kond = Math.round(kis(d.kond + x.kond, 30, 100) * 10) / 10;
  return { huc: x.huc, sav: x.sav, orta: x.orta, risk: x.risk };
}
export const YORGUN = 80;
/** Oto: ilk 11 yorgunsa dinlendirir; değilse güçlü rakibe karşı savunma, zayıf rakibe karşı hücum, denk rakibe karşı dengeli çalıştırır. fark: takımın gücü eksi rakibin gücü. → [çalışma, nedeni] */
export function otoAntrenman(kond, fark) {
  if (kond < YORGUN) return ['dinlen', `İlk 11’in ortalama kondisyonu ${Math.round(kond)}.`];
  if (fark === null) return ['dinlen', 'Bu gece maçın yok.'];
  if (fark <= -4) return ['savunma', 'Rakibin kâğıt üstünde daha güçlü.']; if (fark >= 4) return ['hucum', 'Rakibinden daha güçlüsün.']; return ['denge', 'Güçler birbirine yakın.'];
}
