// Garaj — Bir Kelime Bir İşlem (2–6 kişi, saf). Her turda bir kelime, bir işlem sorusu; sorular herkese aynıdır, herkes kendi süresiyle çözer.
// Kelime: 8 harf ve bir jokerden en uzun kelime. İşlem: 6 sayıyı dört işlemle hedefe yaklaştır, her sayı bir kez kullanılır.
import { bol } from './ortak.js';
import { kelimeler, kelimeMi, uretec, karisik } from './kelime-ortak.js';

export const KI_SURE = 780; // bütün oyun için saniye
export const SURE = { kelime: 60, islem: 90 }; // soru başına saniye
export const TOLERANS = 8000; // geç giden cevap için pay (ms)
export const TUR = { 1: '1 tur', 2: '2 tur', 3: '3 tur' };
export const turu = (q) => (q % 2 ? 'islem' : 'kelime');
const UNLU = 'aaaaaeeeeiiiııuuoüö'; const UNSUZ = 'nnnnrrrrllllkkkkttttmmmssyyddbbşzcgçphvğf';

/** Kelime eldeki harflerle yazılır mı? Yazılırsa jokerin geçtiği yer (-1: gerekmedi), yazılmazsa null. */
export function jokerYeri(k, harf) { const say = {}; for (const h of harf) say[h] = (say[h] ?? 0) + 1; let j = -1; for (let i = 0; i < k.length; i++) { if (say[k[i]] > 0) say[k[i]]--; else if (j < 0) j = i; else return null; } return j; }
/** Harf başına 10 puan, jokerin yerine geçtiği harf 5 puan. */
export const kelimePuani = (k, harf) => { const j = jokerYeri(k, harf); return j === null || k.length < 3 || !kelimeMi(k) ? 0 : k.length * 10 - (j < 0 ? 0 : 5); };
/** Eldeki harflerle yazılan bütün kelimeler, uzundan kısaya. */
export function yazilanlar(harf, enAz = 3) { const l = []; for (let n = 9; n >= enAz; n--) for (const k of kelimeler(n)) if (jokerYeri(k, harf) !== null) l.push(k); return l; }

export function kelimeSorusu(tohum) {
  const r = uretec(tohum);
  for (let d = 0; ; d++) {
    const unlu = 3 + r(2); const harf = karisik([...Array.from({ length: unlu }, () => UNLU[r(UNLU.length)]), ...Array.from({ length: 8 - unlu }, () => UNSUZ[r(UNSUZ.length)])], r);
    if (harf.some((h) => harf.filter((x) => x === h).length > 2)) continue; const l = yazilanlar(harf, 6); if (l.length && (l[0].length >= 7 || d > 20)) return { harf, iyi: l.sort((a, b) => kelimePuani(b, harf) - kelimePuani(a, harf))[0] };
  }
}
export const islemYap = (a, o, b) => { const x = o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : b && a % b === 0 ? a / b : 0; return Number.isSafeInteger(x) && x > 0 && x < 1e6 ? x : null; };
/** Rastgele işlemlerle ilerler; sonucu hedef olabilecek ilk yol çözüm sayılır, bu yüzden her sorunun tam çözümü vardır. */
export function islemSorusu(tohum) {
  const r = uretec(tohum); const sayi = [...Array.from({ length: 5 }, () => 1 + r(9)), [25, 50, 75, 100][r(4)]];
  for (;;) {
    const t = sayi.map((v, i) => ({ v, i })); const adim = []; const kul = new Set();
    for (let n = 0; n < 5; n++) {
      const a = t.splice(r(t.length), 1)[0]; const b = t.splice(r(t.length), 1)[0]; const o = '+-**/'[r(5)]; const v = islemYap(a.v, o, b.v); if (v === null || (o !== '+' && b.v === 1) || (o === '*' && a.v === 1) || (o === '-' && v === b.v)) break;
      adim.push(`${a.i}${o}${b.i}`); [a, b].forEach((x) => (x.k ?? [x.i]).forEach((y) => kul.add(y))); const yeni = { v, i: 5 + adim.length, k: [...(a.k ?? [a.i]), ...(b.k ?? [b.i])] }; t.push(yeni);
      if (v >= 101 && v <= 999 && yeni.k.length === adim.length + 1 && adim.length >= 3) return { sayi, hedef: v, cozum: adim.join(',') };
    }
  }
}
/** "0+3,6*1": taş numaralarıyla işlemler; sonuçlar 6'dan başlayarak yeni taş olur. Kural dışıysa null, değilse [{a, o, b, v}]. */
export function adimlariCoz(sayi, metin) {
  const t = [...sayi]; const l = []; if (!metin) return l;
  for (const x of metin.split(',')) { const m = /^(\d{1,2})([+\-*/])(\d{1,2})$/.exec(x); if (!m || l.length >= 5) return null; const [a, b] = [Number(m[1]), Number(m[3])]; if (a === b || t[a] == null || t[b] == null) return null; const v = islemYap(t[a], m[2], t[b]); if (v === null) return null; l.push({ a: t[a], o: m[2], b: t[b], v }); t[a] = null; t[b] = null; t.push(v); }
  return l;
}
/** Yapılan işlemlerin hedefe en yakın sonucu; hiç işlem yoksa null. */
export const enYakin = (l, hedef) => l.reduce((e, { v }) => (e === null || Math.abs(v - hedef) < Math.abs(e - hedef) ? v : e), null);
/** Tam sonuç 100 puan, her fark 10 puan götürür. */
export const islemPuani = (v, hedef) => (v === null ? 0 : Math.max(0, 100 - 10 * Math.abs(v - hedef)));

const bellek = {};
export function kiSorulari(tohum, tur) { const k = `${tohum}/${tur}`; return (bellek[k] ??= Array.from({ length: tur * 2 }, (_, q) => (turu(q) === 'kelime' ? kelimeSorusu : islemSorusu)(`${tohum}#ki${q}`))); }

export function kiKur({ n, bahis, ek, tohum }) { return { oyun: 'kelimeislem', n, bahis, tohum, soru: kiSorulari(tohum, ek), faz: 'oyna', sira: -1, el: 1, aktif: Array(n).fill(true), oyuncu: Array.from({ length: n }, () => ({ q: 0, ac: 0, cevap: [], puan: 0, son: 0, bitti: 0 })), bitti: null }; }
/** s|soru: soruyu aç (süre başlar). c|soru|cevap: cevabı ver, boş olabilir. Yinelenen kayıt sayılmaz. */
export function kiUygula(s, i, h, deger, z) {
  const [x, q, c = ''] = h.split('|'); if (!/^\d$/.test(q ?? '') || !['s', 'c'].includes(x)) throw new Error('Geçersiz hamle'); const o = s.oyuncu[i]; if (o.bitti || Number(q) !== o.q) return;
  if (x === 's') { if (!o.ac) o.ac = z; return; } if (!o.ac) return;
  const soru = s.soru[o.q]; const gec = z > o.ac + SURE[turu(o.q)] * 1000 + TOLERANS; let y;
  if (turu(o.q) === 'kelime') y = { c, p: kelimePuani(c, soru.harf) }; else { const v = enYakin(adimlariCoz(soru.sayi, c) ?? [], soru.hedef); y = { c, v, p: islemPuani(v, soru.hedef) }; }
  if (gec) y = { ...y, p: 0, gec: true }; o.cevap.push(y); o.puan += y.p; o.q++; o.ac = 0; o.son = z; if (o.q >= s.soru.length) o.bitti = z; bak(s);
}
const bak = (s) => { if (s.aktif.every((a, i) => !a || s.oyuncu[i].bitti)) kiBitir(s); };
export function kiBitir(s) { const v = s.aktif.map((a, i) => (a ? s.oyuncu[i].puan : -1)); const m = Math.max(...v); const kim = v.map((x, i) => (x === m ? i : -1)).filter((i) => i >= 0); s.bitti = { pay: bol(s.n * s.bahis, kim, s.n), kazanan: kim, neden: 'kelimepuan' }; }
export function kiDus(s, i) { if (!s.aktif[i]) return; s.aktif[i] = false; const l = s.aktif.map((a, j) => (a ? j : -1)).filter((j) => j >= 0); if (l.length === 1) s.bitti = { pay: bol(s.n * s.bahis, l, s.n), kazanan: l, neden: 'kalan' }; else if (l.length) bak(s); }

/** Botun cevabı: kelimede ortadan uzuna bir kelime, işlemde birkaç yüz denemenin en yakını. */
export function kiBot(s, q, r) {
  const soru = s.soru[q]; if (turu(q) === 'kelime') { const l = yazilanlar(soru.harf, 4).filter((k) => k.length <= 7); const n = Math.min(l[0]?.length ?? 0, 4 + r(4)); const a = l.filter((k) => k.length === n); return a.length ? a[r(a.length)] : ''; }
  let iyi = ''; let fark = Infinity;
  for (let d = 0; d < 400 + r(2600) && fark; d++) { const t = [...soru.sayi]; const adim = []; for (let n = 0; n < 5; n++) { const a = r(t.length); const b = r(t.length); if (a === b || t[a] == null || t[b] == null) continue; const o = '+-**/'[r(5)]; const v = islemYap(t[a], o, t[b]); if (v === null) continue; adim.push(`${a}${o}${b}`); t[a] = null; t[b] = null; t.push(v); const f = Math.abs(v - soru.hedef); if (f < fark) { fark = f; iyi = adim.join(','); } } } return iyi;
}
