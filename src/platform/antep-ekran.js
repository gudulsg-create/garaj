// Garaj — Antep Turu ekranı: kıvrılan yol, duraklar, zar seçimi, mekân işleri. Renk oyuncuyu, simge mekânın grubunu gösterir.
import { DURAK, GRUPLAR, secenekler, isler, ucret, degeri, zincir, yildizFiyati, devirFiyati, hasilat, servet } from '../masa/antep.js';

const sayi = (n) => Math.round(n).toLocaleString('tr-TR');
/** Yolun 4 × 6 ızgaradaki izi: satırlarda kıvrılıp sol kenardan başa döner. */
const YER = [...[0, 1, 2, 3].map((x) => [0, x]), ...[3, 2, 1].map((x) => [1, x]), ...[1, 2, 3].map((x) => [2, x]), ...[3, 2, 1].map((x) => [3, x]), ...[1, 2, 3].map((x) => [4, x]), ...[3, 2, 1, 0].map((x) => [5, x]), ...[4, 3, 2, 1].map((y) => [y, 0])];
const IZ = `M${YER.map(([y, x]) => `${x * 100 + 50} ${y * 100 + 50}`).join('L')}z`;
const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="#141210" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
const GRUP_SIMGE = [
  ic('<path d="M7 3v7a2.500 2.500 0 0 1-5 0V3M4.500 3v18"/><path d="M15 21v-7c-3 0-4-3-4-6 0-3 2-5 4-5z" fill="#e5352b"/><path d="M19 6c2 2 3 4 3 6s-1 3-3 3"/>'),
  ic('<path d="M3 10h18v11H3z" fill="#fffaf0"/><path d="M2 10l3-6h14l3 6z" fill="#ffd23f"/><path d="M8.500 4 7.500 10M15.500 4l1 6M9 21v-6h6v6"/>'),
  ic('<path d="M2 9l10-6 10 6z" fill="#9cc3e6"/><path d="M5 9v9M10 9v9M14 9v9M19 9v9M2 21h20"/>'),
  ic('<path d="M12 22v-6"/><path d="M12 2l6 8h-3l4 6H5l4-6H6z" fill="#6fae4e"/>'),
];
const TUR_SIMGE = {
  kale: ic('<path d="M3 21V8h3v3h3V8h6v3h3V8h3v13z" fill="#d9a35b"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/><path d="M12 8V2l5 2-5 2" fill="#e5352b"/>'),
  haber: ic('<path d="M4 10v4h4l8 5V5l-8 5z" fill="#ffd23f"/><path d="M19 9c1 2 1 4 0 6M7 14l1 6h3l-1-5"/>'),
  bahce: ic('<path d="M12 3c5 4 6 8 5 12-1 4-3 6-5 6s-4-2-5-6c-1-4 0-8 5-12z" fill="#a9c977"/><path d="M12 3v18"/>'),
  kahve: ic('<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#8a5a2b"/><path d="M16 10h2a2.500 2.500 0 0 1 0 5h-2M3 22h14M8 6c0-2 2-2 2-4"/>'),
  tramvay: ic('<path d="M5 5h14v13H5z" fill="#e5352b"/><path d="M8 8h8v5H8z" fill="#fffaf0"/><path d="M8 2h8M12 2v3M8 18l-2 4M16 18l2 4"/>'),
};
export const ANTEP_SIMGE = '<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><g stroke="#141210" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M4 40V18h6v5h6v-5h13v5h6v-5h6v22z" fill="#d9a35b"/><path d="M18 40v-7a4.500 4.500 0 0 1 9 0v7z" fill="#141210"/><path d="M22.500 18V4l10 4-10 4" fill="#e5352b"/></g></svg>';
const PIP = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const zarSvg = (n) => `<svg class="at-zar" viewBox="0 0 48 48" role="img" aria-label="${n}"><rect x="3" y="3" width="42" height="42" rx="10" fill="#fffaf0" stroke="#141210" stroke-width="3.500"/>${PIP[n].map((p) => `<circle cx="${13 + (p % 3) * 11}" cy="${13 + Math.floor(p / 3) * 11}" r="4" fill="#141210"/>`).join('')}</svg>`;
const yildizlar = (k) => (k ? `<i class="at-yildiz" aria-label="${k} yıldız">${k}★</i>` : '');
const bosHarf = (ad) => ad.split(' ').map((x) => x[0]).join('').slice(0, 2);

const bilgi = (e, i) => {
  const { s, b } = e; const d = DURAK[i]; const y = s.yer[i];
  if (d.tur !== 'mekan') return `<div class="at-bilgi"><b>${d.ad}</b><p>${{ kale: 'Buradan her geçişte 50 fıstık, ayrıca mekânlarının kazancını toplarsın.', haber: 'İyi ya da kötü bir haber çıkar.', bahce: 'Zar kadar fıstık toplarsın: 30 ile 180 arası.', kahve: `Haberlerde ödenen cezalar burada birikir, gelen hepsini alır. Şu an ${sayi(s.kahvekasa)} fıstık var.`, tramvay: 'İstediğin durağa gidersin.' }[d.tur]}</p></div>`;
  const z = y ? zincir(s, i) : 1; const x = isler(s, b); const ekle = e.oynar && x.yildiz.includes(i);
  return `<div class="at-bilgi"><b>${d.ad}</b><p>${GRUPLAR[d.grup]}. ${y ? `${y.o === b ? 'Senin' : `Sahibi ${e.ad(y.o)}`}, değeri ${sayi(degeri(s, i))} fıstık.` : `Sahibi yok, fiyatı ${sayi(d.fiyat)} fıstık.`}</p>
    <p>Gelenin ödediği hesap: ${[0, 1, 2, 3].map((k) => `<span class="${y && y.k === k ? 'simdi' : ''}">${k ? '★'.repeat(k) : 'yıldızsız'} ${sayi(ucret(s, i, k, z))}</span>`).join(' ')}</p>${ekle ? `<button class="ana" data-a="i|${i}">Yıldız ekle: ${sayi(yildizFiyati(i))}</button>` : ''}</div>`;
};

export const antep = {
  sifirla: (y) => { y.hedef = null; y.liste = false; y.bakilan = null; },
  not: (o, i) => (o.s.aktif[i] ? `${sayi(servet(o.s, i))} fıstıklık servet` : 'Masadan kalktı'),
  ciz(e) {
    const { s, b, yerel } = e; const bn = s.sira === b && e.oynar; const gider = bn && s.faz === 'sec' ? secenekler(s.zar).map((x) => ({ ...x, d: (s.yerim[b] + x.a) % DURAK.length })) : []; const tram = bn && s.faz === 'tramvay';
    const kisi = e.o.kim.map((_, k) => (b < 0 ? k : (b + 1 + k) % e.o.kim.length)).map((i) => `<div class="km-oyuncu at-kisi ${e.sirada(i) ? 'sirada' : ''} ${s.aktif[i] ? '' : 'yok'}"><span class="at-av o${i}">${e.av(i)}</span><span class="id-kim">${i === b ? 'Sen' : e.ad(i)}<small>${s.aktif[i] ? `${sayi(s.para[i])} fıstık` : 'Masadan kalktı'}</small></span>${e.sirada(i) ? e.saat : ''}</div>`).join('');
    const tahta = DURAK.map((d, i) => { const y = s.yer[i]; const kimler = s.aktif.map((a, o) => (a && s.yerim[o] === i ? o : -1)).filter((o) => o >= 0); const sec = gider.some((x) => x.d === i) || (tram && d.tur !== 'tramvay');
      return `<button data-durak="${i}" style="grid-row:${YER[i][0] + 1};grid-column:${YER[i][1] + 1}" class="at-durak ${d.tur} ${y ? `sahip o${y.o}` : ''} ${sec ? 'gidilir' : ''} ${yerel.hedef === i || yerel.bakilan === i ? 'secili' : ''}" aria-label="${d.ad}${y ? `, sahibi ${y.o === b ? 'sen' : e.ad(y.o)}, ${y.k} yıldız` : ''}">${d.tur === 'mekan' || (d.tur === 'kahve' && s.kahvekasa) ? '' : TUR_SIMGE[d.tur]}<b>${d.ad}</b>${d.tur === 'mekan' ? `<small>${GRUP_SIMGE[d.grup]}${y ? `${yildizlar(y.k)}${sayi(ucret(s, i))}` : sayi(d.fiyat)}</small>` : d.tur === 'kahve' && s.kahvekasa ? `<small>${TUR_SIMGE.kahve}${sayi(s.kahvekasa)}</small>` : ''}${kimler.length ? `<span class="at-pullar">${kimler.map((o) => `<i class="at-pul o${o} ${s.sira === o ? 'sirada' : ''}">${bosHarf(e.ad(o))}</i>`).join('')}</span>` : ''}</button>`; }).join('');
    const x = isler(s, b); const yer = b >= 0 ? s.yerim[b] : 0; let metin = ''; let alt = '';
    if (!s.bitti && s.sira >= 0) metin = bn ? { zar: 'Sıra sende. Zarı at.', sec: 'Hangisi kadar gideceksin?', tramvay: yerel.hedef == null ? 'Tramvaydasın. Gideceğin durağa dokun.' : `Tramvay: ${DURAK[yerel.hedef].ad}`, is: 'İstersen bir iş yap, sonra sırayı bitir.' }[s.faz] : `Sıra: ${s.sira === b ? 'sende' : e.ad(s.sira)}`;
    if (bn && s.faz === 'zar') alt = '<button class="ana" data-a="z">Zar at</button>';
    if (gider.length) alt = `<div class="at-sec">${gider.map((g) => `<button data-a="g|${g.i}"><span>${g.i === 2 ? s.zar.map(zarSvg).join('') : zarSvg(s.zar[g.i])}</span><b>${DURAK[g.d].ad}</b></button>`).join('')}</div>`;
    if (tram && yerel.hedef != null) alt = `<button class="ana" data-a="c|${yerel.hedef}">Buraya git</button>`;
    if (bn && s.faz === 'is') alt = `${yerel.liste ? `<div class="at-liste">${x.yildiz.map((i) => `<button class="kucuk" data-a="i|${i}">${DURAK[i].ad} <b>${sayi(yildizFiyati(i))}</b></button>`).join('')}</div>` : ''}<div class="ms-dugme">${x.al ? `<button class="ana" data-a="al">${DURAK[yer].ad} al: ${sayi(DURAK[yer].fiyat)}</button>` : ''}${x.devir ? `<button class="ana" data-a="dv">${DURAK[s.devir].ad} devral: ${sayi(devirFiyati(s, s.devir))}</button>` : ''}${x.yildiz.length ? `<button data-liste>${yerel.liste ? 'Listeyi kapat' : 'Yıldız ekle'}</button>` : ''}<button data-a="b">Sırayı bitir</button></div>`;
    const satir = (y) => `<i class="at-pul o${y.o}">${bosHarf(e.ad(y.o))}</i><span>${y.o === b ? 'Sen' : e.ad(y.o)}: ${y.t}</span>`; const son = s.olay.slice(0, -1).slice(-4).reverse().map((y) => `<li>${satir(y)}</li>`).join('');
    if (!yerel.kaydi && !s.bitti) { yerel.kaydi = true; setTimeout(() => document.querySelector('.at-tahta')?.scrollIntoView({ block: 'start' }), 50); } // telefonda tahta ve düğmeler aynı anda görünsün
    return `<div class="km-oyuncular">${kisi}</div><p class="km-sure">${s.tur}. tur, toplam ${s.turSayisi}${b >= 0 && s.aktif[b] ? `. Kasanda ${sayi(s.para[b])} fıstık` : ''}</p><div class="at-tahta"><svg class="at-yol" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><path d="${IZ}"/><path class="serit" d="${IZ}"/></svg>${tahta}</div>
      ${s.bitti ? '' : `<div class="at-alt">${yerel.bakilan != null ? bilgi(e, yerel.bakilan) : ''}<p class="ms-durum ${bn ? 'benim' : ''}" aria-live="polite">${metin}</p>${s.olay.length && yerel.bakilan == null ? `<p class="at-olay">${satir(s.olay.at(-1))}</p>` : ''}${alt}</div>`}${son ? `<ul class="at-son">${son}</ul>` : ''}
      <p class="not">İki zardan birini ya da toplamını seçersin. Boş mekânı alabilir, başkasınınkine gelince hesabı ödersin. Aynı gruptan mekânların çoğaldıkça hesap artar. 3 yıldızlı mekân devralınamaz. ${b >= 0 && s.aktif[b] ? `Kaleden geçince şu an ${sayi(50 + hasilat(s, b))} fıstık alırsın.` : ''}</p>`;
  },
  tikla({ s, b, yerel, ciz, oyna }, x, dugme) {
    if ('liste' in dugme.dataset) { yerel.liste = !yerel.liste; yerel.bakilan = null; ciz(); return; }
    if (x.a) { if (s.sira === b) oyna(x.a); return; } if (!x.durak) return; const i = Number(x.durak);
    if (s.sira === b && s.faz === 'sec') { const g = secenekler(s.zar).find((y) => (s.yerim[b] + y.a) % DURAK.length === i); if (g) { oyna(`g|${g.i}`); return; } }
    if (s.sira === b && s.faz === 'tramvay' && DURAK[i].tur !== 'tramvay') { yerel.hedef = i; yerel.bakilan = i; ciz(); return; }
    yerel.bakilan = yerel.bakilan === i ? null : i; ciz();
  },
};
