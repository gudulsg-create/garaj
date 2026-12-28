// Garaj Ligi 3B — kurgu (saf): maç motorunun olay listesinden saniye saniye top, oyuncu ve kamera planı çıkarır.
// Aynı maç her telefonda aynı görüntüyü verir. 0. takım +x kalesine hücum eder; ikinci yarıda görüntü 180° döner.
import { zar, kis } from '../ortak.js';
import { DIZILIS } from '../motor.js';

const DK = 0.62; const ss = (u) => { const x = kis(u, 0, 1); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u; const uz = (a, b) => Math.hypot(a[0] - b[0], a.at(-1) - b.at(-1));
const YAN = { 1: [0], 2: [-9, 9], 3: [-17, 0, 17], 4: [-24, -8, 8, 24], 5: [-27, -14, 0, 14, 27] };

/** Dizilişin 11 yeri: [ileri, yan] metre; ileri −47 (kaleci) … +12. */
export function yerlesim(dizilis) { const h = DIZILIS[dizilis]; const l = [[-47.5, 0]]; h.forEach(([, n], i) => { const x = lerp(-25, 12, i / (h.length - 1)); YAN[n].forEach((y) => l.push([x + (n > 3 && Math.abs(y) > 20 ? 3 : 0), y])); }); return l; }

/** Puanı en düşük olan. Puan aday başına bir kez hesaplanır: puanda zar varsa sıralamanın kaç karşılaştırma yaptığı akışı değiştirmesin. */
const enAz = (l, puan) => { let e; let ep = Infinity; for (const x of l) { const p = puan(x); if (p < ep) { ep = p; e = x; } } return e; };
/** m: haftaOyna'nın döndürdüğü maç. → {sure, an(v), top(t), oyuncu(t, tk, s), …} */
export function kurgula(m) {
  const r = zar(`kurgu|${m.h}|${m.e}|${m.d}|${m.olay.length}|${m.skor}`); const L = m.t.map((t) => yerlesim(t.dizilis)); const D = [1, -1];
  const K = []; const cap = [0, 1].map(() => Array.from({ length: 11 }, () => [])); const kim = [0, 1].map((t) => m.on[t].map((i) => [{ t: -1, i }])); const V = []; const gor = []; const sahne = []; const dakika = [[0, 0]]; const hak = []; const yon = []; const dal = [];
  const simdi = (tk, s) => kim[tk][s].at(-1).i; const yer = (tk, i) => kim[tk].findIndex((x) => x.at(-1).i === i); const dolu = (tk) => kim[tk].flatMap((x, s) => (s && x.at(-1).i !== null && x.at(-1).i !== undefined ? [s] : []));
  const us = (tk, s, b, ps, t = 0) => { const [lx, lz] = L[tk][s]; const d = D[tk]; if (!s) return [-d * 49 + kis(b[0] * d + 40, 0, 60) * d * 0.09, kis(b[1] * 0.1, -2.6, 2.6)]; const w = (tk * 11 + s) * 1.7; return [kis(d * (lx + ps * 5.5) + b[0] * 0.52 + Math.sin(t * 0.45 + w) * 1.3, -49, 49), kis(d * lz * 0.92 + b[1] * 0.3 + Math.cos(t * 0.38 + w) * 1.2, -32, 32)]; };
  let T = 0; let top = [0, 0]; let sahip = [0, 10]; let sonDk = 0;
  /** Topa dokunuş: t'de p'de alır, t2'de p2'den bırakır. */
  const dokun = (tk, s, p, { bekle = 0.35, p2 = p, hiz = 17, sure, yuk, kafa = false, y = 0.11, vur = true } = {}) => { const son = K.at(-1); const mes = son ? Math.hypot(p[0] - son.p2[0], p[1] - son.p2[1]) : 0; const t = son ? son.t2 + (sure ?? kis(mes / hiz, 0.45, 2.2)) : T; if (son) son.yay = yuk ?? (mes > 26 ? mes * 0.11 : 0); const k = { t, t2: t + bekle, p, p2, y, tk, s, vur, kafa, yay: 0 }; K.push(k); if (s >= 0) cap[tk][s].push(k); top = p2; sahip = [tk, s]; T = k.t2; return k; };
  const cizgi = (tk, s, t, t2, p, p2 = p, ek = {}) => { if (s >= 0) { cap[tk][s].push({ t, t2, p, p2, ...ek }); cap[tk][s].sort((a, b) => a.t - b.t); } };
  const santra = (tk) => { const s = dolu(tk).at(-1) ?? 1; const b = K.at(-1); K.push({ t: T, t2: T + 0.9, p: [0, 0], p2: [0, 0], y: 0.11, tk, s, vur: true, yay: 0, kes: true }); if (b) b.kesik = true; cap[tk][s].push(K.at(-1)); top = [0, 0]; sahip = [tk, s]; T += 0.9; };
  const gez = () => { const [tk, s] = sahip; const kay = r() < 0.2 + (tk ? m.topa - 50 : 50 - m.topa) / 160; const y = kay ? 1 - tk : tk; const l = dolu(y).filter((q) => kay || q !== s); if (!l.length) return dokun(1 - y, 0, us(1 - y, 0, top, 0)); const p = l.map((q) => [q, us(y, q, top, 1, T)]); const puan = ([q, a]) => { const u = uz(a, top); return Math.abs(u - (kay ? 7 : 15)) - (kay ? 0 : (a[0] - top[0]) * D[y] * 0.22) + r() * 12; }; const [q, a] = enAz(p, puan); const sur = r() < 0.45 && !kay; dokun(y, q, a, sur ? { bekle: 1.1, p2: [kis(a[0] + D[y] * 5, -46, 46), kis(a[1] + (r() - 0.5) * 5, -31, 31)] } : { bekle: 0.3 + r() * 0.3 }); };
  const goster = (a, b, ek = {}) => { if (b > a) V.push({ a, b, oran: 1, ...ek }); }; let vb = 0; const kapat = (t, ek) => { goster(vb, t, ek); vb = t; };

  /** Duran top: vuran topun başına gelir. Frikikte önüne dört kişilik baraj kurulur, kornerde top köşeden kafaya ortalanır. → son dokunuş */
  function duranTop(a, s, q, sg, kor) {
    const d = D[a]; const v = kor ? q : s; const p = kor ? [d * 52, sg * 33.4] : [d * 28.5, sg * 6.5]; const bek = dolu(1 - a).sort((y, z) => L[1 - a][y][0] - L[1 - a][z][0]); T += 0.4; if (K.length) K.at(-1).kesik = true;
    const bas = T; const k = { t: T, t2: T + 2.4, p, p2: p, y: 0.11, tk: a, s: v, vur: true, yay: 0, kes: true }; K.push(k); const h = kor ? [d * 45.5, -sg * 1.5] : [d * 52.5, 0]; const u = uz(h, p); const [ux, uz_] = [(h[0] - p[0]) / u, (h[1] - p[1]) / u]; const geri = [p[0] - ux * 4, p[1] - uz_ * 4]; if (kor) { geri[0] = d * 53.6; geri[1] = sg * 35.6; }
    k.dt = { kam: 'duran', p, y: [ux, uz_], d }; cap[a][v].push({ ...k, t: bas, t2: bas + 1.3, p: geri, p2: geri, vur: false }, { ...k, t: bas + 2.35, t2: bas + 2.4 }); T = k.t2; top = p; sahip = [a, v];
    if (!kor) { bek.slice(0, 4).forEach((b, i) => { const w = (i - 1.5) * 0.62; const e = [p[0] + ux * 9.15 - uz_ * w, p[1] + uz_ * 9.15 + ux * w]; cizgi(1 - a, b, bas, k.t2 + 0.9, e); }); return k; }
    dolu(a).filter((y) => y !== s && y !== q).sort((y, z) => L[a][z][0] - L[a][y][0]).slice(0, 4).forEach((y, i) => cizgi(a, y, bas + 0.6, k.t2 + 1.5, [d * (41 + (i % 2) * 5), (i - 1.5) * 4.2])); bek.slice(0, 5).forEach((b, i) => cizgi(1 - a, b, bas + 0.5, k.t2 + 1.5, [d * (43.5 + (i % 2) * 4.5), (i - 2) * 3.4 + 1]));
    const son = dokun(a, s, h, { bekle: 0.02, yuk: 4.6, kafa: true, y: 1.95, hiz: 22 }); son.dt = { ...k.dt, bit: k.t2 + 0.25 }; return son;
  }
  function sut(x) {
    const a = x.t; const d = D[a]; const g = x.tur === 'gol'; const pen = x.tur === 'penalti'; const frk = x.n === 'frikik'; const kor = x.n === 'korner'; const s = yer(a, x.o); if (s < 0) return false; let q = g && x.o2 != null ? yer(a, x.o2) : -1; if (q < 0) q = enAz(dolu(a).filter((y) => y !== s), (y) => Math.abs(L[a][y][0]) + r() * 12) ?? -1; const sg = r() < 0.5 ? -1 : 1; const isr = m.yari ?? 1; const tz = m.t[a].tarz; const bas = T; let son;
    const kale = K.at(-1); if (pen) { T += 0.4; K.at(-1).kesik = true; const k = { t: T, t2: T + 2.2, p: [d * 41.5, 0], p2: [d * 41.5, 0], y: 0.11, tk: a, s, vur: true, yay: 0, kes: true }; K.push(k); cap[a][s].push({ ...k, t: T, t2: T + 1.1, p: [d * 36.5, -1.5 * d], p2: [d * 36.5, -1.5 * d], vur: false }, { ...k, t: T + 2.15, t2: T + 2.2 }); hak.push([T - 0.1, T + 3.4, d]); T += 2.2; son = k; }
    else if (frk || (kor && q >= 0)) son = duranTop(a, s, q, sg, kor);
    else {
      if (q >= 0 && kale && uz(kale.p2, [d * 30, 0]) > 38) { const o = dolu(a).filter((y) => y !== s && y !== q)[Math.floor(r() * 4)]; if (o) dokun(a, o, [d * 2, sg * 6], { bekle: 0.25 }); }
      const [ap, sp, sp2] = tz === 'kanat' ? [[d * 42, sg * 25], [d * 45.5, -sg * 2]] : tz === 'sut' ? [[d * 22, sg * 11], [d * 27.5, -sg * 4]] : tz === 'kontra' || tz === 'uzun' ? [[d * (tz === 'uzun' ? -12 : 4), sg * 9], [d * 26, -sg * 8], [d * 40, -sg * 4]] : [[d * 34, sg * 11], [d * 41, -sg * 3]]; const kf = tz === 'kanat' && r() < 0.7;
      if (q >= 0) dokun(a, q, ap, { bekle: 0.45, hiz: 19 }); son = dokun(a, s, sp, { bekle: kf ? 0.02 : sp2 ? 1.75 : 0.42, p2: sp2 ?? sp, yuk: tz === 'kanat' ? 4.2 : tz === 'uzun' ? 6 : tz === 'kontra' ? 1.5 : 0, kafa: kf, y: kf ? 1.95 : 0.11, hiz: tz === 'kanat' ? 20 : 21 });
      const bek = dolu(1 - a).sort((p, z) => L[1 - a][p][0] - L[1 - a][z][0]).slice(0, 3); bek.forEach((b, i) => { const e = son.p2; cizgi(1 - a, b, son.t2 - 0.3, son.t2 + 0.7, [e[0] + d * (1.6 + i * 1.4), e[1] + [1.3, -2.6, 4.4][i]]); });
    }
    const p = son.p2; const kos = r() < 0.5 ? -1 : 1; const H = g || pen ? [d * 52.7, 0.35 + r() * 1.75, kos * (2 + r() * 1.2)] : x.tur === 'kurtaris' ? [d * 51.2, 0.5 + r() * 1.5, kos * (0.6 + r() * 2)] : x.tur === 'direk' ? [d * 52.4, 0.8 + r() * 1.2, kos * 3.68] : r() < 0.5 ? [d * 52.5, 0.6 + r() * 2, kos * (4.6 + r() * 2)] : [d * 52.5, 3 + r() * 1.3, kos * r() * 3];
    const uc = kis(Math.hypot(H[0] - p[0], H[2] - p[1]) / 25, 0.36, 1.1); const tv = T; const tg = tv + uc; son.yay = frk ? 1.9 : 0.25; son.sut = true; const kl = simdi(1 - a, 0) != null; const kt = x.tur === 'kurtaris'; const yanlis = pen && r() < 0.6; const dz = kt ? H[2] : kis((yanlis ? -1 : 0.62) * H[2], -2.4, 2.4);
    if (kl) { const bos = [d * 51.6, kis(p[1] * 0.2, -1.6, 1.6)]; cizgi(1 - a, 0, tv - 0.6, tg - Math.min(0.42, uc), bos); cizgi(1 - a, 0, tg, tg + 1.1, [d * 51.6, lerp(bos[1], dz, Math.abs(dz) > 1 ? 0.72 : 1)]); dal.push({ t: tg - Math.min(0.42, uc), tk: 1 - a, yon: Math.abs(dz - bos[1]) < 0.7 ? 0 : Math.sign(dz - bos[1]), y: x.tur === 'kacti' ? 1.2 : H[1], d, bit: tg + 1.4 }); }
    const ek = (t, t2, P, P2 = P, o = {}) => { const k = { t, t2, p: [P[0], P[2]], p2: [P2[0], P2[2]], y: P[1], y2: P2[1], tk: a, s: -1, yay: 0, ...o }; K.push(k); return k; }; let bit;
    if (g || pen) { ek(tg, tg + 0.45, H, [d * 54.2, 0.11, H[2] * 0.95], { ag: true }); bit = tg + 5; const kz = 17 * isr; const kx = d * 43; cizgi(a, s, tg + 0.35, tg + 0.5, p); cizgi(a, s, tg + 2.7, tg + 5.4, [kx, kz], [kx + d * 0.6, kz + isr], { sevinc: true }); dolu(a).filter((y) => y !== s).sort((y, z) => uz(us(a, y, p, 1), p) - uz(us(a, z, p, 1), p)).slice(0, 5).forEach((y, i) => cizgi(a, y, tg + 3.3 + i * 0.12, tg + 5.4, [kx + [-1.3, 1.5, -2.4, 2.6, 0.4][i] * d, kz - [0.6, 1.1, 1.9, 2.2, 2][i] * isr], undefined, { sevinc: true })); }
    else if (kt) { ek(tg, tg + 0.02, H); dokun(1 - a, 0, [d * 50.4, H[2] * 0.8], { sure: 0.7, bekle: 1.3, y: 0.5 }); bit = tg + 1.9; }
    else if (x.tur === 'direk') { ek(tg, tg + 0.02, H); const b = dolu(1 - a)[0]; if (b) dokun(1 - a, b, [d * 41, -kos * 9], { sure: 1.15, bekle: 0.6 }); bit = tg + 1.7; }
    else { ek(tg, tg + 0.02, H); ek(tg + 0.8, tg + 1.5, [d * 60, 0.4, H[2] * 1.5]); bit = tg + 1.5; }
    kapat(kis(Math.max(bas, tv - (pen ? 1.9 : frk ? 2.3 : kor ? 3 : sonuclu(son) + 0.6)), vb, 1e9)); const kes = tg + (g || pen ? 0.95 : 0); if (g || pen) { if (son.dt) kapat(son.dt.bit ?? kes, son.dt); if (vb < kes) kapat(kes, { kam: 'hucum', d }); kapat(bit, { kam: 'sevinc', d, tk: a, s }); V.push({ a: tv - (pen ? 0.9 : 1.1), b: tg + 0.55, oran: 0.42, kam: 'kale', d, tekrar: true }); } else kapat(bit, { kam: 'hucum', d });
    gor.push({ x, t: tg }); sahne.push({ t: tg, bit, x, gol: g || pen }); T = bit;
    if (g || pen) { T += 4; vb = T; santra(1 - a); } else if (!kt && x.tur !== 'direk') { T += 1.5; vb = T; K.at(-1).kesik = true; K.push({ t: T, t2: T + 0.9, p: [d * 47, 4], p2: [d * 47, 4], y: 0.11, tk: 1 - a, s: 0, vur: true, yay: 0, kes: true }); cap[1 - a][0].push(K.at(-1)); top = [d * 47, 4]; sahip = [1 - a, 0]; T += 0.9; }
    return true;
  }
  const sonuclu = (k) => (k.p2 !== k.p ? 2 : 1.2);
  function faul(x) {
    const s = yer(x.t, x.o); if (s < 0) return false; const kart = x.tur !== 'sakat'; const b = dolu(1 - x.t).sort((p, q) => uz(us(1 - x.t, p, top, 1), top) - uz(us(1 - x.t, q, top, 1), top))[0]; if (!b) return false; const p = [kis(top[0], -40, 40), kis(top[1], -28, 28)]; const [yk, ayk] = kart ? [[1 - x.t, b], [x.t, s]] : [[x.t, s], [1 - x.t, b]];
    const k = dokun(yk[0], yk[1], p, { bekle: 0.3, vur: false }); const t = k.t2; cizgi(ayk[0], ayk[1], t - 0.1, t + 3.2, [p[0] + 1.6, p[1] + 1.1]); cizgi(yk[0], yk[1], t + 0.05, t + (kart ? 2.4 : 3.2), p, p, { yerde: true }); K.push({ t: t + 0.6, t2: t + 3.3, p: [p[0] - 1.6, p[1] - 3], p2: [p[0] - 1.6, p[1] - 3], y: 0.11, tk: yk[0], s: -1, yay: 0 });
    if (kart) hakem.push({ t: t + 1.2, bit: t + 3.2, p: [p[0] + 3.1, p[1] - 0.4], yon: [p[0] + 1.6, p[1] + 1.1], renk: x.tur === 'sari' ? 0xffd23f : 0xe5202b }); kapat(t + 0.5); kapat(t + 3.3, { kam: 'yakin', p: [p[0] + 1.6, p[1]] }); gor.push({ x, t: t + (kart ? 1.4 : 0.8) }); T = t + 3.3; if (x.tur === 'ikinci' || x.tur === 'kirmizi') kim[x.t][s].push({ t: T, i: null }); top = p; sahip = [1 - x.t, b]; return true;
  }
  const hakem = []; m.yari = 1; santra(0); let vakit = T; const TUR = new Set(['gol', 'penalti', 'kurtaris', 'direk', 'kacti']);
  for (let dk = 1; dk <= m.son; dk++) {
    if (dk === 46) { kapat(T); T += 3; vb = T; yon.push(T); m.yari = -1; santra(1); vakit = T; }
    const ilk = T; dakika.push([Math.max(vakit, dakika.at(-1)[0]), dk]); const olay = m.olay.filter((x) => x.dk === dk);
    for (const x of olay) { let ok = false; if (TUR.has(x.tur)) ok = sut(x); else if (['sari', 'ikinci', 'kirmizi', 'sakat'].includes(x.tur)) ok = faul(x); else { if (x.tur === 'degis') { const s = yer(x.t, x.o2); if (s >= 0) kim[x.t][s].push({ t: T, i: x.o }); } else if (x.tur === 'eksik') { const s = yer(x.t, x.o); if (s >= 0) kim[x.t][s].push({ t: T, i: null }); } } if (!ok) gor.push({ x, t: T }); }
    vakit = (T > ilk ? T : vakit) + DK; while (T < vakit) gez();
  }
  delete m.yari; kapat(T); let v = 0; for (const x of V) { x.v = v; v += (x.b - x.a) / x.oran; } const sure = v; for (const l of cap) for (const y of l) y.sort((a, b) => a.t - b.t);
  const bul = (t) => { let a = 0; let b = K.length - 1; while (a < b) { const o = (a + b + 1) >> 1; if (K[o].t <= t) a = o; else b = o - 1; } return a; };
  function topAt(t) { const i = bul(t); const k = K[i]; if (t <= k.t2 || k.kesik || !K[i + 1]) { const u = kis((t - k.t) / Math.max(0.01, k.t2 - k.t), 0, 1); return [lerp(k.p[0], k.p2[0], u), k.y2 === undefined ? (k.kafa ? k.y : k.y) : lerp(k.y, k.y2, u * u), lerp(k.p[1], k.p2[1], u)]; } const n = K[i + 1]; const u = kis((t - k.t2) / Math.max(0.01, n.t - k.t2), 0, 1); return [lerp(k.p2[0], n.p[0], u), lerp(k.y2 ?? k.y, n.y, u) + Math.sin(u * Math.PI) * k.yay, lerp(k.p2[1], n.p[1], u)]; }
  const ps = (t) => { let x = 0; for (const q of [-1.2, -0.6, 0, 0.5]) x += K[bul(t + q)].tk ? -1 : 1; return x / 4; };
  const agir = (t) => { let x = 0; let z = 0; const k = K[bul(t)]; for (const q of [-1.4, -0.9, -0.4, 0.1]) { const a = Math.max(k.kes ? k.t : 0, t + q); const p = topAt(a); x += p[0] / 4; z += p[2] / 4; } return [kis(x, -50, 50), kis(z, -33, 33)]; };
  /** Bir anın ortak bilgisi; oyuncu() bunu kullanır. */
  const an = (t) => ({ t, b: agir(t), p: ps(t), serbest: hak.find((h) => t >= h[0] && t < h[1]) });
  function oyuncu(A, tk, s) {
    const { t } = A; const l = cap[tk][s]; let u = us(tk, s, A.b, tk ? -A.p : A.p, t); if (A.serbest && s) { const d = A.serbest[2]; u = [d > 0 ? Math.min(u[0], 34 - (s % 3)) : Math.max(u[0], -34 + (s % 3)), u[1]]; }
    let a = null; let b = null; for (const k of l) { if (k.t <= t) a = k; else { b = k; break; } } if (a && t <= a.t2) { const w = (t - a.t) / Math.max(0.01, a.t2 - a.t); return { p: [lerp(a.p[0], a.p2[0], w), lerp(a.p[1], a.p2[1], w)], k: a, b }; }
    const kes = K[bul(t)]; const kt = kes.kes ? kes.t : -1; if (a && a.t2 < kt - 0.5 && t - kt < 4) a = null; if (a && b && b.t - a.t2 < 6 && !(b.t > t && K[bul(b.t)].kes && K[bul(b.t)].t === b.t)) { const w = (t - a.t2) / (b.t - a.t2); return { p: [lerp(a.p2[0], b.p[0], w), lerp(a.p2[1], b.p[1], w)], a, b }; }
    if (a) { const w = 1 - ss((t - a.t2) / 3); u = [lerp(u[0], a.p2[0], w), lerp(u[1], a.p2[1], w)]; } if (b) { const w = ss(1 - (b.t - t) / 3); u = [lerp(u[0], b.p[0], w), lerp(u[1], b.p[1], w)]; } return { p: u, a, b };
  }
  return { sure, V, K, gor, sahne, dakika, hakem, dal, an, oyuncu, top: topAt, sahip: (t) => { const k = K[bul(t)]; return k.s >= 0 && t < k.t2 + 0.25 ? [k.tk, k.s] : null; }, kim: (t, tk, s) => { let i = null; for (const x of kim[tk][s]) if (x.t <= t) i = x.i; return i ?? null; }, yon: (t) => (yon.length && t >= yon[0] ? -1 : 1), dk: (t) => { let d = 0; for (const [a, b] of dakika) if (a <= t) d = b; else break; return d; },
    goruntu: (v) => { let x = V[0]; for (const y of V) if (y.v <= v) x = y; else break; return { x, t: Math.min(x.b, x.a + (v - x.v) * x.oran) }; } };
}
