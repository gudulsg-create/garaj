// Garaj Dövüşü — kurallar. Ekran bilmez. Yalnız tam sayı kullanır ve rastgelelik içermez: aynı tuşlar her telefonda aynı maçı verir.
// Uzunluk milimetre, süre kare (saniyede 60).

export const TUS = { SOL: 1, SAG: 2, YUKARI: 4, ASAGI: 8, YUMRUK: 16, TEKME: 32, OZEL: 64 };
export const CAN = 1000;
export const RAUND_SURE = 60 * 60;
export const GEREKEN = 2;
export const EN_COK_RAUND = 3;
export const DUVAR = 3000;
export const EN_UZAK = 2900; const YAKIN = 540;
export const GUC = 1000;
export const OZELLER = ['penalti', 'koz', 'kapis', 'duses'];
export const DONMA = 38; // özel güç başlarken oyunun durduğu kare
const TOP_HIZ = 62;
const ILERI = 36; const GERI = 28; const ZIPLA = 96; const CEKIM = 5; const HAVA = 38;
export const GIRIS = 110; const NAKAVT = 190; const BEKLET = 7;

/**
 * bas: vuruştan önceki kare, ak: vuruşun açık kaldığı kare, son: toparlanma. men: merkezden merkeze menzil. y: vuruşun yerden yükseklik aralığı.
 * kat: orta | alt (eğilerek savunulur) | ust (ayakta savunulur). devir: yere serer. zincir: değdiyse devam edilebilen hareketler.
 */
export const HAREKET = {
  yumruk: { bas: 5, ak: 3, son: 10, men: 960, y: [1250, 1500], hasar: 40, ser: 13, blk: 10, it: 34, dur: 5, kat: 'orta', adim: 10, zincir: { y: 'capraz', t: 'tekme' } },
  capraz: { bas: 6, ak: 3, son: 13, men: 1040, y: [1250, 1500], hasar: 60, ser: 18, blk: 12, it: 46, dur: 7, kat: 'orta', adim: 16, zincir: { t: 'tekme' } },
  tekme: { bas: 11, ak: 4, son: 20, men: 1260, y: [850, 1500], hasar: 90, ser: 22, blk: 14, it: 48, dur: 9, kat: 'orta', adim: 8 },
  aparkat: { bas: 7, ak: 6, son: 22, men: 900, y: [900, 2300], hasar: 110, ser: 0, blk: 16, it: 34, dur: 11, kat: 'orta', adim: 12, devir: 78 },
  celme: { bas: 10, ak: 4, son: 27, men: 1120, y: [0, 350], hasar: 70, ser: 0, blk: 13, it: 22, dur: 8, kat: 'alt', adim: 6, devir: 38 },
  // Özel güçler: çubuk dolunca bir kez
  penalti: { ozel: true, bas: 16, ak: 1, son: 24, men: 0, y: [0, 0], hasar: 210, ser: 0, blk: 20, it: 44, dur: 14, kat: 'orta', adim: 0, devir: 70 },
  koz: { ozel: true, bas: 5, ak: 16, son: 0, men: 980, y: [200, 2400], hasar: 230, ser: 0, blk: 20, it: 30, dur: 16, kat: 'orta', adim: 40, devir: 104 },
  kapis: { ozel: true, bas: 10, ak: 26, son: 24, men: 820, y: [500, 1700], hasar: 230, ser: 0, blk: 18, it: 84, dur: 16, kat: 'orta', adim: 0, devir: 62 },
  duses: { ozel: true, bas: 8, ak: 35, son: 22, men: 1240, y: [500, 1600], hasar: 55, ser: 16, blk: 12, it: 26, dur: 5, kat: 'orta', adim: 20, devir: 72, cok: 7 },
  // Savunmayı açan hareket: yumruk ile tekme birlikte. Havadakini ve sersemlemişi tutamaz.
  tut: { bas: 6, ak: 2, son: 25, men: 800, y: [600, 1500], hasar: 130, ser: 0, blk: 0, it: 76, dur: 14, kat: 'tut', adim: 14, devir: 64 },
  havayum: { bas: 5, ak: 14, son: 0, men: 900, y: [600, 1500], hasar: 60, ser: 18, blk: 12, it: 30, dur: 7, kat: 'ust', hava: true },
  havatek: { bas: 6, ak: 14, son: 0, men: 1080, y: [300, 1100], hasar: 85, ser: 22, blk: 14, it: 40, dur: 9, kat: 'ust', hava: true },
};
export const uzunluk = (h) => HAREKET[h].bas + HAREKET[h].ak + HAREKET[h].son;

const dovuscu = (x, yon, tip) => ({ tip, guc: 0, x, y: 0, vx: 0, vy: 0, yon, can: CAN, d: 'dur', t: 0, h: '', deg: 0, ser: 0, seri: 0, tam: 0, tamT: 0, eski: 0, galip: 0, dok: 0, govde: 0, egik: 0, indi: 0, no: 0 });
export function macKur(tipler = ['penalti', 'koz']) { return { flas: 0, ozelci: -1, mermi: [], k: 0, faz: 'giris', ft: 0, raund: 1, sure: RAUND_SURE, dur: 0, kazanan: -1, o: [dovuscu(-900, 1, tipler[0]), dovuscu(900, -1, tipler[1])], olay: [] }; }
function raundKur(s) { const e = s.o; s.o = [dovuscu(-900, 1, e[0].tip), dovuscu(900, -1, e[1].tip)]; s.o.forEach((f, i) => { f.galip = e[i].galip; f.guc = e[i].guc; }); s.mermi = []; s.flas = 0; s.raund++; s.sure = RAUND_SURE; s.faz = 'giris'; s.ft = 0; s.kazanan = -1; s.dur = 0; }

const IKISI = TUS.YUMRUK | TUS.TEKME;
const gec = (f, d) => { f.d = d; f.t = 0; };
const SERBEST = new Set(['dur', 'ileri', 'geri', 'comel', 'sav']);
export const yerde = (f) => f.y === 0 && f.d !== 'dus';
const geriTus = (f) => (f.yon > 0 ? TUS.SOL : TUS.SAG); const ileriTus = (f) => (f.yon > 0 ? TUS.SAG : TUS.SOL);
const vur = (f, h) => { gec(f, 'vur'); f.h = h; f.deg = 0; f.no = 0; f.tam = 0; if (!HAREKET[h].hava) f.vx = 0; };

function ozelBasla(s, f) { vur(f, f.tip); f.guc = 0; f.dok = f.tip === 'koz' ? 10 : 0; s.dur = DONMA; s.flas = DONMA; s.ozelci = s.o.indexOf(f); s.olay.push({ ad: 'ozel', i: s.ozelci, h: f.tip }); }
function hamle(f, r, g) {
  // Tuş basışı birkaç kare bekletilir ki erken basılan yumruk kaybolmasın
  const yeni = g & ~f.eski & (TUS.YUMRUK | TUS.TEKME | (f.guc >= GUC ? TUS.OZEL : 0)); f.eski = g; if (yeni) { f.tam = yeni & TUS.OZEL ? TUS.OZEL : (yeni & IKISI) === IKISI ? IKISI : yeni & TUS.YUMRUK ? TUS.YUMRUK : TUS.TEKME; f.tamT = BEKLET; } else if (f.tamT > 0 && --f.tamT === 0) f.tam = 0;
}
function yurut(s, f, r, g, acik) {
  f.t++; if (f.dok > 0) f.dok--; const geri = !!(g & geriTus(f)); const ileri = !!(g & ileriTus(f)) && !geri; const asagi = !!(g & TUS.ASAGI);
  if (SERBEST.has(f.d) && acik) {
    f.yon = r.x > f.x ? 1 : r.x < f.x ? -1 : f.yon; f.seri = 0;
    if (f.tam === TUS.OZEL) { ozelBasla(s, f); return; }
    if (f.tam === IKISI) { vur(f, 'tut'); return; }
    if (f.tam) { vur(f, f.tam === TUS.YUMRUK ? (asagi ? 'aparkat' : 'yumruk') : (asagi ? 'celme' : 'tekme')); return; }
    if (g & TUS.YUKARI) { gec(f, 'hava'); f.vy = ZIPLA; f.vx = ileri ? HAVA * f.yon : geri ? -HAVA * f.yon : 0; f.y = 1; return; }
    const tehdit = s.mermi.some((q) => s.o[q.i] === r && Math.abs(q.x - f.x) < 1300) || r.d === 'vur' && Math.abs(r.x - f.x) < 1500 && r.t <= HAREKET[r.h].bas + HAREKET[r.h].ak; const yeni = geri && tehdit ? 'sav' : asagi ? 'comel' : ileri ? 'ileri' : geri ? 'geri' : 'dur';
    if (yeni !== f.d) gec(f, yeni); f.egik = asagi ? 1 : 0; f.vx = yeni === 'ileri' ? ILERI * f.yon : yeni === 'geri' ? -GERI * f.yon : 0; f.x += f.vx; return;
  }
  if (SERBEST.has(f.d)) { if (f.d !== 'dur') gec(f, 'dur'); f.vx = 0; return; }
  const H = HAREKET[f.h];
  if (f.y > 0 || f.d === 'dus') {
    f.x += f.vx; f.y += f.vy; f.vy -= CEKIM; if (f.d === 'hava' && f.tam && f.tam !== TUS.OZEL && acik) vur(f, f.tam & TUS.YUMRUK ? 'havayum' : 'havatek');
    if (f.y <= 0) { f.y = 0; f.vy = 0; if (f.d === 'dus') { gec(f, f.can > 0 ? 'yat' : 'yenik'); f.vx = Math.trunc(f.vx / 2); f.indi = 1; } else { f.ser = f.h === 'koz' ? 24 : 4; gec(f, 'in'); f.vx = 0; f.h = ''; f.indi = 1; } }
    return;
  }
  if (f.d === 'vur') {
    if (f.t <= H.bas || H.cok && f.t <= H.bas + H.ak) f.x += H.adim * f.yon; if (f.deg && f.tam === TUS.OZEL && !H.ozel && acik) { ozelBasla(s, f); return; }
    if (f.t <= 5 && acik && (f.h === 'yumruk' && f.tam === TUS.TEKME || f.h === 'tekme' && f.tam === TUS.YUMRUK)) { vur(f, 'tut'); return; } // iki tuşa tam aynı anda basmak gerekmez
    if (H.cok && f.t > H.bas && f.t <= H.bas + H.ak && (f.t - H.bas) % H.cok === 1) { f.deg = 0; f.no++; }
    if (f.h === 'kapis' && f.t > H.bas && f.t <= H.bas + H.ak && !f.deg) f.x += 78 * f.yon;
    if (f.h === 'koz' && f.t === H.bas) { f.y = 1; f.vy = 78; f.vx = 14 * f.yon; }
    if (f.h === 'penalti' && f.t === H.bas) { s.mermi.push({ i: s.o.indexOf(f), x: f.x + 450 * f.yon, yon: f.yon, t: 0 }); s.olay.push({ ad: 'firlatti', i: s.o.indexOf(f) }); }
    const devam = f.deg && f.t > H.bas && f.tam && H.zincir?.[f.tam === TUS.YUMRUK ? 'y' : 't']; if (devam && acik) { vur(f, devam); return; }
    if (f.t >= uzunluk(f.h)) { f.h = ''; gec(f, 'dur'); } return;
  }
  f.x += f.vx; f.vx = Math.trunc((f.vx * 7) / 8);
  if ((f.d === 'sersem' || f.d === 'blok') && f.t >= f.ser) gec(f, 'dur'); else if (f.d === 'in' && f.t >= f.ser) gec(f, 'dur'); else if (f.d === 'yat' && f.t >= 34) gec(f, 'kalk'); else if (f.d === 'kalk' && f.t >= 22) { gec(f, 'dur'); f.dok = 12; } // kalkanın toparlanması için kısa dokunulmazlık
}
const govde = (f) => { const egik = f.d === 'comel' || (f.egik && (f.d === 'sav' || f.d === 'blok')) || f.h === 'celme'; return [f.y + (f.y > 0 ? 250 : 0), f.y + (egik ? 1200 : 1780)]; };
function degerMi(a, b) {
  if (a.d !== 'vur' || a.deg || b.dok) return false; const H = HAREKET[a.h]; if (!H.men || a.t <= H.bas || a.t > H.bas + H.ak) return false; if (['dus', 'yat', 'kalk', 'yenik'].includes(b.d)) return false;
  if (H.kat === 'tut' && !(b.y === 0 && (SERBEST.has(b.d) || b.d === 'vur' || b.d === 'in'))) return false; const u = (b.x - a.x) * a.yon; if (u < -150 || u > H.men) return false; const [alt, ust] = govde(b); return a.y + H.y[0] < ust && a.y + H.y[1] > alt;
}
function carp(s, i, g, h = s.o[i].h, yon = s.o[1 - i].x >= s.o[i].x ? 1 : -1) {
  const a = s.o[i]; const b = s.o[1 - i]; const H = HAREKET[h]; if (h === a.h) a.deg = 1; const uzakTus = yon > 0 ? TUS.SAG : TUS.SOL; const asagi = !!(g & TUS.ASAGI);
  const savunur = H.kat !== 'tut' && b.y === 0 && (SERBEST.has(b.d) || b.d === 'blok') && (g & uzakTus) && !(H.kat === 'alt' && !asagi) && !(H.kat === 'ust' && asagi); b.yon = -yon; const vy = h === 'penalti' ? 700 : h === 'koz' ? 1500 : a.y + (H.y[0] + H.y[1]) / 2; const doldur = (f, n) => { if (!(f === a && H.ozel)) f.guc = Math.min(GUC, f.guc + Math.trunc(n)); };
  if (savunur) { gec(b, 'blok'); b.egik = asagi ? 1 : 0; b.ser = H.blk; b.vx = H.it * yon; b.can = Math.max(1, b.can - Math.trunc(H.hasar / (H.ozel ? 6 : 10))); doldur(a, H.hasar / 2); doldur(b, H.hasar / 2); s.dur = 4; s.olay.push({ ad: 'savundu', i, h, y: vy, x: b.x }); return; }
  const karsi = b.d === 'vur' ? 1 : 0; b.seri++; const oran = [100, 100, 85, 70, 55][Math.min(4, b.seri)]; const hasar = Math.trunc((H.hasar * oran * (karsi ? 120 : 100)) / 10000); b.can = Math.max(0, b.can - hasar); doldur(a, hasar * 1.3); doldur(b, hasar * 0.8); b.h = ''; b.tam = 0;
  b.govde = vy < 1250 ? 1 : 0; const serer = (H.devir && (!H.cok || a.no >= 5)) || b.y > 0 || b.can === 0; if (serer) { gec(b, 'dus'); b.vy = b.can === 0 ? 70 : H.devir ?? 50; b.y = Math.max(1, b.y); b.vx = (b.can === 0 ? 40 : H.it) * yon; } else { gec(b, 'sersem'); b.ser = H.ser; b.vx = H.it * yon; }
  s.dur = b.can === 0 ? 20 : H.dur; s.olay.push({ ad: 'vurdu', i, h, x: b.x, y: Math.min(vy, b.y + 1650), hasar, seri: b.seri, karsi, son: b.can === 0 });
}
function ayir(s) {
  const [a, b] = s.o; const sinir = (f) => { f.x = Math.max(-DUVAR, Math.min(DUVAR, f.x)); }; s.o.forEach(sinir); const yatan = (f) => ['yat', 'yenik', 'dus'].includes(f.d);
  if (Math.abs(a.y - b.y) < 700 && !yatan(a) && !yatan(b)) { const u = Math.abs(a.x - b.x); if (u < YAKIN) { const yon = a.x < b.x || (a.x === b.x && a.yon > 0) ? -1 : 1; const k = Math.ceil((YAKIN - u) / 2); a.x += k * yon; b.x -= k * yon; for (const [f, r, y] of [[a, b, yon], [b, a, -yon]]) if (Math.abs(f.x) > DUVAR) { const f0 = f.x; sinir(f); r.x -= (f0 - f.x); } } }
  const u = Math.abs(a.x - b.x); if (u > EN_UZAK) { const f = u - EN_UZAK; const y = a.x < b.x ? 1 : -1; const ka = Math.trunc(f / 2); a.x += ka * y; b.x -= (f - ka) * y; }
}
function mermiler(s, g, acik) {
  for (const q of s.mermi) { q.x += TOP_HIZ * q.yon; q.t++; const b = s.o[1 - q.i]; if (Math.abs(q.x) > 4200) q.son = 1; else if (acik && Math.abs(q.x - b.x) < 420 && b.y < 620 && !b.dok && !['dus', 'yat', 'kalk', 'yenik'].includes(b.d)) { q.son = 1; carp(s, q.i, g[1 - q.i], 'penalti', q.yon); } }
  const [a, b] = s.mermi; if (a && b && a.i !== b.i && Math.abs(a.x - b.x) < 700) { a.son = b.son = 1; s.olay.push({ ad: 'carpisti', x: (a.x + b.x) / 2 }); } s.mermi = s.mermi.filter((q) => !q.son);
}
/** Beraberlik ikisine de yıldız verir ama maçı aldırmaz. Son raund da berabereyse maç berabere kapanır (kazanan -1). */
function raundBitti(s, kazanan, neden) { s.faz = 'nakavt'; s.ft = 0; s.kazanan = kazanan; if (kazanan >= 0) s.o[kazanan].galip++; else s.o.forEach((f) => { f.galip = Math.min(GEREKEN - 1, f.galip + 1); }); s.olay.push({ ad: 'raundbitti', kazanan, neden }); }

/** Bir kare ilerletir. g0, g1: iki dövüşçünün basılı tuşları. */
export function adim(s, g0, g1) {
  s.k++; s.olay = []; const g = [g0, g1]; const acik = s.faz === 'dovus'; if (acik) s.o.forEach((f, i) => hamle(f, s.o[1 - i], g[i])); else s.o.forEach((f, i) => { f.eski = g[i]; f.tam = 0; });
  if (s.flas > 0) s.flas--; if (s.dur > 0) { s.dur--; return s; } s.ft++;
  s.o.forEach((f) => { f.indi = 0; }); s.o.forEach((f, i) => yurut(s, f, s.o[1 - i], acik ? g[i] : 0, acik)); ayir(s);
  s.o.forEach((f, i) => { if (f.indi) s.olay.push({ ad: f.d === 'in' ? 'indi' : 'yereDustu', i }); if (f.d === 'vur' && f.t === Math.max(1, HAREKET[f.h].bas - 2)) s.olay.push({ ad: 'savurdu', i, h: f.h }); });
  if (acik) {
    const d = [degerMi(s.o[0], s.o[1]), degerMi(s.o[1], s.o[0])]; if (d[0]) carp(s, 0, g[1]); if (d[1] && !(d[0] && s.o[1].d !== 'vur' && s.o[1].h === '')) carp(s, 1, g[0]); mermiler(s, g, true);
    s.sure--; const [a, b] = s.o; if (!a.can || !b.can) raundBitti(s, a.can ? 0 : b.can ? 1 : -1, 'nakavt'); else if (s.sure <= 0) raundBitti(s, a.can === b.can ? -1 : a.can > b.can ? 0 : 1, 'sure');
  } else mermiler(s, g, false);
  if (acik) return s; if (s.faz === 'giris' && s.ft >= GIRIS) { s.faz = 'dovus'; s.ft = 0; s.olay.push({ ad: 'basla' }); } else if (s.faz === 'nakavt') {
    if (s.kazanan >= 0 && s.ft > 60 && s.o[s.kazanan].d === 'dur') gec(s.o[s.kazanan], 'sevin'); if (s.ft >= NAKAVT) { if (s.raund >= EN_COK_RAUND || s.o.some((f) => f.galip >= GEREKEN)) { s.faz = 'mac'; s.ft = 0; s.olay.push({ ad: 'macbitti', kazanan: s.kazanan }); } else raundKur(s); }
  }
  return s;
}
