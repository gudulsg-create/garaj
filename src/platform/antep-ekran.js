// Garaj — Antep Turu ekranı: kıvrılan yol, duraklar, zar seçimi, mekân işleri. Sahipli mekânın altında sahibinin renginde kutnu kumaşı serilidir.
import { DURAK, GRUPLAR, BINA, secenekler, isler, ucret, degeri, zincir, binaFiyati, devirFiyati, hasilat, servet } from '../masa/antep.js';
import { cizim, bina, FISTIK } from './antep-cizim.js';
import { antepSahne } from './antep-uc.js';
import { zarResimleri } from '../uc/resim.js';

const sayi = (n) => Math.round(n).toLocaleString('tr-TR');
/** Yolun 4 × 6 ızgaradaki izi: satırlarda kıvrılıp sol kenardan başa döner. */
const YER = [...[0, 1, 2, 3].map((x) => [0, x]), ...[3, 2, 1].map((x) => [1, x]), ...[1, 2, 3].map((x) => [2, x]), ...[3, 2, 1].map((x) => [3, x]), ...[1, 2, 3].map((x) => [4, x]), ...[3, 2, 1, 0].map((x) => [5, x]), ...[4, 3, 2, 1].map((y) => [y, 0])];
const IZ = `M${YER.map(([y, x]) => `${x * 100 + 50} ${y * 100 + 50}`).join('L')}z`;
export const ANTEP_SIMGE = '<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><g stroke="#141210" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M4 40V18h6v5h6v-5h13v5h6v-5h6v22z" fill="#d9a35b"/><path d="M18 40v-7a4.500 4.500 0 0 1 9 0v7z" fill="#141210"/><path d="M22.500 18V4l10 4-10 4" fill="#e5352b"/></g></svg>';
const PIP = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const zarSvg = (n) => (zarResimleri() ? `<img class="at-zar" src="${zarResimleri()[n]}" alt="${n}">` : `<svg class="at-zar" viewBox="0 0 48 48" role="img" aria-label="${n}"><rect x="3" y="3" width="42" height="42" rx="10" fill="#fffaf0" stroke="#141210" stroke-width="3.500"/>${PIP[n].map((p) => `<circle cx="${13 + (p % 3) * 11}" cy="${13 + Math.floor(p / 3) * 11}" r="4" fill="#141210"/>`).join('')}</svg>`);
const bosHarf = (ad) => ad.split(' ').map((x) => x[0]).join('').slice(0, 2);

const pul = (e, o, sinif = '') => `<i class="at-pul o${o} ${sinif}" data-pul="${o}">${FISTIK}<em>${bosHarf(e.ad(o))}</em></i>`;

const bilgi = (e, i) => {
  const { s, b } = e; const d = DURAK[i]; const y = s.yer[i];
  if (d.tur !== 'mekan') return `<div class="at-bilgi">${cizim(d.ad)}<b>${d.ad}</b><p>${{ kale: 'Buradan her geçişte 50 fıstık, ayrıca mekânlarının kazancını toplarsın.', haber: 'İyi ya da kötü bir haber çıkar.', bahce: 'Zar kadar fıstık toplarsın: 30 ile 180 arası.', kahve: `Haberlerde ödenen cezalar burada birikir, gelen hepsini alır. Şu an ${sayi(s.kahvekasa)} fıstık var.`, tramvay: 'İstediğin durağa gidersin.' }[d.tur]}</p></div>`;
  const z = y ? zincir(s, i) : 1; const x = isler(s, b); const ekle = e.oynar && x.bina.includes(i);
  return `<div class="at-bilgi">${cizim(d.ad)}<b>${d.ad}</b><p>${GRUPLAR[d.grup]}. ${y ? `${y.o === b ? 'Senin' : `Sahibi ${e.ad(y.o)}`}, değeri ${sayi(degeri(s, i))} fıstık.` : `Sahibi yok, fiyatı ${sayi(d.fiyat)} fıstık.`}</p>
    <div class="at-kira">${[0, 1, 2, 3].map((k) => `<span class="${y && y.k === k ? 'simdi' : ''}">${k ? bina(k) : '<i></i>'}<small>${BINA[k]}</small><b>${sayi(ucret(s, i, k, z))}</b></span>`).join('')}</div>${ekle ? `<button class="ana" data-a="i|${i}">${BINA[y.k + 1][0].toLocaleUpperCase('tr')}${BINA[y.k + 1].slice(1)} dik: ${sayi(binaFiyati(i))}</button>` : ''}</div>`;
};

const ADIM = 130; // piyonun bir durağı geçme süresi (ms)
/** Yeri değişen piyonu yolu izleyerek yürütür. Ekran arada yeniden çizilirse kaldığı yerden sürer. */
function yuru(s, yerel) {
  const once = yerel.yerler ?? s.yerim; yerel.yerler = [...s.yerim]; yerel.yuruyen ??= {}; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  s.yerim.forEach((y, o) => { const n = (y - once[o] + DURAK.length) % DURAK.length; if (n) yerel.yuruyen[o] = { iz: n > 12 ? [once[o], y] : Array.from({ length: n + 1 }, (_, i) => (once[o] + i) % DURAK.length), t: performance.now() }; });
  if (yerel.uc) return; // 3B sahne kendi yürütür
  requestAnimationFrame(() => { for (const [o, w] of Object.entries(yerel.yuruyen)) {
    const sure = ADIM * Math.max(3, w.iz.length - 1); const t = performance.now() - w.t; const el = document.querySelector(`.at-pullar [data-pul="${o}"]`); if (t >= sure || !el) { delete yerel.yuruyen[o]; continue; }
    const orta = (i) => { const r = document.querySelector(`[data-durak="${i}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top]; }; const [hx, hy] = orta(w.iz.at(-1));
    const a = el.animate(w.iz.map((i) => { const [x, y] = orta(i); return { transform: `translate(${x - hx}px,${y - hy}px)` }; }), { duration: sure, easing: 'linear' }); a.currentTime = t;
  } });
}

export const antep = {
  sifirla: (y) => { y.hedef = null; y.liste = false; y.bakilan = null; },
  not: (o, i) => (o.s.aktif[i] ? `${sayi(servet(o.s, i))} fıstıklık servet` : 'Masadan kalktı'),
  ciz(e) {
    const { s, b, yerel } = e; if (yerel.uc === undefined) yerel.uc = antepSahne(); const { uc } = yerel; const bn = s.sira === b && e.oynar; const gider = bn && s.faz === 'sec' ? secenekler(s.zar).map((x) => ({ ...x, d: (s.yerim[b] + x.a) % DURAK.length })) : []; const tram = bn && s.faz === 'tramvay';
    const kisi = e.o.kim.map((_, k) => (b < 0 ? k : (b + 1 + k) % e.o.kim.length)).map((i) => `<div class="km-oyuncu at-kisi ${e.sirada(i) ? 'sirada' : ''} ${s.aktif[i] ? '' : 'yok'}"><span class="at-av o${i}">${e.av(i)}</span><span class="id-kim">${i === b ? 'Sen' : e.ad(i)}<small>${s.aktif[i] ? `${sayi(s.para[i])} fıstık` : 'Masadan kalktı'}</small></span>${e.sirada(i) ? e.saat : ''}</div>`).join('');
    const tahta = DURAK.map((d, i) => { const y = s.yer[i]; const kimler = s.aktif.map((a, o) => (a && s.yerim[o] === i ? o : -1)).filter((o) => o >= 0); const sec = gider.some((x) => x.d === i) || (tram && d.tur !== 'tramvay');
      return `<button data-durak="${i}" style="grid-row:${YER[i][0] + 1};grid-column:${YER[i][1] + 1}" class="at-durak ${d.tur} ${y ? `sahip o${y.o}` : ''} ${sec ? 'gidilir' : ''} ${yerel.hedef === i || yerel.bakilan === i ? 'secili' : ''}" aria-label="${d.ad}${y ? `, sahibi ${y.o === b ? 'sen' : e.ad(y.o)}, ${BINA[y.k]}` : ''}">${cizim(d.ad)}${y ? bina(y.k) : ''}<b>${d.ad}</b>${d.tur === 'mekan' ? `<small>${sayi(y ? ucret(s, i) : d.fiyat)}</small>` : d.tur === 'kahve' && s.kahvekasa ? `<small>${sayi(s.kahvekasa)}</small>` : ''}${kimler.length ? `<span class="at-pullar">${kimler.map((o) => pul(e, o, s.sira === o ? 'sirada' : '')).join('')}</span>` : ''}</button>`; }).join('');
    const x = isler(s, b); const yer = b >= 0 ? s.yerim[b] : 0; let metin = ''; let alt = '';
    if (!s.bitti && s.sira >= 0) metin = bn ? { zar: 'Sıra sende. Zarı at.', sec: 'Nereye gideceksin?', tramvay: yerel.hedef == null ? 'Tramvaydasın. Gideceğin durağa dokun.' : `Tramvay: ${DURAK[yerel.hedef].ad}`, is: 'Bir iş yap ya da sırayı bitir.' }[s.faz] : `Sıra: ${s.sira === b ? 'sende' : e.ad(s.sira)}`;
    if (bn && s.faz === 'zar') alt = '<button class="ana" data-a="z">Zar at</button>';
    if (gider.length) { const yeni = yerel.sonZar !== e.o.n; yerel.sonZar = e.o.n; if (yeni) yerel.zarT = performance.now(); alt = `<div class="at-sec ${performance.now() - yerel.zarT < 420 ? 'yeni' : ''}">${gider.map((g) => `<button data-a="g|${g.i}"><span>${g.i === 2 ? s.zar.map(zarSvg).join('') : zarSvg(s.zar[g.i])}</span><b>${DURAK[g.d].ad}</b></button>`).join('')}</div>`; }
    if (tram && yerel.hedef != null) alt = `<button class="ana" data-a="c|${yerel.hedef}">Buraya git</button>`;
    if (bn && s.faz === 'is') alt = `${yerel.liste ? `<div class="at-liste">${x.bina.map((i) => `<button class="kucuk" data-a="i|${i}">${bina(s.yer[i].k + 1)}<span>${DURAK[i].ad}<small>${BINA[s.yer[i].k + 1]}, ${sayi(binaFiyati(i))}</small></span></button>`).join('')}</div>` : ''}<div class="ms-dugme">${x.al ? `<button class="ana" data-a="al">${DURAK[yer].ad} al: ${sayi(DURAK[yer].fiyat)}</button>` : ''}${x.devir ? `<button class="ana" data-a="dv">${DURAK[s.devir].ad} devral: ${sayi(devirFiyati(s, s.devir))}</button>` : ''}${x.bina.length ? `<button data-liste>${yerel.liste ? 'Listeyi kapat' : 'Bina dik'}</button>` : ''}<button data-a="b">Sırayı bitir</button></div>`;
    const satir = (y) => `${pul(e, y.o)}<span>${y.o === b ? 'Sen' : e.ad(y.o)}: ${y.t}</span>`; const son = s.olay.slice(0, -1).slice(-4).reverse().map((y) => `<li>${satir(y)}</li>`).join('');
    yuru(s, yerel); // yürüyen piyonlar
    if (uc) { uc.guncelle({ s, gider: new Set(DURAK.map((d, i) => i).filter((i) => gider.some((q) => q.d === i) || (tram && DURAK[i].tur !== 'tramvay'))), secili: yerel.hedef ?? yerel.bakilan, adlar: s.aktif.map((_, o) => bosHarf(e.ad(o))), yuruyen: yerel.yuruyen, adim: ADIM }); queueMicrotask(() => { const t = document.querySelector('.at-tahta'); if (t) uc.tak(t); }); }
    if (!yerel.kaydi && !s.bitti) { yerel.kaydi = true; setTimeout(() => document.querySelector('.at-tahta')?.scrollIntoView({ block: 'start' }), 50); } // telefonda tahta ve düğmeler aynı anda görünsün
    return `<div class="km-oyuncular">${kisi}</div><p class="km-sure">${s.tur}. tur, toplam ${s.turSayisi}${b >= 0 && s.aktif[b] ? `. Kasanda ${sayi(s.para[b])} fıstık` : ''}</p><div class="at-tahta ${uc ? 'uc' : ''}"><svg class="at-yol" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><path class="kenar" d="${IZ}"/><path class="tas" d="${IZ}"/><path class="yol" d="${IZ}"/><path class="derz" d="${IZ}"/></svg>${tahta}</div>
      ${s.bitti ? '' : `<div class="at-alt">${yerel.bakilan != null ? bilgi(e, yerel.bakilan) : ''}<p class="ms-durum ${bn ? 'benim' : ''}" aria-live="polite">${metin}</p>${s.olay.length && yerel.bakilan == null ? `<p class="at-olay">${satir(s.olay.at(-1))}</p>` : ''}${alt}</div>`}${son ? `<ul class="at-son">${son}</ul>` : ''}
      <p class="not">İki zardan birini ya da toplamını seçersin. Boş mekânı alabilir, başkasınınkine gelince kira ödersin. Sırayla pansiyon, konak ve otel dikersin, her biri kirayı artırır; aynı gruptan mekânların çoğaldıkça kira daha da artar. Oteli olan mekân devralınamaz. ${b >= 0 && s.aktif[b] ? `Kaleden geçince şu an ${sayi(50 + hasilat(s, b))} fıstık alırsın.` : ''}</p>`;
  },
  tikla({ s, b, yerel, ciz, oyna }, x, dugme) {
    if ('liste' in dugme.dataset) { yerel.liste = !yerel.liste; yerel.bakilan = null; ciz(); return; }
    if (x.a) { if (s.sira === b) oyna(x.a); return; } if (!x.durak) return; const i = Number(x.durak);
    if (s.sira === b && s.faz === 'sec') { const g = secenekler(s.zar).find((y) => (s.yerim[b] + y.a) % DURAK.length === i); if (g) { oyna(`g|${g.i}`); return; } }
    if (s.sira === b && s.faz === 'tramvay' && DURAK[i].tur !== 'tramvay') { yerel.hedef = i; yerel.bakilan = i; ciz(); return; }
    yerel.bakilan = yerel.bakilan === i ? null : i; ciz();
  },
  kapat: (yerel) => yerel.uc?.kapat(),
};
