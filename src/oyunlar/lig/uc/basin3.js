// Garaj Ligi 3B — basın toplantısı: menajer masada oturur; önünde mikrofon, fotoğrafının durduğu ekran, şişeler ve top, arkasında sponsor duvarı vardır.
// Menajerler hayalîdir, üyelerden kimseye benzetilmez; yüzü kulübe göre değişir, eşofmanı kulübün rengini alır. Model: Microsoft Rocketbox (MIT, basin/LISANS.txt), üreten: araclar/menajer-model.
import { dogruR } from '../../dovus/gercek.js';
import { sekil, levhaModeli } from '../../../uc/sekil.js';
import { yerlestir, pencere } from '../../../uc/matris.js';
import { spikerCoz, spikerKur3 } from './spiker3.js';

const YAZI3 = 'Barlow, system-ui, sans-serif'; const basinTuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const MASA_Y = 0.738;
const GOZ = [0, 1.2, 3]; const SABIT = yerlestir(0, 0, 0);
/** Görünen alan, menajerin durduğu düzlemde metre: alt kenar masanın önü, üst kenar başın biraz üstü. */
const CERCEVE = { alt: 0.5, ust: 1.6, en: 1.16 };
/** Ekran ölçüsünden pencere: [sol, sağ, alt, üst]. bant: alttaki yazının kapladığı piksel. Masa hep yazının hemen üstünde kalır. */
export function basinPenceresi(W, H, bant) { const o = Math.min((H - bant) / (CERCEVE.ust - CERCEVE.alt), W / CERCEVE.en); const alt = CERCEVE.alt - bant / o; return [-W / 2 / o, W / 2 / o, alt, alt + H / o]; }
/** Menajerin görünüşü kulübünün sırasından gelir: ligdeki 18 menajer birbirinden farklıdır, aynı kulübün menajeri hep aynı görünür. → {yuz: 0–6, sac, ten} */
export function menajerGorunusu(no = 0) { const k = Math.floor((no % 21) / 7); return { yuz: no % 7, sac: [[1, 1, 1], [1.9, 2.15, 2.5], [0.42, 0.4, 0.4]][k], ten: [[1, 1, 1], [0.94, 0.92, 0.9], [0.72, 0.64, 0.58]][k] }; }
/** Öteki yüzlerin şeklini menajerin başına giydirir (yuzler.py: köşe başına yer i16×3, normal i8×3). → yeni model; asıl model değişmez */
export function yuzuGiydir(V, buf) {
  let ilk = V.kose; for (let i = V.parca[1][0]; i < V.sira.length; i++) ilk = Math.min(ilk, V.sira[i]); const n = V.kose - ilk; const p = new Int16Array(buf, 0, n * 3); const r = new Int8Array(buf, n * 6, n * 3); const veri = new Uint8Array(V.veri); const y16 = new Int16Array(veri.buffer); const y8 = new Int8Array(veri.buffer);
  for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) { y16[(ilk + i) * 12 + e] = p[i * 3 + e]; y8[(ilk + i) * 24 + 8 + e] = r[i * 3 + e]; } return { ...V, veri };
}
/** Eşofmanın rengi: simsiyah ve bembeyaz kulüp renkleri kumaş gibi görünsün diye biraz yumuşatılır. */
export const esofmanRengi = (renk) => dogruR(parseInt(renk.slice(1), 16)).map((x) => 0.018 + x * 0.8);

/** Sponsor duvarı: beyaz karolarda sıra sıra Garaj'ın kendi markaları ve kulübün adı. */
function sponsorDuvari({ a, b, ad }) {
  const W = 2048; const H = 1152; const [c, g] = basinTuval(W, H); g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, W, H); const parlak = (h) => { const [r, y, m] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return r * 0.3 + y * 0.59 + m * 0.11; }; const koyu = [a, b].find((h) => parlak(h) < 140) ?? '#101a3a'; g.textAlign = 'center'; g.textBaseline = 'middle'; const EN = W / 6; const BOY = H / 7;
  const yaz = (m, x, y, p, r, en) => { g.fillStyle = r; g.font = `800 ${p}px ${YAZI3}`; g.fillText(m, x, y, en); };
  const MARKA = [
    (x, y) => { g.fillStyle = '#2b1b57'; g.beginPath(); g.roundRect(x - 118, y - 38, 236, 76, 14); g.fill(); yaz('GARAJ LİGİ', x, y + 3, 44, '#fff', 210); },
    (x, y) => yaz(ad, x, y + 2, 50, koyu, 270),
    (x, y) => { yaz('Mürsel Amca', x, y - 8, 48, '#1d6b3c', 270); g.fillStyle = '#1d6b3c'; g.fillRect(x - 100, y + 24, 200, 6); },
    (x, y) => { g.fillStyle = '#fff'; g.fillRect(x - 130, y - 32, 130, 64); g.strokeStyle = '#0b46e0'; g.lineWidth = 4; g.strokeRect(x - 130, y - 32, 260, 64); g.fillStyle = '#0b46e0'; g.fillRect(x, y - 32, 130, 64); yaz('GARAJ', x - 65, y + 3, 36, '#071547', 116); yaz('HABER', x + 65, y + 3, 36, '#fff', 116); },
    (x, y) => { g.fillStyle = '#f0b62c'; g.beginPath(); g.arc(x - 92, y, 32, 0, 7); g.fill(); yaz('S', x - 92, y + 3, 42, '#7a4d00', 50); yaz('Sevap Coin', x + 36, y + 2, 42, '#8a5a06', 190); },
    (x, y) => { g.strokeStyle = '#c4472a'; g.lineWidth = 7; g.beginPath(); g.roundRect(x - 104, y - 34, 208, 68, 20); g.stroke(); yaz('GARAJ TV', x, y + 3, 42, '#c4472a', 180); },
  ];
  for (let y = 0; y < 7; y++) for (let x = 0; x < 6; x++) MARKA[(x + y * 2 + (y > 2) + (y > 5)) % 6](EN * (x + 0.5), BOY * (y + 0.5)); g.strokeStyle = 'rgba(90,110,150,.2)'; g.lineWidth = 3; for (let x = 0; x <= 6; x++) { g.beginPath(); g.moveTo(x * EN, 0); g.lineTo(x * EN, H); g.stroke(); } for (let y = 0; y <= 7; y++) { g.beginPath(); g.moveTo(0, y * BOY); g.lineTo(W, y * BOY); g.stroke(); }
  return c;
}
/** Masadaki ekran: solda menajerin profil fotoğrafı, sağda adı, kulübü ve toplantının adı. */
function masaEkrani({ a, b, ad, menajer: { ad: kim, foto } }) {
  const W = 1024; const H = 640; const [c, g] = basinTuval(W, H); const f = g.createLinearGradient(0, 0, W, H); f.addColorStop(0, '#0d3fd0'); f.addColorStop(1, '#071a66'); g.fillStyle = f; g.fillRect(0, 0, W, H); g.lineWidth = 11; for (const [x, i] of [[W, 0], [W, 1], [W, 2], [W, 3]]) { g.strokeStyle = i % 2 ? b : a; g.globalAlpha = 0.9; g.beginPath(); g.arc(x, 0, 118 + i * 24, 0, 7); g.stroke(); } g.globalAlpha = 1;
  const X = 44; const Y = 60; const E = 520; g.save(); g.beginPath(); g.roundRect(X, Y, E, E, 26); g.clip(); if (foto) { const k = Math.max(E / foto.width, E / foto.height); g.imageSmoothingQuality = 'high'; g.drawImage(foto, X + (E - foto.width * k) / 2, Y + (E - foto.height * k) / 2, foto.width * k, foto.height * k); } else { g.fillStyle = a; g.fillRect(X, Y, E, E); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 240px ${YAZI3}`; g.fillText(String(kim).split(/\s+/).slice(0, 2).map((x) => [...x][0] ?? '').join('').toLocaleUpperCase('tr'), X + E / 2, Y + E / 2 + 12, E - 60); } g.restore(); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.roundRect(X, Y, E, E, 26); g.stroke();
  g.textAlign = 'left'; g.textBaseline = 'middle'; const satir = (m, y, p, r) => { g.fillStyle = r; do { g.font = `800 ${p}px ${YAZI3}`; p -= 3; } while (g.measureText(m).width > 400 && p > 30); g.fillText(m, 600, y, 400); }; const [ilk, ...son] = String(kim).split(/\s+/); satir(ilk, son.length ? 250 : 290, 112, '#fff'); if (son.length) satir(son.join(' '), 346, 88, '#fff'); satir(ad, 446, 60, '#ffd95a'); satir('Basın toplantısı', 528, 50, '#cfe0ff'); return c;
}
const MAVI = 0x1747c8;
function masaAgi() { const s = sekil().kutu(0, MASA_Y - 0.02, 0.56, 7, 0.04, 0.8, 0.004, 0x1d4fd6).kutu(0, 0.36, 0.95, 7, 0.69, 0.02, 0, MAVI); return s.bitir(); }
/** Ekran kasası: ince çerçeve ve masaya dayanan ayak. */
const EKRAN3 = { x: -0.135, y: MASA_Y + 0.132, z: 0.72, en: 0.39, boy: 0.244, yat: -0.13 };
function ekranKasasi() { const { en, boy } = EKRAN3; return sekil().kutu(0, 0, -0.011, en + 0.02, boy + 0.02, 0.016, 0.006, 0x14161b).kutu(0, -boy / 2 - 0.006, 0.03, en * 0.8, 0.012, 0.09, 0.004, 0x23262d).bitir(); }
function mikrofonAgi() {
  const y = MASA_Y; const s = sekil().torna([[0, 0], [0.06, 0], [0.062, 0.008], [0.05, 0.02], [0.014, 0.026], [0, 0.026]], 0x15171c, 40, -0.1, y, 0.58); const yol = []; for (let i = 0; i <= 10; i++) { const u = i / 10; yol.push([-0.1 + 0.115 * u ** 0.85, y + 0.02 + 0.365 * u, 0.58 - 0.18 * u ** 1.5]); }
  for (let i = 0; i < 10; i++) s.cubuk(yol[i], yol[i + 1], i < 4 ? 0.0052 : 0.0042, i < 4 ? 0x2b2f38 : 0x1b1d23, 12); const [X, Y, Z] = yol[10]; s.cubuk(yol[9], [X, Y + 0.012, Z], 0.0105, 0x202329, 18); s.kure(X + 0.002, Y + 0.036, Z - 0.008, 0.034, 0.037, 0.034, 0x3a3c40, 20, 28); return s.bitir();
}
function siseler() {
  const y = MASA_Y; const s = sekil(); const gazoz = (x, z, govde, kapak, et) => { s.torna([[0, 0], [0.03, 0], [0.033, 0.006], [0.033, 0.06]], govde, 32, x, y, z); s.torna([[0.0335, 0.06], [0.0335, 0.125]], et, 32, x, y, z); s.torna([[0.033, 0.125], [0.033, 0.15], [0.027, 0.172], [0.014, 0.19], [0.0135, 0.2]], govde, 32, x, y, z); s.torna([[0.0155, 0.197], [0.0158, 0.217], [0.014, 0.22], [0, 0.22]], kapak, 24, x, y, z); };
  gazoz(-0.385, 0.6, 0xbfe0f2, 0x1747c8, 0xf4f8ff); s.torna([[0, 0], [0.036, 0], [0.039, 0.008], [0.037, 0.05], [0.04, 0.062], [0.04, 0.115], [0.036, 0.13], [0.022, 0.15], [0.02, 0.158]], 0xf08a24, 32, -0.456, y, 0.57); s.torna([[0.024, 0.153], [0.024, 0.178], [0.011, 0.185], [0.01, 0.197], [0, 0.198]], 0x17181c, 28, -0.456, y, 0.57); return s.bitir();
}
/** Maç topu: on iki koyu beşgeni ve dikişleri küreye işlenmiş, alçak ayaklığında durur. */
const TOP3 = { x: 0.35, z: 0.55, r: 0.104 };
function macTopu() {
  const f = (1 + Math.sqrt(5)) / 2; const B = []; for (const a of [-1, 1]) for (const b of [-f, f]) for (const p of [[0, a, b], [a, b, 0], [b, 0, a]]) { const u = Math.hypot(...p); B.push(p.map((x) => x / u)); }
  const s = sekil().yuzey(112, 160, (u, w) => { const a = w * Math.PI * 2; const t = u * Math.PI; return [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; }, 0xffffff); const v = s.bitir(); for (let i = 0; i < v.length; i += 10) { const u = Math.hypot(v[i], v[i + 1], v[i + 2]) || 1; const d = B.map((b) => (b[0] * v[i] + b[1] * v[i + 1] + b[2] * v[i + 2]) / u).sort((a, b) => b - a); const gec = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a))); const koyu = gec(d[0], 0.912, 0.932); const dikis = (1 - gec(d[0] - d[1], 0.006, 0.03)) * 0.4; for (let e = 0; e < 3; e++) v[i + 6 + e] = ([0.97, 0.97, 0.96][e] * (1 - dikis) + [0.35, 0.4, 0.5][e] * dikis) * (1 - koyu) + [0.11, 0.16, 0.42][e] * koyu; } return v;
}
const topAyagi = () => sekil().torna([[0, 0], [0.085, 0], [0.085, 0.035], [0.07, 0.045], [0.06, 0.045], [0.05, 0.034], [0, 0.034]], 0x15171c, 40).bitir();

const menajerAl = (ad) => fetch(`basin/${ad}`).then((r) => { if (!r.ok) throw new Error(`${ad}: ${r.status}`); return r; }); const menajerResmi = async (ad) => createImageBitmap(await menajerAl(ad).then((r) => r.blob()), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
const menajerDosya = new Map(); const birKez = (ad, f) => { if (!menajerDosya.has(ad)) menajerDosya.set(ad, f().catch((e) => { menajerDosya.delete(ad); throw e; })); return menajerDosya.get(ad); };
/** Menajerin modeli, istenen yüzün şekli ve dokularıyla gelir; her dosya bir kez iner. → [model, renk ×2, ayrıntı ×2, maske ×2] */
const menajerYukle = (yuz) => birKez(`yuz${yuz}`, async () => { const b = yuz ? `y${yuz}` : 'b'; const [V, s, ...r] = await Promise.all([birKez('model', () => menajerAl('menajer.bin').then((x) => x.arrayBuffer()).then(spikerCoz)), yuz ? menajerAl(`${b}.bin`).then((x) => x.arrayBuffer()) : null, ...['g.webp', 'g-n.jpg', 'g-m.jpg'].map((ad) => birKez(ad, () => menajerResmi(ad))), ...[`${b}.webp`, `${b}-n.jpg`, `${b}-m.jpg`].map(menajerResmi)]); const [g, gn, gm, y, yn, ym] = r; return [s ? yuzuGiydir(V, s) : V, g, y, gn, yn, gm, ym]; });

/** Sahneyi verilen motorda kurar. → {yaz(haber), kare(t, dt, W, H, bant, sakin) → çizilecek kare}. uyan: model gelince yeniden çizdirir. */
export function basinKur(m, uyan) {
  const A = { masa: m.ag(masaAgi()), kasa: m.ag(ekranKasasi()), mik: m.ag(mikrofonAgi()), sise: m.ag(siseler()), top: m.ag(macTopu()), ayak: m.ag(topAyagi()), levha: m.ag(levhaModeli()) }; const D = { duvar: m.doku(basinTuval(4, 4)[0]), ekran: m.doku(basinTuval(4, 4)[0]) }; let kisi = null; let bas = null; let renk = null; let duvarSon = ''; let ekranSon = ''; const BIRIM3 = new Float32Array(320); for (let i = 0; i < 20; i++) BIRIM3.set(SABIT, i * 16);
  let kim = -1; let T = null; const kisiler = new Map();
  const giydir = (yuz) => { if (kim === yuz) return; kim = yuz; kisi = kisiler.get(yuz) ?? null; if (kisi) return; menajerYukle(yuz).then(([V, g, b, gn, bn, gm, bm]) => { const k = spikerKur3(V, ['sakin', 'dusun', 'sakin', 'sakin', 'omuz', 'sakin']); const G = T ??= { t: m.resim(g, true), n: m.resim(gn), m: m.resim(gm) }; const B = { t: m.resim(b, true), n: m.resim(bn), m: m.resim(bm) }; const y = { k, l: m.insan({ veri: k.kare(0, 0, {}), sira: V.sira, parca: V.parca }).map((a, i) => ({ a, in: { ...[G, B][i], koc: 0.001 } })) }; kisiler.set(yuz, y); if (kim === yuz) kisi = y; uyan(); }).catch(() => { if (kim === yuz) kim = -1; }); };
  return {
    yaz(x, tazele = false) { const d = `${x.a}|${x.b}|${x.ad}`; if (d !== duvarSon || tazele) { duvarSon = d; m.doku(sponsorDuvari(x), D.duvar); } const e = `${d}|${x.menajer.ad}|${x.menajer.foto?.src?.length ?? 0}`; if (e !== ekranSon || tazele) { ekranSon = e; m.doku(masaEkrani(x), D.ekran); } const { yuz, sac, ten } = menajerGorunusu(x.no); renk = { forma: esofmanRengi(x.a), sac, ten }; giydir(yuz); },
    kare(t, dt, W, H, bant, sakin) {
      bas ??= t; const sal = sakin ? 0 : 1; const goz = [GOZ[0] + Math.sin(t * 0.15) * 0.05 * sal, GOZ[1] + Math.sin(t * 0.12) * 0.012 * sal, GOZ[2]]; const l = []; for (const x of [-1, 0, 1]) l.push({ a: A.levha, m: yerlestir(x * 3.2, 1.25, -1.05, 0, 0, 0, [1.6, 0.9, 1]), d: D.duvar, i: 0.5, g: false, arka: true });
      l.push({ a: A.masa, m: SABIT, p: 0.25 }, { a: A.mik, m: SABIT, p: 0.45 }, { a: A.sise, m: SABIT, p: 0.85 }, { a: A.ayak, m: yerlestir(TOP3.x, MASA_Y, TOP3.z), p: 0.5 }, { a: A.top, m: yerlestir(TOP3.x, MASA_Y + 0.034 + TOP3.r, TOP3.z, 0.35, 0.5, 0.2, TOP3.r), p: 0.6 });
      const E = EKRAN3; l.push({ a: A.kasa, m: yerlestir(E.x, E.y, E.z, E.yat, 0.06, 0), p: 0.6 }, { a: A.levha, m: yerlestir(E.x, E.y, E.z - 0.0015, E.yat, 0.06, 0, [E.en / 2, E.boy / 2, 1]), d: D.ekran, i: 0.85, g: false });
      if (kisi) { m.yenile(kisi.l[0].a, kisi.k.kare(t - bas, sakin ? 0 : dt, { goz })); for (const n of kisi.l) l.push({ ...n, in: { ...n.in, forma: renk?.forma, sac: renk?.sac, ten: renk?.ten }, m: SABIT, ke: BIRIM3 }); }
      return { pv: pencere(basinPenceresi(W, H, bant), goz, 0.2, 30), goz, gun: [-0.45, 0.75, 1], gunR: [0.95, 0.91, 0.86], havuz: [0, 0, 60, 1], lamba: [[[-1.4, 2.3, 2.3], [1.9, 1.84, 1.76]], [[1.6, 2.1, 2], [1.3, 1.36, 1.5]], [[0, 2.6, -0.6], [1.5, 1.7, 2.1]]], ort: [0.54, 0.55, 0.585, 0.02, 0.02, 0.03, 0.14, 0.14, 0.15, 0.1, 0.1, 0.09], kis: 0.95, arkaR: [0.5, 0.6, 0.8], poz: 1, net: [0.55, 0.95], tasma: 0.12, bulan: 3.2, kar: 0.14, golge: { m: [0, 1, 0.35], r: 1.1 }, zemin: 0xdfe5f0, ez: [], l };
    },
  };
}
