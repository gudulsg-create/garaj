// Garaj 3B parti — oyun boyunca duran sahne: tuval, kamera, yazı dokuları, figür çizimi ve dokunma. Oyun ekranı yalnız goster(durum) der.
import { motorKur } from '../uc/motor.js';
import { sekil, levhaModeli, diskModeli } from '../uc/sekil.js';
import { yerlestir, uygula } from '../uc/matris.js';
import { carp4, perspektif, bakis } from '../oyunlar/gece/motor.js';
import { uyanik } from '../uc/sahne.js';
import { figurParcalari, GOVDE, tenRengi, sacRengi, sacTuru } from './figur.js';

const PI = Math.PI; const YAZI = 'Manrope,sans-serif';
export const karis = (a, b, u) => { const k = (s) => Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * u) << s; return k(16) | k(8) | k(0); };
export const css = (r) => `#${r.toString(16).padStart(6, '0')}`;
/** Etikete sığan ad: ilk ad; aynısından varsa ikinci adın baş harfi eklenir. */
export function kisaAdlar(l) { const ilk = l.map((a) => String(a ?? '').trim().split(/\s+/)); return ilk.map((p, i) => (p[1] && ilk.some((q, j) => j !== i && q[0].toLocaleLowerCase('tr') === p[0].toLocaleLowerCase('tr')) ? `${p[0]} ${p[1][0]}.` : p[0])); }
/** Yazıyı kutuya sığdırır: gerekirse satıra böler, küçültür. */
export function sigan(g, metin, x, y, en, boy, punto, { kalin = 800, enAz = 14, ara = 1.12 } = {}) {
  let p = punto; let sat = []; const kelime = String(metin).split(/\s+/);
  for (; p >= enAz; p -= 2) { g.font = `${kalin} ${p}px ${YAZI}`; sat = []; let s = ''; for (const k of kelime) { const d = s ? `${s} ${k}` : k; if (s && g.measureText(d).width > en) { sat.push(s); s = k; } else s = d; } sat.push(s); if (sat.length * p * ara <= boy && sat.every((q) => g.measureText(q).width <= en)) break; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; const b = Math.max(p, enAz) * ara; sat.forEach((s, i) => g.fillText(s, x, y + (i - (sat.length - 1) / 2) * b + p * 0.04)); return p;
}
export const kutucuk = (g, x, y, w, h, r, renk) => { g.fillStyle = renk; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

/**
 * yer: tuvalin konacağı öğe. sahne: {kare(K, durum) → {goz, hedef, aci, l, dokun, ...ışık}}. dokun(id): sahnedeki bir şeye dokunuldu.
 * → {goster(durum), kapat()}; 3B yoksa null.
 */
export function partiSahnesi(yer, sahne, dokun = () => {}, { foto = () => null } = {}) {
  const el = document.createElement('canvas'); el.className = 'p3-tuval'; el.setAttribute('aria-hidden', 'true'); let m = null; try { m = motorKur(el); } catch { /* sürücü sorunu: eski görünüm */ } if (!m) return null;
  const az = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; let d = null; let son = 0; let pv = null; let hedefler = []; const deger = new Map(); const olay = new Map(); const yazilar = new Map(); const aglar = new Map(); const fotolar = new Map(); let u = null;
  const K = {
    t: 0, dt: 0, oran: 1, az,
    /** Bir kez kurulan ağ. */
    ag(ad, f) { let a = aglar.get(ad); if (!a) { a = m.ag(f()); aglar.set(ad, a); } return a; },
    /** Yumuşak değer: her karede hedefe yaklaşır. ilk: ilk görüldüğü andaki değer. */
    y(ad, hedef, hiz = 8, ilk = hedef) { let v = deger.get(ad) ?? ilk; v = az ? hedef : v + (hedef - v) * (1 - Math.exp(-hiz * K.dt)); if (Math.abs(hedef - v) < 1e-4) v = hedef; deger.set(ad, v); return v; },
    /** Değer değişeli geçen saniye; ilk görülüşte sonsuz (basta: ilk görülüşü de olay say). */
    gecen(ad, v, basta = false) { let o = olay.get(ad); if (!o) { o = { v, t: basta ? K.t : -Infinity }; olay.set(ad, o); } else if (o.v !== v) { o.onceki = o.v; o.v = v; o.t = K.t; } return K.t - o.t; },
    onceki: (ad) => olay.get(ad)?.onceki,
    /** Yazı dokusu: anahtar değişince ciz(g, en, boy) yeniden çağrılır. */
    yazi(ad, anahtar, en, boy, ciz) { let y = yazilar.get(ad); if (!y) { const c = document.createElement('canvas'); c.width = en; c.height = boy; y = { c, g: c.getContext('2d'), k: null, d: null }; yazilar.set(ad, y); } if (y.c.width !== en || y.c.height !== boy) { y.c.width = en; y.c.height = boy; y.k = null; } if (y.k !== anahtar) { y.k = anahtar; y.ciz = ciz; basYazi(y); } return y.d; },
    foto(id) { const f = id == null ? null : foto(id); if (!f) return null; let o = fotolar.get(id); if (!o || o.f !== f) { o = { f, im: new Image() }; o.im.onload = () => u.uyan(300); o.im.src = f; fotolar.set(id, o); } if (!o.im.complete || !o.im.naturalWidth) return null; return K.yazi(`foto:${id}`, `${f.length}${f.slice(-24)}`, 192, 192, (g, w) => { g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 1, 0, PI * 2); g.clip(); g.drawImage(o.im, 0, 0, w, w); }); },
  };
  function basYazi(y) { y.g.setTransform(1, 0, 0, 1, 0, 0); y.g.clearRect(0, 0, y.c.width, y.c.height); y.g.save(); y.ciz(y.g, y.c.width, y.c.height); y.g.restore(); y.d = m.doku(y.c, y.d ?? undefined); }
  document.fonts?.ready?.then(() => { for (const y of yazilar.values()) if (y.ciz) try { basYazi(y); } catch { /* sahne kapanmış */ } });
  const eksen = (ad, v, hiz) => v.map((x, i) => K.y(`${ad}${i}`, x, hiz));
  u = uyanik(el, (n) => {
    if (!d) return; K.dt = Math.min(0.1, Math.max(0, (n - son) / 1000)); son = n; K.t += K.dt; K.en = el.clientWidth || 340; K.boy = el.clientHeight || 340; K.oran = K.en / K.boy;
    const q = sahne.kare(K, d); const goz = eksen('goz', q.goz, 5); const hedef = eksen('hdf', q.hedef, 5); const sal = az ? 0 : Math.sin(K.t * 0.42) * (q.sal ?? 0.035); const dx = goz[0] - hedef[0]; const dz = goz[2] - hedef[2]; const g = [hedef[0] + dx * Math.cos(sal) + dz * Math.sin(sal), goz[1], hedef[2] - dx * Math.sin(sal) + dz * Math.cos(sal)];
    pv = carp4(perspektif(q.aci, K.oran, 0.4, 70), bakis(g, hedef)); hedefler = q.dokun ?? []; m.ciz({ ...q, pv, goz: g });
  });
  /** Ekrandaki noktaya en yakın dokunulabilir şey. */
  const bul = (e) => {
    if (!pv) return null; const r = el.getBoundingClientRect(); const X = e.clientX - r.left; const Y = e.clientY - r.top; let en = null; let iyi = 1;
    for (const h of hedefler) { const p = uygula(pv, h.p); const w = pv[3] * h.p[0] + pv[7] * h.p[1] + pv[11] * h.p[2] + pv[15]; if (w <= 0) continue; const f = r.height / 2 / Math.tan(0.35) / w; const uz = Math.max(Math.abs(X - (p[0] + 1) * r.width / 2) / Math.max(22, h.w * f), Math.abs(Y - (1 - p[1]) * r.height / 2) / Math.max(22, h.h * f)); if (uz <= iyi) { iyi = uz; en = h; if (h.ust) break; } }
    return en;
  };
  let bas = null; el.addEventListener('pointerdown', (e) => { bas = [e.clientX, e.clientY]; }); el.addEventListener('pointercancel', () => { bas = null; });
  el.addEventListener('click', (e) => { u.uyan(20000); if (bas && Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 14) return; const h = bul(e); if (h) dokun(h.id); });
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') el.style.cursor = bul(e) ? 'pointer' : ''; });
  yer.append(el); return {
    el, bul,
    /** Yeni durumu gösterir. sus: yalnız sayaç değişti, uzun süre canlı kalmasına gerek yok. */
    goster(yeni, sus = false) { d = yeni; u.uyan(sus ? 500 : 20000); },
    kapat() { u.kapat(); m.kapat(); el.remove(); },
  };
}

export const birim = {
  levha: (K) => K.ag('levha', levhaModeli), disk: (K) => K.ag('disk', () => diskModeli(0.12)),
  kutu: (K) => K.ag('kutu', () => sekil().kutu(0, 0, 0, 1, 1, 1, 0.04, 0xffffff).bitir()), kure: (K) => K.ag('kure', () => sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 10, 14).bitir()),
  huni: (K) => K.ag('huni', () => sekil().yuzey(1, 26, (u, w) => { const a = w * PI * 2; const r = 0.22 + u * 0.78; return [Math.cos(a) * r, 1 - u, Math.sin(a) * r]; }, 0xffffff).bitir()), simit: (K) => K.ag('simit', () => sekil().ekle(sekil().simit(0, 0, 0, 1, 0.06, 0xffffff).bitir(), yerlestir(0, 0, 0, PI / 2)).bitir()),
};
let parca = null; const P = (K, ad) => K.ag(`f:${ad}`, () => { parca ??= figurParcalari(); return parca[ad]; });

/**
 * Figür çizer. f: {i, p, ry, o, ad, alt, altR, gri, uyku, saskin, zip, kol: 0–1, sapka, foto, dus: 0–1 (devrilme), mezar: 0–1, egim: kamera eğimi}
 */
export function figur(K, l, f) {
  const n = f.i; const gri = f.gri ?? 0; const r = (c) => karis(c, 0x565b66, gri * 0.8); const faz = n * 1.7; const nefes = K.az || f.dus ? 0 : Math.sin(K.t * 2.1 + faz); const zip = K.az ? 0 : (f.zip ?? 0) * Math.abs(Math.sin(K.t * 5.2 + faz)); const o = f.o ?? 1; const dus = f.dus ?? 0;
  if (dus < 0.98) {
    const kok = carp4(yerlestir(f.p[0], f.p[1] + zip * 0.34 - Math.max(0, dus - 0.6) * 1.4, f.p[2], 0, f.ry ?? 0, 0, o), yerlestir(0, 0, 0, -dus * PI * 0.5, 0, Math.sin(K.t * 1.3 + faz) * (K.az ? 0 : 0.015))); const ek = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => carp4(kok, yerlestir(x, y, z, rx, ry, rz, s));
    const g = r(GOVDE[n % GOVDE.length]); l.push({ a: P(K, 'govde'), m: ek(0, 0, 0, 0, 0, 0, [1, 1 + nefes * 0.012, 1]), r: g, p: 0.45 }, { a: P(K, 'dugme'), m: ek(0, 0, 0), r: r(karis(GOVDE[n % GOVDE.length], 0xffffff, 0.72)), p: 0.4 });
    const kol = f.kol ?? 0; for (const y of [-1, 1]) { const k = y > 0 || f.ikiKol ? kol : 0; l.push({ a: P(K, 'el'), m: ek(y * (0.42 + k * 0.1), 0.4 + k * 0.85 + (k ? Math.sin(K.t * 9 + faz) * 0.05 * k : 0), 0.12), r: r(tenRengi(n)), p: 0.3 }); }
    const uyku = f.uyku ?? 0; const by = 1.08 + nefes * 0.012; const bas = [uyku * 0.24 + (f.bak ?? 0), Math.sin(K.t * 0.7 + faz) * (K.az ? 0 : 0.16) * (1 - uyku), uyku * 0.12 * (n % 2 ? 1 : -1)]; const F = f.foto === undefined ? null : K.foto(f.foto);
    l.push({ a: P(K, 'kafa'), m: ek(0, by, 0, ...bas), r: r(tenRengi(n)), p: 0.28 });
    if (F) { const c = carp4(ek(0, by + 0.02, 0, bas[0] - 0.12, bas[1], 0), yerlestir(0, 0, 0.3)); l.push({ a: birim.disk(K), m: carp4(c, yerlestir(0, 0, -0.02, 0, 0, 0, 0.45)), r: gri ? 0x777c86 : 0xffffff, p: 0.3 }, { a: birim.disk(K), m: carp4(c, yerlestir(0, 0, 0.012, 0, 0, 0, 0.41)), r: r(0xffffff), d: F, p: 0.2, i: 0.2, g: false }); } else {
      const kirp = K.az || uyku ? 1 : (K.t + faz) % 3.7 < 0.13 ? 0.1 : 1; const acik = Math.max(0.12, (1 - uyku) * kirp); if (f.sapka !== 'maske' && f.sapka !== 'fotr') l.push({ a: P(K, 'goz'), m: carp4(ek(0, by, 0, ...bas), yerlestir(0, 0.01, 0, 0, 0, 0, [1, acik, 1])) }); l.push({ a: P(K, f.saskin ? 'saskin' : 'gulus'), m: ek(0, by, 0, ...bas) });
      if (!['maske', 'fotr', 'noel', 'silindir'].includes(f.sapka)) { const s = sacTuru(n); l.push({ a: P(K, s), m: ek(0, by, 0, ...bas), r: r(s === 'sapka' || s === 'bere' ? karis(GOVDE[(n + 5) % GOVDE.length], 0x101010, 0.12) : sacRengi(n)), p: 0.3 }); }
    }
    if (f.sapka) l.push({ a: P(K, f.sapka), m: ek(0, by + (F && f.sapka !== 'maske' ? 0.1 : 0), F ? 0.06 : 0, ...bas), k: f.sapka === 'tac' ? 0.8 : 0, p: f.sapka === 'tac' ? 0.8 : 0.35 });
  }
  const mz = f.mezar ?? 0; if (mz > 0.01) l.push({ a: P(K, 'mezar'), m: yerlestir(f.p[0], f.p[1] - (1 - mz) * 0.95, f.p[2], 0, (f.ry ?? 0) + 0.12 * (n % 2 ? 1 : -1), 0, o), p: 0.15 });
  if (f.ad) etiket(K, l, `ad${f.no ?? n}`, f, [f.p[0], f.p[1] + (f.ey ?? 0.12) * o, f.p[2] + (f.ez ?? 0.56) * o], f.eo ?? 1.16, f.egim ?? 0, f.uzak);
}
/** Ad levhası; altta isteğe bağlı küçük yazı. */
export function etiket(K, l, slot, { ad, alt = '', altR = '#ffd23f', vurgu = false, gri = 0, cizik = false, punto = 58 }, p, en, egim = 0, goz = null) {
  if (goz) { const u = 0.3; p = p.map((v, i) => v + (goz[i] - v) * u); en *= 1 - u; } // ekranda aynı yerde kalır ama öndekilerin arkasına düşmez
  const d = K.yazi(slot, `${ad}|${alt}|${altR}|${vurgu}|${gri > 0.5}|${cizik}`, 288, 144, (g, w) => {
    g.globalAlpha = gri > 0.5 ? 0.72 : 1; kutucuk(g, 4, 6, w - 8, 72, 22, vurgu ? '#ffd23f' : '#14161bf0'); g.fillStyle = vurgu ? '#14161b' : '#ffffff'; sigan(g, ad, w / 2, 43, w - 30, 72, punto, { enAz: 24 }); if (cizik) { g.fillStyle = '#ff7a66'; g.fillRect(28, 42, w - 56, 6); }
    if (alt) { g.font = `800 40px ${YAZI}`; const q = Math.min(w - 8, g.measureText(alt).width + 34); kutucuk(g, (w - q) / 2, 82, q, 54, 18, altR); g.fillStyle = '#14161b'; sigan(g, alt, w / 2, 110, q - 16, 50, 40, { enAz: 20 }); }
  });
  l.push({ a: birim.levha(K), m: yerlestir(p[0], p[1], p[2], -egim, 0, 0, [en / 2, en / 4, 1]), d, dm: 2, i: 0.55, g: false, p: 0 });
}
/** Kalın çerçeveli yazılı levha (tabela, ekran, kart yüzü). M: merkezinin duruşu; en, boy dünya birimi. */
export function tabela(K, l, slot, anahtar, M, en, boy, { px = 200, cerceve = 0x7a431f, kalin = 0.12, isi = 0.35, parlak = 0.25 }, ciz) {
  const d = K.yazi(slot, anahtar, Math.round(en * px), Math.round(boy * px), ciz); l.push({ a: K.ag(`cer${en.toFixed(2)}x${boy.toFixed(2)}`, () => sekil().kutu(0, 0, 0, en + 0.16, boy + 0.16, kalin, 0.05, 0xffffff).bitir()), m: M, r: cerceve, p: 0.5 }, { a: birim.levha(K), m: carp4(M, yerlestir(0, 0, kalin / 2 + 0.004, 0, 0, 0, [en / 2, boy / 2, 1])), d, i: isi, g: false, p: parlak });
}
/** Yukarıdan inen ışık hüzmesi ve yerdeki halka. */
export function huzme(K, l, p, guc, renk = 0xffe08a, r = 0.62) { if (guc < 0.02) return; l.push({ a: birim.huni(K), m: yerlestir(p[0], p[1], p[2], 0, 0, 0, [r, 4.2, r]), r: renk, s: 0.17 * guc, i: 1, g: false }, { a: birim.simit(K), m: yerlestir(p[0], p[1] + 0.03, p[2], 0, 0, 0, r * (0.95 + Math.sin(K.t * 4) * 0.03)), r: renk, i: 0.9 * guc, g: false }); }
/** Konfeti: t saniyedir yağıyor; merkez çevresinde sürekli döner. */
export function konfeti(K, l, t, [x, y, z], en = 3, adet = 46) {
  if (t < 0 || K.az) return; const R = [0xd8402f, 0xffd23f, 0x3fb37a, 0x4f8fe8, 0xf07bb0, 0xffffff]; const a = K.ag('pul', () => sekil().kutu(0, 0, 0, 0.13, 0.08, 0.012, 0, 0xffffff).bitir());
  for (let i = 0; i < adet; i++) { const h = 0.28 + ((i * 37) % 19) / 60; const u = t * h - ((i * 53) % 29) / 29; if (u < 0) continue; const w = u % 1; l.push({ a, m: yerlestir(x + (((i * 71) % 97) / 48.5 - 1) * en + Math.sin(K.t * 2 + i) * 0.16, y + 2.6 - w * 3.6, z + (((i * 43) % 31) / 15.5 - 1) * en * 0.5, K.t * 3 + i, K.t * 2.3 + i * 2, i), r: R[i % 6], i: 0.25, g: false }); }
}
