// Garaj — Penaltı (2 kişi, saf). Her turda iki oyuncu da hem vuruşunu hem atlayacağı yeri gizlice seçer.
// Seçim önce mühürlenir (h), iki mühür de gelince açılır (r): kimse rakibinin seçimini önceden göremez, kendi seçimini değiştiremez.
import { karma, bol } from './ortak.js';

export const BOLGE = ['Sol üst', 'Orta üst', 'Sağ üst', 'Sol alt', 'Orta alt', 'Sağ alt'];
export const AUT = 22; // sert vuruşun kaleyi bulmama olasılığı (%)
const UZATMA = 5;
export const muhur = (secim, tuz, tohum, tur) => karma(`${secim}|${tuz}|${tohum}|${tur}`).toString(36);
export function penaltiKur({ bahis, ek, tohum }) { return { oyun: 'penalti', n: 2, bahis, tohum, atis: ek, tur: 1, faz: 'sec', sira: -1, aktif: [true, true], muhur: [null, null], acik: [null, null], skor: [0, 0], gecmis: [], bitti: null }; }
export const penaltiBekleyen = (s) => [0, 1].filter((i) => (s.faz === 'sec' ? !s.muhur[i] : !s.acik[i]));
/** Vuruş: plase kaleyi hep bulur ama kaleci o tarafa atladıysa kurtarır; sert vuruşu yalnız tam o köşeye atlayan kurtarır, bazen auta gider. */
export function vurus(bolge, sert, atlama, sans) { if (sert && sans < AUT) return 'aut'; return (sert ? atlama === bolge : atlama % 3 === bolge % 3) ? 'kurtardi' : 'gol'; }
const bitir = (s, kim, neden) => { s.bitti = { pay: bol(2 * s.bahis, kim, 2), kazanan: kim, neden }; };
/** h|mühür; r|seçim|tuz. Seçim: vuruş bölgesi (0–5), p ya da s (plase, sert), atlanacak bölge (0–5). */
export function penaltiUygula(s, i, h) {
  const [k, a, b] = h.split('|'); if (k === 'h' && s.faz === 'sec' && !s.muhur[i] && /^[0-9a-z]{4,16}$/.test(a ?? '')) { s.muhur[i] = a; if (s.muhur[0] && s.muhur[1]) s.faz = 'ac'; return; }
  if (k !== 'r' || s.faz !== 'ac' || s.acik[i] || !/^[0-5][ps][0-5]$/.test(a ?? '') || (b ?? '').length < 12 || muhur(a, b, s.tohum, s.tur) !== s.muhur[i]) throw new Error('Geçersiz hamle');
  s.acik[i] = { v: a, tuz: b }; if (!s.acik[0] || !s.acik[1]) return;
  const g = [0, 1].map((x) => { const [vb, t] = s.acik[x].v; const at = Number(s.acik[1 - x].v[2]); const sonuc = vurus(Number(vb), t === 's', at, Math.floor(karma(`${s.acik[0].tuz}|${s.acik[1].tuz}|${x}`) / 4096) % 100); if (sonuc === 'gol') s.skor[x]++; return { bolge: Number(vb), sert: t === 's', atlama: at, sonuc }; });
  s.gecmis.push(g); s.muhur = [null, null]; s.acik = [null, null]; s.faz = 'sec'; const fark = Math.abs(s.skor[0] - s.skor[1]); const kalan = Math.max(0, s.atis - s.tur); const bit = s.tur; s.tur++;
  if (fark > kalan) bitir(s, [s.skor[0] > s.skor[1] ? 0 : 1], 'penalti'); else if (bit >= s.atis + UZATMA) bitir(s, [0, 1], 'esit');
}
export function penaltiDus(s, i) { if (!s.aktif[i]) return; s.aktif[i] = false; bitir(s, [1 - i], 'kalan'); }
