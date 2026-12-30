// Garaj — ana ekranın odası: solda kim online (kanepede), sağda Garaj TV. Televizyona dokununca kamera ekrana girer, akış açılır.
import { aktifUye, avatarHtml, fotoAl } from './online.js';
import { coinVerisi, simdi } from './coin.js';
import { odaSusu } from './onemli-gun.js';
import { garajdakilerim, garajdaDinle } from './garajda.js';
import { tvYayini } from './tv.js';
import { sahneBagla } from '../parti/bagla.js';
import { kisaAdlar } from '../parti/sahne.js';
import { ODA, kisMi, odaSirasi } from './oda-uc.js';
import { efekt } from './efekt.js';
import { kisiKarti } from './kisi-karti.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const odaYeri = () => '<section class="oda" aria-label="Garaj: kim online ve Garaj TV"></section>';
/** Bölümü kurar; dönen işlev kapatır. pay(): başlığın üstte, düğmelerin altta örttüğü piksel. */
export function odaSahnesi(kok, pay = () => ({})) {
  kok.innerHTML = '<div class="oda-alt"><button type="button" class="oda-kim"><i class="nokta acik"></i><span role="status"></span></button><ul class="gr-liste"></ul><a class="tv-bag" href="#tv"><b>Garaj TV</b><span></span><em hidden></em></a></div>';
  const alt = kok.firstElementChild; const liste = alt.querySelector('.gr-liste'); const say = alt.querySelector('[role=status]'); const bag = alt.querySelector('.tv-bag'); let kisiler = []; let durum = null; let tv = null; let son = ''; let giris = 0;
  let kartKapat = null; const kartAc = (id) => { kartKapat?.(); kartKapat = kisiKarti(() => kisiler, aktifUye()?.id, id); };
  const tvyeGir = () => { if (giris) return; if (!uc || !durum || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { location.hash = '#tv'; return; } yayin.giris(); efekt('tik'); uc.goster({ ...durum, ust: 0, alt: 0, gir: true }); giris = setTimeout(() => { location.hash = '#tv'; }, 520); };
  const uc = sahneBagla(kok, alt, ODA, (id) => { if (id === 'tv') tvyeGir(); else if (id === 'agac') location.hash = '#hediye'; else kartAc(id); }, { foto: fotoAl });
  const goster = () => { if (giris || !tv) return; const u = aktifUye(); if (u && !kisiler.length) return; const sira = Object.keys(coinVerisi().uyeler ?? {}).sort(); const kisa = kisaAdlar(kisiler.map((x) => x.ad)); durum = { boy: 'oda', get ust() { return pay().ust; }, get alt() { return pay().alt; }, ben: u?.id, tv, sus: odaSusu(simdi(), coinVerisi().uyeler), kis: kisMi(simdi()), kisi: kisiler.map((x, i) => ({ id: x.id, i: Math.max(0, sira.indexOf(x.id)), ad: kisa[i], kisa: x.kisa })) }; kok.style.setProperty('--sira', odaSirasi(kisiler.length)); uc?.goster(durum); };
  const kimler = () => {
    const { kisi, geldi } = garajdakilerim(); alt.hidden = !kisi.length; if (!kisi.length) { kisiler = []; son = ''; goster(); return; } const k = JSON.stringify([kisi, geldi]); if (k === son) return; son = k; kisiler = kisi; say.textContent = !geldi ? 'Kim online?' : kisi.length === 1 ? 'Şu an yalnız sensin' : `${kisi.length} kişi online`;
    liste.innerHTML = kisi.map((x) => `<li><button type="button" data-kisi="${esc(x.id)}">${avatarHtml(x.id, x.ad)}<b>${esc(x.ad)}</b><small>${esc(x.uzun)}</small></button></li>`).join(''); goster();
  };
  const yayin = tvYayini((d, { baslik, yeni }) => { tv = d; bag.querySelector('span').textContent = baslik; const e = bag.querySelector('em'); e.hidden = !yeni; e.textContent = `${yeni} yeni`; goster(); });
  liste.addEventListener('click', (e) => { const b = e.target.closest('[data-kisi]'); if (b) kartAc(b.dataset.kisi); }); alt.querySelector('.oda-kim').addEventListener('click', () => kartAc(null)); bag.addEventListener('click', (e) => { e.preventDefault(); tvyeGir(); });
  const birak = garajdaDinle(kimler); kimler(); return () => { clearTimeout(giris); kartKapat?.(); birak(); yayin.kapat(); uc?.kapat(); };
}
