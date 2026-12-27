// Kaçak Puf — koşan insanın hareketleri. Koşu, gerçek insandan kaydedilmiş adımlardır (Microsoft Rocketbox, MIT); zıplama, kayma, sendeleme ve düşüş onun üstüne karıştırılır.
// Kayıt: her kare [kalça x, y, z (mm)] + 20 kemiğin üst kemiğe göre dönüşü (dördey ×1000). Model +z'ye bakar, y yukarıdır.
import { KEMIK } from '../dovus/insan.js';

const UST = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 0, 17, 18]; const N = 20; const NO = Object.fromEntries(KEMIK.map((k, i) => [k, i]));
const carp = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const don = (q, v) => { const [x, y, z, w] = q; const a = 2 * (y * v[2] - z * v[1]); const b = 2 * (z * v[0] - x * v[2]); const c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
/** Derece cinsinden x, sonra z, sonra y dönüşü */
const aci = (x = 0, y = 0, z = 0) => { const q = (a, i) => { const r = [0, 0, 0, Math.cos((a * Math.PI) / 360)]; r[i] = Math.sin((a * Math.PI) / 360); return r; }; return carp(q(y, 1), carp(q(z, 2), q(x, 0))); };
const karis = (a, b, k) => { let d = 0; for (let i = 0; i < 4; i++) d += a[i] * b[i]; const s = d < 0 ? -k : k; const r = a.map((v, i) => v * (1 - k) + b[i] * s); const u = Math.hypot(...r); return r.map((v) => v / u); };
const yum = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
/** Elle kurulan duruş: kemik adı → açı. Verilmeyen kemik dik durur. */
const durus = (y, o) => ({ y, q: KEMIK.map((k) => aci(...(o[k] ?? []))) });
const KAY = durus(0.21, { Pelvis: [-66, -10, 0], Spine: [10], Spine1: [12], Spine2: [12], Neck: [14], Head: [14, 8, 0], 'L UpperArm': [28, 0, 8], 'L Forearm': [-18, 0, 0], 'R UpperArm': [-34, 0, 14], 'R Forearm': [-70, 0, 0], 'L Thigh': [-22, 0, 3], 'L Calf': [8], 'L Foot': [-6], 'R Thigh': [-62, 0, -8], 'R Calf': [96], 'R Foot': [14] });
const CIK = durus(0.93, { Pelvis: [10], Spine: [4], Spine1: [3], Head: [-8], 'L UpperArm': [-30, 0, 26], 'L Forearm': [-62], 'R UpperArm': [38, 0, -6], 'R Forearm': [-64], 'L Thigh': [-14], 'L Calf': [46], 'L Foot': [22], 'R Thigh': [-92], 'R Calf': [96], 'R Foot': [16] });
const TEPE = durus(0.93, { Pelvis: [14], Spine: [8], Spine1: [6], Head: [-14], 'L UpperArm': [-6, 0, 42], 'L Forearm': [-40], 'R UpperArm': [-4, 0, -42], 'R Forearm': [-40], 'L Thigh': [-66, 0, 5], 'L Calf': [104], 'L Foot': [18], 'R Thigh': [-96, 0, -5], 'R Calf': [92], 'R Foot': [8] });
const IN = durus(0.93, { Pelvis: [8], Spine: [8], Spine1: [6], Head: [-6], 'L UpperArm': [16, 0, 36], 'L Forearm': [-36], 'R UpperArm': [-20, 0, -34], 'R Forearm': [-44], 'L Thigh': [-14], 'L Calf': [52], 'L Foot': [6], 'R Thigh': [-52], 'R Calf': [34], 'R Foot': [-6] });
const UCUS = durus(0.6, { Pelvis: [-34, 8, 6], Spine: [-8], Spine1: [-8], Neck: [18], Head: [16], 'L UpperArm': [-54, 0, 40], 'L Forearm': [-26], 'R UpperArm': [-48, 0, -46], 'R Forearm': [-30], 'L Thigh': [-58, 0, 10], 'L Calf': [42], 'R Thigh': [-34, 0, -10], 'R Calf': [30] });
const YERDE = durus(0.13, { Pelvis: [-86, 6, 0], Spine: [4], Spine1: [4], Spine2: [4], Neck: [10], Head: [10, 14, 0], 'L UpperArm': [6, 0, 34], 'L Forearm': [-10], 'R UpperArm': [4, 0, -22], 'R Forearm': [-24], 'L Thigh': [-44, 0, 8], 'L Calf': [82], 'L Foot': [6], 'R Thigh': [2, 0, -9], 'R Calf': [4], 'R Foot': [8] });

/** Bir koşucunun kendi durumu: adım evresi ve karışım payları. */
export const kosucuDurum = (faz = 0) => ({ faz, hava: 0, kay: 0, sen: 0, dus: 0, yan: 0, tepe: 0, otur: 0, vt: 0 });

/** kayit: kosu/hareket.json, E: insan.bin eklem yerleri. → poz(durum, g): 20 kemik matrisi (Float32Array 320).
    g: {hiz, dt, hava: dikey hız/9 (yerdeyse tanımsız), kay, sendele: 0–1, dus: 0–1, yan: sağa hız −1–1, ez: iniş ezilmesi 0–1, geri: arkaya bakış 0–1} */
export function kosucuKur(kayit, E) {
  const klip = (ad) => { const k = kayit[ad]; const n = k.length - 1; return (t) => { const f = (t - Math.floor(t)) * n; const i = Math.floor(f); const w = f - i; const [a, b] = [k[i], k[i + 1]]; const q = []; for (let j = 0; j < N; j++) q.push(karis(a.slice(3 + j * 4, 7 + j * 4).map((v) => v / 1000), b.slice(3 + j * 4, 7 + j * 4).map((v) => v / 1000), w)); return { y: (a[1] * (1 - w) + b[1] * w) / 1000, q }; }; };
  const hizli = klip('m_run_fast_02'); const orta = klip('m_run_neutral_01'); const J = KEMIK.map((k) => E[k]); const fark = J.map((p, i) => (UST[i] < 0 ? p : p.map((v, e) => v - J[UST[i]][e]))); const TABAN = Object.fromEntries(['L', 'R'].map((y) => [y, E[`${y} Toe0`].map((v, e) => v - E[`${y} Foot`][e])]));
  const kat = (a, b, k) => (k <= 0 ? a : { y: a.y + (b.y - a.y) * k, q: a.q.map((q, i) => karis(q, b.q[i], k)) }); const ekle = (p, ad, ...x) => { const i = NO[ad]; p.q[i] = carp(p.q[i], aci(...x)); };
  return function poz(d, g) {
    const { dt } = g; const git = (ad, h, hiz) => { d[ad] += (h - d[ad]) * (1 - Math.exp(-hiz * dt)); }; const havada = g.hava !== undefined;
    git('hava', havada ? 1 : 0, havada ? 17 : 15); git('kay', g.kay ? 1 : 0, g.kay ? 15 : 8); git('sen', g.sendele ?? 0, 16); git('yan', g.yan ?? 0, 13); if (g.dus) d.dus = Math.min(1, d.dus + dt * 2.3); else d.dus = Math.max(0, d.dus - dt * 2.2); if (havada) git('tepe', g.hava, 14); d.otur += (Math.max(0, g.ez ?? 0) - d.otur) * (1 - Math.exp(-20 * dt));
    const adim = 1.32 + Math.min(1.1, g.hiz * 0.052); d.faz += dt * adim * (havada ? 0.35 : 1) * (g.dus ? 0.1 : 1); const H = Math.max(0, Math.min(1, (g.hiz - 3) / 7)); let p = kat(orta(d.faz + 0.5), hizli(d.faz), H);
    // Hızlandıkça öne eğilir, kolları açılır; şerit değiştirirken gövde o yana yatar
    ekle(p, 'Spine', 3 + H * 5); ekle(p, 'Head', -4 - H * 4); if (g.geri) { ekle(p, 'Spine2', 0, 28 * g.geri); ekle(p, 'Neck', 0, 34 * g.geri); ekle(p, 'Head', 0, 40 * g.geri); }
    if (d.hava > 0.002) { const t = d.tepe; const h = t > 0.25 ? kat(TEPE, CIK, yum((t - 0.25) / 0.6)) : kat(TEPE, IN, yum((0.1 - t) / 0.75)); p = kat(p, h, yum(d.hava)); }
    if (d.kay > 0.002) p = kat(p, KAY, yum(d.kay));
    if (d.sen > 0.002) { const s = d.sen; d.vt += dt * 15; ekle(p, 'Pelvis', 13 * s, 0, Math.sin(d.vt) * 7 * s); ekle(p, 'Spine1', 17 * s); ekle(p, 'Head', -14 * s); ekle(p, 'L UpperArm', Math.sin(d.vt * 0.9) * 42 * s, 0, 52 * s); ekle(p, 'R UpperArm', Math.cos(d.vt) * 42 * s, 0, -52 * s); p.y -= 0.05 * s; }
    if (d.dus > 0.002) { const u = d.dus; p = kat(kat(p, UCUS, yum(u / 0.3)), YERDE, yum((u - 0.28) / 0.45)); }
    if (d.otur > 0.01) { const a = 30 * d.otur; for (const y of ['L', 'R']) { ekle(p, `${y} Thigh`, -a); ekle(p, `${y} Calf`, a * 1.9); ekle(p, `${y} Foot`, -a * 0.9); } p.y -= 0.8 * (1 - Math.cos((a * Math.PI) / 180)) + 0.05 * d.otur; }
    const yer = 1 - Math.max(yum(d.kay), yum(d.dus)); const yq = aci(0, -d.yan * 16 * yer, -d.yan * 15 * yer); p.q[0] = carp(yq, p.q[0]);
    const Q = new Array(N); const P = new Array(N); for (let i = 0; i < N; i++) { const u = UST[i]; if (u < 0) { Q[i] = p.q[i]; const e = don(yq, [0, p.y, 0]); P[i] = [e[0] * 0.6, e[1], e[2]]; } else { Q[i] = carp(Q[u], p.q[i]); const f = don(Q[u], fark[i]); P[i] = [P[u][0] + f[0], P[u][1] + f[1], P[u][2] + f[2]]; } }
    // Kaymada ve düşüşte ayak ucu yere girmez
    let alt = Infinity; for (const y of ['L', 'R']) { const i = NO[`${y} Foot`]; alt = Math.min(alt, P[i][1] + don(Q[i], TABAN[y])[1], P[i][1] - 0.05); } if (alt < 0) for (const e of P) e[1] -= alt * (1 - (havada ? d.hava : 0));
    const ke = new Float32Array(N * 16); for (let i = 0; i < N; i++) { const [x, y, z, w] = Q[i]; const o = i * 16; ke[o] = 1 - 2 * (y * y + z * z); ke[o + 1] = 2 * (x * y + z * w); ke[o + 2] = 2 * (x * z - y * w); ke[o + 4] = 2 * (x * y - z * w); ke[o + 5] = 1 - 2 * (x * x + z * z); ke[o + 6] = 2 * (y * z + x * w); ke[o + 8] = 2 * (x * z + y * w); ke[o + 9] = 2 * (y * z - x * w); ke[o + 10] = 1 - 2 * (x * x + y * y); const f = don(Q[i], J[i]); ke[o + 12] = P[i][0] - f[0]; ke[o + 13] = P[i][1] - f[1]; ke[o + 14] = P[i][2] - f[2]; ke[o + 15] = 1; }
    return ke;
  };
}
