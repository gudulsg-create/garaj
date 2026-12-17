// Garaj — satranç kuralları (saf). Kare: 0 = a8 … 63 = h1. Büyük harf beyaz (taraf 0), küçük harf siyah (taraf 1).
const BAS = 'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR';
const AT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const DUZ = [[0, 1], [0, -1], [1, 0], [-1, 0]];
const CAP = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const ic = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const taraf = (p) => (p === '.' ? -1 : p < 'a' ? 0 : 1);
export const kareAdi = (i) => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
const kareNo = (s) => 'abcdefgh'.indexOf(s[0]) + (8 - Number(s[1])) * 8;

const anahtar = (s) => `${s.t.join('')}${s.sira}${s.rok}${s.gecis}`;

export function satrancKur(fen) {
  const s = { t: [...BAS], sira: 0, rok: 'KQkq', gecis: -1, yarim: 0, gorulen: {}, bitti: null, son: null };
  if (fen) {
    const [t, w, r, g] = fen.split(' ');
    s.t = [...t.replace(/\//g, '').replace(/\d/g, (n) => '.'.repeat(n))]; s.sira = w === 'w' ? 0 : 1; s.rok = r === '-' ? '' : r; s.gecis = g === '-' ? -1 : kareNo(g);
  }
  s.gorulen[anahtar(s)] = 1;
  return s;
}

function tehdit(t, k, kim) { // k karesi "kim" tarafınca tehdit ediliyor mu
  const r = k >> 3; const c = k & 7; const b = (p) => (kim === 0 ? p.toUpperCase() : p);
  const y = kim === 0 ? 1 : -1;
  for (const d of [-1, 1]) if (ic(r + y, c + d) && t[(r + y) * 8 + c + d] === b('p')) return true;
  for (const [a, d] of AT) if (ic(r + a, c + d) && t[(r + a) * 8 + c + d] === b('n')) return true;
  for (const [yon, tas] of [[DUZ, 'r'], [CAP, 'b']]) {
    for (const [a, d] of yon) {
      for (let n = 1; ic(r + a * n, c + d * n); n++) {
        const p = t[(r + a * n) * 8 + c + d * n]; if (p === '.') continue;
        if (p === b(tas) || p === b('q') || (n === 1 && p === b('k'))) return true;
        break;
      }
    }
  }
  return false;
}
export const sahta = (s, kim = s.sira) => tehdit(s.t, s.t.indexOf(kim === 0 ? 'K' : 'k'), 1 - kim);

export function yap(s, [a, b, terfi]) { // denetimsiz uygula: {t, rok, gecis, vurdu}
  const t = [...s.t]; const p = t[a]; const tur = p.toLowerCase(); let vurdu = t[b] !== '.'; let gecis = -1;
  t[b] = terfi ? (s.sira === 0 ? terfi.toUpperCase() : terfi) : p; t[a] = '.';
  if (tur === 'p') {
    if (b === s.gecis) { t[b + (s.sira === 0 ? 8 : -8)] = '.'; vurdu = true; }
    if (Math.abs(a - b) === 16) gecis = (a + b) / 2;
  }
  if (tur === 'k' && Math.abs(a - b) === 2) { const [x, y] = b > a ? [b + 1, b - 1] : [b - 2, b + 1]; t[y] = t[x]; t[x] = '.'; }
  let rok = s.rok;
  for (const [k, h] of [[60, 'KQ'], [4, 'kq'], [63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (a === k || b === k) for (const x of h) rok = rok.replace(x, '');
  return { t, rok, gecis, vurdu };
}

/** Bütün yasal hamleler: [nereden, nereye, terfi?] */
export function satrancHamleleri(s) {
  const l = []; const ben = s.sira; const { t } = s;
  for (let a = 0; a < 64; a++) {
    if (taraf(t[a]) !== ben) continue;
    const r = a >> 3; const c = a & 7; const tur = t[a].toLowerCase();
    if (tur === 'p') {
      const y = ben === 0 ? -1 : 1; const ekle = (b) => { if (b < 8 || b > 55) for (const x of 'qrbn') l.push([a, b, x]); else l.push([a, b]); };
      if (ic(r + y, c) && t[a + y * 8] === '.') { ekle(a + y * 8); if (r === (ben === 0 ? 6 : 1) && t[a + y * 16] === '.') l.push([a, a + y * 16]); }
      for (const d of [-1, 1]) if (ic(r + y, c + d)) { const b = a + y * 8 + d; if (taraf(t[b]) === 1 - ben || (b === s.gecis && r === (ben === 0 ? 3 : 4))) ekle(b); }
    } else {
      const kayan = 'rbq'.includes(tur); const yon = tur === 'n' ? AT : tur === 'r' ? DUZ : tur === 'b' ? CAP : [...DUZ, ...CAP];
      for (const [x, y] of yon) for (let n = 1; ic(r + x * n, c + y * n); n++) { const b = (r + x * n) * 8 + c + y * n; if (taraf(t[b]) === ben) break; l.push([a, b]); if (t[b] !== '.' || !kayan) break; }
      if (tur === 'k' && a === (ben === 0 ? 60 : 4) && !tehdit(t, a, 1 - ben)) {
        const [kk, vz] = ben === 0 ? ['K', 'Q'] : ['k', 'q'];
        if (s.rok.includes(kk) && t[a + 1] === '.' && t[a + 2] === '.' && !tehdit(t, a + 1, 1 - ben)) l.push([a, a + 2]);
        if (s.rok.includes(vz) && t[a - 1] === '.' && t[a - 2] === '.' && t[a - 3] === '.' && !tehdit(t, a - 1, 1 - ben)) l.push([a, a - 2]);
      }
    }
  }
  return l.filter((h) => { const y = yap(s, h); return !tehdit(y.t, y.t.indexOf(ben === 0 ? 'K' : 'k'), 1 - ben); });
}

function yetersiz(t) { // mat edilemeyecek kadar az taş
  const k = t.map((p, i) => [p.toLowerCase(), i]).filter(([p]) => p !== '.' && p !== 'k');
  if (k.length <= 1) return k.every(([p]) => 'nb'.includes(p));
  return k.every(([p]) => p === 'b') && new Set(k.map(([, i]) => ((i >> 3) + i) % 2)).size === 1;
}

const kod = ([a, b, x]) => kareAdi(a) + kareAdi(b) + (x ?? '');
/** "e2e4", "e7e8q" → yeni durum; kural dışıysa hata. */
export function satrancUygula(s, h) {
  const hamle = !s.bitti && satrancHamleleri(s).find((x) => kod(x) === h);
  if (!hamle) throw new Error('Kural dışı hamle');
  const piyon = s.t[hamle[0]].toLowerCase() === 'p'; const y = yap(s, hamle);
  const n = { t: y.t, sira: 1 - s.sira, rok: y.rok, gecis: y.gecis, yarim: piyon || y.vurdu ? 0 : s.yarim + 1, gorulen: s.gorulen, bitti: null, son: [hamle[0], hamle[1]] };
  const a = anahtar(n); n.gorulen = { ...s.gorulen, [a]: (s.gorulen[a] ?? 0) + 1 };
  if (!satrancHamleleri(n).length) n.bitti = sahta(n) ? { kazanan: s.sira, neden: 'mat' } : { kazanan: null, neden: 'pat' };
  else if (yetersiz(n.t)) n.bitti = { kazanan: null, neden: 'yetersiz' };
  else if (n.gorulen[a] >= 3) n.bitti = { kazanan: null, neden: 'tekrar' };
  else if (n.yarim >= 100) n.bitti = { kazanan: null, neden: 'elli' };
  return n;
}

/** Arayüz için: seçilen yola (yol) göre sıradaki adımlar. */
export function satrancAdimlari(s, yol) {
  if (yol.length) return [];
  return satrancHamleleri(s).map((h) => ({ a: h[0], b: h[1], terfi: h[2], kod: kod(h) }));
}
