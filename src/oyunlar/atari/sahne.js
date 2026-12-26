// Garaj — tek kişilik oyunların ortak parçaları: tuval, oyun döngüsü, rekor, profil fotoğrafı, garaj çizimleri.
import { aktifUye, fotoAl } from '../../platform/online.js';
import { sayi as sayi0, perde as perde0, tuval as tuval0, dongu as dongu0, daire as daire0, kutuCiz as kutuCiz0, kafaKur } from './cizim.js';

const rekorAdi = (id) => `garaj-rekor-${id}-${aktifUye()?.id ?? 'misafir'}`;
export const rekorAl = (id) => { try { return Number(localStorage.getItem(rekorAdi(id))) || 0; } catch { return 0; } };
/** Rekorsa kaydeder; yeni rekorsa true. */
export function rekorYaz(id, puan) { if (puan <= rekorAl(id)) return false; try { localStorage.setItem(rekorAdi(id), String(puan)); } catch { /* yok say */ } return true; }
export const cerceve = (ad, gosterge, ic, not) => `<div class="at-sayfa"><div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>${ad}</h2></div><div class="at-gosterge">${gosterge}</div>${ic}<p class="not at-not">${not}</p><section class="kart at-sira"></section></div>`;
export const kutu = (ad, veri) => `<span>${ad}<b data-${veri}>0</b></span>`;
export const sayi = sayi0;
/** Başlangıç ve bitiş kartı. Kart kapanınca (oyun başlayınca) oyun tam ekrana geçer. */
export function perde(kok, baslik, metin, dugmeler) { perde0(kok, baslik, metin, dugmeler); if (!baslik) tamEkran(kok, true); }
/** Oyun alanı ekranı kaplar; sağ üstte çıkış düğmesi durur. */
export function tamEkran(kok, ac) {
  const s = kok.querySelector('.at-sayfa'); if (!s || !s.querySelector('.at-gosterge') || s.querySelector('.cb-cam')) return; s.classList.toggle('at-tam', ac); let d = s.querySelector('.at-cik'); if (d || !ac) return;
  d = document.createElement('button'); d.type = 'button'; d.className = 'at-cik'; d.setAttribute('aria-label', 'Tam ekrandan çık'); d.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'; d.addEventListener('click', (e) => { e.stopPropagation(); tamEkran(kok, false); }); s.append(d);
}
export const tuval = tuval0;
export const dongu = dongu0;
export const daire = daire0;
export const kutuCiz = kutuCiz0;
/** Oyun alanında (x, y: 0–1) yükselip sönen kısa yazı: puan, zincir, kıl payı. */
export function ucanYazi(alan, metin, x, y, tur = '') {
  const e = document.createElement('span'); e.className = `at-ucan ${tur}`; e.textContent = metin; e.style.left = `${Math.max(12, Math.min(88, x * 100))}%`; e.style.top = `${Math.max(8, Math.min(94, y * 100))}%`;
  alan.append(e); setTimeout(() => e.remove(), 900); const l = alan.querySelectorAll('.at-ucan'); if (l.length > 6) l[0].remove();
}
/** Giriş yapan oyuncunun kafası. */
export const kafa = () => kafaKur(() => aktifUye()?.ad, () => { const u = aktifUye(); return u ? fotoAl(u.id) : null; });
