// Garaj — Garaj Ligi maç ödülleri. Sonuçları lig.js hesaplar; coini yalnız yönetici yazabildiği için ödeme yöneticinin telefonunda, arka planda yapılır.
import { onlineMumkun, oku } from './bulut.js';
import { aktifUye } from './online.js';
import { coinVerisi, simdi } from './coin.js';
import { ligGunu } from './coin-mantik.js';
import { ligKoprusu, ligBetigi } from './lig.js';

const YAPILAN = 'garaj-lig-odul'; const DAKIKA = 60_000; const SEZON_ARA = 15 * DAKIKA; const EN_UZUN = 2 * DAKIKA;
let sezonlar = null; let okunan = 0; let suruyor = false; let sonDeneme = 0;

/** Görünmeyen çerçevede lig.js'i ödeme için çalıştırır. */
function yatir(u) {
  return new Promise((tamam, olmadi) => {
    const f = document.createElement('iframe'); f.hidden = true; f.title = 'Garaj Ligi ödülleri'; f.setAttribute('aria-hidden', 'true');
    const son = (is) => (x) => { clearTimeout(sure); f.remove(); delete window.garajLigOdul; is(x); }; const sure = setTimeout(() => son(olmadi)(new Error('süre doldu')), EN_UZUN);
    window.garajLigOdul = { ...ligKoprusu(u), tamam: son(tamam), olmadi: son(olmadi) };
    f.srcdoc = `<!DOCTYPE html><html lang="tr" data-is="odul"><head><meta charset="utf-8"><base href="${new URL('.', location.href).href}"></head><body>${ligBetigi()}</body></html>`; document.body.append(f);
  });
}
async function bak() {
  const u = aktifUye(); const d = coinVerisi(); if (suruyor || !u || !d.hazir || d.uyeler[u.id]?.yonetici !== true || document.visibilityState !== 'visible' || Date.now() - sonDeneme < 5 * DAKIKA) return;
  suruyor = true;
  try {
    if (Date.now() - okunan > SEZON_ARA) { sezonlar = await oku('lig/sezon'); okunan = Date.now(); }
    const { no, n } = ligGunu(sezonlar, simdi() - DAKIKA); const is = `${no}/${n}`; if (!n || localStorage.getItem(YAPILAN) === is) return;
    sonDeneme = Date.now(); const r = await yatir(u); localStorage.setItem(YAPILAN, `${r.no}/${r.gun}`);
  } catch (e) { console.warn('Lig ödülleri yazılamadı, yeniden denenecek.', e); } finally { suruyor = false; }
}
/** Uygulama açılışında bir kez çağrılır. */
export function ligOdulBaslat() { if (onlineMumkun()) { setTimeout(bak, 6000); setInterval(bak, 20_000); } }
