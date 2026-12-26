// Garaj Dövüşü — dövüşçü bedeni: Garaj'ın eklemli insan gövdesi (MakeHuman, CC0), tulum renkleri ve fotoğrafın yüze izdüşümü.
import { yerlestir, uygula, ters4 } from '../../uc/matris.js';
import { carp4 } from '../gece/motor.js';
import { sekil } from '../../uc/sekil.js';
import { FUTBOLCU } from '../../platform/futbolcu-veri.js';

const cozB = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); const J = FUTBOLCU.eklem; const OLCEK = 0.98;
const cikar = (a, b) => a.map((x, i) => x - b[i]); const uz = (a, b) => Math.hypot(...cikar(a, b)); const eksi = (p) => yerlestir(...p.map((x) => -x));
function sarkit(a, b) { const u = uz(a, b); const [x, y, z] = cikar(b, a).map((v) => v / u); const c = -y; const [kx, kz] = [z, -x]; const t = 1 / (1 + c); return new Float32Array([c + kx * kx * t, kz, kx * kz * t, 0, -kz, c, kx, 0, kx * kz * t, -kx, c + kz * kz * t, 0, 0, 0, 0, 1]); }
// Çevrimin ilk yarısında taban dünya koordinatında sabittir.
export function adimYeri(mesafe, geri, k) {
  const boy = geri ? 0.44 : 0.56; const u = mesafe / boy + k * 0.5; const a = u - Math.floor(u);
  const v = Math.max(0, 2 * a - 1); const yay = Math.sin(Math.PI * v) ** 2;
  return [(geri ? -1 : 1) * boy * (0.25 - a + v * v * (3 - 2 * v)), yay * (geri ? 0.068 : 0.108)];
}
const birim = (a) => { const u = Math.hypot(...a) || 1; return a.map((x) => x / u); };
function bacakKur(a, b, u, on, koy) {
  const d = birim(cikar(b, a)); const r = Math.min(u.Lt + u.Lb - 0.001, uz(a, b) / OLCEK);
  const ileri = [Math.sin(on), 0, Math.cos(on)]; const izd = d[0] * ileri[0] + d[2] * ileri[2];
  const yan = birim(ileri.map((x, i) => x - d[i] * izd));
  const v = (r * r + u.Lt ** 2 - u.Lb ** 2) / (2 * r); const h = Math.sqrt(Math.max(0, u.Lt ** 2 - v * v));
  const diz = a.map((x, i) => x + OLCEK * (d[i] * v + yan[i] * h));
  const carpi = ([x, y, z], [l, m, n]) => [y * n - z * m, z * l - x * n, x * m - y * l];
  const en = birim(carpi(yan, d));
  const kemik = (p, q, boy) => {
    const y = cikar(p, q).map((v) => v / boy); const z = birim(carpi(en, y));
    return new Float32Array([...en.map((v) => v * OLCEK), 0, ...y, 0, ...z.map((v) => v * OLCEK), 0, ...p, 1]);
  };
  koy(u.no + 2, carp4(kemik(a, diz, u.Lt), u.uyluk));
  koy(u.no + 3, carp4(kemik(diz, b, u.Lb), u.baldir));
}

/** Eklem yerlerinden duruş çözücü kurar; Garaj'ın gövdesi ve gerçekçi modeller aynı duruşları kullanır. yum: yumrukların duran yeri. */
export function iskeletKur(J, yum) {
  const C = [0, J.kalcaL[1], J.kalcaL[2]]; const BEL = [0, C[1] + 0.1, C[2]];
  const UZUV = [['L', 3], ['R', 7]].map(([y, no]) => ({ no, omuz: cikar(J[`omuz${y}`], BEL), ust: carp4(sarkit(J[`omuz${y}`], J[`dirsek${y}`]), eksi(J[`omuz${y}`])), Lu: uz(J[`omuz${y}`], J[`dirsek${y}`]), alt: carp4(sarkit(J[`dirsek${y}`], J[`el${y}`]), eksi(J[`dirsek${y}`])), kalca: cikar(J[`kalca${y}`], C), uyluk: carp4(sarkit(J[`kalca${y}`], J[`diz${y}`]), eksi(J[`kalca${y}`])), Lt: uz(J[`kalca${y}`], J[`diz${y}`]), Lb: uz(J[`diz${y}`], J[`bilek${y}`]), baldir: carp4(sarkit(J[`diz${y}`], J[`bilek${y}`]), eksi(J[`diz${y}`])) }));
const YUM = yum ?? ['L', 'R'].map((y) => { const e = J[`el${y}`]; return [e[0] * 1.06, e[1] - 0.06, e[2] + 0.07]; }); const AYAK = ['L', 'R'].map((y) => [J[`bilek${y}`][0] * 1.08, 0.03, 0.15]); const TOPUK = ['L', 'R'].map((y) => [J[`bilek${y}`][0], 0.0, -0.03]);
  // Yere değebilecek noktalar: [kemik, yer, pay]. En alttaki yere oturtulur, ayak kaymaz.
  const DEGEN = [[6, AYAK[0], 0.03], [6, TOPUK[0], 0], [10, AYAK[1], 0.03], [10, TOPUK[1], 0], [0, [0, 1.0, -0.06], 0.1], [1, [0.12, 1.4, -0.05], 0.1], [1, [-0.12, 1.4, -0.05], 0.1], [2, [0, 1.72, -0.02], 0.12], [5, J.dizL, 0.06], [9, J.dizR, 0.06], [4, YUM[0], 0.05], [8, YUM[1], 0.05]];
  /** p: duruş dizisi (durus.js), on: baktığı yön, yuk: yerden yükseklik (0 = yerde). → kemik matrisleri ve vuruş noktaları */
  return function kemikler(p, x, on, yuk, z = 0, adim = null, destek = null) {
  const [, eg, yat, bur, , bx, by, bz, ...a] = p; const o = new Float32Array(176); const koy = (i, m) => o.set(m, i * 16); const al = (i) => o.subarray(i * 16, i * 16 + 16);
  const kok = carp4(yerlestir(x, 0, z, 0, 0, yat), yerlestir(0, 0, 0, 0, on, 0, OLCEK)); const ust = carp4(kok, yerlestir(0, 0.1, 0, eg, bur)); koy(0, carp4(kok, eksi(C))); koy(1, carp4(ust, eksi(BEL))); koy(2, carp4(carp4(ust, yerlestir(...cikar(J.boyun, BEL), -eg * 0.6 + bx, by - bur * 0.7, bz)), eksi(J.boyun)));
  for (const [k, u] of UZUV.entries()) { const [k1, k2, k3] = a.slice(k * 3); const [h1, h2, h3] = a.slice(6 + k * 3); const kol = carp4(ust, yerlestir(...u.omuz, k1, 0, k2)); koy(u.no, carp4(kol, u.ust)); koy(u.no + 1, carp4(carp4(kol, yerlestir(0, -u.Lu, 0, k3)), u.alt)); const b = carp4(kok, yerlestir(...u.kalca, h1, 0, h2)); koy(u.no + 2, carp4(b, u.uyluk)); koy(u.no + 3, carp4(carp4(b, yerlestir(0, -u.Lt, 0, h3)), u.baldir)); }
  let alt = 9; for (const [i, q, pay] of DEGEN) alt = Math.min(alt, uygula(al(i), q)[1] - pay); const dy = adim ? 0.875 + adim.y : yuk - alt; for (let i = 0; i < 11; i++) o[i * 16 + 13] += dy;
  const n = (i, q) => uygula(al(i), q); const bot = [al(6), al(10)];
  if (adim) UZUV.forEach((u, k) => {
    const yon = Math.sin(on); const isaret = k ? -1 : 1;
    const [dx, y] = adim.sabit ? [0, 0] : adimYeri(adim.s, adim.geri, k); const b = [adim.x + isaret * 0.19 + Math.sign(yon) * dx, 0.103 + y, z - yon * isaret * 0.155];
    bacakKur(n(0, k ? J.kalcaR : J.kalcaL), b, u, on, koy);
    bot[k] = carp4(yerlestir(...b, -y * 1.8, on + isaret * 0.14, 0, OLCEK), eksi(k ? J.bilekR : J.bilekL));
  });
  if (destek) {
    const { k, p: hedef } = destek; const u = UZUV[k]; const kalca = n(0, k ? J.kalcaR : J.kalcaL);
    const b = [hedef[0], 0.103, hedef[2]];
    // Uzun seride bacak gerilmeden önce ayağı küçük bir adımla yeniden yerleştir.
    const dx = b[0] - kalca[0]; const sinir = 0.31;
    if (Math.abs(dx) > sinir) b[0] = kalca[0] + Math.sign(dx) * sinir;
    bacakKur(kalca, b, u, on, koy);
    bot[k] = carp4(yerlestir(...b, 0, on, 0, OLCEK), eksi(k ? J.bilekR : J.bilekL));
  }
  const bilek = [uygula(bot[0], J.bilekL), uygula(bot[1], J.bilekR)];
  return { ke: o, bot, bilek, el: [n(4, YUM[0]), n(8, YUM[1])], ayak: [uygula(bot[0], AYAK[0]), uygula(bot[1], AYAK[1])], bas: n(2, [0, 1.69, 0.06]), gogus: n(1, [0, 1.35, 0.1]) };
};
}
export const kemikler = iskeletKur(J);

// Yüz resminin gövdedeki yeri: model x −0.09…0.09, y 1.57…1.80 (önden izdüşüm). Göz çizgisi resmin %40'ında, ağız %73'ünde kalır.
export const YUZ = { en: 360, boy: 460, goz: 0.4, agiz: 0.735, gozAra: 0.178 };
export const YUZ_DK = [-(-0.09 * 0.5 + 0.5) * (2 / 0.18), -(1 - (1.8 * 0.5 + 0.5)) * (2 / 0.23), 2 / 0.18, 2 / 0.23];

/** Köşe verisi ve parçalar: kafa, kol, bacak, forma, şort, çorap, ayakkabı, saç, göz, bilek, el */
export const PARCA = ['kafa', 'kol', 'bacak', 'forma', 'sort', 'corap', 'ayak', 'sac', 'goz', 'bilek', 'el'];
export function bedenAgi() {
  const yer = new Int16Array(cozB(FUTBOLCU.yer).buffer); const eskiSira = new Uint16Array(cozB(FUTBOLCU.sira).buffer); const b = cozB(FUTBOLCU.kemik); const w = cozB(FUTBOLCU.agirlik); const n = yer.length / 3; const veri = new Float32Array(n * 10); const kemik = new Uint8Array(n * 8); const N = new Float32Array(n * 3); const p = (i, e) => yer[i * 3 + e] / 10000;
  for (let t = 0; t < eskiSira.length; t += 3) { const [i, j, k] = [eskiSira[t], eskiSira[t + 1], eskiSira[t + 2]]; const u = [0, 1, 2].map((e) => p(j, e) - p(i, e)); const v = [0, 1, 2].map((e) => p(k, e) - p(i, e)); const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [i, j, k]) for (let e = 0; e < 3; e++) N[q * 3 + e] += c[e]; }
  const parca = new Uint8Array(n); FUTBOLCU.parca.forEach(([bas, adet], no) => { for (let t = bas; t < bas + adet; t++) parca[eskiSira[t]] = no; }); const GZ = [1, -1].map((s) => { const t = [0, 0, 0, 0]; for (let i = 0; i < n; i++) if (parca[i] === 6 && p(i, 0) * s > 0) { for (let e = 0; e < 3; e++) t[e] += p(i, e); t[3]++; } return t.slice(0, 3).map((x) => x / t[3]); });
  for (let i = 0; i < n; i++) {
    const h = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; const [x, y, z] = [p(i, 0), p(i, 1), p(i, 2)]; let r = [1, 1, 1]; const no = parca[i];
    if (no === 6) { const m = GZ[x > 0 ? 0 : 1]; const d = cikar([x, y, z], m); const k = d[2] / Math.hypot(...d); r = k > 0.95 ? [0.03, 0.03, 0.04] : k > 0.8 ? [0.3, 0.19, 0.1] : [0.93, 0.92, 0.9]; } else if (no === 4) r = y < 0.018 ? [0.75, 0.6, 0.2] : [0.12, 0.11, 0.1]; else if (no === 0 && y > 1.6 && z > 0.08) { const k = Math.abs(x); if (y > 1.725 && y < 1.737 && k > 0.014 && k < 0.05) r = [0.35, 0.26, 0.2]; else if (y > 1.622 && y < 1.64 && k < 0.026) r = [0.88, 0.62, 0.6]; }
    veri.set([x, y, z, N[i * 3] / h, N[i * 3 + 1] / h, N[i * 3 + 2] / h, ...r, 0], i * 10); kemik.set([b[i * 4], b[i * 4 + 1], b[i * 4 + 2], b[i * 4 + 3], w[i * 4], w[i * 4 + 1], w[i * 4 + 2], w[i * 4 + 3]], i * 8);
  }
  // Pantolon tene yapışmasın: bacak ve şort yüzeyi dışarı itilir, paçada biraz daha
  for (let i = 0; i < n; i++) { const y = p(i, 1); const it = parca[i] === 2 ? 0.02 : parca[i] === 3 || (parca[i] === 0 && y < 0.98) ? 0.016 + 0.014 * Math.max(0, 1 - Math.abs(y - 0.16) / 0.2) : parca[i] === 1 ? 0.004 : 0; if (it) for (let e = 0; e < 3; e++) veri[i * 10 + e] += veri[i * 10 + 3 + e] * it; }
  // Tek parça ten; kafa, kol ve bacağa ayrılır ki bacak pantolon rengine boyanabilsin
  const dizi = [[], [], []]; const [tb, tn] = FUTBOLCU.parca[0]; for (let t = tb; t < tb + tn; t += 3) { const i = eskiSira[t]; const y = p(i, 1); const l = y > 1.5 && Math.abs(p(i, 0)) < 0.2 ? 0 : y < 0.98 ? 2 : 1; dizi[l].push(eskiSira[t], eskiSira[t + 1], eskiSira[t + 2]); }
  const kalan = FUTBOLCU.parca.slice(1).map(([bs, ad]) => Array.from(eskiSira.subarray(bs, bs + ad))); const hepsi = [...dizi, ...kalan]; const sira = new Uint16Array(hepsi.reduce((t, l) => t + l.length, 0)); const pr = []; let o = 0; for (const l of hepsi) { sira.set(l, o); pr.push([o, l.length]); o += l.length; }
  return { veri, kemik, sira, parca: pr };
}

/** Eldivenli yumruk (sol; sağ için x aynalanır). Gövdenin durağan yerinde, el kemiğine bağlı kurulur. */
export function yumrukModeli(sag) {
  const e = J.elL; const k = J.dirsekL; const y = sekil(); const D = 0xf2efe6; const K = 0x23262e; y.kutu(0, -0.105, 0.0, 0.098, 0.105, 0.108, 0.035, D).kutu(0, 0.0, 0, 0.082, 0.13, 0.085, 0.035, K).torna([[0.046, 0], [0.054, 0.012], [0.054, 0.05], [0.046, 0.062]], K, 14, 0, 0.02, 0);
  for (let i = 0; i < 4; i++) y.kutu(0.036, -0.13, -0.039 + i * 0.026, 0.05, 0.062, 0.025, 0.012, D).kutu(0, -0.158, -0.039 + i * 0.026, 0.085, 0.022, 0.024, 0.01, 0xd9d4c6); y.kutu(0.045, -0.085, 0.048, 0.04, 0.075, 0.034, 0.015, D);
  // −y ekseni ön kol yönüne döner
  const T = ters4(sarkit(k, e)); const s = sekil().ekle(y.bitir(), carp4(yerlestir(...e), carp4(T, yerlestir(0, 0.01, 0, 0, 0.4, 0)))).bitir(); if (!sag) return s;
  for (let i = 0; i < s.length; i += 10) { s[i] *= -1; s[i + 3] *= -1; } return s;
}
/** Spor ayakkabı (sol); bilek kemiğine bağlı. */
export function botModeli(sag) {
  const b = J.bilekL; const s = sekil(); const D = 0xf4f1ea; const T = 0xffffff; const q = sekil().kutu(0, 0.062, 0.075, 0.112, 0.085, 0.285, 0.042, D).kutu(0, 0.075, 0.16, 0.118, 0.085, 0.13, 0.042, 0xd23a30).kutu(0, 0.12, -0.005, 0.108, 0.16, 0.13, 0.045, D).torna([[0.056, 0], [0.068, 0.012], [0.068, 0.034], [0.056, 0.046]], 0x23262e, 16, 0, 0.175, 0).kutu(0, 0.014, 0.075, 0.122, 0.034, 0.31, 0.014, T);
  s.ekle(q.bitir(), yerlestir(b[0], -0.004, b[2] - 0.01, 0, 0.14, 0)); const v = s.bitir(); if (sag) for (let i = 0; i < v.length; i += 10) { v[i] *= -1; v[i + 3] *= -1; } return v;
}
