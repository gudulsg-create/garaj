// Garaj — Turnuvalar sekmesi (#turnuvalar): Garaj Ligi, akşamın Şampiyonlar Ligi ve maç günü yarışmaları. Her kartın kendi çizimi ve geri sayımı vardır.
import { onlineMumkun } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { coinDinle, coinVerisi, simdi } from './coin.js';
import { ligSayacYeri, ligSayacKur, rakamHtml, rakamTazele } from './lig-sayac.js';
import { turnuvaKarti, turnuvayaKatil } from './turnuva.js';
import { onbirDurumu } from './onbir.js';
import { ozelLogo, logoHtml } from './logo.js';
import { simge3, simgeCanlandir } from './simge-uc.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kart = (sinif, href, simge, ad, yazi, dugme) => `<a class="tk-kart ${sinif}" href="${href}"><div class="tk-ust">${ozelLogo(simge) ? logoHtml(simge) : simge3(simge)}<div><h3>${ad}</h3><p>${yazi}</p></div></div><div class="tk-orta"></div><span class="tk-dugme">${dugme}</span></a>`;
export function turnuvalarSayfasi(kok) {
  kok.innerHTML = `<div class="on-sayfa tk-sayfa"><h2 class="sayfa-bas">Turnuvalar</h2>
    <section class="tk-kart tk-samp"><div class="tk-ust">${simge3('sampiyonkupa')}<div><h3><a href="#turnuva">Şampiyonlar Ligi</a></h3><p>Her akşam tek oyun, tek şampiyon.</p></div></div><div class="tk-orta"></div><button type="button" class="tk-dugme">Turnuvayı aç</button><p class="hata" role="alert"></p></section>
    ${ligSayacYeri()}${kart('tk-mac', '#mac', 'mac', 'Maç Merkezi', 'GS, FB ve BJK maçları. Skoru bil, coin kazan.', 'Tahmin yap')}${kart('tk-onbir', '#onbir', 'onbir', 'Haftanın 11’i', 'Haftanın en iyi on birini kur.', 'Kadronu kur')}</div>`;
  const lig = kok.querySelector('.ls-yer'); let ligKim = aktifUye()?.id; let kapatLig = lig ? ligSayacKur(lig) : null; let simge = simgeCanlandir(kok); const sam = kok.querySelector('.tk-samp'); const orta = sam.querySelector('.tk-orta'); const tus = sam.querySelector('.tk-dugme'); let son = ''; let katil = false;
  const ciz = () => {
    const u = aktifUye(); const t = simdi(); const d = coinVerisi(); if (!u || !onlineMumkun() || !d.hazir) return; const x = turnuvaKarti(u.id, t); katil = !!x.katil; const k = JSON.stringify([x.baslik, x.yazi, x.dugme, x.hedef, x.odul]);
    if (k !== son) { son = k; sam.querySelector('p').textContent = x.baslik; tus.textContent = x.dugme; sam.classList.toggle('acil', !!x.acil); orta.innerHTML = `<p class="tk-odul"><small>Şampiyona</small><b>${x.odul.toLocaleString('tr-TR')}</b><small>coin</small></p><div class="ls-sayac"><p><b>${esc(x.sayacAdi)}</b></p>${rakamHtml(x.hedef, t)}</div><p class="tk-not">${esc(x.yazi)}</p>`; } else rakamTazele(orta, t);
    const o = kok.querySelector('.tk-onbir p'); const y = onbirDurumu(); if (d.maclarHam && o.textContent !== y) o.textContent = y;
  };
  tus.addEventListener('click', async () => { if (!katil) { location.hash = '#turnuva'; return; } const h = sam.querySelector('.hata'); h.textContent = ''; tus.disabled = true; try { await turnuvayaKatil(); } catch { h.textContent = 'Kaydedilemedi, internetini kontrol et.'; } tus.disabled = false; ciz(); });
  // Sayfa doğrudan açılınca üye sonradan yüklenir; lig kartı o zaman üyeye göre yeniden kurulur
  const kimlik = () => { const id = aktifUye()?.id; if (lig && id !== ligKim) { ligKim = id; kapatLig?.(); simge(); kapatLig = ligSayacKur(lig); simge = simgeCanlandir(kok); } ciz(); };
  ciz(); const saat = setInterval(() => { if (!document.hidden) ciz(); }, 1000); const k = [coinDinle(ciz), uyeDinle(kimlik)]; return () => { clearInterval(saat); kapatLig?.(); simge(); k.forEach((f) => f()); };
}
