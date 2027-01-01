// Garaj Ligi — transferde oyuncu arama (saf): bütün kulüplerin oyuncularını ada, mevkiye, yaşa, piyasa değerine, güce ve kulübe göre süzer. Sezonu değiştirmez.
import { KULUPLER, LIG_N, SERBEST } from './kadro.js';
import { deger, pazar, engel, enAzBedel, bosKasa, bagli, kadrosu, kadroSinir, transferHakki, yeniKalan } from './transfer.js';
import { MEVKI_AD } from './mevki.js';

/** Boş süzgeç. yasA/yasU, degA/degU: alt ve üst uç; null farketmez. kulup: '' hepsi, 'lig', 'avrupa' ya da kulüp sırası. */
export const ARA_ILK = { ad: '', mevki: '', yasA: null, yasU: null, degA: null, degU: null, guc: null, kulup: '', alinir: false, sira: 'guc' };
export const SAYFA = 20;
export const SIRA = { guc: 'En güçlü', deger: 'En değerli', ucuz: 'En ucuz', genc: 'En genç' };
/** Hatlar: oyuncunun ayrıntılı yerleri ya da genel harfi uyarsa sayılır. */
export const HAT = { savunma: { ad: 'Savunmanın hepsi', yer: ['SĞB', 'STP', 'SLB'], mv: ['D', 'DO', 'DF'] }, orta: { ad: 'Orta sahanın hepsi', yer: ['DOS', 'MO', 'OK'], mv: ['O', 'DO', 'OF'] }, hucum: { ad: 'Hücumun hepsi', yer: ['SĞK', 'SLK', 'SNT'], mv: ['F', 'OF', 'DF'] } };
/** Ayrıntısı bilinmeyen oyuncunun genel harfi hangi yerlere uyabilir? */
const OLUR = { KL: ['K'], SĞB: ['D', 'DF'], STP: ['D', 'DO'], SLB: ['D', 'DF'], DOS: ['O', 'DO'], MO: ['O', 'DO', 'OF'], OK: ['O', 'OF'], SĞK: ['OF', 'DF', 'F'], SLK: ['OF', 'DF', 'F'], SNT: ['F', 'OF'] };
/** Aramada harf büyüklüğü, aksan ve Türkçe harf farkı kalkar. */
export const duz = (x) => String(x).toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ø/g, 'o').replace(/đ/g, 'd').replace(/ł/g, 'l').replace(/ß/g, 'ss').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
export const suzgecVar = (f) => Object.keys(ARA_ILK).some((a) => a !== 'sira' && f[a] !== ARA_ILK[a]);
/** 2: kesin uyar, 1: genel mevkisi uyar, 0: uymaz. */
const uyar = (o, m) => { if (!m) return 2; const l = o.yer ? o.yer.split(' ') : []; const h = HAT[m]; if (h) return (l.length ? l.some((y) => h.yer.includes(y)) : h.mv.includes(o.mv)) ? 2 : 0; return l.length ? (l.includes(m) ? 2 : 0) : OLUR[m].includes(o.mv) ? (m === 'KL' ? 2 : 1) : 0; };
const aralik = (a, u) => { const [x, y] = [a ?? -Infinity, u ?? Infinity]; return x <= y ? [x, y] : [y, x]; };

/** → {l: [{k, i, ucret}], genel: genel mevkisiyle eşleşen var mı}. ucret: kulübün bugün istediği. */
export function oyuncuAra(s, f) {
  const ben = s.kulup; const bugun = new Map(pazar(s).map((x) => [`${x.k}|${x.i}`, x.ucret])); const insan = s.insan ?? [ben]; const ad = duz(f.ad); const [yA, yU] = aralik(f.yasA, f.yasU); const [dA, dU] = aralik(f.degA, f.degU); const yasVar = f.yasA !== null || f.yasU !== null; const l = []; const para = bosKasa(s, ben); const yerim = transferHakki(s, ben) > 0 && kadrosu(ben).length + bagli(s, ben).n < kadroSinir();
  for (let k = 0; k < SERBEST; k++) {
    if (k === ben || (f.kulup === 'lig' && k >= LIG_N) || (f.kulup === 'avrupa' && k < LIG_N) || (/^\d+$/.test(f.kulup) && k !== Number(f.kulup))) continue;
    const kad = kadrosu(k); const as = new Set([...kad].sort((a, b) => b.guc - a.guc || a.i - b.i).slice(0, 11)); const kulupAd = duz(KULUPLER[k].ad);
    for (const o of kad) {
      if (o.bot) continue; if (yasVar && !(o.yas >= yA && o.yas <= yU)) continue; if (f.guc !== null && o.guc < f.guc) continue; const d = deger(o); if (d < dA || d > dU) continue; const u = uyar(o, f.mevki); if (!u) continue; if (ad && !duz(o.ad).includes(ad) && !kulupAd.includes(ad)) continue;
      const ucret = bugun.get(`${k}|${o.i}`) ?? Math.round(d * (as.has(o) ? 1.7 : 1.35) * 10) / 10; if (f.alinir && (insan.includes(k) ? !yerim || para < enAzBedel(o) || yeniKalan(s, k, o.i) : engel(s, ben, k, o.i, ucret))) continue; l.push({ k, i: o.i, ucret, u, d, g: o.guc, y: o.yas ?? 99 });
    }
  }
  const S = { guc: (a, b) => b.g - a.g, deger: (a, b) => b.d - a.d, ucuz: (a, b) => a.ucret - b.ucret, genc: (a, b) => a.y - b.y }[f.sira]; l.sort((a, b) => b.u - a.u || S(a, b) || b.g - a.g || a.k - b.k || a.i - b.i);
  return { l: l.map(({ k, i, ucret }) => ({ k, i, ucret })), genel: l.some((x) => x.u === 1) };
}
export const MEVKI_SEC = Object.entries(MEVKI_AD);
