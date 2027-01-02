// Garaj Ligi — sezon (saf): fikstür, haftanın oynanması, puan durumu, yorgunluk, sakatlık ve cezalar.
import { KULUPLER, LIG_N, kadroKur } from './kadro.js';
import { SUPER_LIG } from './gercek-fikstur.js';
import { kupaKur, katilanlar, geceMaclari, penaltilar, kazanan, hizliSkor, kupaMaci, KUPA, KUPA_HAFTA, GECE_SAYISI, LIG_GECE } from './kupa.js';
import { tkKur, tkTuru, tkMaclari, tkMaci, tkSampiyonu, TK_FINAL, TK_PRIM } from './turkiye.js';
import { ilkKasa, macGeliri, gelir, gencGeliri, botTransfer } from './transfer.js';
import { firsatAc, firsatKapat } from './firsat.js';
import { GERCEK } from './gercek.js';
import { zar, karma, kis } from './ortak.js';
import { DIZILIS, yerler, yerGucu, macOyna, TARZ, VARSAYILAN, HAKEM } from './motor.js';
import { tesisi, uzaklik } from './tesis.js';
import { tribunDurumu } from './koreografi.js';
import { bireyGucu } from './birey.js';
import { gencBasamagi } from './genc-gelisim.js';
import { baskiEki, baskiTopla, primMorali, destekGunu, primBitti, hocaGucu, HOCA_GUC, sahaliCalisma, sahaBasamagi, grupDeplasman } from './tribun.js';
import { kadroEtkisi, birlikYaz, yeniDenge } from './kimya.js';
import { yanDuzen } from './dizi.js';
import { girisEtkisi } from './giris-serisi.js';
import { antrenmanYap, otoAntrenman } from './antrenman.js';
import { antrenmanlarYap } from './uc-antrenman.js';
import { gorevli, yeniKural } from './gorev.js';
import { kisKurali, duzenKurali, KULVAR, sariCezasi, kulvarda, disla, elPayi, EL_GUC, FORM_HAFTA } from './kis-kural.js';
import { formGunu } from './form.js';

export const N = LIG_N;
export const HAFTA = (N - 1) * 2;

/** Gerçek 2026-27 Süper Lig fikstürü: [hafta][{e, d}] */
export const FIKSTUR = SUPER_LIG.map((h) => h.split(' ').map((m) => { const [e, d] = m.split('-').map((id) => KULUPLER.findIndex((k) => k.id === id)); return { e, d }; }));

const ilk11Gucu = (k) => { const x = enIyi(k, k.oyuncular.map(bosDurum), '4-3-3'); return x.on.reduce((t, i, s) => t + yerGucu(k.oyuncular[i], yerler('4-3-3')[s]), 0) / 11; };
const bosDurum = () => ({ kond: 100, moral: 60, sakat: 0, ceza: 0, sari: 0, gol: 0, asist: 0, mac: 0 });
export const oynar = (d) => !d.sakat && !d.ceza && !d.gitti;

/** Verilen dizilişe en uygun 11 ve 9 yedek. */
export function enIyi(k, durum, dizilis) { const on = enIyiOn(k, durum, dizilis); return { on, yedek: yedekler(k, durum, on) }; }
/** Otomatik kurulan 11'de herkesi kendi yanına dizer (sağ bek sağa); eski günlerde dokunmaz. */
export const yanli = (s, k, on, dizilis) => (duzenKurali(s) ? yanDuzen(KULUPLER[k], on, dizilis) : on);
/** Yalnız ilk 11: her adımda en yüksek puanlı oyuncu-yer eşi; eşitlikte önce küçük yer, sonra küçük oyuncu numarası. Aynı mevkinin yerleri aynı sıralamayı paylaşır. */
export function enIyiOn(k, durum, dizilis) {
  const yer = yerler(dizilis); const on = Array(11).fill(null); const alindi = new Set(); const uygun = k.oyuncular.filter((o) => oynar(durum[o.i])); const T = {}; yer.forEach((y, n) => { (T[y] ??= { yer: [], l: null, n: 0 }).yer.push(n); });
  for (const y of Object.keys(T)) T[y].l = uygun.map((o) => [yerGucu(o, y) - (100 - durum[o.i].kond) * 0.24 + (o.mv[0] === y ? 0.5 : 0), o.i]).sort((p, q) => q[0] - p[0] || p[1] - q[1]);
  const H = Object.values(T); for (;;) {
    let en = null; for (const t of H) { if (!t.yer.length) continue; while (t.n < t.l.length && alindi.has(t.l[t.n][1])) t.n++; const x = t.l[t.n]; if (x && (!en || x[0] > en.p || (x[0] === en.p && t.yer[0] < en.t.yer[0]))) en = { p: x[0], i: x[1], t }; }
    if (!en) return on; on[en.t.yer.shift()] = en.i; alindi.add(en.i);
  }
}
export function yedekler(k, durum, on) {
  const l = k.oyuncular.filter((o) => oynar(durum[o.i]) && !on.includes(o.i)).sort((a, b) => b.guc - a.guc); const kal = l.find((o) => o.mv === 'K');
  return [...(kal ? [kal] : []), ...l.filter((o) => o.mv !== 'K')].slice(0, 9).map((o) => o.i);
}
/** Seçilen 11'de oynayamayan varsa yerini doldurur. */
export function duzelt(k, durum, dizilis, on) {
  const yer = yerler(dizilis); const y = on.map((i) => (i !== null && oynar(durum[i]) ? i : null));
  y.forEach((i, s) => { if (i !== null) return; const a = k.oyuncular.filter((o) => oynar(durum[o.i]) && !y.includes(o.i)).sort((p, q) => yerGucu(q, yer[s]) - yerGucu(p, yer[s]))[0]; y[s] = a ? a.i : null; });
  return y;
}

const GUC = KULUPLER.map(ilk11Gucu);
const SIRALI = KULUPLER.slice(0, N).map((k, i) => ({ i, g: GUC[i] })).sort((a, b) => b.g - a.g);
/** Kulübün ilk 11 gücü ve sezon hedefi (en az kaçıncı bitirmeli). */
export const KULUP_BILGI = KULUPLER.slice(0, N).map((_, i) => { const s = SIRALI.findIndex((x) => x.i === i); return { guc: Math.round(SIRALI[s].g), sira: s + 1, hedef: s < 1 ? 1 : s < 3 ? 3 : s < 4 ? 4 : s < 8 ? 8 : s < 13 ? 12 : 15 }; });
/** Hocanın bu kulüpteki gücü: kadrosu en güçlü takımdan ne kadar gerideyse hoca o kadar çok fark eder. */
export const hocaKati = (s, k) => (yeniDenge(s) && k < N ? Math.round((HOCA_GUC + 0.2 * (KULUP_BILGI[SIRALI[0].i].guc - KULUP_BILGI[k].guc)) * 10) / 10 : HOCA_GUC);
/** Oyuncunun gücüne eklenenler: hocası, ilk 11'in kimya, yaş, yıldız etkisi ve menajerin giriş serisi ve elle yönetimi. */
export function gucEki(s, k, on, dizilis, ev) { const e = k < N && yeniDenge(s) ? kadroEtkisi(s, k, on, dizilis, ev).toplam : 0; const h = hocaKati(s, k); const seri = girisEtkisi(s, k).guc + EL_GUC * elPayi(s, k); return (o) => hocaGucu(s, k, o, h) + bireyGucu(s, k, o.i) + e + seri; }
export const hedefYazi = (h) => (h === 1 ? 'Şampiyon ol' : h === 15 ? 'Ligde kal (ilk 15)' : `İlk ${h}'${{ 3: 'te', 4: 'te', 8: 'de', 12: 'de' }[h]} bitir`);

/** Biten sezonun gelecek sezona kalan sırası: 18 kulüp ve sonda, varsa, Türkiye Kupası şampiyonu. */
export const sezonSirasi = (s) => { const w = tkSampiyonu(s.tk); return [...puanDurumu(s.sonuc).map((x) => x.k), ...(w === null ? [] : [w])]; };
/** Yeni sezon. onceki: bir önceki sezonun sezonSirasi (kupa hakkı kulüpte kalır). */
export function yeniSezon(kulup, tohum, no = 1, onceki = null) {
  kadroKur([]); const durum = KULUPLER.slice(0, N).map((k) => { const [, o, p] = GERCEK.puan[k.id]; return k.oyuncular.map(() => ({ ...bosDurum(), moral: Math.round(46 + (p / o) * 9) })); }); // moral gerçek ligdeki puanla başlar
  const s = { v: 3, no, kulup, tohum, hafta: 0, kg: 0, sonuc: [], durum, kasa: durum.map((_, k) => ilkKasa(k)), tr: [], ek: {}, kupa: kupaKur(tohum, katilanlar(onceki)), taktik: { ...VARSAYILAN, dizilis: '4-3-3' }, on: null, sonMac: null, ilkMac: null };
  s.tk = tkKur(tohum, SIRALI.map((x) => x.i), Object.values(s.kupa).flatMap((K) => Object.values(K.yer)));
  kurIlerle(s); if (kulup >= 0) s.on = enIyi(KULUPLER[kulup], durum[kulup], s.taktik.dizilis).on; firsatAc(s); return s;
}
/** Kadroların kış kuralına göre durumu (s.kur) ilerler: Avrupa kulüplerinin boşalan yeri dolmaya başlar, form haftası gelince oyuncuların gerçek formu okunur. gun: formun okunacağı gün, YYYY-AA-GG; verilmezse en yeni kayıt. */
export function kurIlerle(s, gun = null) {
  if (!kisKurali(s)) return; const kur = { bot: s.tr.length, form: null, h: 0, ...s.kur }; const h = FORM_HAFTA.filter((x) => s.hafta >= x).at(-1) ?? 0;
  if (h > kur.h) { const f = formGunu(gun); if (f) { kur.h = h; kur.form = f; } } const yas = gencBasamagi(s); if (yas) kur.yas = yas; s.kur = kur; kadroKur(s.tr, s.alt, s.kur);
}
/** Kayıtlı deneme sezonunu açar. Uydurma fikstürle başlamış eski kayıtlar açılmaz. */
export function tamamla(s) { if (s?.v !== 3) return null; kadroKur(s.tr, s.alt, s.kur); kurIlerle(s); firsatAc(s); return s; }
/** Sırada kupa gecesi mi var? */
export const kupaSirasi = (s) => s.kg < GECE_SAYISI && s.hafta >= KUPA_HAFTA[s.kg];
export const sezonBitti = (s) => s.hafta >= HAFTA;

/** Bot menajerin haftalık taktiği: kulübün alışkanlığı, rakibin gücü ve biraz değişiklik. */
export function botTaktik(s, ben, rakip, ev) {
  const r = zar(`${s.tohum}|bot|${s.hafta}|${ben}`); const h = karma(KULUPLER[ben].id); const fark = GUC[ben] - GUC[rakip] + (ev ? 1.5 : -1.5); const T = Object.keys(TARZ);
  const diz = fark > 4 ? ['4-3-3', '4-2-3-1', '3-4-3'] : fark < -4 ? ['5-3-2', '4-2-3-1', '5-4-1'] : ['4-4-2', '4-2-3-1', '4-3-3', '3-5-2'];
  return { dizilis: r() < 0.65 ? diz[h % diz.length] : diz[Math.floor(r() * diz.length)], tarz: r() < 0.55 ? (fark < -5 ? 'kontra' : T[h % T.length]) : T[Math.floor(r() * T.length)],
    baski: Math.round(kis(50 + fark * 2.5 + (r() - 0.5) * 40, 10, 90)), tempo: Math.round(kis(50 + fark * 2 + (r() - 0.5) * 40, 10, 90)),
    cizgi: fark < -4 ? (r() < 0.7 ? 'geri' : 'orta') : fark > 4 ? (r() < 0.6 ? 'on' : 'orta') : 'orta', markaj: r() < 0.3 ? 'adam' : 'alan', sertlik: ['yumusak', 'normal', 'normal', 'sert'][Math.floor(r() * 4)] };
}
const kur = (s, k, durum, on, yedek, t, ev) => { const yer = yerler(t.dizilis); const prim = primMorali(s, k); const dinc = girisEtkisi(s, k).kond; const ekle = gucEki(s, k, on, t.dizilis, ev); const al = (i) => { const o = KULUPLER[k].oyuncular[i]; const hoca = ekle(o); return { o, kond: dinc ? Math.min(100, durum[i].kond + dinc) : durum[i].kond, moral: durum[i].moral + prim, ...(hoca ? { hoca } : {}) }; }; return { t, on: on.map((i, n) => (i === null ? null : { ...al(i), yer: yer[n] })).filter(Boolean), yedek: yedek.map(al) }; };
const durumu = (s, k, kul = 'lig') => (k < N ? kulvarda(s, s.durum[k], kul) : KULUPLER[k].oyuncular.map((o) => ({ ...bosDurum(), kond: 93, gitti: o.gitti })));
/** Kulübün bugünkü maçının kulvarı; aynı gece iki maçı varsa ilkininki (Avrupa). */
export const gunKulvari = (s, k) => (!kupaSirasi(s) ? 'lig' : kupaMaci(s.kupa, k, s.kg) ? 'avr' : tkMaci(s.tk, k, tkTuru(s.kg)) ? 'tk' : 'lig');
/** Kulübün oyuncularının bugünkü maça göre durumu: ceza, o maçın kulvarındaki cezadır. */
export const gunDurumu = (s, k) => (kisKurali(s) ? kulvarda(s, s.durum[k], gunKulvari(s, k)) : s.durum[k]);
/** kul: maçın kulvarı ('lig', 'avr', 'tk'). ikinci: kulübün aynı geceki ikinci maçı; menajerin kupa kadrosu, yoksa otoda o anki en dinç 11, o da yoksa ilk maçın kadrosu çıkar. */
export function taraf(s, k, rakip, ev, ikinci = false, kul = 'lig') {
  const ant = s.ant?.[k]; const ek = yeniKural(s) ? { gorevli: (g, l) => gorevli(s, k, g, l) } : {}; const D = durumu(s, k, kul); const m = s.menajer?.[k] ?? (k === s.kulup ? s : null);
  if (m) { const E = disla(D, m.disi); const d = m.taktik.dizilis; const ilk = !ikinci ? m.on : m.on2 ?? (m.donus ? yanli(s, k, enIyiOn(KULUPLER[k], E, d), d) : m.on); const on = duzelt(KULUPLER[k], D, d, m.disi?.length ? duzelt(KULUPLER[k], E, d, ilk) : ilk); return { ...kur(s, k, D, on, yedekler(KULUPLER[k], E, on), m.taktik, ev), ...ek, ant, on11: on, el: elPayi(s, k) }; }
  const t = botTaktik(s, k, rakip, ev); const x = enIyi(KULUPLER[k], D, t.dizilis); const { yedek } = x; const on = yanli(s, k, x.on, t.dizilis); return { ...kur(s, k, D, on, yedek, t, ev), ...ek, ant, on11: on };
}
/** Kulübün iç sahadaki tribün baskısı 0–1: stat büyüklüğü ve son 5 maçı; coinle yapılan destek bunu 1'in üstüne de çıkarabilir. */
export function evBaskisi(s, k) {
  const son = s.sonuc.slice(-5).flatMap((h) => h.filter(([e, d]) => e === k || d === k).map(([e, , x, y]) => (x === y ? 1 : (x > y) === (e === k) ? 3 : 0))); const form = son.length ? son.reduce((a, b) => a + b, 0) / (son.length * 3) : 0.5;
  return baskiTopla(kis(0.72 * Math.log(tesisi(KULUPLER[k]).kap / 4000) / Math.log(13.4) + 0.28 * form, 0, 1), baskiEki(s, k));
}
/** Ev sahibi etkisi: {atm: tribün baskısı, km, yol: deplasman takımının kondisyon kaybı}. */
export function sahaEtkisi(s, m) {
  const km = uzaklik(KULUPLER[m.e], KULUPLER[m.d]); const dep = grupDeplasman(s, m.d); const ev = evBaskisi(s, m.e); return { atm: dep ? kis(ev - dep, 0, ev) : ev, km, yol: Math.round(kis(km / 260, 0, 5) * 10) / 10 };
}
export const macHakemi = (s, m) => HAKEM[karma(`${s.tohum}|hakem|${s.hafta}|${m.e}`) % 3];

/** Maç puanı 40–99; Garaj'daki kart puanıyla aynı kurallar, eşitliği bozan küçük bir payla. */
export function macPuani(x, i, j, dk, mv, pay) {
  const [at, ye] = [x.skor[i], x.skor[1 - i]]; const say = (f) => x.olay.filter((o) => o.t === i && f(o)).length; let p = 60 + (dk / 90) * 8 + (at > ye ? 5 : at === ye ? 2 : 0) + say((o) => o.o === j && (o.tur === 'gol' || o.tur === 'penalti')) * 9 + say((o) => o.tur === 'gol' && o.o2 === j) * 5 - say((o) => o.o === j && o.tur === 'sari') * 3 - say((o) => o.o === j && (o.tur === 'ikinci' || o.tur === 'kirmizi')) * 12;
  if (mv[0] === 'K' || mv[0] === 'D') p += ye === 0 && dk >= 60 ? (mv === 'K' ? 12 : 8) : -Math.min(8, ye * 2) * (dk / 90); return kis(p + pay * 4, 40, 99);
}
/** Haftanın 11'i, Garaj'daki gibi 4-4-2: [[kulüp, oyuncu, puan]]. Kanatlar hem orta sahada hem forvette sayılır. */
export function haftaninOnbiri(aday) { const l = [...aday].sort((a, b) => b.p - a.p || a.k - b.k || a.i - b.i); const al = new Set(); return [['K', 1], ['D', 4], ['O', 4], ['F', 2]].flatMap(([m, n]) => l.filter((x) => x.mv.includes(m) && !al.has(x)).slice(0, n).map((x) => { al.add(x); return [x.k, x.i, Math.round(x.p)]; })); }

/** 90 dakikanın oyuncudan götürdüğü kondisyon. */
const yorgunluk = (oy, t) => (oy.mv === 'K' ? 3 : 14 + (t.baski - 50) * 0.06 + (t.tempo - 50) * 0.04 + Math.max(0, (oy.yas ?? 22) - 30) * 0.6);
/** Bir günlük toparlanma. */
const toparla = (x) => Math.round(kis(x + 9 + (100 - x) * 0.09, 30, 100) * 10) / 10;
/** Bir maçın kulübe etkisi: goller, kartlar, sakatlık, yorgunluk, moral. Kupada gol ayrı yazılır; kartlar kulvarında (kul) birikir, cezası yalnız o kulvarda çekilir. tk: Türkiye Kupası maçı. yorgun: aynı gece bir maçı daha var, toparlanma ondan sonra. */
function etkile(s, k, i, x, t, lig, aday, { tk = false, yorgun = false } = {}) {
  const kis_ = kisKurali(s); const kul = lig ? 'lig' : tk ? 'tk' : 'avr'; const [C, Y] = KULVAR[kis_ ? kul : 'lig'];
  const D = s.durum[k]; const an = `${s.tohum}|${s.hafta}${lig ? '' : `|k${s.kg}${tk ? 't' : ''}`}|${k}`; const puan = Math.sign(x.skor[i] - x.skor[1 - i]); const cezali = new Set(D.flatMap((o, j) => (o[C] ? [j] : []))); const G = lig ? 'gol' : 'kgol';
  for (const o of x.olay) if (o.t === i) { const d = D[o.o]; if (o.tur === 'gol' || o.tur === 'penalti') { d[G] = (d[G] ?? 0) + 1; if (o.o2 != null && lig) D[o.o2].asist++; } if (o.tur === 'sari' && (lig || kis_)) { d[Y] = (d[Y] ?? 0) + 1; if (sariCezasi(kul, d[Y])) d[C] = 1; } if (o.tur === 'ikinci') d[C] = 1; if (o.tur === 'kirmizi') d[C] = 2; if (o.tur === 'sakat') { d.sakat = 2 + karma(`${an}|${o.o}`) % 5; delete d.reh; } }
  const yeniCeza = new Set(x.olay.filter((o) => o.t === i && ['sari', 'ikinci', 'kirmizi', 'sakat'].includes(o.tur)).map((o) => o.o));
  D.forEach((o, j) => {
    if (o.gitti) return; const dk = x.sure[i][j] ?? 0; const oy = KULUPLER[k].oyuncular[j]; if (aday && dk >= 30) aday.push({ k, i: j, mv: oy.mv, p: macPuani(x, i, j, dk, oy.mv, zar(`${s.tohum}|puan|${s.hafta}|${k}|${j}`)()) });
    if (dk) { if (lig) o.mac++; o.kond -= dk / 90 * yorgunluk(oy, t); o.moral += puan * 5 + 1; } else o.moral += kis_ ? Math.max(0, puan) * 2 : puan * 2 - (o.sakat ? 0 : 1); // yedekte oturmak moral bozmaz
    if (cezali.has(j) && o[C]) o[C]--; if (o.sakat && !yeniCeza.has(j)) o.sakat--;
    o.kond = yorgun ? Math.max(30, o.kond) : toparla(o.kond); o.moral = Math.round(kis(o.moral + (55 - o.moral) * 0.06, 5, 100));
  });
}
/** Kulübün bu gece hem Avrupa hem Türkiye Kupası maçı varsa kupa maçı {e, d}, yoksa null. */
export const ikiMac = (s, k) => (k >= 0 && kupaSirasi(s) && kupaMaci(s.kupa, k, s.kg) ? tkMaci(s.tk, k, tkTuru(s.kg)) : null);
/** Bakan kulübün, Avrupa maçını bugünkü 11'iyle 90 dakika oynadıktan sonra beklenen durumu. */
export const tahminiDurum = (s) => kulvarda(s, s.durum[s.kulup], 'tk').map((d, i) => (s.on.includes(i) ? { ...d, kond: Math.max(30, Math.round((d.kond - yorgunluk(KULUPLER[s.kulup].oyuncular[i], s.taktik)) * 10) / 10) } : d));
/** Bakan kulübün kupa maçına çıkması beklenen 11'i. */
export const kupaOn = (s) => (s.on2 ? duzelt(KULUPLER[s.kulup], kulvarda(s, s.durum[s.kulup], 'tk'), s.taktik.dizilis, s.on2) : s.donus ? yanli(s, s.kulup, enIyiOn(KULUPLER[s.kulup], disla(tahminiDurum(s), s.disi), s.taktik.dizilis), s.taktik.dizilis) : [...s.on]);
/** Verilen 11'in dışında kalanlardan en iyi 11; yetmeyen yeri as oyuncu doldurur. */
export function yedekOn(s, k, dizilis, on) { const D = kulvarda(s, s.durum[k], 'tk'); return yanli(s, k, duzelt(KULUPLER[k], D, dizilis, enIyiOn(KULUPLER[k], D.map((d, i) => (on.includes(i) ? { ...d, gitti: true } : d)), dizilis)), dizilis); }
const macOzeti = (m, x, A, B, hakem, ek) => ({ e: m.e, d: m.d, ...x, sure: undefined, hakem: hakem.ad, t: [A.t, B.t], on: [A.on11, B.on11], ...ek });
/** İlk 11'lerin kaptanları: [ev, deplasman] oyuncu sırası. */
const kaptanlar = (s, m, A, B) => [[m.e, A], [m.d, B]].map(([k, x]) => gorevli(s, k, 'kaptan', x.on.map((y) => y.o)));
/** Lig maçından kasaya giren sonuç primi (milyon €), maç gelirine eklenir. */
export const LIG_PRIM = { g: 3, b: 0.75, m: 0.35 };
/** Bugünkü çalışmada bakılan oyuncular: kulübün en güçlü, oynayabilen 11'i. */
const as11 = (s, k) => KULUPLER[k].oyuncular.filter((o) => oynar(s.durum[k][o.i])).sort((a, b) => b.guc - a.guc || a.i - b.i).slice(0, 11);
/** Kulübün bugünkü rakibi; maçı yoksa null. */
export const rakibi = (s, k) => { if (kupaSirasi(s)) { const m = kupaMaci(s.kupa, k, s.kg) ?? tkMaci(s.tk, k, tkTuru(s.kg)); return m ? (m.e === k ? m.d : m.e) : null; } const m = FIKSTUR[s.hafta]?.find((x) => x.e === k || x.d === k); return m ? (m.e === k ? m.d : m.e) : null; };
/** Oto seçilince kulübün bugün yapacağı çalışma ve nedeni: [çalışma, neden]. */
export function otoCalisma(s, k) { const l = as11(s, k); const r = rakibi(s, k); return otoAntrenman(l.reduce((t, o) => t + s.durum[k][o.i].kond, 0) / (l.length || 1), r === null ? null : GUC[k] - GUC[r]); }
/** Maçtan önce bütün kulüpler antrenman yapar; seçimi olmayan ve botlar oto çalışır. Etkisi s.ant'ta yalnız o gün durur. */
function antrenmanGunu(s) { s.ant = Array.from({ length: N }, (_, k) => { const x = s.menajer?.[k]?.calisma ?? (k === s.kulup ? s.calisma : null); const gelen = s.menajer?.[k]?.ant; const e = gelen ? antrenmanlarYap(s.durum[k], gelen) : antrenmanYap(s.durum[k], x && x !== 'oto' ? x : otoCalisma(s, k)[0]); const n = sahaBasamagi(s, k); if (n) for (const d of s.durum[k]) if (!d.gitti && !d.sakat) d.kond = Math.min(100, Math.round((d.kond + n) * 10) / 10); return sahaliCalisma(s, k, e); }); }
/** Maçın özet anahtarı: lig haftası, Avrupa gecesi ya da Türkiye Kupası turu ve ev sahibi. */
export const ozetAdi = (m) => `${m.gece === undefined ? `h${m.hafta}` : `${m.kupa === 'tk' ? 't' : 'k'}${m.gece}`}-${m.e}`;
const OZET_TUR = new Set(['gol', 'penalti', 'sari', 'ikinci', 'kirmizi', 'sakat', 'degis']);
/** Fikstürde gösterilecek özet: önemli olaylar [dk, taraf, tür, oyuncu, öteki oyuncu, duran top?] ve istatistik. */
const ozetle = (s, m, x) => { (s.ozet ??= {})[ozetAdi(m)] = { o: x.olay.filter((y) => OZET_TUR.has(y.tur)).map((y) => [y.dk, y.t, y.tur, y.o, y.o2 ?? null, ...(y.n ? [y.n] : [])]), sut: x.sut, isabet: x.isabet, topa: x.topa }; };
/** Bu haftayı oynatır, durumu ilerletir; s.kulup'ün maçını döner. Grupta (s.grup) her telefon aynı maçları hesaplar. */
export function haftaOyna(s) {
  kadroKur(s.tr, s.alt, s.kur); firsatKapat(s); botTransfer(s); antrenmanGunu(s); const hafta = []; const M = []; let benim = null;
  for (const m of FIKSTUR[s.hafta]) {
    const A = taraf(s, m.e, m.d, true); const B = taraf(s, m.d, m.e, false); const bizim = m.e === s.kulup || m.d === s.kulup; const hakem = macHakemi(s, m);
    const x = macOyna(A, B, `${s.tohum}|${s.hafta}|${m.e}-${m.d}`, { hakem, ayrinti: bizim || !!s.grup, saha: sahaEtkisi(s, m), denge: yeniDenge(s) }); hafta.push([m.e, m.d, ...x.skor]); // grupta her telefon aynı maçı hesaplar, ayrıntı hep açık
    ozetle(s, { hafta: s.hafta, e: m.e }, x);
    (s.sonT ??= {})[m.e] = A.t; s.sonT[m.d] = B.t; if (bizim) benim = macOzeti(m, x, A, B, hakem, { h: s.hafta, kap: kaptanlar(s, m, A, B), trb: tribunDurumu(s, m.e, evBaskisi(s, m.e)) }); M.push({ m, x, t: [A.t, B.t], on: [A.on11, B.on11] });
  }
  const aday = []; for (const { m, x, t, on } of M) [m.e, m.d].forEach((k, i) => { etkile(s, k, i, x, t[i], true, aday); gencGeliri(s, k, on[i]); const g = macGeliri(k); gelir(s, k, g * 0.5 + (i ? 0 : g) + (x.skor[i] > x.skor[1 - i] ? 0.3 : 0)); if (yeniKural(s)) gelir(s, k, LIG_PRIM[['m', 'b', 'g'][Math.sign(x.skor[i] - x.skor[1 - i]) + 1]]); });
  s.onbir = haftaninOnbiri(aday); for (const [k, i] of s.onbir) s.durum[k][i].moral = Math.min(100, s.durum[k][i].moral + 8);
  for (const { m, on } of M) { birlikYaz(s, m.e, on[0]); birlikYaz(s, m.d, on[1]); }
  destekGunu(s, FIKSTUR[s.hafta].map((m) => [m.e, m.d])); s.sonuc.push(hafta); s.sonMac = benim; s.ilkMac = null; s.hafta++; if (!s.grup) kurIlerle(s); firsatAc(s); return benim;
}
/** Kupa gecesi primi (milyon €): lig aşamasında galibiyet, beraberlik; sonra her tur. */
export const kupaPrimi = (c, gece, sonuc) => Math.round(KUPA[c].carpan * (gece < LIG_GECE ? { g: 1, b: 0.35, m: 0 }[sonuc] : sonuc === 'g' ? [1, 2, 4, 6, 10][gece - LIG_GECE] : 0) * 10) / 10;
/** Kupa gecesini oynatır: üç Avrupa kupasının ve varsa Türkiye Kupası turunun bütün maçları. s.kulup'ün gecedeki ilk maçını döner, yoksa null; iki maçı varsa s.ilkMac Avrupa, s.sonMac Türkiye Kupası maçıdır. */
export function kupaOyna(s) {
  kadroKur(s.tr, s.alt, s.kur); firsatKapat(s); antrenmanGunu(s); let benim = null; const gece = s.kg; const eleme = gece >= LIG_GECE; const final = gece === GECE_SAYISI - 1; const oynadi = new Set(); const oynanan = []; const tur = tkTuru(gece); const tkL = tkMaclari(s.tk, tur); const tkVar = new Set(tkL.flatMap((m) => [m.e, m.d]));
  for (const c of Object.keys(KUPA)) {
    const K = s.kupa[c]; const l = [];
    for (const m of geceMaclari(K, gece)) {
      const ad = `${s.tohum}|k${gece}|${c}|${m.e}-${m.d}`; if (m.e >= N && m.d >= N) { const sk = hizliSkor(ad, m.e, m.d, final); l.push([m.e, m.d, ...sk, ...(eleme && sk[0] === sk[1] ? penaltilar(ad) : [])]); continue; }
      const A = taraf(s, m.e, m.d, !final, false, 'avr'); const B = taraf(s, m.d, m.e, false, false, 'avr'); const bizim = m.e === s.kulup || m.d === s.kulup; const hakem = HAKEM[karma(`${s.tohum}|khakem|${gece}|${m.e}`) % 3];
      const x = macOyna(A, B, ad, { hakem, ayrinti: bizim || !!s.grup, tarafsiz: final, saha: sahaEtkisi(s, m), denge: yeniDenge(s) }); const pen = eleme && x.skor[0] === x.skor[1] ? penaltilar(ad) : null; const kayit = [m.e, m.d, ...x.skor, ...(pen ?? [])]; l.push(kayit); (s.sonT ??= {})[m.e] = A.t; s.sonT[m.d] = B.t;
      [m.e, m.d].forEach((k, i) => { if (k >= N) return; oynadi.add(k); etkile(s, k, i, x, [A.t, B.t][i], false, null, { yorgun: tkVar.has(k) }); gencGeliri(s, k, [A.on11, B.on11][i]); const g = eleme ? kazanan(kayit) === k : x.skor[i] > x.skor[1 - i]; gelir(s, k, kupaPrimi(c, gece, g ? 'g' : x.skor[0] === x.skor[1] ? 'b' : 'm')); });
      ozetle(s, { gece, e: m.e }, x); birlikYaz(s, m.e, A.on11); birlikYaz(s, m.d, B.on11); if (bizim) benim = macOzeti(m, x, A, B, hakem, { h: s.hafta, kg: gece, kupa: c, gece, pen, kap: kaptanlar(s, m, A, B), trb: tribunDurumu(s, m.e, evBaskisi(s, m.e), final) });
    }
    K.m.push(l); oynanan.push(...l);
  }
  let ikinci = null; if (tkL.length) {
    const sonTur = tur === TK_FINAL; const l = [];
    for (const m of tkL) {
      const ad = `${s.tohum}|tk${tur}|${m.e}-${m.d}`; const A = taraf(s, m.e, m.d, !sonTur, oynadi.has(m.e), 'tk'); const B = taraf(s, m.d, m.e, false, oynadi.has(m.d), 'tk'); const bizim = m.e === s.kulup || m.d === s.kulup; const hakem = HAKEM[karma(`${ad}|hakem`) % 3];
      const x = macOyna(A, B, ad, { hakem, ayrinti: bizim || !!s.grup, tarafsiz: sonTur, saha: sahaEtkisi(s, m), denge: yeniDenge(s) }); const pen = x.skor[0] === x.skor[1] ? penaltilar(ad) : null; const kayit = [m.e, m.d, ...x.skor, ...(pen ?? [])]; l.push(kayit); (s.sonT ??= {})[m.e] = A.t; s.sonT[m.d] = B.t;
      [m.e, m.d].forEach((k, i) => { oynadi.add(k); etkile(s, k, i, x, [A.t, B.t][i], false, null, { tk: true }); gencGeliri(s, k, [A.on11, B.on11][i]); gelir(s, k, kazanan(kayit) === k ? TK_PRIM[tur] : 0); if (sonTur) primBitti(s, k); });
      ozetle(s, { kupa: 'tk', gece: tur, e: m.e }, x); birlikYaz(s, m.e, A.on11); birlikYaz(s, m.d, B.on11); if (bizim) ikinci = macOzeti(m, x, A, B, hakem, { h: s.hafta, kg: gece, kupa: 'tk', gece: tur, pen, kap: kaptanlar(s, m, A, B), trb: tribunDurumu(s, m.e, evBaskisi(s, m.e), sonTur) });
    }
    s.tk.m.push(l); if (!sonTur) oynanan.push(...l);
  }
  if (gece === LIG_GECE + 2 && kisKurali(s)) for (const D of s.durum) for (const d of D) if (d.sariA) d.sariA = 0; // çeyrek finalden sonra Avrupa'daki sarı kartlar silinir
  destekGunu(s, oynanan, final);
  for (let k = 0; k < N; k++) if (!oynadi.has(k)) for (const o of s.durum[k]) if (!o.gitti) o.kond = toparla(o.kond); // maçı olmayan dinlenir, sakatlık ve ceza yalnız maçla azalır
  s.kg++; firsatAc(s); s.on2 = null; s.ilkMac = benim && ikinci ? benim : null; if (benim || ikinci) s.sonMac = ikinci ?? benim; return benim ?? ikinci;
}

/** Puan durumu: [{k, o, g, b, m, a, y, av, p, form}] */
export function puanDurumu(sonuc) {
  const t = KULUPLER.slice(0, N).map((_, k) => ({ k, o: 0, g: 0, b: 0, m: 0, a: 0, y: 0, p: 0, form: [] }));
  for (const h of sonuc) for (const [e, d, x, y] of h) for (const [k, a, b] of [[e, x, y], [d, y, x]]) { const z = t[k]; z.o++; z.a += a; z.y += b; if (a > b) { z.g++; z.p += 3; z.form.push('G'); } else if (a === b) { z.b++; z.p++; z.form.push('B'); } else { z.m++; z.form.push('M'); } }
  return t.map((z) => ({ ...z, av: z.a - z.y })).sort((a, b) => b.p - a.p || b.av - a.av || b.a - a.a || a.k - b.k);
}
export function krallik(s, alan = 'gol') { return s.durum.flatMap((D, k) => D.map((d, i) => ({ k, i, n: d[alan], mac: d.mac }))).filter((x) => x.n).sort((a, b) => b.n - a.n || a.mac - b.mac).slice(0, 10); }
/** Menajer puanı: maç başı beklenenin ne kadar üstünde. Hedefi tutturmak 100, her sıra 10. */
export const menajerPuani = (sira, hedef) => Math.max(0, 100 + (hedef - sira) * 10 + (sira === 1 ? 50 : 0));
