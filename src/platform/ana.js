// Garaj — açılış, ana sayfa ve yönlendirme (#kapis, #giris, #online, #oda/KOD ...).
import { OYUNLAR } from './oyunlar.js';
import { bekleyenler } from './bekleyen.js';
import { bulusmaSayfasi, bulusmaDurumu } from './bulusma.js';
import { istatistikSayfasi } from './istatistik.js';
import { nasilSayfasi } from './nasil.js';
import { dokumSayfasi } from './dokum.js';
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
import { davetBaslat } from './davet.js';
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
davetBaslat();
coinDinle((d) => { const u = aktifUye(); $coin.innerHTML = u && d.hazir ? `<a class="coin-cip" href="#salon" aria-label="Coinin: ${d.defter.uye(u.id).bakiye}. Oyun Salonu">${COIN_SVG}<b>${d.defter.uye(u.id).bakiye.toLocaleString('tr-TR')}</b></a>` : ''; });

// ---------- Ana sayfa: duruma göre üç yol (herkes evinde, yan yana, maç günü) ve grup işleri ----------
const IKON = {
  bulusma: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="9" y="13" width="46" height="42" rx="6" fill="#fffaf0" stroke="#141210" stroke-width="4"/><path d="M9 27V19a6 6 0 0 1 6-6h34a6 6 0 0 1 6 6v8z" fill="#e5352b" stroke="#141210" stroke-width="4" stroke-linejoin="round"/><path d="M21 7v11M43 7v11" stroke="#141210" stroke-width="5" stroke-linecap="round"/><path d="M22 41l7 7 14-14" fill="none" stroke="#127a4a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  istatistik: '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#141210" stroke-width="4" stroke-linejoin="round"><path d="M8 32h15v24H8z" fill="#fffaf0"/><path d="M24.500 14h15v42h-15z" fill="#e5352b"/><path d="M41 38h15v18H41z" fill="#127a4a"/></g></svg>',
  sohbet: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 12h48v32H31L19 55V44H8z" fill="#fffaf0" stroke="#141210" stroke-width="4" stroke-linejoin="round"/><path d="M18 23h28M18 33h18" stroke="#141210" stroke-width="5" stroke-linecap="round"/></svg>',
  nasil: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 16c-7-6-16-6-24-4v38c8-2 17-2 24 4 7-6 16-6 24-4V12c-8-2-17-2-24 4z" fill="#fffaf0" stroke="#141210" stroke-width="4" stroke-linejoin="round"/><path d="M32 16v38M16 24c4 0 7 .500 10 2M16 34c4 0 7 .500 10 2M48 24c-4 0-7 .500-10 2M48 34c-4 0-7 .500-10 2" fill="none" stroke="#141210" stroke-width="3.500" stroke-linecap="round"/></svg>',
};
const bolumKart = (k, m) => `<a class="bolum-kart" href="#${k}">${logoHtml(k)}<div><b>${LOGO_ADI[k]}</b><span>${esc(m)}</span></div></a>`;
const grupKart = ([k, href, b, m]) => `<a class="grup-kart" data-grup="${k}" href="${href}">${IKON[k]}<b>${b}</b><span>${esc(m)}</span></a>`;
function anaSayfa() {
  const u = aktifUye(); const site = onlineMumkun();
  $app.innerHTML = `<h2 class="ana-soru">Bugün ne oynuyoruz?</h2>
    <div id="bekleyen">${bekleyenler()}</div>
    <section class="ana-bolum"><h3>Herkes kendi evinde</h3>
      ${bolumKart('salon', '14 masa oyunu, slot, rulet ve turnuva. Kimse yoksa botlarla oyna.')}
      ${site ? `<a class="misafir-kart" href="#misafir"><b>${u ? 'Üye olmayan biriyle oyna' : 'Üye değil misin?'}</b><span>${u ? 'Linki gönder, adını yazıp otursun.' : 'Adını yaz; tavla, satranç, dama, sudoku ya da Kapak Maçı oyna. Şifre yok.'}</span></a>` : ''}</section>
    <section class="ana-bolum"><h3>Yan yanayız</h3>
      <div class="parti">${OYUNLAR.map((o) => `<a class="parti-kart" href="#${o.id}"><span>${o.resim}</span><b>${esc(o.ad)}</b><small>${esc(o.oyuncu.replace(' · tek telefon', '').replace('2 takım · ', ''))}</small></a>`).join('')}</div>
      ${site ? `<a class="online-kart" href="${u ? '#online' : '#giris'}"><b>Herkes kendi telefonundan</b><span>Bu oyunlarda rolünü ve kelimeni yalnız sen gör. Oda kur, kodu söyle.</span></a>` : ''}</section>
    <section class="ana-bolum"><h3>Maç günü</h3>
      <div class="bolumler">${bolumKart('iddaa', 'Süper Lig, Avrupa kupaları ve büyük liglere kupon yap.')}${bolumKart('mac', 'GS, FB ve BJK maçları, hakemler ve skor tahmini.')}${bolumKart('onbir', u ? onbirDurumu() : '4-4-2 haftanın en iyilerini seç.')}</div>
      <div id="kumarbaz"></div></section>
    <section class="ana-bolum"><h3>Grup</h3>
      <div class="grup">${[['bulusma', '#bulusma', 'Buluşma', u ? bulusmaDurumu().yazi : 'Gün ve yer anketi.'], ['istatistik', '#istatistik', 'İstatistik', 'Kim kimi yeniyor?'], ['sohbet', '#salon/sohbet', 'Sohbet', 'Grupla yazış.'], ['nasil', '#nasil', 'Nasıl oynanır?', 'Bütün oyunların kuralı.']].map(grupKart).join('')}</div></section>`;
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
  salon: (kok, p) => salonSayfasi(kok, p),
  bulusma: (kok) => bulusmaSayfasi(kok),
  istatistik: (kok) => istatistikSayfasi(kok),
  dokum: (kok, uye) => dokumSayfasi(kok, uye),
  nasil: (kok, oyun) => nasilSayfasi(kok, oyun),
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
coinDinle((d) => { const e = document.querySelector('.bolum-kart[href="#onbir"] div > span'); if (e && aktifUye() && d.maclarHam) e.textContent = onbirDurumu(); const b = document.getElementById('bekleyen'); if (b) { const h = bekleyenler(); if (b.dataset.son !== h) { b.dataset.son = h; b.innerHTML = h; } } const g = document.querySelector('[data-grup="bulusma"] span'); if (g && aktifUye() && d.hazir) g.textContent = bulusmaDurumu().yazi; });

// Ana ekrana eklenen uygulama için çevrimdışı önbellek (yalnızca https sitede; artifact içinde sessizce atlanır).
if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname.endsWith('github.io')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* desteklenmiyor */ });
}
