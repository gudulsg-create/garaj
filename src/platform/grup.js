// Garaj — Grup sekmesi (#grup): buluşma, sıralama, kurallar, kim ne kadar vakit geçirdi ve en altta dilek kutusu.
import { onlineMumkun } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { coinDinle } from './coin.js';
import { bulusmaDurumu } from './bulusma.js';
import { kutuKur } from './kutu.js';
import { vakitKartlari } from './vakit-kart.js';
import { simge3, simgeCanlandir } from './simge-uc.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yazilar = () => { const u = aktifUye(); return { bulusma: u ? bulusmaDurumu().yazi : 'Gün ve yer anketi.', siralama: 'Oyunlar, coin ve istatistik.', nasil: 'Bütün oyunların kuralı.' }; };
export function grupSayfasi(kok) {
  const y = yazilar(); kok.innerHTML = `<div class="on-sayfa"><h2 class="sayfa-bas">Grup</h2><div class="grup">${[['bulusma', 'Buluşma'], ['siralama', 'Sıralama'], ['nasil', 'Nasıl oynanır?']].map(([k, b]) => `<a class="grup-kart" data-grup="${k}" href="#${k}">${simge3(k)}<b>${b}</b><span>${esc(y[k])}</span></a>`).join('')}</div></div>`;
  const simge = simgeCanlandir(kok); let kutu = null; let vakit = null; const tazele = () => { const z = yazilar(); for (const [k, m] of Object.entries(z)) { const e = kok.querySelector(`[data-grup="${k}"] > span:last-child`); if (e.textContent !== m) e.textContent = m; } };
  const kutuBak = (u) => { tazele(); if (kutu || !u || !onlineMumkun()) return; const w = document.createElement('section'); kok.firstElementChild.append(w); vakit = vakitKartlari(w); const s = document.createElement('section'); s.className = 'dilek'; s.setAttribute('aria-label', 'Duygu, dilek ve şikâyet kutusu'); kok.firstElementChild.append(s); kutu = kutuKur(s, u.id); };
  const k = [coinDinle(tazele), uyeDinle(kutuBak)]; return () => { simge(); vakit?.(); kutu?.(); k.forEach((f) => f()); };
}
