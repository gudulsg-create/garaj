// Garaj 3B — canlı simgeler. simge3(ad, yedek) yer açar, simgeCanlandir(kok) hepsini tek WebGL bağlamıyla çizer; 3B yoksa yedek çizim kalır.
import { motorKur } from '../uc/motor.js';
import { yerlestir, pencere, uygula } from '../uc/matris.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { GARAJ_ISIK } from '../uc/ortak.js';
import { SIMGELER } from './simge-model.js';

const PX = 288; const GIRIS = 1100; const OYNAMA = 1700;
/** 3B simgenin yeri. ek: 'donuk' yalnız bir kez çizilir, 'surekli' göründükçe döner. */
export const simge3 = (ad, yedek = '', ek = '') => `<span class="s3" data-s3="${ad}" ${ek ? `data-${ek}` : ''} aria-hidden="true">${yedek}</span>`;

export const parcalari = (N, t) => Object.entries(N.diz(t)).filter(([k]) => !N.yok?.includes(k)).flatMap(([k, v]) => (Array.isArray(v) ? v : [v.m ? v : { m: v }]).map((x) => ({ k, ...x })));
/** Modelin orta noktası ve ekrana sığdıran ölçeği. */
export function simgeSigdir(N, ag) {
  const bak = yerlestir(0, 0, 0, N.rx ?? 0, 0); const don = carp4(bak, yerlestir(0, 0, 0, 0, N.ry ?? 0)); const en = [Infinity, Infinity, Infinity]; const cok = [-Infinity, -Infinity, -Infinity];
  for (const x of parcalari(N, 0)) { if (N.ol && !N.ol.includes(x.k)) continue; const v = ag[x.k]; const m = carp4(don, x.m); for (let i = 0; i < v.length; i += 30) { const p = uygula(m, [v[i], v[i + 1], v[i + 2]]); for (let j = 0; j < 3; j++) { en[j] = Math.min(en[j], p[j]); cok[j] = Math.max(cok[j], p[j]); } } }
  const orta = en.map((a, j) => (a + cok[j]) / 2); return { orta: uygula(yerlestir(0, 0, 0, -(N.rx ?? 0), 0), orta), o: 2 / Math.max(cok[0] - en[0], cok[1] - en[1], 0.01) };
}
const yumusak = (u) => 1 - (1 - u) ** 3;

function atolye() {
  const el = document.createElement('canvas'); let m = null; try { m = motorKur(el, [PX, PX], true); } catch { m = null; } if (!m) return null; const hazir = new Map();
  const al = (ad) => { if (!hazir.has(ad)) { const N = SIMGELER[ad]; const v = N.parca(); hazir.set(ad, { N, ...simgeSigdir(N, v), a: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, m.ag(x)])) }); } return hazir.get(ad); };
  return {
    /** t: hareket saati, don: ek dönüş, b: büyüklük */
    ciz(c, ad, t, don, b) {
      const { N, a, orta, o } = al(ad); const k = o * b * (N.b ?? 1); const M = carp4(yerlestir(0, 0, 0, N.rx ?? 0), carp4(yerlestir(0, 0, 0, 0, (N.ry ?? 0) + don), yerlestir(0, 0, 0, 0, 0, 0, k))); const yerel = uygula(yerlestir(0, 0, 0, 0, -(N.ry ?? 0)), orta); const S = carp4(M, yerlestir(-yerel[0], -yerel[1], -yerel[2]));
      const l = parcalari(N, t).map(({ k: ad2, m: y, ...x }) => ({ a: a[ad2], p: 0.62, k: N.k?.[ad2] ?? 0, ...x, m: carp4(S, y) })); const g = [0, 0.35, 7.5]; const w = 1.24;
      m.ciz({ ...GARAJ_ISIK, pv: pencere([-w, w, -w, w], g, 3, 30), goz: g, golge: { m: [0, 0, 0], r: 1.9 }, zemin: 0, l }); const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(el, 0, 0, c.width, c.height);
    },
    kapat: () => m.kapat(),
  };
}

/** kok içindeki simgeleri canlandırır: görünen dönerek gelir, sonra sırayla kısa kısa oynar. Dokunulan hemen döner. */
export function simgeCanlandir(kok) {
  const yerler = [...kok.querySelectorAll('[data-s3]')].filter((e) => SIMGELER[e.dataset.s3]); if (!yerler.length) return () => {}; const at = atolye(); if (!at) return () => {};
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches; let no = 0; let kapandi = false; let sonOynama = performance.now(); let sira = 0;
  const l = yerler.map((e) => { const c = document.createElement('canvas'); c.width = c.height = Math.min(PX, Math.max(64, Math.round((e.clientWidth || 64) * Math.min(3, devicePixelRatio || 1)))); return { e, c, ad: e.dataset.s3, donuk: 'donuk' in e.dataset, surekli: 'surekli' in e.dataset, t: 0, bas: 0, tur: null, gorunur: false, cizildi: false, girdi: false }; });
  const uyan = () => { if (!no && !kapandi) no = requestAnimationFrame(kare); };
  const ciz = (x, don = 0, b = 1) => { at.ciz(x.c, x.ad, x.t, don, b); if (!x.cizildi) { x.cizildi = true; x.e.replaceChildren(x.c); x.e.classList.add('dolu'); } };
  const baslat = (x, tur) => { x.tur = tur; x.bas = performance.now(); x.t0 = x.t; uyan(); };
  function kare(n) {
    no = 0; if (kapandi || document.hidden) return; const kapida = document.body.classList.contains('kapida'); let yeni = 0;
    try {
      for (const x of l) if (x.gorunur && !x.cizildi && yeni++ < 3) ciz(x);
      if (!sakin && !kapida) { let g = l.filter((x) => x.tur === 'giris').length; for (const x of l) if (x.gorunur && x.cizildi && !x.girdi && !x.donuk && g < 3) { x.girdi = true; g++; baslat(x, 'giris'); } }
      for (const x of l) { if (!x.tur) continue; const u = Math.min(1, (n - x.bas) / (x.tur === 'giris' ? GIRIS : OYNAMA)); x.t = x.t0 + Math.max(0, n - x.bas) / 1000; if (x.tur === 'giris') ciz(x, (1 - yumusak(u)) * -2.6, 0.72 + 0.28 * yumusak(u)); else if (x.tur === 'don') ciz(x); else if (x.tur === 'tur') ciz(x, yumusak(u) * Math.PI * 2, 1 + Math.sin(u * Math.PI) * 0.06); else ciz(x, Math.sin(u * Math.PI * 2) * 0.5, 1); if (u >= 1 && x.tur !== 'don') { x.tur = null; if (x.surekli) baslat(x, 'don'); } if (x.tur === 'don' && !x.gorunur) { x.tur = null; x.girdi = false; } }
    } catch { kapat(); return; }
    if (l.some((x) => x.tur || (x.gorunur && (!x.cizildi || (!sakin && !x.girdi && !x.donuk))))) { if (kapida) setTimeout(uyan, 120); else uyan(); }
  }
  const go = new IntersectionObserver((k) => { for (const y of k) { const x = l.find((z) => z.e === y.target); if (x) x.gorunur = y.isIntersecting; } uyan(); }, { rootMargin: '60px' }); l.forEach((x) => go.observe(x.e));
  const saat = sakin ? 0 : setInterval(() => { if (document.hidden || performance.now() - sonOynama < 2300 || l.some((x) => x.tur)) return; const g = l.filter((x) => x.gorunur && x.girdi); if (!g.length) return; sonOynama = performance.now(); baslat(g[sira++ % g.length], 'oyna'); }, 600);
  const dokun = (e) => { const k = e.target.closest?.('a, button'); const x = k && l.find((y) => k.contains(y.e)); if (x && !x.donuk && !sakin && !x.tur) { sonOynama = performance.now(); baslat(x, 'tur'); } }; kok.addEventListener('pointerover', dokun); const gorun = () => uyan(); document.addEventListener('visibilitychange', gorun);
  function kapat() { if (kapandi) return; kapandi = true; cancelAnimationFrame(no); clearInterval(saat); go.disconnect(); kok.removeEventListener('pointerover', dokun); document.removeEventListener('visibilitychange', gorun); at.kapat(); }
  uyan(); return kapat;
}
/** Tek seferlik simgeler (başlık ve kapı): çizer, bağlamı hemen bırakır. */
export function simgeBas(yerler) { const l = yerler.filter(Boolean); if (!l.length) return; const at = atolye(); if (!at) return; try { for (const e of l) { const c = document.createElement('canvas'); c.width = c.height = PX; at.ciz(c, e.dataset.s3, 0, 0, 1); e.replaceChildren(c); e.classList.add('dolu'); } } catch { /* yedek çizim kalır */ } at.kapat(); }
const resimler = new Map(); let resimAt = null; let resimSaat = 0;
/** Simgenin durağan resmi (adres); sık yenilenen ekranlarda kullanılır. 3B yoksa boş. Peş peşe istenen resimler aynı bağlamda çizilir. */
export function simgeResmi(ad) {
  if (resimler.has(ad)) return resimler.get(ad); if (!SIMGELER[ad]) return ''; let u = ''; resimAt ??= atolye();
  if (resimAt) { try { const c = document.createElement('canvas'); c.width = c.height = PX; resimAt.ciz(c, ad, 0, 0, 1); u = c.toDataURL('image/png'); } catch { /* resimsiz kalır */ } clearTimeout(resimSaat); resimSaat = setTimeout(() => { resimAt?.kapat(); resimAt = null; }, 1500); }
  resimler.set(ad, u); return u;
}
