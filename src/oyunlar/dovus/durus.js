// Garaj Dövüşü — duruşlar. Hepsi sağa bakan dövüşçü için yazılır; sola bakan aynalanır, böylece iki dövüşçünün de göğsü kameraya açık kalır.
// Dizi: [ileri, eğilme, yatış, burulma, dönüş, baş x y z, sol kol x z dirsek, sağ kol x z dirsek, sol kalça x z diz, sağ kalça x z diz]
import { HAREKET, DONMA } from './dovus.js';

const D = (v, bas, sk, gk, sb, gb) => [...v, ...bas, ...sk, ...gk, ...sb, ...gb];
const B = [0.05, -0.3, 0]; // baş rakibe bakar ama yüz kameraya da görünür
export const GARD = D([0, 0.16, 0, 0.1, 0], B, [-1.05, 0.2, -1.55], [-0.75, -0.3, -2.0], [-0.5, 0.06, 0.66], [0.2, -0.12, 0.58]);
const EGIK = D([0, 0.5, 0, 0.1, 0], [-0.15, -0.3, 0], [-1.0, 0.25, -1.7], [-0.8, -0.35, -2.0], [-1.55, 0.25, 1.95], [-0.75, -0.5, 1.95]);
const SAVUN = D([-0.05, 0.05, 0.06, 0.05, 0], [0.25, -0.1, 0], [-1.3, 0.02, -2.0], [-1.25, 0.06, -2.1], [-0.45, 0.12, 0.6], [0.35, -0.2, 0.55]);
const ESAVUN = D([-0.05, 0.42, 0.04, 0.05, 0], [0.1, -0.1, 0], [-1.3, 0.02, -2.0], [-1.25, 0.06, -2.1], [-1.55, 0.25, 1.95], [-0.75, -0.5, 1.95]);
// Her hareket: [hazırlık, vuruş, geri dönüş]
const VUR = {
  yumruk: [D([0, 0.14, 0, -0.1, 0], B, [-0.9, 0.15, -2.1], [-0.8, -0.3, -2.0], [-0.5, 0.06, 0.66], [0.2, -0.12, 0.58]), D([0.1, 0.2, 0, -0.55, 0.45], [0.05, 0, 0], [-1.62, 0.12, -0.03], [-0.8, -0.25, -2.15], [-0.72, 0.1, 0.62], [0.45, -0.2, 0.3]), GARD],
  capraz: [D([0, 0.14, 0, -0.35, 0], B, [-1.0, 0.2, -1.8], [-0.4, -0.45, -2.1], [-0.5, 0.06, 0.66], [0.2, -0.12, 0.58]), D([0.18, 0.28, 0, 0.95, 0.35], [0, 0.1, 0], [-0.7, 0.25, -2.0], [-1.72, -0.05, -0.02], [-0.8, 0.1, 0.75], [0.6, -0.15, 0.35]), GARD],
  tekme: [D([0, -0.05, 0.05, 0.2, 0.3], B, [-0.9, 0.35, -1.6], [-0.5, -0.5, -1.6], [-0.1, 0.05, 0.35], [-1.6, -0.1, 1.9]), D([0.08, -0.42, 0.3, 0.1, 0.62], [0.35, -0.1, 0], [-0.7, 0.55, -1.4], [0.5, -0.6, -0.9], [0.12, 0.1, 0.18], [-1.72, 0, 0.04]), D([0, -0.05, 0.05, 0.1, 0.3], B, [-0.9, 0.3, -1.6], [-0.4, -0.45, -1.6], [-0.2, 0.08, 0.4], [-1.1, -0.1, 1.5])],
  aparkat: [D([0, 0.55, 0, -0.3, 0], [-0.1, -0.3, 0], [-1.0, 0.25, -1.7], [0.25, -0.3, -1.6], [-1.3, 0.2, 1.7], [-0.4, -0.35, 1.5]), D([0.14, -0.18, 0.02, 0.75, 0.4], [-0.3, 0, 0], [-0.2, 0.35, -1.9], [-2.75, 0.02, -0.35], [-0.25, 0.08, 0.2], [0.35, -0.12, 0.15]), D([0, 0.1, 0, 0.3, 0.1], B, [-0.8, 0.25, -1.8], [-1.6, -0.2, -1.6], [-0.5, 0.12, 0.6], [0.2, -0.2, 0.45])],
  celme: [D([0, 0.5, 0.1, 0.2, 0.2], [-0.2, -0.3, 0], [-0.8, 0.4, -1.4], [0.2, -0.5, -1.2], [-1.5, 0.3, 2.1], [-1.4, -0.3, 1.9]), D([0.05, 0.42, 0.16, 0.1, 0.62], [-0.15, -0.2, 0], [-0.9, 0.5, -1.0], [0.7, -0.5, -0.4], [-1.35, 0.35, 2.35], [-0.86, -0.08, 0.05]), EGIK],
  penalti: [D([-0.05, 0.28, 0, -0.35, 0.2], [0, 0.1, 0], [-1.2, 0.7, -0.5], [0.7, -0.6, -0.5], [-0.45, 0.08, 0.6], [0.75, -0.1, 1.3]), D([0.12, -0.25, 0.05, 0.35, 0.4], [0.2, 0, 0], [0.5, 0.7, -0.6], [-1.3, -0.4, -0.5], [0.05, 0.1, 0.2], [-1.15, 0, 0.08]), GARD],
  tut: [D([0.05, 0.3, 0, 0, 0.3], [0, 0, 0], [-1.3, 0.3, -0.9], [-1.3, -0.3, -0.9], [-0.7, 0.08, 0.8], [0.3, -0.14, 0.5]), D([0.15, 0.4, 0, 0.1, 0.5], [0, 0, 0], [-1.6, -0.05, -0.3], [-1.6, 0.05, -0.3], [-0.85, 0.08, 0.8], [0.5, -0.12, 0.35]), D([0.1, 0.1, 0, 0.9, 0.6], [0, 0, 0], [-1.9, 0.3, -0.3], [-1.7, 0.5, -0.4], [-0.5, 0.08, 0.6], [0.3, -0.14, 0.5])],
  kapis: [D([-0.12, 0.45, 0, -0.5, 0.2], [0, 0, 0], [-0.9, 0.2, -1.9], [0.3, -0.4, -1.6], [-1.0, 0.1, 1.3], [0.35, -0.15, 1.1]), D([0.12, 0.7, 0, 0.85, 0.5], [-0.45, 0, 0], [-0.4, 0.15, -2.1], [-0.75, -0.75, -2.2], [-1.0, 0.08, 1.0], [0.75, -0.1, 0.5]), GARD],
  havayum: [D([0, 0.2, 0, -0.3, 0], B, [-1.0, 0.2, -1.7], [-2.2, -0.3, -1.6], [-1.1, 0.12, 1.5], [-0.3, -0.12, 1.4]), D([0, 0.55, 0, 0.8, 0.3], [-0.2, 0, 0], [-0.5, 0.4, -1.7], [-1.35, -0.05, -0.1], [-0.9, 0.12, 1.5], [0.2, -0.12, 1.5]), D([0, 0.4, 0, 0.6, 0.2], B, [-0.6, 0.3, -1.7], [-1.2, -0.1, -0.5], [-0.8, 0.12, 1.2], [0.1, -0.12, 1.2])],
  havatek: [D([0, 0.05, 0.05, 0.1, 0.2], B, [-0.8, 0.5, -1.4], [-0.4, -0.6, -1.4], [-1.3, 0.12, 1.9], [-1.0, -0.12, 1.8]), D([0, 0.0, 0.15, 0.2, 0.6], [-0.05, 0, 0], [-0.6, 0.8, -1.0], [0.5, -0.8, -0.8], [-0.9, 0.12, 1.9], [-1.15, 0, 0.04]), D([0, 0.1, 0.1, 0.2, 0.5], B, [-0.6, 0.6, -1.2], [0.2, -0.6, -1.0], [-0.8, 0.12, 1.6], [-1.0, 0, 0.3])],
};
const HAVA = [D([0, 0.1, 0, 0, 0], B, [-0.4, 0.5, -1.2], [-0.1, -0.5, -1.2], [-0.3, 0.1, 0.4], [0.2, -0.1, 0.4]), D([0, 0.25, 0, 0, 0], B, [-1.1, 0.4, -1.4], [-0.9, -0.4, -1.4], [-1.35, 0.12, 1.9], [-0.9, -0.12, 1.8])];
const SERSEM_UST = D([-0.12, -0.3, 0.16, -0.35, 0], [-0.55, 0.35, 0.15], [-0.3, 0.5, -0.9], [-0.1, -0.55, -0.9], [-0.35, 0.12, 0.45], [0.45, -0.2, 0.55]);
const SERSEM_ORTA = D([-0.12, 0.62, 0.05, 0.1, 0], [0.35, 0.05, 0], [-0.7, 0.15, -1.6], [-0.5, -0.15, -1.6], [-0.75, 0.12, 0.85], [0.1, -0.2, 0.7]);
const DUS = D([0, -0.25, 0.95, 0, 0.1], [-0.4, 0, 0], [-1.6, 0.9, -0.4], [-1.4, -0.9, -0.4], [-1.0, 0.15, 0.7], [-0.7, -0.2, 0.9]);
const YAT = D([0, -0.05, 1.5, 0, 0.12], [-0.1, 0.5, 0], [0.1, 0.35, -0.3], [0.05, -0.5, -0.5], [-0.12, 0.2, 0.35], [-0.45, -0.25, 0.95]);
const KALK = D([0, 0.75, 0, 0, 0], [-0.2, -0.3, 0], [-0.9, 0.25, -0.6], [-0.6, -0.3, -0.9], [-1.6, 0.2, 1.9], [0.0, -0.2, 1.7]);
const SEVIN = [D([0, -0.12, 0, 0, -0.55], [-0.15, 0, 0], [-2.85, -0.4, -0.3], [-0.5, -0.35, -1.9], [-0.05, 0.16, 0.08], [0.02, -0.16, 0.08]), D([0, 0.02, 0, 0, -0.55], [-0.1, 0, 0], [-2.4, -0.3, -1.1], [-0.5, -0.35, -1.9], [-0.22, 0.18, 0.42], [-0.18, -0.18, 0.42])];
const ara = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u); const yum = (u) => { const t = Math.min(1, Math.max(0, u)); return t * t * (3 - 2 * t); };

// Hazırlık payı, çıkış üssü, uçta kalış, taşma, dönüşte ara pozun zamanı.
const EGRI = {
  yumruk: [0.32, 1.45, 1, 0.035, 0.64], capraz: [0.38, 1.7, 2, 0.09, 0.58],
  tekme: [0.52, 1.55, 2, 0.07, 0.48], celme: [0.43, 1.35, 2, 0.12, 0.39],
  aparkat: [0.46, 1.8, 2, 0.1, 0.55], tut: [0.29, 1.24, 2, 0.04, 0.37],
  havayum: [0.24, 1.42, 3, 0.06, 0.73], havatek: [0.35, 1.25, 4, 0.05, 0.78],
  penalti: [0.58, 1.9, 1, 0.16, 0.56], koz: [0.39, 1.6, 4, 0.08, 0.65],
  kapis: [0.6, 2, 2, 0.13, 0.62], duses: [0.42, 1.65, 1, 0.06, 0.49],
};
const tekmeler = new Set(['tekme', 'celme', 'penalti', 'duses', 'havatek']);
export function vurusPozu(h, t, az = false) {
  const H = HAREKET[h]; const [pay, us, tut, tas, don] = EGRI[h];
  const [a, b, c] = VUR[h === 'koz' ? 'aparkat' : h === 'duses' ? 'tekme' : h];
  const haz = [...a]; const uc = [...b]; const ayak = tekmeler.has(h);
  haz[0] -= 0.055; haz[3] += h === 'yumruk' ? 0.34 : -0.16;
  if (h === 'koz') { uc[14] = -0.5; uc[16] = 1.5; uc[17] = 0.1; uc[19] = 0.5; }
  const an = t - H.bas; const son = H.ak + H.son;
  if (an >= son) return [...GARD];
  if (h === 'duses') uc[17] += [0, 0.25, -0.12, 0.35, 0.05][Math.min(4, Math.max(0, Math.floor(an / H.cok)))];
  if (az) return [...(an < 0 ? a : an < H.ak ? uc : GARD)];
  if (an < 0) {
    const u = Math.max(0, t / H.bas);
    return haz.map((x, j) => {
      const gec = j === 0 || j === 4 ? -0.16 : j === 3 || j === 1 ? -0.07 : j === 10 || j === 13 || j === 19 ? 0.09 : 0;
      const k = pay + gec; const v = yum(u / k);
      const it = yum((u - k) / (1 - k)) ** us;
      return (GARD[j] + (x - GARD[j]) * v) * (1 - it) + uc[j] * it;
    });
  }
  if (H.cok && an < H.ak - H.cok) {
    const q = an % H.cok; const p = ara(uc, haz, yum((q - 1) / 3) * yum((7 - q) / 3));
    p[4] += 0.14 * Math.sin(Math.PI * yum((q - 1) / 6)); return p;
  }
  const bekle = H.cok ? H.ak - H.cok + tut : h === 'kapis' ? H.ak : tut;
  if (an <= bekle) return uc;
  const u = (an - bekle) / (son - bekle); const yay = Math.sin(Math.PI * yum(u / 0.29));
  const p = u < don ? ara(uc, c, yum(u / don)) : ara(c, GARD, yum((u - don) / (1 - don)));
  p[0] += tas * yay * 0.44; p[3] += Math.sign(uc[3]) * tas * yay;
  p[ayak ? 17 : h === 'yumruk' ? 8 : 11] -= tas * yay;
  p[1] += 0.045 * Math.sin(2 * Math.PI * u) * (1 - u); return p;
}

const selam = [...SEVIN[0]]; selam[11] = -2.86; selam[12] = 0.45; selam[13] = -0.18;
const gogus = [...GARD]; gogus[4] = -0.7; gogus[8] = -0.65; gogus[9] = 0.84; gogus[11] = -0.65; gogus[12] = -0.84;
const uzgun = [...GARD]; uzgun[1] = 0.44; uzgun[5] = 0.5; uzgun[8] = uzgun[11] = 0.1; uzgun[10] = uzgun[13] = -0.3;
const dirsek = [...YAT]; dirsek[2] = 0.94; dirsek[1] = 0.45; dirsek[8] = 0.5; dirsek[10] = -1.3; dirsek[17] = -1.2; dirsek[19] = 1.8;
function kutla(t, tur, az) {
  const p = [...[SEVIN[0], selam, gogus][tur]];
  if (az) return p;
  const dalga = Math.sin(t * 0.23) * Math.exp(-t / 75);
  if (!tur) { p[8] += dalga * 0.55; p[10] -= Math.abs(dalga); }
  if (tur === 1) { p[2] = 0.16 * dalga; p[9] += dalga * 0.28; p[12] += dalga * 0.28; }
  if (tur === 2) { p[3] += dalga * 0.36; p[10] -= 0.6 * dalga; p[5] -= 0.28; }
  return ara(GARD, p, yum(t / 15));
}
function tepki(f, darbe, az) {
  const t = f.t; const blok = f.d === 'blok'; const ilk = blok ? (f.egik ? ESAVUN : SAVUN) : GARD;
  const p = [...(blok ? ilk : f.govde ? SERSEM_ORTA : SERSEM_UST)];
  if (blok) { p[0] -= 0.09; p[1] -= 0.17; p[10] -= 0.2; }
  if (darbe?.h === 'celme') { p[14] = -1.35; p[16] = 1.7; p[2] = 0.36; p[1] = -0.2; }
  if (darbe?.hava) { p[8] = -2; p[11] = -1.8; p[17] = -1.2; p[19] = 1.7; }
  const guc = Math.min(1.16, 0.63 + (darbe?.guc ?? 60) / 185);
  const sure = f.d === 'dus' ? 30 : Math.max(1, f.ser);
  return p.map((x, j) => {
    const gec = j >= 5 && j <= 7 ? 0 : j < 5 ? 1 : 2;
    const k = az ? 0.75 : yum((t + 2 - gec) / 3) * guc * (1 - yum((t / sure - 0.36) / 0.64));
    return ilk[j] + (x - ilk[j]) * k;
  });
}
export function hedefDurus(f, s, i, az = false, darbe) {
  const t = f.t; const n = az ? 0 : s.k * (i ? 1.07 : 1) + i * 37;
  if (f.d === 'vur') {
    const H = HAREKET[f.h];
    const haz = H.ozel ? H.bas * EGRI[f.h][0] * 0.67 : 0;
    const an = s.flas > 0 && s.ozelci === i ? haz * yum(1 - s.flas / DONMA) : t + haz * Math.max(0, 1 - t / H.bas);
    const p = vurusPozu(f.h, an, az);
    if (!az && f.h === 'kapis' && t > HAREKET.kapis.bas && t <= 36 && !f.deg) {
      const a = (t - 10) * 0.48; p[14] = -0.35 - 0.8 * Math.sin(a); p[16] = 0.8 + 0.6 * Math.cos(a); p[17] = -0.25 + 0.8 * Math.sin(a); p[19] = 0.8 - 0.6 * Math.cos(a);
    }
    return [p];
  }
  if (f.d === 'sersem' || f.d === 'blok') return [tepki(f, darbe, az)];
  if (f.d === 'dus') {
    if (az) return [DUS];
    const diz = ara(tepki(f, darbe, false), DUS, yum(t / 8));
    return [ara(diz, YAT, yum((t - 6) / 10) * yum((38 - f.vy) / 65))];
  }
  if (f.d === 'yat' || f.d === 'yenik') {
    const p = [...YAT]; if (!az) { p[2] -= 0.18 * Math.sin(Math.PI * yum(t / 10)); p[5] += 0.3 * yum(t / 18); p[19] += 0.38 * yum(t / 12); } return [p];
  }
  if (f.d === 'kalk') return [az ? EGIK : t < 6 ? ara(YAT, dirsek, yum(t / 6)) : t < 14 ? ara(dirsek, KALK, yum((t - 6) / 8)) : ara(KALK, GARD, yum((t - 14) / 8))];
  if (f.d === 'sevin') return [kutla(t, (s.raund + i + f.galip) % 3, az)];
  if (f.d === 'comel') return [EGIK];
  if (f.d === 'sav') return [f.egik ? ESAVUN : SAVUN];
  if (f.d === 'hava') return [az ? HAVA[0] : ara(HAVA[0], HAVA[1], yum((90 - Math.abs(f.vy)) / 62))];
  if (f.d === 'in') return [ara(EGIK, GARD, yum(t / Math.max(1, f.ser)))];
  if (s.faz === 'nakavt' || s.faz === 'mac') return [s.kazanan === i ? GARD : ara(GARD, uzgun, az || s.faz === 'mac' ? 1 : yum(s.ft / 32))];
  if (s.faz === 'giris' && !az) return [ara(kutla(Math.max(0, s.ft - i * 14), (s.raund + i) % 3, false), GARD, yum((s.ft - 64) / 32))];
  const p = [...GARD]; const yorgun = yum((420 - f.can) / 390); const nefes = Math.sin(n / (15 - yorgun * 5));
  p[1] += 0.22 * yorgun + nefes * 0.038; p[5] += yorgun * 0.18; p[0] += 0.036 * Math.sin(n / 24);
  p[8] += 0.32 * yorgun + nefes * 0.07; p[11] += 0.37 * yorgun - 0.16 * Math.sin(n / 10) ** 7;
  if (f.d === 'ileri' || f.d === 'geri') p[1] += f.d === 'ileri' ? 0.12 : -0.12;
  return [p];
}
/** Sola bakan için ayna: sağ ve sol uzuvlar yer değiştirir. */
export const ayna = (p) => { const [il, eg, yat, bur, don, bx, by, bz, a, b, c, d, e, f, g, h, i, j, k, l] = p; return [-il, eg, -yat, -bur, -don, bx, -by, -bz, d, -e, f, a, -b, c, j, -k, l, g, -h, i]; };
export const BAKIS = 0.92; // sağa bakanın kameraya açıklığı (radyan; π/2 tam yan)
