// Garaj Ligi — takım kimyası, yaş dengesi ve dünya yıldızı (saf). Etkiler ilk 11'e güç olarak eklenir; her kulüp, bot da olsa, aynı kurala uyar.
import { KULUPLER } from './kadro.js';
import { yerler } from './motor.js';
import { kis } from './ortak.js';
import { kimyaKurali, duzenKurali } from './kis-kural.js';
import { yerPuani } from './dizi.js';

/** İlk grup sezonu sürerken eklendi: bu günden önce oynanan maçlar eski dengeyle aynı kalır. */
export const DENGE_GUN = 2;
export const yeniDenge = (s) => !(s.grup && s.no === 1 && s.gun < DENGE_GUN);
export const YILDIZ_GUC = 84;
export const GENC = 23;
export const TECRUBE = 30;
/** Yaş dengesi için ilk 11'de her iki yaştan da en az bu kadar oyuncu gerekir. */
export const YAS_ES = 2;
/** Bu sayıdan fazla yıldız soyunma odasını gerer. */
export const YILDIZ_ESIK = 4;
const SON = 5;
const BASLANGIC = 0.6; // henüz oynanmamış maçlar bu uyumla sayılır
const YEDEK = 0.4; // yedekte geçen maç da takımla geçmiş sayılır, kadro değiştiren büyük takım çok kaybetmez
/** Dörtten çok yıldızın kimyadan götürdüğü: yıldız başına 1, en çok 3. Eski günlerde yıldız başına 4. */
export const yildizKaybi = (s, cok) => (kimyaKurali(s) ? Math.min(3, cok) : 4 * cok);
/** Kimya puanının güce çevrilişi: [sıfır noktası, güç başına puan]. Yeni kuralda sıradan takım sıfıra yakındır, kötü kurulan güç kaybeder. */
const olcek = (s) => (duzenKurali(s) ? [80, 6] : [70, 12]);
/** Yeni transfer bu kadar maçta takıma alışır; gelmeden önceki maçlar birlikte oynanmış sayılmaz. */
export const ALISMA = SON;
/** Deplasmanda 30 yaş üstü her oyuncunun (en çok dört) kattığı güç. */
const TECRUBE_DIS = 0.15;
const yuvar = (x) => Math.round(x * 100) / 100;

/** Oyuncuların yaş ortalaması; yaşı bilinmeyen sayılmaz, hiçbiri bilinmiyorsa null. */
export function yasOrtalamasi(l) { const y = l.filter((o) => o?.yas).map((o) => o.yas); return y.length ? y.reduce((a, b) => a + b, 0) / y.length : null; }
/** İlk 11'in etkisi. on: oyuncu sıraları (boş yer null). → {kimya 0–100, birlik, yer, moral (0–1), cok, kimyaGuc, genc, tecrube, karma, yildiz: {i, n}|null, toplam} */
export function kadroEtkisi(s, k, on, dizilis = '4-3-3', ev = true) {
  const P = KULUPLER[k].oyuncular; const yr = yerler(dizilis); const l = on.map((i, n) => (i === null ? null : { o: P[i], yer: yr[n], n })).filter(Boolean); if (!l.length) return { kimya: 0, birlik: 0, yer: 0, moral: 0, cok: 0, kimyaGuc: 0, genc: 0, tecrube: 0, karma: 0, yildiz: null, dis: 0, toplam: 0 };
  const ort = (f) => l.reduce((t, x) => t + f(x), 0) / l.length; const son = s.birlik?.[k] ?? []; const yd = kimyaKurali(s) ? YEDEK : 0; const birlik = ort((x) => { const n = son.filter((m) => m.includes(x.o.i)).length; const u = s.durum[k][x.o.i].uyum; if (u !== undefined && duzenKurali(s)) return (n + (Math.min(u, SON) - n) * yd) / SON; return (n + (son.length - n) * yd + (SON - son.length) * BASLANGIC) / SON; }); const yer = ort((x) => (duzenKurali(s) ? yerPuani(x.o, dizilis, x.n) : x.o.mv.includes(x.yer) ? 1 : 0)); const moral = ort((x) => s.durum[k][x.o.i].moral) / 100;
  const parlak = l.filter((x) => x.o.guc >= YILDIZ_GUC).length; const cok = Math.max(0, parlak - YILDIZ_ESIK); const kimya = kis(55 * birlik + 20 * yer + 25 * moral - yildizKaybi(s, cok), 0, 100); const [sifir, bol] = olcek(s); const kimyaGuc = yuvar(kis((kimya - sifir) / bol, -2.5, 2.5));
  const en = l.reduce((a, b) => (b.o.guc > a.o.guc || (b.o.guc === a.o.guc && b.o.i < a.o.i) ? b : a)).o; const oteki = l.length > 1 ? (l.reduce((t, x) => t + x.o.guc, 0) - en.guc) / (l.length - 1) : en.guc; const yildiz = en.guc >= YILDIZ_GUC ? { i: en.i, n: yuvar(kis((en.guc - oteki) * 0.15, 0, 2)) } : null;
  const genc = l.filter((x) => x.o.yas && x.o.yas <= GENC).length; const tecrube = l.filter((x) => x.o.yas >= TECRUBE).length; const karma = genc >= YAS_ES && tecrube >= YAS_ES ? 1 : 0;
  const dis = yuvar(Math.min(4, tecrube) * TECRUBE_DIS); return { kimya, birlik, yer, moral, cok, kimyaGuc, genc, tecrube, karma, yildiz, dis, toplam: yuvar(kimyaGuc + karma + (yildiz?.n ?? 0) + (ev ? 0 : dis)) };
}
/** Maçtan sonra: oynayan 11 hatırlanır, genç takım daha çabuk toparlanır. */
export function birlikYaz(s, k, on) {
  if (!s.durum[k]) return; const l = on.filter((i) => i !== null); (s.birlik ??= {})[k] = [...(s.birlik[k] ?? []), l].slice(-SON); for (const d of s.durum[k]) if (d.uyum < SON) d.uyum++; if (!yeniDenge(s)) return;
  const n = l.filter((i) => { const y = KULUPLER[k].oyuncular[i].yas; return y && y <= GENC; }).length; if (n) for (const d of s.durum[k]) if (!d.gitti && !d.sakat) d.kond = Math.min(100, Math.round((d.kond + Math.min(4, n) * 0.4) * 10) / 10);
}
