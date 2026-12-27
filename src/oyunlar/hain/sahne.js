// Sitede Hain Var — 3B sahne: kamera oyuncuyu izler, önüne giren bina saydamlaşır, içine girilen dükkânın çatısı kalkar.
import { motorKur } from '../../uc/motor.js';
import { yerlestir, uygula } from '../../uc/matris.js';
import { malzemeEki } from '../../uc/malzeme.js';
import { carp4, perspektif, bakis } from '../gece/motor.js';
import { levhaModeli, sekil } from '../../uc/sekil.js';
import { figur, birim, kutucuk, sigan, konfeti, kisaAdlar } from '../../parti/sahne.js';
import { BLOKLAR, ODALAR, CAMI, SELALE, KAMELYA } from './harita.js';
import { dunyaKur } from './dunya.js';

const PI = Math.PI; const YAZI = 'Manrope,sans-serif'; let dunya = null; // modeller sayfa boyunca saklanır
const acisi = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };

/** tuval → {ciz(q), ekrana(x, y, z), kapat()} ya da null. foto(id): profil resmi. */
export function hainSahne(tuval, { foto = () => null } = {}) {
  dunya ??= dunyaKur(); let m = null; try { m = motorKur(tuval, null, false, malzemeEki(dunya.ortme)); } catch (e) { console.warn(e); /* sürücü sorunu */ } if (!m) return null; const az = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const D = { zemin: m.ag(dunya.zemin), sus: dunya.sus.map((p) => ({ ...p, a: m.ag(p.v) })), blok: dunya.blok.map((v) => m.ag(v)), oda: Object.fromEntries(Object.entries(dunya.oda).map(([k, o]) => [k, { duvar: m.ag(o.duvar), on: m.ag(o.on), cati: m.ag(o.cati) }])), cami: m.ag(dunya.cami), minare: m.ag(dunya.minare), kamelya: m.ag(dunya.kamelya) };
  const aglar = new Map(); const yazilar = new Map(); const fotolar = new Map(); const deger = new Map(); const kisi = new Map(); let son = performance.now(); let pv = null; const BIR = yerlestir(0, 0, 0);
  const K = {
    t: 0, dt: 0, az, ag(ad, f) { let a = aglar.get(ad); if (!a) aglar.set(ad, (a = m.ag(f()))); return a; },
    y(ad, h, hiz = 8, ilk = h) { let v = deger.get(ad) ?? ilk; v += (h - v) * (1 - Math.exp(-hiz * K.dt)); if (Math.abs(h - v) < 1e-3) v = h; deger.set(ad, v); return v; }, gecen: () => Infinity,
    yazi(ad, k, w, h, ciz) { let y = yazilar.get(ad); if (!y) { const c = document.createElement('canvas'); c.width = w; c.height = h; y = { c, g: c.getContext('2d'), k: null, d: null }; yazilar.set(ad, y); } if (y.k !== k) { y.k = k; y.ciz = ciz; bas(y); } return y.d; },
    foto(id) { const f = foto(id); if (!f) return null; let o = fotolar.get(id); if (!o || o.f !== f) { o = { f, im: new Image() }; o.im.src = f; fotolar.set(id, o); } if (!o.im.complete || !o.im.naturalWidth) return null; return K.yazi(`foto:${id}`, `${f.length}${f.slice(-24)}`, 192, 192, (g, w) => { g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 1, 0, PI * 2); g.clip(); g.drawImage(o.im, 0, 0, w, w); }); },
  };
  function bas(y) { y.g.setTransform(1, 0, 0, 1, 0, 0); y.g.clearRect(0, 0, y.c.width, y.c.height); y.g.save(); y.ciz(y.g, y.c.width, y.c.height); y.g.restore(); y.d = m.doku(y.c, y.d ?? undefined); }
  document.fonts?.ready?.then(() => { for (const y of yazilar.values()) try { bas(y); } catch { /* kapanmış */ } });
  const levha = () => K.ag('levha', levhaModeli);
  const yazi = (l, ad, metin, M, en, boy, { renk = '#fff', zemin = null, px = 64, s } = {}) => l.push({ a: levha(), m: carp4(M, yerlestir(0, 0, 0, 0, 0, 0, [en / 2, boy / 2, 1])), d: K.yazi(ad, metin, Math.round(en * px), Math.round(boy * px), (g, w, h) => { if (zemin) kutucuk(g, 0, 0, w, h, h * 0.16, zemin); g.fillStyle = renk; sigan(g, metin, w / 2, h / 2, w * 0.92, h, h * 0.8, { enAz: 12 }); }), dm: 2, i: 0.35, g: false, p: 0, ...(s === undefined ? {} : { s }) });
  const bayrak = (g, w, h) => { g.fillStyle = '#e30a17'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(h * 0.5, h / 2, h * 0.25, 0, PI * 2); g.fill(); g.fillStyle = '#e30a17'; g.beginPath(); g.arc(h * 0.5625, h / 2, h * 0.2, 0, PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = PI + (i * PI) / 5; const r = i % 2 ? h * 0.0478 : h * 0.125; g.lineTo(h * 0.81 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } g.fill(); };

  /** Bir oyuncu: yürüyüş yönü ve hızı yer değişiminden çıkarılır. o: {id, i, x, z, ad, c: canlı, hayalet, ben, renkAd, dusuk} */
  const oyuncu = (l, o) => {
    let k = kisi.get(o.id); if (!k || Math.hypot(o.x - k.x, o.z - k.z) > 6) { k = { x: o.x, z: o.z, a: k?.a ?? 0, v: 0, f: 0 }; kisi.set(o.id, k); } const dx = o.x - k.x; const dz = o.z - k.z; const u = Math.hypot(dx, dz); const v = K.dt > 0 ? u / K.dt : 0; k.v += (Math.min(8, v) - k.v) * Math.min(1, K.dt * 10); if (u > 0.004) k.h = Math.atan2(dx, dz); if (o.bak !== undefined) k.h = o.bak; k.a += acisi(k.a, k.h ?? 0) * Math.min(1, K.dt * 11); k.x = o.x; k.z = o.z; k.f += K.dt * (4 + k.v * 1.35);
    const g = Math.min(1, k.v / 4); const s0 = l.length; const zip = o.hayalet ? 0.35 + Math.sin(K.t * 2.4 + o.i) * 0.12 : Math.abs(Math.sin(k.f)) * 0.2 * g; const p = [o.x, 0.12 + zip, o.z];
    figur(K, l, { i: o.i, p, ry: k.a, foto: o.foto ?? o.id, bak: -0.24, kol: o.kol ?? 0, sapka: o.sapka, o: 1.12 }); if (g > 0.1 && !o.hayalet) for (const q of l.slice(s0)) q.m = carp4(carp4(yerlestir(o.x, 0.12, o.z, 0, k.a, 0), yerlestir(0, 0, 0, 0.1 * g, 0, Math.sin(k.f) * 0.09 * g)), carp4(yerlestir(0, 0, 0, 0, -k.a, 0), carp4(yerlestir(-o.x, -0.12, -o.z), q.m)));
    if (o.hayalet) for (const q of l.slice(s0)) { q.s = 0.42; q.g = false; } if (o.ben) l.push({ a: birim.simit(K), m: yerlestir(o.x, 0.2, o.z, 0, 0, 0, 0.78), r: 0xffffff, i: 0.9, g: false });
    ad(l, o, zip);
  };
  const ad = (l, o, zip) => { const d = K.yazi(`ad${o.id}`, `${o.ad}|${o.renk ?? ''}`, 256, 64, (g, w, h) => { g.font = `800 38px ${YAZI}`; const q = Math.min(w - 6, g.measureText(o.ad).width + 30); kutucuk(g, (w - q) / 2, 5, q, h - 10, 20, '#12161dd0'); g.fillStyle = o.renk ?? '#ffffff'; sigan(g, o.ad, w / 2, h / 2, q - 16, h, 38, { enAz: 20 }); }); l.push({ a: levha(), m: yerlestir(o.x, 2.42 + zip, o.z + 0.1, -0.82, 0, 0, [1.35, 0.34, 1]), d, dm: 2, i: 0.8, g: false, p: 0, s: o.hayalet ? 0.6 : 1 }); };

  /**
   * q: {ben: {x, z}, oyuncular: [...], cesetler: [{i, id, x, z, ad}], isaretler: [{x, z, tur}], karanlik: 0–1, zaman, kutla, genis}
   */
  function ciz(q) {
    const n = performance.now(); K.dt = Math.min(0.1, (n - son) / 1000); son = n; K.t += K.dt; const el = tuval; const oran = (el.clientWidth || 360) / (el.clientHeight || 640); const l = [];
    const bx = K.y('kx', q.ben.x, 9); const bz = K.y('kz', q.ben.z, 9); if (Math.hypot(bx - q.ben.x, bz - q.ben.z) > 9) { deger.set('kx', q.ben.x); deger.set('kz', q.ben.z); } const dik = oran < 1; const aci = dik ? 0.98 : 0.68; const R = q.genis ?? 1; const H = (dik ? 16.2 : 15.6) * R; const Z = (dik ? 14 : 14.8) * R; const goz = [bx, H, bz + Z]; const hedef = [bx, 0.6, bz - (dik ? 0.2 : 0.6)];
    pv = carp4(perspektif(aci, oran, 0.5, 90), bakis(goz, hedef)); const yari = Math.tan(aci / 2) * Math.max(1, oran) * Math.hypot(H, Z) + 3; const ekranda = (x, z, r) => Math.abs(x - bx) < yari + r && z - bz > -yari * 1.5 - r && z - bz < yari + r;
    l.push({ a: D.zemin, m: BIR, p: 0.05 }); for (const p of D.sus) if (ekranda(p.x, p.z, p.r)) l.push({ a: p.a, m: BIR, p: 0.2 });
    /** Bina oyuncuyla kamera arasındaysa saydamlaşır. */
    const perdeMi = (o, h) => { const c = Math.cos(o.a ?? 0); const s = Math.sin(o.a ?? 0); for (let t = 0.02; t < Math.min(0.7, h / H); t += 0.04) { const dx = q.ben.x - o.x; const dz = q.ben.z + Z * t - o.z; if (Math.abs(dx * c + dz * s) < o.w / 2 + 0.9 && Math.abs(-dx * s + dz * c) < o.d / 2 + 0.5) return true; } return false; };
    BLOKLAR.forEach((b, i) => {
      if (!ekranda(b.x, b.z, 13)) return; const M = yerlestir(b.x, 0, b.z, 0, -b.a, 0); const s = K.y(`blok${i}`, perdeMi(b, b.h + 2) ? 0.2 : 1, 9); l.push({ a: D.blok[i], m: M, tek: 1, p: 0.15, ...(s < 0.99 ? { s } : {}) }); const S = s < 0.99 ? s : undefined;
      yazi(l, `harf${b.harf}`, b.harf, carp4(M, yerlestir(0, b.h + 2.55, b.d * 0.1, -0.85)), 2.1, 2.1, { zemin: '#1d2b3ae0', renk: '#ffffff', px: 64, s: S }); yazi(l, `kapi${b.harf}`, `${b.harf} BLOK`, carp4(M, yerlestir(0, 3.25, b.d / 2 + 0.75, -0.3)), 2.3, 0.56, { zemin: '#1d2b3a', renk: '#f2f2ee', px: 100, s: S });
    });
    for (const o of ODALAR) { if (!ekranda(o.x, o.z, 9)) continue; const O = D.oda[o.id]; const ic = Math.abs(q.ben.x - o.x) < o.w / 2 + 0.2 && Math.abs(q.ben.z - o.z) < o.d / 2 + 0.2; const s = K.y(`cati${o.id}`, ic || perdeMi(o, o.h + 0.5) ? 0 : 1, 10); const f = K.y(`on${o.id}`, ic || perdeMi(o, o.h) ? 0.25 : 1, 10); const w = K.y(`duv${o.id}`, !ic && perdeMi(o, o.h) ? 0.3 : 1, 10); l.push({ a: O.duvar, m: BIR, tek: 1, p: 0.1, ...(w < 0.99 ? { s: w } : {}) }, { a: O.on, m: BIR, tek: 1, p: 0.1, ...(f < 0.99 ? { s: f } : {}) }); if (s > 0.02) l.push({ a: O.cati, m: BIR, tek: 1, p: 0.15, ...(s < 0.99 ? { s } : {}) }); const S = s < 0.99 ? s : undefined; const yon = o.kapi === 'g'; if (s > 0.02) yazi(l, `oda${o.id}`, { garaj: 'GARAJ', bakkal: 'ARKA BAKKAL', a101: 'A101', muhtar: 'MUHTARLIK', zom: 'ZOM DÖNER' }[o.id], yon ? yerlestir(o.x, o.h + 0.14, o.z + o.d / 2 + 0.5, 0) : yerlestir(o.x, o.h + 0.46, o.z + 1, -PI / 2 + 0.25), o.w * (yon ? 0.62 : 0.34), yon ? 0.92 : 1.4, { zemin: yon ? null : { a101: '#14616a' }[o.id], px: 90, s: S });
      if (o.id === 'muhtar') l.push({ a: levha(), m: yerlestir(o.x + o.w / 2 + 0.05, o.h + 3, o.z + o.d / 2 - 0.6, 0, Math.sin(K.t * 2) * 0.15, 0, [1.05, 0.7, 1]), d: K.yazi('bayrak', 'tr', 192, 128, bayrak), i: 0.3, g: false, p: 0.1 }); }
    if (ekranda(CAMI.x, CAMI.z, 14)) { const s = K.y('cami', perdeMi({ ...CAMI, d: CAMI.d + 3 }, 8) ? 0.22 : 1, 9); l.push({ a: D.cami, m: BIR, tek: 1, p: 0.2, ...(s < 0.99 ? { s } : {}) }, { a: D.minare, m: BIR, p: 0.2 }); yazi(l, 'cami', 'CAMİ', yerlestir(CAMI.x, 3.85, CAMI.z + CAMI.d / 2 + 2.3, -0.5), 3, 0.9, { zemin: '#1f5f57', s: s < 0.99 ? s : undefined }); }
    if (ekranda(KAMELYA.x, KAMELYA.z, 4)) { const u = Math.hypot(q.ben.x - KAMELYA.x, q.ben.z - KAMELYA.z + 1) < 4.6; const s = K.y('kam', u ? 0.2 : 1, 9); l.push({ a: D.kamelya, m: BIR, tek: 1, p: 0.15, ...(s < 0.99 ? { s } : {}) }); }
    // park tabelaları
    for (const [ad2, x, z, r] of [['ÜÇGEN PARK', -53, -14, '#2f7d4f'], ['ŞELALE PARK', -10.5, -51, '#2f7d4f'], ['ÇIKSORUT', 46.5, -47.6, '#c25a2b'], ['TAKSİ', -17, 37.9, '#14161b']]) if (ekranda(x, z, 3)) { l.push({ a: K.ag('direk', () => sekil().cubuk([-1.3, 0, 0], [-1.3, 1.7, 0], 0.07, 0x5a4a3a).cubuk([1.3, 0, 0], [1.3, 1.7, 0], 0.07, 0x5a4a3a).bitir()), m: yerlestir(x, 0, z - 0.08) }); yazi(l, `tab${ad2}`, ad2, yerlestir(x, 1.85, z, -0.35), 3.4, 0.95, { zemin: r }); }
    if (ekranda(46.5, -47, 3)) yazi(l, 'fsm', 'Fatih Sultan Mehmet Parkı', yerlestir(46.5, 1.18, -47.55, -0.35), 3.2, 0.42, { zemin: '#fff7e6', renk: '#3a2a1c', px: 110 });
    // şelale: akan su ve havuz
    if (ekranda(SELALE.x, SELALE.kaya.z, 9)) { const k = SELALE.kaya; for (let i = 0; i < 5; i++) { const w = 1.15; const x = k.x - 2.6 + i * 1.3; l.push({ a: levha(), m: yerlestir(x, 2.1, k.z + 2.25, -0.16, 0, 0, [w / 2 + 0.12, 2, 1]), r: 0x9dbcc6, s: 0.5, i: 0.15, p: 0.8, g: false }); for (let j = 0; j < 9; j++) { const t = (K.t * (0.8 + ((i * 7 + j * 3) % 5) * 0.06) + j / 9 + i * 0.13) % 1; l.push({ a: levha(), m: yerlestir(x + Math.sin(i * 3 + j * 2.3) * 0.6, 4 - t * 3.8, k.z + 2.32 + t * 0.3, -0.16, 0, 0, [0.035, 0.6, 1]), r: 0xeaf4f6, s: 0.55, i: 0.4, g: false }); } } l.push({ a: K.ag('su', () => sekil().yuzey(1, 26, (u, w) => [u * Math.cos(w * PI * 2) * 5, 0, u * Math.sin(w * PI * 2) * 1.25], 0x2f5c66).bitir()), m: yerlestir(k.x, 0.24, k.z + 3.4), p: 0.95, s: 0.85, g: false }); for (let j = 0; j < 3; j++) { const t = (K.t * 0.5 + j / 3) % 1; l.push({ a: birim.simit(K), m: yerlestir(k.x, 0.27, k.z + 3.2, 0, 0, 0, [0.6 + t * 3.6, 0.3, 0.2 + t * 0.8]), r: 0xffffff, s: 0.3 * (1 - t), i: 0.4, g: false }); } }
    if (ekranda(58, -64, 5)) for (const a of [-1.5, 1.5]) { const s = Math.sin(K.t * 1.6 + a) * 0.35; l.push({ a: K.ag('oturak', () => sekil().cubuk([-0.4, 0, 0], [-0.4, -2, 0], 0.025, 0x50565e, 4).cubuk([0.4, 0, 0], [0.4, -2, 0], 0.025, 0x50565e, 4).kutu(0, -2.02, 0, 1, 0.1, 0.45, 0.04, 0xf4b52a).bitir()), m: yerlestir(58 + a, 2.7, -64, s) }); }
    // işaretler: görev, zil, geçit, arıza
    for (const s of q.isaretler ?? []) { if (!ekranda(s.x, s.z, 2)) continue; const r = { gorev: 0xffd23f, zil: 0xffffff, gecit: 0x7bd88f, ariza: 0xff5a45 }[s.tur]; const y = s.y ?? 1.7; const zip = az ? 0 : Math.sin(K.t * 4) * 0.12; l.push({ a: birim.simit(K), m: yerlestir(s.x, 0.22, s.z, 0, 0, 0, 0.85 + (az ? 0 : (K.t % 1) * 0.25)), r, i: 1, g: false }, { a: K.ag('ok', () => sekil().torna([[0, 0], [0.34, 0.5], [0, 0.72]], 0xffffff, 4).bitir()), m: yerlestir(s.x, y + zip, s.z, 0, K.t * 2, 0), r, i: 0.75, g: false }); }
    for (const c of q.cesetler ?? []) { figur(K, l, { i: c.i, p: [c.x, 0.62, c.z], ry: 0.6 + c.i, dus: 0.97, foto: c.id, uyku: 1, o: 1.12, sapka: c.sapka }); l.push({ a: K.ag('sise', () => sekil().torna([[0, 0], [0.13, 0], [0.13, 0.34], [0.05, 0.42], [0.05, 0.5], [0, 0.5]], [0x7fcf8f, 0x9fe0a8, 0x9fe0a8, 0xf4c52a, 0xf4c52a], 12).bitir()), m: yerlestir(c.x + 0.8, 0.26, c.z + 0.5, 0, 0.5, PI / 2, 1.2), p: 0.8 }); yazi(l, 'zzz', 'Z z z', yerlestir(c.x + 0.3, 1.7 + Math.sin(K.t * 2) * 0.1, c.z, -0.8), 1.7, 0.7, { renk: '#dff3ff' }); }
    const s = kisaAdlar(q.oyuncular.map((o) => o.ad)); q.oyuncular.forEach((o, i) => { if (ekranda(o.x, o.z, 2)) oyuncu(l, { ...o, ad: s[i] }); }); if (q.kutla) konfeti(K, l, q.kutla, [q.ben.x, 1, q.ben.z], 5, 60);
    const g = q.karanlik ?? 0; const gun = K.y('gece', 1 - g * 0.72, 4); m.ciz({ pv, goz, gun: [-0.62, 0.95, 0.52], gunR: [1.5 * gun, 1.27 * gun, 0.96 * gun], ust: [0.36 * gun, 0.44 * gun, 0.58 * gun], alt: [0.25 * gun, 0.22 * gun, 0.18 * gun], zemin: 0x7d8a5c, golge: { m: [bx, 0, bz - 2], r: dik ? 17 : 22 }, l });
  }
  return { ciz, ekrana: (x, y, z) => { if (!pv) return null; const p = uygula(pv, [x, y, z]); return [((p[0] + 1) / 2) * tuval.clientWidth, ((1 - p[1]) / 2) * tuval.clientHeight]; }, kapat: () => m.kapat() };
}
