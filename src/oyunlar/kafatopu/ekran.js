// Garaj — Kafa Topu'nun saha ekranı: tuval, skor tabelası, kumanda ve sesler. Tek kişilik ve online maç aynı ekranı kullanır.
import { W, H, GUCLER, TUSLAR } from './kafatopu.js';
import { kafaSahne } from './uc.js';
import { duzCiz } from './duz.js';
import { tuval } from '../atari/cizim.js';
import { efekt } from '../../platform/efekt.js';
import { yerinde } from '../../platform/efekt-gorsel.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KLAVYE = { ArrowLeft: 'sol', a: 'sol', ArrowRight: 'sag', d: 'sag', ArrowUp: 'zipla', w: 'zipla', ' ': 'vur', x: 'vur', k: 'vur', Shift: 'guc', e: 'guc', l: 'guc' };
const EN_AZ = 110; // kısa dokunuş da bir ağ turuna yetsin
const OK = (d) => `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

export const sahaHtml = (oynar = true) => `<div class="at-alan kt-saha"><canvas aria-label="Kafa Topu sahası"></canvas><div class="kt-tabela"></div><div class="kt-duyuru" aria-live="polite"></div><div class="kl-say" aria-live="assertive"></div><div class="at-perde" hidden></div></div>${oynar ? `<div class="kt-tus" role="group" aria-label="Kumanda"><button type="button" data-tus="sol" aria-label="Sola git">${OK('M15 4l-8 8 8 8')}</button><button type="button" data-tus="sag" aria-label="Sağa git">${OK('M9 4l8 8-8 8')}</button><button type="button" data-tus="guc" class="kt-guc" aria-label="Özel güç"><i></i><span>Güç</span></button><button type="button" data-tus="vur">Vur</button><button type="button" data-tus="zipla">Zıpla</button></div>` : ''}`;

/** kok içinde sahaHtml bulunmalı. kisi: [{ad, avatar}, …], yuz: iki kafa çizici, ben: 0 | 1 | -1 (izleyici). */
export function sahaKur(kok, { kisi, yuz, seyirci = [], ben = 0 }) {
  const alan = kok.querySelector('.kt-saha'); let c = alan.querySelector('canvas'); let sahne = kafaSahne(c, yuz, seyirci); let g;
  const duz = () => {
    const yeni = c.cloneNode(false); c.replaceWith(yeni); c = yeni; g = tuval(alan, W, H).g; sahne = null;
  };
  if (!sahne) duz();
  const tercih = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const basla = (ad, ...yer) => { if (!tercih?.matches) yerinde(ad, ...yer); };
   const tb = kok.querySelector('.kt-tabela'); const say = kok.querySelector('.kl-say'); const gucTus = kok.querySelector('.kt-guc');
  tb.innerHTML = [0, 1].map((i) => `<div class="kt-kisi t${i}">${kisi[i].avatar}<div><b>${esc(kisi[i].ad)}</b><i><u></u></i></div></div>`).join('<div class="kt-skor"><b></b><span></span></div>');
  const cubuk = tb.querySelectorAll('.kt-kisi u'); const skor = tb.querySelector('.kt-skor b'); const saat = tb.querySelector('.kt-skor span'); let once = null; let sonGeri = 0; const duyuru = kok.querySelector('.kt-duyuru'); let duyuruSaat = null;
  const basili = new Map(); const birakilan = new Map();
  const bas = (ad) => { if (!basili.has(ad)) basili.set(ad, performance.now()); birakilan.delete(ad); }; const birak = (ad) => { const b = basili.get(ad); if (b === undefined) return; basili.delete(ad); const bitis = b + EN_AZ; if (bitis > performance.now()) birakilan.set(ad, bitis); };
  const parmak = new Map(); const kap = kok.querySelector('.kt-tus'); const isle = () => kap?.querySelectorAll('[data-tus]').forEach((b) => b.classList.toggle('basili', basili.has(b.dataset.tus)));
  const parmakta = (e) => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.kt-tus [data-tus]'); return b?.dataset.tus ?? null; };
  const degis = (id, ad) => { const es = parmak.get(id); if (es === ad) return; parmak.delete(id); if (es && ![...parmak.values()].includes(es)) birak(es); if (ad) { parmak.set(id, ad); bas(ad); } isle(); };
  const son = (e) => { const es = parmak.get(e.pointerId); if (es === undefined) return; parmak.delete(e.pointerId); if (es && ![...parmak.values()].includes(es)) birak(es); isle(); };
  const dokun = (e) => { const ad = parmakta(e); if (!ad) return; e.preventDefault(); degis(e.pointerId, ad); }; kap?.addEventListener('pointerdown', dokun);
  const kay = (e) => { if (!parmak.has(e.pointerId)) return; const ad = parmakta(e); const es = parmak.get(e.pointerId); if (ad && ad !== es && ['sol', 'sag'].includes(ad) === ['sol', 'sag'].includes(es)) degis(e.pointerId, ad); }; // parmak kaldırmadan sol ile sağ arasında geçilir
  const hepsi = () => { parmak.clear(); basili.clear(); birakilan.clear(); isle(); }; const menu = (e) => e.preventDefault(); kap?.addEventListener('contextmenu', menu);
  const tusBul = (e) => KLAVYE[e.key.length === 1 ? e.key.toLowerCase() : e.key]; const asagi = (e) => { const ad = tusBul(e); if (!ad || !kap || e.target.closest?.('input,select,textarea') || (e.key === ' ' && e.target.closest?.('a,button:not([data-tus])'))) return; e.preventDefault(); if (!e.repeat) { bas(ad); isle(); } }; const yukari = (e) => { const ad = tusBul(e); if (ad) { birak(ad); isle(); } };
  const L = [['pointermove', kay], ['pointerup', son], ['pointercancel', son], ['keydown', asagi], ['keyup', yukari]]; L.forEach(([a, f]) => document.addEventListener(a, f)); window.addEventListener('blur', hepsi);

  const sesler = (s) => {
    const o = once; once = { ...s.say, skor: s.skor.join(), faz: s.faz, altin: s.altin }; if (!o || s.say.vurus < o.vurus) return; const yer = (px, py) => sahne?.yer(px, py) ?? [px / W, py / H]; const [x, y] = yer(s.top.x, s.top.y);
    if (s.say.vurus > o.vurus) efekt(s.alev > 1 ? 'patlama' : 'top', { perde: 0.9 + Math.min(0.5, Math.hypot(s.top.vx, s.top.vy) / 1200) }); if (s.say.sekme > o.sekme) efekt('tak'); if (s.say.direk > o.direk) { efekt('metal'); basla('kivilcim', c, x, y); } if (s.say.zipla > o.zipla) efekt('zipla');
    if (s.say.guc > o.guc) { const i = s.sonGuc; const p = s.o[i]; if (p) { efekt(p.guc === 'korna' ? 'duduk' : p.guc === 'kepenk' ? 'metal' : 'firlat', p.guc === 'korna' ? { perde: 0.4 } : {}); basla('yildiz', c, ...yer(p.x, p.y)); duyuru.textContent = `${kisi[i].ad}: ${GUCLER[p.guc].ad}!`; duyuru.className = `kt-duyuru acik t${i}`; clearTimeout(duyuruSaat); duyuruSaat = setTimeout(() => duyuru.classList.remove('acik'), 1500); } }
    if (s.say.gol > o.gol) { efekt('file'); efekt('tribun'); if (!sahne && (ben < 0 || s.golcu === ben)) basla('konfeti', c, 0.5, 0.35); } if (o.faz === 'hazir' && s.faz === 'oyun') efekt('duduk');
  };
  return {
    alan, ucBoyut: !!sahne,
    tus() { const n = performance.now(); let t = 0; for (const ad of basili.keys()) t |= TUSLAR[ad]; for (const [ad, z] of birakilan) if (z > n) t |= TUSLAR[ad]; else birakilan.delete(ad); return t; },
    ciz(s) {
      sesler(s); if (sahne && sahne.ciz(s) === false) { sahne.kapat(); duz(); } if (!sahne) duzCiz(g, s, yuz);
      const y = `${s.skor[0]} – ${s.skor[1]}`; if (skor.textContent !== y) skor.textContent = y; const k = Math.ceil(s.kalan); const z = s.altin ? 'Altın gol' : `${Math.floor(k / 60)}:${String(k % 60).padStart(2, '0')}`; if (saat.textContent !== z) saat.textContent = z; tb.classList.toggle('son', !s.altin && s.kalan < 10);
      s.o.forEach((p, i) => { cubuk[i].style.width = `${Math.round(p.dolu * 100)}%`; cubuk[i].parentNode.classList.toggle('dolu', p.dolu >= 1); });
      if (gucTus && ben >= 0) { const p = s.o[ben]; gucTus.firstChild.style.height = `${Math.round(p.dolu * 100)}%`; gucTus.classList.toggle('dolu', p.dolu >= 1); const ad = GUCLER[p.guc].ad; if (gucTus.lastChild.textContent !== ad) gucTus.lastChild.textContent = ad; }
      const b = Math.ceil(s.bekle); const yz = s.faz === 'gol' ? 'GOL!' : s.faz === 'hazir' ? (s.t < 3 ? String(b) : s.altin && s.bekle > 0.4 && s.skor[0] === s.skor[1] ? 'Altın gol!' : '') : ''; if (say.textContent !== yz) { if (yz.length === 1 && sonGeri !== yz) efekt('tik'); sonGeri = yz; say.textContent = yz; say.classList.toggle('kisa', yz.length > 1); }
    },
    kapat() { kap?.removeEventListener('pointerdown', dokun); kap?.removeEventListener('contextmenu', menu); hepsi(); clearTimeout(duyuruSaat); sahne?.kapat(); L.forEach(([a, f]) => document.removeEventListener(a, f)); window.removeEventListener('blur', hepsi); },
  };
}
