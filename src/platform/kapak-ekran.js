import { golGoster, golTemizle } from './gol-efekt.js';
import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
// Garaj — Kapak Maçı ekranı: sehpadaki çuha sahada gazoz kapakları. Kapağını geri çek, bırakınca fırlar. Maç sürerken tam ekran.
import { EN, BOY, MISKET, EN_COK, yaricap, hareket, santrada } from '../masa/kapak.js';
import { kafaKur } from '../oyunlar/atari/cizim.js';
import { tekParmak } from '../oyunlar/atari/parmak.js';
import { kapakSahne } from './kapak-uc.js';
import { kapakCiz, sahaDokusu } from './kapak-doku.js';
import { PAY } from './kapak-kamera.js';

const ENUZAK = 110; // en güçlü fiske için çekme mesafesi (saha birimi)

/** Saha öğesi: sayfa yeniden çizilse de aynı tuval yerine takılır; hareket ve nişan kesilmez. */
function saha(at) {
  const el = document.createElement('div'); el.className = 'kp-saha'; const K = 2.5; el.innerHTML = `<canvas width="${EN * K}" height="${(BOY + 2 * PAY) * K}" role="img" aria-label="Kapak Maçı sahası"></canvas><b class="kp-yazi" aria-hidden="true"></b>`;
  const tuval = el.firstChild; let bosluk = {};
  const uc = kapakSahne(tuval, () => bosluk); if (!uc) el.classList.add('duz');
  const c = uc ? null : tuval.getContext('2d'); let zemin = null; let nisan = null; let kosuyor = false; let kapandi = false; const n = { el, s: null, b: -1, oynar: false, gorulen: null, oynatma: null, kafalar: [], duz: !uc, bitti: () => {} };
  const ters = () => n.b === 1; const nokta = (e) => { const r = tuval.getBoundingClientRect(); if (uc) { const [a, b] = uc.saha(e.clientX - r.left, e.clientY - r.top); return ters() ? [EN - a, BOY - b] : [a, b]; } const x = ((e.clientX - r.left) / r.width) * EN; const y = ((e.clientY - r.top) / r.height) * (BOY + 2 * PAY) - PAY; return ters() ? [EN - x, BOY - y] : [x, y]; };
  function ciz() {
    const { s } = n; if (!s) return; if (uc) { uc.ciz({ yer: n.oynatma ? n.oynatma.h.p : s.yer, yag: s.yag, ters: ters(), b: n.b, bende: n.oynar && !n.oynatma, nisan, uzak: ENUZAK, kafalar: n.kafalar }); return; }
    const yag = s.yag.join(';'); if (zemin?.yag !== yag) { zemin = sahaDokusu(s.yag, K); zemin.yag = yag; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.save(); if (ters()) { c.translate(tuval.width, tuval.height); c.rotate(Math.PI); } c.drawImage(zemin, 0, 0); c.scale(K, K); c.translate(0, PAY);
    const p = n.oynatma ? n.oynatma.h.p : s.yer; const bende = n.oynar && !n.oynatma;
    if (bende && !nisan) for (let k = 0; k < 4; k++) { const [x, y] = p[n.b * 4 + k]; c.strokeStyle = '#ffd23f'; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, yaricap(k) + 4, 0, 7); c.stroke(); }
    if (nisan) { const [x, y] = p[n.b * 4 + nisan.i]; const g = Math.sqrt(nisan.dx ** 2 + nisan.dy ** 2); if (g >= 6) { const ux = nisan.dx / g; const uy = nisan.dy / g; const r = yaricap(nisan.i); const u = 24 + g * 0.95; c.strokeStyle = '#141210'; c.lineCap = 'round'; for (const [w, q] of [[11, '#141210'], [6, g > 80 ? '#ff5a4a' : '#ffd23f']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(x + ux * (r + 4), y + uy * (r + 4)); const a = x + ux * (r + u); const b = y + uy * (r + u); c.lineTo(a, b); c.moveTo(a - ux * 11 - uy * 8, b - uy * 11 + ux * 8); c.lineTo(a, b); c.lineTo(a - ux * 11 + uy * 8, b - uy * 11 - ux * 8); c.stroke(); } c.strokeStyle = '#ffffffb0'; c.lineWidth = 3; c.setLineDash([2, 7]); c.beginPath(); c.moveTo(x, y); c.lineTo(x - ux * g * ENUZAK / 100, y - uy * g * ENUZAK / 100); c.stroke(); c.setLineDash([]); } }
    for (let i = 0; i < MISKET; i++) { c.save(); c.translate(p[i][0], p[i][1]); if (ters()) c.rotate(Math.PI); kapakCiz(c, 0, 0, i, bende && Math.floor(i / 4) !== n.b && !n.oynatma, n.kafalar[i < 4 ? 0 : 1]); c.restore(); }
    const [mx, my] = p[MISKET]; c.save(); c.translate(mx, my); if (ters()) c.rotate(Math.PI); c.fillStyle = '#0005'; c.beginPath(); c.arc(1.5, 3, 10, 0, 7); c.fill(); c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fillStyle = '#dff3e4'; c.fill(); c.strokeStyle = '#141210'; c.lineWidth = 1.6; c.stroke(); c.save(); c.clip(); c.strokeStyle = '#1f9a5a'; c.lineWidth = 4; c.beginPath(); c.arc(-9, 2, 11, -0.9, 1); c.stroke(); c.strokeStyle = '#f0a51e'; c.lineWidth = 3; c.beginPath(); c.arc(11, -4, 11, 2, 4); c.stroke(); c.restore(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-3.5, -4, 2.4, 0, 7); c.fill(); c.restore(); c.restore();
  }
  /** Tam ekranda skor ve durum yazılarının kapladığı yer; saha aralarına sığdırılır. */
  n.olc = () => { const r = tuval.getBoundingClientRect(); const tam = el.closest('.kp-tam'); const u = tam?.querySelector('.kp-ust')?.getBoundingClientRect(); const a = tam?.querySelector('.kp-alt')?.getBoundingClientRect(); const yan = u && u.right < r.left + r.width * 0.5; bosluk = u && a && !yan ? { ust: Math.round(u.bottom - r.top), alt: Math.round(r.bottom - a.top) } : { ust: 4, alt: 4 }; };
  window.addEventListener('resize', n.olc);
  const bitir = () => { const o = n.oynatma; n.oynatma = null; if (o?.son.sonuc === 'santra') { const y = el.querySelector('.kp-yazi'); y.textContent = 'Faul!'; y.classList.add('acik'); setTimeout(() => y.classList.remove('acik'), 1300); } n.bitti(); };
  /** Kaleye giren kapak havadan kendi yarı sahasına uçar; her adım 15 ms. */
  const donus = (o) => { const d = o.don; d.u = Math.min(1, d.u + 15 / 700); const w = d.u * d.u * (3 - 2 * d.u); for (const { i, a, b } of d.l) o.h.p[i] = [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, 0, 0, Math.sin(Math.PI * d.u) * 46]; if (d.u === 1) { efekt('metal'); bitir(); } };
  let birikim = 0; let onceki = 0;
  function dongu(t) { if (kapandi || !el.isConnected) { kosuyor = false; return; } if (n.oynatma) { birikim += Math.min(60, t - onceki); while (birikim > 15 && n.oynatma) { birikim -= 15; const h = n.oynatma.h; const sayi = h.ses; const misket = h.misket; h.adimla();
      if (!misket && h.misket) { efekt('misket'); gorsel('kivilcim'); }
      else if (h.ses > sayi) efekt('metal');
      if (h.dur) { if (!n.oynatma.son.donus) bitir(); else n.oynatma.don ??= { u: 0, l: n.oynatma.son.donus.map(([i, x, y]) => ({ i, a: [h.p[i][0], h.p[i][1]], b: [x, y] })) }; } if (n.oynatma?.don) donus(n.oynatma); } } onceki = t; ciz(); requestAnimationFrame(dongu); }
  n.surdur = () => { if (!kosuyor && !kapandi) { kosuyor = true; onceki = performance.now(); requestAnimationFrame(dongu); } };
  /** Yeni fiske geldiyse hareketini baştan oynatır; sayfa ilk açıldığında son konum gösterilir. */
  n.guncelle = (s, b, oynar) => { n.b = b; n.oynar = oynar; if (n.gorulen === null) n.gorulen = s.atis; else if (s.son && s.atis > n.gorulen) { efekt('firlat'); n.gorulen = s.atis; nisan = null; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) n.oynatma = { son: s.son, h: hareket(s.son.yer, s.yag, s.son.i, s.son.dx, s.son.dy, s.kaleIci) }; } n.s = s; if (!oynar) nisan = null; };
  // nişanı ilk basan parmak yönetir; ikinci parmak ne hedefi kaydırır ne fiskeyi attırır
  tekParmak(tuval, { bas(e) { if (!n.oynar || n.oynatma) return false; const [x, y] = nokta(e); let en = 34 * 34; let i = -1; for (let k = 0; k < 4; k++) { const [a, d] = n.s.yer[n.b * 4 + k]; const q = (a - x) ** 2 + (d - y) ** 2; if (q < en) { en = q; i = k; } } if (i < 0) return false; e.preventDefault(); nisan = { i, x, y, dx: 0, dy: 0 }; },
  kay(e) { if (!nisan) return; const [x, y] = nokta(e); let dx = ((nisan.x - x) / ENUZAK) * 100; let dy = ((nisan.y - y) / ENUZAK) * 100; const g = Math.sqrt(dx * dx + dy * dy); if (g > 100) { dx *= 100 / g; dy *= 100 / g; } nisan.dx = Math.trunc(dx); nisan.dy = Math.trunc(dy); },
  kalk() { const q = nisan; nisan = null; if (q && n.oynar && q.dx ** 2 + q.dy ** 2 >= 64) at(`f|${q.i}|${q.dx}|${q.dy}`); }, iptal() { nisan = null; } });
  n.kapat = () => { kapandi = true; window.removeEventListener('resize', n.olc); uc?.kapat(); }; return n;
}
const SONUC = { santra: 'Santradan gol, faul. Sayılmadı, sıra geçti.', gol: 'Gol!', faul: 'Misketten önce rakibe değdi, sıra geçti.', devam: 'Misketi buldu, bir fiske daha.', hak: 'Fiske hakkı bitti, sıra geçti.', iska: 'Misketi bulamadı, sıra geçti.', buldu: 'Misketi buldu.' };
export const kapak = {
  not: (o, i) => `${o.s.skor[i]} gol`,
  ciz(e) {
    const { s, b, yerel } = e; yerel.saha ??= saha((h) => yerel.at?.(h)); const a = yerel.saha; if (!a.kafalar.length) a.kafalar = [0, 1].map((i) => kafaKur(() => e.ad(i), () => e.foto?.(i) ?? null)); a.guncelle(s, b, s.sira === b && e.oynar); a.bitti = () => yerel.ciz?.();
    const oyn = a.oynatma; const tam = !a.duz && !yerel.kpKucuk && !(s.bitti && !oyn);
    queueMicrotask(() => { const yer = document.querySelector('[data-kapak]'); if (yer && a.el.parentNode !== yer) yer.append(a.el); a.olc(); a.surdur(); if (!tam && !yerel.kaydi && !s.bitti) { yerel.kaydi = true; setTimeout(() => document.querySelector('.kp-skor')?.scrollIntoView({ block: 'start' }), 80); } }); // saha ve skor aynı anda görünsün
    golGoster(e, s.atis, s.son, !!oyn);
    const skor = oyn ? oyn.son.skor : s.skor; const sol = b < 0 ? 0 : b; const kisi = (i) => `<div class="kp-kisi t${i} ${!oyn && e.sirada(i) ? 'sirada' : ''}">${e.av(i)}<span>${i === b ? 'Sen' : e.ad(i).split(' ')[0]}</span></div>`;
    const dondu = s.son?.donus ? ' Kaleye giren kapak yarı sahasına döndü.' : ''; const son = s.son && !oyn ? `${s.son.o === b ? 'Sen' : e.ad(s.son.o).split(' ')[0]}: ${s.son.sonuc === 'gol' && s.son.gol !== s.son.o ? 'Kendi kalesine gol!' : SONUC[s.son.sonuc]}${dondu}` : '';
    const metin = s.bitti && !oyn ? '' : oyn ? 'Fiske atıldı…' : s.sira === b ? (s.tekTek ? (santrada(s) ? 'Santra sende. Direkt gol sayılmaz.' : 'Sıra sende, bir fiske at.') : `Sıra sende, ${4 - s.fiske} fiske hakkın var.`) : s.sira >= 0 ? `Sıra: ${e.ad(s.sira)}` : '';
    const benim = !oyn && s.sira === b; const tablo = `<div class="kp-skor">${kisi(sol)}<b>${skor[sol]}<i>–</i>${skor[1 - sol]}</b>${kisi(1 - sol)}</div><p class="km-sure">${s.hedef} gol atan kazanır${s.bitti || oyn ? '' : `. Kalan süre ${e.saat}`}</p>`;
    if (tam) return `<div class="pk-tam kp-tam"><div data-kapak></div><div class="kp-ust">${tablo}</div><div class="kp-alt"><p class="ms-durum ${benim ? 'benim' : ''}" aria-live="polite">${metin}</p><p class="kp-son">${son || (benim ? 'Kapağına dokun, geri çek ve bırak.' : '')}</p></div><button class="pk-boy" data-kp="boy" aria-label="Tam ekrandan çık"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button></div>`;
    return `${tablo}<div data-kapak></div>${!a.duz && !s.bitti ? '<button class="kucuk pk-boy" data-kp="boy">Tam ekran</button>' : ''}
      ${metin ? `<p class="ms-durum ${benim ? 'benim' : ''}" aria-live="polite">${metin}</p>` : ''}${son ? `<p class="kp-son">${son}</p>` : ''}
      <p class="not">Kapağına dokun, geri çek ve bırak; ne kadar çekersen o kadar hızlı gider. ${s.tekTek ? `Fiskeler sırayla atılır: bir sen, bir rakibin. Golü yiyen başlar.${s.santra ? ' Santradan direkt atılan gol fauldür: sayılmaz, sıra rakibe geçer.' : ''}${s.kaleIci ? ' Kapaklar kaleye girebilir; misketin tamamı çizgiyi geçmeden gol olmaz.' : ''}${s.yuva ? ' Yarısından fazlası kalede kalan kapak kendi yarı sahasına döner.' : ''}` : 'Bu masa eski kuralla açıldı: misketi bulan arka arkaya en çok 3 fiske atar.'} Turuncu birikintiler dökülmüş gazozdur, üstünden geçen kayar.${s.santra ? '' : ` ${EN_COK} fiskede bitmezse önde olan kazanır.`}</p>`;
  },
  sonra({ yerel, oyna, ciz }) { yerel.ciz = ciz; yerel.at = (h) => oyna(h); },
  tikla({ yerel, ciz }, x) { if (x.kp === 'boy') { yerel.kpKucuk = !yerel.kpKucuk; ciz(); } },
  kapat(yerel) { golTemizle(); yerel.saha?.kapat(); },
};
export const KAPAK_SIMGE = `<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><path d="${Array.from({ length: 36 }, (_, k) => { const q = (k * Math.PI) / 18; const u = k % 2 ? 17 : 14.5; return `${k ? 'L' : 'M'}${(18 + u * Math.cos(q)).toFixed(1)} ${(19 + u * Math.sin(q)).toFixed(1)}`; }).join('')}z" fill="#c9281f" stroke="#141210" stroke-width="2.200"/><circle cx="18" cy="19" r="9.500" fill="none" stroke="#ffd9c9" stroke-width="2"/><path d="M19.500 12l-7 8h4.500l-1.500 6 7-8H18z" fill="#ffd9c9"/><circle cx="35" cy="35" r="7.500" fill="#dff3e4" stroke="#141210" stroke-width="2.200"/><path d="M31 32c3 1 4 4 3 7" stroke="#1f9a5a" stroke-width="2.600" fill="none"/></svg>`;
