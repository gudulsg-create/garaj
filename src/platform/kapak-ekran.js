import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
// Garaj — Kapak Maçı ekranı: beton zemin, tebeşir çizgiler, gazoz kapakları. Kapağını geri çek, bırakınca fırlar.
import { EN, BOY, KALE, MISKET, EN_COK, yaricap, hareket, santrada } from '../masa/kapak.js';
import { kapakSahne } from './kapak-uc.js';

const PAY = 26; // kale arkası boşluğu
const RENK = [['#c9281f', '#ffd9c9', '#8d1611'], ['#1b56a0', '#d3e6fb', '#0f3769']];
const ENUZAK = 110; // en güçlü fiske için çekme mesafesi (saha birimi)

function kapakCiz(c, x, y, i, soluk) {
  const r = yaricap(i); const [a, b, d] = RENK[i < 4 ? 0 : 1]; c.save(); c.translate(x, y); c.fillStyle = '#0005'; c.beginPath(); c.arc(1.5, 3, r, 0, 7); c.fill(); if (soluk) c.globalAlpha = 0.75;
  c.beginPath(); for (let k = 0; k < 42; k++) { const q = (k * Math.PI) / 21; const u = k % 2 ? r : r - 2.4; c.lineTo(u * Math.cos(q), u * Math.sin(q)); } c.closePath(); c.fillStyle = d; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#141210'; c.stroke();
  c.beginPath(); c.arc(0, 0, r - 4, 0, 7); c.fillStyle = a; c.fill(); c.beginPath(); c.arc(0, 0, r - 6.5, 0, 7); c.strokeStyle = b; c.lineWidth = 1.5; c.stroke(); c.fillStyle = b;
  if (i % 4 === 0) { c.fillRect(-7, -5, 14, 10); c.fillStyle = a; c.fillRect(-4.5, -2.5, 3.5, 5); c.fillRect(1, -2.5, 3.5, 5); } // kaleci: eldiven yerine iki delikli plaka
  else if (i < 4) { c.beginPath(); c.moveTo(2, -7); c.lineTo(-5, 1); c.lineTo(-0.5, 1); c.lineTo(-2, 7); c.lineTo(5, -1); c.lineTo(0.5, -1); c.closePath(); c.fill(); } else { c.beginPath(); c.arc(-3.3, 0, 3, 0, 7); c.arc(3.3, -3.4, 3, 0, 7); c.arc(3.3, 3.4, 3, 0, 7); c.fill(); }
  c.beginPath(); c.arc(0, 0, r - 5, 3.6, 4.6); c.strokeStyle = '#ffffff80'; c.lineWidth = 2.5; c.stroke(); c.restore();
}
function sahaCiz(c, yag) {
  c.fillStyle = '#8f8b80'; c.fillRect(0, -PAY, EN, BOY + 2 * PAY); for (let k = 0; k < 260; k++) { c.fillStyle = k % 3 ? '#86827799' : '#9b978c99'; c.fillRect((k * 97) % EN, -PAY + ((k * 211) % (BOY + 2 * PAY)), 2 + (k % 3), 2); }
  for (const x of [EN / 3, (2 * EN) / 3]) { c.fillStyle = '#7d796e'; c.fillRect(x, -PAY, 1.2, BOY + 2 * PAY); } for (const y of [BOY / 3, (2 * BOY) / 3]) c.fillRect(0, y, EN, 1.2);
  for (const [x, y, r] of yag) { c.save(); c.translate(x, y); c.fillStyle = '#3a3733'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.beginPath(); c.arc(r * 0.85, r * 0.5, r * 0.28, 0, 7); c.fill(); c.lineWidth = 2; for (const [q, w] of [['#6d5a86', 0.74], ['#4d7a78', 0.55], ['#8a7a4a', 0.36]]) { c.strokeStyle = q; c.beginPath(); c.arc(-r * 0.08, -r * 0.08, r * w, 3.3, 5.6); c.stroke(); } c.restore(); }
  c.strokeStyle = '#f4f1e6'; c.lineCap = 'round'; for (const [g, a] of [[4, 0.35], [2, 0.9]]) { c.lineWidth = g; c.globalAlpha = a; c.beginPath(); c.moveTo(4, BOY / 2); c.lineTo(EN - 4, BOY / 2); c.moveTo(EN / 2 + 42, BOY / 2); c.arc(EN / 2, BOY / 2, 42, 0, 6.3); for (const [y, s] of [[2, 1], [BOY - 2, -1]]) { c.moveTo(3, y); c.lineTo(KALE[0] - 8, y); c.moveTo(KALE[1] + 8, y); c.lineTo(EN - 3, y); c.moveTo(70, y); c.lineTo(70, y + s * 62); c.lineTo(230, y + s * 62); c.lineTo(230, y); } c.stroke(); } c.globalAlpha = 1;
  for (const [y, s] of [[0, -1], [BOY, 1]]) { c.fillStyle = '#141210'; c.fillRect(KALE[0], s < 0 ? -PAY : BOY, KALE[1] - KALE[0], PAY); c.strokeStyle = '#5a564c'; c.lineWidth = 1; c.beginPath(); for (let x = KALE[0] + 8; x < KALE[1]; x += 10) { c.moveTo(x, y); c.lineTo(x, y + s * PAY); } for (let k = 6; k < PAY; k += 8) { c.moveTo(KALE[0], y + s * k); c.lineTo(KALE[1], y + s * k); } c.stroke();
    for (const x of KALE) { c.fillStyle = '#141210'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); } }
}

/** Saha öğesi: sayfa yeniden çizilse de aynı tuval yerine takılır; hareket ve nişan kesilmez. */
function saha(at) {
  const el = document.createElement('div'); el.className = 'kp-saha'; const K = 2.5; el.innerHTML = `<canvas width="${EN * K}" height="${(BOY + 2 * PAY) * K}" role="img" aria-label="Kapak Maçı sahası"></canvas><b class="kp-yazi" aria-hidden="true"></b>`;
  const tuval = el.firstChild; const uc = kapakSahne(tuval, { PAY, kapakCiz }); const c = uc ? null : tuval.getContext('2d'); let zemin = null; let nisan = null; let kosuyor = false; let kapandi = false; const n = { el, s: null, b: -1, oynar: false, gorulen: null, oynatma: null, bitti: () => {} };
  const ters = () => n.b === 1; const nokta = (e) => { const r = tuval.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * EN; const y = ((e.clientY - r.top) / r.height) * (BOY + 2 * PAY) - PAY; return ters() ? [EN - x, BOY - y] : [x, y]; };
  function ciz() {
    const { s } = n; if (!s) return; const yag = s.yag.join(';'); if (zemin?.yag !== yag) { zemin = document.createElement('canvas'); zemin.width = EN * K; zemin.height = (BOY + 2 * PAY) * K; zemin.yag = yag; const z = zemin.getContext('2d'); z.scale(K, K); z.translate(0, PAY); sahaCiz(z, s.yag); }
    if (uc) { uc.ciz({ yer: n.oynatma ? n.oynatma.h.p : s.yer, zemin, ters: ters(), b: n.b, bende: n.oynar && !n.oynatma, nisan, uzak: ENUZAK }); return; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.save(); if (ters()) { c.translate(tuval.width, tuval.height); c.rotate(Math.PI); } c.drawImage(zemin, 0, 0); c.scale(K, K); c.translate(0, PAY);
    const p = n.oynatma ? n.oynatma.h.p : s.yer; const bende = n.oynar && !n.oynatma;
    if (bende && !nisan) for (let k = 0; k < 4; k++) { const [x, y] = p[n.b * 4 + k]; c.strokeStyle = '#ffd23f'; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, yaricap(k) + 4, 0, 7); c.stroke(); }
    if (nisan) { const [x, y] = p[n.b * 4 + nisan.i]; const g = Math.sqrt(nisan.dx ** 2 + nisan.dy ** 2); if (g >= 6) { const ux = nisan.dx / g; const uy = nisan.dy / g; const r = yaricap(nisan.i); const u = 24 + g * 0.95; c.strokeStyle = '#141210'; c.lineCap = 'round'; for (const [w, q] of [[11, '#141210'], [6, g > 80 ? '#ff5a4a' : '#ffd23f']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(x + ux * (r + 4), y + uy * (r + 4)); const a = x + ux * (r + u); const b = y + uy * (r + u); c.lineTo(a, b); c.moveTo(a - ux * 11 - uy * 8, b - uy * 11 + ux * 8); c.lineTo(a, b); c.lineTo(a - ux * 11 + uy * 8, b - uy * 11 - ux * 8); c.stroke(); } c.strokeStyle = '#ffffffb0'; c.lineWidth = 3; c.setLineDash([2, 7]); c.beginPath(); c.moveTo(x, y); c.lineTo(x - ux * g * ENUZAK / 100, y - uy * g * ENUZAK / 100); c.stroke(); c.setLineDash([]); } }
    for (let i = 0; i < MISKET; i++) { c.save(); c.translate(p[i][0], p[i][1]); if (ters()) c.rotate(Math.PI); kapakCiz(c, 0, 0, i, bende && Math.floor(i / 4) !== n.b && !n.oynatma); c.restore(); }
    const [mx, my] = p[MISKET]; c.save(); c.translate(mx, my); if (ters()) c.rotate(Math.PI); c.fillStyle = '#0005'; c.beginPath(); c.arc(1.5, 3, 10, 0, 7); c.fill(); c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fillStyle = '#dff3e4'; c.fill(); c.strokeStyle = '#141210'; c.lineWidth = 1.6; c.stroke(); c.save(); c.clip(); c.strokeStyle = '#1f9a5a'; c.lineWidth = 4; c.beginPath(); c.arc(-9, 2, 11, -0.9, 1); c.stroke(); c.strokeStyle = '#f0a51e'; c.lineWidth = 3; c.beginPath(); c.arc(11, -4, 11, 2, 4); c.stroke(); c.restore(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-3.5, -4, 2.4, 0, 7); c.fill(); c.restore(); c.restore();
  }
  function golSesi() { efekt('tribun'); gorsel('konfeti'); }
  const bitir = () => { const o = n.oynatma; n.oynatma = null; if (o?.son.sonuc === 'gol') golSesi(); if (['gol', 'santra'].includes(o?.son.sonuc)) { const y = el.querySelector('.kp-yazi'); y.textContent = o.son.sonuc === 'gol' ? 'Gol!' : 'Faul!'; y.classList.add('acik'); setTimeout(() => y.classList.remove('acik'), 1300); } n.bitti(); };
  let birikim = 0; let onceki = 0;
  function dongu(t) { if (kapandi || !el.isConnected) { kosuyor = false; return; } if (n.oynatma) { birikim += Math.min(60, t - onceki); while (birikim > 15 && n.oynatma) { birikim -= 15; const h = n.oynatma.h; const sayi = h.ses; const misket = h.misket; h.adimla();
      if (!misket && h.misket) { efekt('misket'); gorsel('kivilcim'); }
      else if (h.ses > sayi) efekt('metal');
      if (h.dur) bitir(); } } onceki = t; ciz(); requestAnimationFrame(dongu); }
  n.surdur = () => { if (!kosuyor && !kapandi) { kosuyor = true; onceki = performance.now(); requestAnimationFrame(dongu); } };
  /** Yeni fiske geldiyse hareketini baştan oynatır; sayfa ilk açıldığında son konum gösterilir. */
  n.guncelle = (s, b, oynar) => { n.b = b; n.oynar = oynar; if (n.gorulen === null) n.gorulen = s.atis; else if (s.son && s.atis > n.gorulen) { efekt('firlat'); n.gorulen = s.atis; nisan = null; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) n.oynatma = { son: s.son, h: hareket(s.son.yer, s.yag, s.son.i, s.son.dx, s.son.dy) }; else if (s.son.sonuc === 'gol') golSesi(); } n.s = s; if (!oynar) nisan = null; };
  tuval.addEventListener('pointerdown', (e) => { if (!n.oynar || n.oynatma) return; const [x, y] = nokta(e); let en = 34 * 34; let i = -1; for (let k = 0; k < 4; k++) { const [a, d] = n.s.yer[n.b * 4 + k]; const q = (a - x) ** 2 + (d - y) ** 2; if (q < en) { en = q; i = k; } } if (i < 0) return; e.preventDefault(); nisan = { i, x, y, dx: 0, dy: 0 }; try { tuval.setPointerCapture(e.pointerId); } catch { /* yok say */ } });
  tuval.addEventListener('pointermove', (e) => { if (!nisan) return; const [x, y] = nokta(e); let dx = ((nisan.x - x) / ENUZAK) * 100; let dy = ((nisan.y - y) / ENUZAK) * 100; const g = Math.sqrt(dx * dx + dy * dy); if (g > 100) { dx *= 100 / g; dy *= 100 / g; } nisan.dx = Math.trunc(dx); nisan.dy = Math.trunc(dy); });
  tuval.addEventListener('pointerup', () => { const q = nisan; nisan = null; if (q && n.oynar && q.dx ** 2 + q.dy ** 2 >= 64) at(`f|${q.i}|${q.dx}|${q.dy}`); }); tuval.addEventListener('pointercancel', () => { nisan = null; });
  n.kapat = () => { kapandi = true; uc?.kapat(); }; return n;
}
const SONUC = { santra: 'Santradan gol, faul. Sayılmadı, sıra geçti.', gol: 'Gol!', faul: 'Misketten önce rakibe değdi, sıra geçti.', devam: 'Misketi buldu, bir fiske daha.', hak: 'Fiske hakkı bitti, sıra geçti.', iska: 'Misketi bulamadı, sıra geçti.', buldu: 'Misketi buldu.' };
export const kapak = {
  not: (o, i) => `${o.s.skor[i]} gol`,
  ciz(e) {
    const { s, b, yerel } = e; yerel.saha ??= saha((h) => yerel.at?.(h)); const a = yerel.saha; a.guncelle(s, b, s.sira === b && e.oynar); a.bitti = () => yerel.ciz?.();
    queueMicrotask(() => { const yer = document.querySelector('[data-kapak]'); if (yer && a.el.parentNode !== yer) yer.append(a.el); a.surdur(); if (!yerel.kaydi && !s.bitti) { yerel.kaydi = true; setTimeout(() => document.querySelector('.kp-skor')?.scrollIntoView({ block: 'start' }), 80); } }); // saha ve skor aynı anda görünsün
    const oyn = a.oynatma; const skor = oyn ? oyn.son.skor : s.skor; const sol = b < 0 ? 0 : b; const kisi = (i) => `<div class="kp-kisi t${i} ${!oyn && e.sirada(i) ? 'sirada' : ''}">${e.av(i)}<span>${i === b ? 'Sen' : e.ad(i).split(' ')[0]}</span></div>`;
    const son = s.son ? `${s.son.o === b ? 'Sen' : e.ad(s.son.o).split(' ')[0]}: ${s.son.sonuc === 'gol' && s.son.gol !== s.son.o ? 'Kendi kalesine gol!' : SONUC[s.son.sonuc]}` : '';
    const metin = s.bitti && !oyn ? '' : oyn ? 'Fiske atıldı…' : s.sira === b ? (s.tekTek ? (santrada(s) ? 'Santra sende. Direkt gol sayılmaz.' : 'Sıra sende, bir fiske at.') : `Sıra sende, ${4 - s.fiske} fiske hakkın var.`) : s.sira >= 0 ? `Sıra: ${e.ad(s.sira)}` : '';
    return `<div class="kp-skor">${kisi(sol)}<b>${skor[sol]}<i>–</i>${skor[1 - sol]}</b>${kisi(1 - sol)}</div><p class="km-sure">${s.hedef} gol atan kazanır${s.bitti || oyn ? '' : `. Kalan süre ${e.saat}`}</p><div data-kapak></div>
      ${metin ? `<p class="ms-durum ${!oyn && s.sira === b ? 'benim' : ''}" aria-live="polite">${metin}</p>` : ''}${son && !oyn ? `<p class="kp-son">${son}</p>` : ''}
      <p class="not">Kapağına dokun, geri çek ve bırak; ne kadar çekersen o kadar hızlı gider. ${s.tekTek ? `Fiskeler sırayla atılır: bir sen, bir rakibin. Golü yiyen başlar.${s.santra ? ' Santradan direkt atılan gol fauldür: sayılmaz, sıra rakibe geçer.' : ''}` : 'Bu masa eski kuralla açıldı: misketi bulan arka arkaya en çok 3 fiske atar.'} Koyu lekeler yağdır, üstünden geçen kayar.${s.santra ? '' : ` ${EN_COK} fiskede bitmezse önde olan kazanır.`}</p>`;
  },
  sonra({ yerel, oyna, ciz }) { yerel.ciz = ciz; yerel.at = (h) => oyna(h); },
  tikla() {},
  kapat: (yerel) => yerel.saha?.kapat(),
};
export const KAPAK_SIMGE = `<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><path d="${Array.from({ length: 36 }, (_, k) => { const q = (k * Math.PI) / 18; const u = k % 2 ? 17 : 14.5; return `${k ? 'L' : 'M'}${(18 + u * Math.cos(q)).toFixed(1)} ${(19 + u * Math.sin(q)).toFixed(1)}`; }).join('')}z" fill="#c9281f" stroke="#141210" stroke-width="2.200"/><circle cx="18" cy="19" r="9.500" fill="none" stroke="#ffd9c9" stroke-width="2"/><path d="M19.500 12l-7 8h4.500l-1.500 6 7-8H18z" fill="#ffd9c9"/><circle cx="35" cy="35" r="7.500" fill="#dff3e4" stroke="#141210" stroke-width="2.200"/><path d="M31 32c3 1 4 4 3 7" stroke="#1f9a5a" stroke-width="2.600" fill="none"/></svg>`;
