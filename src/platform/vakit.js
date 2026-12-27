// Garaj — vakit ölçümü: uygulama ekrandayken geçen süre, açık olan oyuna yazılır (vakit/{üye}/{yer}).
import { degistir, lobiOyunu } from './bulut.js';
import { aktifUye } from './online.js';
import { coinVerisi, simdi } from './coin.js';
import { oyunAdlari } from './garajda.js';
import { botMasaOyunu } from './bot.js';
import { vakitYeri, eklenecek } from './vakit-mantik.js';

const ON = 'garaj-vakit-'; const DURGUN = 5 * 60_000; const ADIM = 15_000; const ZAMAN = { '.sv': 'timestamp' };
let son = 0; let yer = null; let dokunus = 0; let bekle = 0; let yolda = false;
const oku = (u) => { try { return JSON.parse(localStorage.getItem(ON + u)) ?? {}; } catch { return {}; } };
const sakla = (u, v) => { try { localStorage.setItem(ON + u, JSON.stringify(v)); } catch { /* gizli sekme: yazılamayan süre kaybolur */ } };
const neredeyim = () => vakitYeri(location.hash, { veri: coinVerisi(), adlar: oyunAdlari(), bot: botMasaOyunu, odaOyunu: lobiOyunu() });

/** Son bakıştan beri geçen süreyi önceki sayfanın hanesine ekler. Ekran kapalıyken ve 5 dakika dokunulmayınca sayılmaz. */
function isle() {
  const n = performance.now(); const gecen = n - son; const onceki = yer; son = n; const u = aktifUye()?.id; yer = neredeyim();
  if (!u || !onceki || document.visibilityState === 'hidden' || n - dokunus > DURGUN || gecen <= 0) return; const v = oku(u); v[onceki] = (v[onceki] ?? 0) + Math.min(gecen, ADIM * 2) / 1000; sakla(u, v);
}
/** Bekleyen süreyi buluta yazar; yazılamayan telefonda kalır, sonra yeniden denenir. */
export async function vakitGonder(enAz = 20) {
  const u = aktifUye()?.id; if (!u || yolda || performance.now() < bekle) return; yolda = true;
  try {
    for (const [k, s] of Object.entries(oku(u))) {
      if (s < enAz) continue; let n = 0; await degistir(`vakit/${u}/${k}`, (e) => { n = eklenecek(s, e, simdi()); return n ? { s: (e?.s ?? 0) + n, z: ZAMAN } : undefined; });
      if (n) { const v = oku(u); v[k] = Math.max(0, (v[k] ?? 0) - n); sakla(u, v); }
    }
  } catch { bekle = performance.now() + 5 * 60_000; } finally { yolda = false; }
}
export function vakitBaslat() {
  son = dokunus = performance.now(); yer = neredeyim(); const dokun = () => { dokunus = performance.now(); }; for (const o of ['pointerdown', 'keydown', 'wheel', 'touchmove']) window.addEventListener(o, dokun, { passive: true, capture: true });
  setInterval(isle, ADIM); setInterval(() => vakitGonder(), 60_000); window.addEventListener('hashchange', () => { isle(); vakitGonder(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { const n = performance.now(); const u = aktifUye()?.id; if (u && yer && n - dokunus < DURGUN) { const v = oku(u); v[yer] = (v[yer] ?? 0) + Math.min(n - son, ADIM * 2) / 1000; sakla(u, v); } son = n; vakitGonder(); } else { son = dokunus = performance.now(); } });
}
