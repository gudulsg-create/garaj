// Garaj — Grup sekmesi (#grup): sohbet, buluşma, sıralama, kurallar ve en altta dilek kutusu; ayrıca grup sohbetinin sayfası (#sohbet).
import { onlineMumkun } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { coinDinle } from './coin.js';
import { bulusmaDurumu } from './bulusma.js';
import { sohbetKur, okunmayan } from './sohbet.js';
import { kutuKur } from './kutu.js';
import { simge3, simgeCanlandir } from './simge-uc.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yazilar = () => { const u = aktifUye(); const n = u ? okunmayan('salon') : 0; return { sohbet: n ? `${n} yeni mesaj` : 'Grupla yazış.', bulusma: u ? bulusmaDurumu().yazi : 'Gün ve yer anketi.', siralama: 'Oyunlar, coin ve istatistik.', nasil: 'Bütün oyunların kuralı.' }; };
export function grupSayfasi(kok) {
  const y = yazilar(); kok.innerHTML = `<div class="on-sayfa"><h2 class="sayfa-bas">Grup</h2><div class="grup">${[['sohbet', 'Sohbet'], ['bulusma', 'Buluşma'], ['siralama', 'Sıralama'], ['nasil', 'Nasıl oynanır?']].map(([k, b]) => `<a class="grup-kart" data-grup="${k}" href="#${k}">${simge3(k)}<b>${b}</b><span>${esc(y[k])}</span></a>`).join('')}</div></div>`;
  const simge = simgeCanlandir(kok); let kutu = null; const tazele = () => { const z = yazilar(); for (const [k, m] of Object.entries(z)) { const e = kok.querySelector(`[data-grup="${k}"] > span:last-child`); if (e.textContent !== m) e.textContent = m; } };
  const kutuBak = (u) => { tazele(); if (kutu || !u || !onlineMumkun()) return; const s = document.createElement('section'); s.className = 'dilek'; s.setAttribute('aria-label', 'Duygu, dilek ve şikâyet kutusu'); kok.firstElementChild.append(s); kutu = kutuKur(s, u.id); };
  const k = [coinDinle(tazele), uyeDinle(kutuBak)]; return () => { simge(); kutu?.(); k.forEach((f) => f()); };
}
export function sohbetSayfasi(kok) {
  kok.innerHTML = '<div class="on-sayfa"><div class="oyunust"><a class="kucuk geri" href="#grup">← Grup</a><h2>Sohbet</h2></div><div class="sl-sohbet"></div></div>'; const yer = kok.querySelector('.sl-sohbet'); let kapat = null;
  const kur = (u) => { if (kapat) return; if (!onlineMumkun()) { yer.innerHTML = '<section class="kart"><p>Sohbet yalnızca Garaj sitesinde çalışır.</p></section>'; return; } if (!u) { yer.innerHTML = '<section class="kart"><p>Grupla yazışmak için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'; return; } kapat = sohbetKur(yer, 'salon', { baslik: 'Grup sohbeti', hazir: ['101’e kim var?', 'Batağa kim var?', 'Tavlaya kim var?'] }); yer.dispatchEvent(new Event('goster')); };
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-giris]')) sessionStorage.setItem('garaj-sonra', '#sohbet'); }); kur(aktifUye()); const k = uyeDinle(kur); return () => { k(); kapat?.(); };
}
