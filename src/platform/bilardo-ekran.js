// Garaj — Bilardo ekranı: 3B masa, nişan, güç çubuğu ve efe. Yalnız vuruşlar kaydedilir, hareket her telefonda yeniden oynar. Maç sürerken tam ekran.
import { EN, BOY, R, DELIK, vurus, nisan } from '../masa/bilardo-fizik.js';
import { beyazi, hedefler, konur, ISTAKA_MS } from '../masa/bilardo.js';
import { tekParmak } from '../oyunlar/atari/parmak.js';
import { efekt } from './efekt.js';
import { bilardoSahne } from './bilardo-uc.js';
import { cuhaDokusu, topRengi, CUHA_PAY } from './bilardo-doku.js';

const EN_AZ = 4; // bundan az çekilen ıstaka vurmaz
const sikistir = (x, a, b) => Math.max(a, Math.min(b, x));
/** Sıra gelince ıstakanın baktığı yön: önü açık en yakın hedef, yoksa en yakın hedef. */
export function ilkNisan(s, o, yer) { const i = beyazi(s, o); const b = yer[i]; const l = hedefler(s, o).filter((k) => yer[k]).map((k) => ({ k, yon: [yer[k][0] - b[0], yer[k][1] - b[1]] })).sort((a, c) => Math.hypot(...a.yon) - Math.hypot(...c.yon)); const q = l.find((x) => nisan(yer, i, ...x.yon).i === x.k) ?? l[0]; const y = q?.yon ?? [0, -1]; const u = Math.hypot(...y) || 1; return [y[0] / u, y[1] / u]; }
/** Kumandadaki vuruşu kayıt metnine çevirir. */
export function vurusMetni({ yon, g, ex, ey, koy }) { const u = Math.hypot(...yon); const e = Math.hypot(ex, ey); const k = e > 9.2 ? 9.2 / e : 1; return ['v', Math.round((yon[0] / u) * 20000), Math.round((yon[1] / u) * 20000), sikistir(Math.round(g), 1, 100), Math.round(ex * k), Math.round(ey * k), ...(koy ? [Math.round(koy[0] * 100), Math.round(koy[1] * 100)] : [])].map((x) => (x === 0 ? 0 : x)).join('|'); }
export const sokulan = (s, o) => { const k = s.grup[o]; if (k === null) return 0; let n = 0; for (let i = k ? 9 : 1; i < (k ? 16 : 8); i++) if (!s.yer[i]) n++; return n; };
const FAUL = { iska: 'Hiçbir topa değmedi', yanlis: 'Önce yanlış topa değdi', beyaz: 'Beyaz deliğe girdi', bant: 'Değdikten sonra ne top girdi ne banda değen oldu' };
const GRUP = ['düz', 'çizgili'];
export function sonMetni(s, b, ad) {
  const q = s.son; if (!q) return ''; const kim = q.o === b ? 'Sen' : ad(q.o).split(' ')[0]; if (q.sonuc === 'faul') return `${kim}: ${FAUL[q.faul]}. Faul, beyaz rakibin elinde.`;
  const t = { girdi: q.secti !== undefined ? `Top girdi, grubu ${GRUP[q.secti]} toplar oldu.` : 'Top girdi, sıra sürüyor.', bos: s.tur === 3 ? 'İki topa birden değemedi, sıra geçti.' : 'Kendi topu girmedi, sıra geçti.', sayi: 'İki topa da değdi, 1 sayı!', sekiz: '8 topu soktu!', kayip: q.faul ? '8 topu faulle soktu.' : '8 topu erken soktu.' }[q.sonuc]; return `${kim}: ${t}${q.dondu ? ' 8 top noktasına döndü.' : ''}`;
}
const OK = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
/** Masa öğesi: sayfa yeniden çizilse de aynı tuval yerine takılır; nişan ve hareket kesilmez. */
function masa(tur, at) {
  const el = document.createElement('div'); el.className = 'bl-oda'; el.innerHTML = `<canvas width="402" height="702" role="img" aria-label="Bilardo masası"></canvas><b class="kp-yazi" aria-hidden="true"></b>
    <div class="bl-guc" role="slider" tabindex="0" aria-label="Vuruş gücü: aşağı çek, bırak" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i><u></u><span>Çek<br>bırak</span></div>
    <div class="bl-kol"><button class="bl-efe" data-b="efe" aria-label="Beyaz topun neresine vurulacağını seç" aria-expanded="false"><i></i></button><button data-b="sol" aria-label="Nişanı azıcık sola çevir">${OK('M15 5l-7 7 7 7')}</button><button data-b="sag" aria-label="Nişanı azıcık sağa çevir">${OK('M9 5l7 7-7 7')}</button><button data-b="bakis" aria-pressed="false" aria-label="Istakanın arkasından bak">${OK('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z')}</button></div>
    <div class="bl-nokta" hidden><p>Beyazın neresine vuracaksın?</p><div class="bl-buyuk"><i></i></div><div><button class="kucuk" data-b="orta">Ortala</button><button class="kucuk ana" data-b="tamam">Tamam</button></div></div>`;
  const q = (x) => el.querySelector(x); const tuval = q('canvas'); let bosluk = { ust: 4, alt: 4, sol: 4, sag: 4 }; const uc = bilardoSahne(tuval, tur, () => bosluk); if (!uc) el.classList.add('duz'); const c = uc ? null : tuval.getContext('2d'); const cuha = uc ? null : cuhaDokusu(tur === 8); const K = 3; const P = 17;
  const n = { el, s: null, b: -1, oynar: false, gorulen: null, oynatma: null, duz: !uc, bitti: () => {} }; let kapandi = false; let kosuyor = false; let onceki = 0; let birikim = 0; let anahtar = ''; let gonderilen = -1;
  let yon = [0, -1]; let g = 0; let efe = [0, 0]; let koy = null; let bakis = 'masa';
  const benim = () => n.oynar && !n.oynatma && gonderilen !== n.s.atis; const top = () => beyazi(n.s, n.b); const yer = () => (koy ? n.s.yer.map((p, i) => (i === 0 ? koy : p)) : n.s.yer); const cevir = (a) => { const [x, y] = yon; yon = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
  const nokta = (e) => { const r = tuval.getBoundingClientRect(); return uc ? uc.masa(e.clientX - r.left, e.clientY - r.top) : [((e.clientX - r.left) / r.width) * (EN + 2 * P) - P, ((e.clientY - r.top) / r.height) * (BOY + 2 * P) - P]; };
  const goster = () => { const a = benim(); el.classList.toggle('benim', a); if (!a) efeAc(false); q('.bl-guc i').style.height = `${g}%`; q('.bl-guc u').style.top = `${g}%`; q('.bl-guc').setAttribute('aria-valuenow', Math.round(g)); for (const x of el.querySelectorAll('.bl-efe i,.bl-buyuk i')) { x.style.left = `${50 + efe[0] * 4}%`; x.style.top = `${50 - efe[1] * 4}%`; } };
  const efeAc = (ac) => { q('.bl-nokta').hidden = !ac; q('.bl-efe').setAttribute('aria-expanded', ac); };
  const vur = () => { const guc = g; g = 0; if (!benim() || guc < EN_AZ) { goster(); return; } if (koy && !konur(n.s, ...koy)) { efekt('yasak'); goster(); return; } gonderilen = n.s.atis; at(vurusMetni({ yon, g: guc, ex: efe[0], ey: efe[1], koy })); goster(); };

  function ciz() {
    const { s } = n; if (!s) return; const o = n.oynatma; const d = o ? { yer: o.h.p, i: o.son.i, dusen: o.h.dusen, n: o.h.n, dt: o.dt, bakis: 'masa', yon: [o.son.dx, o.son.dy] } : { yer: yer(), i: n.b >= 0 ? top() : 0, bakis: 'masa' };
    if (o && o.t < 260) d.istaka = { cek: o.t < 0 ? (3 + o.son.g * 0.3) * Math.min(1, (-o.t / ISTAKA_MS) * 1.6) : 0, ex: o.son.ex, ey: o.son.ey };
    if (benim()) { const h = nisan(d.yer, d.i, ...yon); const l = hedefler(s, n.b); Object.assign(d, { bakis, yon, nisan: h, dogru: h.i === null || l.includes(h.i), vurgu: s.tur === 8 && s.grup[n.b] !== null ? l : [], istaka: { cek: 2 + g * 0.3, ex: efe[0], ey: efe[1] }, el: s.elde ? { olur: !koy || konur(s, ...koy) } : null }); }
    if (uc) uc.ciz(d); else duzCiz(d);
  }
  function duzCiz(d) {
    c.setTransform(K, 0, 0, K, P * K, P * K); c.fillStyle = '#6b3416'; c.fillRect(-P, -P, EN + 2 * P, BOY + 2 * P); c.drawImage(cuha, -CUHA_PAY, -CUHA_PAY, EN + 2 * CUHA_PAY, BOY + 2 * CUHA_PAY); c.strokeStyle = tur === 8 ? '#0e6b3f' : '#14587c'; c.lineWidth = 4; c.strokeRect(-2, -2, EN + 4, BOY + 4); if (tur === 8) for (const [x, y, r] of DELIK) { c.fillStyle = '#0a0a0a'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    const b = d.yer[d.i]; if (d.nisan && b) { c.strokeStyle = d.dogru ? '#fff' : '#ff5a46'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(...b); c.lineTo(...d.nisan.yer); c.stroke(); c.beginPath(); c.arc(...d.nisan.yer, R, 0, 7); c.stroke(); if (d.nisan.yon) { const [x, y] = d.nisan.yer; const [a, e] = d.nisan.yon; c.strokeStyle = '#ffd23f'; c.beginPath(); c.moveTo(x + a * 3 * R, y + e * 3 * R); c.lineTo(x + a * (3 * R + 18), y + e * (3 * R + 18)); c.stroke(); } }
    d.yer.forEach((p, i) => { if (!p) return; const [x, y] = p; const cizgili = tur === 8 && i > 8; c.fillStyle = '#0006'; c.beginPath(); c.arc(x + 0.7, y + 1, R, 0, 7); c.fill(); c.fillStyle = cizgili ? '#f9f5ea' : topRengi(i, tur); c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); if (cizgili) { c.save(); c.clip(); c.fillStyle = topRengi(i, tur); c.fillRect(x - R, y - 1.6, 2 * R, 3.2); c.restore(); } if (tur === 8 && i) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 1.5, 0, 7); c.fill(); c.fillStyle = '#141210'; c.font = '800 2px Manrope,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i, x, y + 0.1); } if (d.vurgu?.includes(i) || (d.el && i === d.i)) { c.strokeStyle = d.el && i === d.i && !d.el.olur ? '#ff4a36' : '#ffd23f'; c.lineWidth = 0.5; c.beginPath(); c.arc(x, y, R + 0.8, 0, 7); c.stroke(); } });
    if (d.istaka && b) { const u = Math.hypot(...d.yon); const [a, e] = [d.yon[0] / u, d.yon[1] / u]; const k = R + 0.6 + d.istaka.cek; c.strokeStyle = '#e3bd80'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(b[0] - a * k, b[1] - e * k); c.lineTo(b[0] - a * (k + 90), b[1] - e * (k + 90)); c.stroke(); }
  }
  /** Yazıların ve çubuğun kapladığı yer; masa aralarına sığdırılır. */
  n.olc = () => { const r = tuval.getBoundingClientRect(); const tam = el.closest('.kp-tam'); if (!tam) { bosluk = { ust: 4, alt: 4, sol: 4, sag: 54 }; return; } const k = (x) => x?.getBoundingClientRect(); const u = k(tam.querySelector('.kp-ust')); const a = k(q('.bl-kol')); const s = k(q('.bl-guc')); const yan = u && u.right < r.left + r.width * 0.5; bosluk = { ust: yan || !u ? 6 : Math.round(u.bottom - r.top + 4), alt: yan || !a?.height ? 6 : Math.round(r.bottom - a.top + 4), sol: yan ? Math.round(u.right - r.left + 6) : 4, sag: s?.width ? Math.round(r.right - s.left) : 58 }; };
  window.addEventListener('resize', n.olc);
  const bitir = () => { const o = n.oynatma; n.oynatma = null; if (o?.son.sonuc === 'faul' || o?.son.sonuc === 'sayi') { const y = q('.kp-yazi'); y.textContent = o.son.sonuc === 'faul' ? 'Faul!' : 'Sayı!'; y.classList.add('acik'); setTimeout(() => y.classList.remove('acik'), 1300); } hazirla(); goster(); n.bitti(); };
  const calis = (o, ms) => { const once = o.t; o.t += ms; if (o.t < 0) return; if (once < 0) efekt('bilye', { perde: 0.75 }); birikim += ms; let adim = 0; while (birikim >= 1000 / 300 && !o.h.dur) { birikim -= 1000 / 300; o.h.adimla(); adim++; } o.dt = adim / 300; for (; o.ses < o.h.ses.length; o.ses++) { const [ad, v] = o.h.ses[o.ses]; if (ad === 'delik') efekt('tokmak'); else if (ad === 'bant') { if (v > 30) efekt('tak', { perde: 0.6 }); } else if (v > 8) efekt('bilye', { perde: 0.9 + Math.min(0.4, v / 1200) }); } if (o.h.dur) { o.son2 = (o.son2 ?? 0) + ms; if (o.son2 > 350) bitir(); } };
  function dongu(t) { if (kapandi || !el.isConnected) { kosuyor = false; return; } const ms = Math.min(60, t - onceki); onceki = t; if (n.oynatma) calis(n.oynatma, ms); ciz(); requestAnimationFrame(dongu); }
  n.surdur = () => { if (!kosuyor && !kapandi) { kosuyor = true; onceki = performance.now(); requestAnimationFrame(dongu); } };
  /** Yeni sırada nişan, güç ve efe baştan. */
  const hazirla = () => { const { s } = n; const a = `${s.atis}|${s.sira}|${n.oynar}|${!!n.oynatma}`; if (a === anahtar) return; anahtar = a; g = 0; efe = [0, 0]; koy = null; if (n.oynar && !n.oynatma) yon = ilkNisan(s, n.b, s.yer); };
  n.guncelle = (s, b, oynar) => { n.b = b; n.oynar = oynar; if (n.gorulen === null) n.gorulen = s.atis; else if (s.son && s.atis > n.gorulen) { n.gorulen = s.atis; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { birikim = 0; n.oynatma = { son: s.son, h: vurus(s.son.yer, s.son, s.tur === 8), t: -ISTAKA_MS, ses: 0, dt: 0 }; } } n.s = s; hazirla(); goster(); };

  let tut = null;
  tekParmak(tuval, {
    bas(e) { if (!benim()) return false; const p = nokta(e); if (!q('.bl-nokta').hidden) { efeAc(false); return false; } e.preventDefault(); const b = yer()[top()]; const el0 = n.s.elde && bakis === 'masa' && p && Math.hypot(p[0] - b[0], p[1] - b[1]) < 11; tut = { ne: el0 ? 'tasi' : 'nisan', p, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pay: el0 ? [b[0] - p[0], b[1] - p[1]] : null, yol: 0 }; },
    kay(e) {
      if (!tut || !benim()) return; const p = nokta(e); tut.yol = Math.max(tut.yol, Math.hypot(e.clientX - tut.x0, e.clientY - tut.y0)); const b = yer()[top()];
      if (tut.ne === 'tasi') { if (p && tut.yol > 4) { const mut = n.s.elde === 'mutfak' ? 150 : R; koy = [sikistir(p[0] + tut.pay[0], R, EN - R), sikistir(p[1] + tut.pay[1], mut, BOY - R)].map((v) => Math.round(v * 100) / 100); } }
      else if (bakis === 'istaka') cevir((e.clientX - tut.x) * -0.0022); else if (p && tut.p && Math.hypot(p[0] - b[0], p[1] - b[1]) > 7 && Math.hypot(tut.p[0] - b[0], tut.p[1] - b[1]) > 7) { let a = Math.atan2(p[1] - b[1], p[0] - b[0]) - Math.atan2(tut.p[1] - b[1], tut.p[0] - b[0]); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; if (tut.yol > 7) cevir(a * 0.6); }
      tut.p = p; tut.x = e.clientX; tut.y = e.clientY;
    },
    kalk(e) { const t = tut; tut = null; if (!t || !benim()) return; if (t.ne === 'nisan' && t.yol <= 7 && bakis === 'masa') { const p = nokta(e); const b = yer()[top()]; if (p && Math.hypot(p[0] - b[0], p[1] - b[1]) > R) { const u = Math.hypot(p[0] - b[0], p[1] - b[1]); yon = [(p[0] - b[0]) / u, (p[1] - b[1]) / u]; } } },
    iptal() { tut = null; },
  });
  const cubuk = q('.bl-guc'); let cy = 0; tekParmak(cubuk, { bas(e) { if (!benim()) return false; e.preventDefault(); efeAc(false); cy = e.clientY; }, kay(e) { g = sikistir(((e.clientY - cy) / (cubuk.clientHeight * 0.86)) * 100, 0, 100); goster(); }, kalk: vur, iptal() { g = 0; goster(); } });
  cubuk.addEventListener('keydown', (e) => { if (!benim()) return; const d = { ArrowDown: 5, ArrowUp: -5 }[e.key]; if (d) { g = sikistir(g + d, 0, 100); goster(); } else if (e.key === 'Enter' || e.key === ' ') vur(); else return; e.preventDefault(); e.stopPropagation(); });
  const buyuk = q('.bl-buyuk'); const sec = (e) => { const r = buyuk.getBoundingClientRect(); const a = ((e.clientX - r.left) / r.width - 0.5) * 25; const b = -((e.clientY - r.top) / r.height - 0.5) * 25; const u = Math.hypot(a, b); const k = u > 9.2 ? 9.2 / u : 1; efe = [a * k, b * k]; goster(); }; tekParmak(buyuk, { bas(e) { e.preventDefault(); sec(e); }, kay: sec });
  let bas = null; const ince = (k) => { cevir(k * 0.0035); }; for (const [ad, k] of [['sol', -1], ['sag', 1]]) { const d = q(`[data-b=${ad}]`); const birak = () => { clearInterval(bas); bas = null; }; d.addEventListener('pointerdown', () => { birak(); if (!benim()) return; bas = setInterval(() => ince(k * 1.5), 50); }); for (const o of ['pointerup', 'pointercancel', 'pointerleave']) d.addEventListener(o, birak); d.addEventListener('click', (e) => { e.stopPropagation(); if (benim()) ince(k); }); }
  el.addEventListener('click', (e) => { const d = e.target.closest('button'); if (!d) return; e.stopPropagation(); const b = d.dataset.b; if (b === 'efe') efeAc(q('.bl-nokta').hidden); if (b === 'orta') { efe = [0, 0]; goster(); } if (b === 'tamam') efeAc(false); if (b === 'bakis') { bakis = bakis === 'masa' ? 'istaka' : 'masa'; d.setAttribute('aria-pressed', bakis === 'istaka'); } });
  n.kapat = () => { kapandi = true; clearInterval(bas); window.removeEventListener('resize', n.olc); uc?.kapat(); }; return n;
}
const kucukTop = (i, tur, yok) => `<i class="bl-top ${tur === 8 && i > 8 ? 'cz' : ''} ${yok ? 'yok' : ''}" style="--r:${topRengi(i, tur)}"></i>`;
export const bilardo = {
  not: (o, i) => (o.s.tur === 3 ? `${o.s.skor[i]} sayı` : o.s.grup[i] === null ? '' : `${sokulan(o.s, i)} top`),
  ciz(e) {
    const { s, b, yerel } = e; yerel.masa ??= masa(s.tur, (h) => yerel.at?.(h)); const a = yerel.masa; a.guncelle(s, b, s.sira === b && e.oynar); a.bitti = () => yerel.ciz?.(); const oyn = a.oynatma; const tam = !a.duz && !yerel.kpKucuk && !(s.bitti && !oyn);
    queueMicrotask(() => { const yer = document.querySelector('[data-bilardo]'); if (yer && a.el.parentNode !== yer) yer.append(a.el); a.olc(); a.surdur(); if (!tam && !yerel.kaydi && !s.bitti) { yerel.kaydi = true; setTimeout(() => document.querySelector('.kp-skor')?.scrollIntoView({ block: 'start' }), 80); } });
    const g = oyn ? { ...s, yer: oyn.son.yer, skor: oyn.son.skor, grup: oyn.son.grup } : s; const sol = b < 0 ? 0 : b; const uc = s.tur === 3; const puan = (i) => (uc ? g.skor[i] : sokulan(g, i));
    const kisi = (i) => `<div class="kp-kisi t${i} ${!oyn && e.sirada(i) ? 'sirada' : ''}">${e.av(i)}<span>${i === b ? 'Sen' : e.ad(i).split(' ')[0]}</span>${uc ? kucukTop(i, 3) : ''}</div>`;
    const sira = (i) => `<span>${uc || g.grup[i] === null ? '' : [1, 2, 3, 4, 5, 6, 7].map((k) => k + (g.grup[i] ? 8 : 0)).map((k) => kucukTop(k, 8, !g.yer[k])).join('')}</span>`; const toplar = uc ? '' : `<div class="bl-toplar">${g.grup[0] === null ? '<span>Gruplar belli değil: ilk sokulan top belirler.</span>' : sira(sol) + sira(1 - sol)}</div>`;
    const benim = !oyn && s.sira === b; const k = s.grup[sol]; const h = uc ? 'Öteki iki topa da değ.' : s.acilis ? 'Topları dağıt.' : k === null ? 'İstediğin topu sok.' : hedefler(s, sol)[0] === 8 ? 'Topların bitti, 8 topu sok!' : `${GRUP[k] === 'düz' ? 'Düz' : 'Çizgili'} topları sok.`;
    const metin = s.bitti && !oyn ? '' : oyn ? 'Toplar hareketli…' : benim ? `Sıra sende. ${h}` : s.sira >= 0 ? `Sıra: ${e.ad(s.sira)}` : ''; const son = oyn ? '' : sonMetni(s, b, e.ad); const ipucu = benim && s.elde ? (s.elde === 'mutfak' ? 'Beyazı çizginin altında sürükleyebilirsin.' : 'Beyaz elinde: sürükle, istediğin yere koy.') : '';
    const tablo = `<div class="kp-skor">${kisi(sol)}<b>${puan(sol)}<i>–</i>${puan(1 - sol)}</b>${kisi(1 - sol)}</div>${toplar}<p class="km-sure">${uc ? `${s.hedef} sayı yapan kazanır` : ''}${s.bitti || oyn ? '' : `${uc ? '. ' : ''}Kalan süre ${e.saat}`}</p>`;
    if (tam) return `<div class="pk-tam kp-tam bl-tam"><div data-bilardo></div><div class="kp-ust">${tablo}</div><div class="kp-alt"><p class="ms-durum ${benim ? 'benim' : ''}" aria-live="polite">${metin}</p><p class="kp-son">${ipucu || son}</p></div><button class="pk-boy" data-kp="boy" aria-label="Tam ekrandan çık"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button></div>`;
    return `${tablo}<div data-bilardo></div>${!a.duz && !s.bitti ? '<button class="kucuk pk-boy" data-kp="boy">Tam ekran</button>' : ''}${metin ? `<p class="ms-durum ${benim ? 'benim' : ''}" aria-live="polite">${metin}</p>` : ''}${ipucu || son ? `<p class="kp-son">${ipucu || son}</p>` : ''}<p class="not">Parmağını kaydırıp nişan al ya da hedefe dokun. Sağdaki çubuğu aşağı çekip bırak: ne kadar çekersen o kadar sert vurur.</p>`;
  },
  sonra({ yerel, oyna, ciz }) { yerel.ciz = ciz; yerel.at = (h) => oyna(h); },
  tikla({ yerel, ciz }, x) { if (x.kp === 'boy') { yerel.kpKucuk = !yerel.kpKucuk; ciz(); } },
  kapat(yerel) { yerel.masa?.kapat(); },
};
export const BILARDO_SIMGE = '<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><path d="M5 41L31 15" stroke="#e3bd80" stroke-width="4.500" stroke-linecap="round"/><path d="M5 41l9-9" stroke="#5a1f16" stroke-width="5" stroke-linecap="round"/><circle cx="29" cy="19" r="13" fill="#17181c" stroke="#141210" stroke-width="2.200"/><circle cx="29" cy="18" r="6.500" fill="#fbf8ef"/><text x="29" y="21.800" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="10.500" fill="#16171a">8</text></svg>';
