// Sitede Hain Var — oyun sesleri. Hepsi kodla üretilir, dosya yok: ayak sesi zemine göre değişir, kuşlar ve şelale yere göre duyulur.
import { sesAcik, sesBaglami, sesCikisi } from '../../platform/kasa-sesi.js';
import { ODALAR, CAMI, CIKSORUT, SELALE, UCGEN, YOLLAR } from './harita.js';

const icinde = (o, x, z, p = 0) => Math.abs(x - o.x) < o.w / 2 + p && Math.abs(z - o.z) < o.d / 2 + p;
const yolda = (x, z) => YOLLAR.some((y) => y.l.some((a, i) => { const b = y.l[i + 1]; if (!b) return false; const vx = b[0] - a[0]; const vz = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz))); return Math.hypot(a[0] + vx * t - x, a[1] + vz * t - z) < y.en / 2; }));
const ucgende = (x, z) => { const s = UCGEN.map(([a, b], i) => { const [c, d] = UCGEN[(i + 1) % 3]; return (c - a) * (z - b) - (d - b) * (x - a); }); return s.every((v) => v > 0) || s.every((v) => v < 0); };
/** Basılan zemin: ic, asfalt, cim ya da tas. */
export function zeminTuru(x, z) { if (ODALAR.some((o) => icinde(o, x, z))) return 'ic'; if (icinde(CAMI, x, z, 4)) return 'tas'; if (yolda(x, z)) return 'asfalt'; if (ucgende(x, z) || icinde(CIKSORUT, x, z) || Math.hypot(x - SELALE.x, z - SELALE.z) > 6.5 && Math.hypot(x - SELALE.x, z - SELALE.z) < SELALE.r - 1) return 'cim'; if (x > -6 && x < 20 && z > 16 && z < 19) return 'cim'; return x > -21 && x < 65 && z > -36 && z < 41 ? 'tas' : 'cim'; }

const ADIM = { ic: [1500, 0.05, 0.16, 190], tas: [1050, 0.06, 0.2, 130], asfalt: [720, 0.07, 0.2, 105], cim: [2600, 0.11, 0.1, 0] };
let beyaz = null;
const gurultu = (c) => { if (beyaz?.sampleRate === c.sampleRate) return beyaz; beyaz = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = beyaz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return beyaz; };

/** → {cal(ad), adim(kim, x, z, dinleyen, hiz), cevre({x, z, gece, su, sessiz}), kapat()} */
export function hainSesleri() {
  let orman = null; let kus = 0; let alarm = 0; const yol = new Map(); const hazir = () => { const c = sesBaglami(); return c && c.state === 'running' && sesAcik() && sesCikisi() ? c : null; };
  /** Çıkış: seviye ve sağ-sol yeri. */
  const cikis = (c, yan) => { if (!yan || !c.createStereoPanner) return sesCikisi(); const p = c.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, yan)); p.connect(sesCikisi()); return p; };
  const zarf = (c, t, sure, guc, cik, gir = 0.004) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(guc, t + gir); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); g.connect(cik); return g; };
  function ton(c, f0, f1, sure, guc, { tur = 'sine', gec = 0, yan = 0, gir } = {}) { const t = c.currentTime + gec; const o = c.createOscillator(); o.type = tur; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + sure); o.connect(zarf(c, t, sure, guc, cikis(c, yan), gir)); o.start(t); o.stop(t + sure + 0.03); }
  function hisir(c, f0, f1, sure, guc, { q = 0.8, tur = 'bandpass', gec = 0, yan = 0, gir } = {}) { const t = c.currentTime + gec; const s = c.createBufferSource(); s.buffer = gurultu(c); s.loop = true; const f = c.createBiquadFilter(); f.type = tur; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + sure); s.connect(f).connect(zarf(c, t, sure, guc, cikis(c, yan), gir)); s.start(t, Math.random()); s.stop(t + sure + 0.03); }
  /** Çan: uyumsuz üst perdeler metal tınısı verir. */
  const can = (c, f, guc, sure, gec = 0) => { for (const [k, g, u] of [[1, 1, 1], [2.01, 0.55, 0.7], [2.76, 0.35, 0.5], [5.4, 0.16, 0.25]]) ton(c, f * k, f * k * 0.998, sure * u, guc * g, { gec }); hisir(c, 5000, 2500, 0.03, guc * 0.5, { gec }); };
  const SES = {
    zil: (c) => { for (const g of [0, 0.32, 0.64]) can(c, 740, 0.16, 1.1, g); },
    ceset: (c) => { for (const g of [0, 0.42, 0.84]) { ton(c, 520, 760, 0.2, 0.13, { tur: 'sawtooth', gec: g }); ton(c, 760, 520, 0.2, 0.13, { tur: 'sawtooth', gec: g + 0.2 }); } ton(c, 70, 38, 1.1, 0.4); },
    bayilt: (c) => { hisir(c, 400, 2600, 0.16, 0.3, { q: 1.4 }); ton(c, 150, 42, 0.26, 0.6, { gec: 0.14 }); hisir(c, 700, 140, 0.2, 0.4, { tur: 'lowpass', gec: 0.15 }); ton(c, 880, 300, 0.7, 0.07, { gec: 0.34, gir: 0.12 }); },
    bayildin: (c) => { ton(c, 170, 40, 0.35, 0.65); hisir(c, 900, 120, 0.3, 0.45, { tur: 'lowpass' }); for (const [i, f] of [392, 330, 262, 196].entries()) ton(c, f, f * 0.97, 0.5, 0.12, { tur: 'triangle', gec: 0.35 + i * 0.22, gir: 0.03 }); },
    gorev: (c) => { for (const [i, f] of [659, 988, 1319].entries()) { ton(c, f, f, 0.42, 0.14, { gec: i * 0.085 }); ton(c, f * 2, f * 2, 0.2, 0.04, { gec: i * 0.085 }); } },
    elektrik: (c) => { ton(c, 230, 28, 1.3, 0.26, { tur: 'sawtooth' }); ton(c, 118, 20, 1.5, 0.25, { tur: 'square' }); for (const g of [0, 0.07, 0.19]) hisir(c, 5200, 2600, 0.05, 0.35, { gec: g }); },
    su: (c) => { hisir(c, 300, 2400, 0.9, 0.42, { gir: 0.15 }); ton(c, 90, 45, 0.5, 0.4); }, damla: (c) => { ton(c, 880, 880, 0.12, 0.09, { tur: 'square' }); ton(c, 660, 660, 0.16, 0.09, { tur: 'square', gec: 0.16 }); },
    duzeldi: (c) => { ton(c, 60, 240, 0.5, 0.2, { tur: 'sawtooth', gir: 0.1 }); for (const [i, f] of [523, 784, 1047].entries()) ton(c, f, f, 0.4, 0.13, { gec: 0.35 + i * 0.09 }); },
    kapak: (c) => { hisir(c, 900, 500, 0.4, 0.22, { q: 5, gir: 0.1 }); can(c, 196, 0.17, 0.5, 0.34); ton(c, 95, 50, 0.2, 0.4, { gec: 0.34 }); },
    komsu: (c) => { for (const [i, f] of [392, 494, 587, 784].entries()) ton(c, f, f, 0.9, 0.09, { tur: 'triangle', gec: i * 0.11, gir: 0.03 }); }, hain: (c) => { for (const f of [73, 78, 110]) ton(c, f, f * 0.97, 1.9, 0.17, { tur: 'sawtooth', gir: 0.5 }); for (const g of [0.2, 0.55, 1.3, 1.65]) ton(c, 62, 34, 0.22, 0.55, { gec: g }); },
    oy: (c) => { ton(c, 240, 130, 0.11, 0.4); hisir(c, 1800, 700, 0.05, 0.3); }, gitti: (c) => { hisir(c, 2400, 300, 0.9, 0.3, { q: 1.6 }); ton(c, 620, 90, 0.9, 0.16, { tur: 'triangle' }); ton(c, 80, 36, 0.4, 0.55, { gec: 0.85 }); }, telsiz: (c) => { ton(c, 1180, 1180, 0.05, 0.07); ton(c, 1560, 1560, 0.07, 0.07, { gec: 0.07 }); },
  };
  function ormanKur(c) { const s = c.createBufferSource(); s.buffer = gurultu(c); s.loop = true; const yap = (tur, f, q) => { const b = c.createBiquadFilter(); b.type = tur; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(sesCikisi()); return g; }; orman = { c, s, ruzgar: yap('lowpass', 260, 0.4), su: yap('bandpass', 1250, 0.35) }; s.start(); }
  return {
    cal(ad) { const c = hazir(); if (c) try { SES[ad]?.(c); } catch { /* ses kritik değil */ } },
    /** Yürüyenin her adımında zemine göre ses; uzaktaki daha kısık ve yanından gelir. */
    adim(kim, x, z, d) {
      const k = yol.get(kim); if (!k || Math.hypot(x - k.x, z - k.z) > 4) { yol.set(kim, { x, z, u: 0, n: 0 }); return; } k.u += Math.hypot(x - k.x, z - k.z); k.x = x; k.z = z; if (k.u < 1.45) return; k.u = 0; k.n++; const uz = Math.hypot(x - d.x, z - d.z); const c = uz < 11 ? hazir() : null; if (!c) return;
      const [f, sure, guc, tok] = ADIM[zeminTuru(x, z)]; const g = guc * (uz < 0.5 ? 0.7 : 0.75 * (1 - uz / 11)); const o = (k.n % 2 ? 1 : 0.88) * (0.93 + Math.random() * 0.14); const yan = (x - d.x) / 10; hisir(c, f * o, f * 0.55, sure, g, { yan }); if (tok) ton(c, tok * o, tok * 0.6, 0.05, g * 1.1, { yan });
    },
    /** Saniyede birkaç kez: rüzgâr, kuş, cırcır böceği, şelale, su baskını uyarısı. */
    cevre({ x, z, gece, su, sessiz }) {
      const c = hazir(); if (!c) return; const t = c.currentTime; if (orman?.c !== c) ormanKur(c); const ic = ODALAR.some((o) => icinde(o, x, z)); const u = Math.hypot(x - SELALE.kaya.x, z - SELALE.kaya.z); orman.ruzgar.gain.setTargetAtTime(sessiz ? 0 : ic ? 0.03 : 0.1, t, 0.5); orman.su.gain.setTargetAtTime(sessiz ? 0 : 0.2 * Math.max(0, 1 - u / 27) ** 2, t, 0.4);
      if (!sessiz && !ic && t > kus) { kus = t + (gece ? 0.7 : 1.6 + Math.random() * 4.5); const yan = Math.random() * 1.6 - 0.8; if (gece) for (let i = 0; i < 3; i++) ton(c, 4300, 4250, 0.035, 0.018, { gec: i * 0.055, yan }); else { const f = 2300 + Math.random() * 1900; const n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) ton(c, f * (1 + Math.random() * 0.2), f * (0.8 + Math.random() * 0.5), 0.07 + Math.random() * 0.06, 0.022, { gec: i * 0.13, yan, gir: 0.02 }); } }
      if (su && !sessiz && t > alarm) { alarm = t + 1.6; SES.damla(c); }
    },
    kapat() { try { orman?.s.stop(); } catch { /* bağlam kapanmış */ } orman = null; },
  };
}
