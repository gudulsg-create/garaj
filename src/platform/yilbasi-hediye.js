// Garaj — yılbaşı hediyesi sayfası (#hediye): ağacın altındaki paketler. Coin yeni yıla girince kendiliğinden hesaba geçer; paketi açmak ne çıktığını gösterir.
import { onlineMumkun } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, simdi, baglantiHatasi } from './coin.js';
import { geriHedefi } from './gezinti.js';
import { sahneBagla } from '../parti/bagla.js';
import { kisaAdlar } from '../parti/sahne.js';
import { HEDIYE_SAHNE } from './yilbasi-uc.js';
import { yilbasiHediyeleri, HEDIYE_AN } from './yilbasi-mantik.js';
import { parcala } from './lig-sayac-mantik.js';
import { efekt } from './efekt.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n) => n.toLocaleString('tr-TR'); const anahtar = (u) => `garaj-hediye-2027-${u}`;
const acildiMi = (u) => { try { return !!localStorage.getItem(anahtar(u)); } catch { return false; } }; const isaretle = (u) => { try { localStorage.setItem(anahtar(u), '1'); } catch { /* gizli sekme */ } };
const GOSTERI = 1900; // kapak uçup yazı çıkana kadar

export function hediyeSayfasi(kok) {
  let kapandi = false; let acilan = null; let bekle = 0; let son = ''; let sahneSon = '';
  kok.innerHTML = `<div class="on-sayfa yh-sayfa"><div class="oyunust"><a class="kucuk geri" href="${geriHedefi('#')}">← Geri</a><h2>Yılbaşı hediyen</h2></div><div class="yh-alt"></div></div>`;
  const sayfa = kok.firstElementChild; const alt = sayfa.querySelector('.yh-alt'); let uc; const yaz = (h) => { if (h !== son) { son = h; alt.innerHTML = h; } };
  const ac = () => { const u = aktifUye(); if (!u || acilan || acildiMi(u.id) || simdi() < HEDIYE_AN || !coinVerisi().hazir) return; acilan = u.id; efekt('davul'); navigator.vibrate?.([40, 60, 40, 60, 90]); setTimeout(() => { if (!kapandi) { efekt('kazan'); efekt('para'); } }, 950); ciz(); bekle = setTimeout(() => { isaretle(acilan); acilan = null; if (!kapandi) ciz(); }, uc ? GOSTERI : 0); };
  function ciz() {
    if (kapandi) return; const u = aktifUye(); const d = coinVerisi(); if (!onlineMumkun()) return yaz('<section class="kart"><p>Hediye paketleri yalnızca Garaj sitesinde açılır.</p></section>'); if (!u) return yaz('<section class="kart"><p>Paketini açmak için giriş yap.</p><a class="dugme ana" href="#giris">Giriş yap</a></section>');
    if (d.hata || d.salonHata) return yaz(baglantiHatasi('Hediyeler açılamadı')); if (!d.hazir) return yaz('<section class="kart on-bekle"><span class="donen"></span><p>Paketler ağacın altına diziliyor…</p></section>');
    const vakit = simdi() >= HEDIYE_AN; const { pay, buyuk } = vakit ? yilbasiHediyeleri(d.uyeler, d.gunluk) : { pay: {}, buyuk: null }; const sira = Object.keys(d.uyeler).sort(); const kisa = kisaAdlar(sira.map((x) => d.uyeler[x].ad)); const ad = (x) => kisa[sira.indexOf(x)]; const acildi = vakit && (acilan === u.id || acildiMi(u.id)); const bitti = acildi && acilan === null;
    if (uc === undefined) uc = sahneBagla(sayfa, alt, HEDIYE_SAHNE, () => ac());
    const durum = { boy: 'buyuk', vakit, acildi, miktar: pay[u.id] ?? 0, buyuk: buyuk === u.id, ben: { ad: ad(u.id), i: sira.indexOf(u.id) }, paket: sira.filter((x) => x !== u.id).map((x) => ({ id: x, ad: ad(x), i: sira.indexOf(x) })) }; const im = JSON.stringify(durum); if (im !== sahneSon) { sahneSon = im; uc?.goster(durum); }
    if (!vakit) { const [g, s, dk, sn] = parcala(HEDIYE_AN - simdi()); return yaz(`<section class="kart yh-kart"><h3>Paketin ağacın altında</h3><p class="yh-sayac" role="timer">${Number(g) ? `${Number(g)} gün ` : ''}${s}:${dk}:${sn}</p><p>Bütün paketler 1 Ocak 00.00’da açılır. En az 1.000 coin çıkar; içlerinden birinde 10.000 coin var.</p></section>`); }
    if (acilan) return yaz('<section class="kart yh-kart"><h3 role="status">Açılıyor…</h3></section>');
    if (!bitti) return yaz('<section class="kart yh-kart"><h3>Mutlu yıllar!</h3><p>En az 1.000 coin garanti, bir pakette 10.000 coin var.</p><button type="button" class="ana" data-ac>Paketimi aç</button></section>');
    yaz(`<section class="kart yh-kart" role="status"><h3>${buyuk === u.id ? 'Büyük hediye senin!' : 'Mutlu yıllar!'}</h3><p>Paketinden <b>${sayi(pay[u.id])} coin</b> çıktı, hesabında.</p></section><h3 class="bolum">Kime ne çıktı?</h3><section class="kart"><ol class="yh-liste">${Object.entries(pay).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([x, n]) => `<li class="${x === buyuk ? 'buyuk' : ''}${x === u.id ? ' ben' : ''}">${avatarHtml(x, d.uyeler[x].ad)}<span>${esc(d.uyeler[x].ad)}</span><b>${sayi(n)}</b></li>`).join('')}</ol></section>`);
  }
  alt.addEventListener('click', (e) => { if (e.target.closest('[data-ac]')) ac(); }); const saat = setInterval(() => { if (!document.hidden && simdi() < HEDIYE_AN + 3000) ciz(); }, 1000);
  const k = [coinDinle(ciz), uyeDinle(ciz)]; ciz(); return () => { kapandi = true; clearInterval(saat); if (acilan) isaretle(acilan); clearTimeout(bekle); uc?.kapat(); k.forEach((f) => f()); };
}
