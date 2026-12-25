import { golGoster, golTemizle } from './gol-efekt.js';
import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
// Garaj — tombala, pişti, penaltı ve zar ekranları.
import { ODUL, GIRIS, cekilen, tamamMi, tombalaCoz } from '../masa/tombala.js';
import { takimi } from '../masa/pisti.js';
import { BOLGE, AUT, muhur } from '../masa/penalti.js';
import { toplami } from '../masa/zar.js';
import { penaltiSahne } from './penalti-uc.js';
import { penaltiSirali, penaltiDuzen } from './penalti-ekran.js';
import { tombalaSahne } from './tombala-uc.js';
import { kartSahnesi } from './kart-uc.js';

const sayi = (n) => Math.round(n).toLocaleString('tr-TR'); const RENK = ['♠', '♥', '♦', '♣']; const RAD = ['maça', 'kupa', 'karo', 'sinek']; const DEGER = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const kart = (c, { et = 'span', ek = '', sinif = '' } = {}) => (c === null || c === undefined ? `<span class="ks-kart kapali ${sinif}" aria-label="kapalı kart"></span>` : `<${et} class="ks-kart ${[1, 2].includes(Math.floor(c / 13)) ? 'kirmizi' : ''} ${sinif}" data-c="${c}" ${ek} aria-label="${RAD[Math.floor(c / 13)]} ${DEGER[c % 13]}"><b>${DEGER[c % 13]}</b><i>${RENK[Math.floor(c / 13)]}︎</i></${et}>`);
const durum = (t, benim) => (t ? `<p class="ms-durum ${benim ? 'benim' : ''}" aria-live="polite">${t}</p>` : ''); const kisa = (e, i) => (i === e.b ? 'Sen' : e.ad(i).split(' ')[0]);
const oyuncular = (e, not, sinif = () => '') => `<div class="km-oyuncular">${e.o.kim.map((_, k) => (e.b < 0 ? k : (e.b + 1 + k) % e.o.kim.length)).map((i) => `<div class="km-oyuncu ${e.sirada(i) ? 'sirada' : ''} ${sinif(i)} ${e.s.aktif[i] ? '' : 'yok'}">${e.av(i)}<span class="id-kim">${i === e.b ? 'Sen' : e.ad(i)}<small>${e.s.aktif[i] ? not(i) : 'Masadan kalktı'}</small></span>${e.sirada(i) ? e.saat : ''}</div>`).join('')}</div>`;
const PIP = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const zarSvg = (n, sinif = '') => `<svg class="zr-zar ${sinif}" viewBox="0 0 48 48" role="img" aria-label="${n || 'atılmadı'}"><rect x="3" y="3" width="42" height="42" rx="10" fill="${n ? '#fffaf0' : 'none'}" stroke="#141210" stroke-width="3.5" ${n ? '' : 'stroke-dasharray="6 5"'}/>${(PIP[n] ?? []).map((p) => `<circle cx="${13 + (p % 3) * 11}" cy="${13 + Math.floor(p / 3) * 11}" r="4" fill="${n === 1 ? '#c9281f' : '#141210'}"/>`).join('')}</svg>`;

// ---------- Tombala ----------
const isaretAdi = (id) => `garaj-tombala-${id}`; const oku = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }; const sakla = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok say */ } };
export const tombala = {
  not: (o, i) => o.s.odul.map((x, p) => (x?.kim.includes(i) ? ODUL[p][0] : '')).filter(Boolean).join(', '),
  ciz(e) {
    const { s, b, yerel, id, simdi, m } = e; const t = simdi(); const k = m.sonuc || s.bitti ? Math.max(...(s.odul[2] ? s.odul[2].kim.map((i) => s.an[i][2]) : [0])) : cekilen(s, t); const yeniSayi = k > yerel.cekilen && !m.sonuc; yerel.cekilen = k; yerel.isaret ??= new Set(oku(isaretAdi(id)) ?? []); const cikan = new Set(s.cekilis.slice(0, k)); const oto = yerel.oto101 ?? (yerel.oto101 = oku('garaj-tombala-oto') ?? true);
    if (yeniSayi) {
      efekt('misket');
      if (oto && b >= 0 && s.kart[b]?.some(kart => kart.flat().includes(s.cekilis[k-1]))) {
        efekt('tik'); gorsel('kivilcim');
      }
    }
    const ode = (p) => Math.floor((s.n * s.bahis * ODUL[p][1]) / 100); const bas = Math.ceil((s.z0 + GIRIS - t) / 1000); const kalan = (i) => Math.min(...s.kart[i].map((x) => x.flat().filter((y) => y && !cikan.has(y)).length));
    const odul = ODUL.map(([a], p) => { const o = s.odul[p]; return `<button data-c="${p}" ${b < 0 || o || s.bitti ? 'disabled' : ''} class="${o ? 'alindi' : b >= 0 && oto && k && tamamMi(s, b, p, t) ? 'hazir' : ''}"><b>${a}</b><small>${o ? o.kim.map((i) => kisa(e, i)).join(', ') : s.bahis && !m.tur ? `${sayi(ode(p))} coin` : 'Dolunca bas'}</small></button>`; }).join('');
    const kartlar = b < 0 ? '' : s.kart[b].map((x, n) => `<div class="tb-kart k${n}">${x.flat().map((y) => (y ? `<button data-n="${y}" class="${(oto ? cikan.has(y) : yerel.isaret.has(y) && cikan.has(y)) ? 'isaretli' : ''}">${y}</button>` : '<i></i>')).join('')}</div>`).join('');
    const sirali = e.o.kim.map((_, i) => i).sort((x, y) => kalan(x) - kalan(y));
    if (yerel.uc === undefined) yerel.uc = tombalaSahne(); if (yerel.uc) { yerel.uc.guncelle({ sayi: k ? s.cekilis[k - 1] : 0, son: s.cekilis.slice(Math.max(0, k - 6), Math.max(0, k - 1)).reverse(), sayac: Math.max(0, bas) }); queueMicrotask(() => { const yer = document.querySelector('.tb-ust'); if (yer && yerel.uc.el.parentNode !== yer) yer.prepend(yerel.uc.el); }); }
    return `<div class="tb-ust ${yerel.uc ? 'uc' : ''}"><div class="tb-top ${k ? '' : 'bos'}" aria-live="polite">${k ? s.cekilis[k - 1] : Math.max(0, bas)}</div><div><b>${k ? `${k}. sayı` : 'Başlıyor'}</b><p class="tb-son">${s.cekilis.slice(Math.max(0, k - 7), Math.max(0, k - 1)).reverse().map((x) => `<span>${x}</span>`).join('')}</p></div></div>
      <div class="tb-odul">${odul}</div>${yerel.uyari ? `<p class="hata" role="alert">${yerel.uyari}</p>` : ''}${kartlar}
      ${b >= 0 ? `<button class="kucuk" data-oto aria-pressed="${oto}">${oto ? 'Sayılar kendiliğinden işaretleniyor' : 'Sayıları kendin işaretliyorsun'}</button>` : ''}
      <ul class="tb-kalan">${sirali.map((i) => `<li>${e.av(i)}<span>${kisa(e, i)}</span><b>${kalan(i)}</b></li>`).join('')}</ul><p class="not">Adın yanındaki sayı, tombalaya kaç sayı kaldığıdır. Bir satırın dolunca “1. çinko”ya, aynı kartta iki satır dolunca “2. çinko”ya, kartın bitince “Tombala”ya bas; ilk basan alır. 15 saniye kimse basmazsa ödül, ilk tamamlayana kendiliğinden gider.</p>`;
  },
  /** Yeni sayı geldikçe ekranı yeniler; süresi gelen ödülü deftere işletir. */
  sonra({ o, b, yerel, oyna, ciz, simdi, m }) {
    clearTimeout(yerel.zaman); const { s } = o; if (m.sonuc || s.bitti) return; const t = simdi(); yerel.zaman = setTimeout(ciz, t < s.z0 + GIRIS ? 1000 : 4020 - ((t - s.z0 - GIRIS) % 4000));
    if (b < 0) return; const g = tombalaCoz({ ...s, odul: [...s.odul], istek: s.istek }, t); if (g.odul.filter(Boolean).length > s.odul.filter(Boolean).length && yerel.kn !== o.n) { yerel.kn = o.n; setTimeout(() => { if (yerel.kn === o.n) oyna('k', [], true).then(() => { yerel.kn = null; }); }, 100 + b * 900); }
  },
  tikla({ s, b, yerel, ciz, oyna, id, simdi }, x, dugme) {
    yerel.uyari = ''; if ('oto' in dugme.dataset) { yerel.oto101 = !yerel.oto101; sakla('garaj-tombala-oto', yerel.oto101); ciz(); return; }
    if (x.n) { const n = Number(x.n); if (!yerel.oto101 && s.cekilis.slice(0, cekilen(s, simdi())).includes(n)) { if (yerel.isaret.has(n)) yerel.isaret.delete(n); else { yerel.isaret.add(n); efekt('tik'); gorsel('kivilcim'); } sakla(isaretAdi(id), [...yerel.isaret]); ciz(); } return; }
    if (x.c) { const p = Number(x.c); if (tamamMi(s, b, p, simdi())) oyna(`c|${p}`, [], true); else { yerel.uyari = `${ODUL[p][0]} için kartın daha tamam değil.`; ciz(); } }
  },
  kapat(yerel) { clearTimeout(yerel.zaman); yerel.uc?.kapat(); },
};

// ---------- Pişti ----------
export const pisti = {
  sifirla: (y) => { y.sec = null; },
  not: (o, i) => `${o.s.puan[takimi(o.s, i)]} puan`,
  ciz(e) {
    const { s, b, bak, yerel } = e; const bn = s.sira === b && e.oynar; const ben = b < 0 ? 0 : takimi(s, b); const son = s.son; const el = b >= 0 && s.elde && s.faz === 'oyna' ? s.elde[b] : [];
    const not = (i) => `${s.puan[takimi(s, i)]} puan${s.n === 4 && b >= 0 && i !== b && takimi(s, i) === ben ? ', eşin' : ''}`; const yer = s.yer; const gosterilen = son?.aldi && !yer.length ? [...son.yer, son.c] : yer;
    const orta = s.faz === 'dagit' && !gosterilen.length ? '<p>Kartlar dağıtılıyor…</p>' : gosterilen.length ? `<div class="ps-yigin ${son?.aldi && !yer.length ? 'alindi' : ''}">${gosterilen.slice(-4).map((c) => kart(c)).join('')}</div><small>${son?.aldi && !yer.length ? `${kisa(e, son.i)} ${gosterilen.length} kartı aldı` : `Yerde ${yer.length} kart`}</small>` : '<p>Yer boş</p>';
    const metin = s.bitti ? '' : s.faz === 'dagit' ? 'Kartlar dağıtılıyor…' : bn ? (yerel.sec ? 'Atmak için karta bir daha dokun.' : 'Sıra sende, kart seç.') : s.sira >= 0 ? `Sıra: ${e.ad(s.sira)}` : ''; const g = s.gecmis.at(-1);
    if (yerel.uc === undefined) yerel.uc = kartSahnesi(); if (yerel.uc) queueMicrotask(() => { const t = document.querySelector('.ps-masa.uc'); if (t) yerel.uc.tak(t, { yon: () => { const f = son ? (son.i - (b < 0 ? 0 : b) + s.n) % s.n : 0; return s.n === 2 ? ['alt', 'ust'][f] : ['alt', 'sag', 'ust', 'sol'][f]; } }); });
    return `<div class="ps-skor"><span>${s.n === 4 ? 'Siz' : b < 0 ? kisa(e, 0) : 'Sen'} <b>${s.puan[ben]}</b></span><span>${s.n === 4 ? 'Rakip' : kisa(e, b < 0 ? 1 : 1 - b)} <b>${s.puan[1 - ben]}</b></span></div>${oyuncular(e, not)}<div class="km-masa yesil ps-masa ${yerel.uc ? 'uc' : ''}">${orta}${son?.pisti ? `<b class="ps-pisti" data-k="${s.cikan.length}">Pişti! +${son.pisti}</b>` : ''}</div>${durum(metin, bn)}
      ${el.length ? `<div class="ps-el">${el.map((r) => kart(bak(r), { et: 'button', ek: `data-kart="${r}"`, sinif: yerel.sec === r ? 'secili' : '' })).join('')}</div>` : ''}${g && s.hedef ? `<p class="not">${s.gecmis.length}. deste sonunda durum: ${g.puan[ben]} – ${g.puan[1 - ben]}.</p>` : ''}
      <p class="not">${s.hedef ? `${s.hedef} puana ilk ulaşan taraf kazanır. ` : 'Tek deste oynanır. '}Üstteki kartla aynı değerdeki kart ya da vale yeri alır. Yerde tek kart varken aynısını atan pişti yapar (10, vale valeyi alırsa 20). As ve vale 1, sinek ikili 2, karo onlu 3, çok kart alan 3 puan.</p>`;
  },
  tikla({ s, b, yerel, ciz, oyna, bak }, x) { if (!x.kart || s.sira !== b || bak(x.kart) === null) return; if (yerel.sec === x.kart) oyna(`o|${x.kart}`, [x.kart]); else { yerel.sec = x.kart; ciz(); } },
  kapat: (yerel) => yerel.uc?.kapat(),
  oto({ s, b, oyna, bak }) { const r = s.elde?.[b]?.find((x) => bak(x) !== null); if (s.sira === b && r) oyna(`o|${r}`, [r]); },
};

// ---------- Penaltı ----------
const YER_X = [72, 160, 248]; const yerXY = (z) => [YER_X[z % 3], z < 3 ? 62 : 118]; const KICK = 1700;
const tuzUret = () => [...crypto.getRandomValues(new Uint32Array(4))].map((x) => x.toString(36)).join('').slice(0, 24); const tuzAdi = (id) => `garaj-penalti-${id}`;
const kaleci = (renk) => `<g stroke="#141210" stroke-width="2.5" stroke-linejoin="round"><path d="M-30-34l18 12M30-34L12-22" stroke-width="9" stroke="${renk}" stroke-linecap="round"/><circle cx="-33" cy="-37" r="8" fill="#ffd23f"/><circle cx="33" cy="-37" r="8" fill="#ffd23f"/><path d="M-13-26h26l3 34h-32z" fill="${renk}"/><path d="M-10 8l-3 22h10l3-15 3 15h10l-3-22z" fill="#3b4a57"/><circle cx="0" cy="-37" r="11" fill="#f0c79c"/><path d="M-12-40a12 12 0 0 1 24 0l5 1z" fill="${renk}"/></g>`;
let uc = null; // açık masanın 3B sahnesi; yoksa SVG çizilir
const sahne = ({ sec, secili, g, renk = '#c9281f', gec = 0 }) => {
  const [x, y] = g ? yerXY(g.bolge) : [160, 190]; const [kx] = g ? yerXY(g.atlama) : [160]; const kz = g ? (g.atlama < 3 ? 72 : 112) : 112; const aci = g ? (g.atlama % 3 - 1) * 62 : 0; const aut = g?.sonuc === 'aut'; const hx = aut ? x + (g.bolge % 3 - 1 || 1) * 64 : x; const hy = aut ? 6 : y;
  const bolgeler = sec ? BOLGE.map((a, z) => { const [c, d] = yerXY(z); return `<g data-bolge="${z}" role="button" tabindex="0" aria-label="${a}" class="pn-bolge ${secili === z ? 'secili' : ''}"><rect x="${c - 42}" y="${d - 26}" width="84" height="52" rx="6"/></g>`; }).join('') : '';
  if (uc) { uc.guncelle({ g: g && { sonuc: g.sonuc, sert: g.sert, hx, hy, kx, ky: kz, aci }, renk: parseInt(renk.slice(1), 16), gec }); queueMicrotask(() => { const yer = document.querySelector('.pn-kutu'); if (yer && uc && uc.el.parentNode !== yer) yer.prepend(uc.el); }); return `<svg class="pn-sahne uc" viewBox="0 0 320 210" role="img" aria-label="Kale">${bolgeler}</svg>`; }
  return `<svg class="pn-sahne" viewBox="0 0 320 210" role="img" aria-label="Kale"><path d="M0 0h320v150H0z" fill="#b9b3a3"/><path d="M0 150h320v60H0z" fill="#8f8b80"/><path d="M20 22h280v130H20z" fill="#141210"/><path d="M30 34h260v118H30z" fill="#4a4436"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${30 + i * 23.6} 34v118" stroke="#5f584a"/>`).join('')}${Array.from({ length: 5 }, (_, i) => `<path d="M30 ${54 + i * 22}h260" stroke="#5f584a"/>`).join('')}
    <path d="M20 12h280v12H20z" fill="#ffd23f"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${22 + i * 20} 24l8-12h9l-8 12z" fill="#141210"/>`).join('')}
    ${bolgeler}
    <g class="${g ? 'pn-kaleci' : ''}" style="--x:${kx - 160}px;--y:${kz - 112}px;--a:${aci}deg;animation-delay:-${gec}ms"><g transform="translate(160 118)">${kaleci(renk)}</g></g>
    <g class="${g ? 'pn-top' : ''}" style="--x:${hx - 160}px;--y:${hy - 190}px;animation-delay:-${gec}ms;animation-duration:${g?.sert ? 420 : 620}ms"><circle cx="160" cy="190" r="13" fill="#fffaf0" stroke="#141210" stroke-width="2.5"/><path d="M160 182l7 5-3 8h-8l-3-8z" fill="#141210"/></g></svg>`;
};
const YAZI = { kurtardi: 'Kurtardı!', aut: 'Auta gitti!' };
export const penalti = {
  not: (o, i) => `${o.s.skor[i]} gol`,
  ciz(e) {
    const duzen = penaltiDuzen(e.s, e.yerel); if (duzen) return penaltiSirali.ciz(e, kisa); if (duzen === null) return '<section class="on-bekle"><span class="donen"></span><p>Oyuncular sahaya çıkıyor…</p></section>';
    const { s, b, yerel, m } = e; if (yerel.uc === undefined) yerel.uc = penaltiSahne(); uc = yerel.uc; const g = s.gecmis; if (yerel.gorulen === undefined) yerel.gorulen = g.length; else if (g.length > yerel.gorulen) { yerel.gorulen = g.length; yerel.oynat = performance.now(); yerel.vurus = null; yerel.atlama = null; yerel.sert = false; }
    const gecen = yerel.oynat ? performance.now() - yerel.oynat : Infinity; const ilk = b < 0 ? 0 : b; const adim = gecen < KICK ? 0 : gecen < 2 * KICK ? 1 : null; const son = adim !== null ? g.at(-1) : null; const kim = adim === 0 ? ilk : 1 - ilk; const eskiSkor = (i) => s.skor[i] - (son && son[i].sonuc === 'gol' && (adim === 0 || i === kim) && !(adim === 0 && i === kim && gecen > 700) && !(adim === 1 && i === kim && gecen > KICK + 700) ? 1 : 0);
    const gizli = son && gecen - adim * KICK <= 700;
    golGoster(e, 2 * g.length - (adim === 0 ? 1 : 0), son?.[kim], gizli, { taraf: kim, skor: [eskiSkor(0), eskiSkor(1)] });
    const nokta = (i) => `<span class="pn-nokta">${Array.from({ length: Math.max(s.atis, g.length) }, (_, k) => { const x = k === g.length - 1 && son && (adim === 0 || i === kim) ? null : g[k]?.[i]; return `<i class="${x ? (x.sonuc === 'gol' ? 'gol' : 'yok') : ''}"></i>`; }).join('')}</span>`;
    const skor = `<div class="kp-skor">${[ilk, 1 - ilk].map((i, k) => `<div class="kp-kisi t${i}">${e.av(i)}<span>${kisa(e, i)}${nokta(i)}</span></div>${k ? '' : `<b>${eskiSkor(ilk)}<i>–</i>${eskiSkor(1 - ilk)}</b>`}`).join('')}</div>`; const renk = (i) => (i ? '#1b56a0' : '#c9281f');
    if (son) { const v = son[kim]; const ic = gecen - (adim ? KICK : 0); return `${skor}<div class="pn-kutu">${sahne({ g: v, renk: renk(1 - kim), gec: Math.round(ic) })}${v.sonuc === 'gol' ? '' : `<b class="pn-yazi" style="animation-delay:${600 - Math.round(ic)}ms">${YAZI[v.sonuc]}</b>`}</div>${durum(`${kisa(e, kim)} ${v.sert ? 'sert' : 'plase'} ${kim === b ? 'vurdun' : 'vurdu'}.`)}`; }
    if (s.bitti) return `${skor}<div class="pn-kutu">${sahne({})}</div>`;
    const benim = b >= 0 && e.oynar; const bekle = !benim || s.faz === 'ac' || s.muhur[b]; const a = yerel.vurus == null ? 'vurus' : yerel.atlama == null ? 'atlama' : 'tamam'; const uz = s.tur > s.atis ? 'Uzatma, farkı açan kazanır' : `${s.tur}. atış, toplam ${s.atis}`;
    const ust = bekle ? durum(b < 0 ? 'Oyuncular seçiyor…' : s.faz === 'ac' ? 'Seçimler açılıyor…' : 'Seçimin gizlendi, rakibin seçiyor.') : durum({ vurus: 'Nereye vuracaksın?', atlama: 'Rakibin vururken nereye atlayacaksın?', tamam: 'Seçimin hazır.' }[a], true);
    return `${skor}<p class="km-sure">${uz}. Kalan süre ${e.saat}</p>${ust}<div class="pn-kutu">${sahne({ sec: !bekle && a !== 'tamam', secili: null, renk: a === 'atlama' ? renk(b) : renk(1 - ilk) })}</div>
      ${bekle ? '' : a === 'vurus' ? `<div class="pn-tur" role="group" aria-label="Vuruş türü"><button data-sert="0" aria-pressed="${!yerel.sert}" class="${yerel.sert ? '' : 'secili'}"><b>Plase</b><small>Kaleyi bulur, o tarafa atlayan kurtarır</small></button><button data-sert="1" aria-pressed="${!!yerel.sert}" class="${yerel.sert ? 'secili' : ''}"><b>Sert</b><small>Tam köşeye atlayan kurtarır, ${AUT} yüzdeyle auta gider</small></button></div>` : `<p class="pn-ozet">Vuruşun: <b>${BOLGE[yerel.vurus].toLocaleLowerCase('tr')}, ${yerel.sert ? 'sert' : 'plase'}</b>${a === 'tamam' ? `<br>Atlayışın: <b>${BOLGE[yerel.atlama].toLocaleLowerCase('tr')}</b>` : ''}</p><div class="ms-dugme">${a === 'tamam' ? '<button class="ana" data-gonder>Gönder</button>' : ''}<button data-geri>Baştan seç</button></div>`}
      <p class="not">Her atışta ikiniz de hem vuruşunuzu hem atlayışınızı gizlice seçersiniz, sonra ikisi birden oynanır. ${m.tur || !m.bahis ? '' : 'Uzatmalarda da eşit kalırsa coinler iade edilir.'}</p>`;
  },
  sonra(a) {
    if (a.o.s.mod !== 'klasik') penaltiSirali.sonra(a); if (penaltiDuzen(a.o.s, a.yerel) !== false) return; const { o, b, yerel, oyna, ciz, id } = a;
    const { s } = o; clearTimeout(yerel.zaman); const gecen = yerel.oynat ? performance.now() - yerel.oynat : Infinity; const sirada = [700, KICK, KICK + 700, 2 * KICK].find((x) => x > gecen); if (sirada) yerel.zaman = setTimeout(ciz, sirada - gecen + 20);
    if (b < 0 || s.bitti || s.faz !== 'ac' || s.acik[b] || yerel.acilan === s.tur) return; const k = oku(tuzAdi(`${id}-${b}`))?.[s.tur]; if (!k || muhur(k.v, k.t, s.tohum, s.tur) !== s.muhur[b]) return; yerel.acilan = s.tur; oyna(`r|${k.v}|${k.t}`, [], true).then((ok) => { if (!ok) { yerel.acilan = null; setTimeout(ciz, 1500); } });
  },
  async muhurle({ s, b, yerel, oyna, id: masa }, v) { const id = `${masa}-${b}`; const t = tuzUret(); sakla(tuzAdi(id), { ...(oku(tuzAdi(id)) ?? {}), [s.tur]: { v, t } }); await oyna(`h|${muhur(v, t, s.tohum, s.tur)}`, [], true); yerel.gonderiliyor = false; },
  tikla(a, x, dugme) {
    const duzen = penaltiDuzen(a.s, a.yerel); if (duzen === null) return; if (duzen) { penaltiSirali.tikla(a, x); return; }
    const { s, b, yerel, ciz } = a; if (b < 0 || s.faz !== 'sec' || s.muhur[b] || yerel.gonderiliyor) return; if (x.sert) { yerel.sert = x.sert === '1'; ciz(); return; } if ('geri' in dugme.dataset) { yerel.vurus = null; yerel.atlama = null; ciz(); return; }
    if (x.bolge) { if (yerel.vurus == null) yerel.vurus = Number(x.bolge); else if (yerel.atlama == null) yerel.atlama = Number(x.bolge); ciz(); return; } if ('gonder' in dugme.dataset) { yerel.gonderiliyor = true; penalti.muhurle(a, `${yerel.vurus}${yerel.sert ? 's' : 'p'}${yerel.atlama}`); }
  },
  oto(a) { if (a.s.mod === 'sirali') { penaltiSirali.oto(a); return; } const { s, b, yerel } = a; if (s.faz !== 'sec' || s.muhur[b] || yerel.gonderiliyor) return; yerel.gonderiliyor = true; const r = () => Math.floor(Math.random() * 6); penalti.muhurle(a, `${yerel.vurus ?? r()}${yerel.sert ? 's' : 'p'}${yerel.atlama ?? r()}`); },
  kapat(yerel) { golTemizle(); clearTimeout(yerel.zaman); yerel.uc?.kapat(); yerel.stad?.kapat(); if (uc === yerel.uc) uc = null; },
};

// ---------- Zar ----------
export const zar = {
  not: (o, i) => (o.s.turSayisi > 1 ? `${o.s.puan[i]} tur aldı` : o.s.gecmis.filter((g) => g.zar[i]).map((g) => toplami(g.zar[i])).join(', ')),
  ciz(e) {
    const { s, b, yerel } = e; const son = s.gecmis.at(-1); if (yerel.gorulen === undefined) yerel.gorulen = s.gecmis.length; if (s.gecmis.length > yerel.gorulen) { yerel.gorulen = s.gecmis.length; yerel.bitisi = performance.now(); } const bos = s.zar.every((z) => !z); const gosterSon = son && bos && (s.bitti || true);
    const atacak = !s.bitti && b >= 0 && s.atan.includes(b) && !s.zar[b] && e.oynar; const zarlar = gosterSon ? son.zar : s.zar; const kazanan = gosterSon ? son.kim : [];
    const sira = e.o.kim.map((_, i) => i).sort((x, y) => (zarlar[y] ? toplami(zarlar[y]) : 0) - (zarlar[x] ? toplami(zarlar[x]) : 0)); const yeniAtan = (i) => { const k = `${s.atis}-${i}`; if (!zarlar[i] || gosterSon) return ''; yerel.atilan ??= {}; yerel.atilan[k] ??= performance.now(); return performance.now() - yerel.atilan[k] < 500 ? 'yeni' : ''; };
    const metin = s.bitti ? '' : atacak ? (son && bos && son.kim.length > 1 ? 'Eşit kaldınız, yeniden at.' : 'Zarını at.') : b >= 0 && s.zar[b] ? 'Diğerleri atıyor…' : bos && son?.kim.length > 1 ? `${son.kim.map((i) => kisa(e, i)).join(' ve ')} eşit, yeniden atıyor.` : 'Zarlar atılıyor…';
    return `<p class="km-sure">${s.turSayisi > 1 ? `${Math.min(s.tur, s.turSayisi)}. tur, toplam ${s.turSayisi}${s.bitti ? '' : '. '}` : ''}${s.bitti ? '' : `Kalan süre ${e.saat}`}</p><ul class="zr-liste">${sira.map((i) => { const z = zarlar[i]; return `<li class="${kazanan.includes(i) ? 'kazanan' : ''} ${i === b ? 'ben' : ''} ${s.aktif[i] ? '' : 'yok'}">${e.av(i)}<span class="id-kim">${kisa(e, i)}<small>${!s.aktif[i] ? 'Masadan kalktı' : s.turSayisi > 1 ? `${s.puan[i]} tur aldı` : !s.bitti && !s.atan.includes(i) ? 'Elendi' : ''}</small></span><span class="zr-cift">${zarSvg(z?.[0] ?? 0, yeniAtan(i))}${zarSvg(z?.[1] ?? 0, yeniAtan(i))}</span><b>${z ? toplami(z) : ''}</b></li>`; }).join('')}</ul>
      ${durum(metin, atacak)}${atacak ? '<button class="ana id-yatir" data-z>Zar at</button>' : ''}<p class="not">Herkes iki zar atar, toplamı en yüksek olan ${s.turSayisi > 1 ? 'turu alır, en çok tur alan' : ''} kazanır. Eşit kalanlar yeniden atar. Süresi dolanın zarı onun yerine atılır. Zarı sunucu saati belirler.</p>`;
  },
  tikla({ oyna }, x, dugme) { if ('z' in dugme.dataset) oyna('z', [], true); },
};
const svg = (ic) => `<svg class="tas" viewBox="0 0 45 45" aria-hidden="true">${ic}</svg>`;
export const YENI_SIMGE = {
  tombala: svg('<g stroke="#141210" stroke-width="2.4"><rect x="3" y="14" width="39" height="27" rx="3" fill="#fffaf0"/><path d="M3 23h39M3 32h39M16 14v27M29 14v27"/><circle cx="22.5" cy="11" r="9" fill="#c9281f"/></g><text x="22.5" y="15" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="11" fill="#fffaf0" stroke="none">90</text><circle cx="9.5" cy="27.5" r="3" fill="#c9281f"/><circle cx="35.5" cy="36.5" r="3" fill="#c9281f"/>'),
  pisti: svg('<g stroke="#141210" stroke-width="2.4" stroke-linejoin="round"><rect x="5" y="7" width="22" height="31" rx="3.5" fill="#fffaf0" transform="rotate(-10 16 22)"/><rect x="18" y="7" width="22" height="31" rx="3.5" fill="#ffd23f" transform="rotate(8 29 22)"/></g><text x="30" y="28" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="16" fill="#141210" stroke="none" transform="rotate(8 29 22)">J</text>'),
  penalti: svg('<g stroke="#141210" stroke-width="2.4" stroke-linejoin="round"><path d="M4 34V8h37v26" fill="#8f8b80"/><path d="M4 8h37" stroke="#ffd23f" stroke-width="5"/><path d="M13 10v24M22.500 10v24M32 10v24M5 18h35M5 26h35" stroke-width="1" stroke="#fffaf0"/><circle cx="31" cy="33" r="8.5" fill="#fffaf0"/></g><path d="M31 28l4 3-1.500 5h-5L27 31z" fill="#141210"/>'),
  zar: svg('<g stroke="#141210" stroke-width="2.4" stroke-linejoin="round"><rect x="4" y="15" width="23" height="23" rx="5" fill="#fffaf0" transform="rotate(-10 15 26)"/><rect x="20" y="6" width="20" height="20" rx="4.5" fill="#c9281f" transform="rotate(12 30 16)"/></g><g fill="#141210"><circle cx="10" cy="22" r="2.2"/><circle cx="20" cy="31" r="2.2"/><circle cx="15.5" cy="26.5" r="2.2"/></g><g fill="#fffaf0"><circle cx="26.5" cy="13" r="2"/><circle cx="33.5" cy="19" r="2"/></g>'),
};
