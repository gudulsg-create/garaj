import { sudokuEfekti } from './masa-efekt.js';
// Garaj — 101, batak, poker ve sudoku ekranlarının çizimi ve dokunma davranışı.
import { yuz, perCoz, perDiz, ciftMi, isle, enIyiPerler, ciftler } from '../masa/yuzbir.js';
import { istakaGuncelle, istakaTasi, istakaSirala } from '../masa/istaka.js';
import { oynanabilir } from '../masa/batak.js';
import { pokerSecenek, enIyiEl, EL_ADI } from '../masa/poker.js';
import { antep, ANTEP_SIMGE } from './antep-ekran.js';
import { kapak, KAPAK_SIMGE } from './kapak-ekran.js';
import { bilardo, BILARDO_SIMGE } from './bilardo-ekran.js';
import { tombala, pisti, penalti, zar, YENI_SIMGE } from './yeni-ekran.js';
import { istif, ISTIF_SIMGE } from './istif-ekran.js';
import { lingo, kelimeislem, KELIME_SIMGE } from './kelime-ekran.js';
import { kartSahnesi } from './kart-uc.js';
import { notBos, notlariDuzelt, notDegistir, notHtml, notOku } from './sudoku-not.js';

const sayi = (n) => Math.round(n).toLocaleString('tr-TR'); const RENK = ['♠', '♥', '♦', '♣']; const RAD = ['maça', 'kupa', 'karo', 'sinek']; const DEGER = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const simge = (r) => `<i class="sm ${r === 1 || r === 2 ? 'kirmizi' : ''}">${RENK[r]}︎</i>`;
const kart = (c, { et = 'span', ek = '', sinif = '' } = {}) => (c === null || c === undefined ? `<span class="ks-kart kapali ${sinif}" aria-label="kapalı kart"></span>` : `<${et} class="ks-kart ${[1, 2].includes(Math.floor(c / 13)) ? 'kirmizi' : ''} ${sinif}" data-c="${c}" ${ek} aria-label="${RAD[Math.floor(c / 13)]} ${DEGER[c % 13]}"><b>${DEGER[c % 13]}</b><i>${RENK[Math.floor(c / 13)]}︎</i></${et}>`);
export const K_SIMGE = {
  antep: ANTEP_SIMGE,
  istif: ISTIF_SIMGE,
  kapak: KAPAK_SIMGE,
  bilardo: BILARDO_SIMGE,
  ...YENI_SIMGE,
  ...KELIME_SIMGE,
  yuzbir: '<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><rect x="9" y="4" width="27" height="37" rx="5" fill="#fffaf0" stroke="#141210" stroke-width="2.5"/><text x="22.5" y="23" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="14" fill="#c9281f" stroke="none">101</text><circle cx="22.5" cy="32" r="4" fill="#c9281f" stroke="none"/></svg>',
  batak: '<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><path d="M22.5 4c7 9 15 12 15 20a7.5 7.5 0 0 1-12.5 5l3 11h-11l3-11a7.5 7.5 0 0 1-12.5-5c0-8 8-11 15-20z" fill="#141210" stroke="#141210"/></svg>',
  poker: '<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><circle cx="22.5" cy="22.5" r="18" fill="#c9281f" stroke="#141210" stroke-width="2.5"/><circle cx="22.5" cy="22.5" r="14.5" fill="none" stroke="#fffaf0" stroke-width="6" stroke-dasharray="7.6 7.6"/><circle cx="22.5" cy="22.5" r="9" fill="#fffaf0" stroke="#141210" stroke-width="2"/></svg>',
  sudoku: '<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><rect x="5" y="5" width="35" height="35" rx="4" fill="#fffaf0" stroke="#141210" stroke-width="2.5"/><path d="M16.7 5v35M28.3 5v35M5 16.700h35M5 28.300h35" stroke="#141210" stroke-width="1.8"/><g font-family="Archivo Black,sans-serif" font-size="9" fill="#141210" stroke="none" text-anchor="middle"><text x="11" y="14.5">5</text><text x="22.5" y="26">9</text><text x="34" y="37.5">1</text></g></svg>',
};
const oyuncular = (e, not) => `<div class="km-oyuncular">${e.o.kim.map((_, k) => (e.b < 0 ? k : (e.b + 1 + k) % e.o.kim.length)).map((i) => `<div class="km-oyuncu ${e.sirada(i) ? 'sirada' : ''} ${e.s.aktif[i] ? '' : 'yok'}">${e.av(i)}<span class="id-kim">${i === e.b ? 'Sen' : e.ad(i)}<small>${e.s.aktif[i] ? not(i) : 'Masadan kalktı'}</small></span>${e.sirada(i) ? e.saat : ''}</div>`).join('')}</div>`;
const durum = (t, benim) => (t ? `<p class="ms-durum ${benim ? 'benim' : ''}" aria-live="polite">${t}</p>` : '');
const siraKimde = (e) => (e.s.sira >= 0 ? `Sıra: ${e.ad(e.s.sira)}` : '');

// ---------- Batak ----------
const batak = {
  sifirla: (y) => { y.sec = null; },
  not: (o, i) => `${o.s.puan[i]} puan`,
  ciz(e) {
    const { s, b, bak, yerel } = e; const bn = s.sira === b && e.oynar; if (s.faz === 'dagit' && s.el === 1) return oyuncular(e, () => '') + durum('Kartlar dağıtılıyor…');
    const masa = s.masa.length ? s.masa : s.son?.masa ?? []; const alt = b < 0 ? 0 : b; const yer = ['alt', 'sag', 'ust', 'sol'];
    const not = (i) => `${s.puan[i]} puan${s.ihale?.i === i && s.faz !== 'ihale' ? `, ihale ${s.ihale.n}` : ''}${s.faz === 'ihale' ? (s.soz[i] === 'pas' ? ', pas' : s.soz[i] ? `, ${s.soz[i]} dedi` : '') : `, ${s.alinan[i]} el aldı`}`;
    let orta = ''; let alanHtml = '';
    if (s.faz === 'dagit') { const g = s.gecmis.at(-1); orta = `<div class="km-ozet"><b>${s.el - 1}. el bitti</b>${g.p.map((p, i) => `<span>${i === b ? 'Sen' : e.ad(i)}: ${p > 0 ? '+' : ''}${p}</span>`).join('')}<small>Yeni el dağıtılıyor…</small></div>`; }
    else orta = masa.map((x) => `<div class="km-atilan ${yer[(x.i - alt + 4) % 4]} ${!s.masa.length && s.son?.alan === x.i ? 'aldi' : ''}">${kart(x.c)}</div>`).join('') + (s.koz !== null ? `<div class="km-koz">Koz ${simge(s.koz)}</div>` : '');
    const el = b >= 0 && s.kart ? s.kart[b].map((ref) => ({ ref, c: bak(ref) })).sort((x, y) => Math.floor(x.c / 13) - Math.floor(y.c / 13) || y.c - x.c) : []; const ok = bn && s.faz === 'oyna' ? oynanabilir(el.map((x) => x.c), s.masa, s.koz, s.kozCikti) : [];
    if (bn && s.faz === 'ihale') { const az = (s.ihale?.n ?? 4) + 1; alanHtml = `<div class="ms-dugme">${Array.from({ length: 14 - az }, (_, k) => `<button class="kucuk" data-b="${az + k}">${az + k}</button>`).join('')}<button class="ana" data-b="p">Pas</button></div>`; }
    if (bn && s.faz === 'koz') alanHtml = `<div class="ms-dugme km-kozsec">${[0, 1, 2, 3].map((r) => `<button data-koz="${r}" aria-label="${RAD[r]}">${simge(r)}</button>`).join('')}</div>`;
    const metin = e.s.bitti || s.faz === 'dagit' ? '' : bn ? { ihale: 'Kaç el alırsın? Söyle ya da pas geç.', koz: `İhale sende (${s.ihale?.n}). Kozu seç.`, oyna: yerel.sec ? 'Oynamak için karta bir daha dokun.' : 'Sıra sende, kart seç.' }[s.faz] : siraKimde(e);
    if (yerel.uc === undefined) yerel.uc = kartSahnesi(); if (yerel.uc) queueMicrotask(() => { const t = document.querySelector('.km-masa.uc'); if (t) yerel.uc.tak(t, { yon: (c, k) => yer.find((y) => k.closest('.km-atilan')?.classList.contains(y)) }); });
    return `${oyuncular(e, not)}<div class="km-masa yesil ${yerel.uc ? 'uc' : ''}">${orta}</div>${durum(metin, bn)}${alanHtml}${el.length && s.faz !== 'dagit' ? `<div class="km-el">${el.map((x) => kart(x.c, { et: 'button', ek: `data-kart="${x.ref}" ${bn && s.faz === 'oyna' && !ok.includes(x.c) ? 'disabled' : ''}`, sinif: yerel.sec === x.ref ? 'secili' : '' })).join('')}</div>` : ''}<p class="not">${s.elSayisi > 1 ? `${Math.min(s.el, s.elSayisi)}. el, toplam ${s.elSayisi}. ` : ''}İhaleyi alan tutturursa dediği kadar puan alır, tutturamazsa kaybeder. Hiç el alamayan da ihale kadar eksi yazar.</p>`;
  },
  tikla({ s, b, yerel, ciz, oyna }, x) {
    if (s.sira !== b) return; if (x.b) { oyna(x.b === 'p' ? 'p' : `b|${x.b}`); return; } if (x.koz) { oyna(`k|${x.koz}`); return; }
    if (x.kart && s.faz === 'oyna') { if (yerel.sec === x.kart) oyna(`o|${x.kart}`, [x.kart]); else { yerel.sec = x.kart; ciz(); } }
  },
  kapat: (yerel) => yerel.uc?.kapat(),
};

// ---------- Poker ----------
const poker = {
  sifirla: (y) => { y.art = null; },
  not: (o, i) => `${sayi(o.s.yigin[i])} fiş`,
  ciz(e) {
    const { s, b, bak, o, yerel } = e; const son = s.sonEl; const goster = s.faz === 'dagit' || s.bitti ? son : null; const el = goster ? son.el : s.el; const acik = [0, 1, 2, 3, 4].slice(0, goster ? son.tahta : s.faz === 'dagit' ? 0 : s.tahta).map((j) => o.deger(el, `p-${j}`));
    const not = (i) => { const d = goster ? (goster.kartlar?.[i] ? EL_ADI[goster.guc[i][0]] : '') : !s.icinde[i] ? '' : s.katladi[i] ? 'bıraktı' : s.yigin[i] === 0 ? 'hepsini koydu' : s.tur[i] ? `${sayi(s.tur[i])} koydu` : ''; return `${sayi(s.yigin[i])} fiş${i === s.dugme ? ', dağıtan' : ''}${d ? `, ${d}` : ''}`; };
    const kazanan = goster ? goster.pay.map((p, i) => [p - goster.top[i], i, p]).filter(([f, , p]) => p > 0 && f > 0) : [];
    const pot = goster ? goster.pot : s.top.reduce((a, c) => a + c, 0); const bn = s.faz === 'oyna' && s.sira === b && e.oynar; const benim = b >= 0 ? [0, 1].map((j) => bak(`${b}-${j}`, el)) : [];
    const kartlar = goster?.kartlar ? `<div class="km-acilan">${goster.kartlar.map((k, i) => (k && i !== b ? `<div>${k.map((c) => kart(c, { sinif: 'mini' })).join('')}<small>${e.ad(i)}</small></div>` : '')).join('')}</div>` : '';
    let alt = '';
    if (bn) { const c = pokerSecenek(s, b); const a = Math.min(c.enCok, Math.max(c.enAz, yerel.art ?? c.enAz)); yerel.art = a; const potlu = (k) => Math.min(c.enCok, Math.max(c.enAz, Math.round(s.enYuksek + (pot + c.ver) * k)));
      alt = `<div class="ms-dugme"><button data-p="f">Bırak</button><button class="ana id-yatir" data-p="k">${c.ver ? `Gör (${sayi(c.ver)})` : 'Pas geç'}</button></div>${c.artir ? `<div class="km-artir"><input type="range" min="${c.enAz}" max="${c.enCok}" value="${a}" aria-label="Artırma miktarı"><div class="sl-secenek bes5 uc">${[['En az', c.enAz], ['Yarım pot', potlu(0.5)], ['Pot', potlu(1)], ['Hepsi', c.enCok]].map(([l, v]) => `<button class="kucuk" data-art="${v}">${l}</button>`).join('')}</div><button class="ana" data-p="r">${a === c.enCok ? 'Hepsini koy' : 'Artır'}: <span data-artir>${sayi(a)}</span></button></div>` : ''}`; }
    const g = b >= 0 && !goster && acik.length >= 3 && !benim.includes(null) && !acik.includes(null) ? EL_ADI[enIyiEl([...benim, ...acik])[0]] : '';
    const metin = s.bitti ? '' : goster ? `${kazanan.map(([f, i]) => `${i === b ? 'Sen' : e.ad(i)} +${sayi(f)} fiş`).join(', ') || 'Pot bölüşüldü'}. Yeni el geliyor…` : s.faz === 'dagit' ? 'Kartlar dağıtılıyor…' : s.faz === 'goster' ? 'Kartlar açılıyor…' : bn ? 'Sıra sende.' : siraKimde(e);
    return `${oyuncular(e, not)}<div class="km-masa yesil km-poker"><b class="km-pot">Pot ${sayi(pot)}</b><div class="km-tahta">${[0, 1, 2, 3, 4].map((j) => (j < acik.length ? kart(acik[j]) : '<span class="ks-kart bos"></span>')).join('')}</div>${kartlar}</div>${durum(metin, bn)}
      ${benim.length && (s.icinde[b] || goster) ? `<div class="km-benim">${benim.map((c) => kart(c)).join('')}${g ? `<span>${g}</span>` : ''}</div>` : ''}${alt}<p class="not">${Math.min(s.el, s.elSayisi)}. el, toplam ${s.elSayisi}. Zorunlu bahisler ${s.sb} ve ${s.bb}. ${e.m.bahis ? 'Oyun sonunda fişin kadar coin alırsın.' : 'Oyun sonunda en çok fişi olan kazanır.'}</p>`;
  },
  girdi({ yerel, hedef }) { if (hedef.type !== 'range') return; yerel.art = Number(hedef.value); const k = hedef.closest('.km-artir'); k.querySelector('[data-p=r]').innerHTML = `${hedef.value === hedef.max ? 'Hepsini koy' : 'Artır'}: <span data-artir>${sayi(yerel.art)}</span>`; },
  tikla({ s, b, yerel, ciz, oyna }, x) { if (s.sira !== b) return; if (x.art) { yerel.art = Number(x.art); ciz(); } else if (x.p) oyna(x.p === 'r' ? `r|${yerel.art}` : x.p); },
};

// ---------- 101 ----------
const tasHtml = (t, okey, { et = 'span', ek = '', sinif = '' } = {}) => { if (t === null || t === undefined) return `<span class="t101 kapali ${sinif}"></span>`; const y = okey ? yuz(t, okey) : { r: Math.floor((t % 52) / 13), n: (t % 13) + 1 }; const r = y.okey ? okey.r : y.r; const n = y.okey ? okey.n : y.n; return `<${et} class="t101 r${r} ${y.okey ? 'okey' : ''} ${y.sahte ? 'sahte' : ''} ${sinif}" ${ek} aria-label="${['sarı', 'mavi', 'siyah', 'kırmızı'][r]} ${n}${y.okey ? ', okey' : y.sahte ? ', sahte okey' : ''}"><b>${n}</b><i></i></${et}>`; };
const istakaAdi = (e) => `garaj-istaka-${e.id}-${e.b}`;
const istakaSakla = (e) => { try { localStorage.setItem(istakaAdi(e), JSON.stringify(e.yerel.istaka)); } catch { /* yok say */ } };
/** Istaka düzenini yükler, sıralama istendiyse yeniden dizer, eldeki taşlara uydurur ve saklar. */
function istakaHazirla(e, sirali, gelmedi) {
  const { yerel } = e; if (yerel.istaka === undefined) { try { yerel.istaka = JSON.parse(localStorage.getItem(istakaAdi(e))); } catch { yerel.istaka = null; } }
  if ((!yerel.istaka || yerel.yenidiz) && !gelmedi) { const perler = []; const kalan = []; for (const x of sirali) { if (x.per === undefined) kalan.push(x.ref); else if (x.bas || !perler.length) perler.push([x.ref]); else perler.at(-1).push(x.ref); } yerel.istaka = istakaSirala(perler, kalan); yerel.yenidiz = false; }
  yerel.istaka = istakaGuncelle(yerel.istaka, elim(e).map((x) => x.ref)); istakaSakla(e);
}
const elim = ({ s, b, bak }) => (s.tas?.[b] ?? []).map((ref) => ({ ref, t: bak(ref) }));
/** Yandaki taş alınabilir mi: bu elde açmaya, per indirmeye ya da işlemeye yaramalı. */
function yandanOlur(e) {
  const { s, b, bak } = e; if (!s.son || s.cekti) return false; const ref = s.son.ref; const l = [...elim(e), { ref, t: bak(ref) }]; if (l.some((x) => x.t === null)) return false;
  if (s.acti[b] && s.yer.some((p) => isle(p, ref, s.okey, bak))) return true; const c = ciftler(l, s.okey); const ciftli = c.some((p) => p.includes(ref));
  if (s.acti[b] === 'cift') return ciftli && l.length > 3; const z = enIyiPerler(l, s.okey, { zorunlu: ref }); if (s.acti[b]) return z.perler.length > 0 && l.length > 3; return z.toplam >= 101 || (ciftli && c.length >= 5);
}
const yuzbir = {
  sifirla: (y) => { y.sec = new Set(); y.hazir = []; },
  not: (o, i) => (o.s.ceza ? (o.s.ceza[i] === null ? '' : `${o.s.ceza[i]} ceza`) : o.s.tas?.[i] ? `${o.s.tas[i].length} taş kaldı` : ''),
  ciz(e) {
    const { s, b, bak, yerel } = e; if (!s.tas) return oyuncular(e, () => '') + durum('Taşlar dağıtılıyor…'); yerel.sec ??= new Set(); yerel.hazir ??= []; yerel.duzen ??= 'per'; const bn = s.sira === b && e.oynar; const { okey } = s;
    const es = (i) => s.esli && b >= 0 && i !== b && i % 2 === b % 2; const not = (i) => `${es(i) ? 'Eşin · ' : ''}${s.tas[i].length} taş${s.acti[i] ? `, ${s.acti[i] === 'cift' ? 'çift açtı' : 'açtı'}` : ''}`; const l = elim(e); const hazir = new Set(yerel.hazir.flat()); const el = l.filter((x) => !hazir.has(x.ref)); const gelmedi = l.some((x) => x.t === null);
    let sirali; const anahtar = (x, f) => { if (x.t === null) return 999; const y = yuz(x.t, okey); return y.okey ? -1 : f(y); };
    if (yerel.duzen === 'per' && !gelmedi) { const p = enIyiPerler(el, okey, { enCokTas: false }).perler; const k = new Set(p.flat()); const c = Object.fromEntries(el.map((x) => [x.ref, x])); sirali = [...p.flatMap((q, qi) => q.map((r, i) => ({ ...c[r], bas: i === 0, per: qi % 2 }))), ...el.filter((x) => !k.has(x.ref)).sort((x, y) => anahtar(x, (z) => z.r * 20 + z.n) - anahtar(y, (z) => z.r * 20 + z.n))]; }
    else sirali = [...el].sort((x, y) => anahtar(x, yerel.duzen === 'sayi' ? (z) => z.n * 10 + z.r : (z) => z.r * 20 + z.n) - anahtar(y, yerel.duzen === 'sayi' ? (z) => z.n * 10 + z.r : (z) => z.r * 20 + z.n));
    const sec = [...yerel.sec]; const secT = sec.map((r) => ({ ref: r, t: bak(r) })); const tek = sec.length === 1 && bn && s.cekti ? sec[0] : null; const top = yerel.hazir.reduce((a, p) => a + (perCoz(p.map((r) => bak(r)), okey)?.toplam ?? 0), 0); const cift = yerel.hazir.length && yerel.hazir.every((p) => p.length === 2);
    const perOlur = bn && s.cekti && !gelmedi && ((sec.length > 2 && perDiz(secT, okey)) || (sec.length === 2 && ciftMi(secT.map((x) => x.t), okey))); const acar = yerel.hazir.length && (s.acti[b] ? cift === (s.acti[b] === 'cift') : cift ? yerel.hazir.length >= 5 : yerel.hazir.every((p) => p.length > 2) && top >= 101) && el.length > 0;
    const yan = s.alinan && s.tas[b]?.includes(s.alinan.ref) ? s.alinan.ref : null; yerel.acar = !!acar; if (b >= 0) istakaHazirla(e, sirali, gelmedi);
    let d = '';
    if (bn && !s.cekti) d = `<button class="ana" data-y="c">Ortadan çek</button><button data-y="y" ${yandanOlur(e) ? '' : 'disabled'}>Yandan al</button>`;
    else if (bn) d = `<button class="${tek && (!yan || s.actiBu) ? 'ana' : ''}" data-y="t" ${gelmedi || e.mesgul ? 'disabled' : ''}>Taşı at</button>${s.acti[b] ? '' : '<button data-y="oto">Otomatik diz</button>'}${perOlur ? '<button class="ana id-yatir" data-y="per">Per yap</button>' : ''}${s.acti[b] && !perOlur && !hazir.size ? '<button data-y="oto">Per bul</button>' : ''}${acar ? `<button class="ana id-yatir" data-y="a">${s.acti[b] ? 'Yere indir' : 'Elini aç'}</button>` : ''}${yan && !s.actiBu ? '<button class="kucuk" data-y="z">Yandakini geri bırak</button>' : ''}`;
    const metin = s.bitti ? '' : s.faz === 'say' ? 'Ortada taş bitti, eller sayılıyor…' : !bn ? siraKimde(e) : gelmedi ? 'Taşın geliyor…' : !s.cekti ? 'Sıra sende. Taş çek.' : yan ? s.actiBu ? 'Bir taş seçip at.' : 'Yandan aldığın taşı kullan ya da geri bırak.' : sec.length > 1 && !perOlur ? `${sec.length} taş seçili. Atmak için yalnız birini seçili bırak.` : tek && s.acti[b] ? 'Taşı at ya da yerde yanan pere dokunup işle.' : s.acti[b] ? 'Per indir, taş işle ya da bir taş at.' : yerel.hazir.length ? (acar ? 'Elin açılmaya hazır.' : `${cift ? `${yerel.hazir.length} çift hazır, açmak için 5 gerekli.` : `Toplam ${top}, açmak için 101 gerekli.`} Bir taş seçip atabilirsin.`) : tek ? 'Şimdi “Taşı at”a dokun.' : 'Atacağın taşı seç. Açmak için per kur.';
    return `${oyuncular(e, not)}<div class="km-orta"><div><small>Gösterge</small>${tasHtml(s.gosterge, null)}</div><div><small>Okey</small>${tasHtml(okey.r * 13 + okey.n - 1, null)}</div><div><small>Ortada</small><span class="t101 kapali"><b>${21 - s.p}</b></span></div><div><small>${s.son ? `${s.son.i === b ? 'Sen' : e.ad(s.son.i).split(' ')[0]} attı` : 'Atılan'}</small>${s.son ? tasHtml(bak(s.son.ref), okey) : '<span class="t101 bos"></span>'}</div></div>
      ${s.yer.length ? `<div class="km-yer">${s.yer.map((p, k) => { const u = tek && s.acti[b] && s.tas[b].length > 1 && isle(p, tek, okey, bak); return `<button class="km-per ${u ? 'uyar' : ''} ${s.esli && b >= 0 && p.kim % 2 === b % 2 ? 'takim' : ''}" data-per="${k}" ${u ? '' : 'disabled'} aria-label="${e.ad(p.kim)} peri">${p.ref.map((r) => tasHtml(bak(r), okey, { sinif: 'mini' })).join('')}</button>`; }).join('')}</div>` : ''}
      ${durum(metin, bn)}${yerel.hazir.length ? `<div class="km-hazir">${yerel.hazir.map((p, k) => `<button data-hazir="${k}" aria-label="Peri boz">${p.map((r) => tasHtml(bak(r), okey, { sinif: 'mini' })).join('')}</button>`).join('')}</div>` : ''}
      ${b >= 0 ? `<div class="km-istaka" aria-label="Istakan: taş seç, sonra boş yuvaya dokunup taşı">${yerel.istaka.map((r, k) => (r && !hazir.has(r) ? tasHtml(bak(r), okey, { et: 'button', ek: `data-tas="${r}" aria-pressed="${yerel.sec.has(r)}"`, sinif: `${yerel.sec.has(r) ? 'secili' : ''} ${r === s.cekilen || r === yan ? 'yeni' : ''}` }) : `<button class="yuva ${yerel.sec.size ? 'hedef' : ''}" data-yuva="${k}" aria-label="Boş yuva"></button>`)).join('')}</div><div class="km-duzen" role="group" aria-label="Taş dizimi">${[['per', 'Perlere göre'], ['renk', 'Renge göre'], ['sayi', 'Sayıya göre']].map(([k, a]) => `<button class="kucuk ${yerel.duzen === k ? 'secili' : ''}" data-duzen="${k}" aria-pressed="${yerel.duzen === k}">${a}</button>`).join('')}</div>` : ''}${d ? `<div class="ms-dugme">${d}</div>` : ''}
      <p class="not">Açmak için perlerin toplamı en az 101 olmalı ya da 5 çift gerekir. 12-13-1 per sayılmaz. Bitirmek için son taşını atarsın; ortada taş biterse en az ceza kalan kazanır.${s.esli ? ' Eşlide eşinin bitirmesi de kazandırır; taş biterse iki eşin cezası toplanır.' : ''} Taşın yerini değiştirmek için taşa, sonra ıstakada boş yuvaya dokun. Süren dolarsa taş kendiliğinden atılır, üst üste 3 sıra kaçıran masadan kalkmış sayılır.</p>`;
  },
  tikla(e, x) {
    const { s, b, yerel, ciz, oyna, bak } = e; if (x.duzen) { yerel.duzen = x.duzen; yerel.yenidiz = true; ciz(); return; } if (x.yuva !== undefined) { if (yerel.sec.size && yerel.istaka) { yerel.istaka = istakaTasi(yerel.istaka, [...yerel.sec], Number(x.yuva)); yerel.sec.clear(); istakaSakla(e); } ciz(); return; } if (x.tas) { if (yerel.sec.has(x.tas)) yerel.sec.delete(x.tas); else yerel.sec.add(x.tas); ciz(); return; } if (s.sira !== b) return;
    if (x.hazir) { yerel.hazir.splice(Number(x.hazir), 1); ciz(); return; } const sec = [...yerel.sec]; const yan = !s.actiBu && s.alinan && s.tas[b].includes(s.alinan.ref) ? s.alinan.ref : null; const once = 'Önce yandan aldığın taşı kullan ya da geri bırak.';
    if (x.per && sec.length === 1) { if (yan && sec[0] !== yan) { e.hata(once); return; } oyna(`i|${sec[0]}>${x.per}`, sec); return; }
    const l = elim(e);
    switch (x.y) {
      case 'c': case 'y': case 'z': oyna(x.y); break;
      case 't': {
        if (yan) { e.hata(once); return; } if (sec.length !== 1) { e.hata(sec.length ? `${sec.length} taş seçili. Atmak için yalnız birini seçili bırak.` : 'Önce ıstakandan atacağın taşa dokun.'); return; }
        if (yerel.acar && !s.acti[b] && !confirm('Elini açmadan taş atılsın mı?')) return; oyna(`t|${sec[0]}`, sec); break;
      }
      case 'per': { const t = sec.map((r) => ({ ref: r, t: bak(r) })); yerel.hazir.push(t.length === 2 ? sec : perDiz(t, s.okey).map((y) => y.ref)); yerel.sec.clear(); ciz(); break; }
      case 'oto': { if (l.some((y) => y.t === null)) return; const z = s.alinan && s.tas[b].includes(s.alinan.ref) ? s.alinan.ref : null; const c = ciftler(l, s.okey); if (s.acti[b] === 'cift') yerel.hazir = c; else { const p = enIyiPerler(l, s.okey, { zorunlu: z, enCokTas: !!s.acti[b] }); yerel.hazir = !s.acti[b] && p.toplam < 101 && c.length >= 5 ? c : p.perler; } if (yerel.hazir.flat().length >= l.length) { const son = yerel.hazir.findLastIndex((p) => !z || !p.includes(z)); const p = yerel.hazir[son]; if (p.length > 3) yerel.hazir[son] = perCoz(p.slice(1).map((r) => bak(r)), s.okey) ? p.slice(1) : p.slice(0, -1); else yerel.hazir.splice(son, 1); } yerel.sec.clear(); if (!yerel.hazir.length) e.hata('Elinde hazır per yok.'); else ciz(); break; }
      case 'a': if (yan && !yerel.hazir.flat().includes(yan)) { e.hata(once); return; } oyna(`a|${yerel.hazir.map((p) => p.join(',')).join(';')}`, yerel.hazir.flat()); break;
      default:
    }
  },
};

// ---------- Sudoku ----------
const kayitAdi = (id) => `garaj-sudoku-${id}`; const notYukle = (id) => { let l = null; try { l = JSON.parse(localStorage.getItem(`${kayitAdi(id)}-not`)); } catch { /* yok say */ } return notlariDuzelt(l); };
const sudoku = {
  not: (o, i) => `%${Math.round((100 * o.s.dolu[i]) / Math.max(1, o.s.bulmaca.filter((x) => !x).length))} doldurdu`.replace(/%\d{3,}/, '%100'),
  ciz(e) {
    const { s, b, yerel, id } = e; if (!yerel.cevap) { try { yerel.cevap = JSON.parse(localStorage.getItem(kayitAdi(id))); } catch { /* yok say */ } if (yerel.cevap?.length !== 81) yerel.cevap = Array(81).fill(0); yerel.not = notYukle(id); yerel.gonderilen = 0; }
    const bos = s.bulmaca.filter((x) => !x).length; const t = s.bulmaca.map((x, i) => x || yerel.cevap[i]); const k = yerel.kare; const cakisan = (i) => t[i] && t.some((v, j) => v === t[i] && j !== i && (Math.floor(i / 9) === Math.floor(j / 9) || i % 9 === j % 9 || (Math.floor(i / 27) === Math.floor(j / 27) && Math.floor((i % 9) / 3) === Math.floor((j % 9) / 3))));
    const kalan = Array.from({ length: 10 }, (_, d) => 9 - t.filter((x) => x === d).length); const oynar = b >= 0 && s.aktif[b] && !s.bitti;
    return `${oyuncular(e, (i) => `%${Math.min(100, Math.round((100 * (i === b ? yerel.cevap.filter(Boolean).length : s.dolu[i])) / bos))} doldurdu`)}<p class="km-sure">Kalan süre ${e.saat}</p><div class="km-sudoku">${t.map((v, i) => `<button data-kare="${i}" class="${s.bulmaca[i] ? 'verili' : ''} ${k === i ? 'secili' : k != null && (Math.floor(k / 9) === Math.floor(i / 9) || k % 9 === i % 9) ? 'iz' : ''} ${v && k != null && t[k] === v && k !== i ? 'ayni' : ''} ${cakisan(i) && !s.bulmaca[i] ? 'yanlis' : ''}" aria-label="${Math.floor(i / 9) + 1}. satır ${(i % 9) + 1}. sütun ${v || `boş${notOku(yerel.not[i])}`}">${v || notHtml(yerel.not[i])}</button>`).join('')}</div>
      ${oynar ? `<div class="km-rakam">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-rakam="${d}" ${kalan[d] <= 0 ? 'disabled' : ''}>${d}</button>`).join('')}<button data-rakam="0">Sil</button>${[['orta', 'Orta'], ['kose', 'Köşe']].map(([y, ad]) => `<button data-notlu="${y}" aria-label="${ad} notu" aria-pressed="${yerel.notlu === y}" class="${yerel.notlu === y ? 'secili' : ''}">${ad}</button>`).join('')}</div>` : ''}${durum(yerel.mesaj ?? (!oynar ? '' : yerel.notlu ? `Seçtiğin sayı karenin ${yerel.notlu === 'orta' ? 'ortasına' : 'köşesine'} not olarak yazılır.` : s.n === 1 ? 'Boş kareye dokun, alttan sayını seç.' : 'Bulmacayı ilk bitiren ortadaki coini alır.'), false)}`;
  },
  tikla({ s, b, yerel, ciz, oyna, id }, x, dugme) {
    if (x.kare) { yerel.kare = Number(x.kare); ciz(); return; } if ('notlu' in dugme.dataset) { yerel.notlu = yerel.notlu === x.notlu ? null : x.notlu; ciz(); return; } const k = yerel.kare; if (!x.rakam || k == null || s.bulmaca[k] || !s.aktif[b]) return; const d = Number(x.rakam);
    if (yerel.notlu && d) { yerel.not[k] = notDegistir(yerel.not[k], yerel.notlu, d); yerel.cevap[k] = 0; } else { yerel.cevap[k] = yerel.cevap[k] === d ? 0 : d; yerel.not[k] = notBos(); sudokuEfekti(s, yerel.cevap, k); }
    try { localStorage.setItem(kayitAdi(id), JSON.stringify(yerel.cevap)); localStorage.setItem(`${kayitAdi(id)}-not`, JSON.stringify(yerel.not)); } catch { /* yok say */ } yerel.mesaj = undefined; const dolu = yerel.cevap.filter(Boolean).length; const bos = s.bulmaca.filter((y) => !y).length;
    if (dolu === bos) { const c = s.bulmaca.map((y, i) => y || yerel.cevap[i]).join(''); if (c === s.cozum.join('')) { yerel.mesaj = 'Çözdün, gönderiliyor…'; oyna(`b|${c}`, [], true); } else yerel.mesaj = 'Bir yerde hata var, kontrol et.'; } else if (Math.abs(dolu - yerel.gonderilen) >= 4) { yerel.gonderilen = dolu; oyna(`i|${dolu}`, [], true); } ciz();
  },
};
export const EKRAN = { batak, poker, yuzbir, antep, istif, kapak, bilardo, tombala, pisti, penalti, zar, sudoku, lingo, kelimeislem };
