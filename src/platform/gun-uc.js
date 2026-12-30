// Garaj 3B — önemli günlerin yayını ve oda süsü: yılbaşında karlı sahne, geri sayım ve havai fişek; düğünde damat, pasta ve alyanslar.
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { figur, konfeti, sigan, birim, css } from '../parti/sahne.js';
import { parcala } from './lig-sayac-mantik.js';
import { agac, AGAC_ISIK, AGAC_BOY, yildiz, kardanAdam, hediye, pasta, kalp, alyans, papyon, balon } from './gun-model.js';

const PI = Math.PI; const ISIK = { yilbasi: [0xff5a4a, 0xffe07a, 0x6fe08a, 0x7ec8ff], dugun: [0xfff1d8, 0xffb3c8, 0xffd98a] };
/** Yayının zemin ve ışın renkleri. */
export const GUN_RENK = { yilbasi: [0x0d1f4d, 0x24559f], dugun: [0x8f3558, 0xd9708f] };
/** Odanın ışık zincirinin renkleri; sus yoksa null. */
export const susRengi = (sus) => ISIK[sus] ?? null;
/** ms → {gun: 4, saat: '01:01:01'} */
export function sayacMetni(ms) { const [g, ...s] = parcala(ms); return { gun: Number(g), saat: s.join(':') }; }

/** Kutunun içinde yağan kar. */
export function kar(K, l, [x, y, z], en, boy, derin, adet, r = 0.022) {
  const a = birim.kure(K); for (let i = 0; i < adet; i++) { const u = ((K.az ? 0 : K.t * (0.1 + ((i * 37) % 11) / 110)) + ((i * 53) % 61) / 61) % 1; const q = r * (0.6 + ((i * 29) % 7) / 8); const px = (((i * 71) % 97) / 48 - 1) * (en / 2 - 0.12) + Math.sin(K.t * 0.8 + i) * 0.06; l.push({ a, m: yerlestir(x + px, y + boy / 2 - u * boy, z + (((i * 43) % 31) / 15 - 1) * (derin / 2), 0, 0, 0, q), r: 0xffffff, i: 0.9, g: false }); }
}
/** Peş peşe patlayan havai fişekler; kıvılcımlar kutunun dışına çıkmaz. */
export function havaiFisek(K, l, [x, y, z], en, boy, r = 0.6) {
  if (K.az) return; const a = birim.kure(K); const R = [0xffd23f, 0xff6a5a, 0x7ee0a0, 0x8ec8ff, 0xf59be0];
  for (let j = 0; j < 3; j++) {
    const s = K.t / 1.9 + j * 0.37; const no = Math.floor(s); const u = s - no; const cx = ((((no * 7 + j * 5) * 37) % 23) / 11 - 1) * (en / 2 - r * 0.7); const cy = ((((no * 3 + j * 11) * 29) % 13) / 12) * boy * 0.3; const ac = r * (1 - (1 - u) ** 3); const c = R[(no * 2 + j) % 5];
    for (let i = 0; i < 42; i++) { const b = ((i % 14) / 14) * PI * 2; const iz = Math.floor(i / 14); const k = ((i % 14) % 2 ? 1 : 0.62) * (1 - iz * 0.2); const px = cx + Math.cos(b) * ac * k; const py = cy + Math.sin(b) * ac * k - u * u * 0.22; if (Math.abs(px) > en / 2 - 0.05 || Math.abs(py) > boy / 2 - 0.05) continue; l.push({ a, m: yerlestir(x + px, y + py, z, 0, 0, 0, 0.05 * r / 0.6 * (1.1 - u) * (1 - iz * 0.27)), r: iz ? c : 0xfff6d8, i: 1, g: false }); }
  }
}
/** Işıkları yanıp sönen, yıldızlı ağaç. boy: dünya birimi */
export function agacKoy(K, l, [x, y, z], boy, ek = {}) {
  const o = boy / AGAC_BOY; const M = yerlestir(x, y, z, 0, K.az ? 0 : Math.sin(K.t * 0.3) * 0.15, 0, o); l.push({ a: K.ag('gunagac', agac), m: M, p: 0.25, ...ek });
  for (const [i, p] of AGAC_ISIK.entries()) { const g = K.az ? 0.8 : 0.45 + 0.55 * Math.max(0, Math.sin(K.t * 2.6 + i * 1.7)); l.push({ a: birim.kure(K), m: carp4(M, yerlestir(...p, 0, 0, 0, 0.036)), r: ISIK.yilbasi[i % 4], i: g, g: false }); }
  l.push({ a: K.ag('gunyildiz', yildiz), m: carp4(M, yerlestir(0, AGAC_BOY, 0, 0, K.az ? 0 : K.t * 0.9)), i: 0.75, g: false, p: 0.6 });
}
const HEDIYE = [[0xd8302f, 0xf6c433], [0x2f7fd6, 0xffffff], [0x2f9e64, 0xf6c433]];
const hediyeKoy = (K, l, i, [x, y, z], o, ry = 0.4) => l.push({ a: K.ag(`gunhediye${i}`, () => hediye(...HEDIYE[i])), m: yerlestir(x, y, z, 0, ry, 0, o), p: 0.45 });
/** Damat: üyenin kendi yüzü, papyonla. */
function damat(K, l, k, [x, y, z], o, slot, ad) { const p = k.kisi[0]; if (!p) return; figur(K, l, { i: p.i, no: slot, p: [x, y, z], o, foto: p.id, ad: ad ? p.ad : undefined, vurgu: true, sapka: 'silindir', kol: k.geldi ? 1 : 0, ikiKol: true, zip: k.geldi ? 0.5 : 0, ey: 0.12, ez: 0.6, eo: 1.22 }); if (!k.geldi) l.push({ a: K.ag('gunpapyon', papyon), m: yerlestir(x, y + 0.7 * o, z + 0.27 * o, 0, 0, 0, o * 1.15), p: 0.5 }); }
function kalpler(K, l, [x, y, z], en, boy, adet, o) { for (let i = 0; i < adet; i++) { const u = ((K.az ? 0 : K.t * (0.09 + (i % 4) * 0.02)) + ((i * 53) % 29) / 29) % 1; const b = o * (0.7 + (i % 3) * 0.25) * Math.min(1, u * 6, (1 - u) * 6); if (b > 0.004) l.push({ a: K.ag('gunkalp', kalp), m: yerlestir(x + (((i * 71) % 37) / 18 - 1) * (en / 2 - 0.2), y - boy / 2 + 0.1 + u * (boy - 0.2), z, 0, K.az ? 0 : Math.sin(K.t * 1.4 + i) * 0.6, 0, b), r: [0xffffff, 0xffc2d3, 0xffe0a8][i % 3], i: 0.35, g: false, p: 0.5 }); } }
/** Büyük geri sayım yazısı; [x, y, z] ortası. */
function sayac(K, l, k, [x, y, z], en, slot) {
  const ms = Math.max(0, k.hedef - Date.now()); const { gun, saat } = sayacMetni(ms); const bitti = k.geldi ? (k.gun === 'yilbasi' ? '2027' : 'BUGÜN') : ''; const d = K.yazi(slot, bitti || `${gun}|${saat}`, 640, 400, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.shadowColor = '#000a'; g.shadowBlur = 16; g.shadowOffsetY = 6; if (bitti) { g.fillStyle = '#ffe27a'; sigan(g, bitti, w / 2, h / 2, w - 30, h - 60, 250, { enAz: 60 }); return; }
    g.fillStyle = '#ffffff'; if (gun) { sigan(g, `${gun} GÜN`, w / 2, h * 0.32, w - 30, h * 0.6, 200, { enAz: 60 }); g.fillStyle = '#ffe27a'; sigan(g, saat, w / 2, h * 0.78, w - 60, h * 0.4, 138, { enAz: 50 }); } else { g.fillStyle = '#ffe27a'; sigan(g, saat, w / 2, h / 2, w - 20, h * 0.7, 190, { enAz: 50 }); }
  });
  const son = !k.geldi && ms < 11_000 && !K.az ? 1 + 0.14 * (1 - ((ms / 1000) % 1 ? 1 - (ms / 1000) % 1 : 0)) : 1; l.push({ a: birim.levha(K), m: yerlestir(x, y, z, 0, 0, 0, [en / 2 * son, en * 0.3125 * son, 1]), d, dm: 2, i: 0.9, g: false, p: 0 });
}
/** Küçük televizyonun içi. taban: sahnenin zemini, en ve ust: ekranın eni ve üst sınırı, E: açılış 0–1, t: kartın süresi */
export function gunYayini(K, l, k, { taban, en, ust, E, t }) {
  const boy = ust - taban; const orta = (ust + taban) / 2; const y = taban - (1 - E) * 0.8;
  if (k.gun === 'yilbasi') {
    l.push({ a: birim.kure(K), m: yerlestir(0, taban - 0.09, -0.12, 0, 0, 0, [en / 2 - 0.02, 0.17, 0.3]), r: 0xf6fbff, p: 0.1, i: 0.25 }); agacKoy(K, l, [-1.19, y, -0.1], 1.42); l.push({ a: K.ag('gunkardan', kardanAdam), m: yerlestir(1.2, y + 0.02, 0, 0, -0.3, K.az ? 0 : Math.sin(K.t * 1.6) * 0.05, 0.72), p: 0.1 }); hediyeKoy(K, l, 0, [-0.7, y + 0.04, 0.12], 0.24); hediyeKoy(K, l, 1, [0.72, y + 0.04, 0.14], 0.2, -0.5);
    if (k.geldi) havaiFisek(K, l, [0, orta, -0.3], en, boy); else kar(K, l, [0, orta, 0.05], en, boy, 0.5, 34); sayac(K, l, k, [0, orta + 0.12, 0.2], 1.5, 'gunsayac'); return;
  }
  kalpler(K, l, [0, orta, -0.3], en, boy, 12, 0.085); damat(K, l, k, [-1.12, y - 0.04, 0.02], 0.84, 'gund'); l.push({ a: K.ag('gunpasta', pasta), m: yerlestir(1.16, y, 0, 0, K.az ? 0 : K.t * 0.4, 0, 0.78), p: 0.35 }, { a: K.ag('gunalyans', alyans), m: yerlestir(0, ust - 0.2, 0.05, 0, K.az ? 0 : Math.sin(K.t * 0.9) * 0.6, 0, 0.22), p: 0.9, k: 0.7, i: 0.25 });
  sayac(K, l, k, [0, orta - 0.16, 0.2], 1.42, 'gunsayac'); if (k.geldi) for (let m = [], i = (konfeti(K, m, t + 0.9, [0, orta, 0.1], en / 2 - 0.2, 24), 0); i < m.length; i++) if (Math.abs(m[i].m[13] - orta) < boy / 2 - 0.05) l.push(m[i]);
}
/** Akışta duvardaki levhanın yazısı; sayaç kartın altında, ekranda durur. */
const LEVHA = { yilbasi: '2027', dugun: '15 MART' };
/** Tam ekran akıştaki katın sahnesi: zemini y = 0, yarı eni 1,72. */
export function gunKati(K, l, k, no, aktif, t) {
  if (k.gun === 'yilbasi') {
    agacKoy(K, l, [-0.78, 0, -0.35], 3.05); l.push({ a: K.ag('gunkardan', kardanAdam), m: yerlestir(1.06, 0, 0.75, 0, -0.35, K.az ? 0 : Math.sin(K.t * 1.6) * 0.05, 1.08), p: 0.1 }); hediyeKoy(K, l, 0, [-1.25, 0, 0.75], 0.5); hediyeKoy(K, l, 1, [-0.55, 0, 0.95], 0.4, -0.4); hediyeKoy(K, l, 2, [0.1, 0, 0.5], 0.46, 0.9);
    kar(K, l, [0, 3.2, 0.9], 4.4, 6.4, 2.2, aktif ? 70 : 24, 0.035); if (k.geldi && aktif) havaiFisek(K, l, [0, 4.2, 0.4], 4.4, 3.4, 1.05);
  } else {
    kalpler(K, l, [0, 1.95, -0.5], 4, 3.2, 14, 0.13); damat(K, l, k, [-0.8, 0.3, 0.6], 1.2, `gunk${no}`, true); l.push({ a: K.ag('gunkaide', () => sekil().torna([[0, 0], [0.62, 0], [0.62, 0.26], [0.58, 0.3], [0, 0.3]], 0xffffff, 40).bitir()), m: yerlestir(-0.8, 0, 0.6), r: 0xf7c3d2, p: 0.6 }, { a: K.ag('gunpasta', pasta), m: yerlestir(0.92, 0, 0.5, 0, K.az ? 0 : K.t * 0.35, 0, 1.3), p: 0.35 }, { a: K.ag('gunalyans', alyans), m: yerlestir(0.06, 2.62, 0.2, 0, K.az ? 0 : Math.sin(K.t * 0.9) * 0.6, 0, 0.42), p: 0.9, k: 0.7, i: 0.2 });
    for (const [i, [x, y]] of [[-1.6, 2.5], [-1.35, 3], [1.5, 2.7], [1.7, 3.2]].entries()) balonKoy(K, l, i, [x, y, -0.7]); if (k.geldi && aktif) konfeti(K, l, t, [0, 2.6, 0.7], 1.9, 46);
  }
  l.push({ a: K.ag('guntahta', () => sekil().kutu(0, 0, 0, 2.66, 1.1, 0.14, 0.07, 0xffffff).bitir()), m: yerlestir(0, 4.3, -1.78), r: 0xf6c433, p: 0.75, k: 0.4 }); const y = LEVHA[k.gun]; l.push({ a: birim.levha(K), m: yerlestir(0, 4.3, -1.7, 0, 0, 0, [1.25, 0.47, 1]), d: K.yazi(`guns${no}`, y, 640, 240, (g, w, h) => { g.fillStyle = css(GUN_RENK[k.gun][0]); g.fillRect(0, 0, w, h); g.fillStyle = '#ffe27a'; sigan(g, y, w / 2, h / 2 + 6, w - 50, h - 30, 210, { enAz: 60 }); }), i: 0.6, g: false, p: 0.2 });
}
const balonKoy = (K, l, i, [x, y, z], o = 1) => { const h = K.az ? 0 : Math.sin(K.t * 0.9 + i * 1.9) * 0.07; l.push({ a: K.ag('gunbalon', balon), m: yerlestir(x, y + h, z, 0, 0, h * 0.6, o), r: [0xf08fae, 0xffffff, 0xf6c433, 0xf7c3d2][i % 4], p: 0.75 }, { a: K.ag('gunip', () => sekil().cubuk([0, -1.5, 0], [0, 0, 0], 0.008, 0xe9e2d2, 5).bitir()), m: yerlestir(x, y + h - 0.4 * o, z, 0, 0, 0, o) }); };
/** Ana ekrandaki odanın süsü. kose: arka köşenin z'si, o: kalabalıkta büyüyen ölçek. */
export function odaSusle(K, l, sus, { kose, o = 1 }) {
  if (sus === 'yilbasi') { agacKoy(K, l, [-0.62, 0, kose + 1.95], 3.05 * o); hediyeKoy(K, l, 0, [0.28, 0, kose + 2.35], 0.44); hediyeKoy(K, l, 1, [0.68, 0, kose + 1.9], 0.38, -0.4); hediyeKoy(K, l, 2, [-0.2, 0, kose + 2.75], 0.36, 0.9); hediyeKoy(K, l, 1, [-0.72, 0, kose + 2.85], 0.42, 0.2); hediyeKoy(K, l, 0, [-1.2, 0, kose + 2.6], 0.34, -0.3); }
  if (sus === 'dugun') { for (const [i, [x, y]] of [[-1.05, 2.55], [-0.6, 3], [-0.15, 2.5], [-0.62, 2.2]].entries()) balonKoy(K, l, i, [x, y * o, kose + 1.85], 1.15); }
}
