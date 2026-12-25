// Garaj — Yüksek İrtifa: ortak uçuş panelinin görüntüsü: 3B sahne, 3B yoksa çizim.
import { ucusPaneli } from '../ucus/panel.js';
import { AZAMI } from '../ucus/tur.js';
import { irtifaSahne } from './irtifa-uc.js';

const SAHNE = `<svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="ir-bg" x2="0" y2="1"><stop stop-color="#101b46"/><stop offset=".59" stop-color="#334684"/><stop offset="1" stop-color="#fc927a"/></linearGradient><pattern id="ir-grid" width="36" height="30" patternUnits="userSpaceOnUse"><path d="M36 0H0V30" fill="none" stroke="#c1daff" opacity=".13"/></pattern><linearGradient id="ir-tail"><stop stop-color="#ffe291" stop-opacity="0"/><stop offset="1" stop-color="#ffe291"/></linearGradient></defs>
  <rect x="-400" y="-400" width="1160" height="640" fill="url(#ir-bg)"/><rect x="-400" y="-400" width="1160" height="640" fill="url(#ir-grid)"/><circle cx="270" cy="171" r="37" fill="#ffc18f"/><circle cx="270" cy="171" r="44" fill="none" stroke="#ffbf94" opacity=".4"/>
  <g transform="translate(-360)"><use href="#ir-dag"/></g><g transform="translate(360)"><use href="#ir-dag"/></g><g id="ir-dag"><path fill="#696598" d="M0 180L50 171 93 191 140 161 185 193 219 171 250 191 310 155 360 180V240H0Z"/><path fill="#333965" d="M0 172L69 205 108 193 141 212 231 185 286 201 360 172V240H0Z"/><path fill="#162248" d="M0 203L75 217 157 207 196 223 265 205 303 211 360 203V240H0Z"/></g>
  <path d="M-400 225H760" stroke="#ffdc87" stroke-dasharray="9 12" opacity=".6"/><path id="ir-iz" fill="none" stroke="url(#ir-tail)" stroke-width="3" stroke-linecap="round"/>
  <g id="ir-jet"><path fill="#fa7656" d="M-17 -3L-30 -13H-24L-8 -5L-4 -22H3L10 -4Z"/><path fill="#fff9e1" d="M-26 -4H10Q21 -3 25 2Q21 6 5 6L-23 3Z"/><path fill="#142654" d="M8 -4H14L20 0H8Z"/><path fill="#ffb337" d="M-25 0H24L18 3H-24ZM-8 2L-17 18H-9L10 2Z"/><path stroke="#fff" stroke-width="2" d="M25 -9V12"/></g></svg>`;

export function baslat(kok, { anaSayfa }) {
  return ucusPaneli(kok, { o: 'yi', ad: 'Yüksek İrtifa', anaSayfa, not: 'Herkes aynı uçakta, herkes kendi çarpanında alır.', gorsel(alan) {
    const uc = irtifaSahne(alan); if (uc) return uc;
    alan.innerHTML = SAHNE; const jet = alan.querySelector('#ir-jet'); const iz = alan.querySelector('#ir-iz');
    return { kare(d) {
      const t = Math.log(d.kat / 100) / Math.log(AZAMI / 100); const x = 48 + 262 * t; const y = 193 - 36 * t - 88 * t * t; const kacis = d.ad === 'bitti' ? d.gecen / 1000 : 0; // kaybolan uçak hızla uzaklaşır
      iz.setAttribute('d', `M8 201L48 193 Q${48 + 131 * t} ${193 - 18 * t} ${x} ${y}`); const kay = kacis * kacis * 420; jet.setAttribute('transform', `translate(${x + kay} ${y - kay * 0.75}) rotate(${(-Math.atan((36 + 176 * t) / 262) * 180) / Math.PI - kacis * 9})`); jet.style.opacity = String(Math.max(0, 1 - kacis * 1.4));
    } };
  } });
}
