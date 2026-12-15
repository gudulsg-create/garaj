// Garaj — ana sayfadaki bölüm logoları. Hazır çizimler; yönetici Profil sayfasından kendi resmini koyabilir (logolar/{ad}).
import { onlineMumkun, dinle } from './bulut.js';

export const LOGO_ADI = { salon: 'Oyun Salonu', iddaa: 'Garaj İddaa', mac: 'Maç Merkezi', onbir: 'Haftanın 11’i' };
export const LOGO_SINIR = 90000;
const HAZIR = {
  salon: '<rect width="96" height="96" fill="#0f5c39"/><g stroke="#141210" stroke-width="3.5" stroke-linejoin="round"><rect x="14" y="20" width="34" height="48" rx="6" fill="#fffaf0" transform="rotate(-12 31 44)"/><rect x="38" y="14" width="34" height="48" rx="6" fill="#fffaf0" transform="rotate(9 55 38)"/><circle cx="62" cy="68" r="18" fill="#e5352b"/><circle cx="62" cy="68" r="10" fill="#ffd23f"/></g><path d="M57 24c6 8 12 10 12 17a6.5 6.5 0 0 1-10 4l2 8h-8l2-8a6.5 6.5 0 0 1-10-4c0-7 6-9 12-17z" fill="#141210" transform="rotate(9 55 38)"/><g stroke="#fffaf0" stroke-width="4"><path d="M62 50v6M62 80v6M44 68h6M74 68h6"/></g>',
  iddaa: '<rect width="96" height="96" fill="#e5352b"/><path d="M20 10h56v76l-7-6-7 6-7-6-7 6-7-6-7 6-7-6-7 6z" fill="#fffaf0" stroke="#141210" stroke-width="3.5" stroke-linejoin="round"/><g stroke="#141210" stroke-width="4" stroke-linecap="round"><path d="M30 24h20M30 38h20M30 52h20"/></g><g fill="none" stroke="#127a4a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M57 24l4 4 7-8M57 38l4 4 7-8M57 52l4 4 7-8"/></g><rect x="28" y="62" width="40" height="11" rx="5" fill="#ffd23f" stroke="#141210" stroke-width="3"/>',
  mac: '<rect width="96" height="96" fill="#127a4a"/><g fill="none" stroke="#d9f0df" stroke-width="3"><path d="M0 48h96"/><circle cx="48" cy="48" r="38"/></g><circle cx="48" cy="48" r="27" fill="#fffaf0" stroke="#141210" stroke-width="4"/><g fill="#141210" stroke="#141210" stroke-width="3" stroke-linejoin="round"><path d="M48 37l10.5 7.6-4 12.300h-13l-4-12.300z"/><path d="M48 37V22M58.5 44.600l14-4.500M54.5 57l8.5 12M41.5 57L33 69M37.5 44.600l-14-4.5" fill="none"/></g>',
  onbir: '<rect width="96" height="96" fill="#ffd23f"/><path d="M32 16l-20 11 7 18 9-4v40h40V41l9 4 7-18-20-11c-3 8-29 8-32 0z" fill="#141210" stroke="#141210" stroke-width="3" stroke-linejoin="round"/><text x="48" y="64" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="30" fill="#ffd23f">11</text>',
};
let ozel = {}; let basladi = false; const dinleyen = new Set();
export const ozelLogo = (ad) => { const v = ozel[ad]; return typeof v === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v) ? v : null; };
export const logoHtml = (ad) => `<span class="logo-kutu" aria-hidden="true">${ozelLogo(ad) ? `<img src="${ozelLogo(ad)}" alt="">` : `<svg viewBox="0 0 96 96">${HAZIR[ad]}</svg>`}</span>`;
export function logoDinle(f) { dinleyen.add(f); if (!basladi && onlineMumkun()) { basladi = true; dinle('logolar', (v) => { ozel = v ?? {}; dinleyen.forEach((g) => g()); }, () => {}).catch(() => { basladi = false; }); } return () => dinleyen.delete(f); }
