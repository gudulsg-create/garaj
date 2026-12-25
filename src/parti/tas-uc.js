// Garaj 3B — tam ekran oyun masası. Sayfadaki [data-t3] öğelerinin tam yerine 3B taş çizer; dokunma, odak ve ekran okuyucu sayfada kalır.
// Öğe özellikleri: data-t3 tür, data-k hareketi izleyen ad, data-z yükseklik (px), data-e eğim (derece), data-g gecikme (ms), data-yuv yuvarlak, data-don türü değişince döner, data-canli yerinde oynar.
import { motorKur } from '../uc/motor.js';
import { sekil, levhaModeli } from '../uc/sekil.js';
import { yerlestir, pencere } from '../uc/matris.js';
import { uyanik } from '../uc/sahne.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { mekan } from './mekan.js';

/** tür: [taş rengi, yazı rengi, kalınlık, parlaklık, ışıma] */
export const TAS_TURU = {
  ahsap: [0xf0d3a0, '#2b1a0d', 18, 0.35, 0], bos: [0x5a371d, '#f0dcb4', 9, 0.2, 0], sirada: [0x9a6636, '#fff3d6', 13, 0.3, 0], dogru: [0x2f9e6a, '#ffffff', 22, 0.45, 0.04], yer: [0xf07018, '#2b1a0d', 20, 0.45, 0.04], yok: [0x434856, '#d5d9e4', 10, 0.25, 0], ipucu: [0x9a6636, '#d8b585', 13, 0.3, 0],
  vurgu: [0xffb224, '#1d140a', 24, 0.5, 0.03], kirmizi: [0xd6452e, '#ffffff', 20, 0.45, 0.03], mavi: [0x2f7f96, '#ffffff', 18, 0.4, 0.02], tus: [0xfaf0da, '#2b1a0d', 14, 0.35, 0], soluk: [0x6d6a66, '#bdb8ae', 8, 0.2, 0],
  pano: [0x51301a, '#ffffff', 16, 0.3, 0], yazitahta: [0x20352f, '#ffd23f', 14, 0.12, 0], istaka: [0x7c4522, '#ffffff', 22, 0.45, 0],
};
const UZAK = 1150; const PI = Math.PI; const yumusat = (u) => u * u * (3 - 2 * u); const sinirla = (u) => Math.max(0, Math.min(1, u));
/** Taşın dönüşü: u 0–1. Yarı yolda yeni yüz görünür. */
export const cevirme = (u) => { const a = yumusat(sinirla(u)) * PI; return { aci: a < PI / 2 ? a : a - PI, yeni: a >= PI / 2 }; };
/** Rengi kısar: arka plan taşların önüne geçmesin. */
export const kis = (r, k) => [16, 8, 0].reduce((t, b) => t | (Math.round((r >> b & 255) * k) << b), 0);
/** Arkadaki garajın ölçeği, zemini ve uzaklığı; dikey ve yatay ekrana göre. */
export const odaYeri = (W, H) => { const k = 1.6; const s = Math.max((k * W) / 9, (k * H) / 12.6); return { s, y: -H / 2 - k * H * 0.37, z: -200 }; };

export function tasSahnesi() {
  const el = document.createElement('canvas'); el.className = 'to-tuval'; el.setAttribute('aria-hidden', 'true'); let m = null; try { m = motorKur(el); } catch { /* sürücü sorunu: düz görünüm */ }
  if (!m) return { el: null, bagla() {}, kapat() {} };
  const az = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; const aglar = new Map(); const yazilar = new Map(); const izler = new Map(); let ogeler = []; let kok = null; let son = 0; let nesil = 0;
  const K = { t: 0, ag(ad, f) { let a = aglar.get(ad); if (!a) { a = m.ag(f()); aglar.set(ad, a); } return a; } };
  const levha = () => K.ag('levha', levhaModeli);
  const kutu = (w, h, d) => { const [a, b] = [w, h].map((x) => Math.max(4, Math.round(x / 2) * 2)); return K.ag(`k${a}/${b}/${d}`, () => sekil().kutu(0, 0, 0, a, b, d, Math.min(Math.min(a, b) * 0.2, d * 0.48), 0xffffff).bitir()); };
  const disk = () => K.ag('disk', () => sekil().ekle(sekil().torna([[0, -0.5], [0.44, -0.5], [0.5, -0.36], [0.5, 0.36], [0.44, 0.5], [0, 0.5]], 0xffffff, 40).bitir(), yerlestir(0, 0, 0, PI / 2)).bitir());
  /** Yazı dokusu; büyüklüğü sayfadaki punto belirler. */
  const yaziBas = (y) => { const g = y.c.getContext('2d'); const f = `800 92px Manrope,sans-serif`; g.font = f; y.c.width = Math.max(128, Math.min(1024, Math.ceil(g.measureText(y.metin).width + 28))); y.c.height = 128; g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = y.renk; g.fillText(y.metin, y.c.width / 2, 69); y.d = m.doku(y.c, y.d); };
  const yazi = (metin, renk) => { const k = `${renk}${metin}`; let y = yazilar.get(k); if (!y) { y = { metin, renk, c: document.createElement('canvas'), d: undefined }; yaziBas(y); yazilar.set(k, y); } return y; };
  document.fonts?.ready?.then(() => { for (const y of yazilar.values()) try { yaziBas(y); } catch { /* sahne kapanmış */ } });

  const oda = (l, W, H) => {
    const { s, y, z } = odaYeri(W, H); const G = yerlestir(W / 2, y, z, 0, 0, 0, s); const o = []; const isik = mekan(K, o, 'garaj', 1, false, 1.4);
    o.push({ a: K.ag('ustduvar', () => { const q = sekil().kutu(0, 11.2, -3.42, 40, 10.2, 0.3, 0, 0x9a5236).kutu(0, 6.2, -3.1, 40, 0.34, 0.5, 0.04, 0x3f454e); for (const [x, y, w, h, r] of [[-1.7, 8.2, 1.5, 1.1, 0x2f7f86], [0.2, 8.5, 1.2, 1.6, 0xe0a030], [1.9, 8.1, 1.4, 1, 0xb5482f]]) q.kutu(x, y, -3.2, w, h, 0.12, 0.03, 0x3a2414).kutu(x, y, -3.14, w - 0.2, h - 0.2, 0.1, 0.02, 0xf3e6cc).kutu(x, y - h * 0.12, -3.1, w * 0.5, h * 0.36, 0.1, 0.04, r); return q.bitir(); }), m: yerlestir(0, 0, 0), p: 0.15 });
    for (let i = 0; i < 15; i++) o.push({ a: K.ag('ampul', () => sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 8, 12).bitir()), m: yerlestir((i - 7) * 0.55, 7.1 - Math.sin(((i % 5) / 5) * PI) * 0.35, -2.7, 0, 0, 0, 0.08), r: [0xffd98a, 0xff9d7a, 0xa9e0c0][i % 3], i: 0.8 + 0.2 * Math.sin(K.t * 2 + i), g: false, isik: true });
    for (const x of o) l.push({ ...x, m: carp4(G, x.m), r: x.isik || x.g === false ? x.r : kis(x.r ?? 0xffffff, 0.58) }); return isik;
  };
  const u = uyanik(el, (n) => {
    if (!kok) return; const dt = Math.min(0.1, Math.max(0, (n - son) / 1000)); son = n; K.t += az ? 0 : dt; const c = el.getBoundingClientRect(); const W = el.clientWidth || 2; const H = el.clientHeight || 2; const l = []; const isik = oda(l, W, H);
    for (const o of ogeler) {
      const r = o.el.getBoundingClientRect(); if (!r.width || r.bottom < c.top - 40 || r.top > c.bottom + 40) continue; const w = r.width; const h = r.height; const iz = izler.get(o.k); let tur = o.tur; let metin = o.metin; let aci = 0; let boy = 1;
      if (iz && !az) { const g = n - iz.dogus - o.gecikme; if (g < 260) boy = g <= 0 ? 0 : 0.6 + 0.4 * yumusat(g / 260); if (iz.onceki) { const q = cevirme((n - iz.donus - o.gecikme) / 420); aci = q.aci; if (!q.yeni) ({ tur, metin } = iz.onceki); if (n - iz.donus - o.gecikme > 440) iz.onceki = null; } }
      if (boy <= 0) continue; const [renk, yaziR, kalin, p, i] = TAS_TURU[tur] ?? TAS_TURU.ahsap; const basili = o.el.matches(':active') && !o.el.disabled; const hiz = az || !iz ? 1 : 1 - Math.exp(-15 * dt); const z = o.z + (o.canli && !az ? Math.sin(K.t * 4) * 4 : 0) + Math.sin(Math.abs(aci)) * h * 0.5 - (basili ? 9 : 0); let x = r.left - c.left + w / 2; let y = -(r.top - c.top + h / 2); if (iz) { iz.x = iz.x === undefined ? x : iz.x + (x - iz.x) * hiz; iz.y = iz.y === undefined ? y : iz.y + (y - iz.y) * hiz; } const uzak = iz ? Math.hypot(x - iz.x, y - iz.y) : 0; if (iz) { x = iz.x; y = iz.y; }
      const M = yerlestir(x, y, z + Math.min(46, uzak * 0.5), aci, 0, -(o.egim * PI) / 180, boy); l.push(o.yuvarlak ? { a: disk(), m: carp4(M, yerlestir(0, 0, 0, 0, 0, 0, [w, h, kalin])), r: renk, p, i } : { a: kutu(w, h, kalin), m: M, r: renk, p, i });
      if (metin) { const t = yazi(metin, yaziR); const b = (o.punto * (w / (o.el.offsetWidth || w)) * 128) / 92; l.push({ a: levha(), m: carp4(M, yerlestir(0, 0, kalin / 2 + 0.7, 0, 0, 0, [Math.min(w * 0.96, (b * t.c.width) / 128) / 2, b / 2, 1])), d: t.d, dm: 2, p: 0.05, i: i + 0.12, g: false }); }
    }
    const goz = [W / 2, -H / 2, UZAK]; m.ciz({ ...isik, gun: [-0.45, 0.75, 1.1], gunR: [1.5, 1.36, 1.14], zemin: 0x2b1a14, goz, pv: pencere([0, W, -H, 0], goz, 120, 5200), golge: { m: [W / 2, -H / 2, -30], r: Math.hypot(W, H) / 2 + 30 }, sis: [0x17100c, 0.8, 90, 430], l });
  });
  const uyandir = () => u.uyan(700); el.addEventListener('contextmenu', (e) => e.preventDefault());
  return {
    el,
    /** Yeni çizilen sayfaya bağlanır ve taşları yeniden okur. canli: sürekli hareket (sıradaki taş) kaç ms sürsün. */
    bagla(yeni, canli = 12000) {
      if (!yeni) return; if (kok !== yeni) { kok?.removeEventListener('pointerdown', uyandir); kok?.removeEventListener('pointerup', uyandir); kok = yeni; kok.addEventListener('pointerdown', uyandir); kok.addEventListener('pointerup', uyandir); kok.addEventListener('scroll', uyandir, true); } if (el.parentNode !== kok) kok.prepend(el); kok.classList.add('to-3b'); nesil++; const n = performance.now();
      ogeler = [...kok.querySelectorAll('[data-t3]')].map((x, i) => { const v = x.dataset; const o = { el: x, k: v.k ?? `s${i}`, tur: v.t3, metin: 'yazisiz' in v ? '' : (v.y ?? x.textContent).trim(), z: Number(v.z ?? 0), egim: Number(v.e ?? 0), gecikme: Number(v.g ?? 0), yuvarlak: 'yuv' in v, canli: 'canli' in v, don: 'don' in v, punto: parseFloat(getComputedStyle(x).fontSize) || 20 };
        const iz = izler.get(o.k); if (!iz) izler.set(o.k, { tur: o.tur, metin: o.metin, dogus: 'sabit' in v ? -1e9 : n, nesil }); else { if (o.don && iz.tur !== o.tur) { iz.onceki = { tur: iz.tur, metin: iz.metin || o.metin }; iz.donus = n; } iz.tur = o.tur; iz.metin = o.metin; iz.nesil = nesil; } return o; });
      for (const [k, iz] of izler) if (iz.nesil !== nesil) izler.delete(k); u.uyan(canli);
    },
    kapat() { kok?.removeEventListener('pointerdown', uyandir); kok?.removeEventListener('pointerup', uyandir); kok?.classList.remove('to-3b'); kok = null; u.kapat(); m.kapat(); el.remove(); },
  };
}

/** Türkçe harf klavyesi; ek: harf → tür. Son sırada sil ve gönder. */
const SIRALAR = ['ertyuıopğü', 'asdfghjklşi', '<zcvbnmöç>'];
export const tasKlavye = (ek = () => 'tus', { gonder = 'Gir' } = {}) => `<div class="to-klavye" role="group" aria-label="Klavye">${SIRALAR.map((s) => `<div>${[...s].map((h) => (h === '<' ? '<button class="genis" data-t3="mavi" data-k="ksil" data-sabit data-sil data-y="Sil" aria-label="Son harfi sil">Sil</button>' : h === '>' ? `<button class="genis" data-t3="vurgu" data-k="kgir" data-sabit data-gir>${gonder}</button>` : `<button data-t3="${ek(h)}" data-k="k${h}" data-sabit data-harf="${h}">${h.toLocaleUpperCase('tr')}</button>`)).join('')}</div>`).join('')}</div>`;
/** Üst çubuk: geri, ad, alt yazı, sağda saat ya da düğme. */
export const tasUst = ({ geri = '#salon', geriAd = 'Salona dön', ad, alt = '', sag = '' }) => `<header class="to-ust">${geri.startsWith('#') ? `<a class="to-geri" href="${geri}" aria-label="${geriAd}">` : `<button class="to-geri" ${geri} aria-label="${geriAd}">`}<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${geri.startsWith('#') ? '</a>' : '</button>'}<div class="to-ad"><b>${ad}</b><span>${alt}</span></div><div class="to-sag">${sag}</div></header>`;
