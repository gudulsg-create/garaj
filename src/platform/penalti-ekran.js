import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
import { sesBaglami } from './kasa-sesi.js';
// Garaj — Penaltı'nın sıralı düzen ekranı: bir oyuncu vurur, öbürü kurtarır, sonra yer değişirler.
import { YAVAS, SERT, hedefBolge, muhur } from '../masa/penalti.js';
import { penaltiStadi, kaleNokta, nisanYeri, vurusAni } from './penalti-stad.js';

const PK_YAZI = { gol: 'GOL!', kurtardi: 'KURTARDI!', aut: 'AUT!' }; const PK_SURE = 3000; const PK_BEKLE = 5000; // rakibin sayfası bu sürede işaret vermezse klasik düzen
const PK_YER = ['Sol üst köşe', 'Orta', 'Sağ üst köşe', 'Sol alt köşe', 'Orta', 'Sağ alt köşe']; const PK_ATLA = [[0, 'Sol yukarı', '↖'], [2, 'Sağ yukarı', '↗'], [3, 'Sol yere', '↙'], [1, 'Yerinde dur', '●'], [5, 'Sağ yere', '↘']];
const pkRenk = (i) => (i ? '#1b56a0' : '#c9281f'); const pkKaleci = (i) => (i ? '#27a3dc' : '#f0842a'); const pkSayi = (h) => parseInt(h.slice(1), 16); const pkTur = 750; // güç çubuğunun tek yönü (ms)
const pkOku = (k) => { try { return JSON.parse(localStorage.getItem(k) ?? sessionStorage.getItem(k) ?? 'null'); } catch { return null; } }; const pkSakla = (k, v) => { for (const d of [localStorage, sessionStorage]) try { d.setItem(k, JSON.stringify(v)); return; } catch { /* sıradaki depo */ } };
const pkTuz = () => [...crypto.getRandomValues(new Uint32Array(4))].map((x) => x.toString(36)).join('').padEnd(16, '0').slice(0, 24); const pkAnahtar = (id, b) => `garaj-penalti-${id}-${b}`;
const pkGuc = (y) => { const t = (performance.now() - y.gucBas) / pkTur; const k = t % 2; return Math.min(99, Math.max(0, Math.round((k > 1 ? 2 - k : k) * 99))); };
const pkNisan = (y) => [8 - y.nokta[0], 8 - y.nokta[1]]; // topun sağına vurursan sola, altına vurursan yukarı gider

/** Sıralı düzen mi? null: rakibin işareti bekleniyor. */
export function penaltiDuzen(s, yerel) { if (s.mod) return s.mod === 'sirali'; if (s.bitti) return false; yerel.pkIlk ??= performance.now(); return performance.now() - yerel.pkIlk < PK_BEKLE ? null : false; }

/** Parmağın topta dokunduğu yer (0–8, 0–8). Ekran yenilenip top sayfadan kalktıysa kutusu 0 olur: null. */
export function nisanOku(r, cx, cy) { let x = ((cx - r.left) / r.width) * 104 - 52; let y = ((cy - r.top) / r.height) * 104 - 52; if (!Number.isFinite(x) || !Number.isFinite(y)) return null; const u = Math.hypot(x, y); if (u > 48) { x *= 48 / u; y *= 48 / u; } const k = (v) => Math.min(8, Math.max(0, Math.round(v / 8.5) + 4)); return [k(x), k(-y)]; }
function pkNisanSvg(y) { const [nx, ny] = pkNisan(y); const [cx, cy] = kaleNokta(...nisanYeri(nx, ny)); return `<g class="pk-nisan"><circle cx="${cx}" cy="${cy}" r="17"/><path d="M${cx - 25} ${cy}h14M${cx + 11} ${cy}h14M${cx} ${cy - 25}v14M${cx} ${cy + 11}v14"/></g>`; }
function pkKaleSvg(sec) { return PK_ATLA.map(([z, ad, ok]) => { const k = z % 3 - 1; const [a, b] = z === 1 ? [[-0.72, 2.2], [0.72, 0.12]] : [[k * 1.68 - 0.86, z < 3 ? 2.28 : 1.12], [k * 1.68 + 0.86, z < 3 ? 1.24 : 0.08]]; const [x, y] = kaleNokta(...a); const [u, w] = kaleNokta(...b); return `<g data-bolge="${z}" role="button" tabindex="0" aria-label="${ad}" aria-pressed="${sec === z}" class="pk-bolge ${sec === z ? 'secili' : ''}"><rect x="${x}" y="${y}" width="${u - x}" height="${w - y}" rx="8"/><text x="${(x + u) / 2}" y="${(y + w) / 2 + 9}">${ok}</text></g>`; }).join(''); }
const pkTop = (n) => `<svg class="pk-top" viewBox="-52 -52 104 104" role="img" aria-label="Topa nereden vuracağını seç"><circle r="48" fill="#fbfaf5" stroke="#141210" stroke-width="3"/><g fill="#1d1b19"><path d="M0-15l14.300 10.400-5.500 16.700H-8.800l-5.500-16.700z"/><path d="M-14-46.300h28L9-35H-9zM42.500-22.500l5 14-4 15.500-9.500-14zM36 31.500L22 42.500l-3-12.500 11-7zM-36 31.500L-22 42.500l3-12.500-11-7zM-42.500-22.500l-5 14 4 15.500 9.500-14z"/></g><g stroke="#1d1b19" stroke-width="2"><path d="M0-15V-35M14.300-4.600L34-9M8.800 12L20 30M-8.800 12L-20 30M-14.300-4.600L-34-9"/></g><g class="pk-nokta" ${n ? `transform="translate(${(n[0] - 4) * 9.5} ${(4 - n[1]) * 9.5})"` : 'visibility="hidden"'}><circle r="10" fill="#c9281f" stroke="#fff" stroke-width="3.500"/><circle r="2.500" fill="#fff"/></g></svg>`;

export const penaltiSirali = {
  /** Maç sürerken tam ekran; küçültülünce ve maç bitince masa sayfasının içinde. */
  ciz(e, kisa) {
    const ic = penaltiSirali.govde(e, kisa); const { s, yerel } = e; const oynuyor = yerel.pkOynat && performance.now() - yerel.pkOynat < PK_SURE; if (s.bitti && !oynuyor) return ic; if (yerel.pkKucuk) return `${ic}<button class="kucuk pk-boy" data-pk="boy">Tam ekran</button>`;
    return `<div class="pk-tam">${ic}<button class="pk-boy" data-pk="boy" aria-label="Tam ekrandan çık"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button></div>`;
  },
  govde(e, kisa) {
    const { s, b, yerel } = e; if (yerel.stad === undefined) { try { yerel.stad = penaltiStadi(); } catch { yerel.stad = null; } } const n = s.vur[0].length + s.vur[1].length; if (yerel.pkN === undefined) yerel.pkN = n; else if (n > yerel.pkN) { yerel.pkN = n; yerel.pkOynat = performance.now(); penaltiSesi(s, yerel.pkOynat); yerel.nokta = null; yerel.atla = null; }
    const gecen = yerel.pkOynat ? performance.now() - yerel.pkOynat : Infinity; const g = gecen < PK_SURE ? s.son : null; const gizli = g && gecen < vurusAni(g) + 60; const ilk = b < 0 ? 0 : b; const v = g ? g.i : s.bitti ? s.son?.i ?? s.vuran : s.vuran; const gol = (i) => s.skor[i] - (gizli && g.i === i && g.sonuc === 'gol' ? 1 : 0);
    const nokta = (i) => `<span class="pn-nokta">${Array.from({ length: Math.max(s.atis, s.vur[0].length, s.vur[1].length) }, (_, k) => { const x = gizli && g.i === i && k === s.vur[i].length - 1 ? null : s.vur[i][k]; return `<i class="${x ? (x.sonuc === 'gol' ? 'gol' : 'yok') : ''}"></i>`; }).join('')}</span>`;
    const skor = `<div class="kp-skor">${[ilk, 1 - ilk].map((i, k) => `<div class="kp-kisi t${i}">${e.av(i)}<span>${kisa(e, i)}${nokta(i)}</span></div>${k ? '' : `<b>${gol(ilk)}<i>–</i>${gol(1 - ilk)}</b>`}`).join('')}</div>`;
    yerel.stad?.guncelle({ g, vurucu: pkSayi(pkRenk(v)), kaleci: pkSayi(pkKaleci(1 - v)), gec: g ? Math.round(gecen) : 0 }); if (yerel.stad) queueMicrotask(() => { const yer = document.querySelector('.pk-tam') ?? document.querySelector('.pk-kutu'); if (yer && yerel.stad.el.parentNode !== yer) yer.prepend(yerel.stad.el); });
    const kutu = (ic, serit = '', sinif = '') => `<div class="pn-kutu pk-kutu ${yerel.stad ? '' : 'duz'}">${serit ? `<p class="pk-serit ${sinif}">${serit}</p>` : ''}<svg class="pk-kat" viewBox="0 0 400 500" role="img" aria-label="Kale">${ic}</svg>`;
    if (g) { const t = vurusAni(g) + 60 - Math.round(gecen); return `${skor}<p class="km-sure">${Math.ceil(s.vur[g.i].length)}. penaltı, toplam ${s.atis}</p>${kutu('', g.i === b ? 'Sen vuruyorsun' : g.i === 1 - b ? 'Kalede sensin' : `${kisa(e, g.i)} vuruyor`, g.i === b ? 'vur' : 'kal')}<b class="pn-yazi pk-son ${g.sonuc}" style="animation-delay:${t}ms;--gec:${t}ms">${PK_YAZI[g.sonuc]}</b></div><div class="pk-alt"><p class="ms-durum" aria-live="polite">${gizli ? '&nbsp;' : g.sonuc === 'aut' ? `${kisa(e, g.i)} fazla sert ${g.i === b ? 'vurdun' : 'vurdu'}, top dışarıda.` : g.sonuc === 'gol' ? `${PK_YER[g.bolge]}, güç ${g.guc}.` : `${kisa(e, 1 - g.i)} ${1 - g.i === b ? 'kurtardın' : 'kurtardı'}.`}</p></div>`; }
    if (s.bitti) return `${skor}${kutu('')}</div>`;
    const kac = Math.ceil(s.no / 2); const uz = kac > s.atis ? 'Uzatma' : `${kac}. penaltı, toplam ${s.atis}`; const ust = `${skor}<p class="km-sure">${uz}. Kalan süre ${e.saat}</p>`; const benim = b >= 0 && e.s.aktif[b]; const vuran = b === s.vuran;
    if (!benim || s.faz === 'ac' || s.muhur[b] || yerel.pkGitti === s.no) return `${ust}${kutu('', !benim ? `${kisa(e, s.vuran)} vuracak` : vuran ? 'Sen vuruyorsun' : 'Kalede sensin', vuran ? 'vur' : 'kal')}</div><div class="pk-alt"><p class="ms-durum" aria-live="polite">${!benim ? 'Oyuncular hazırlanıyor…' : vuran ? 'Vuruşun hazır. Kaleci karar veriyor…' : 'Atlayışın hazır. Rakibin vuracak…'}</p></div>`;
    if (!vuran) { const sec = yerel.atla ?? null; return `${ust}${kutu(pkKaleSvg(sec), 'Kalede sensin: kurtar!', 'kal gir')}</div><div class="pk-alt"><p class="ms-durum benim" aria-live="polite">${sec === null ? 'Nereye atlayacaksın? Kalede dokun.' : `${PK_ATLA.find((x) => x[0] === sec)[1]}.`}</p><button class="ana pk-vur" data-pk="atla" ${sec === null ? 'disabled' : ''}>${sec === 1 ? 'Yerinde dur' : 'Atla!'}</button><p class="not">Doğru köşeye atlarsan kurtarırsın. Yavaş topta doğru yana atlaman yeter.</p></div>`; }
    const y = yerel.nokta; return `${ust}${kutu(y ? pkNisanSvg(yerel) : '', 'Sıra sende: vur!', 'vur gir')}</div>
      <div class="pk-alt"><div class="pk-panel"><div class="pk-sol">${pkTop(y)}</div><div class="pk-sag"><p class="ms-durum benim" data-pk-yer aria-live="polite">${y ? `Hedef: ${PK_YER[hedefBolge(...pkNisan(yerel))].toLocaleLowerCase('tr')}` : '1. Topa vuracağın noktaya dokun'}</p>
      <div class="pk-guc" aria-hidden="true"><i style="left:${YAVAS}%;width:${SERT - YAVAS}%"></i><i class="sert" style="left:${SERT}%;right:0"></i>${y ? `<b style="animation-duration:${pkTur}ms;animation-delay:-${Math.round((performance.now() - yerel.gucBas) % (2 * pkTur))}ms"></b>` : ''}</div><p class="pk-et"><span>Yavaş</span><span>Temiz</span><span>Aut riski</span></p>
      <button class="ana pk-vur" data-pk="vur" ${y ? '' : 'disabled'}>${y ? 'Vur!' : '2. Gücü yakala, vur'}</button></div></div><p class="not">Topun sağına vurursan sola, altına vurursan yukarı gider. Çubuk yeşildeyken vur: kırmızıda aut riski var, yavaş topa kaleci daha kolay yetişir.</p></div>`;
  },
  sonra({ o, b, yerel, oyna, ciz, id }) {
    const { s } = o; clearTimeout(yerel.zaman); if (b >= 0 && !s.mod && !s.bitti && !s.hazir[b] && !yerel.pkHazir) { yerel.pkHazir = true; oyna('x|9', [], true).then((ok) => { if (!ok) { yerel.pkHazir = false; setTimeout(ciz, 800); } }); }
    if (!s.mod) { const k = PK_BEKLE - (performance.now() - (yerel.pkIlk ?? performance.now())); if (k > 0) yerel.zaman = setTimeout(ciz, k + 30); return; }
    const gecen = yerel.pkOynat ? performance.now() - yerel.pkOynat : Infinity; const sirada = s.son ? [vurusAni(s.son) + 60, PK_SURE].find((x) => x > gecen) : null; if (sirada) yerel.zaman = setTimeout(ciz, sirada - gecen + 20);
    if (!yerel.pkKaydi && !document.querySelector('.pk-tam')) { yerel.pkKaydi = true; requestAnimationFrame(() => document.querySelector('.kp-skor')?.scrollIntoView({ block: 'start', behavior: 'smooth' })); }
    const top = document.querySelector('.pk-top'); if (top) {
      const al = (e) => { const yeni = nisanOku(top.getBoundingClientRect(), e.clientX, e.clientY); if (!yeni) return; yerel.nokta = yeni; yerel.gucBas ??= performance.now(); const n = top.querySelector('.pk-nokta'); n.removeAttribute('visibility'); n.setAttribute('transform', `translate(${(yerel.nokta[0] - 4) * 9.5} ${(4 - yerel.nokta[1]) * 9.5})`); const kat = document.querySelector('.pk-kat'); if (kat) kat.innerHTML = pkNisanSvg(yerel); const yer = document.querySelector('[data-pk-yer]'); if (yer) yer.textContent = `Hedef: ${PK_YER[hedefBolge(...pkNisan(yerel))].toLocaleLowerCase('tr')}`; };
      let basili = false; top.onpointerdown = (e) => { e.preventDefault(); basili = true; try { top.setPointerCapture(e.pointerId); } catch { /* eski tarayıcı */ } al(e); }; top.onpointermove = (e) => { if (basili) al(e); }; top.onpointerup = top.onpointercancel = () => { if (basili) { basili = false; ciz(); } };
    }
    if (b < 0 || s.bitti || s.faz !== 'ac' || s.acik[b] || yerel.pkAcilan === s.no) return; const k = pkOku(pkAnahtar(id, b))?.[s.no] ?? yerel.pkSecim?.[s.no]; if (!k || muhur(k.v, k.t, s.tohum, `y${s.no}`) !== s.muhur[b]) return; yerel.pkAcilan = s.no; oyna(`b|${k.v}|${k.t}`, [], true).then((ok) => { if (!ok) { yerel.pkAcilan = null; setTimeout(ciz, 1500); } });
  },
  async yolla({ s, b, yerel, oyna, id, ciz }, v) { if (yerel.pkGitti === s.no) return; const { no } = s; yerel.pkGitti = no; const t = pkTuz(); const a = pkAnahtar(id, b); (yerel.pkSecim ??= {})[no] = { v, t }; pkSakla(a, { ...(pkOku(a) ?? {}), [no]: { v, t } }); ciz(); if (!await oyna(`a|${muhur(v, t, s.tohum, `y${no}`)}`, [], true)) { yerel.pkGitti = null; ciz(); } },
  tikla(a, x) {
    const { s, b, yerel, ciz } = a; if (x.pk === 'boy') { yerel.pkKucuk = !yerel.pkKucuk; ciz(); return; } if (b < 0 || s.bitti || s.faz !== 'sec' || s.muhur[b] || (yerel.pkOynat && performance.now() - yerel.pkOynat < PK_SURE)) return; const vuran = b === s.vuran;
    if (!vuran && x.bolge !== undefined) { yerel.atla = Number(x.bolge); ciz(); } else if (!vuran && x.pk === 'atla' && yerel.atla != null) penaltiSirali.yolla(a, `${yerel.atla}`); else if (vuran && x.pk === 'vur' && yerel.nokta) { const v = `${pkNisan(yerel).join('')}${String(pkGuc(yerel)).padStart(2, '0')}`; if (/^[0-8][0-8]\d\d$/.test(v)) penaltiSirali.yolla(a, v); else { yerel.nokta = null; ciz(); } }
  },
  oto(a) { const { s, b, yerel } = a; if (s.faz !== 'sec' || s.muhur[b]) return; const r = (n) => Math.floor(Math.random() * n); penaltiSirali.yolla(a, b === s.vuran ? `${yerel.nokta ? pkNisan(yerel).join('') : `${r(9)}${r(9)}`}55` : `${yerel.atla ?? [0, 1, 2, 3, 5][r(5)]}`); },
};

function penaltiSesi(s, bas) {
  try {
    const varis = vurusAni(s.son);
    const sifir = (sesBaglami()?.currentTime ?? 0) - (performance.now() - bas)/1000;
    for (const ms of [65, 244, 398, 533]) efekt('adim', { an: sifir + ms/1000 });
    efekt('top', { an: sifir + .620 });
    const an = sifir + varis/1000;
    if (s.son.sonuc === 'gol') {
      efekt('file', { an });
      efekt('tribun', { an });
      const yol = globalThis.location?.hash;
      setTimeout(() => { if (globalThis.location?.hash === yol && performance.now()-bas < varis+200) gorsel('konfeti'); }, varis - (performance.now()-bas));
    } else if (s.son.sonuc === 'kurtardi') {
      efekt('eldiven', { an });
      efekt('ugultu', { an });
    } else efekt('ooo', { an });
    if (!s.bitti) efekt('duduk', { an: sifir + PK_SURE/1000 });
  } catch { /* Sahne sessiz de oynar. */ }
}
