// Garaj — Sıralama sayfasının Coin bölümü (#siralama/coin): kimin kaç Sevap Coin'i var, verilen coinler, son biten masalar.
import { onlineMumkun } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, simdi, baglantiHatasi } from './coin.js';
import { sonGiris, ligOdulu } from './coin-mantik.js';
import { bitenMasalar } from './masalar.js';
import { haftaOdulu } from './hafta-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); const sayi = (n) => Math.round(n).toLocaleString('tr-TR');
/** Sıralama sayfasının üç bölümü; aynı düğmeler üç bölümün de başında durur. */
export const siraSekmeleri = (secili) => `<nav class="id-sekmeler" aria-label="Sıralama bölümleri">${[['', 'Oyunlar'], ['/coin', 'Coin'], ['/istatistik', 'İstatistik']].map(([k, a]) => `<a href="#siralama${k}" class="${k === secili ? 'secili' : ''}"${k === secili ? ' aria-current="page"' : ''}>${a}</a>`).join('')}</nav>`;
export function coinSirasi(kok) {
  let kapandi = false; const cerceve = (ic) => `<div class="on-sayfa sl-sayfa"><div class="oyunust"><a class="kucuk geri" href="#grup">← Grup</a><h2>Sıralama</h2></div>${siraSekmeleri('/coin')}${ic}</div>`;
  const ad = (id) => esc(coinVerisi().uyeler[id]?.ad ?? id); const av = (id) => avatarHtml(id, coinVerisi().uyeler[id]?.ad ?? '?');
  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Coin sıralaması yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('<section class="kart"><p>Coin sıralamasını görmek için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; } if (d.hata || d.salonHata) { kok.innerHTML = cerceve(baglantiHatasi('Sıralama açılamadı')); return; } if (!d.hazir) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Coinler sayılıyor…</p></section>'); return; }
    const l = Object.keys(d.uyeler).map((id) => { const x = d.defter.uye(id); return { id, top: x.bakiye + x.oyunda }; }).sort((a, b) => b.top - a.top || ad(a.id).localeCompare(ad(b.id), 'tr')); const yonetici = !!d.uyeler[u.id]?.yonetici; const biten = bitenMasalar();
    const hediye = Object.entries(d.hediye).filter(([id]) => ligOdulu(id) !== 'mac' && !haftaOdulu(id)).map(([, h]) => h).filter((h) => yonetici || h.u === u.id).sort((a, b) => b.z - a.z).slice(0, 10); // verilen coini yalnız yönetici ve alan kişi görür
    kok.innerHTML = cerceve(`<section class="kart"><ol class="id-tablo">${l.map((s, i) => `<li><span class="id-sira">${i + 1}</span>${av(s.id)}<span class="id-kim">${ad(s.id)}<small>${s.id === u.id ? 'Sen, bugün girdin' : sonGiris(d.gunluk[s.id], simdi())}${yonetici && s.id !== u.id ? `. <a href="#dokum/${s.id}">Döküm</a>` : ''}</small></span><b>${sayi(s.top)}</b></li>`).join('')}</ol><p class="not">Son giriş günlerini bütün üyeler görür.</p></section>
      ${hediye.length ? `<h3 class="bolum">${yonetici ? 'Verilen coinler' : 'Sana verilen coinler'}</h3><section class="kart"><ol class="id-tablo">${hediye.map((h) => `<li>${av(h.u)}<span class="id-kim">${ad(h.u)}<small>${new Date(h.z).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' })}, veren ${ad(h.v)}</small></span><b>+${sayi(h.n)}</b></li>`).join('')}</ol></section>` : ''}
      ${biten.length ? `<h3 class="bolum">Son biten masalar</h3><section class="kart sl-liste">${biten.join('')}</section>` : ''}`);
  }
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-giris]')) sessionStorage.setItem('garaj-sonra', '#siralama/coin'); }); const k = [coinDinle(ciz), uyeDinle(ciz)]; ciz(); return () => { kapandi = true; k.forEach((f) => f()); };
}
