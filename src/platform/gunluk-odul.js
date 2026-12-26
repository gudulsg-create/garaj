// Garaj — günlük ödül sayfası (#gunluk): cüzdan, 30 günlük tablo ve şans çarkı. Ödüller girince kendiliğinden hesaba geçer, çark sonucu gösterir.
import { onlineMumkun } from './bulut.js';
import { aktifUye, uyeDinle, cerceveAyarla } from './online.js';
import { coinDinle, coinVerisi, simdi, ayrilanCoin, baglantiHatasi, COIN_SVG } from './coin.js';
import { geriHedefi } from './gezinti.js';
import { carkSahnesi } from './cark-uc.js';
import { durakPayi } from './cark-mantik.js';
import { efekt } from './efekt.js';
import { CARK, CARK_ARA, CERCEVE_GUN, TUR_GUN, BASLA, gunNo, gunOdul, seriDurumu, kazandi } from './gunluk-mantik.js';

const sayi = (n) => n.toLocaleString('tr-TR'); const RENK = [['#ffd23f', '#191919'], ['#23272c', '#fff'], ['#f4efe2', '#191919'], ['#c9483a', '#fff']];
const anahtar = (u, gun) => `garaj-cark-${u}-${gun}`; const cevrildi = (u, gun) => { try { return !!localStorage.getItem(anahtar(u, gun)); } catch { return true; } }; const isaretle = (u, gun) => { try { localStorage.setItem(anahtar(u, gun), '1'); } catch { /* yok say */ } };
/** Çevrilmemiş son çark hakkı (son 4 gün içinde), yoksa null. */
const carkHakki = (u, s, bugun) => { const x = s?.gunler.filter((y) => y.cark !== null).at(-1); return x && bugun - x.gun < CARK_ARA && !cevrildi(u, x.gun) ? x : null; };
cerceveAyarla((id) => { const s = coinVerisi().defter.seri?.[id]; return !!s && kazandi(s, 'cerceve', gunNo(simdi()), CERCEVE_GUN); });

/** Çevrilmeyi bekleyen çark var mı (bildirim). */
export const carkVarMi = () => { const u = aktifUye(); const d = coinVerisi(); return !!u && onlineMumkun() && d.hazir && !!carkHakki(u.id, d.defter.seri?.[u.id], gunNo(simdi())); };
/** Sayfanın başındaki cüzdan: coinin, oyunda ve masada bekleyen, hesap dökümü, kasa. */
function cuzdan(u) { const d = coinVerisi(); const c = d.defter.uye(u.id); const a = ayrilanCoin(u.id); const k = d.defter.kasaNet; return `<section class="id-cuzdan"><div><span>Sevap Coin'in</span><b>${sayi(c.bakiye)}</b></div><p>${c.oyunda ? `Ayrıca ${sayi(c.oyunda)} coin oyunda. ` : ''}${a ? `${sayi(a)} coin açık masanda ayrılı, masa kapanınca ya da 3 saat dolunca serbest kalır. ` : ''}<a href="#dokum">Hesap dökümü</a></p>${d.kasaHata ? '' : `<p class="gk-kasa">Garajın kasası: ${k < 0 ? '−' : ''}${sayi(Math.abs(k))} coin</p>`}</section>`; }

const dilim = (i) => { const n = CARK.length; const a = (k) => ((k - 0.5) / n) * 2 * Math.PI - Math.PI / 2; const p = (k, r) => `${(Math.cos(a(k)) * r).toFixed(2)} ${(Math.sin(a(k)) * r).toFixed(2)}`; const [z, y] = RENK[i % 4]; const uzun = CARK[i].kisa.length > 6;
  return `<path d="M0 0L${p(i, 82)}A82 82 0 0 1 ${p(i + 1, 82)}Z" fill="${z}" stroke="#191919" stroke-width="1.2"/><g transform="rotate(${(i / n) * 360})"><text y="-58" fill="${y}" font-size="${uzun ? 11.5 : 14}" font-weight="800" text-anchor="middle">${CARK[i].kisa}</text>${CARK[i].coin ? `<g transform="translate(0 -40)"><circle r="6.5" fill="#ffd23f" stroke="${i % 4 === 0 ? '#191919' : '#8a6a10'}" stroke-width="1.6"/><path d="M0-3v6" stroke="#191919" stroke-width="1.8" stroke-linecap="round"/></g>` : `<circle cy="-41" r="3" fill="${y}" opacity=".55"/>`}</g>`; };
/** 3B sahne kurulamazsa kalan düz çizim. */
const carkCiz = () => `<div class="gk-cark" role="img" aria-label="Şans çarkı: ${CARK.map((x) => x.ad).join(', ')}"><svg viewBox="-100 -100 200 200" aria-hidden="true"><g class="gk-don"><circle r="98" fill="#23272c"/>${Array.from({ length: 32 }, (_, i) => `<rect x="-3.4" y="-99" width="6.8" height="9" rx="1.5" fill="#3b424a" transform="rotate(${i * 11.25})"/>`).join('')}<circle r="86" fill="#c7ccd0"/>${CARK.map((_, i) => dilim(i)).join('')}${CARK.map((_, i) => `<circle r="2.6" cy="-79" fill="#fff" stroke="#191919" stroke-width="1" transform="rotate(${(i + 0.5) * 45})"/>`).join('')}</g><circle r="17" fill="#c7ccd0" stroke="#191919" stroke-width="1.6"/><path d="${Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${(Math.cos(i * Math.PI / 3) * 10).toFixed(1)} ${(Math.sin(i * Math.PI / 3) * 10).toFixed(1)}`).join('')}Z" fill="#ffd23f" stroke="#191919" stroke-width="1.6"/><circle r="4.4" fill="#23272c"/><path d="M-9-100h18L0-78Z" fill="#c9483a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg></div>`;

export function gunlukSayfasi(kok) {
  let kapandi = false; let donuyor = false; let gosterilen = null; let sonHtml = ''; let saat = 0; let sahne; const cerceve = (ic) => `<div class="on-sayfa gk-sayfa"><div class="oyunust"><a class="kucuk geri" href="${geriHedefi('#')}">← Geri</a><h2>Sevap Coin</h2></div>${ic}</div>`;
  const bas = (h) => { if (h !== sonHtml) { sonHtml = h; kok.innerHTML = h; } };
  /** Çark tek sahnede yaşar; sayfa yeniden yazılınca yerine takılır. */
  function sahneTak(hak) {
    const y = kok.querySelector('.gk-cark'); if (!y) return; if (sahne === undefined) sahne = carkSahnesi(CARK, (ad) => efekt(ad === 'tik' ? 'tik' : 'kazan')); if (!sahne) return;
    if (!y.contains(sahne.el)) { y.replaceChildren(sahne.el); y.classList.add('uclu'); } sahne.davet(hak);
  }
  function ciz() {
    if (kapandi || donuyor) return; const u = aktifUye(); const d = coinVerisi(); if (!onlineMumkun()) { bas(cerceve('<section class="kart"><p>Günlük ödül yalnızca Garaj sitesinde çalışır.</p></section>')); return; } if (!u) { bas(cerceve('<section class="kart"><p>Ödül almak için giriş yap.</p><a class="dugme ana" href="#giris">Giriş yap</a></section>')); return; }
    if (d.hata || d.salonHata) { bas(cerceve(baglantiHatasi('Günlük ödül açılamadı'))); return; } if (!d.hazir) { bas(cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Girişlerin sayılıyor…</p></section>')); return; }
    const bugun = gunNo(simdi()); const s = d.defter.seri?.[u.id]; const { son, seri, girdi } = seriDurumu(s, bugun); const sira = seri ? ((seri - 1) % TUR_GUN) + 1 : 0; const once = bugun < BASLA; const h = carkHakki(u.id, s, bugun); const kalan = CARK_ARA - (seri % CARK_ARA); const cerceveli = kazandi(s, 'cerceve', bugun, CERCEVE_GUN);
    const x = gosterilen ?? h; const sonuc = gosterilen ? CARK[gosterilen.cark] : null; const eski = (s?.gunler ?? []).filter((y) => y.cark !== null && cevrildi(u.id, y.gun)).slice(-6).reverse();
    bas(cerceve(`${cuzdan(u)}<section class="gk-bas"><div><span>${once ? 'Yarın başlıyor' : seri ? `Üst üste ${seri}. günün` : 'Seri baştan başlıyor'}</span><b>${once ? '30 günlük ödül' : girdi ? `+${sayi(son.coin)} coin` : 'Bugün gir, coinini al'}</b></div><p>${once ? 'Her gün gir, coin beş günde bir ikiye katlansın.' : `${girdi && son.kat > 1 ? 'Bugünkü coinin ikiye katlandı. ' : ''}${girdi && son.kalkanli ? 'Kalkan kaçırdığın günü kurtardı. ' : ''}Yarın +${sayi(gunOdul((sira % TUR_GUN) + 1) * (s?.katla && !h ? 2 : 1))} coin. Bir gün kaçırırsan birinci güne dönersin.`}</p>${!h && (s?.kalkan || cerceveli) ? `<div class="gk-rozet">${s?.kalkan ? `<em>${s.kalkan} seri kalkanın var</em>` : ''}${cerceveli ? '<em>Altın çerçeven açık</em>' : ''}</div>` : ''}</section>
      <section class="kart gk-sans"><h3>Şans çarkı</h3>${carkCiz()}<div class="gk-sonuc" role="status">${sonuc ? `<b>${sonuc.ad}</b><p>${sonuc.anlat}</p>` : x ? '<b>Çark hakkın var!</b><p>Üst üste 4 gün girdin.</p>' : `<b>${once ? '4 gün üst üste gir' : `Çarka ${girdi && kalan === CARK_ARA ? CARK_ARA : kalan} gün kaldı`}</b><p>Üst üste her 4 girişte bir kez çevirirsin.</p>`}</div>${x && !sonuc ? '<button type="button" class="ana" data-cevir>Çarkı çevir</button>' : ''}</section>
      <h3 class="bolum">30 günlük tablo</h3><section class="kart"><ol class="gk-tablo">${Array.from({ length: TUR_GUN }, (_, i) => { const n = i + 1; const al = n < sira || (n === sira && girdi); const bu = n === (girdi ? sira : sira + 1) && !once; return `<li class="${al ? 'al' : ''}${bu ? ' bu' : ''}${n === TUR_GUN ? ' son' : ''}"${bu ? ' aria-current="true"' : ''}><small>${n}</small><b>${sayi(gunOdul(n))}</b>${n % CARK_ARA === 0 ? '<i title="Çark günü">Çark</i>' : ''}${al ? '<span class="gk-tik" aria-label="alındı">✓</span>' : ''}</li>`; }).join('')}</ol><p class="not">Coin uygulamaya girince kendiliğinden gelir. 30. günden sonra tablo baştan başlar. Çarkı çevirmesen de hediyesi senindir.</p></section>
      <h3 class="bolum">Çarkta neler var?</h3><section class="kart"><ul class="gk-liste">${CARK.map((y) => `<li><b>${y.ad}</b>${y.coin ? '' : `<span>${y.anlat}</span>`}</li>`).join('')}</ul></section>${eski.length ? `<h3 class="bolum">Çarktan kazandıkların</h3><section class="kart"><ul class="gk-liste">${eski.map((y) => `<li><b>${CARK[y.cark].ad}</b><span>${new Date(y.z).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' })}</span></li>`).join('')}</ul></section>` : ''}`)); void COIN_SVG;
    sahneTak(!!x && !sonuc); if (gosterilen && !sahne) { const g = kok.querySelector('.gk-don'); g.style.transition = 'none'; g.style.transform = `rotate(${-gosterilen.cark * 45}deg)`; }
  }
  kok.addEventListener('click', (e) => {
    if (!e.target.closest('[data-cevir]') || donuyor) return; const u = aktifUye(); const x = carkHakki(u.id, coinVerisi().defter.seri?.[u.id], gunNo(simdi())); if (!x) return; donuyor = true; isaretle(u.id, x.gun); const b = e.target.closest('button'); b.disabled = true; b.textContent = 'Dönüyor…'; kok.querySelector('.gk-cark').scrollIntoView({ block: 'center', behavior: 'smooth' });
    const bitti = () => { if (kapandi) return; donuyor = false; gosterilen = x; navigator.vibrate?.(60); ciz(); kok.querySelector('.gk-sans')?.classList.add('gk-kazandi'); };
    if (sahne) { sahne.davet(false); sahne.cevir(x.cark, durakPayi(Math.random()), bitti); return; }
    const az = matchMedia('(prefers-reduced-motion: reduce)').matches; const sure = az ? 200 : 5200; const g = kok.querySelector('.gk-don'); g.style.transition = `transform ${sure}ms cubic-bezier(.12,.68,.08,1)`; g.style.transform = `rotate(${(az ? 0 : 2520) - x.cark * 45 + (Math.random() - 0.5) * 26}deg)`;
    saat = setTimeout(bitti, sure + 250);
  });
  const k1 = coinDinle(ciz); const k2 = uyeDinle(ciz); ciz(); return () => { kapandi = true; clearTimeout(saat); sahne?.kapat(); k1(); k2(); };
}
