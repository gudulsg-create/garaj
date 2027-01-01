// Garaj — bilardo topunun hareketi (saf): kayma, yuvarlanma, efe, bant, delik. Uzunluk cm, zaman sn.
// Hesap yalnız + − × ÷ ve karekökledir; her telefonda virgülüne kadar aynı çıkar, vuruş kaydından yeniden oynatılır.
import { karma } from './ortak.js';

export const EN = 100;
export const BOY = 200;
export const R = 2.86;
const DT = 1 / 300;
export const EN_ADIM = 9000;
const KAYMA = 200; // kayarken sürtünme (cm/sn²)
const YUVARLANMA = 11;
const EFE_KAYBI = 55;
const TOP_ESNEK = 0.97;
const BANT_ESNEK = 0.86;
const DURMA = 0.7;
export const KOSE = 8.5; // köşe ağzında bandın bittiği yer
export const ORTA = 7.2; // orta deliğin yarı ağzı
export const CENE = 1.5; // bant ucunun yuvarlaklığı
/** Delikler: [x, y, yarıçap]. Topun merkezi içine girince düşer. */
export const DELIK = [[-1.6, -1.6, 6], [EN + 1.6, -1.6, 6], [-3.2, BOY / 2, 5.4], [EN + 3.2, BOY / 2, 5.4], [-1.6, BOY + 1.6, 6], [EN + 1.6, BOY + 1.6, 6]];
const CENELER = [[KOSE, -CENE], [EN - KOSE, -CENE], [KOSE, BOY + CENE], [EN - KOSE, BOY + CENE], ...[-CENE, EN + CENE].flatMap((x) => [KOSE, BOY / 2 - ORTA, BOY / 2 + ORTA, BOY - KOSE].map((y) => [x, y]))];
const ust = (x) => x >= KOSE && x <= EN - KOSE; // üst ve alt bandın sürdüğü yer
const yan = (y) => (y >= KOSE && y <= BOY / 2 - ORTA) || (y >= BOY / 2 + ORTA && y <= BOY - KOSE);

export const MUTFAK = 150; // açılışta beyazın konabileceği bölge bu çizginin gerisidir
export const NOKTA = [EN / 2, 50]; // üçgenin ucu, 8'in döndüğü yer
/** 8 top dizilişi: 0 beyaz, 1–7 düz, 8 siyah, 9–15 çizgili. Aralıklar tohuma göre birkaç milim oynar ki açılış her seferinde başka dağılsın. */
export function dizilis8(tohum) {
  let k = karma(`${tohum}#dizi`); const r = (n) => { k = karma(`${k}`); return Math.floor(k / 4096) % n; }; const kar = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = r(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const duz = kar([1, 2, 3, 4, 5, 6, 7]); const ciz = kar([9, 10, 11, 12, 13, 14, 15]); const ters = r(2); const kose = ters ? [ciz.pop(), duz.pop()] : [duz.pop(), ciz.pop()]; const kalan = kar([...duz, ...ciz]);
  const yer = Array(16).fill(null); yer[0] = [EN / 2, MUTFAK]; const A = 2 * R + 0.7; const SIRA = A * Math.sqrt(3) / 2;
  for (let s = 0; s < 5; s++) for (let i = 0; i <= s; i++) { const n = s === 2 && i === 1 ? 8 : s === 4 && i === 0 ? kose[0] : s === 4 && i === 4 ? kose[1] : kalan.pop(); yer[n] = [NOKTA[0] + (i - s / 2) * A + (r(61) - 30) * 0.01, NOKTA[1] - s * SIRA - r(31) * 0.01]; }
  return yer.map(([x, y]) => [yuvarla(x), yuvarla(y)]);
}
/** 3 top dizilişi: 0 birinci oyuncunun beyazı, 1 ikinci oyuncunun sarısı, 2 kırmızı. */
export const DIZILIS3 = [[50, 150], [66, 150], [50, 50]];
const yuvarla = (x) => Math.round(x * 1000) / 1000;
export const hiz = (g) => 14 + 7.2 * g * (0.35 + 0.0095 * g); // g: 1–100

/**
 * Vuruşu adım adım yürütür. yer: [[x, y] ya da null], o: {i, dx, dy, g: 1–100, ex, ey: −10…10, acilis: açılış vuruşu daha serttir}.
 * p: [x, y, hız x, hız y, yuvarlanma x, yuvarlanma y, yan efe]. ilk: vurulan topun ilk değdiği, degen: değdikleri, bant: temastan sonra banda değen oldu, giren: girenler sırayla.
 */
export function vurus(yer, { i, dx, dy, g, ex = 0, ey = 0, acilis = false }, delikli = true) {
  const p = yer.map((q) => (q ? [q[0], q[1], 0, 0, 0, 0, 0] : null)); const u = Math.sqrt(dx * dx + dy * dy); const V = hiz(g) * (acilis ? 1.35 : 1); const a = p[i]; a[2] = (dx / u) * V; a[3] = (dy / u) * V; a[4] = a[2] * 0.125 * ey; a[5] = a[3] * 0.125 * ey; a[6] = V * 0.125 * ex;
  const h = { p, ilk: null, degen: [], bant: false, bantSayisi: 0, degenBant: [], giren: [], dur: false, n: 0, ses: [] }; const N = p.length; const CAP2 = 4 * R * R;
  const bantla = (k, guc) => { h.bantSayisi++; if (h.ilk !== null) h.bant = true; if (!h.degenBant.includes(k)) h.degenBant.push(k); h.ses.push(['bant', guc, k]); };
  /** (nx, ny): banttan içeri bakan birim yön. */
  const sek = (k, nx, ny) => {
    const c = p[k]; const vn = c[2] * nx + c[3] * ny; if (vn >= 0) return; const tx = -ny; const ty = nx; let vt = c[2] * tx + c[3] * ty; const kay = vt + c[6]; const j = Math.min((2 / 7) * Math.abs(kay), 0.2 * (1 + BANT_ESNEK) * -vn) * (kay < 0 ? -1 : 1); vt -= j; c[6] -= 2.5 * j * 0.6;
    const e = -vn * BANT_ESNEK; c[2] = e * nx + vt * tx; c[3] = e * ny + vt * ty; const st = c[4] * tx + c[5] * ty; c[4] = st * tx; c[5] = st * ty; bantla(k, -vn);
  };
  const carp = (x, y) => {
    const A = p[x]; const B = p[y]; const ux = B[0] - A[0]; const uy = B[1] - A[1]; const d = Math.sqrt(ux * ux + uy * uy); const nx = ux / d; const ny = uy / d; const w = (A[2] - B[2]) * nx + (A[3] - B[3]) * ny; if (w <= 0) return;
    const j = w * (1 + TOP_ESNEK) / 2; A[2] -= j * nx; A[3] -= j * ny; B[2] += j * nx; B[3] += j * ny; if (x === i || y === i) { const o = x === i ? y : x; h.ilk ??= o; if (!h.degen.includes(o)) h.degen.push(o); } h.ses.push(['top', w, x === i ? y : x]);
  };
  const delikte = (k) => { if (!delikli) return false; const c = p[k]; for (let q = 0; q < 6; q++) { const a = c[0] - DELIK[q][0]; const b = c[1] - DELIK[q][1]; if (a * a + b * b < DELIK[q][2] * DELIK[q][2] || (c[0] < -1 || c[0] > EN + 1 || c[1] < -1 || c[1] > BOY + 1) && a * a + b * b < 144) { h.giren.push(k); h.ses.push(['delik', Math.sqrt(c[2] * c[2] + c[3] * c[3]), k, q]); h.dusen = { ...h.dusen, [k]: [q, c[0], c[1], c[2], c[3], h.n] }; p[k] = null; return true; } } return false; };
  const hareketli = (c) => c[2] !== 0 || c[3] !== 0;
  /** En yakın olay: [süre, tür, a, b]. Türler: 1 top-top, 2 düz bant, 3 bant ucu. */
  const olay = (T) => {
    let t = T; let r = null;
    for (let x = 0; x < N; x++) {
      const A = p[x]; if (!A) continue;
      for (let y = x + 1; y < N; y++) { const B = p[y]; if (!B) continue; const vx = B[2] - A[2]; const vy = B[3] - A[3]; if (vx === 0 && vy === 0) continue; const ux = B[0] - A[0]; const uy = B[1] - A[1]; const b = ux * vx + uy * vy; if (b >= 0) continue; const k = ux * ux + uy * uy - CAP2; if (k <= 0) { t = 0; r = [1, x, y]; return [t, r]; } const q = vx * vx + vy * vy; const D = b * b - q * k; if (D <= 0) continue; const s = (-b - Math.sqrt(D)) / q; if (s < t) { t = s; r = [1, x, y]; } }
      if (!hareketli(A)) continue;
      for (const [e, s] of [[0, R], [0, EN - R], [1, R], [1, BOY - R]]) { const v = A[2 + e]; if (s === R ? v >= 0 : v <= 0) continue; const z = Math.max(0, (s - A[e]) / v); if (z >= t) continue; const o = A[1 - e] + A[3 - e] * z; if (delikli && !(e ? ust(o) : yan(o))) continue; if (delikli && (s === R ? A[e] < s - 0.5 : A[e] > s + 0.5)) continue; t = z; r = [2, x, e, s === R ? 1 : -1]; }
      if (delikli) for (let c = 0; c < CENELER.length; c++) { const ux = A[0] - CENELER[c][0]; const uy = A[1] - CENELER[c][1]; const m = ux * ux + uy * uy; if (m > 120) continue; const b = ux * A[2] + uy * A[3]; if (b >= 0) continue; const k = m - (R + CENE) * (R + CENE); const q = A[2] * A[2] + A[3] * A[3]; if (k <= 0) { if (t > 0) { t = 0; r = [3, x, c]; } continue; } const D = b * b - q * k; if (D <= 0) continue; const s = (-b - Math.sqrt(D)) / q; if (s < t) { t = s; r = [3, x, c]; } }
    }
    return [t, r];
  };
  h.adimla = () => {
    if (h.dur) return; h.n++; let kalan = DT;
    for (let d = 0; d < 80 && kalan > 0; d++) { const [t, r] = olay(kalan); if (t > 0) for (const c of p) if (c) { c[0] += c[2] * t; c[1] += c[3] * t; } kalan -= t; if (!r) break; if (r[0] === 1) carp(r[1], r[2]); else if (r[0] === 2) { if (r[2]) sek(r[1], 0, r[3]); else sek(r[1], r[3], 0); } else { const c = p[r[1]]; const q = CENELER[r[2]]; const ux = c[0] - q[0]; const uy = c[1] - q[1]; const m = Math.sqrt(ux * ux + uy * uy); sek(r[1], ux / m, uy / m); } }
    let canli = false;
    for (let k = 0; k < N; k++) {
      const c = p[k]; if (!c) continue; if (c[6] !== 0) { const e = EFE_KAYBI * DT; c[6] = c[6] > e ? c[6] - e : c[6] < -e ? c[6] + e : 0; }
      if (!hareketli(c) && c[4] === 0 && c[5] === 0) continue; const sx = c[2] - c[4]; const sy = c[3] - c[5]; const s = Math.sqrt(sx * sx + sy * sy);
      if (s > 3.5 * KAYMA * DT) { const q = (KAYMA * DT) / s; c[2] -= sx * q; c[3] -= sy * q; c[4] += 2.5 * sx * q; c[5] += 2.5 * sy * q; canli = true; }
      else { c[2] -= (2 / 7) * sx; c[3] -= (2 / 7) * sy; const v = Math.sqrt(c[2] * c[2] + c[3] * c[3]); if (v <= DURMA) { c[2] = 0; c[3] = 0; c[4] = 0; c[5] = 0; } else { const q = (v - YUVARLANMA * DT) / v; c[2] *= q; c[3] *= q; c[4] = c[2]; c[5] = c[3]; canli = true; } }
      delikte(k);
    }
    if (!canli || h.n >= EN_ADIM) { h.dur = true; h.yer = p.map((c) => (c ? [yuvarla(c[0]), yuvarla(c[1])] : null)); }
  };
  return h;
}

/** Yardım çizgisi: i. top (dx, dy) yönünde giderse ilk neye değer. i: değilen top ya da null (bant), yer: topun o andaki yeri, yon: değilen topun gideceği yön, sap: vuran topun sapacağı yön. */
export function nisan(yer, i, dx, dy) {
  const u = Math.sqrt(dx * dx + dy * dy); const ax = dx / u; const ay = dy / u; const [x, y] = yer[i]; let t = Infinity; let r = null;
  for (let k = 0; k < yer.length; k++) { if (k === i || !yer[k]) continue; const ux = yer[k][0] - x; const uy = yer[k][1] - y; const b = ux * ax + uy * ay; if (b <= 0) continue; const D = b * b - (ux * ux + uy * uy - 4 * R * R); if (D <= 0) continue; const s = Math.max(0, b - Math.sqrt(D)); if (s < t) { t = s; r = k; } }
  const bant = Math.min(ax > 0 ? (EN - R - x) / ax : ax < 0 ? (R - x) / ax : Infinity, ay > 0 ? (BOY - R - y) / ay : ay < 0 ? (R - y) / ay : Infinity); if (bant < t) { t = Math.max(0, bant); r = null; }
  const q = [x + ax * t, y + ay * t]; if (r === null) return { i: null, yer: q, yon: null, sap: null }; const nx = (yer[r][0] - q[0]) / (2 * R); const ny = (yer[r][1] - q[1]) / (2 * R); const k = ax * nx + ay * ny; const sx = ax - k * nx; const sy = ay - k * ny; const m = Math.sqrt(sx * sx + sy * sy); return { i: r, yer: q, yon: [nx, ny], sap: m > 0.05 ? [sx / m, sy / m] : null, dolu: k };
}
