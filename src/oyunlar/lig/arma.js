// Garaj Ligi — bütün kulüplerin arması. Çizimler Garaj'ın kendi tasarımıdır: garaj çatılı kalkan, kulübün renkleri ve kısaltması.
// Kulüplerin gerçek logoları telifli olduğu için kullanılmaz.
import { karma } from './ortak.js';
import { KULUPLER } from './kadro.js';

const DIS = 'M60 5L112 32V74Q112 101 60 116 8 101 8 74V32Z';
const acikMi = (r) => { const n = parseInt(r.slice(1), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 150; };
/** Beş ayrı zemin: çubuklu, yarım, çapraz kuşak, enine, dört parça. */
const DESEN = [
  (b) => [20, 52, 84].map((x) => `<path d="M${x} 0h16v120h-16z" fill="${b}"/>`).join(''),
  (b) => `<path d="M60 0h60v120H60z" fill="${b}"/>`,
  (b) => `<path d="M0 92L120 8v34L0 126z" fill="${b}"/>`,
  (b) => `<path d="M0 34h120v14H0zM0 88h120v14H0z" fill="${b}"/>`,
  (b) => `<path d="M60 0h60v60H60zM0 60h60v60H0z" fill="${b}"/>`,
];
/** Kulübün armasını SVG metni olarak verir. Aynı kulüp her telefonda aynı armayı alır. */
export function armaSvg({ id, kisa, renk: [a, b] }) {
  const serit = acikMi(a) && acikMi(b) ? '#18152a' : acikMi(a) ? b : a; const yazi = acikMi(serit) ? '#18152a' : '#ffffff';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240"><defs><clipPath id="k"><path d="${DIS}"/></clipPath><linearGradient id="i" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs><g clip-path="url(#k)"><path d="M0 0h120v120H0z" fill="${a}"/>${DESEN[karma(id) % DESEN.length](b)}<path d="M0 51h120v34H0z" fill="${serit}"/><path d="M0 51h120M0 85h120" stroke="${yazi}" stroke-width="2.5"/><path d="M0 0h120v120H0z" fill="url(#i)"/></g><path d="${DIS}" fill="none" stroke="#18152a" stroke-width="5" stroke-linejoin="round"/><text x="60" y="77.5" text-anchor="middle" font-family="Barlow,Arial,sans-serif" font-size="${kisa.length > 3 ? 25 : 30}" font-weight="800" fill="${yazi}">${kisa}</text></svg>`;
}
export const ARMA = Object.fromEntries(KULUPLER.filter((k) => k.id !== 'serbest').map((k) => [k.id, `data:image/svg+xml,${encodeURIComponent(armaSvg(k))}`]));
