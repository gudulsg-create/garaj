// Garaj — açılış, ana sayfa ve yönlendirme (#kapis, #giris, #online, #oda/KOD ...).
import { OYUNLAR, YAKINDA } from './oyunlar.js';
import { girisSayfasi, profilSayfasi, onlineSayfasi, odaSayfasi, uyeYukle, uyeDinle, aktifUye, avatarHtml } from './online.js';
import { onlineMumkun, oku } from './bulut.js';
import { haftaninKumarbazi } from './tahmin.js';
import { macSayfasi } from './mac.js';
import { iddaaSayfasi } from './iddaa.js';
import { salonSayfasi } from './salon.js';
import { masaSayfasi } from './masa.js';
import { kmasaSayfasi } from './kmasa.js';
import { istifSayfasi } from './istif-ekran.js';
import { turnuvaSayfasi } from './turnuva.js';
import { botSayfasi } from './bot.js';
import { misafirSayfasi, misafirMasasi } from './misafir.js';
import { slotSayfasi, ruletSayfasi, bjSayfasi } from './kasa.js';
import { onbirSayfasi, onbirDurumu } from './onbir.js';
import { logoHtml, logoDinle, LOGO_ADI } from './logo.js';
import { coinBaslat, coinDinle, COIN_SVG } from './coin.js';

const $app = document.getElementById('app');
const $profil = document.getElementById('profil');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Claude yeteneği (claude.ai görünümünde); GitHub Pages'te null olur.
const sample = new Promise((r) => r(window.claude?.use?.('sample'))).catch(() => null);
let temizle = null;

// ---------- Açılış: garaj kapısı ----------
(function kapiAc() {
  const kapi = document.getElementById('kapi');
  if (!kapi) return;
  const bitir = () => { kapi.remove(); document.body.classList.remove('kapida'); };
  // Hareket azaltma açıksa kapı kayarak açılmaz; kısa bir an görünüp kaybolur.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { document.body.classList.add('kapida'); kapi.addEventListener('click', bitir); setTimeout(bitir, 900); return; }
  document.body.classList.add('kapida');
  kapi.addEventListener('click', () => kapi.classList.add('hizli'));
  kapi.querySelector('.kapi-panel').addEventListener('animationend', (e) => { if (e.animationName === 'kapi-kalk') bitir(); });
  setTimeout(() => kapi.isConnected && bitir(), 4000); // animasyon olmazsa bile kapı takılı kalmasın
  requestAnimationFrame(() => kapi.classList.add('aciliyor'));
}());

// ---------- Başlıktaki profil düğmesi ----------
uyeDinle((u) => {
  if (!onlineMumkun()) { $profil.innerHTML = ''; return; }
  $profil.innerHTML = u
    ? `<a class="profil-cip" href="#profil" aria-label="Profil: ${esc(u.ad)}">${avatarHtml(u.id, u.ad)}<span class="profil-ad">${esc(u.ad.split(' ')[0])}</span></a>`
    : '<a class="profil-cip giris" href="#giris">Giriş yap</a>';
});

// ---------- Başlıktaki coin ----------
const $coin = document.getElementById('coin');
coinBaslat();
coinDinle((d) => { const u = aktifUye(); $coin.innerHTML = u && d.hazir ? `<a class="coin-cip" href="#salon" aria-label="Coinin: ${d.defter.uye(u.id).bakiye}. Oyun Salonu">${COIN_SVG}<b>${d.defter.uye(u.id).bakiye.toLocaleString('tr-TR')}</b></a>` : ''; });

// ---------- Ana sayfa ----------
function anaSayfa() {
  const u = aktifUye();
  const online = onlineMumkun()
    ? `<a class="online-kart" href="${u ? '#online' : '#giris'}">
        <span class="etiket">Yeni · Online</span>
        <b>Herkes kendi telefonundan</b>
        <span>Rolünü, kelimeni sadece sen gör. Oda kur, kodu söyle, başlayın.</span>
        <span class="ok">${u ? 'Online oyna' : 'Giriş yap'} →</span>
      </a>${u ? '' : '<a class="misafir-kart" href="#misafir"><b>Üye değil misin?</b><span>Adını yaz; tavla, satranç, dama ya da sudokuyu karşılıklı oyna. Şifre ve coin yok.</span></a>'}`
    : '';
  $app.innerHTML = `<section class="karsilama">
      <div><h2>Bugün ne<br>oynuyoruz?</h2><p>Garaj grubunun oyun salonu. Bir oyun seç, telefonu ortaya koy.</p></div>
      ${online}
    </section>
    <div id="kumarbaz"></div>
    <div class="bolumler">${[['salon', 'Kart, masa ve hızlı oyunlar, haftalık turnuva ve grup sohbeti.', 'Salona gir'], ['iddaa', 'Süper Lig\'in bütün maçlarına kupon yap. Kazandığın coin hesabında birikir.', 'Kupon yap'], ['onbir', u ? onbirDurumu() : 'Beşiktaş, Fenerbahçe ve Galatasaray\'dan 4-4-2 haftanın en iyileri.', 'Oy ver'], ['mac', 'GS, FB ve BJK\'nin maçları, hakemler, hava durumu, son 5 maç ve skor tahmini.', 'Tahmin yap']].map(([k, m, d]) => `<a class="bolum-kart" href="#${k}">${logoHtml(k)}<div><b>${LOGO_ADI[k]}</b><span>${esc(m)}</span><span class="ok">${d} →</span></div></a>`).join('')}</div>
    <h3 class="bolum">Tek telefonla <span>${OYUNLAR.length} oyun</span></h3>
    <div class="vitrin">
      ${OYUNLAR.map((o, i) => `<a class="oyunkart" href="#${o.id}" style="--gecikme:${i * 40}ms"><div class="resim">${o.resim}</div><div class="metin"><h3>${esc(o.ad)}</h3><p>${esc(o.aciklama)}</p><span class="rozet">${esc(o.oyuncu)}</span></div></a>`).join('')}
    </div>
    <h3 class="bolum">Yakında</h3>
    <div class="yakinda-liste">${YAKINDA.map((y) => `<div class="yakinda"><b>${esc(y.ad)}</b><span>${esc(y.aciklama)}</span></div>`).join('')}</div>`;
}

/** Haftanın Kumarbazı: bir önceki haftanın (salı–pazartesi) en çok doğru tahmin yapanı. Yalnız giriş yapanlar görür. */
async function kumarbazGoster() {
  const $k = document.getElementById('kumarbaz');
  if (!$k || !aktifUye() || !onlineMumkun()) return;
  try {
    const [veri, tahminler, uyeler] = await Promise.all([
      fetch(`data/maclar.json?v=${Math.floor(Date.now() / 60000)}`).then((r) => r.json()), oku('tahminler'), oku('uyeler'),
    ]);
    const k = haftaninKumarbazi(veri.maclar, veri.sonuclar, tahminler, Date.now());
    if (!k || !document.body.contains($k)) return;
    const gun = (t) => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' });
    $k.innerHTML = `<a class="kumarbaz" href="#mac"><span class="etiket">Haftanın Kumarbazı</span>
      <div class="kumarbaz-kisiler">${k.kazananlar.map((id) => `<span class="kisi">${avatarHtml(id, uyeler?.[id]?.ad ?? '?', 'buyuk')}<b>${esc(uyeler?.[id]?.ad ?? id)}</b></span>`).join('')}</div>
      <span class="not">${gun(k.bas)} – ${gun(k.bit - 1)} arası · ${k.dogru} doğru tahmin</span></a>`;
  } catch { /* veri yoksa kutu çıkmaz */ }
}

// ---------- Yönlendirme ----------
const SAYFALAR = {
  giris: (kok) => girisSayfasi(kok),
  profil: (kok) => profilSayfasi(kok),
  online: (kok) => onlineSayfasi(kok),
  mac: (kok) => macSayfasi(kok),
  iddaa: (kok) => iddaaSayfasi(kok),
  salon: (kok) => salonSayfasi(kok),
  onbir: (kok) => onbirSayfasi(kok),
  slot: (kok) => slotSayfasi(kok),
  istif: (kok) => istifSayfasi(kok),
  turnuva: (kok) => turnuvaSayfasi(kok),
  bot: (kok, id) => botSayfasi(kok, id),
  misafir: (kok, id) => (id ? misafirMasasi(kok, id) : misafirSayfasi(kok)),
  rulet: (kok) => ruletSayfasi(kok),
  blackjack: (kok) => bjSayfasi(kok),
};

function yonlendir() {
  if (temizle) { try { temizle(); } catch { /* yok say */ } temizle = null; }
  const [id, param] = location.hash.replace(/^#/, '').split('/');
  const oyun = OYUNLAR.find((o) => o.id === id);
  const sayfa = SAYFALAR[id] || (id === 'oda' && param ? (kok) => odaSayfasi(kok, param.toUpperCase()) : id === 'masa' && param ? (kok) => masaSayfasi(kok, param) : id === 'oyun' && param ? (kok) => kmasaSayfasi(kok, param) : null);
  document.title = oyun ? `${oyun.ad} · Garaj` : 'Garaj';
  document.body.dataset.sayfa = oyun ? 'oyun' : (id || 'ana');
  if (!oyun && !sayfa) { anaSayfa(); kumarbazGoster(); window.scrollTo(0, 0); return; }
  $app.innerHTML = '';
  const kok = document.createElement('div');
  $app.appendChild(kok);
  temizle = oyun ? (oyun.baslat(kok, { sample, anaSayfa: () => { location.hash = ''; } }) || null) : sayfa(kok, param);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', yonlendir);
yonlendir();
const anadayim = () => !location.hash || location.hash === '#';
uyeYukle().then(() => { if (anadayim()) { anaSayfa(); kumarbazGoster(); } });
logoDinle(() => { for (const k of Object.keys(LOGO_ADI)) { const e = document.querySelector(`.bolum-kart[href="#${k}"] .logo-kutu`); if (e) e.outerHTML = logoHtml(k); } });
coinDinle((d) => { const e = document.querySelector('.bolum-kart[href="#onbir"] div > span'); if (e && aktifUye() && d.maclarHam) e.textContent = onbirDurumu(); });

// Ana ekrana eklenen uygulama için çevrimdışı önbellek (yalnızca https sitede; artifact içinde sessizce atlanır).
if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname.endsWith('github.io')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* desteklenmiyor */ });
}
