// Garaj — 101 (tek el, 4 kişi, tekli ya da eşli: karşılıklı oturanlar eş, 0-2 ve 1-3). Taş: 0–103 (renk = (t%52)/13, sayı = t%13+1, her taştan iki tane), 104–105 sahte okey.
// Taşlara adla erişilir: "i-j" i. oyuncunun dağıtılan j. taşı, "p-j" ortadaki j. taş (p-0 gösterge). Değerler yalnız açılınca herkese görünür.
import { bol } from './ortak.js';

const EKSIK = 'EKSIK';
export const yuzbirDagit = (s, karistir) => {
  let d; do d = karistir(106); while (d[105] >= 104); // gösterge sahte okey olmaz
  const e = {}; let k = 0;
  for (let i = 0; i < 4; i++) { e[i] = d.slice(k, k + (i === s.ilk ? 22 : 21)); k += e[i].length; }
  return { e, p: [d[105], ...d.slice(k, 105)] };
};
const ORTA = 20; // ortada çekilecek taş

/** Taşın bu oyundaki yüzü: {okey:true} ya da {r, n} (sahte okey, okeyin yerine geçtiği taştır). */
export function yuz(t, okey) { if (t >= 104) return { r: okey.r, n: okey.n, sahte: true }; const r = Math.floor((t % 52) / 13); const n = (t % 13) + 1; return r === okey.r && n === okey.n ? { okey: true } : { r, n }; }
export const okeyBul = (g) => ({ r: Math.floor((g % 52) / 13), n: ((g % 13) + 1) % 13 + 1 });

/** Sıralı taşlar geçerli per mi? → {tur:'seri'|'grup', toplam} ya da null. 12-13-1 geçmez. */
export function perCoz(l, okey) {
  if (l.length < 3) return null; const y = l.map((t) => yuz(t, okey)); const g = y.filter((x) => !x.okey); if (!g.length) return null;
  if (l.length <= 4 && g.every((x) => x.n === g[0].n) && new Set(g.map((x) => x.r)).size === g.length) return { tur: 'grup', toplam: g[0].n * l.length };
  const k = y.findIndex((x) => !x.okey); const bas = y[k].n - k;
  if (bas < 1 || bas + l.length - 1 > 13 || !y.every((x, i) => x.okey || (x.r === g[0].r && x.n === bas + i))) return null;
  return { tur: 'seri', toplam: l.length * bas + (l.length * (l.length - 1)) / 2 };
}
export const ciftMi = (l, okey) => { if (l.length !== 2) return false; const [a, b] = l.map((t) => yuz(t, okey)); return a.okey || b.okey || (a.r === b.r && a.n === b.n); };

/** Seçilen taşları geçerli per sırasına dizer: [{ref, t}] → aynı liste sıralı ya da null. */
export function perDiz(l, okey) {
  if (perCoz(l.map((x) => x.t), okey)) return l;
  const joker = l.filter((x) => yuz(x.t, okey).okey); const g = l.filter((x) => !yuz(x.t, okey).okey).sort((a, b) => yuz(a.t, okey).n - yuz(b.t, okey).n); if (!g.length) return null;
  const s = [g[0]]; const j = [...joker];
  for (let i = 1; i < g.length; i++) { let fark = yuz(g[i].t, okey).n - yuz(g[i - 1].t, okey).n - 1; if (fark < 0) return null; for (; fark > 0; fark--) { if (!j.length) return null; s.push(j.pop()); } s.push(g[i]); }
  while (j.length) { const x = j.pop(); if (perCoz([...s, x].map((y) => y.t), okey)) s.push(x); else s.unshift(x); }
  return perCoz(s.map((x) => x.t), okey) ? s : null;
}
/** Taş yerdeki pere eklenince oluşan yeni sıra ya da null. */
export function isle(per, t, okey, al) { const v = (l) => l.map(al); const l = per.ref; if (per.tur === 'cift') return null; if (perCoz([...v(l), al(t)], okey)) return [...l, t]; if (perCoz([al(t), ...v(l)], okey)) return [t, ...l]; return null; }

/** Eldeki en yüksek toplamlı per dizilimi. zorunlu: mutlaka kullanılacak taşın ref'i. */
export function enIyiPerler(taslar, okey, { zorunlu = null, enCokTas = false } = {}) {
  const yer = Array.from({ length: 52 }, () => []); const joker = [];
  for (const x of taslar) { const y = yuz(x.t, okey); if (y.okey) joker.push(x.ref); else yer[y.r * 13 + y.n - 1].push(x.ref); }
  const aday = Array.from({ length: 52 }, () => []); const hepsi = []; // tek taş + iki okey perCoz'da grup sayıldığından seri adayı olmaz
  const ekle = (tip, toplam) => { for (let m = 0; m < 1 << tip.length; m++) { const g = tip.filter((_, i) => !(m >> i & 1)); const w = tip.length - g.length; if (!g.length || (w > 1 && g.length === 1 && tip[1] - tip[0] === 1) || w > joker.length || g.some((k) => !yer[k].length)) continue; const a = { tip: tip.map((k, i) => (m >> i & 1 ? -1 : k)), g, w, toplam, n: tip.length }; aday[Math.min(...g)].push(a); hepsi.push(a); } };
  for (let r = 0; r < 4; r++) for (let n = 1; n <= 11; n++) for (let u = 3; u <= 5 && n + u - 1 <= 13; u++) ekle(Array.from({ length: u }, (_, i) => r * 13 + n - 1 + i), u * n + (u * (u - 1)) / 2);
  for (let n = 1; n <= 13; n++) { const t = [0, 1, 2, 3].map((r) => r * 13 + n - 1); ekle(t, n * 4); for (let x = 0; x < 4; x++) ekle(t.filter((_, i) => i !== x), n * 3); }
  const bellek = new Map(); const puan = (a) => (enCokTas ? a.n * 1000 + a.toplam : a.toplam * 100 + a.n); const bos = { p: 0, l: null };
  const coz = (say, w, i) => {
    while (i < 52 && !say[i]) i++; if (i === 52) return bos; const k = `${say.join('')}${w}`; const b = bellek.get(k); if (b) return b;
    say[i]--; let iyi = coz(say, w, i); say[i]++;
    for (const a of aday[i]) { if (a.w > w || a.g.some((x) => !say[x])) continue; for (const x of a.g) say[x]--; const s = coz(say, w - a.w, i); for (const x of a.g) say[x]++; if (s.p + puan(a) > iyi.p) iyi = { p: s.p + puan(a), l: { a, s: s.l } }; }
    bellek.set(k, iyi); return iyi;
  };
  const say = yer.map((x) => x.length); let sonuc = coz(say, joker.length, 0);
  if (zorunlu) {
    const z = taslar.find((x) => x.ref === zorunlu); const y = yuz(z.t, okey); sonuc = bos; const tip = y.okey ? -1 : y.r * 13 + y.n - 1;
    for (const a of hepsi) { if (tip === -1 ? !a.w : !a.g.includes(tip)) continue; for (const x of a.g) say[x]--; const s = coz(say, joker.length - a.w, 0); for (const x of a.g) say[x]++; if (s.p + puan(a) > sonuc.p) sonuc = { p: s.p + puan(a), l: { a, s: s.l } }; }
    if (tip >= 0) yer[tip].sort((a, b) => (b === zorunlu) - (a === zorunlu)); else joker.sort((a, b) => (b === zorunlu) - (a === zorunlu));
  }
  const kalan = yer.map((x) => [...x]); const jk = [...joker]; const perler = []; let toplam = 0;
  for (let d = sonuc.l; d; d = d.s) { perler.push(d.a.tip.map((t) => (t < 0 ? jk.shift() : kalan[t].shift()))); toplam += d.a.toplam; }
  return { perler, toplam };
}
export function ciftler(taslar, okey) {
  const m = {}; const joker = []; const l = []; for (const x of taslar) { const y = yuz(x.t, okey); if (y.okey) joker.push(x.ref); else (m[`${y.r}.${y.n}`] ??= []).push(x.ref); }
  for (const r of Object.values(m)) while (r.length > 1) l.push([r.pop(), r.pop()]);
  for (const r of Object.values(m)) if (r.length && joker.length) l.push([r.pop(), joker.pop()]); return l;
}

/** Süre dolunca atılacak taş: perde ve çiftte olmayan, okey olmayan, komşusu en az taş. */
export function atilacakTas(taslar, okey, acti = null) {
  const perde = new Set(acti === 'cift' ? [] : enIyiPerler(taslar, okey, { enCokTas: true }).perler.flat()); const cift = new Set(ciftler(taslar, okey).flat());
  const y = Object.fromEntries(taslar.map((x) => [x.ref, yuz(x.t, okey)]));
  const deger = (x) => { const a = y[x.ref]; if (a.okey) return 1e6; const komsu = taslar.filter((z) => z !== x && !y[z.ref].okey && ((y[z.ref].n === a.n && y[z.ref].r !== a.r) || (y[z.ref].r === a.r && Math.abs(y[z.ref].n - a.n) <= 2 && y[z.ref].n !== a.n))).length; return (perde.has(x.ref) ? 1e4 : 0) + (cift.has(x.ref) ? 1e3 : 0) + (acti ? 0 : komsu * 20) + (acti ? -a.n : a.n); };
  return [...taslar].sort((a, b) => deger(a) - deger(b))[0].ref;
}

export function yuzbirKur({ ilk, bahis, ek }) { return { oyun: 'yuzbir', n: 4, ilk, bahis, esli: ek === 2, faz: 'dagit', el: 1, sira: ilk, aktif: [true, true, true, true], tas: null, p: 1, cekti: true, alinan: null, actiBu: false, acti: [null, null, null, null], kacirdi: [0, 0, 0, 0], yer: [], atilan: [[], [], [], []], son: null, okey: null, bitti: null, olay: null }; }
const sonraki = (s, i) => { do i = (i + 1) % 4; while (!s.aktif[i]); return i; };
/** Oyuncunun takımı: eşlide kendisi ve karşısındaki, teklide yalnız kendisi. */
export const yuzbirTakim = (s, i) => (s.esli ? [i % 2, (i % 2) + 2] : [i]);
const bit = (s, i, neden) => { const k = yuzbirTakim(s, i).filter((j) => s.aktif[j]); s.bitti = { pay: bol(4 * s.bahis, k, 4), kazanan: k, neden }; s.sira = -1; };

/** Ortada taş bitti: elini açanların kalan taşları sayılır (okey 101, çift açana iki kat), açmayan 202 ceza yer. En az ceza kazanır. */
function say(s, deger) {
  const ceza = [0, 1, 2, 3].map((i) => { if (!s.aktif[i]) return Infinity; if (!s.acti[i]) return 202; let t = 0; for (const r of s.tas[i]) { const v = deger(1, r); if (v === null) return null; const y = yuz(v, s.okey); t += y.okey ? 101 : y.n; } return s.acti[i] === 'cift' ? t * 2 : t; });
  if (ceza.includes(null)) return; s.ceza = ceza.map((x) => (x === Infinity ? null : x));
  if (!s.acti.some((a, i) => a && s.aktif[i])) { s.bitti = { pay: Array(4).fill(s.bahis), kazanan: [], neden: 'kimseacmadi' }; return; }
  const top = (i) => { const l = yuzbirTakim(s, i).filter((j) => s.aktif[j]); return l.length ? l.reduce((t, j) => t + ceza[j], 0) : Infinity; }; const tc = [0, 1, 2, 3].map(top); const az = Math.min(...tc);
  const k = tc.map((x, i) => (x === az && s.aktif[i] ? i : -1)).filter((i) => i >= 0); s.bitti = { pay: bol(4 * s.bahis, k, 4), kazanan: k, neden: 'tasbitti' };
}
export const yuzbirBekleyen = (s, deger) => (s.faz === 'say' ? [0, 1, 2, 3].filter((i) => s.aktif[i] && s.acti[i] && s.tas[i].some((r) => deger(1, r) === null)) : s.sira >= 0 ? [s.sira] : []);

export function yuzbirIlerle(s, { deste, deger }) {
  if (s.faz === 'say' && !s.bitti) { say(s, deger); return; }
  if (s.faz !== 'dagit' || !deste(1)) return; const g = deger(1, 'p-0'); if (g === null) return;
  s.gosterge = g; s.okey = okeyBul(g); s.faz = 'oyna'; s.tas = [0, 1, 2, 3].map((i) => Array.from({ length: i === s.ilk ? 22 : 21 }, (_, j) => `${i}-${j}`));
}
export function yuzbirUygula(s, i, h, deger) {
  if (s.faz !== 'oyna' || s.sira !== i) throw new Error('Sıra onda değil');
  const [k, v] = h.split('|'); const el = s.tas[i]; const al = (r) => { const t = deger(1, r); if (t === null) throw new Error(EKSIK); return t; };
  const sahip = (l) => { if (new Set(l).size !== l.length || !l.every((r) => el.includes(r))) throw new Error('Taş onda değil'); }; const cikar = (l) => { s.tas[i] = s.tas[i].filter((r) => !l.includes(r)); };
  const cek = () => { if (s.p > ORTA) throw new Error('Taş kalmadı'); el.push(`p-${s.p}`); s.cekilen = `p-${s.p}`; s.p++; s.cekti = true; };
  if (k === 'c') { if (s.cekti) throw new Error('Zaten çekti'); cek(); s.olay = { i, k }; return; }
  if (k === 'y') { if (s.cekti || !s.son) throw new Error('Alınamaz'); const r = s.son.ref; el.push(r); s.atilan[s.son.i].pop(); s.alinan = { ref: r, i: s.son.i }; s.son = null; s.cekti = true; s.olay = { i, k, ref: r }; return; }
  if (k === 'z') { if (!s.alinan || s.actiBu || !el.includes(s.alinan.ref)) throw new Error('Geri bırakılamaz'); cikar([s.alinan.ref]); s.atilan[s.alinan.i].push(s.alinan.ref); s.son = { ref: s.alinan.ref, i: s.alinan.i }; s.alinan = null; s.tas[i].push(`p-${s.p}`); if (s.p > ORTA) throw new Error('Taş kalmadı'); s.cekilen = `p-${s.p}`; s.p++; s.olay = { i, k: 'c' }; return; }
  if (!s.cekti) throw new Error('Önce taş çekmeli');
  if (k === 'a') {
    const l = v.split(';').map((x) => x.split(',')); const hepsi = l.flat(); sahip(hepsi); if (hepsi.length >= el.length) throw new Error('Atacak taş kalmalı');
    const tas = l.map((p) => p.map(al)); const cift = tas.every((p) => ciftMi(p, s.okey));
    if (cift) { if (s.acti[i] === 'seri' || (!s.acti[i] && l.length < 5)) throw new Error('En az 5 çift'); } else { const c = tas.map((p) => perCoz(p, s.okey)); if (c.some((x) => !x) || s.acti[i] === 'cift') throw new Error('Geçersiz per'); if (!s.acti[i] && c.reduce((t, x) => t + x.toplam, 0) < 101) throw new Error('101 olmadı'); }
    l.forEach((ref, j) => s.yer.push({ ref, tur: cift ? 'cift' : perCoz(tas[j], s.okey).tur, kim: i })); s.olay = { i, k: s.acti[i] ? 'per' : 'acti' }; s.acti[i] ??= cift ? 'cift' : 'seri'; s.actiBu = true; cikar(hepsi); return;
  }
  if (k === 'i') {
    const [ref, hedef] = v.split('>'); const per = s.yer[Number(hedef)]; sahip([ref]); if (!s.acti[i] || !per || el.length < 2) throw new Error('İşlenemez');
    const y = isle(per, ref, s.okey, al); if (!y) throw new Error('Uymuyor'); per.ref = y; s.actiBu = true; cikar([ref]); s.olay = { i, k, ref }; return;
  }
  if (k === 't') {
    sahip([v]); al(v); if (s.alinan && !s.actiBu && el.includes(s.alinan.ref)) throw new Error('Yandan alınan taş kullanılmalı');
    cikar([v]); s.kacirdi[i] = 0; s.atilan[i].push(v); s.son = { ref: v, i }; s.olay = { i, k, ref: v }; s.alinan = null; s.actiBu = false; s.cekilen = null;
    if (!s.tas[i].length) { bit(s, i, 'elbitti'); return; }
    if (s.p > ORTA) { s.faz = 'say'; s.sira = -1; return; }
    s.sira = sonraki(s, i); s.cekti = false; return;
  }
  throw new Error('Bilinmeyen hamle');
}
export const KACIRMA = 3; // üst üste bu kadar sıra kaçıran masadan kalkmış sayılır
/**
 * Süresi dolan ve telefonu kapalı oyuncunun sırasını geçirir. Elini kimse göremediğinden taş kapalı atılır:
 * çektiyse çektiği taş oyundan çıkar, çekmediyse eli değişmez. Oyundan düşerse true döner.
 */
export function yuzbirGec(s, i) {
  s.kacirdi[i]++; if (s.kacirdi[i] >= KACIRMA) { yuzbirDus(s, i); return true; }
  const el = s.tas[i];
  if (s.cekti) { const r = [s.alinan?.ref, s.cekilen].find((x) => x && el.includes(x)) ?? el.at(-1); s.tas[i] = el.filter((x) => x !== r); }
  s.son = null; s.alinan = null; s.actiBu = false; s.cekilen = null; s.olay = { i, k: 'gec' };
  if (!s.tas[i].length) { bit(s, i, 'elbitti'); return false; }
  if (s.p > ORTA) { s.faz = 'say'; s.sira = -1; return false; }
  s.sira = sonraki(s, i); s.cekti = false; return false;
}
export function yuzbirDus(s, i) { if (!s.aktif[i]) return; s.aktif[i] = false; const k = s.aktif.map((a, j) => (a ? j : -1)).filter((j) => j >= 0); if (k.length === 1 || (s.esli && k.every((j) => j % 2 === k[0] % 2))) { bit(s, k[0], 'kalan'); return; } if (s.sira === i) { s.sira = sonraki(s, i); s.cekti = false; s.alinan = null; s.actiBu = false; } }
