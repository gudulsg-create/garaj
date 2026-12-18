// Garaj — açılış, ana sayfa ve yönlendirme (#kapis, #giris, #online, #oda/KOD ...).
import { sesiHazirla } from './kasa-sesi.js';
import { bildirimKur } from './bildirim.js';
import { OYUNLAR } from './oyunlar.js';
import { bekleyenler } from './bekleyen.js';
import { bulusmaSayfasi, bulusmaDurumu } from './bulusma.js';
import { istatistikSayfasi } from './istatistik.js';
import { nasilSayfasi } from './nasil.js';
import { dokumSayfasi } from './dokum.js';
import { girisSayfasi, profilSayfasi, onlineSayfasi, odaSayfasi, uyeYukle, uyeDinle, aktifUye, avatarHtml } from './online.js';
import { onlineMumkun } from './bulut.js';
import { haftaNo, haftaBas, KUMARBAZ_ODUL } from './coin-mantik.js';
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
import { coinBaslat, coinDinle, coinVerisi, simdi, COIN_SVG } from './coin.js';

import { lobiVarlik } from './bulut.js';
import { cagriKatmani } from './lobi.js';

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
  if (u) { lobiVarlik(u).catch(() => {}); cagriKatmani(); }
  $profil.innerHTML = u
    ? `<a class="profil-cip" href="#profil" aria-label="Profil: ${esc(u.ad)}">${avatarHtml(u.id, u.ad)}<span class="profil-ad">${esc(u.ad.split(' ')[0])}</span></a>`
    : '<a class="profil-cip giris" href="#giris">Giriş yap</a>';
});

// ---------- Başlıktaki coin ----------
const $coin = document.getElementById('coin');
sesiHazirla();
coinBaslat();
davetBaslat();
coinDinle((d) => { const u = aktifUye(); $coin.innerHTML = u && d.hazir ? `<a class="coin-cip" href="#salon" aria-label="Sevap Coin'in: ${d.defter.uye(u.id).bakiye}. Oyun Salonu">${COIN_SVG}<b>${d.defter.uye(u.id).bakiye.toLocaleString('tr-TR')}</b></a>` : ''; kumarbazGoster(d); });

// ---------- Ana sayfa: duruma göre üç yol (herkes evinde, yan yana, maç günü) ve grup işleri ----------
const IKON = {
  bulusma: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5"/></svg>',
  istatistik: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V10m7 10V4m7 16v-7"/></svg>',
  sohbet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h18v14H9l-6 4zM8 9h8m-8 4h4"/></svg>',
  nasil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>',
};
const bolumKart = (k, m) => `<a class="bolum-kart" href="#${k}">${logoHtml(k)}<div><b>${LOGO_ADI[k]}</b><span>${esc(m)}</span></div></a>`;
const grupKart = ([k, href, b, m]) => `<a class="grup-kart" data-grup="${k}" href="${href}">${IKON[k]}<b>${b}</b><span>${esc(m)}</span></a>`;
function anaSayfa() {
  const u = aktifUye(); const site = onlineMumkun();
  $app.innerHTML = `<h2 class="ana-soru">Bugün ne <span>oynuyoruz?</span></h2>
    ${site ? (u ? '<div data-bildirim style="text-align:center"><button type="button" class="kucuk">Bildirimleri aç</button><p class="not" role="status"></p></div>' : '<div style="text-align:center"><a class="dugme kucuk" href="#giris">Bildirimler için giriş yap</a></div>') : ''}
    <div id="bekleyen">${bekleyenler()}</div>
    <section class="ana-bolum vitrin"><h3>Herkes kendi evinde</h3>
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
  if (site && u) bildirimKur($app, u.id);
}

/** Haftanın Kumarbazı: geçen haftanın (salı–pazartesi) oyunlardan en çok net coin kazananı. Ödül coin defterine kendiliğinden yazılır. */
function kumarbazGoster(d = coinVerisi()) {
  const $k = document.getElementById('kumarbaz');
  if (!$k || !aktifUye() || !d.hazir) return;
  const k = d.defter.son;
  if (!k || k.bit !== haftaBas(haftaNo(simdi()))) { $k.innerHTML = ''; return; }
  const gun = (t) => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' });
  const sayi = (n) => n.toLocaleString('tr-TR');
  $k.innerHTML = `<a class="kumarbaz" href="#salon"><span class="etiket">Haftanın Kumarbazı</span>
    <div class="kumarbaz-kisiler">${k.kazananlar.map((id) => `<span class="kisi">${avatarHtml(id, d.uyeler?.[id]?.ad ?? '?', 'buyuk')}<b>${esc(d.uyeler?.[id]?.ad ?? id)}</b></span>`).join('')}</div>
    <span class="not">${gun(k.bas)} – ${gun(k.bit - 1)} arası oyunlardan +${sayi(k.n)} coin kazandı</span>
    <span class="odul">${COIN_SVG}${sayi(KUMARBAZ_ODUL)} Sevap Coin ödül${k.kazananlar.length > 1 ? ' (her birine)' : ''}</span></a>`;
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
