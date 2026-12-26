// Garaj 3B — tam ekran oyun masası. Sayfadaki [data-t3] öğelerinin tam yerine 3B taş çizer; dokunma, odak ve ekran okuyucu sayfada kalır.
// data-hareket ve data-olay bir hareketi başlatır. data-kaynak ilk yer, data-yer hedef, data-cikis ayrılma biçimidir.
// Öğe özellikleri: data-t3 tür, data-k hareketi izleyen ad, data-z yükseklik (px), data-e eğim (derece), data-g gecikme (ms), data-yuv yuvarlak, data-don türü değişince döner, data-canli yerinde oynar.
import { motorKur } from '../uc/motor.js';
import { sekil, levhaModeli } from '../uc/sekil.js';
import { yerlestir, pencere } from '../uc/matris.js';
import { uyanik } from '../uc/sahne.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { tasOdasi } from './tas-oda.js';
import { tasPozu, tasYolu, tasOlayi, tusCokmesi, carkPozu } from './tas-hareket.js';

/** tür: [taş rengi, yazı rengi, kalınlık, parlaklık, ışıma] */
export const TAS_TURU = {
  ahsap: [0xf0d3a0, '#2b1a0d', 18, 0.35, 0], bos: [0x5a371d, '#f0dcb4', 9, 0.2, 0], sirada: [0x9a6636, '#fff3d6', 13, 0.3, 0], dogru: [0x117049, '#ffffff', 22, 0.45, 0.04], yer: [0xf07018, '#2b1a0d', 20, 0.45, 0.04], yok: [0x434856, '#d5d9e4', 10, 0.25, 0], ipucu: [0x754428, '#ffdfa6', 13, 0.3, 0],
  vurgu: [0xffb224, '#1d140a', 24, 0.5, 0.03], kirmizi: [0xd6452e, '#ffffff', 20, 0.45, 0.03], mavi: [0x185876, '#ffffff', 18, 0.4, 0.02], tus: [0xfaf0da, '#2b1a0d', 14, 0.35, 0], soluk: [0x45403c, '#fff5de', 8, 0.2, 0],
  pano: [0x51301a, '#ffffff', 16, 0.3, 0], yazitahta: [0x20352f, '#ffd23f', 14, 0.12, 0], istaka: [0x7c4522, '#ffffff', 22, 0.45, 0],
};
const UZAK = 1150; const PI = Math.PI; const yumusat = (u) => u * u * (3 - 2 * u); const sinirla = (u) => Math.max(0, Math.min(1, u));
/** Taşın dönüşü: u 0–1. Yarı yolda yeni yüz görünür. */
export const cevirme = (u) => { const a = yumusat(sinirla(u)) * PI; return { aci: a < PI / 2 ? a : a - PI, yeni: a >= PI / 2 }; };
/** Rengi kısar: arka plan taşların önüne geçmesin. */
export const kis = (r, k) => [16, 8, 0].reduce((t, b) => t | (Math.round((r >> b & 255) * k) << b), 0);
/** Arkadaki garajın ölçeği, zemini ve uzaklığı; dikey ve yatay ekrana göre. */
export const odaYeri = (W, H) => { const k = 1.6; const s = Math.max((k * W) / 9, (k * H) / 12.6); return { s, y: -H / 2 - k * H * 0.37, z: -200 }; };

// Yüz ve etek aynı ağda. Pah boyunca iki farklı normal ve koyu bir alt şerit var.
export function tasModeli(yuvarlak) {
  const s = sekil(); const n = yuvarlak ? 32 : 16;
  const nokta = (j, k, z) => {
    const a = 2 * PI * j / n; const b = PI / 2 * Math.floor(j / 4); const t = b + j % 4 * PI / 6;
    const x = yuvarlak ? Math.cos(a) : Math.cos(t); const y = yuvarlak ? Math.sin(a) : Math.sin(t);
    const r = yuvarlak ? k : k - .34;
    return [r * x + (yuvarlak ? 0 : Math.sign(Math.cos(b + .7)) * .34), r * y + (yuvarlak ? 0 : Math.sign(Math.sin(b + .7)) * .34), z, x, y];
  };
  const hat = [[.452, -.5, -.75, .54], [.5, -.32, -.1, .62], [.5, .24, .14, .56], [.451, .47, .72, .93], [.431, .5, 1, 1]];
  const ekle = (j, i) => {
    const [k, z, nz, c] = hat[i]; const [x, y, , a, b] = nokta(j, k, z); const d = Math.sqrt(1 - nz * nz);
    s.v.push(x, y, z, a * d, b * d, nz, c, c, c, 0);
  };
  for (let j = 0; j < n; j++) {
    const h = (j + 1) % n;
    for (let i = 0; i < 4; i++) { ekle(j, i); ekle(h, i); ekle(h, i + 1); ekle(j, i); ekle(h, i + 1); ekle(j, i + 1); }
    ekle(j, 4); ekle(h, 4); s.v.push(0, 0, .5, 0, 0, 1, 1, 1, 1, 0);
  }
  return s.bitir();
}

function tasKur(el, m) {
  const tercih = window.matchMedia?.('(prefers-reduced-motion: reduce)'); let az = !!tercih?.matches;
  const aglar = new Map(); const yazilar = new Map(); let izler = new Map(); let cikan = [];
  let kok = null; let kapali = false; let tepki = ''; let tepkiAni = 0; let sonOlay; let dur = 0; let bekle; let sonKare;
  const K = { t: 0, ag(ad, f) { if (!aglar.has(ad)) aglar.set(ad, m.ag(f())); return aglar.get(ad); } };
  const levha = () => K.ag('levha', levhaModeli);
  const yaziBas = (y) => {
    const g = y.c.getContext('2d'); const f = '800 92px Manrope,sans-serif'; g.font = f;
    y.c.width = Math.max(128, Math.min(1024, Math.ceil(g.measureText(y.metin).width + 24))); y.c.height = 128;
    g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = y.renk === '#2b1a0d' ? '#fff2cb' : '#301d19'; g.fillText(y.metin, y.c.width / 2, 72);
    g.fillStyle = y.renk; g.fillText(y.metin, y.c.width / 2, 68); y.d = m.doku(y.c, y.d);
  };
  const yazi = (metin, renk) => {
    const k = renk + metin; let y = yazilar.get(k);
    if (!y) {
      if (yazilar.size >= 160) { const ilk = yazilar.keys().next().value; y = yazilar.get(ilk); yazilar.delete(ilk); }
      y = { ...y, metin, renk, c: y?.c ?? document.createElement('canvas') }; yaziBas(y); yazilar.set(k, y);
    }
    return y;
  };
  const golge = document.createElement('canvas'); golge.width = golge.height = 64;
  const g = golge.getContext('2d'); const sis = g.createRadialGradient(32, 32, 8, 32, 32, 32);
  sis.addColorStop(0, '#130b09c9'); sis.addColorStop(1, '#130b0900'); g.fillStyle = sis; g.fillRect(0, 0, 64, 64);
  const leke = m.doku(golge);
  const damar = document.createElement('canvas'); damar.width = damar.height = 256;
  const firca = damar.getContext('2d');
  for (let j = 0; j < 72; j++) {
    firca.strokeStyle = j % 3 ? '#6e31091a' : '#ffedcd24'; firca.lineWidth = 1 + j % 3; firca.beginPath();
    for (let x = 0; x <= 256; x += 4) firca.lineTo(x, j * 4 + 3 * Math.sin(x / 38 + j / 6) + Math.sin(x / 12 + j));
    firca.stroke();
  }
  const ahsap = m.doku(damar);
  const oda = (l, W, H, n) => {
    const { s, y, z } = odaYeri(W, H); const G = yerlestir(W / 2, y, z, 0, 0, 0, s); const o = [];
    const isik = tasOdasi(K, o, az ? '' : tepki, n - tepkiAni);
    for (const x of o) l.push({ ...x, m: carp4(G, x.m), r: kis(x.r ?? 0xffffff, x.g === false ? .73 : .58) });
    return isik;
  };
  // Klavye gibi birlikte kalkan gruplar çıkış boyunca tek bir levha kullanır.
  let grup; let grupDoku;
  function birlikte(l, n) {
    const sol = Math.min(...l.map((o) => o.x - o.w / 2)); const ust = Math.max(...l.map((o) => o.y + o.h / 2));
    const w = Math.ceil(Math.max(...l.map((o) => o.x + o.w / 2)) - sol);
    const h = Math.ceil(ust - Math.min(...l.map((o) => o.y - o.h / 2)));
    if (!w || !h) return;
    const c = document.createElement('canvas'); const oran = Math.min(2, 1024 / Math.max(w, h));
    c.width = Math.ceil(w * oran); c.height = Math.ceil(h * oran); const g = c.getContext('2d');
    g.scale(oran, oran); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const o of l) {
      const [renk, yaziR] = TAS_TURU[o.tur] ?? TAS_TURU.ahsap;
      const x = o.x - sol; const y = ust - o.y;
      g.fillStyle = '#' + renk.toString(16).padStart(6, '0'); g.beginPath();
      if (g.roundRect) g.roundRect(x - o.w / 2, y - o.h / 2, o.w, o.h, 6);
      else g.rect(x - o.w / 2, y - o.h / 2, o.w, o.h);
      g.fill(); g.fillStyle = yaziR; g.font = `800 ${o.punto}px Manrope,sans-serif`; g.fillText(o.metin, x, y, o.w);
    }
    grupDoku = m.doku(c, grupDoku); grup = { x: sol + w / 2, y: ust - h / 2, w, h, bas: n };
  }
  const olc = (x, c) => {
    const r = x.getBoundingClientRect();
    return { x: r.left - c.left + r.width / 2, y: c.top - r.top - r.height / 2, w: r.width, h: r.height };
  };
  const konum = (o, n) => {
    const yol = tasYolu(o.birles ? (n - o.yola) * 2 : n - o.yola, o.dx, o.dy, az);
    return { ...yol, x: o.x + yol.x, y: o.y + yol.y };
  };
  const tepkiVer = (ad) => { if (!kapali && !az) { tepki = ad; tepkiAni = performance.now(); hareket(1050); } };
  const hareket = (ms) => { dur = Math.max(dur, performance.now() + (az ? 0 : ms)); u.uyan(0); };
  let en; let boy; let yon = 0; let once = 0; let salin = -1000;
  const cark = (n) => carkPozu(once, yon, n - salin, az);
  function ciz(n) {
    if (!kok || kapali) return;
    const W = el.clientWidth || 2; const H = el.clientHeight || 2; const c = el.getBoundingClientRect();
    const dt = sinirla((n - (sonKare ?? n)) / 120) * .12; sonKare = n;
    if (!az) K.t += dt;
    const l = []; const isik = oda(l, W, H, n); const goz = [W / 2, -H / 2, UZAK];
    const degisti = W !== en || H !== boy; en = W; boy = H;
    const donus = cark(n); let izSayisi = 0; let parca = 0;
    cikan = cikan.filter((o) => !az && n < o.bas + 220);
    for (const o of [...izler.values(), ...cikan]) {
      if (o.el) {
        Object.assign(o, olc(o.el, c));
        if (degisti) {
          o.dx = o.dy = 0; o.punto = parseFloat(getComputedStyle(o.el).fontSize) || 20;
        }
      }
      const { w, h, ad } = o; if (!w || !h || o.y - h > 40 || o.y + h < -H - 40) continue;
      const ms = n - o.bas; const p = tasPozu(ad, ms, az, o.dalga); const yol = konum(o, n);
      if (o.birles) { p.y = 0; p.boy = 1 - yumusat(sinirla((ms - 110) / 110)); }
      if (o.retAni && n - o.retAni < 430) { const ret = tasPozu('ret', n - o.retAni, az); p.x += ret.x; p.rz += ret.rz; }
      if (o.cark || Number.isFinite(o.aci)) {
        p.rx += donus.rx; yol.ry += donus.ry;
        if (!o.cark) p.z += 6 * Math.cos(o.aci - donus.a);
        if (!az && o.buyume) {
          const t = sinirla((n - o.buyume) / 360); const v = 1 - yumusat(t * 1.4) - .11 * Math.sin(PI * t);
          p.boy *= 1 + (o.buyuk ? -.26 : .29) * v; p.z += (o.buyuk ? -16 : 16) * v;
        }
      }
      if (p.boy < .01) continue;
      let { tur, metin } = p.eski && o.onceki ? o.onceki : o;
      if (o.ara && !az && ms > (ad === 'ac' ? 220 : 0) && ms < 470) tur = o.ara;
      if (!az && ad === 'makara' && ms < 820) metin = String(100 + (Number(metin) + Math.floor(4 * (1 - sinirla(ms / 820)) ** 2 + .5) * 173 - 100) % 900);
      if (!az && ad === 'ac' && ms >= 380) {
        const v = Math.sin(PI * sinirla((ms - 380) / 340));
        if (tur === 'dogru') p.isik += .57 * v;
        if (tur === 'yer' || tur === 'kirmizi') p.rz += .11 * v * Math.sin(ms / 31);
      }
      const [renk, yaziR, kalin, parlak, i] = TAS_TURU[tur] ?? TAS_TURU.ahsap;
      const bas = tusCokmesi(n - o.birak, o.basili, az); const ez = p.ez + yol.ez + .05 * bas;
      const rx = p.rx + yol.rx + .18 * bas; const yuk = yol.z + p.z + (o.cark ? 0 : Math.abs(Math.sin(rx)) * h * .5);
      const z = o.z + yuk - 8 * bas + (o.canli && !az ? 2 * Math.sin(4 * K.t) : 0);
      if (ad === 'dagil' && !o.birles) p.x += (o.x - W / 2) * .36 * Math.min(1, ms / 220) ** 2;
      const x = yol.x + p.x; const y = yol.y + p.y - 3 * bas;
      // Ön yüzün merkezini perspektiften geri taşı: kenardaki tuş da DOM kutusuna oturur.
      const k = 1 - (z + kalin / 2) / UZAK; const b = k * p.boy;
      const M = yerlestir(goz[0] + (x - goz[0]) * k, goz[1] + (y - goz[1]) * k, z, rx, yol.ry, p.rz - o.egim * PI / 180, [b * (1 + ez * .5), b * (1 - ez), 1]);
      if (yuk > 2 && izSayisi++ < 6) {
        const r = .62 + Math.min(.44, yuk / 140);
        l.push({ a: levha(), m: yerlestir(x + 3, yol.y - 5 - yuk * .09, o.z + 1, 0, 0, 0, [w * r, h * r, 1]), d: leke, dm: 2, s: .72 - r * .3, g: false });
      }
      const metal = tur === 'vurgu' || tur === 'yok'; const mine = ['mavi', 'yer', 'dogru', 'kirmizi'].includes(tur);
      l.push({ a: K.ag(o.yuv ? 'disk' : 'tas', () => tasModeli(o.yuv)), m: carp4(M, yerlestir(0, 0, 0, 0, 0, 0, [w, h, kalin])), r: renk,
        d: ['pano', 'ahsap', 'istaka', 'bos'].includes(tur) ? ahsap : undefined, p: metal ? .69 : mine ? .58 : tur === 'tus' ? .42 : parlak * .65, k: metal ? .32 : 0, i: i + p.isik });
      if (o.yuv && o.tur === 'yazitahta') {
        const halka = K.ag('pirinc', () => sekil().simit(0, 0, 0, .488, .006, 0xf3ad4e).simit(0, 0, 0, .374, .003, 0xffd282).bitir());
        l.push({ a: halka, m: carp4(M, yerlestir(0, 0, kalin / 2 + .4, 0, 0, 0, [w, h, w])), k: .38, p: .58 });
      }
      if (metin) {
        const t = yazi(metin, yaziR); const f = Math.min(o.punto / 92, w * .98 / t.c.width, h / 110);
        l.push({ a: levha(), m: carp4(M, yerlestir(0, 0, kalin / 2 + .55, 0, 0, 0, [f * t.c.width / 2, f * 64, 1])), d: t.d, dm: 2, p: 0, i: .18, g: false });
      }
      const a = p.kivilcim;
      if (a > 0 && a < 1 && parca++ < 6) {
        const r = Math.min(w, h) * (.44 + .55 * a);
        l.push({ a: K.ag('kivilcim', () => { const s = sekil(); for (let j = 0; j < 9; j++) { const q = 2 * PI * j / 9; s.cubuk([.82 * Math.cos(q), .82 * Math.sin(q), 0], [Math.cos(q), Math.sin(q), 0], .035, 0xffd456, 4); } return s.bitir(); }),
          m: yerlestir(x, y - 15 * a * a, z + 18, 0, 0, a, r), i: 1, s: 1 - a, g: false });
      }
    }
    if (grup && !az && n < grup.bas + 210) {
      const t = yumusat((n - grup.bas) / 210);
      l.push({ a: levha(), m: yerlestir(grup.x, grup.y - t * 42, -12, -.48 * t, 0, 0, [grup.w / 2, grup.h * (.5 - .18 * t), 1]), d: grupDoku, dm: 2, s: 1 - t, g: false });
    }
    m.ciz({ ...isik, gun: [-.45, .75, 1.1], gunR: [1.5, 1.36, 1.14], zemin: 0x2b1a14, goz, pv: pencere([0, W, -H, 0], goz, 120, 5200), golge: { m: [W / 2, -H / 2, -30], r: Math.hypot(W, H) / 2 + 30 }, sis: [0x17100c, .8, 90, 430], l });
    if (n < dur && !az) u.uyan(0);
  }
  const u = uyanik(el, (n) => { try { ciz(n); } catch { kapat(); } });
  document.fonts?.ready?.then(() => { if (!kapali) try { yazilar.forEach(yaziBas); hareket(0); } catch { kapat(); } });
  const tut = (k, id) => {
    const o = izler.get(k); if (!o || o.el.disabled) return;
    o.basili = id; hareket(0);
  };
  const bas = (e) => tut(e.target.closest?.('button[data-k]')?.dataset.k, 'p' + e.pointerId);
  const birak = (e) => {
    for (const o of izler.values()) if (o.basili && (!e || o.basili === 'p' + e.pointerId || o.basili === e.code)) {
      o.basili = false; o.birak = performance.now(); hareket(270);
    }
  };
  const tus = (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('input,textarea,select')) return;
    tut(e.key === 'Enter' ? 'kgir' : e.key === 'Backspace' ? 'ksil' : 'k' + e.key.toLocaleLowerCase('tr'), e.code);
  };
  const kay = () => hareket(0);
  const azalt = () => { az = tercih.matches; if (az) { dur = 0; tepki = ''; for (const o of izler.values()) { o.ad = ''; o.dx = o.dy = 0; o.retAni = o.buyume = 0; } } kay(); };
  const ayril = () => { kok?.removeEventListener('pointerdown', bas, true); kok?.removeEventListener('scroll', kay, true); kok?.classList.remove('to-3b'); };
  const dinle = (ad) => {
    for (const olay of ['pointerup', 'pointercancel', 'keyup']) window[ad](olay, birak, true);
    window[ad]('keydown', tus, true); window[ad]('blur', odak); tercih?.[ad]?.('change', azalt);
  };
  const odak = () => birak();
  dinle('addEventListener');
  function kapat() {
    if (kapali) return; kapali = true; ayril(); dinle('removeEventListener'); clearTimeout(bekle);
    kok = null; izler.clear(); cikan = []; aglar.clear(); yazilar.clear(); K.fig = null; u.kapat(); el.remove(); m.kapat();
  }
  function bagla(yeni, canli = 5000) {
    if (!yeni || kapali) return;
    const ilk = !kok;
    if (kok !== yeni) { ayril(); kok = yeni; kok.addEventListener('pointerdown', bas, true); kok.addEventListener('scroll', kay, true); }
    if (el.parentNode !== kok) kok.prepend(el); kok.classList.add('to-3b');
    const c = el.getBoundingClientRect(); const n = performance.now(); const simdi = new Map(); const birlesen = new Map();
    const hedef = Number(kok.querySelector('[data-yon]')?.dataset.yon ?? 0);
    if (hedef !== yon) { once = ilk ? hedef : cark(n).a; yon = hedef; salin = n; hareket(640); }
    const olay = kok.dataset.tepki;
    if (tasOlayi(sonOlay, olay, ilk, az)) tepkiVer(olay.split('-')[0]);
    sonOlay = olay;
    for (const x of kok.querySelectorAll('[data-t3]')) {
      const v = x.dataset; const k = v.k ?? `s${simdi.size}`; const eski = izler.get(k);
      const o = { dx: 0, dy: 0, yola: 0, bas: 0, birak: -1e6, ...eski, ...olc(x, c), el: x, k, tur: v.t3,
        metin: 'yazisiz' in v ? '' : (v.y ?? x.textContent).trim(), z: Number(v.z ?? 0), egim: Number(v.e ?? 0),
        yuv: 'yuv' in v, canli: 'canli' in v, punto: parseFloat(getComputedStyle(x).fontSize) || 20,
        olay: v.olay ?? v.hareket, cikis: v.cikis ?? 'uc', yer: v.yer, aci: Number(v.aci), cark: 'yon' in v, ara: v.ara, turNo: v.tur, ret: v.ret, dalga: Number(v.dalga ?? 0), buyuk: 'buyuk' in v };
      const tekrar = v.hareket === 'dagit' && (eski || izler.has('istaka') || izler.has('hedef' + kok.dataset.soruNo));
      const yeniOlay = !tekrar && tasOlayi(eski?.olay, o.olay, ilk, az) && (v.hareket !== 'domino' || eski?.turNo !== v.tur);
      if (tasOlayi(eski?.ret, o.ret, ilk, az)) { o.retAni = n; hareket(450); }
      if (eski && eski.buyuk !== o.buyuk) { o.buyume = n; hareket(380); }
      if (eski?.ad === 'ucus' && v.hareket === 'domino') {
        if (!az && eski.turNo === o.turNo) {
          const a = konum(eski, n);
          cikan.push({ ...eski, el: null, k: 'sil-' + k, ad: 'uc', bas: n, x: a.x, y: a.y, dx: 0, dy: 0 });
        }
        o.dx = o.dy = 0;
      }
      const don = !az && eski && 'don' in v && eski.tur !== o.tur;
      let kaynak = eski; let gec = 0;
      if (eski && eski.yer !== o.yer) o.ad = '';
      if (yeniOlay || don || (!tekrar && !ilk && !eski && !az && !('sabit' in v))) {
        o.ad = yeniOlay ? v.hareket : don ? 'ac' : 'dog';
        gec = Number(v.g ?? 0); o.onceki = eski ? { tur: eski.tur, metin: eski.metin || o.metin } : null;
        if (v.kaynak) kaynak = izler.get(v.kaynak);
        if (o.ad === 'dagit' && !eski) kaynak = { x: c.width / 2 + 16 * Math.sin(gec), y: o.y + 48 };
        if (v.birles && !izler.has(k)) {
          const ikili = v.birles.split(',').map((a) => izler.get(a));
          if (ikili.every(Boolean)) {
            const [a, b] = ikili.map((e) => konum(e, n)); kaynak = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
            for (const e of ikili) birlesen.set(e.k, kaynak);
            gec = 165;
          }
        }
        o.bas = n + gec;
        const sure = { bildi: 980 + o.dalga, ac: 740, domino: 460, makara: 840, dus: 540, dagit: 460, pas: 450, patla: 540 };
        hareket(gec + (sure[o.ad] ?? 320));
      } else if (eski && eski.olay !== o.olay) o.ad = '';
      if (!az && kaynak && (kaynak !== eski || eski.yer !== o.yer)) {
        const a = kaynak.el ? konum(kaynak, n) : kaynak;
        o.dx = a.x - o.x; o.dy = a.y - o.y; o.yola = n + gec; hareket(gec + 470);
      }
      simdi.set(k, o);
    }
    cikan = cikan.filter((o) => !simdi.has(o.k) && !(o.k.startsWith('sil-') && simdi.get(o.k.slice(4))?.ad === 'ucus') && o.bas + 220 > n);
    if (!az) for (const e of izler.values()) if (!simdi.has(e.k) && e.tur !== 'bos' && e.metin) {
      const a = konum(e, n); const b = birlesen.get(e.k) ?? a;
      cikan.push({ ...e, el: null, ad: birlesen.has(e.k) ? 'dagil' : e.cikis, bas: n, basili: false, x: b.x, y: b.y,
        dx: a.x - b.x, dy: a.y - b.y, yola: n, birles: birlesen.has(e.k) });
    }
    if (cikan.filter((o) => !o.birles).length > 7) { birlikte(cikan.filter((o) => !o.birles), n); cikan = cikan.filter((o) => o.birles); }
    if (cikan.length || grup?.bas === n) hareket(240);
    izler = simdi; hareket(0);
    clearTimeout(bekle);
    const bos = () => {
      if (kapali || az || document.hidden || performance.now() > n + canli) return;
      if (performance.now() > dur) u.uyan(0);
      bekle = setTimeout(bos, 85);
    };
    if (!az) bekle = setTimeout(bos, 85);
  }
  return { el, bagla(...args) { try { bagla(...args); } catch { kapat(); } }, tepkiVer, kapat };
}

export function tasSahnesi() {
  const el = document.createElement('canvas'); el.className = 'to-tuval'; el.setAttribute('aria-hidden', 'true'); let m;
  try { m = motorKur(el); if (m) return tasKur(el, m); } catch { m?.kapat(); }
  return { el: null, bagla() {}, tepkiVer() {}, kapat() {} };
}

/** Türkçe harf klavyesi; ek: harf → tür. Son sırada sil ve gönder. */
const SIRALAR = ['ertyuıopğü', 'asdfghjklşi', '>zcvbnmöç<']; const Q_KLAVYE = ['qwertyuıopğü', 'asdfghjklşi', '>zxcvbnmöç<'];
export const tasKlavye = (ek = () => 'tus', { gonder = 'Gir', tam = false } = {}) => `<div class="to-klavye ${tam ? 'tam' : ''}" role="group" aria-label="Klavye">${(tam ? Q_KLAVYE : SIRALAR).map((s) => `<div>${[...s].map((h) => (h === '<' ? '<button class="genis" data-t3="mavi" data-k="ksil" data-sabit data-sil data-y="Sil" aria-label="Son harfi sil">Sil</button>' : h === '>' ? `<button class="genis" data-t3="vurgu" data-k="kgir" data-sabit data-gir>${gonder}</button>` : `<button data-t3="${ek(h)}" data-k="k${h}" data-sabit data-harf="${h}">${h.toLocaleUpperCase('tr')}</button>`)).join('')}</div>`).join('')}</div>`;
/** Üst çubuk: geri, ad, alt yazı, sağda saat ya da düğme. */
export const tasUst = ({ geri = '#oyunlar', geriAd = 'Oyunlara dön', ad, alt = '', sag = '' }) => `<header class="to-ust">${geri.startsWith('#') ? `<a class="to-geri" href="${geri}" aria-label="${geriAd}">` : `<button class="to-geri" ${geri} aria-label="${geriAd}">`}<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${geri.startsWith('#') ? '</a>' : '</button>'}<div class="to-ad"><b>${ad}</b><span>${alt}</span></div><div class="to-sag">${sag}</div></header>`;
