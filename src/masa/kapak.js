// Garaj — Kapak Maçı (2 kişi, saf): garaj zemininde gazoz kapaklarını fiskeleyip misketi kaleye sokma.
// Hareket yalnız + − × ÷ ve karekökle hesaplanır; her telefonda virgülüne kadar aynı çıkar, hamle kaydından yeniden oynatılır.
import { karma, bol } from './ortak.js';

export const EN = 300;
export const BOY = 440;
export const KALE = [102, 198]; // kale ağzı (x)
export const MISKET = 8; // cisimler: 0–3 birinci takım, 4–7 ikinci takım (0 ve 4 kaleci), 8 misket
const ESKI_FISKE = 3; // 4.2.1'den önce açılan masalarda misketi bulan arka arkaya bu kadar fiske atar
/** Masa kaydındaki gol sayısı 10 fazlaysa fiskeler birer birer atılır; eski masalar başladıkları kuralla biter. */
export const TEK_TEK = 10;
/** 14 fazlaysa (4.7.1'den beri) santradan atılan gol sayılmaz, faul olur; fiske sınırı da yoktur. */
export const SANTRA = 14;
/** Bu sayıyla (8.1.20'den beri) kapaklar kalenin içine girebilir, misketin tamamı çizgiyi geçmeden gol olmaz. */
export const KALE_ICI = 20;
/** Bu sayıyla (9.1.6'dan beri) yarısından fazlası kaleye giren kapak, fiske bitince kendi yarı sahasına döner. Canlı kural 20'den büyük sayı kabul etmez; 18 hiç kullanılmadı. */
export const YUVA = 18;
/** Kalenin derinliği: en küçük kapak, çizgideki misketin arkasına geçebilir. */
export const DERIN = 48;
const DIREK_R = 5;
/** Masa kaydındaki sayıdan hedef gol. */
export const hedefi = (ek) => (ek === KALE_ICI || ek === YUVA ? 2 : ek > 15 ? ek - SANTRA : ek % TEK_TEK);
export const EN_COK = 60; // eski masalarda maçın toplam fiske sınırı
export const yaricap = (i) => (i === MISKET ? 10 : i % 4 ? 17 : 22);
const kutle = (i) => (i === MISKET ? 0.5 : i % 4 ? 1 : 1.7);
const DIZI = [[150, 408], [75, 325], [225, 325], [150, 268]];
export const dizilis = () => [...DIZI, ...DIZI.map(([x, y]) => [EN - x, BOY - y]), [EN / 2, BOY / 2]].map(([x, y]) => [x, y]);
/** Yağ lekeleri: yeri maçtan maça değişir, iki yarı sahada eştir; üstünden geçen kayar. */
export function lekeler(tohum) { const k = Math.floor(karma(`${tohum}#yag`) / 512); const x = 50 + (k % 200); const y = 120 + (Math.floor(k / 211) % 60); return [[x, y, 30], [EN - x, BOY - y, 30]]; }
/** Kaleye girebilen kapak: çizgi, direkler, yan ağ ve arka ağ. c: [x, y, hız x, hız y], r: yarıçap. */
function kaleDuvari(c, r) {
  if (c[0] <= KALE[0] || c[0] >= KALE[1]) { if (c[1] < r) { c[1] = r; c[3] = -c[3] * 0.8; } else if (c[1] > BOY - r) { c[1] = BOY - r; c[3] = -c[3] * 0.8; } return; }
  const ust = c[1] < BOY / 2; const ic = ust ? -c[1] : c[1] - BOY; // çizgiden içeri girdiği yol
  if (ic > DIREK_R) {
    const a = KALE[0] + DIREK_R + r; const b = KALE[1] - DIREK_R - r; if (c[0] < a) { c[0] = a; c[2] = -c[2] * 0.5; } else if (c[0] > b) { c[0] = b; c[2] = -c[2] * 0.5; }
    if (ic > DERIN - r) { c[1] = ust ? r - DERIN : BOY + DERIN - r; c[2] *= 0.5; c[3] = -c[3] * 0.05; } return; // ağ hızı yutar
  }
  for (const x of KALE) { const u = c[0] - x; const v = c[1] - (ust ? -DIREK_R : BOY + DIREK_R); const d = Math.sqrt(u * u + v * v); if (d >= r + DIREK_R || d === 0) continue; const nx = u / d; const ny = v / d; c[0] = x + nx * (r + DIREK_R); c[1] = c[1] - v + ny * (r + DIREK_R); const g = c[2] * nx + c[3] * ny; if (g < 0) { c[2] -= 1.8 * g * nx; c[3] -= 1.8 * g * ny; } }
}
const DIREK = [[KALE[0], 0], [KALE[1], 0], [KALE[0], BOY], [KALE[1], BOY]];

/** Fiskeyi adım adım yürütür: adimla() bir adım ilerletir, dur olunca biter. ilk: fiskelenen kapağın ilk değdiği cisim. kaleIci: kapaklar kaleye girebilir. */
export function hareket(yer, yag, i, dx, dy, kaleIci = false) {
  const cizgi = kaleIci ? yaricap(MISKET) : 3;
  const p = yer.map(([x, y]) => [x, y, 0, 0]); p[i][2] = dx / 11; p[i][3] = dy / 11; const h = { p, ilk: null, misket: false, gol: null, dur: false, n: 0, ses: 0 };
  h.adimla = () => {
    if (h.dur) return; h.n++; let canli = false;
    for (let a = 0; a < p.length; a++) {
      const c = p[a]; if (c[2] === 0 && c[3] === 0) continue; c[0] += c[2]; c[1] += c[3]; const r = yaricap(a);
      let f = 0.98; for (const [x, y, q] of yag) { const u = c[0] - x; const v = c[1] - y; if (u * u + v * v < q * q) f = 0.996; } c[2] *= f; c[3] *= f;
      const hiz = Math.sqrt(c[2] * c[2] + c[3] * c[3]); if (hiz < 0.07) { c[2] = 0; c[3] = 0; } else { const k = (hiz - 0.012) / hiz; c[2] *= k; c[3] *= k; canli = true; }
      if (c[0] < r) { c[0] = r; c[2] = -c[2] * 0.8; } else if (c[0] > EN - r) { c[0] = EN - r; c[2] = -c[2] * 0.8; }
      if (kaleIci && a !== MISKET) kaleDuvari(c, r); else if (a === MISKET && c[0] > KALE[0] && c[0] < KALE[1]) { if (c[1] < -cizgi) { h.gol = 0; h.dur = true; return; } if (c[1] > BOY + cizgi) { h.gol = 1; h.dur = true; return; } } else if (c[1] < r) { c[1] = r; c[3] = -c[3] * 0.8; } else if (c[1] > BOY - r) { c[1] = BOY - r; c[3] = -c[3] * 0.8; }
      if (a === MISKET) for (const [x, y] of DIREK) { const u = c[0] - x; const v = c[1] - y; const d = Math.sqrt(u * u + v * v); if (d < r + 5 && d > 0) { const nx = u / d; const ny = v / d; c[0] = x + nx * (r + 5); c[1] = y + ny * (r + 5); const g = c[2] * nx + c[3] * ny; if (g < 0) { c[2] -= 1.8 * g * nx; c[3] -= 1.8 * g * ny; } } }
    }
    for (let a = 0; a < p.length; a++) for (let b = a + 1; b < p.length; b++) {
      const A = p[a]; const B = p[b]; const u = B[0] - A[0]; const v = B[1] - A[1]; const t = yaricap(a) + yaricap(b); const k = u * u + v * v; if (k >= t * t || k === 0) continue;
      const d = Math.sqrt(k); const nx = u / d; const ny = v / d; const ma = kutle(a); const mb = kutle(b); const g = t - d; A[0] -= nx * g * mb / (ma + mb); A[1] -= ny * g * mb / (ma + mb); B[0] += nx * g * ma / (ma + mb); B[1] += ny * g * ma / (ma + mb);
      const w = (B[2] - A[2]) * nx + (B[3] - A[3]) * ny; if (a === i || b === i) { const o = a === i ? b : a; if (h.ilk === null) h.ilk = o; if (o === MISKET) h.misket = true; }
      if (w < 0) { const j = -1.88 * w / (1 / ma + 1 / mb); A[2] -= j * nx / ma; A[3] -= j * ny / ma; B[2] += j * nx / mb; B[3] += j * ny / mb; canli = true; h.ses++; }
    }
    if (kaleIci) { const y = p[MISKET][1]; if (y < -cizgi || y > BOY + cizgi) { h.gol = y < 0 ? 0 : 1; h.dur = true; return; } } // çarpışmayla çizgiyi geçti
    if (!canli || h.n > 1500) h.dur = true;
  };
  return h;
}
const bellek = new Map();
function atis(yer, yag, i, dx, dy, kaleIci) {
  const k = `${yer.join(';')}|${yag.join(';')}|${i}|${dx}|${dy}|${kaleIci}`; let r = bellek.get(k);
  if (!r) { const h = hareket(yer, yag, i, dx, dy, kaleIci); while (!h.dur) h.adimla(); r = { yer: h.p.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]), ilk: h.ilk, misket: h.misket, gol: h.gol }; if (bellek.size > 3000) bellek.clear(); bellek.set(k, r); } return { ...r, yer: r.yer.map((x) => [...x]) };
}

export function kapakKur({ ilk, bahis, ek, tohum }) { return { oyun: 'kapak', n: 2, bahis, hedef: hedefi(ek), tekTek: ek > TEK_TEK, santra: ek > 15, kaleIci: ek === KALE_ICI || ek === YUVA, yuva: ek === YUVA, faz: 'oyna', sira: ilk, aktif: [true, true], kacirdi: [0, 0], skor: [0, 0], yer: dizilis(), yag: lekeler(tohum), fiske: 1, atis: 0, son: null, bitti: null }; }
/** Kapağın döneceği yer: diziliş yeri boşsa orası, değilse kendi yarı sahasında ona en yakın boş nokta. */
function yuvaYeri(yer, i) {
  const r = yaricap(i); const [ex, ey] = dizilis()[i]; const bos = (x, y) => yer.every(([a, b], j) => { const t = r + yaricap(j) + 2; return j === i || (a - x) * (a - x) + (b - y) * (b - y) >= t * t; }); if (bos(ex, ey)) return [ex, ey];
  let en = null; for (let a = r + 6; a <= EN - r - 6; a += 6) for (let b = BOY / 2 + r + 6; b <= BOY - r - 6; b += 6) { const [x, y] = i < 4 ? [a, b] : [EN - a, BOY - b]; const u = (x - ex) * (x - ex) + (y - ey) * (y - ey); if ((!en || u < en[2]) && bos(x, y)) en = [x, y, u]; }
  return en ? [en[0], en[1]] : [ex, ey];
}
/** Merkezi kale çizgisini geçmiş kapakları sahaya döndürür: [[kapak, x, y]]. */
function yuvayaDon(yer) { const l = []; for (let i = 0; i < MISKET; i++) if (yer[i][1] < 0 || yer[i][1] > BOY) { yer[i] = yuvaYeri(yer, i); l.push([i, ...yer[i]]); } return l; }
const bitir = (s, kim, neden) => { s.sira = -1; s.bitti = { pay: bol(2 * s.bahis, kim, 2), kazanan: kim, neden }; };
/** Misket dizilişten beri ortada duruyor: buradan atılan gol santradan sayılır. */
export const santrada = (s) => s.santra && s.yer[MISKET][0] === EN / 2 && s.yer[MISKET][1] === BOY / 2;
const gecir = (s) => { s.sira = 1 - s.sira; s.fiske = 1; };
/** f|kapak (0–3)|dx|dy: −100 ile 100 arası tam sayılar, gücü uzunluğu. */
export function kapakUygula(s, o, h) {
  const [k, c, a, b] = h.split('|'); const [i, dx, dy] = [c, a, b].map(Number); if (s.sira !== o) throw new Error('Sıra onda değil');
  const g = dx * dx + dy * dy; if (k !== 'f' || ![0, 1, 2, 3].includes(i) || !Number.isInteger(dx) || !Number.isInteger(dy) || g > 10100 || g < 36) throw new Error('Geçersiz fiske');
  const santra = santrada(s); const once = { yer: s.yer.map((x) => [...x]), skor: [...s.skor] }; const n = o * 4 + i; const r = atis(s.yer, s.yag, n, dx, dy, s.kaleIci); s.kacirdi[o] = 0; s.atis++; s.yer = r.yer; let sonuc = '';
  const rakip = r.ilk !== null && r.ilk !== MISKET && Math.floor(r.ilk / 4) !== o;
  if (r.gol !== null && santra) { sonuc = 'santra'; s.yer = dizilis(); gecir(s); } else if (r.gol !== null) { s.skor[r.gol]++; sonuc = 'gol'; s.yer = dizilis(); s.sira = 1 - r.gol; s.fiske = 1; if (s.skor[r.gol] >= s.hedef) bitir(s, [r.gol], 'gol'); } else if (s.tekTek) { sonuc = r.misket ? 'buldu' : 'iska'; gecir(s); } else if (rakip) { sonuc = 'faul'; gecir(s); } else if (r.misket && s.fiske < ESKI_FISKE) { sonuc = 'devam'; s.fiske++; } else { sonuc = r.misket ? 'hak' : 'iska'; gecir(s); }
  const donus = s.yuva && r.gol === null ? yuvayaDon(s.yer) : [];
  s.son = { ...once, o, i: n, dx, dy, n: s.atis, sonuc, gol: r.gol, ...(donus.length ? { donus } : {}) };
  if (!s.bitti && !s.santra && s.atis >= EN_COK) { const [x, y] = s.skor; bitir(s, x === y ? [0, 1] : [x > y ? 0 : 1], 'duduk'); }
}
export const KAPAK_KACIRMA = 3;
/** Süresi dolanın sırası geçer; üst üste üçüncüde maçı bırakmış sayılır (true). */
export function kapakGec(s, o) { s.kacirdi[o]++; if (s.kacirdi[o] >= KAPAK_KACIRMA) { kapakDus(s, o); return true; } gecir(s); return false; }
export function kapakDus(s, o) { if (!s.aktif[o]) return; s.aktif[o] = false; bitir(s, [1 - o], 'kalan'); }
