// Garaj Ligi — maç motoru (saf). Aynı kadrolar, aynı taktikler ve aynı tohum her telefonda aynı maçı verir.
import { zar, kis, sec } from './ortak.js';
import { elCarpani } from './kis-kural.js';

/** Dizilişler: hatlar kaleden öne doğru [mevki, kişi]. */
export const DIZILIS = {
  '4-4-2': [['D', 4], ['O', 4], ['F', 2]], '4-3-3': [['D', 4], ['O', 3], ['F', 3]], '4-2-3-1': [['D', 4], ['O', 2], ['O', 3], ['F', 1]],
  '3-5-2': [['D', 3], ['O', 5], ['F', 2]], '3-4-3': [['D', 3], ['O', 4], ['F', 3]], '5-3-2': [['D', 5], ['O', 3], ['F', 2]], '5-4-1': [['D', 5], ['O', 4], ['F', 1]],
};
/** Dizilişin 11 yeri: önce kaleci, sonra geriden öne. */
export const yerler = (d) => ['K', ...DIZILIS[d].flatMap(([m, n]) => Array(n).fill(m))];

export const TARZ = {
  pas: { ad: 'Pas oyunu', not: 'Topa sahip ol, sabırla ilerle. Az baskı yapan rakibe iyi gelir, yoğun baskıda zorlanır.' },
  kontra: { ad: 'Kontra atak', not: 'Topu kap, hızlı çık. Önde savunan ya da çok bastıran rakibin arkasına kaçar, geride bekleyene işlemez.' },
  kanat: { ad: 'Kanatlar', not: 'Çizgiden in, orta yap. Üçlü savunmaya karşı güçlü, beşli savunmaya karşı zayıf.' },
  uzun: { ad: 'Uzun top', not: 'Orta sahayı atla. Yoğun baskıyı boşa çıkarır, geride bekleyen savunma topu toplar.' },
  sut: { ad: 'Uzaktan şut', not: 'Gördüğün yerden vur. Geride bekleyeni açar, adam adama savunmaya takılır.' },
};
export const CIZGI = { geri: 'Geride', orta: 'Ortada', on: 'Önde' };
export const MARKAJ = { alan: 'Alan', adam: 'Adam adama' };
export const SERTLIK = { yumusak: 'Temiz', normal: 'Normal', sert: 'Sert' };
export const VARSAYILAN = { dizilis: '4-4-2', tarz: 'pas', baski: 50, tempo: 50, cizgi: 'orta', markaj: 'alan', sertlik: 'normal' };

/** Oyuncunun verilen yerdeki gücü: kendi mevkisi değilse düşer. */
export function yerGucu(o, yer) {
  if (o.mv.includes(yer)) return o.guc - (o.mv.length > 1 && o.mv[0] !== yer ? 1 : 0);
  if (yer === 'K' || o.mv === 'K') return 30;
  const uzak = Math.abs('DOF'.indexOf(yer) - 'DOF'.indexOf(o.mv.at(yer === 'D' ? 0 : -1)));
  return o.guc - 9 * uzak;
}
/** Kart üstünde görünen hücum ve savunma. */
export function yetenek(o) { const m = o.mv; if (m === 'K') return { h: null, s: o.guc }; const h = { D: 24, DO: 12, O: 6, DF: 10, OF: 2, F: 0 }[m]; const s = { D: 0, DO: 3, O: 8, DF: 12, OF: 18, F: 32 }[m]; return { h: o.guc - h, s: o.guc - s }; }

const H = { K: 0, D: 0.2, O: 0.55, F: 1 }; const S = { K: 1.5, D: 1, O: 0.45, F: 0.05 };
/** Oyuncunun o günkü gücü: yeri, kondisyonu ve morali birlikte. */
export const etkin = (x) => yerGucu(x.o, x.yer) - (100 - x.kond) * 0.16 + (x.moral - 50) * 0.04 + (x.hoca ?? 0);

/** Takımın hat güçleri. on: [{o, yer, kond, moral}] */
export function takimGucu(on) {
  let ha = 0; let hw = 0; let sa = 0; let sw = 0; let oa = 0; let on_ = 0;
  for (const x of on) {
    const g = etkin(x); const yan = x.yer === 'O' ? (x.o.mv === 'OF' ? 1 : x.o.mv === 'DO' ? -1 : 0) : 0;
    ha += (g + yan * 2) * H[x.yer]; hw += H[x.yer]; sa += (g - yan * 2) * S[x.yer]; sw += S[x.yer]; if (x.yer === 'O') { oa += g; on_++; }
  }
  return { hucum: ha / (hw || 1), hacimH: hw / 5, savunma: sa / (sw || 1), hacimS: sw / 7.4, orta: on_ ? oa / on_ : 50, ortaSayi: on_ };
}

/** Taktiklerin birbirine etkisi: a'nın gol beklentisine çarpan. */
export function eslesme(a, b) {
  let c = 1; const bas = (b.baski - 50) / 50; const savunan = Number(b.dizilis[0]);
  if (a.tarz === 'pas') c *= 1 - 0.13 * bas + 0.02;
  if (a.tarz === 'uzun') c *= (1 + 0.13 * bas) * (b.cizgi === 'geri' ? 0.93 : 1.02);
  if (a.tarz === 'kontra') c *= (b.cizgi === 'on' ? 1.14 : b.cizgi === 'geri' ? 0.88 : 1) * (1 + 0.07 * bas);
  if (a.tarz === 'kanat') c *= savunan === 3 ? 1.14 : savunan === 5 ? 0.88 : 1.02;
  if (a.tarz === 'sut') c *= (b.cizgi === 'geri' ? 1.14 : b.cizgi === 'on' ? 0.95 : 1.01) * (b.markaj === 'adam' ? 0.93 : 1.02);
  if (b.cizgi === 'geri') c *= 0.93; if (a.cizgi === 'geri') c *= 0.93;
  if (b.cizgi === 'on') c *= a.tarz === 'kontra' || a.tarz === 'uzun' ? 1.03 : 0.95; if (a.cizgi === 'on') c *= 1.01;
  if (b.markaj === 'adam') c *= a.tarz === 'pas' ? 0.94 : a.tarz === 'kanat' ? 1.05 : 1.01;
  c *= { yumusak: 1.04, normal: 1, sert: 0.95 }[b.sertlik];
  c *= 1 + 0.12 * (a.baski - 50) / 50;                       // baskı yapan topu önde kazanır
  c *= 1 + 0.04 * (b.baski - 50) / 50;                       // ama arkası da açılır
  c *= 1 + 0.15 * (a.tempo - 50) / 50 + 0.10 * (b.tempo - 50) / 50; // tempo iki tarafa da pozisyon verir
  return c;
}

export const HAKEM = [{ ad: 'Oyunu akıtan hakem', k: 0.65 }, { ad: 'Dengeli hakem', k: 1 }, { ad: 'Kartına sık başvuran hakem', k: 1.5 }];

/** Tribün baskısı (0–1) → [ev sahibinin, deplasmanın] gol beklentisi çarpanı. */
export const sahaCarpani = (atm) => [1.08 + 0.14 * atm, 0.94 - 0.12 * atm];

/** Gollerin duran toptan gelen payı. */
const DURAN = { frikik: 0.07, korner: 0.17 };
/** Yeni denge: güç farkının böleni (büyükse fark az sayılır), taktiğin üssü, antrenmanın katı. */
const YENI_DENGE = [30, 1.8, 2.5];
/**
 * Maçı oynatır. takim.el: menajerin elle verdiği kararların payı (0–1). takim: {on: [{o, yer, kond, moral}], yedek: [{o, kond, moral}], t: taktik, ant: antrenmandan gelen {huc, sav, orta, risk}, gorevli?: (görev, sahadakiler) → oyuncu sırası}
 * → {skor: [e, d], olay: [{dk, t: 0|1, tur, o, o2}], sut, topa, sure: [Map(oyuncu no → dakika)], kart...}
 */
export function macOyna(ev, dep, tohum, { hakem = HAKEM[1], ayrinti = true, tarafsiz = false, saha = null, denge = false } = {}) {
  const [bol, tak, antK] = denge ? YENI_DENGE : [17, 1, 1];
  const r = zar(tohum); const T = [ev, dep].map((x) => ({ t: x.t, ant: x.ant ?? { huc: 0, sav: 0, orta: 0, risk: 1 }, on: x.on.map((y) => ({ ...y, gir: 0, sari: 0 })), yedek: [...x.yedek], hak: 5, eksik: 0 }));
  if (saha && !tarafsiz) T[1].on.forEach((y) => { y.kond = Math.max(20, y.kond - saha.yol); }); const [evC, depC] = tarafsiz ? [1, 1] : sahaCarpani(saha?.atm ?? 0.5); // yol yorgunluğu ve tribün
  const el = [ev.el ?? 0, dep.el ?? 0]; const E = (i) => elCarpani(eslesme(T[i].t, T[1 - i].t), eslesme(T[1 - i].t, T[i].t), el[i], el[1 - i]) ** tak;
  const olay = []; const skor = [0, 0]; const sut = [0, 0]; const isabet = [0, 0]; const sure = [{}, {}];
  let xg; let topa = 50; let topT = 0;
  const hesapla = () => {
    const g = T.map((x) => { const y = takimGucu(x.on); return { ...y, orta: y.orta + x.ant.orta }; }); const fark = kis((g[0].orta * (1 + 0.03 * (g[0].ortaSayi - 4)) - g[1].orta * (1 + 0.03 * (g[1].ortaSayi - 4))) / 60, -0.25, 0.25);
    topa = Math.round(kis(51 + fark * 60 + (T[0].t.baski - T[1].t.baski) / 14 + (T[0].t.tarz === 'pas' ? 5 : 0) - (T[1].t.tarz === 'pas' ? 5 : 0) - (T[0].t.tarz === 'kontra' ? 4 : 0) + (T[1].t.tarz === 'kontra' ? 4 : 0), 24, 76));
    xg = [0, 1].map((i) => { const a = g[i]; const b = g[1 - i];
      return kis(1.3 * (denge ? Math.exp((a.hucum - b.savunma) / bol + (antK * (T[i].ant.huc - T[1 - i].ant.sav)) / 17) : Math.exp((a.hucum + T[i].ant.huc - b.savunma - T[1 - i].ant.sav) / 17)) * a.hacimH ** 0.62 * b.hacimS ** -0.75 * (1 + (i ? -1 : 1) * fark * 0.5) * (i ? depC : evC) * E(i) * 0.8 ** T[i].eksik * 1.22 ** T[1 - i].eksik, 0.12, 6); });
  };
  hesapla(); const yaz = (dk, t, tur, o, o2, n) => olay.push({ dk, t, tur, o: o?.i, o2: o2?.i, ...(n ? { n } : {}) });
  const duran = ev.gorevli || dep.gorevli ? zar(`${tohum}|duran`) : null; const kim = [ev, dep].map((x) => x.gorevli && ((g, l) => { const i = x.gorevli(g, l.map((y) => y.o)); return l.find((y) => y.o.i === i); })); // duran topların ayrı zarı: skor onlarsız da aynı çıkar
  const cikar = (i, x, dk) => { sure[i][x.o.i] = dk - x.gir; T[i].on = T[i].on.filter((y) => y !== x); };
  const degis = (i, x, dk, tur) => {
    const y = T[i].yedek.filter((z) => (x.yer === 'K') === (z.o.mv === 'K')).sort((a, b) => etkin({ ...b, yer: x.yer }) - etkin({ ...a, yer: x.yer }))[0];
    if (!T[i].hak || !y) { if (tur === 'sakat') { cikar(i, x, dk); T[i].eksik++; yaz(dk, i, 'eksik', x.o); hesapla(); } return; }
    cikar(i, x, dk); T[i].yedek = T[i].yedek.filter((z) => z !== y); T[i].hak--; T[i].on.push({ ...y, yer: x.yer, gir: dk, sari: 0 }); yaz(dk, i, 'degis', y.o, x.o); hesapla();
  };
  const kirmizi = (i, x, dk, tur) => { cikar(i, x, dk); T[i].eksik++; yaz(dk, i, tur, x.o); hesapla(); };
  const son = 90 + 2 + Math.floor(r() * 4);
  for (let dk = 1; dk <= son; dk++) {
    topT += topa;
    const yorgun = 1 + Math.max(0, dk - 60) * 0.006; // son bölümde goller artar
    for (const i of r() < 0.5 ? [0, 1] : [1, 0]) {
      const x = xg[i] / 97 * yorgun; const ne = r();
      if (ne < x) {
        const pen = r() < 0.09; const saha = T[i].on.filter((y) => y.yer !== 'K'); let vur = pen ? saha.reduce((a, b) => (yerGucu(b.o, 'F') > yerGucu(a.o, 'F') ? b : a)) : sec(saha, (y) => ({ D: 0.32, O: 1, F: 1.7 }[y.yer]) * Math.exp((y.o.guc - 75) / 24) * (y.o.mv.includes('F') ? 1.2 : 1), r);
        let asist = !pen && r() < 0.74 ? sec(saha.filter((y) => y !== vur), (y) => ({ D: 0.55, O: 1.5, F: 1.1 }[y.yer]) * Math.exp((y.o.guc - 75) / 14), r) : null;
        let n = null; if (kim[i] && saha.length > 1) {
          const q = pen ? 1 : duran(); if (pen) vur = kim[i]('pen', saha); else if (q < DURAN.frikik) { n = 'frikik'; vur = kim[i]('frikik', saha); asist = null; } else if (q < DURAN.frikik + DURAN.korner) { n = 'korner'; const k = kim[i]('korner', saha); if (vur === k) vur = asist ?? sec(saha.filter((y) => y !== k), (y) => ({ D: 0.9, O: 0.7, F: 1.2 }[y.yer]), duran); asist = k; }
        }
        skor[i]++; sut[i]++; isabet[i]++; yaz(dk, i, pen ? 'penalti' : 'gol', vur.o, asist?.o, n);
      } else if (ne < x * 8.2 && T[i].on.length > 1) {
        const vur = sec(T[i].on.filter((y) => y.yer !== 'K'), (y) => ({ D: 0.4, O: 1.1, F: 2.4 }[y.yer]), r); sut[i]++; const q = r(); if (q < 0.33) isabet[i]++;
        if (ayrinti && r() < 0.36) yaz(dk, i, q < 0.33 ? 'kurtaris' : q < 0.42 ? 'direk' : 'kacti', vur.o, q < 0.33 ? T[1 - i].on.find((y) => y.yer === 'K')?.o : null);
      }
      const kart = 0.0205 * hakem.k * { yumusak: 0.55, normal: 1, sert: 1.75 }[T[i].t.sertlik] * (T[i].t.markaj === 'adam' ? 1.15 : 1);
      if (r() < kart) { const y = sec(T[i].on, (z) => ({ K: 0.1, D: 1.3, O: 1.2, F: 0.6 }[z.yer]) * (z.sari ? 0.3 : 1), r); if (y.sari) kirmizi(i, y, dk, 'ikinci'); else if (r() < 0.018) kirmizi(i, y, dk, 'kirmizi'); else { y.sari = 1; yaz(dk, i, 'sari', y.o); } }
      if (r() < 0.00095 * T[i].ant.risk * (T[1 - i].t.sertlik === 'sert' ? 1.5 : 1)) { const y = sec(T[i].on, (z) => (z.yer === 'K' ? 0.3 : 1) * (1 + (100 - z.kond) / 40), r); yaz(dk, i, 'sakat', y.o); degis(i, y, dk, 'sakat'); }
      if ([60, 68, 76].includes(dk) && T[i].hak > 2) { const y = T[i].on.filter((z) => z.yer !== 'K' && !z.gir).sort((a, b) => a.kond - (a.sari ? 8 : 0) - b.kond + (b.sari ? 8 : 0))[0]; if (y && T[i].yedek.some((z) => z.o.mv !== 'K' && etkin({ ...z, yer: y.yer }) > etkin(y) - 6)) degis(i, y, dk, 'yorgun'); }
    }
  }
  T.forEach((x, i) => x.on.forEach((y) => { sure[i][y.o.i] = son - y.gir; }));
  return { skor, olay, sut, isabet, topa: Math.round(topT / son), sure, son };
}
