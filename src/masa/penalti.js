// Garaj — Penaltı (2 kişi, saf). Sıralı düzen: biri vurur öbürü kurtarır, sonra yer değişirler.
// Klasik düzen (her turda ikisi de hem vurur hem kurtarır) eski maçlar ve sayfası yenilenmemiş rakip için durur.
// Düzen: iki telefon da ilk seçimden önce 'x|9' işaretini yollarsa sıralı. Eski sayfa bu işareti yok sayar, kendi hamlesiyle klasiği başlatır.
// Seçim önce mühürlenir (h), iki mühür de gelince açılır (r): kimse rakibinin seçimini önceden göremez, kendi seçimini değiştiremez.
import { karma, bol } from './ortak.js';

export const BOLGE = ['Sol üst', 'Orta üst', 'Sağ üst', 'Sol alt', 'Orta alt', 'Sağ alt'];
export const AUT = 22; // sert vuruşun kaleyi bulmama olasılığı (%)
const UZATMA = 5;
export const muhur = (secim, tuz, tohum, tur) => karma(`${secim}|${tuz}|${tohum}|${tur}`).toString(36);
export function penaltiKur({ bahis, ek, tohum }) { return { oyun: 'penalti', n: 2, bahis, tohum, atis: ek, tur: 1, faz: 'sec', sira: -1, aktif: [true, true], muhur: [null, null], acik: [null, null], skor: [0, 0], gecmis: [], bitti: null, mod: null, hazir: [false, false], vuran: 0, no: 1, vur: [[], []], son: null }; }
export function penaltiHazir(s, i) { if (s.mod) return; s.hazir[i] = true; if (s.hazir[0] && s.hazir[1]) { s.mod = 'sirali'; s.vuran = karma(`${s.tohum}|ilk`) % 2; } }
export const penaltiBekleyen = (s) => [0, 1].filter((i) => (s.faz === 'sec' ? !s.muhur[i] : !s.acik[i]));
/** Vuruş: plase kaleyi hep bulur ama kaleci o tarafa atladıysa kurtarır; sert vuruşu yalnız tam o köşeye atlayan kurtarır, bazen auta gider. */
export function vurus(bolge, sert, atlama, sans) { if (sert && sans < AUT) return 'aut'; return (sert ? atlama === bolge : atlama % 3 === bolge % 3) ? 'kurtardi' : 'gol'; }
const bitir = (s, kim, neden) => { s.bitti = { pay: bol(2 * s.bahis, kim, 2), kazanan: kim, neden }; };
// güç çubuğu: altı yavaş, arası temiz, üstü sert
export const YAVAS = 45;
export const SERT = 80;
/** Topun gittiği bölge (0–5). x: 0 sol – 8 sağ, y: 0 yer – 8 üst direk */
export const hedefBolge = (x, y) => (y >= 5 ? 0 : 3) + (x <= 2 ? 0 : x >= 6 ? 2 : 1);
/** Auta gitme olasılığı (%): yalnız sert vuruşta; köşeye ve direğe yakınken artar. */
export const autSansi = (x, y, guc) => (guc <= SERT ? 0 : Math.min(85, 10 + (guc - SERT) * 2 + (x === 0 || x === 8 ? 12 : 0) + (y === 8 ? 12 : 0)));
/** Kaleci: 0 sol üst, 1 yerinde, 2 sağ üst, 3 sol yer, 5 sağ yer. Yerinde duran ortayı, atlayan tam köşesini tutar; yavaş vuruşta o yanın öbür köşesine de yetişir. */
export function siraliVurus(x, y, guc, atlama, sans) { if (sans < autSansi(x, y, guc)) return 'aut'; const b = hedefBolge(x, y); if (b % 3 !== atlama % 3) return 'gol'; return b % 3 === 1 || b === atlama || guc < YAVAS ? 'kurtardi' : 'gol'; }
/** Sıralı düzen. a|mühür; b|seçim|tuz. Vuranın seçimi: x, y (0–8) ve iki haneli güç; kalecininki: atlayış. */
function siraliUygula(s, i, [k, a, b]) {
  if (k === 'h' || k === 'r') return; // işaretle aynı anda yola çıkmış klasik hamle
  if (k === 'a' && s.faz === 'sec' && !s.muhur[i] && /^[0-9a-z]{4,16}$/.test(a ?? '')) { s.muhur[i] = a; if (s.muhur[0] && s.muhur[1]) s.faz = 'ac'; return; }
  const v = s.vuran; const r = 1 - v; if (k !== 'b' || s.faz !== 'ac' || s.acik[i] || !(i === v ? /^[0-8][0-8]\d\d$/ : /^[01235]$/).test(a ?? '') || (b ?? '').length < 12 || muhur(a, b, s.tohum, `y${s.no}`) !== s.muhur[i]) throw new Error('Geçersiz hamle');
  s.acik[i] = { v: a, tuz: b }; if (!s.acik[0] || !s.acik[1]) return;
  const c = s.acik[v].v; const [x, y, guc] = [Number(c[0]), Number(c[1]), Number(c.slice(2))]; const atlama = Number(s.acik[r].v); const sonuc = siraliVurus(x, y, guc, atlama, Math.floor(karma(`${s.acik[0].tuz}|${s.acik[1].tuz}|${v}`) / 4096) % 100); if (sonuc === 'gol') s.skor[v]++;
  s.son = { i: v, x, y, guc, bolge: hedefBolge(x, y), atlama, sonuc }; s.vur[v].push(s.son); s.muhur = [null, null]; s.acik = [null, null]; s.faz = 'sec'; s.no++; s.vuran = r;
  const n = s.vur.map((l) => l.length); const hedef = Math.max(s.atis, ...n); const onde = [0, 1].find((x) => s.skor[x] > s.skor[1 - x] + hedef - n[1 - x]); if (onde !== undefined) bitir(s, [onde], 'penalti'); else if (n[0] === n[1] && n[0] >= s.atis + UZATMA) bitir(s, [0, 1], 'esit');
}
/** h|mühür; r|seçim|tuz. Seçim: vuruş bölgesi (0–5), p ya da s (plase, sert), atlanacak bölge (0–5). */
export function penaltiUygula(s, i, h) {
  if (s.mod === 'sirali') { siraliUygula(s, i, h.split('|')); return; } s.mod = 'klasik';
  const [k, a, b] = h.split('|'); if (k === 'h' && s.faz === 'sec' && !s.muhur[i] && /^[0-9a-z]{4,16}$/.test(a ?? '')) { s.muhur[i] = a; if (s.muhur[0] && s.muhur[1]) s.faz = 'ac'; return; }
  if (k !== 'r' || s.faz !== 'ac' || s.acik[i] || !/^[0-5][ps][0-5]$/.test(a ?? '') || (b ?? '').length < 12 || muhur(a, b, s.tohum, s.tur) !== s.muhur[i]) throw new Error('Geçersiz hamle');
  s.acik[i] = { v: a, tuz: b }; if (!s.acik[0] || !s.acik[1]) return;
  const g = [0, 1].map((x) => { const [vb, t] = s.acik[x].v; const at = Number(s.acik[1 - x].v[2]); const sonuc = vurus(Number(vb), t === 's', at, Math.floor(karma(`${s.acik[0].tuz}|${s.acik[1].tuz}|${x}`) / 4096) % 100); if (sonuc === 'gol') s.skor[x]++; return { bolge: Number(vb), sert: t === 's', atlama: at, sonuc }; });
  s.gecmis.push(g); s.muhur = [null, null]; s.acik = [null, null]; s.faz = 'sec'; const fark = Math.abs(s.skor[0] - s.skor[1]); const kalan = Math.max(0, s.atis - s.tur); const bit = s.tur; s.tur++;
  if (fark > kalan) bitir(s, [s.skor[0] > s.skor[1] ? 0 : 1], 'penalti'); else if (bit >= s.atis + UZATMA) bitir(s, [0, 1], 'esit');
}
export function penaltiDus(s, i) { if (!s.aktif[i]) return; s.aktif[i] = false; bitir(s, [1 - i], 'kalan'); }
