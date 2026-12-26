// Garaj — Kafa Topu'nun 3B sahnesi. Oyun düzlemi z = 0; oyundaki y aşağı, sahnede yukarı doğrudur.
import { W, H, ZEMIN, TOP_R, KALE, yon, kepenkli } from './kafatopu.js';
import { anlik, sureAdimi, kafaPozu, kramponPozu, topPozu, fileEsne, kepenkPozu, vitrinPozu } from './hareket.js';
import { motorKur } from '../../uc/motor.js';
import { sekil, diskModeli, levhaModeli } from '../../uc/sekil.js';
import { yerlestir, pencere } from '../../uc/matris.js';
import { carp4 } from '../gece/motor.js';
import { GARAJ_ISIK, yuzDokusu, yaziDokusu } from '../../uc/ortak.js';
import { topModeli } from '../../platform/penalti-uc.js';

export const TAKIM = [0xffd23f, 0xe0452f]; const Y = -ZEMIN; const ARKA = -210; const DERIN = 62; const BEYAZ = 0xf6f3e8;
/** Garajın içi: duvar, kepenk, halı saha ve çizgiler. */
function garajIci() {
  const s = sekil(); const O = W / 2;
  s.kutu(O, Y - 14, 170, W * 4, 20, 880, 0, 0x604238).kutu(O, 400, ARKA - 10, W * 4, 1620, 20, 0, 0x59313a).kutu(O, 300, ARKA - 2, W * 4, 14, 26, 3, 0x234e58).kutu(O, Y + 46, ARKA + 3, W * 4, 100, 8, 0, 0x234e58).kutu(O, Y + 98, ARKA + 5, W * 4, 6, 12, 2, 0xffd23f);
  for (let i = 0; i < 11; i++) s.kutu(O, -34 - i * 17, ARKA + 5, 250, 15.5, 7, 0, i % 2 ? 0x765752 : 0x785e59); s.kutu(O - 131, -110, ARKA + 7, 12, 220, 14, 2, 0x24444d).kutu(O + 131, -110, ARKA + 7, 12, 220, 14, 2, 0x24444d).kutu(O, -20, ARKA + 7, 274, 14, 16, 3, 0xb5523d);
  for (const x of [70, W - 70]) s.kutu(x, -90, ARKA + 4, 118, 92, 10, 4, 0xf4ecdb).kutu(x, -90, ARKA + 8, 104, 78, 6, 0, [1, 0.82, 0.5, 0.85]).kutu(x, -90, ARKA + 12, 5, 78, 5, 1, 0xf4ecdb).kutu(x, -90, ARKA + 12, 104, 5, 5, 1, 0xf4ecdb);
  for (let i = -1; i < 11; i++) s.kutu(i * 62 + 31, Y - 2, -14, 62, 4, 170, 0, i % 2 ? 0x297540 : 0x37894f); // halı saha
  for (const z of [-96, 66]) s.kutu(O, Y + 0.6, z, W, 1, 4, 0, BEYAZ); for (const x of [KALE.en, O, W - KALE.en]) s.kutu(x, Y + 0.6, -14, 4, 1, 162, 0, BEYAZ); s.ekle(sekil().simit(0, 0, 0, 46, 2, BEYAZ).bitir(), yerlestir(O, Y + 0.2, -14, Math.PI / 2, 0, 0, [1, 1, 0.5]));
  for (const k of [0, 1]) { const G = k ? 0x2f7f86 : 0xb5482f; const M = k ? 0x3b969c : 0xd9643f; const y = Y + 9 + k * 27; const z = -128 - k * 34; s.kutu(O, y, z, W - 60, 18 + k * 54, 32, 5, G); for (let i = 0; i < 6; i++) s.kutu(O + (i - 2.5) * 92, y + 12 + k * 27, z + 1, 89, 9, 32, 4, M); } // seyirci kanepeleri
  for (const x of [16, W - 16]) { s.kutu(x, Y + 40, -150, 40, 80, 36, 4, 0x23262c); for (const [y, r] of [[22, 14], [56, 9]]) s.ekle(sekil().simit(0, 0, 0, r, 2.4, 0xffd23f).kure(0, 0, 0, r - 2, r - 2, 4, 0x4a4f58, 8, 18).bitir(), yerlestir(x, Y + y, -131)); } // hoparlörler
  s.kutu(O, 150, ARKA + 8, 330, 118, 16, 8, 0x3a2414).kutu(O, 150, ARKA + 13, 312, 100, 12, 5, 0x17201f); for (const x of [-190, W + 190]) s.kutu(x, 60, ARKA + 6, 150, 190, 12, 4, 0x3a2414).kutu(x, 60, ARKA + 10, 132, 172, 10, 2, x < 0 ? 0xe0a030 : 0xd9643f).kutu(x, 40, ARKA + 13, 60, 60, 10, 30, 0xf6f3e8);
  for (let i = 0; i < 26; i++) { const x = O + (i - 12.5) * 44; const y = 262 - Math.sin(((i % 6) / 6) * Math.PI) * 26; s.levha([[x - 15, y], [x, y - 32], [x + 15, y]], ARKA + 16, 2, [0xffd23f, 0xe0452f, 0xf6f3e8, 0x3b969c][i % 4]); } // flamalar
  s.kutu(O, -98, ARKA + 14, 174, 100, 6, 0, 0x161a21).kutu(O, -98, ARKA + 18, 164, 90, 3, 0, [0.12, 0.35, 0.24, 0.6]);
  s.kutu(O, -98, ARKA + 20, 1, 90, 1, 0, BEYAZ).simit(O, -98, ARKA + 20, 14, 0.7, BEYAZ);
  for (const k of [-1, 1]) {
    const x = O + k * 202;
    s.kutu(x, 48, ARKA + 8, 88, 70, 9, 0, 0x44271e).kutu(x, 48, ARKA + 14, 79, 61, 5, 0, 0xe5a358);
    s.kure(x + 14, 62, ARKA + 18, 10, 10, 1, 0xffebbc, 5, 10).levha([[x - 38, 19], [x, 60], [x + 38, 19]], ARKA + 20, 2, 0x315957);
    s.torna([[12, 0], [17, 28], [0, 28]], 0xd67747, 10, x, Y + 80, -179);
    for (let j = -2; j <= 2; j++) s.cubuk([x, Y + 105, -179], [x + j * 12, Y + 174 - Math.abs(j) * 15, -171], 5, 0x458859);
    s.kutu(x, Y + 40, -128, 39, 42, 18, 6, 0xf4b455);
  }
  s.kutu(151, Y + 16, -110, 48, 32, 5, 0, 0x713951);
  for (let k = 0; k < 4; k++) s.kutu(151, Y + 4 + k * 7, -107, 48, 2, 2, 0, 0xf7c384);
  s.kutu(O, Y + 23, -112, 120, 5, 32, 1, 0x794529);
  for (const k of [-1, 1]) s.kutu(O + k * 48, Y + 11, -112, 6, 22, 12, 0, 0x4a3026).ekle(bardak(), yerlestir(O + k * 34, Y + 26, -109, 0, 0, 0, 0.65));
  s.silindir(O, Y + 26, -110, 14, 4, BEYAZ, 10);
  for (let j = 0; j < 9; j++) s.kure(O + 9 * Math.sin(j * 2), Y + 31, -110 + 6 * Math.cos(j), 3, 2, 2, j % 2 ? 0xd49851 : 0xffdc91, 4, 5);
  return s.bitir();
}
function bardak() {
  return sekil().torna([[0, 0], [8, 0], [6, 10], [9, 21], [0, 21]], 0xb33c11, 14).torna([[9, 21], [10, 24], [9, 24]], 0xffdfa0, 14).bitir();
}
function tavan() {
  const s = sekil(); const O = W / 2;
  s.kutu(O, 720, ARKA + 2, W * 4, 830, 5, 0, 0x37212a);
  for (let j = -11; j <= 11; j++) s.kutu(O + j * 54, 720, ARKA + 6, 51, 824, 6, 0, j % 2 ? 0x643934 : 0x58312e);
  for (const k of [-1, 0, 1]) {
    const x = O + k * 247; const h = k ? 487 : 586;
    s.cubuk([x, h, ARKA + 58], [x, 1160, ARKA + 58], 2, 0x281b20, 6);
    s.torna([[64, 0], [60, 9], [16, 43], [12, 57], [0, 57]], k ? 0x226369 : 0x953f30, 18, x, h, ARKA + 58);
    s.silindir(x, h - 3, ARKA + 58, 64, 5, 0xd59a48, 18);
    s.kure(x, h - 4, ARKA + 58, 21, 18, 21, [1, 0.83, 0.46, 1], 7, 10);
  }
  return s.bitir();
}
function dizi() {
  const s = sekil(); let son;
  for (let i = 0; i < 22; i++) {
    const p = [W / 2 + (i - 10.5) * 52, 96 - Math.sin(((i % 5) / 5) * Math.PI) * 20, ARKA + 30];
    if (son) s.cubuk(son, p, 1, 0x39291b, 4);
    s.kure(p[0], p[1] - 6, p[2], 5, 7, 5, [0xffd98a, 0xff9d7a, 0xa9e0c0][i % 3], 6, 8); son = p;
  }
  return s.bitir();
}
function konfeti() {
  const s = sekil();
  for (let j = 0; j < 13; j++) s.kutu((j * 133) % W, (j * 73) % 171, j * 4, 5, 10, 1, 0, [0xf65633, 0xffd23f, 0x66dacc, BEYAZ][j % 4]);
  return s.bitir();
}
/** Boru kale; ağ ince çubuklardan. Sol kale, ağzı +x'e bakar. */
function kale() {
  const s = sekil(); const u = -KALE.ust; const e = KALE.en; const B = [5, 0xffffff, 12]; for (const z of [-DERIN, DERIN]) s.cubuk([e, Y, z], [e, u, z], ...B).kure(e, u, z, 5, 5, 5, 0xffffff, 8, 12).cubuk([e, u, z], [-6, u, z], 3, 0xd8d8d2, 8); s.cubuk([e, u, -DERIN], [e, u, DERIN], ...B);
  return s.bitir();
}
function agModeli() {
  const s = sekil(); const u = -KALE.ust; const e = KALE.en; const F = 0xf4f0e2; for (let z = -DERIN; z <= DERIN; z += 15.5) s.cubuk([e, u, z], [-6, u, z], 0.6, F, 4);
  for (let z = -DERIN; z <= DERIN; z += 15.5) for (let j = 0; j < 8; j++) s.cubuk([-6, Y + j * (u - Y) / 8, z], [-6, Y + (j + 1) * (u - Y) / 8, z], 0.65, F, 4);
  for (let y = Y + 8; y < u; y += 15) s.cubuk([-6, y, -DERIN], [-6, y, DERIN], 0.6, F, 4).cubuk([-6, y, -DERIN], [e, y, -DERIN], 0.6, F, 4); for (let x = 6; x < e; x += 13) s.cubuk([x, u, -DERIN], [x, u, DERIN], 0.6, F, 4).cubuk([x, u, -DERIN], [x, Y, -DERIN], 0.6, F, 4); return s.bitir();
}
// Ağın ön kenarı sabit, arkadaki düğümler iki komşu yükseklik arasında paylaştırılır.
function fileKur(m) {
  const veri = agModeli(); const n = veri.length / 10; const kemik = new Uint8Array(n * 8); const sira = new Uint16Array(n);
  for (let i = 0; i < n; i++) {
    const h = Math.min(8, Math.max(0, (veri[i * 10 + 1] - Y) * 8 / (ZEMIN - KALE.ust)));
    const j = Math.floor(h); const pay = veri[i * 10] < -4 ? 255 : 0; const b = Math.round((h - j) * pay);
    kemik.set([j, j + 1, 10, 0, pay - b, b, 255 - pay, 0], i * 8); sira[i] = i;
  }
  return m.govde({ veri, kemik, sira, parca: [[0, n]] })[0];
}
/** Krampon: burnu +x'e bakar, bilek (0, 0). */
const krampon = () => { const s = sekil().kure(5, -3, 0, 17, 8.5, 9.5, 0xffffff, 12, 18).kure(-6, 1, 0, 9, 9, 8.5, 0xffffff, 10, 16).kutu(3, -9.5, 0, 34, 3.6, 17, 1.6, 0x22252a); for (const x of [-9, 3, 14]) s.kutu(x, -11.6, 0, 4, 3, 12, 0, 0x22252a); for (const x of [2, 6.5, 11]) s.kutu(x, 4.8 - (x - 2) * 0.16, 0, 1.8, 2, 9, 0, 0x22252a); return s.bitir(); };
/** Birim kafa: kask gibi boyanan küre, yüzün çevresinde açık halka. */
const kafaModeli = () => sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 22, 32).ekle(sekil().simit(0, 0, 0, 0.885, 0.045, 0xf6f3e8).bitir(), yerlestir(0, 0, 0.475)).bitir();
/** Kaleyi kapatan garaj kepengi; ağzı sol kaledeki çizgide. */
const kepenk = () => { const s = sekil(); const boy = ZEMIN - KALE.ust; for (let i = 0; i < 7; i++) s.kutu(0, Y + ((i + 0.5) * boy) / 7, 0, 7, boy / 7 - 1.4, DERIN * 2 - 8, 2, i % 2 ? 0xffd23f : 0x2b3036); return s.bitir(); };
function kepenkKur(m) {
  const veri = kepenk(); const n = veri.length / 10; const kemik = new Uint8Array(n * 8); const sira = new Uint16Array(n);
  for (let j = 0; j < n; j++) {
    kemik[j * 8] = Math.floor(7 * j / n); kemik[j * 8 + 4] = 255; sira[j] = j;
  }
  return m.govde({ veri, kemik, sira, parca: [[0, n]] })[0];
}
export const KAFA_MODEL = { bardak, dizi, tavan, konfeti, kepenk, garajIci, kale, agModeli, krampon, kafaModeli };

/** Sahneyi kurar; 3B yoksa null. yuzler: iki oyuncunun kafası, seyirci: tribündeki kafalar. */
export function kafaSahne(tuval, yuzler, seyirci = [], vitrin = false) {
  let m;
  try { m = motorKur(tuval); return m ? kur(m, tuval, yuzler, seyirci, vitrin) : null; }
  catch { m?.kapat(); return null; }
}
function kur(m, tuval, yuzler, seyirci, vitrin) {
  let kapali = false;
  const pano = yaziDokusu({ doku: (...a) => kapali ? null : m.doku(...a) }, ['GARAJ'], { en: 512, boy: 128, renk: '#ffd23f', punto: 74 });
  const A = { ic: m.ag(garajIci()), tavan: m.ag(tavan()), kale: m.ag(kale()), kepenk: kepenkKur(m), ag: fileKur(m), bardak: m.ag(bardak()), dizi: m.ag(dizi()), konfeti: m.ag(konfeti()), krampon: m.ag(krampon()), kafa: m.ag(kafaModeli()), yuz: m.ag(diskModeli(0.55)), top: m.ag(topModeli()), levha: m.ag(levhaModeli()), nokta: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 8, 12).bitir()), halka: m.ag(sekil().simit(0, 0, 0, 1, 0.07, 0xffffff).bitir()) };
  const doku = yuzler.map((y) => yuzDokusu(m, y)); const izleyen = seyirci.slice(0, 8).map((y) => yuzDokusu(m, y)); const N = izleyen.length; const tercih = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  let saat = 0; let son = performance.now(); let kam = null; let kare = null; let an = null;
  const teller = [0, 1].map(() => { const ke = new Float32Array(176); for (let j = 0; j < 11; j++) ke.set(yerlestir(0, 0, 0), j * 16); return ke; });
  const lameller = teller.map((ke) => ke.slice());
  const kafaCiz = (l, M, d, renk, ek = {}) => { l.push({ a: A.kafa, m: M, r: renk, p: 0.55, ...ek }, { a: A.yuz, m: carp4(M, yerlestir(0, 0, 0.52, 0, 0, 0, [0.88, 0.88, 1])), d: d(), p: 0.25, i: 0.1, ...ek }); };
  const parcacik = (l, x, y, r, renk, z = 0) => l.push({ a: A.nokta, m: yerlestir(x, y, z, 0, 0, 0, r), r: renk, i: 0.9, g: false }); const cember = (l, x, y, r, renk, ek = {}) => l.push({ a: A.halka, m: yerlestir(x, y, 4, 0, 0, 0, r), r: renk, i: 0.75, g: false, ...ek });
  function ciz(s) {
    const n = performance.now(); const dt = sureAdimi((n - son) / 1000); son = n; saat += dt;
    const az = !!tercih?.matches; const t = az ? 0 : vitrin ? saat : s.t;
    if (s.t === 0 && s.say.gol === 0) an = null;
    an = anlik(an, s);
    const gol = s.faz === 'gol'; const sure = gol ? Math.max(0, 1.9 - s.bekle) : 2;
    const cosku = gol && !az ? Math.sin(Math.PI * sure / 1.9) : 0;
    const l = [{ a: A.ic, m: yerlestir(0, 0, 0), p: 0.2 }, { a: A.tavan, m: yerlestir(0, 0, 0), g: false }, { a: A.dizi, m: yerlestir(2 * Math.sin(t * 1.6), 0, 0), i: 0.75 + 0.16 * Math.sin(t * 2), g: false }];
    if (!vitrin) for (const y of [0, 1]) {
      const yedi = gol && s.golcu !== y; const tit = !az && yedi ? 4 * Math.sin(sure * 61) * Math.exp(-6 * sure) : 0;
      const M = yerlestir((y ? W : 0) + tit, 0, 0, 0, 0, 0, [yon(y), 1, 1]); const ke = teller[y];
      for (let j = 1; j < 8; j++) ke[j * 16 + 12] = yedi ? -fileEsne(ZEMIN - j * (ZEMIN - KALE.ust) / 8, an.golY, sure, az) : 0;
      l.push({ a: A.kale, m: M, p: 0.8 }, { a: A.ag, m: M, ke, p: 0.1 });
      if (kepenkli(s, y)) {
        const [ac, vur] = kepenkPozu(2 - s.o[y].etki, az);
        const boy = ZEMIN - KALE.ust; const parca = boy / 7;
        for (let j = 0; j < 7; j++) lameller[y][16 * j + 13] = Math.min((1 - ac) * boy, (6 - j) * parca) + vur;
        l.push({ a: A.kepenk, m: yerlestir(y ? W - KALE.en : KALE.en, 0, 0), ke: lameller[y], p: 0.6 });
      }
    }
    l.push({ a: A.levha, m: yerlestir(W / 2, 150, ARKA + 21, 0, 0, 0, [150, 37.5, 1]), d: pano.doku, dm: 2, i: 0.85, g: false });
    const pas = Math.sin(t * 1.6);
    parcacik(l, W / 2 + 62 * pas, -98 + 23 * Math.cos(t * 3.2), 3, BEYAZ, ARKA + 25);
    for (const k of [-1, 1]) for (let j = 0; j < 3; j++) parcacik(l, W / 2 + k * (20 + j * 15) + pas * 16, -125 + j * 25 + 8 * Math.sin(j + t * 2), 4, TAKIM[k > 0 ? 1 : 0], ARKA + 24);
    if (cosku > 0) for (let k = 0; k < 4; k++) {
      const u = Math.max(0, sure - k * 0.11);
      l.push({ a: A.konfeti, m: yerlestir(24 * Math.sin(k + u * 6), -78 - u * u * 175, -83, u * 3 + k, 0, 0.08 * Math.sin(k + t * 4)), i: 0.64, g: false });
    }
    izleyen.forEach((d, i) => {
      const arka = i % 2; const x = W / 2 + (i - (N - 1) / 2) * Math.min(76, (W - 130) / Math.max(1, N));
      const dx = s.top.x - x; const bekle = az ? 0 : Math.max(0, 1 - Math.abs(dx) / 125) * (dx * s.top.vx < 0 ? 13 : 5);
      const hop = cosku * 38 * Math.sin(sure * 7 - i * 0.54) ** 2 + bekle;
      const bak = az ? 0 : Math.atan2(dx, 390) * 0.69; const h = Y + (arka ? 99 : 44) + hop;
      kafaCiz(l, yerlestir(x, h, arka ? -162 : -128, az ? 0 : Math.atan2(s.top.y + h, 550), bak, az ? 0 : Math.sin(t * 1.4 + i) * 0.05, 23), d, [0x4d8fd6, 0xf0b93a, 0x6fae9d, 0xc9583f][i % 4]);
    });
    s.o.forEach((p, i) => {
      const y = yon(i); const donuk = p.don > 0; const o = an.oyuncu[i];
      if (vitrin) {
        const [x, h, aci, eg] = vitrinPozu(i, t, az);
        kafaCiz(l, yerlestir(x, h, 0, 0, aci, eg, 65), doku[i], TAKIM[i], { i: 0.12 });
        l.push({ a: A.halka, m: yerlestir(x, h, -48, 0, aci, 0, 76), r: TAKIM[i], i: 1, g: false }); return;
      }
      const { en, boy, eg } = kafaPozu(p, i, o, s.t, az);
      const sevinc = s.golcu === i ? Math.sin(sure * 11) * cosku * 0.41 : -0.41 * cosku;
      const neseli = s.golcu === i ? 0.05 * cosku * Math.sin(sure * 11) ** 2 : 0;
      const M = yerlestir(p.x, -p.y + neseli * p.r, 0, s.golcu !== i ? cosku * 0.46 : 0, y * 0.32, eg + y * sevinc, [p.r * Math.min(1.11 - neseli, en), p.r * Math.min(1.11 - neseli, boy), p.r]);
      kafaCiz(l, M, doku[i], TAKIM[i], p.etki > 0 ? { i: 0.16 } : {});
      for (const k of [0, 1]) {
        const [x, h, a] = kramponPozu(p, i, k, az);
        l.push({ a: A.krampon, m: yerlestir(x, h, k ? -12 : 13, 0, 0, a, [y, 1, 1]), r: i ? 0x2b3a67 : 0xd8432f, p: 0.7 });
      }
      if (p.cuce || (p.guc === 'dev' && p.etki)) cember(l, p.x, -p.y, p.r + 5 + 2 * Math.sin(t * 5), p.cuce ? 0xca8aff : 0x69f6cb);
      if (p.guc === 'turbo' && p.etki > 0) for (let k = 0; k < 7; k++) { const u = t * 7 + k * 0.9; l.push({ a: A.nokta, m: yerlestir(p.x + Math.cos(u) * (p.r + 9), -p.y + Math.sin(u) * (p.r + 9), 6, 0, 0, 0, 4.5 - k * 0.45), r: k % 2 ? 0xffd23f : 0xff7a2f, i: 0.9, g: false }); }
      if (p.yag > 0) {
        const u = az ? 1 : Math.min(1, ((p.yet === 'kaya' ? 2.5 : 5) - p.yag) / 0.38);
        const aci = Math.min(1, u ** 2 * 2) * Math.PI / 2; const gen = 1 + Math.max(0, u - 0.32) * 77;
        l.push({ a: A.bardak, m: yerlestir(o.cay - y * 32, Y + 2 + 10 * Math.sin(aci), 28, 0, 0, -y * aci), p: 0.92 },
          { a: A.nokta, m: yerlestir(o.cay, Y + 1.5, 16, 0, 0, 0, [gen, 2, gen * 0.67]), r: 0xa03a10, p: 1, k: 0.2 },
          { a: A.nokta, m: yerlestir(p.x, Y + 2, 10, 0, 0, 0, [gen * 0.5, 2, gen * 0.33]), r: 0xae4515, p: 1 });
      }
      const X = p.x; const Q = -p.y; if (p.guc === 'nitro' && p.etki > 0) for (let k = 0; k < 6; k++) { const u = (t * 5 + k / 6) % 1; parcacik(l, X - Math.sign(p.vx || y) * (p.r + u * 38), Q - 12 + Math.sin(k * 2.3 + t * 9) * 9, 8 * (1 - u) + 1, u < 0.35 ? 0x9fe3ff : u < 0.7 ? 0x3f9ff0 : 0xffd23f); }
      if (p.guc === 'miknatis' && p.etki > 0) for (let k = 0; k < 3; k++) { const u = 1 - ((t * 1.6 + k / 3) % 1); cember(l, X + y * (p.r + 10), Q, 10 + u * 46, k % 2 ? 0xf6f3e8 : 0xe0452f); }
      if (p.guc === 'korna' && p.etki > 0) for (let k = 0; k < 3; k++) cember(l, X, Q, p.r + (az ? 0.25 : 1 - p.etki / 0.45) * 190 - k * 22 + 20, k % 2 ? 0xffd23f : 0xffffff);
      if (p.ters > 0) for (let k = 0; k < 8; k++) { const u = -t * 6 + (k * Math.PI) / 4; parcacik(l, X + Math.cos(u) * (p.r + 9), Q + p.r * 0.75 + Math.sin(u) * 9, k % 2 ? 4.5 : 3, k % 2 ? 0xb07cf0 : 0xf6f3e8, Math.sin(u) * p.r); }
      if (donuk) { const J = yerlestir(p.x, Y + 13, 0, Math.PI / 2, 0, t * 0.6, [p.r + 13, p.r + 13, 70]); l.push({ a: A.halka, m: J, r: 0xd8432f, p: 0.8, i: 0.25 }, { a: A.halka, m: yerlestir(p.x, -p.y, 0, Math.PI / 2, 0, 0, [p.r + 7, p.r + 7, 60]), r: 0xb9c3cc, p: 0.9, k: 0.8 }); }
      if (p.dolu >= 1 && s.faz === 'oyun') l.push({ a: A.halka, m: yerlestir(p.x, Y + 2, 0, Math.PI / 2, 0, 0, p.r + 6 + Math.sin(t * 6) * 3), r: TAKIM[i], i: 0.8, g: false });
    });
    if (!vitrin) {
      const b = s.top; const q = topPozu(b, s.t - an.sekti, az);
      if (!az && (q.hiz > 435 || s.alev)) for (let j = 1; j <= 7; j++) {
        const u = j * 0.016; const r = TOP_R * (1 - j / 8);
        l.push({ a: A.nokta, m: yerlestir(b.x - b.vx * u, -b.y + b.vy * u, -4, 0, 0, q.aci, [r * 1.7, r, r]), r: s.alev ? j < 4 ? 0xffd056 : 0xef4822 : 0xccecff, i: 0.92, s: 1 - j / 8, g: false });
      }
      const ez = yerlestir(b.x, -b.y, 0, 0, 0, 0, [1 + q.ez, 1 - q.ez, 1]);
      const uz = yerlestir(0, 0, 0, 0, 0, q.aci, [1 + q.uz, 1 - q.uz * 0.48, 1]);
      l.push({ a: A.top, m: carp4(ez, carp4(uz, yerlestir(0, 0, 0, 0, 0, q.don - q.aci, TOP_R))), p: 0.6, i: s.alev > 0 ? 0.35 : 0 });
    }
    // Kamera: iki kafa ve top hep görünür. Dar ekranda oyuna yaklaşır, uzaklaşınca açılır; sahanın dışında kalan yer garajla dolar.
    const cw = tuval.clientWidth || W; const ch = tuval.clientHeight || H; const r = tuval.getBoundingClientRect(); const alan = tuval.parentNode?.getBoundingClientRect?.(); const alt = vitrin ? ch - 46 : alan?.height ? Math.min(ch, alan.bottom - r.top) : ch; const ust = alan?.height ? Math.max(0, alan.top - r.top) : 0; const orta = W / 2;
    const sol = Math.min(gol ? W : KALE.en - 18, s.top.x - 22, ...s.o.map((p) => p.x - p.r - 13), gol && s.golcu ? -46 : W);
    const sag = Math.max(gol ? 0 : W - KALE.en + 18, s.top.x + 22, ...s.o.map((p) => p.x + p.r + 13), gol && !s.golcu ? W + 46 : 0);
    const yuk = Math.max(1, alt - ust - (vitrin ? 0 : ch > 520 ? 100 : 64));
    const sinir = Math.min(cw / (az ? 718 : sag - sol), yuk / H);
    const yak = gol && !az ? Math.sin(Math.PI * Math.min(1, sure / 0.91)) * 0.19 : 0; const u = vitrin ? Math.min(cw / 444, yuk / 214) : Math.min(sinir, cw / (az ? 680 : 610 - 680 * yak), yuk / (389 - yak * 200));
    kam ??= { u, x: orta }; const hiz = az || vitrin ? 1 : 1 - Math.exp(-dt * 6);
    kam.u = Math.min(vitrin ? u : sinir, kam.u + (u - kam.u) * hiz); const yari = cw / kam.u / 2;
    const hedef = az || vitrin ? orta : (sol + sag) / 2 + (s.golcu ? -1 : 1) * yak * 720;
    kam.x = vitrin || az ? orta : Math.max(sag - yari, Math.min(sol + yari, kam.x + (hedef - kam.x) * hiz));
    const dip = (vitrin ? -328 : -H) - (ch - alt) / kam.u; const P = [kam.x - yari, kam.x + yari, dip, dip + ch / kam.u]; kare = P;
    const goz = [kam.x, -118, 1150]; const sonOn = s.kalan <= 10 && !s.altin;
    const gunR = vitrin ? [2.6, 1.95, 1.44] : s.bitti ? [2.5, 2, 1.27] : gol ? [2.35, 2.12, 1.62] : s.faz === 'hazir' ? [1.49, 1.65, 2.1] : sonOn ? [2.42 + 0.22 * Math.sin(t * 6.28), 1.36, 1.12] : [2.12, 1.85, 1.47];
    m.ciz({ ...GARAJ_ISIK, gunR, gun: vitrin ? [0.38 * Math.sin(t * 1.4), 0.68, 1] : GARAJ_ISIK.gun, pv: pencere(P, goz, 60, 2200), goz, golge: { m: [W / 2, -190, -60], r: 390 }, zemin: 0x24444d, sis: [0x512738, 0.36, 140, 420], l });
  }
  const kapat = () => { if (!kapali) m.kapat(); kapali = true; };
  return { ciz(s) { if (kapali) return false; try { ciz(s); return true; } catch { kapat(); return false; } }, kapat, /** Oyundaki noktanın tuvaldeki oranı. */ yer: (x, y) => (kare ? [(x - kare[0]) / (kare[1] - kare[0]), (kare[3] + y) / (kare[3] - kare[2])] : [x / W, y / H]) };
}
