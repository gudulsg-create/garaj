// Garaj — ana sayfadaki bölüm logoları. Hazır çizimler; yönetici Profil sayfasından kendi resmini koyabilir (logolar/{ad}).
import { onlineMumkun, dinle } from './bulut.js';

export const LOGO_ADI = { salon: 'Oyun Salonu', iddaa: 'Garaj İddaa', mac: 'Maç Merkezi', onbir: 'Haftanın 11’i' };
export const LOGO_SINIR = 90000;
const HAZIR = {
  salon: '<g transform="rotate(-19 35 48)"><rect x="9" y="15" width="48" height="66" rx="8" fill="#202020"/><path d="M22 23l6 9-6 9-6-9z" fill="#ffd23f"/></g><g transform="rotate(14 59 48)"><rect x="34" y="14" width="50" height="70" rx="9" fill="#fffdf7"/><path d="M59 66C26 44 52 32 59 43 66 32 92 44 59 66" fill="#e5352b"/></g>',
  iddaa: '<rect width="96" height="96" fill="#e5352b"/><path d="M20 10h56v76l-7-6-7 6-7-6-7 6-7-6-7 6-7-6-7 6z" fill="#fffaf0" stroke="#141210" stroke-width="3.5" stroke-linejoin="round"/><g stroke="#141210" stroke-width="4" stroke-linecap="round"><path d="M30 24h20M30 38h20M30 52h20"/></g><g fill="none" stroke="#127a4a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M57 24l4 4 7-8M57 38l4 4 7-8M57 52l4 4 7-8"/></g><rect x="28" y="62" width="40" height="11" rx="5" fill="#ffd23f" stroke="#141210" stroke-width="3"/>',
  mac: '<rect width="96" height="96" fill="#127a4a"/><g fill="none" stroke="#d9f0df" stroke-width="3"><path d="M0 48h96"/><circle cx="48" cy="48" r="38"/></g><circle cx="48" cy="48" r="27" fill="#fffaf0" stroke="#141210" stroke-width="4"/><g fill="#141210" stroke="#141210" stroke-width="3" stroke-linejoin="round"><path d="M48 37l10.5 7.6-4 12.300h-13l-4-12.300z"/><path d="M48 37V22M58.5 44.600l14-4.500M54.5 57l8.5 12M41.5 57L33 69M37.5 44.600l-14-4.5" fill="none"/></g>',
  onbir: '<rect width="96" height="96" fill="#ffd23f"/><path d="M32 16l-20 11 7 18 9-4v40h40V41l9 4 7-18-20-11c-3 8-29 8-32 0z" fill="#141210" stroke="#141210" stroke-width="3" stroke-linejoin="round"/><text x="48" y="64" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="30" fill="#ffd23f">11</text>',
};
let ozel = {}; let basladi = false; const dinleyen = new Set();
export const ozelLogo = (ad) => { const v = ozel[ad]; return typeof v === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v) ? v : null; };
export const logoHtml = (ad) => `<span class="logo-kutu" aria-hidden="true">${ozelLogo(ad) ? `<img src="${ozelLogo(ad)}" alt="">` : `<svg viewBox="0 0 96 96">${HAZIR[ad]}</svg>`}</span>`;
export function logoDinle(f) { dinleyen.add(f); if (!basladi && onlineMumkun()) { basladi = true; dinle('logolar', (v) => { ozel = v ?? {}; dinleyen.forEach((g) => g()); }, () => {}).catch(() => { basladi = false; }); } return () => dinleyen.delete(f); }
