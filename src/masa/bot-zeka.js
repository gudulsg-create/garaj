// Garaj — botların oyun zekâsı (saf). botHamle(oyun, s, i, t, r) → hamle kodu. t: bu botun görebildiği kartın değeri, r: 0–1 arası rastgele sayı üreteci.
import { satrancHamleleri, sahta, yap, kareAdi as satrancKare } from './satranc.js';
import { damaHamleleri, damaKodu, damaAdimla } from './dama.js';
import { tavlaAra } from './tavla.js';
import { oynanabilir, alan } from './batak.js';
import { kartPuani } from './pisti.js';
import { pokerSecenek, enIyiEl, karsilastir } from './poker.js';
import { enIyiPerler, ciftler, atilacakTas, isle, perCoz } from './yuzbir.js';
import { DURAK, MEKAN, secenekler, isler, ucret, devirFiyati, hasilat, binaFiyati } from './antep.js';
import { bilardoHamle } from './bilardo-bot.js';
import { hareket, santrada, KALE, EN as KAPAK_EN, BOY, MISKET } from './kapak.js';
import { EN, yuk, kutular, genislik, yerlestir, kodla } from './istif.js';

// ---------- Bölünebilir hesap ----------
/** g: her 16 düğümde duran üreteç; durakta true alırsa süresi dolmuştur, o ana kadarki en iyi hamleyi verir.
 *  Dönen iş her çağrıda en çok dilim ms çalışır; hamle belli olana kadar undefined verir. butce yalnız çalışılan süreyi sayar. */
export function parcaliHesap(g, butce, dilim, saat = () => performance.now()) {
  let harcanan = 0; return () => { const bas = saat(); let gecen = 0; let x; do { x = g.next(harcanan + gecen > butce); gecen = saat() - bas; } while (!x.done && gecen < dilim); harcanan += gecen; return x.done ? x.value : undefined; };
}
const DURAK_ARA = 16;

// ---------- Satranç: süre sınırlı alfa-beta ----------
const DEGER = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const merkez = (k) => 3 - Math.max(Math.abs((k % 8) - 3.5), Math.abs((k >> 3) - 3.5));
function satrancPuan(t, sira) {
  let p = 0; for (let k = 0; k < 64; k++) { const x = t[k]; if (x === '.') continue; const beyaz = x === x.toUpperCase(); const a = x.toLowerCase(); const ileri = beyaz ? 6 - (k >> 3) : (k >> 3) - 1; const v = DEGER[a] + (a === 'p' ? ileri * 6 + merkez(k) * 5 : a === 'n' || a === 'b' ? merkez(k) * 9 : a === 'k' ? -merkez(k) * 10 : merkez(k) * 2); p += beyaz ? v : -v; }
  return sira === 0 ? p : -p;
}
export const satrancDurumu = (s, i) => satrancPuan(s.t, i);
const vurus = (t, h) => (t[h[1]] === '.' ? 0 : DEGER[t[h[1]].toLowerCase()] * 10 - DEGER[t[h[0]].toLowerCase()]) + (h[2] === 'q' ? 8000 : 0);
function* satrancHesabi(s, r) {
  let dugum = 0; const bitti = {}; const sonra = (x, h) => { const y = yap(x, h); return { t: y.t, rok: y.rok, gecis: y.gecis, sira: 1 - x.sira }; };
  const ara = function* (x, d, a, b) {
    if (++dugum % DURAK_ARA === 0 && (yield)) throw bitti; const dur = satrancPuan(x.t, x.sira); if (d <= 0) { if (dur >= b || d < -2) return dur; a = Math.max(a, dur); }
    const l = satrancHamleleri(x); if (!l.length) return sahta(x) ? -90000 - d : 0; const k = d <= 0 ? l.filter((h) => x.t[h[1]] !== '.') : l; k.sort((p, q) => vurus(x.t, q) - vurus(x.t, p)); let iyi = d <= 0 ? a : -1e9;
    for (const h of k) { const v = -(yield* ara(sonra(x, h), d - 1, -b, -a)); if (v > iyi) iyi = v; if (v > a) a = v; if (a >= b) break; } return iyi;
  };
  let l = satrancHamleleri(s).map((h) => ({ h, v: vurus(s.t, h) + r() * 12 })); l.sort((a, b) => b.v - a.v); let sec = l[0].h;
  try { for (let d = 1; d <= 4; d++) { const y = []; let a = -1e9; for (const x of l) { const z = sonra(s, x.h); const tekrar = s.gorulen?.[`${z.t.join('')}${z.sira}${z.rok}${z.gecis}`] ? 60 : 0; const v = -(yield* ara(z, d - 1, -1e9, -a + 30)) - tekrar + r() * 14; y.push({ h: x.h, v }); if (v > a) a = v; } l = y.sort((p, q) => q.v - p.v); sec = l[0].h; } } catch (e) { if (e !== bitti) throw e; }
  return satrancKare(sec[0]) + satrancKare(sec[1]) + (sec[2] ?? '');
}

// ---------- Dama ----------
const damaPuan = (t, sira) => { let p = 0; for (let k = 0; k < 64; k++) { const x = t[k]; if (x === '.') continue; const ben = x.toLowerCase() === 'o'; p += (ben ? 1 : -1) * (x === x.toUpperCase() ? 420 : 100 + (ben ? 6 - (k >> 3) : (k >> 3) - 1) * 4); } return sira === 0 ? p : -p; };
export const damaDurumu = (s, i) => damaPuan(s.t, i);
function* damaHesabi(s, r) {
  const bitti = {}; let dugum = 0; const sonra = (x, h) => { const t = damaAdimla(x.t, h.a, h.yol, h.alma); const k = h.yol.at(-1); if (k >> 3 === (x.sira === 0 ? 0 : 7)) t[k] = t[k].toUpperCase(); return { t, sira: 1 - x.sira }; };
  const ara = function* (x, d, a, b) { if (++dugum % DURAK_ARA === 0 && (yield)) throw bitti; const l = damaHamleleri(x); if (!l.length) return -9000 - d; if (d <= 0 && (!l[0].alma || d < -4)) return damaPuan(x.t, x.sira); let iyi = -1e9; for (const h of l) { const v = -(yield* ara(sonra(x, h), d - 1, -b, -a)); if (v > iyi) iyi = v; if (v > a) a = v; if (a >= b) break; } return iyi; };
  let l = damaHamleleri(s).map((h) => ({ h, v: r() })); let sec = l[0].h; if (l.length > 1) try { for (let d = 1; d <= 6; d++) { const y = []; let a = -1e9; for (const x of l) { const v = -(yield* ara(sonra(s, x.h), d - 1, -1e9, -a + 15)) + r() * 8; y.push({ h: x.h, v }); if (v > a) a = v; } l = y.sort((p, q) => q.v - p.v); sec = l[0].h; } } catch (e) { if (e !== bitti) throw e; }
  return damaKodu(sec);
}

// ---------- Tavla ----------
function tavlaPuan(ben, rakip) {
  let p = ben[0] * 30 + rakip[25] * 22 - ben[25] * 26; let dolu = 0; let son = 25; while (son && !rakip[son]) son--; const enGeri = 25 - son; // rakibin en gerideki taşı, benim hanemle
  for (let h = 1; h <= 24; h++) { if (!ben[h]) { dolu = 0; continue; } p -= ben[h] * h * 0.9; if (ben[h] > 1) { dolu++; p += (h <= 6 ? 9 : h <= 12 ? 5 : 2) + dolu * 2; if (ben[h] > 4) p -= (ben[h] - 4) * 2; } else { dolu = 0; let tehdit = rakip[25] ? 1 : 0; for (let k = Math.max(1, h - 12); k < h; k++) if (rakip[25 - k]) tehdit += h - k <= 6 ? 1 : 0.3; p -= tehdit ? Math.min(3, tehdit) * (4 + (25 - h) * 0.45) : 0; } } if (enGeri > 18) p += 4; return p;
}
/** ara(yol): yolun ara durumu. Aynı turun bütün yolları tek bellekten hesaplanır. */
const bellekliAra = (s) => { const bellek = new Map(); return (yol) => tavlaAra(s, yol, bellek); };
export function tavlaHamle(s, r, ara = bellekliAra(s)) {
  let iyi = null; let enP = -1e9; const gor = new Set(); const git = (yol) => { const a = ara(yol); if (a.tamam) { const v = tavlaPuan(a.ben, a.rakip) + r() * 2; if (v > enP) { enP = v; iyi = yol; } return; } const k = `${a.ben.join()}/${a.kalan.join()}`; if (gor.has(k)) return; gor.add(k); for (const x of a.adim) git([...yol, x.kod]); };
  if (!ara([]).hedef) return '-'; git([]); return iyi.join(',');
}

// ---------- Pişti ----------
function pistiHamle(s, i, t, r) {
  const el = s.elde[i].map((ref) => ({ ref, c: t(ref) })); const ust = s.yer.at(-1); const yer = s.yer.reduce((a, c) => a + kartPuani(c), 0); const gorulen = (d) => s.cikan.filter((c) => c % 13 === d).length + el.filter((x) => x.c % 13 === d).length;
  const puan = ({ c }) => { const d = c % 13; if (ust !== undefined && ust % 13 === d) return s.yer.length === 1 ? 100 + (d === 9 ? 20 : 0) : 30 + yer * 6 + s.yer.length; if (ust !== undefined && d === 9) return yer * 6 + s.yer.length * 2.2 - 9; const tek = !s.yer.length ? (4 - gorulen(d)) * 5 : 4 - gorulen(d); return -tek - kartPuani(c) * 7 - (d === 9 ? 30 : 0); };
  return `o|${el.map((x) => ({ x, v: puan(x) + r() * 2 })).sort((a, b) => b.v - a.v)[0].x.ref}`;
}

// ---------- Batak ----------
const renk = (c) => Math.floor(c / 13);
const batakGuc = (el, koz) => [0, 1, 2, 3].reduce((p, k) => { const l = el.filter((c) => renk(c) === k).map((c) => c % 13).sort((a, b) => b - a); if (k === koz) return p + l.filter((d) => d >= 10).length + Math.max(0, l.length - 3) * 0.95 + (l.includes(9) && l.length > 3 ? 0.4 : 0); return p + (l[0] === 12 ? 1 : 0) + (l.includes(11) && l.length > 1 && l.length < 6 ? 0.65 : 0) + (l.includes(10) && l.length > 2 && l.length < 5 ? 0.25 : 0) + (l.length === 0 ? 0.8 : l.length === 1 ? 0.4 : 0); }, 0);
function batakHamle(s, i, t, r) {
  const el = s.kart[i].map((ref) => ({ ref, c: t(ref) })); const c = el.map((x) => x.c); const enKoz = [0, 1, 2, 3].map((k) => [batakGuc(c, k), k]).sort((a, b) => b[0] - a[0])[0];
  if (s.faz === 'ihale') { const ist = Math.floor(enKoz[0] + 0.55 + r() * 0.5); const n = Math.max(5, (s.ihale?.n ?? 4) + 1); return ist >= n && n <= 13 ? `b|${n}` : 'p'; } if (s.faz === 'koz') return `k|${enKoz[1]}`;
  const ok = oynanabilir(c, s.masa, s.koz, s.kozCikti); const d = (x) => x % 13; const ucuz = (l) => [...l].sort((a, b) => (renk(a) === s.koz) - (renk(b) === s.koz) || d(a) - d(b))[0]; let sec;
  if (!s.masa.length) { const as = ok.filter((x) => d(x) === 12 && renk(x) !== s.koz); const guc = ok.filter((x) => renk(x) === s.koz && d(x) >= 11); sec = as.length ? as[0] : guc.length && s.ihale.i === i ? guc[0] : ucuz(ok); } else { const al = ok.filter((x) => alan([...s.masa, { i, c: x }], s.koz).i === i); sec = !al.length ? ucuz(ok) : s.masa.length === 3 || renk(al[0]) === s.koz ? ucuz(al) : al.sort((a, b) => d(b) - d(a))[0]; }
  return `o|${el.find((x) => x.c === sec).ref}`;
}

// ---------- Poker ----------
function pokerHamle(s, i, t, r) {
  const o = pokerSecenek(s, i); const el = [t(`${i}-0`), t(`${i}-1`)]; const acik = Array.from({ length: s.tahta }, (_, j) => t(`p-${j}`)); const kalan = Array.from({ length: 52 }, (_, c) => c).filter((c) => !el.includes(c) && !acik.includes(c)); const rakip = Math.max(1, s.icinde.filter((x, j) => x && !s.katladi[j] && j !== i).length); let kz = 0; const N = 90;
  for (let k = 0; k < N; k++) { const d = [...kalan]; const cek = () => d.splice(Math.floor(r() * d.length), 1)[0]; const yer = [...acik]; while (yer.length < 5) yer.push(cek()); const ben = enIyiEl([...el, ...yer]); let iyi = 1; for (let j = 0; j < rakip && iyi; j++) { const f = karsilastir(ben, enIyiEl([cek(), cek(), ...yer])); if (f < 0) iyi = 0; else if (!f) iyi = 0.5; } kz += iyi; }
  const sans = kz / N; const pot = s.top.reduce((a, b) => a + b, 0); const esit = 1 / (rakip + 1); const blof = r() < 0.07; const artir = (kat) => { const x = Math.round(Math.max(o.enAz, Math.min(o.enCok, s.enYuksek + Math.max(s.bb, pot * kat)))); return `r|${x}`; };
  if (o.artir && (sans > esit + 0.28 || blof) && s.artis < pot * 2 + s.bb * 4 && r() < 0.75) return artir(sans > 0.8 ? 0.9 : 0.5); if (!o.ver) return 'k'; return sans > (o.ver / (pot + o.ver)) * (o.ver > s.yigin[i] * 0.5 ? 1.25 : 1.02) ? 'k' : 'f';
}

// ---------- 101 ----------
function yuzbirHamle(s, i, t) {
  const ok = s.okey; const taslar = s.tas[i].map((ref) => ({ ref, t: t(ref) })); const acti = s.acti[i]; const N = taslar.length; const kod = (l) => `a|${l.map((p) => p.join(',')).join(';')}`; const toplam = (l) => l.reduce((a, p) => a + perCoz(p.map(t), ok).toplam, 0);
  /** Elde en az bir taş kalsın diye fazla taşı bırakır. */
  const sigdir = (l, adet, enAz) => { const p = l.map((x) => [...x]); while (p.flat().length >= adet) { const u = p.findIndex((x) => x.length > 3 && perCoz(x.slice(0, -1).map(t), ok)); if (u >= 0) p[u].pop(); else p.pop(); if (!p.length) return null; } return toplam(p) >= enAz ? p : null; };
  if (!s.cekti) { if (s.son && s.p <= 20) { const x = [...taslar, { ref: s.son.ref, t: t(s.son.ref) }]; if (acti !== 'cift') { const y = enIyiPerler(x, ok, { zorunlu: s.son.ref }); const p = y.perler.some((z) => z.includes(s.son.ref)) && sigdir(y.perler, x.length, acti ? 0 : 101); if (p && p.flat().includes(s.son.ref)) return 'y'; } } return 'c'; }
  const al = s.alinan && !s.actiBu && s.tas[i].includes(s.alinan.ref) ? s.alinan.ref : null;
  if (acti !== 'cift') { const y = enIyiPerler(taslar, ok, al ? { zorunlu: al } : acti ? { enCokTas: true } : {}); const p = y.perler.length ? sigdir(y.perler, N, acti ? 0 : 101) : null; if (p && (!al || p.flat().includes(al))) return kod(p); }
  if (al) return 'z'; const cf = ciftler(taslar, ok); if (acti !== 'seri' && cf.length >= (acti ? 1 : 5) && (acti || cf.length >= 6 || s.p > 12)) { while (cf.flat().length >= N) cf.pop(); if (cf.length >= (acti ? 1 : 5)) return kod(cf); }
  if (acti && N > 1) for (const x of taslar) for (let k = 0; k < s.yer.length; k++) if (isle(s.yer[k], x.ref, ok, t)) return `i|${x.ref}>${k}`;
  return `t|${atilacakTas(taslar, ok, acti)}`;
}

// ---------- Antep Turu ----------
function antepHamle(s, i, r) {
  const L = DURAK.length; const para = s.para[i]; const benden = (d) => DURAK[d].tur === 'mekan' && s.yer[d]?.o === i; const yakin = (d) => { const g = DURAK[d].grup; return MEKAN.filter((j) => DURAK[j].grup === g && benden(j)).length; };
  const puan = (a) => { const y = s.yerim[i] + a; const d = y % L; let p = y >= L ? 50 + hasilat(s, i) : 0; const x = DURAK[d]; if (x.tur === 'mekan') { if (!s.yer[d]) p += para >= x.fiyat + 60 ? 110 + x.fiyat * 0.35 + yakin(d) * 70 : 0; else if (s.yer[d].o !== i) p -= s.muaf[i] ? 0 : ucret(s, d); } else p += { bahce: 105, kahve: s.kahvekasa, tramvay: 130, haber: 15 }[x.tur] ?? 20; return p + r() * 12; };
  const enIyi = (l, f) => l.map((x) => [f(x), x]).sort((a, b) => b[0] - a[0])[0][1]; if (s.faz === 'zar') return 'z'; if (s.faz === 'sec') return `g|${enIyi(secenekler(s.zar), (x) => puan(x.a)).i}`;
  if (s.faz === 'tramvay') return `c|${enIyi(Array.from({ length: L }, (_, d) => d).filter((d) => DURAK[d].tur !== 'tramvay'), (d) => puan((d - s.yerim[i] + L) % L))}`;
  const x = isler(s, i); const kalan = s.turSayisi - s.tur; if (x.al && para - DURAK[s.yerim[i]].fiyat >= 40) return 'al'; if (x.devir && kalan > 2 && yakin(s.devir) > 0 && para > devirFiyati(s, s.devir) * 1.6) return 'dv'; const bina = x.bina.filter((j) => para - binaFiyati(j) >= (kalan > 1 ? 160 : 0)); if (bina.length && kalan >= 1) return `i|${enIyi(bina, (j) => DURAK[j].fiyat + yakin(j) * 60)}`; return 'b';
}

// ---------- Kapak Maçı ----------
function kapakHamle(s, o, r) {
  const yon = o === 0 ? -1 : 1; const kale = o === 0 ? 0 : BOY; const [mx, my] = s.yer[MISKET]; let iyi = null; const orta = (KALE[0] + KALE[1]) / 2; const santra = santrada(s); const tehlike = s.kaleIci && (o === 0 ? my > BOY - 45 : my < 45); // misket kendi çizgimde: yana süpürme de denenir
  for (let k = 0; k < 4; k++) { const [x, y] = s.yer[o * 4 + k]; for (const [hx, hy] of [[orta - 30, kale], [orta, kale], [orta + 30, kale], ...(tehlike ? [[-60, my + yon * 60], [KAPAK_EN + 60, my + yon * 60]] : [])]) { const u = hx - mx; const v = hy - my; const b = Math.sqrt(u * u + v * v) || 1; const tx = mx - (u / b) * (k ? 26 : 31); const ty = my - (v / b) * (k ? 26 : 31); let dx = tx - x; let dy = ty - y; const d = Math.sqrt(dx * dx + dy * dy) || 1; dx /= d; dy /= d;
    for (const g of [55, 80, 100]) { const a = Math.round(dx * g); const c = Math.round(dy * g); if (a * a + c * c > 10000) continue; const h = hareket(s.yer, s.yag, o * 4 + k, a, c, s.kaleIci); while (!h.dur) h.adimla(); const [px, py] = h.p[MISKET]; let p = h.gol !== null && santra ? -1000 : h.gol === o ? 1000 : h.gol !== null ? -1000 : yon * (py - my) * 1.2 - Math.abs(px - orta) * 0.25 + (h.misket ? 25 : -20) - (k ? 0 : 35); p += r() * 45; if (!iyi || p > iyi.p) iyi = { p, k, a, c }; } } }
  const sap = () => Math.round((r() - 0.5) * 9); let a = iyi.a + sap(); let c = iyi.c + sap(); while (a * a + c * c > 10000) { a = Math.trunc(a * 0.97); c = Math.trunc(c * 0.97); } return `f|${iyi.k}|${a}|${c}`;
}

/** İstif: sıradaki yükün yeri (harf). */
export function istifSec(o, tohum, r) {
  const y = yuk(tohum, o.n); let iyi = null; for (let d = 0; d < 4; d++) { const g = genislik(kutular(y.b, d)); for (let x = 0; x + g <= EN; x++) { const s = yerlestir(o.kasa, y, x, d); const boy = s.kasa.map((k) => k.length); const bos = s.kasa.flat().filter((m) => m == null).length; let es = 0; s.kasa.forEach((k, a) => k.forEach((m, b) => { if (m != null && k[b + 1] === m) es++; if (m != null && s.kasa[a + 1]?.[b] === m) es++; })); const p = s.puan * 0.9 - (s.tasti ? 9999 : 0) - Math.max(...boy) * 6 - boy.reduce((t, b) => t + b, 0) * 1.5 - bos * 5 + es * 4 + r() * 60; if (!iyi || p > iyi.p) iyi = { p, c: kodla(x, d) }; } } return iyi.c;
}
export const penaltiSec = (r) => `${Math.floor(r() * 6)}${r() < 0.4 ? 's' : 'p'}${Math.floor(r() * 6)}`;

/** Botun düşünme süresi, ms. */
export const DUSUNME = { satranc: 450, dama: 350 };
/** Uzun süren botun parçalara bölünebilen hesabı (parcaliHesap ile yürütülür); öteki oyunlarda null. */
export function botHesabi(oyun, s, r = Math.random) { return { satranc: satrancHesabi, dama: damaHesabi }[oyun]?.(s, r) ?? null; }
export function botHamle(oyun, s, i, t, r = Math.random) {
  const tek = () => parcaliHesap(botHesabi(oyun, s, r), DUSUNME[oyun], Infinity)();
  return { satranc: tek, dama: tek, tavla: () => tavlaHamle(s, r), pisti: () => pistiHamle(s, i, t, r), batak: () => batakHamle(s, i, t, r), poker: () => pokerHamle(s, i, t, r), yuzbir: () => yuzbirHamle(s, i, t), antep: () => antepHamle(s, i, r), kapak: () => kapakHamle(s, i, r), bilardo: () => bilardoHamle(s, i, r), zar: () => 'z' }[oyun]();
}
/** Hamlede açılması gereken kartlar. */
export const acilanlar = (oyun, kod) => { const [k, v] = kod.split('|'); if (['pisti', 'batak'].includes(oyun)) return k === 'o' ? [v] : []; if (oyun !== 'yuzbir') return []; return k === 't' ? [v] : k === 'a' ? v.split(/[;,]/) : k === 'i' ? [v.split('>')[0]] : []; };
/** Sıralı penaltı: vururken nokta ve güç, kalede atlayış. */
export const penaltiVur = (r) => `${Math.floor(r() * 9)}${Math.floor(r() * 9)}${35 + Math.floor(r() * 55)}`;
export const penaltiAtla = (r) => '01235'[Math.floor(r() * 5)];
