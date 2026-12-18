// Garaj — Türk daması (saf). 8×8, taşlar ileri ve yana gider, dama her yöne kayar; en çok taşı almak zorunludur.
// Kare: 0 = a8 … 63 = h1. Taş: 'o' / 'O' = taraf 0 (beyaz, yukarı gider) taşı / daması, 'x' / 'X' = taraf 1.
import { kareAdi } from './satranc.js';

const YON = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const ic = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const taraf = (p) => (p === '.' ? -1 : p === 'o' || p === 'O' ? 0 : 1);
const damaMi = (p) => p === 'O' || p === 'X';
const ileri = (kim) => (kim === 0 ? -1 : 1);

export function damaKur() {
  const t = [...'.'.repeat(8) + 'x'.repeat(16) + '.'.repeat(16) + 'o'.repeat(16) + '.'.repeat(8)];
  return { t, sira: 0, yarim: 0, gorulen: { [t.join('') + 0]: 1 }, bitti: null, son: null };
}

/** Tek sıçrayışlar: [iniş karesi, alınan kare, yön] */
function sicramalar(t, k, p, onceki) {
  const kim = taraf(p); const r = k >> 3; const c = k & 7; const l = [];
  for (const [y, x] of YON) {
    if (onceki && y === -onceki[0] && x === -onceki[1]) continue; // geri dönerek alınmaz
    if (!damaMi(p) && y === -ileri(kim)) continue;
    let n = 1;
    if (damaMi(p)) while (ic(r + y * n, c + x * n) && t[(r + y * n) * 8 + c + x * n] === '.') n++;
    if (!ic(r + y * n, c + x * n)) continue;
    const av = (r + y * n) * 8 + c + x * n;
    if (taraf(t[av]) !== 1 - kim) continue;
    for (let m = n + 1; ic(r + y * m, c + x * m) && t[(r + y * m) * 8 + c + x * m] === '.'; m++) {
      l.push([(r + y * m) * 8 + c + x * m, av, [y, x]]);
      if (!damaMi(p)) break;
    }
  }
  return l;
}

function almaYollari(t, k, p, onceki = null) { // en uzun alma yolları (iniş kareleri); alınan taş hemen kalkar
  let enIyi = []; let boy = 0;
  for (const [b, av, yon] of sicramalar(t, k, p, onceki)) {
    const u = [...t]; u[k] = '.'; u[av] = '.'; u[b] = p;
    const alt = almaYollari(u, b, p, yon); const uz = 1 + (alt[0]?.length ?? 0);
    if (uz > boy) { boy = uz; enIyi = []; }
    if (uz === boy) enIyi.push(...(alt.length ? alt.map((y) => [b, ...y]) : [[b]]));
  }
  return enIyi;
}

/** Yasal hamleler: {a, yol:[iniş…], alma} */
export function damaHamleleri(s) {
  const alma = []; const sade = []; let boy = 0;
  for (let a = 0; a < 64; a++) {
    const p = s.t[a]; if (taraf(p) !== s.sira) continue;
    for (const yol of almaYollari(s.t, a, p)) { boy = Math.max(boy, yol.length); alma.push({ a, yol, alma: true }); }
    if (boy) continue;
    const r = a >> 3; const c = a & 7;
    for (const [y, x] of YON) {
      if (!damaMi(p) && y === -ileri(s.sira)) continue;
      for (let n = 1; ic(r + y * n, c + x * n) && s.t[(r + y * n) * 8 + c + x * n] === '.'; n++) { sade.push({ a, yol: [(r + y * n) * 8 + c + x * n], alma: false }); if (!damaMi(p)) break; }
    }
  }
  return boy ? alma.filter((h) => h.yol.length === boy) : sade;
}

export const damaKodu = (h) => [h.a, ...h.yol].map(kareAdi).join(h.alma ? 'x' : '-');

/** Yolun ilk n adımından sonraki tahta (arayüz ara durumu için de kullanılır). */
export function damaAdimla(t0, a, yol, alma) {
  const t = [...t0]; let k = a;
  for (const b of yol) {
    if (alma) { const d = Math.abs(b - k) < 8 ? Math.sign(b - k) : 8 * Math.sign(b - k); for (let i = k + d; i !== b; i += d) t[i] = '.'; }
    t[b] = t[k]; t[k] = '.'; k = b;
  }
  return t;
}

export function damaUygula(s, kod) {
  const h = !s.bitti && damaHamleleri(s).find((x) => damaKodu(x) === kod);
  if (!h) throw new Error('Kural dışı hamle');
  const t = damaAdimla(s.t, h.a, h.yol, h.alma); const son = h.yol.at(-1); const tas = !damaMi(s.t[h.a]);
  if (tas && son >> 3 === (s.sira === 0 ? 0 : 7)) t[son] = t[son].toUpperCase();
  const n = { t, sira: 1 - s.sira, yarim: h.alma || tas ? 0 : s.yarim + 1, gorulen: s.gorulen, bitti: null, son: [h.a, ...h.yol] };
  const a = t.join('') + n.sira; n.gorulen = { ...s.gorulen, [a]: (s.gorulen[a] ?? 0) + 1 };
  const hamle = damaHamleleri(n); const kalan = t.filter((p) => p !== '.');
  if (!hamle.length) n.bitti = { kazanan: s.sira, neden: t.some((p) => taraf(p) === n.sira) ? 'hamlesiz' : 'tastukendi' };
  else if (kalan.length === 2 && kalan.every(damaMi) && !hamle[0].alma) n.bitti = { kazanan: null, neden: 'yetersiz' };
  else if (n.gorulen[a] >= 3) n.bitti = { kazanan: null, neden: 'tekrar' };
  else if (n.yarim >= 60) n.bitti = { kazanan: null, neden: 'elli' };
  return n;
}

export function damaAdimlari(s, yol) {
  const l = []; const gorulen = new Set();
  for (const h of damaHamleleri(s)) {
    const tam = [h.a, ...h.yol];
    if (!yol.every((k, i) => tam[i] === k)) continue;
    const i = Math.max(1, yol.length); if (i >= tam.length) continue;
    const k = `${tam[i - 1]}-${tam[i]}`; if (gorulen.has(k)) continue; gorulen.add(k);
    l.push({ a: tam[i - 1], b: tam[i], yol: tam.slice(0, i + 1), alma: h.alma, kod: i === tam.length - 1 ? damaKodu(h) : null });
  }
  return l;
}
