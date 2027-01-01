// Garaj Ligi 3B — maçın gerçekçi futbolcusu (saf): model dosyasını çözer, gerçek insandan kaydedilmiş koşu, vuruş ve sevinçleri karıştırır.
// Duruş T: [kalça x, y, z] + 20 kemiğin üst kemiğe göre dördeyi. Eksenler: +x oyuncunun solu, +y yukarı, +z baktığı yön.
import { karma } from '../ortak.js';

const N = 20; const EN = 3 + N * 4; const PI = Math.PI;
/** Dosya: araclar/mac-model/cevir.py */
export function insanCoz3(buf) {
  const u = new DataView(buf).getUint32(0, true); const B = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, u))); let o = 4 + u; const [k, s, h] = B.boy; const V = { ...B, veri: new Uint8Array(buf, o, k), sira: new Uint16Array(buf.slice(o + k, o + k + B.sira * 2)) }; o += k + s; const q = new Int16Array(buf.slice(o, o + h));
  V.hareket = Object.fromEntries(Object.entries(B.hareket).map(([ad, x]) => [ad, { ...x, q: q.subarray(x.b / 2, x.b / 2 + x.n * EN) }])); V.no = Object.fromEntries(B.kemik.map((a, i) => [a, i])); V.fark = B.eklem.map((p, i) => (B.ust[i] < 0 ? p : p.map((v, e) => v - B.eklem[B.ust[i]][e])));
  for (const ad of ADIM) { const H = V.hareket[ad]; H.adim = H.hiz * (H.n / H.fps); let en = -9; for (let i = 0; i < H.n; i++) { const T = ornek3(V, ad, i / H.fps); const z = yerler(V, T); const f = z[V.no['L Foot']][2] - z[V.no['R Foot']][2]; if (f > en) { en = f; H.faz = i / H.n; } } } return V;
}
const ADIM = ['yuru', 'hafif', 'kos', 'sprint'];
const bir4 = (T, d) => { const u = Math.hypot(T[d], T[d + 1], T[d + 2], T[d + 3]) || 1; for (let e = 0; e < 4; e++) T[d + e] /= u; };
/** Kaydın t. saniyesi; döngüler başa sarar, ötekiler uçta durur. */
export function ornek3(V, ad, t, T = new Float64Array(EN)) {
  const H = V.hareket[ad]; let f = t * H.fps; if (H.dongu) f = ((f % H.n) + H.n) % H.n; else f = Math.max(0, Math.min(H.n - 1.001, f)); const i = Math.floor(f); const w = f - i; const a = i * EN; const b = ((i + 1) % H.n) * EN; const { q } = H;
  for (let e = 0; e < 3; e++) T[e] = (q[a + e] * (1 - w) + q[b + e] * w) / 1e4; for (let d = 3; d < EN; d += 4) { let c = 0; for (let e = 0; e < 4; e++) c += q[a + d + e] * q[b + d + e]; const y = c < 0 ? -w : w; for (let e = 0; e < 4; e++) T[d + e] = (q[a + d + e] * (1 - w) + q[b + d + e] * y) / 32767; bir4(T, d); } return T;
}
/** İki duruşun karışımı; w 0 ise a, 1 ise b. */
export function kar3(a, b, w, T = new Float64Array(EN)) { for (let e = 0; e < 3; e++) T[e] = a[e] + (b[e] - a[e]) * w; for (let d = 3; d < EN; d += 4) { let c = 0; for (let e = 0; e < 4; e++) c += a[d + e] * b[d + e]; const y = c < 0 ? -w : w; for (let e = 0; e < 4; e++) T[d + e] = a[d + e] * (1 - w) + b[d + e] * y; bir4(T, d); } return T; }
/** Yürüyüş–koşu: v m/sn, faz 0–1 (sol ayak önde 0), dur: ayakta beklerken geçen süre. */
export function yuru3(V, v, faz, dur, tek = 0) {
  const H = ADIM.map((a) => V.hareket[a]); const al = (i) => { const h = H[i]; return ornek3(V, ADIM[i], (((faz + h.faz) % 1) * h.n) / h.fps); }; const D = ornek3(V, 'bekle', 0.4 + Math.abs((((dur + tek * 2.3) % 14) + 14) % 14 - 7));
  if (v < 0.25) return D; if (v < H[0].hiz) return kar3(D, al(0), Math.min(1, (v - 0.25) / (H[0].hiz * 0.7))); for (let i = 0; i < 3; i++) if (v < H[i + 1].hiz) return kar3(al(i), al(i + 1), (v - H[i].hiz) / (H[i + 1].hiz - H[i].hiz)); return al(3);
}
/** Bu hızda bir tam adım döngüsünün metresi; faz bununla ilerler. */
export function adimBoyu(V, v) { const H = ADIM.map((a) => V.hareket[a]); if (v <= H[0].hiz) return H[0].adim * 0.8; for (let i = 0; i < 3; i++) if (v < H[i + 1].hiz) return H[i].adim + (H[i + 1].adim - H[i].adim) * ((v - H[i].hiz) / (H[i + 1].hiz - H[i].hiz)); return H[3].adim * Math.min(1.25, v / H[3].hiz); }
/** Gerçek vuruş kaydı; t: topa değme anına göre saniye (kayıttaki en hızlı andan iki kare sonra, ayak bedenin önündeyken). Kalça yerinde kalır, yalnız ağırlık aktarımı görünür. */
export function vurus3(V, ad, t) { const H = V.hareket[ad]; const T = ornek3(V, ad, (H.temas + 2) / H.fps + t); T[0] *= 0.25; T[2] *= 0.3; return T; }
/** Temas anında sağ ayağın bedene göre yeri [x, z]: oyuncu topun bu kadar gerisinde durur. */
export function ayakYeri(V, ad) { const H = V.hareket[ad]; H.ayak ??= (() => { const p = yerler(V, vurus3(V, ad, 0))[V.no['R Foot']]; return [p[0], p[2] + 0.17]; })(); return H.ayak; }

const dort = ([x, y, z]) => { const [a, b, c, d, e, f] = [Math.cos(x / 2), Math.sin(x / 2), Math.cos(y / 2), Math.sin(y / 2), Math.cos(z / 2), Math.sin(z / 2)]; return [b * c * e - a * d * f, a * d * e + b * c * f, a * c * f - b * d * e, a * c * e + b * d * f]; };
const carp = (p, q) => [p[3] * q[0] + p[0] * q[3] + p[1] * q[2] - p[2] * q[1], p[3] * q[1] - p[0] * q[2] + p[1] * q[3] + p[2] * q[0], p[3] * q[2] + p[0] * q[1] - p[1] * q[0] + p[2] * q[3], p[3] * q[3] - p[0] * q[0] - p[1] * q[1] - p[2] * q[2]];
/** Elle duruş: {kemik: [x, y, z] açıları, kalca: [x, y, z]}. Kollar bağ duruşunda 45° açıktır. */
export function durus3(V, { kalca = [0, 0.895, 0], ...K }) { const T = new Float64Array(EN); T.set(kalca); for (let i = 0; i < N; i++) T.set(K[V.kemik[i]] ? dort(K[V.kemik[i]]) : [0, 0, 0, 1], 3 + i * 4); return T; }
/** Duruşun bir kemiğine ek dönüş. */
export function ekle3(V, T, ad, aci) { const d = 3 + V.no[ad] * 4; T.set(carp([T[d], T[d + 1], T[d + 2], T[d + 3]], dort(aci)), d); return T; }
const don = (x, y, z, w, v) => { const a = 2 * (y * v[2] - z * v[1]); const b = 2 * (z * v[0] - x * v[2]); const c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
function zincir(V, T) { const Q = []; const Y = []; for (let i = 0; i < N; i++) { const d = 3 + i * 4; const q = [T[d], T[d + 1], T[d + 2], T[d + 3]]; const u = V.ust[i]; if (u < 0) { Q.push(q); Y.push([T[0], T[1], T[2]]); } else { const f = don(...Q[u], V.fark[i]); Q.push(carp(Q[u], q)); Y.push([Y[u][0] + f[0], Y[u][1] + f[1], Y[u][2] + f[2]]); } } return { Q, Y }; }
/** Eklemlerin o duruştaki yerleri. */
export const yerler = (V, T) => zincir(V, T).Y;
/** Ekran kartına giden kemik matrisleri: 20 × 3 satır × 4. */
export function kemik3(V, T, M = new Float32Array(N * 12)) {
  const { Q, Y } = zincir(V, T); for (let i = 0; i < N; i++) { const [x, y, z, w] = Q[i]; const e = don(x, y, z, w, V.eklem[i]); const o = i * 12; M[o] = 1 - 2 * (y * y + z * z); M[o + 1] = 2 * (x * y - z * w); M[o + 2] = 2 * (x * z + y * w); M[o + 3] = Y[i][0] - e[0]; M[o + 4] = 2 * (x * y + z * w); M[o + 5] = 1 - 2 * (x * x + z * z); M[o + 6] = 2 * (y * z - x * w); M[o + 7] = Y[i][1] - e[1]; M[o + 8] = 2 * (x * z - y * w); M[o + 9] = 2 * (y * z + x * w); M[o + 10] = 1 - 2 * (x * x + y * y); M[o + 11] = Y[i][2] - e[2]; } return M;
}

// ---------- Elle kurulan duruşlar ----------
const KOL = (l, r, d = 0.3) => ({ 'L UpperArm': l, 'R UpperArm': r, 'L Forearm': [-d, 0, 0], 'R Forearm': [-d, 0, 0] }); const on = new WeakMap(); const sakla = (V, ad, f) => { let m = on.get(V); if (!m) on.set(V, m = {}); return m[ad] ??= f(); };
/** Kaleci beklerken: dizler kırık, eller önde. */
export const HAZIR3 = (V) => sakla(V, 'hazir', () => durus3(V, { kalca: [0, 0.77, -0.05], Spine: [0.3, 0, 0], Spine1: [0.12, 0, 0], Neck: [-0.25, 0, 0], ...KOL([-0.55, 0, 0.1], [-0.55, 0, -0.1], 0.75), 'L Thigh': [-0.75, 0, 0.16], 'R Thigh': [-0.75, 0, -0.16], 'L Calf': [1.15, 0, 0], 'R Calf': [1.15, 0, 0], 'L Foot': [-0.4, 0, -0.1], 'R Foot': [-0.4, 0, 0.1] }));
/** Kaleci uçuşu. yon: 1 soluna, −1 sağına, 0 yerinde; yuk: topun yüksekliği; u: 0–1 */
export function UCUS(V, yon, yuk, u) {
  if (!yon) return kar3(HAZIR3(V), durus3(V, { kalca: [0, yuk > 1.5 ? 1.15 : 0.82, 0], ...(yuk > 1.5 ? KOL([-0.3, 0, 2.2], [-0.3, 0, -2.2], 0.1) : KOL([-1.1, 0, -0.3], [-1.1, 0, 0.3], 0.5)), 'L Thigh': [-0.3, 0, 0.1], 'R Thigh': [-0.3, 0, -0.1], 'L Calf': [0.5, 0, 0], 'R Calf': [0.5, 0, 0] }), u);
  const k = Math.sin(Math.min(1, u * 1.1) * PI * 0.5); const s = yon > 0 ? 'L' : 'R'; const t = yon > 0 ? 'R' : 'L'; return kar3(HAZIR3(V), durus3(V, { kalca: [0, Math.max(0.3, yuk * 0.72), 0], Pelvis: [0.1, 0, -yon * 1.3], Spine1: [-0.12, 0, -yon * 0.12], Neck: [0, 0, yon * 0.25], [`${s} UpperArm`]: [-0.25, 0, yon * 2.05], [`${t} UpperArm`]: [-0.5, 0, -yon * 2.5], 'L Forearm': [-0.12, 0, 0], 'R Forearm': [-0.12, 0, 0], [`${s} Thigh`]: [0.1, 0, yon * 0.1], [`${t} Thigh`]: [-0.85, 0, yon * 0.05], [`${s} Calf`]: [0.35, 0, 0], [`${t} Calf`]: [1.15, 0, 0], 'L Foot': [0.5, 0, 0], 'R Foot': [0.5, 0, 0] }), k);
}
/** Kafa vuruşu; u: −1 yükseliş, 0 temas, 1 iniş. */
export const KAFA3 = (V, u) => durus3(V, { kalca: [0, 0.9 + Math.max(0, 1 - u * u) * 0.5, 0], Spine: [u * 0.22, 0, 0], Spine1: [u * 0.25, 0, 0], Neck: [u * 0.2, 0, 0], ...KOL([-0.5, 0, 0.75], [-0.5, 0, -0.75], 0.8), 'L Thigh': [0.25 - u * 0.2, 0, 0], 'R Thigh': [-0.35 + u * 0.2, 0, 0], 'L Calf': [0.85, 0, 0], 'R Calf': [0.9, 0, 0], 'L Foot': [0.45, 0, 0], 'R Foot': [0.45, 0, 0] });
/** Yerde, yan yatıp dizini tutar. */
export const YERDE3 = (V) => sakla(V, 'yerde', () => durus3(V, { kalca: [0, 0.17, 0], Pelvis: [0, 0, 1.45], Spine: [0.3, 0, 0], Spine1: [0.25, 0, 0], Neck: [0.2, 0, -0.2], ...KOL([-1.2, 0, -0.5], [-1.3, 0, 0.5], 0.9), 'L Thigh': [-1.15, 0, 0], 'R Thigh': [-0.8, 0, 0], 'L Calf': [1.7, 0, 0], 'R Calf': [1.2, 0, 0], 'L Foot': [0.4, 0, 0], 'R Foot': [0.4, 0, 0] }));
/** Gol yiyen: eller belde, baş önde. */
export const UZGUN3 = (V) => sakla(V, 'uzgun', () => durus3(V, { Spine: [0.14, 0, 0], Spine1: [0.1, 0, 0], Neck: [0.3, 0, 0], Head: [0.25, 0, 0], 'L UpperArm': [0.35, 0, -0.1], 'R UpperArm': [0.35, 0, 0.1], 'L Forearm': [-0.5, 0.2, -1.6], 'R Forearm': [-0.5, -0.2, 1.6], 'L Thigh': [0, 0, 0.06], 'R Thigh': [0, 0, -0.06] }));
/** Hakemin kart gösterişi: sağ kol dik yukarı. */
export const KART3 = (V) => sakla(V, 'kart', () => durus3(V, { 'L UpperArm': [0, 0, -0.6], 'R UpperArm': [0, 0, -2.2], 'R Forearm': [-0.1, 0, 0], 'L Forearm': [-0.2, 0, 0], Neck: [-0.08, 0, 0] }));

const TEN = [[1, 1, 1], [1.06, 1.03, 1], [0.94, 0.9, 0.86], [0.78, 0.7, 0.64], [0.56, 0.47, 0.42], [0.4, 0.33, 0.3]]; const SAC = [[1, 1, 1], [0.45, 0.4, 0.38], [0.3, 0.27, 0.27], [1.7, 1.45, 1.05], [0.75, 0.6, 0.5]]; const BAS = ['kisa', 'sakal', 'dalga', 'kisa', 'sakal', 'dalga', 'rasta'];
/** Yüz, ten ve saç oyuncunun adından seçilir; gerçek kişinin görünüşü değildir. */
export function yuzSec(ad) { const k = karma(`yüz|${ad}`); const bas = BAS[k % BAS.length]; const t = (k >>> 5) % 10; const ten = TEN[bas === 'rasta' ? 2 + (t % 4) : t < 7 ? t % 3 : t - 5 > 4 ? 4 : t - 5]; return { bas, ten: bas === 'rasta' ? ten.map((x) => Math.min(1.1, x * 1.15)) : ten, sac: t > 7 ? SAC[2] : SAC[(k >>> 9) % SAC.length], boy: 0.965 + ((k >>> 13) % 9) * 0.0095, kramp: (k >>> 17) % 6 }; }
/** Uzaklık (m) ve görüş açısına göre ayrıntı düzeyi: 0 yakın, 1 orta, 2 uzak. */
export const yakinlik = (d, aci) => { const x = d * Math.tan(aci / 2); return x < 5 ? 0 : x < 15 ? 1 : 2; };
