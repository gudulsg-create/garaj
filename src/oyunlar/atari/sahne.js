// Garaj — tek kişilik oyunların ortak parçaları: tuval, oyun döngüsü, rekor, profil fotoğrafı, garaj çizimleri.
import { aktifUye, fotoAl } from '../../platform/online.js';
import { sayi as sayi0, perde as perde0, tuval as tuval0, dongu as dongu0, daire as daire0, kutuCiz as kutuCiz0, lastik as lastik0, kafaKur } from './cizim.js';

const rekorAdi = (id) => `garaj-rekor-${id}-${aktifUye()?.id ?? 'misafir'}`;
export const rekorAl = (id) => { try { return Number(localStorage.getItem(rekorAdi(id))) || 0; } catch { return 0; } };
/** Rekorsa kaydeder; yeni rekorsa true. */
export function rekorYaz(id, puan) { if (puan <= rekorAl(id)) return false; try { localStorage.setItem(rekorAdi(id), String(puan)); } catch { /* yok say */ } return true; }
export const cerceve = (ad, gosterge, ic, not) => `<div class="at-sayfa"><div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>${ad}</h2></div><div class="at-gosterge">${gosterge}</div>${ic}<p class="not at-not">${not}</p><section class="kart at-sira"></section></div>`;
export const kutu = (ad, veri) => `<span>${ad}<b data-${veri}>0</b></span>`;
export const sayi = sayi0;
export const perde = perde0;
export const tuval = tuval0;
export const dongu = dongu0;
export const daire = daire0;
export const kutuCiz = kutuCiz0;
export const lastik = lastik0;
/** Giriş yapan oyuncunun kafası. */
export const kafa = () => kafaKur(() => aktifUye()?.ad, () => { const u = aktifUye(); return u ? fotoAl(u.id) : null; });
