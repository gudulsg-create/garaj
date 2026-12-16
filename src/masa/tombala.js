// Garaj — tombala (2–10 kişi, saf). Kartlar ve çekiliş sırası masanın başlama anından çıkar; her ARA'da bir sayı çekilir.
// Ödülü, tamamladıktan sonra düğmeye ilk basan alır. Kimse basmazsa 15 saniye sonra ilk tamamlayana kendiliğinden verilir.
import { karma, bol } from './ortak.js';

export const ARA = 4000;
export const GIRIS = 6000;
const BEKLE = 15000;
export const TOMBALA_SURE = 400; // 90 sayı, giriş ve bekleme payı (sn)
export const ODUL = [['1. çinko', 20], ['2. çinko', 30], ['Tombala', 50]]; // ad, ortadaki coinin yüzdesi
const uretec = (tohum) => { let i = 0; return (n) => Math.floor(karma(`${tohum}#${i++}`) / 4096) % n; };
const karisik = (l, r) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sutun = (c) => (c === 0 ? [1, 9] : c === 8 ? [80, 90] : [c * 10, c * 10 + 9]);

/** 3 satır × 9 sütun; her satırda 5 sayı, her sütunda 1–3 sayı, sayılar yukarıdan aşağı artar. Boş kare 0. */
export function kartUret(tohum) {
  const r = uretec(tohum); const say = Array(9).fill(1); for (let k = 0; k < 6;) { const c = r(9); if (say[c] < 3) { say[c]++; k++; } }
  const kart = [0, 1, 2].map(() => Array(9).fill(0)); const yuk = [0, 0, 0];
  for (const c of karisik([0, 1, 2, 3, 4, 5, 6, 7, 8], r)) {
    const satir = karisik([0, 1, 2], r).sort((a, b) => yuk[a] - yuk[b]).slice(0, say[c]).sort(); const [a, b] = sutun(c); const l = karisik(Array.from({ length: b - a + 1 }, (_, i) => a + i), r).slice(0, say[c]).sort((x, y) => x - y);
    satir.forEach((s, i) => { kart[s][c] = l[i]; yuk[s]++; });
  } return kart;
}
export const cekilisSirasi = (tohum) => karisik(Array.from({ length: 90 }, (_, i) => i + 1), uretec(`${tohum}#cekilis`));

export function tombalaKur({ n, bahis, ek, tohum, z }) {
  const sira = cekilisSirasi(tohum); const yer = []; sira.forEach((x, i) => { yer[x] = i + 1; });
  const kart = Array.from({ length: n }, (_, i) => Array.from({ length: ek }, (_, k) => kartUret(`${tohum}#kart${i}-${k}`)));
  const an = kart.map((l) => { const t = l.map((k) => k.map((s) => Math.max(...s.filter(Boolean).map((x) => yer[x]))).sort((a, b) => a - b)); return [0, 1, 2].map((p) => Math.min(...t.map((x) => x[p]))); }); // her ödülün kaçıncı çekilişte tamamlandığı
  return { oyun: 'tombala', n, bahis, z0: z, faz: 'oyna', sira: -1, aktif: Array(n).fill(true), cekilis: sira, kart, an, istek: [], odul: [null, null, null], bitti: null };
}
export const cekilen = (s, t) => Math.max(0, Math.min(90, Math.floor((t - s.z0 - GIRIS) / ARA) + 1));
const zamani = (s, k) => s.z0 + GIRIS + (k - 1) * ARA;
export const tamamMi = (s, i, p, t) => cekilen(s, t) >= s.an[i][p];
/** t anına kadar kazanılan ödülleri belirler; tombala çıkınca oyun biter. */
export function tombalaCoz(s, t) {
  for (const p of [0, 1, 2]) {
    if (s.odul[p]) continue; const ilk = Math.min(...s.an.map((a) => a[p])); const son = zamani(s, ilk) + BEKLE;
    const i = s.istek.filter((x) => x.p === p && x.z >= zamani(s, s.an[x.i][p])).sort((a, b) => a.z - b.z)[0];
    if (i && i.z <= son) s.odul[p] = { kim: [i.i], z: i.z }; else if (t >= son) s.odul[p] = { kim: s.an.map((a, k) => (a[p] === ilk ? k : -1)).filter((k) => k >= 0), z: son, kendi: true };
  }
  if (s.odul[2] && !s.odul[1]) { const ilk = Math.min(...s.an.map((a) => a[1])); s.odul[1] = { kim: [s.an.findIndex((a) => a[1] === ilk)], z: t, kendi: true }; }
  if (s.odul[2]) { const top = s.n * s.bahis; const pay = Array(s.n).fill(0); const b1 = Math.floor((top * ODUL[0][1]) / 100); const b2 = Math.floor((top * ODUL[1][1]) / 100); [b1, b2, top - b1 - b2].forEach((x, p) => bol(x, s.odul[p].kim, s.n).forEach((y, k) => { pay[k] += y; })); s.bitti = { pay, kazanan: s.odul[2].kim, neden: 'tombala' }; }
  return s;
}
/** c|ödül: "benim" de; k: süresi gelen ödülleri dağıt. */
export function tombalaUygula(s, i, h, deger, z) { const [k, v] = h.split('|'); if (k === 'c' && ['0', '1', '2'].includes(v)) { if (!s.odul[v]) s.istek.push({ i, p: Number(v), z }); } else if (k !== 'k') throw new Error('Geçersiz hamle'); tombalaCoz(s, z); }
export const tombalaDus = () => {}; // tombalada karar yok: telefonu kapansa da kartı oynar
export const tombalaBitir = (s) => tombalaCoz(s, Infinity);
