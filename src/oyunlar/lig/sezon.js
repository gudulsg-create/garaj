// Garaj Ligi — sezon (saf): fikstür, haftanın oynanması, puan durumu, yorgunluk, sakatlık ve cezalar.
import { KULUPLER, LIG_N, kadroKur } from './kadro.js';
import { kupaKur, katilanlar, geceMaclari, penaltilar, kazanan, KUPA, ARALIK } from './kupa.js';
import { ilkKasa, macGeliri, gelir, botTransfer } from './transfer.js';
import { firsatAc, firsatKapat } from './firsat.js';
import { GERCEK } from './gercek.js';
import { zar, karma, karistir, kis } from './ortak.js';
import { DIZILIS, yerler, yerGucu, macOyna, TARZ, VARSAYILAN, HAKEM } from './motor.js';
import { tesisi, uzaklik } from './tesis.js';

export const N = LIG_N;
export const HAFTA = (N - 1) * 2;

/** Çift devreli fikstür: [hafta][{e, d}] */
export function fikstur(tohum) {
  const r = zar(`${tohum}|fikstur`); const l = karistir([...Array(N).keys()], r); const devre = [];
  for (let h = 0; h < N - 1; h++) {
    const m = []; for (let i = 0; i < N / 2; i++) { const a = l[i]; const b = l[N - 1 - i]; m.push((i === 0 ? h % 2 : i % 2) ? { e: a, d: b } : { e: b, d: a }); }
    devre.push(m); l.splice(1, 0, l.pop());
  }
  const sira = karistir(devre, r); return [...sira, ...sira.map((m) => m.map(({ e, d }) => ({ e: d, d: e })))];
}

const ilk11Gucu = (k) => { const x = enIyi(k, k.oyuncular.map(bosDurum), '4-3-3'); return x.on.reduce((t, i, s) => t + yerGucu(k.oyuncular[i], yerler('4-3-3')[s]), 0) / 11; };
const bosDurum = () => ({ kond: 100, moral: 60, sakat: 0, ceza: 0, sari: 0, gol: 0, asist: 0, mac: 0 });
export const oynar = (d) => !d.sakat && !d.ceza && !d.gitti;

/** Verilen dizilişe en uygun 11 ve 9 yedek. */
export function enIyi(k, durum, dizilis) {
  const yer = yerler(dizilis); const on = Array(11).fill(null); const bos = new Set(k.oyuncular.filter((o) => oynar(durum[o.i])).map((o) => o.i));
  const p = (i, y) => yerGucu(k.oyuncular[i], y) - (100 - durum[i].kond) * 0.24;
  const aday = []; yer.forEach((y, s) => bos.forEach((i) => aday.push([p(i, y) + (k.oyuncular[i].mv[0] === y ? 0.5 : 0), s, i]))); aday.sort((a, b) => b[0] - a[0] || a[1] - b[1] || a[2] - b[2]);
  for (const [, s, i] of aday) if (on[s] === null && bos.has(i)) { on[s] = i; bos.delete(i); }
  return { on, yedek: yedekler(k, durum, on) };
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
export const hedefYazi = (h) => (h === 1 ? 'Şampiyon ol' : h === 15 ? 'Ligde kal (ilk 15)' : `İlk ${h}'${{ 3: 'te', 4: 'te', 8: 'de', 12: 'de' }[h]} bitir`);

/** Yeni sezon. onceki: bir önceki sezonun sıralaması (kupa hakkı kulüpte kalır). */
export function yeniSezon(kulup, tohum, no = 1, onceki = null) {
  kadroKur([]); const durum = KULUPLER.slice(0, N).map((k) => { const [, o, p] = GERCEK.puan[k.id]; return k.oyuncular.map(() => ({ ...bosDurum(), moral: Math.round(46 + (p / o) * 9) })); }); // moral gerçek ligdeki puanla başlar
  const s = { v: 2, no, kulup, tohum, hafta: 0, kg: 0, sonuc: [], durum, kasa: durum.map((_, k) => ilkKasa(k)), tr: [], ek: {}, kupa: kupaKur(tohum, katilanlar(onceki)), taktik: { ...VARSAYILAN, dizilis: '4-3-3' }, on: null, sonMac: null };
  if (kulup >= 0) s.on = enIyi(KULUPLER[kulup], durum[kulup], s.taktik.dizilis).on; firsatAc(s); return s;
}
/** Eski sürümün kaydını yeniye taşır; ilerlemiş sezonda o yıl kupa yoktur. */
export function tamamla(s) {
  if (!s || (s.v !== 1 && s.v !== 2)) return null; if (s.v === 1) { s.v = 2; s.tr = []; s.ek = {}; s.kg = s.hafta < ARALIK ? 0 : 6; kadroKur([]); s.durum.forEach((D, k) => { while (D.length < KULUPLER[k].oyuncular.length) D.push(bosDurum()); }); s.kasa = s.durum.map((_, k) => ilkKasa(k)); s.kupa = s.kg ? null : kupaKur(s.tohum, katilanlar(null)); }
  kadroKur(s.tr); firsatAc(s); return s;
}
/** Sırada kupa gecesi mi var? */
export const kupaSirasi = (s) => !!s.kupa && s.kg < 6 && s.hafta >= ARALIK * (s.kg + 1);
export const sezonBitti = (s) => s.hafta >= HAFTA;

/** Bot menajerin haftalık taktiği: kulübün alışkanlığı, rakibin gücü ve biraz değişiklik. */
export function botTaktik(s, ben, rakip, ev) {
  const r = zar(`${s.tohum}|bot|${s.hafta}|${ben}`); const h = karma(KULUPLER[ben].id); const fark = GUC[ben] - GUC[rakip] + (ev ? 1.5 : -1.5); const T = Object.keys(TARZ);
  const diz = fark > 4 ? ['4-3-3', '4-2-3-1', '3-4-3'] : fark < -4 ? ['5-3-2', '4-2-3-1', '5-4-1'] : ['4-4-2', '4-2-3-1', '4-3-3', '3-5-2'];
  return { dizilis: r() < 0.65 ? diz[h % diz.length] : diz[Math.floor(r() * diz.length)], tarz: r() < 0.55 ? (fark < -5 ? 'kontra' : T[h % T.length]) : T[Math.floor(r() * T.length)],
    baski: Math.round(kis(50 + fark * 2.5 + (r() - 0.5) * 40, 10, 90)), tempo: Math.round(kis(50 + fark * 2 + (r() - 0.5) * 40, 10, 90)),
    cizgi: fark < -4 ? (r() < 0.7 ? 'geri' : 'orta') : fark > 4 ? (r() < 0.6 ? 'on' : 'orta') : 'orta', markaj: r() < 0.3 ? 'adam' : 'alan', sertlik: ['yumusak', 'normal', 'normal', 'sert'][Math.floor(r() * 4)] };
}
const kur = (k, durum, on, yedek, t) => { const yer = yerler(t.dizilis); const al = (i) => ({ o: KULUPLER[k].oyuncular[i], kond: durum[i].kond, moral: durum[i].moral }); return { t, on: on.map((i, s) => (i === null ? null : { ...al(i), yer: yer[s] })).filter(Boolean), yedek: yedek.map(al) }; };
const durumu = (s, k) => (k < N ? s.durum[k] : KULUPLER[k].oyuncular.map((o) => ({ ...bosDurum(), kond: 93, gitti: o.gitti })));
export function taraf(s, k, rakip, ev) {
  const D = durumu(s, k); const m = s.menajer?.[k] ?? (k === s.kulup ? s : null);
  if (m) { const on = duzelt(KULUPLER[k], D, m.taktik.dizilis, m.on); return { ...kur(k, D, on, yedekler(KULUPLER[k], D, on), m.taktik), on11: on }; }
  const t = botTaktik(s, k, rakip, ev); const { on, yedek } = enIyi(KULUPLER[k], D, t.dizilis); return { ...kur(k, D, on, yedek, t), on11: on };
}
/** Ev sahibi etkisi: {atm: tribün baskısı 0–1 (stat büyüklüğü ve ev sahibinin son 5 maçı), km, yol: deplasman takımının kondisyon kaybı}. */
export function sahaEtkisi(s, m) {
  const [E, D] = [KULUPLER[m.e], KULUPLER[m.d]]; const son = s.sonuc.slice(-5).flatMap((h) => h.filter(([e, d]) => e === m.e || d === m.e).map(([e, , x, y]) => (x === y ? 1 : (x > y) === (e === m.e) ? 3 : 0))); const form = son.length ? son.reduce((a, b) => a + b, 0) / (son.length * 3) : 0.5;
  const km = uzaklik(E, D); return { atm: kis(0.72 * Math.log(tesisi(E).kap / 4000) / Math.log(13.4) + 0.28 * form, 0, 1), km, yol: Math.round(kis(km / 260, 0, 5) * 10) / 10 };
}
export const macHakemi = (s, m) => HAKEM[karma(`${s.tohum}|hakem|${s.hafta}|${m.e}`) % 3];

/** Maç puanı 40–99; Garaj'daki kart puanıyla aynı kurallar, eşitliği bozan küçük bir payla. */
export function macPuani(x, i, j, dk, mv, pay) {
  const [at, ye] = [x.skor[i], x.skor[1 - i]]; const say = (f) => x.olay.filter((o) => o.t === i && f(o)).length; let p = 60 + (dk / 90) * 8 + (at > ye ? 5 : at === ye ? 2 : 0) + say((o) => o.o === j && (o.tur === 'gol' || o.tur === 'penalti')) * 9 + say((o) => o.tur === 'gol' && o.o2 === j) * 5 - say((o) => o.o === j && o.tur === 'sari') * 3 - say((o) => o.o === j && (o.tur === 'ikinci' || o.tur === 'kirmizi')) * 12;
  if (mv[0] === 'K' || mv[0] === 'D') p += ye === 0 && dk >= 60 ? (mv === 'K' ? 12 : 8) : -Math.min(8, ye * 2) * (dk / 90); return kis(p + pay * 4, 40, 99);
}
/** Haftanın 11'i, Garaj'daki gibi 4-4-2: [[kulüp, oyuncu, puan]]. Kanatlar hem orta sahada hem forvette sayılır. */
export function haftaninOnbiri(aday) { const l = [...aday].sort((a, b) => b.p - a.p || a.k - b.k || a.i - b.i); const al = new Set(); return [['K', 1], ['D', 4], ['O', 4], ['F', 2]].flatMap(([m, n]) => l.filter((x) => x.mv.includes(m) && !al.has(x)).slice(0, n).map((x) => { al.add(x); return [x.k, x.i, Math.round(x.p)]; })); }

/** Bir maçın kulübe etkisi: goller, kartlar, sakatlık, yorgunluk, moral. Kupada sarı kart birikmez, gol ayrı yazılır. */
function etkile(s, k, i, x, t, lig, aday) {
  const D = s.durum[k]; const an = `${s.tohum}|${s.hafta}${lig ? '' : `|k${s.kg}`}|${k}`; const puan = Math.sign(x.skor[i] - x.skor[1 - i]); const cezali = new Set(D.flatMap((o, j) => (o.ceza ? [j] : []))); const G = lig ? 'gol' : 'kgol';
  for (const o of x.olay) if (o.t === i) { const d = D[o.o]; if (o.tur === 'gol' || o.tur === 'penalti') { d[G] = (d[G] ?? 0) + 1; if (o.o2 != null && lig) D[o.o2].asist++; } if (o.tur === 'sari' && lig && ++d.sari % 4 === 0) d.ceza = 1; if (o.tur === 'ikinci') d.ceza = 1; if (o.tur === 'kirmizi') d.ceza = 2; if (o.tur === 'sakat') d.sakat = 2 + karma(`${an}|${o.o}`) % 5; }
  const yeniCeza = new Set(x.olay.filter((o) => o.t === i && ['sari', 'ikinci', 'kirmizi', 'sakat'].includes(o.tur)).map((o) => o.o));
  D.forEach((o, j) => {
    if (o.gitti) return; const dk = x.sure[i][j] ?? 0; const oy = KULUPLER[k].oyuncular[j]; const yas = oy.yas ?? 22; if (aday && dk >= 30) aday.push({ k, i: j, mv: oy.mv, p: macPuani(x, i, j, dk, oy.mv, zar(`${s.tohum}|puan|${s.hafta}|${k}|${j}`)()) });
    if (dk) { if (lig) o.mac++; o.kond -= dk / 90 * (oy.mv === 'K' ? 3 : 14 + (t.baski - 50) * 0.09 + (t.tempo - 50) * 0.06 + Math.max(0, yas - 30) * 0.6); o.moral += puan * 5 + 1; } else o.moral += puan * 2 - (o.sakat ? 0 : 1);
    if (cezali.has(j) && o.ceza) o.ceza--; if (o.sakat && !yeniCeza.has(j)) o.sakat--;
    o.kond = Math.round(kis(o.kond + 9 + (100 - o.kond) * 0.09, 30, 100) * 10) / 10; o.moral = Math.round(kis(o.moral + (55 - o.moral) * 0.06, 5, 100));
  });
}
const macOzeti = (m, x, A, B, hakem, ek) => ({ e: m.e, d: m.d, ...x, sure: undefined, hakem: hakem.ad, t: [A.t, B.t], on: [A.on11, B.on11], ...ek });
/** Bu haftayı oynatır, durumu ilerletir; s.kulup'ün maçını döner. Grupta (s.grup) her telefon aynı maçları hesaplar. */
export function haftaOyna(s) {
  kadroKur(s.tr); firsatKapat(s); botTransfer(s); const hafta = []; const M = []; let benim = null;
  for (const m of fikstur(s.tohum)[s.hafta]) {
    const A = taraf(s, m.e, m.d, true); const B = taraf(s, m.d, m.e, false); const bizim = m.e === s.kulup || m.d === s.kulup; const hakem = macHakemi(s, m);
    const x = macOyna(A, B, `${s.tohum}|${s.hafta}|${m.e}-${m.d}`, { hakem, ayrinti: bizim || !!s.grup, saha: sahaEtkisi(s, m) }); hafta.push([m.e, m.d, ...x.skor]); // grupta her telefon aynı maçı hesaplar, ayrıntı hep açık
    if (bizim) benim = macOzeti(m, x, A, B, hakem, { h: s.hafta }); M.push({ m, x, t: [A.t, B.t] });
  }
  const aday = []; for (const { m, x, t } of M) [m.e, m.d].forEach((k, i) => { etkile(s, k, i, x, t[i], true, aday); const g = macGeliri(k); gelir(s, k, g * 0.5 + (i ? 0 : g) + (x.skor[i] > x.skor[1 - i] ? 0.3 : 0)); });
  s.onbir = haftaninOnbiri(aday); for (const [k, i] of s.onbir) s.durum[k][i].moral = Math.min(100, s.durum[k][i].moral + 8);
  s.sonuc.push(hafta); s.sonMac = benim; s.hafta++; firsatAc(s); return benim;
}
/** Kupa gecesi primi (milyon €): grupta galibiyet, beraberlik; sonra her tur. */
export const kupaPrimi = (c, gece, sonuc) => Math.round(KUPA[c].carpan * (gece < 3 ? { g: 2, b: 0.7, m: 0 }[sonuc] : sonuc === 'g' ? [4, 6, 10][gece - 3] : 0) * 10) / 10;
/** Kupa gecesini oynatır: üç kupanın bütün maçları. s.kulup'ün maçını döner, yoksa null. */
export function kupaOyna(s) {
  kadroKur(s.tr); firsatKapat(s); let benim = null; const gece = s.kg;
  for (const c of Object.keys(KUPA)) {
    const K = s.kupa[c]; const l = [];
    for (const m of geceMaclari(K, gece)) {
      const A = taraf(s, m.e, m.d, gece < 5); const B = taraf(s, m.d, m.e, false); const bizim = m.e === s.kulup || m.d === s.kulup; const hakem = HAKEM[karma(`${s.tohum}|khakem|${gece}|${m.e}`) % 3]; const ad = `${s.tohum}|k${gece}|${c}|${m.e}-${m.d}`;
      const x = macOyna(A, B, ad, { hakem, ayrinti: bizim || !!s.grup, tarafsiz: gece === 5, saha: sahaEtkisi(s, m) }); const pen = gece > 2 && x.skor[0] === x.skor[1] ? penaltilar(ad) : null; const kayit = [m.e, m.d, ...x.skor, ...(pen ?? [])]; l.push(kayit);
      [m.e, m.d].forEach((k, i) => { if (k >= N) return; etkile(s, k, i, x, [A.t, B.t][i], false, null); const g = gece > 2 ? kazanan(kayit) === k : x.skor[i] > x.skor[1 - i]; gelir(s, k, kupaPrimi(c, gece, g ? 'g' : x.skor[0] === x.skor[1] ? 'b' : 'm')); });
      if (bizim) benim = macOzeti(m, x, A, B, hakem, { h: s.hafta, kupa: c, gece, pen });
    }
    K.m.push(l);
  }
  s.kg++; firsatAc(s); if (benim) s.sonMac = benim; return benim;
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
