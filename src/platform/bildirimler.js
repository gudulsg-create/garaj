// Garaj — bildirimler tek yerde (#bildirim): davetler, turnuva maçın, anket, çark, yeni mesajlar ve telefon bildirimi izni. Başlıktaki zil sayıyı gösterir.
import { onlineMumkun } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { coinDinle, coinVerisi, COIN_SVG } from './coin.js';
import { bildirimKur } from './bildirim.js';
import { bildirimListesi } from './bildirimler-mantik.js';
import { davetlerim } from './davet.js';
import { macBildirimi } from './turnuva.js';
import { bulusmaDurumu } from './bulusma.js';
import { carkVarMi } from './gunluk-odul.js';
import { okunmayan, sohbetIzle, sohbetBirak } from './sohbet.js';
import { surenSayisi } from './masalar.js';
import { geriHedefi } from './gezinti.js';
import { SIMGE } from '../masa/tahta.js';
import { K_SIMGE } from './kmasa-ekran.js';
import { simge3, simgeCanlandir } from './simge-uc.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); const SIM = { ...SIMGE, ...K_SIMGE };
const ZIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17h14l-1.600-2.600V10a5.400 5.400 0 0 0-10.800 0v4.400zM10 20.300a2.200 2.200 0 0 0 4 0M12 4.600V3"/></svg>';
const simdikiler = () => { const u = aktifUye(); if (!u || !onlineMumkun() || !coinVerisi().hazir) return []; return bildirimListesi({ mac: macBildirimi(), davet: davetlerim(), anket: bulusmaDurumu().bekler, cark: carkVarMi(), sohbet: okunmayan('salon') }); };

export function bildirimlerSayfasi(kok) {
  let son = ''; let simge = null; kok.innerHTML = `<div class="on-sayfa bl-sayfa"><div class="oyunust"><a class="kucuk geri" href="${geriHedefi('#')}">← Geri</a><h2>Bildirimler</h2></div><div class="bl-liste"></div><section class="kart" data-bildirim hidden><h3>Telefon bildirimi</h3><p class="not" role="status"></p><button class="kucuk" type="button">Bildirimleri aç</button></section></div>`;
  const yer = kok.querySelector('.bl-liste'); const izin = kok.querySelector('[data-bildirim]');
  const ciz = () => {
    const u = aktifUye(); let h; if (!onlineMumkun()) h = '<section class="kart"><p>Bildirimler yalnızca Garaj sitesinde çalışır.</p></section>'; else if (!u) h = '<section class="kart"><p>Davetlerini ve maçlarını görmek için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>';
    else { const l = simdikiler(); h = l.length ? `<section class="bekleyen">${l.map((x) => `<a href="${x.href}">${x.tur === 'davet' ? `<span class="sl-simge">${SIM[x.simge] ?? ''}</span>` : x.tur === 'cark' ? `<span class="sl-simge bl-coin">${COIN_SVG}</span>` : simge3(x.simge)}<span><b>${esc(x.baslik)}</b><small>${esc(x.alt)}</small></span><em>${x.dugme}</em></a>`).join('')}</section>` : `<section class="kart bl-bos"><p>${coinVerisi().hazir ? 'Bekleyen bir şey yok. Davetin, turnuva maçın ya da yeni mesajın olunca burada görünür.' : 'Bakılıyor…'}</p></section>`; }
    if (h !== son) { son = h; yer.innerHTML = h; simge?.(); simge = simgeCanlandir(yer); }
  };
  const uyeyle = (u) => { ciz(); izin.hidden = !u || !onlineMumkun(); if (u && !izin.dataset.kuruldu && !izin.hidden) { izin.dataset.kuruldu = '1'; bildirimKur(kok, u.id); } };
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-giris]')) sessionStorage.setItem('garaj-sonra', '#bildirim'); });
  const saat = setInterval(ciz, 5000); const k = [coinDinle(ciz), uyeDinle(uyeyle)]; return () => { clearInterval(saat); simge?.(); k.forEach((f) => f()); };
}
/** Başlıktaki zili ve alt menüdeki sayıları canlı tutar. menuSay(sekme, sayı) */
export function zilKur(yer, menuSay) {
  let son = ''; const bak = () => { const u = aktifUye(); const n = simdikiler().length; const h = u && onlineMumkun() ? `<a class="zil${n ? ' var' : ''}" href="#bildirim" aria-label="Bildirimler${n ? `: ${n} yeni` : ''}">${ZIL}${n ? `<em>${n}</em>` : ''}</a>` : ''; if (h !== son) { son = h; yer.innerHTML = h; } menuSay('oyunlar', surenSayisi()); };
  coinDinle(bak); uyeDinle((u) => { if (u && onlineMumkun()) sohbetIzle(bak); else sohbetBirak(); bak(); }); setInterval(bak, 5000); window.addEventListener('hashchange', () => setTimeout(bak, 60)); bak();
}
