// Garaj — satranç, dama ve tavla tahtalarının çizimi (SVG / düğme ızgarası). Durum tutmaz.
import { kareAdi, sahta } from './satranc.js';

const TAS = {
  p: '<circle cx="22.5" cy="13" r="6"/><path d="M17 20h11l-2 3c1 5 4 8 6 12H13c2-4 5-7 6-12z"/>',
  r: '<path d="M12 8h5v4h3V8h5v4h3V8h5v9l-4 4v10l3 4H13l3-4V21l-4-4z"/>',
  n: '<path d="M14 35c0-8 7-10 8-16-3 1-5 4-8 5l-4-4 6-9 4-3 1-3 4 3c8 2 11 9 10 27z"/><circle class="goz" cx="20" cy="14.5" r="1.3"/>',
  b: '<circle cx="22.5" cy="7.5" r="2.8"/><path d="M22.5 10c6 4 9 9 7 14l-3 2 4 9H14.500l4-9-3-2c-2-5 1-10 7-14z"/><path class="cizgi" d="M22.5 15v7M19.5 18.500h6"/>',
  q: '<path d="M9 13l6 9 2-13 5.5 12L28 9l2 13 6-9-4 22H13z"/><circle cx="9" cy="11" r="2.3"/><circle cx="17" cy="7.5" r="2.3"/><circle cx="28" cy="7.5" r="2.3"/><circle cx="36" cy="11" r="2.3"/>',
  k: '<path d="M21 3h3v4h4v3h-4v4h-3v-4h-4V7h4z"/><path d="M22.5 15c8-5 15 0 12 7-1 4-4 6-4 13h-16c0-7-3-9-4-13-3-7 4-12 12-7z"/>',
};
const satrancTasi = (p) => `<svg class="tas ${p < 'a' ? 'beyaz' : 'siyah'}" viewBox="0 0 45 45" aria-hidden="true"><g>${TAS[p.toLowerCase()]}<path d="M10 36h25v5H10z"/></g></svg>`;
const damaTasi = (p) => `<svg class="tas ${p.toLowerCase() === 'o' ? 'beyaz' : 'siyah'}" viewBox="0 0 45 45" aria-hidden="true"><circle cx="22.5" cy="24.5" r="16.5"/><circle cx="22.5" cy="21.5" r="16.5"/>${p < 'a' ? '<path class="tac" d="M12 28l-1-12 6.5 5 5-8 5 8 6.5-5-1 12z"/>' : '<circle class="cizgi" cx="22.5" cy="21.5" r="10.5"/>'}</svg>`;
const AD = { p: 'piyon', r: 'kale', n: 'at', b: 'fil', q: 'vezir', k: 'şah', o: 'taş', x: 'taş' };
const tasAdi = (p, dama) => (p === '.' ? 'boş' : dama ? `${p.toLowerCase() === 'o' ? 'beyaz' : 'siyah'} ${p < 'a' ? 'dama' : 'taş'}` : `${p < 'a' ? 'beyaz' : 'siyah'} ${AD[p.toLowerCase()]}`);

export const SIMGE = {
  satranc: satrancTasi('N'), dama: damaTasi('O'),
  tavla: '<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><rect x="6" y="6" width="33" height="33" rx="8" fill="#fffaf0" stroke="#141210" stroke-width="2.5"/><g fill="#141210"><circle cx="15" cy="15" r="3.2"/><circle cx="30" cy="15" r="3.2"/><circle cx="22.5" cy="22.5" r="3.2"/><circle cx="15" cy="30" r="3.2"/><circle cx="30" cy="30" r="3.2"/></g></svg>',
};

/** Satranç ve dama: t tahta, ters=siyahın gözünden. secili kare, hedef kareler, son hamle, oynanabilir (dokunulabilir) kareler. */
export function kareTahta({ dama, t, ters, secili, hedef, son, oynar, s }) {
  const sahK = !dama && !s.bitti?.neden?.startsWith('x') && sahta(s) ? t.indexOf(s.sira === 0 ? 'K' : 'k') : -1;
  let h = '';
  for (let j = 0; j < 64; j++) {
    const i = ters ? 63 - j : j; const p = t[i]; const r = i >> 3; const c = i & 7; const y = j >> 3; const x = j & 7;
    const sinif = [dama || (r + c) % 2 === 0 ? 'acik' : 'koyu', son?.includes(i) && 'son', secili === i && 'secili', hedef.has(i) && (p === '.' ? 'hedef' : 'vur'), sahK === i && 'sah', oynar.has(i) && 'oynar'].filter(Boolean).join(' ');
    h += `<button class="kare ${sinif}" data-kare="${i}" aria-label="${kareAdi(i)} ${tasAdi(p, dama)}${hedef.has(i) ? ', buraya oynanabilir' : ''}" ${oynar.has(i) || hedef.has(i) ? '' : 'tabindex="-1"'}>${x === 0 ? `<i class="sayi">${8 - r}</i>` : ''}${y === 7 ? `<i class="harf">${'abcdefgh'[c]}</i>` : ''}${p === '.' ? '' : dama ? damaTasi(p) : satrancTasi(p)}</button>`;
  }
  return `<div class="tahta ${dama ? 'dama' : 'satranc'}">${h}</div>`;
}

const NOKTA = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
export const zarSvg = (n, x, y, soluk) => `<g transform="translate(${x} ${y})" class="zar ${soluk ? 'soluk' : ''}"><rect x="-15" y="-15" width="30" height="30" rx="6"/>${NOKTA[n].map(([a, b]) => `<circle cx="${a * 7.5}" cy="${b * 7.5}" r="2.9"/>`).join('')}</g>`;

/** Tavla: ben/rakip haneleri bakanın gözünden; altBeyaz: alttaki oyuncunun taşı beyaz mı. zarlar: [{n, soluk}] */
export function tavlaTahta({ ben, rakip, altBeyaz, secili, hedef, oynar, zarlar, zarSagda, son }) {
  const W = 28; const X0 = 6; const BAR = 26; const H = 360; const G = X0 * 2 + W * 12 + BAR + 34;
  const xAl = (h) => { const k = h <= 12 ? 12 - h : h - 13; return X0 + k * W + (k >= 6 ? BAR : 0) + W / 2; };
  let ucgen = ''; let tas = ''; let dokun = '';
  const yigin = (n, x, ust, renk) => {
    const ara = n > 1 ? Math.min(25, 118 / (n - 1)) : 0; let s = '';
    for (let i = 0; i < n; i++) s += `<circle class="pul ${renk}" cx="${x}" cy="${ust ? 18 + i * ara : H - 18 - i * ara}" r="12.5"/>`;
    return n > 5 ? `${s}<text class="adet ${renk}" x="${x}" y="${(ust ? 18 + (n - 1) * ara : H - 18 - (n - 1) * ara) + 5}">${n}</text>` : s;
  };
  const alt = altBeyaz ? 'beyaz' : 'siyah'; const ustR = altBeyaz ? 'siyah' : 'beyaz';
  for (let h = 1; h <= 24; h++) {
    const x = xAl(h); const ust = h > 12; const n = ben[h]; const m = rakip[25 - h];
    ucgen += `<path class="uc ${h % 2 ? 'a' : 'b'} ${son?.includes(h) ? 'son' : ''}" d="M${x - W / 2 + 1} ${ust ? 4 : H - 4}h${W - 2}L${x} ${ust ? 150 : H - 150}z"/>`;
    if (n) tas += yigin(n, x, ust, alt); else if (m) tas += yigin(m, x, ust, ustR);
    if (secili === h) tas += `<circle class="halka" cx="${x}" cy="${(() => { const ara = n > 1 ? Math.min(25, 118 / (n - 1)) : 0; return ust ? 18 + (n - 1) * ara : H - 18 - (n - 1) * ara; })()}" r="14"/>`;
    if (hedef.has(h)) tas += `<circle class="hedef" cx="${x}" cy="${ust ? 140 : H - 140}" r="8"/>`;
    else if (oynar.has(h) && secili == null) tas += `<rect class="oynarim" x="${x - 9}" y="${ust ? 1 : H - 4}" width="18" height="3"/>`;
    const etkin = hedef.has(h) || oynar.has(h);
    dokun += `<rect class="dokun" data-hane="${h}" x="${x - W / 2}" y="${ust ? 0 : H / 2 + 6}" width="${W}" height="${H / 2 - 6}" ${etkin ? 'tabindex="0" role="button"' : ''} aria-label="${h}. hane, ${n ? `${n} taşın` : m ? `${m} rakip taşı` : 'boş'}"/>`;
  }
  const bx = X0 + 6 * W; const tx = X0 + 12 * W + BAR + 6;
  for (let i = 0; i < ben[25]; i++) tas += `<circle class="pul ${alt}" cx="${bx + BAR / 2}" cy="${H / 2 + 34 + i * 16}" r="11.5"/>`;
  for (let i = 0; i < rakip[25]; i++) tas += `<circle class="pul ${ustR}" cx="${bx + BAR / 2}" cy="${H / 2 - 34 - i * 16}" r="11.5"/>`;
  if (secili === 25) tas += `<circle class="halka" cx="${bx + BAR / 2}" cy="${H / 2 + 34 + (ben[25] - 1) * 16}" r="13.5"/>`;
  for (let i = 0; i < ben[0]; i++) tas += `<rect class="pul ${alt}" x="${tx + 2}" y="${H - 14 - i * 9}" width="22" height="8" rx="2"/>`;
  for (let i = 0; i < rakip[0]; i++) tas += `<rect class="pul ${ustR}" x="${tx + 2}" y="${6 + i * 9}" width="22" height="8" rx="2"/>`;
  dokun += `<rect class="dokun" data-hane="25" x="${bx}" y="${H / 2 + 10}" width="${BAR}" height="${H / 2 - 10}" ${oynar.has(25) ? 'tabindex="0" role="button" aria-label="Kırık taşın"' : 'aria-hidden="true"'}/><rect class="dokun ${hedef.has(0) ? 'topla' : ''}" data-hane="0" x="${tx}" y="${H / 2 + 6}" width="26" height="${H / 2 - 8}" ${hedef.has(0) ? 'tabindex="0" role="button" aria-label="Taşı topla"' : 'aria-hidden="true"'}/>`;
  const zx = zarSagda ? X0 + 9 * W + BAR : X0 + 3 * W; const z = zarlar.map((d, i) => zarSvg(d.n, zx + (i - (zarlar.length - 1) / 2) * 36, H / 2, d.soluk)).join('');
  return `<svg class="tavla" viewBox="0 0 ${G} ${H}" role="group" aria-label="Tavla tahtası"><rect class="zemin" width="${G}" height="${H}" rx="8"/><rect class="cubuk2" x="${bx}" width="${BAR}" height="${H}"/><rect class="cubuk2" x="${tx - 3}" width="${G - tx + 3}" height="${H}"/>${ucgen}${tas}${z}${dokun}</svg>`;
}
