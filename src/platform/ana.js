import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
import { sozKartiniKur } from './gunun-sozu.js';
// Garaj — açılış, ana sayfa ve yönlendirme (#kapis, #giris, #online, #oda/KOD ...).
import { sesiHazirla, sesAcik, sesDegistir, sesDinle } from './kasa-sesi.js';
import { bildirimKur } from './bildirim.js';
import { OYUNLAR, TEK_OYUNLAR } from './oyunlar.js';
import { bekleyenler } from './bekleyen.js';
import { bulusmaSayfasi, bulusmaDurumu } from './bulusma.js';
import { istatistikSayfasi } from './istatistik.js';
import { siralamaSayfasi } from './siralama.js';
import { sonucKur, sonuclariGonder } from './sonuc-kayit.js';
import { nasilSayfasi } from './nasil.js';
import { dokumSayfasi } from './dokum.js';
import { girisSayfasi, profilSayfasi, onlineSayfasi, odaSayfasi, uyeYukle, uyeDinle, aktifUye, avatarHtml } from './online.js';
import { onlineMumkun, odaKur } from './bulut.js';
import { macSayfasi } from './mac.js';
import { salonSayfasi } from './salon.js';
import { masaSayfasi } from './masa.js';
import { kmasaSayfasi } from './kmasa.js';
import { surumDenetle } from './surum.js';
import { turnuvaSayfasi, turnuvaKutusu, turnuvaDuyurusu } from './turnuva.js';
import { botSayfasi } from './bot.js';
import { misafirSayfasi, misafirMasasi } from './misafir.js';
import { ligSayfasi } from './lig.js';
import { ligKatalogSayfasi } from './lig-katalog.js';
import { onbirSayfasi, onbirDurumu } from './onbir.js';
import { logoHtml, logoDinle, ozelLogo, LOGO_ADI } from './logo.js';
import { simge3, simgeCanlandir, simgeBas } from './simge-uc.js';
import { gunlukSayfasi, gunlukKarti } from './gunluk-odul.js';
import { davetBaslat } from './davet.js';
import { kasaSeridi } from './kasa-serit.js';
import { ligOdulBaslat } from './lig-odul.js';
import { ligSayacYeri, ligSayacKur } from './lig-sayac.js';
import { coinBaslat, coinDinle, coinVerisi, simdi, COIN_SVG } from './coin.js';

import { lobiVarlik } from './bulut.js';
import { cagriKatmani } from './lobi.js';
import { garajdaBaslat, garajdaKur } from './garajda.js';
import { tvYeri, tvKur, tvSayfasi } from './tv.js';
import { kutuKur } from './kutu.js';
import { banSakasiBaslat } from './ban-saka.js';
import { araDugmesi, aramaKur } from './oyun-ara.js';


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
const sesTus = document.getElementById('ortak-ses');
function sesGoster() {
  sesTus.setAttribute('aria-pressed', String(sesAcik()));
  sesTus.title = sesAcik() ? 'Sesleri kapat' : 'Sesleri aç';
}
sesTus.addEventListener('click', sesDegistir);
sesDinle(sesGoster);
sesGoster();
coinBaslat();
davetBaslat();
ligOdulBaslat();
if (onlineMumkun()) garajdaBaslat();
let sonBakiye;
coinDinle((d) => {
  const u = aktifUye();
  if (u && d.hazir) {
    const bakiye = d.defter.uye(u.id).bakiye;
    const oyun = location.hash.split('/')[0];
    if (sonBakiye?.id === u.id && bakiye > sonBakiye.bakiye && !['#masa','#oyun','#bot','#gece','#irtifa'].includes(oyun)) {
      efekt('para'); gorsel('coin', .68, .2);
    }
    sonBakiye = { id:u.id, bakiye };
  } else sonBakiye = null;
  $coin.innerHTML = u && d.hazir ? `<a class="coin-cip" href="#salon" aria-label="Sevap Coin'in: ${d.defter.uye(u.id).bakiye}. Oyun Salonu">${COIN_SVG}<b>${d.defter.uye(u.id).bakiye.toLocaleString('tr-TR')}</b></a>` : ''; });

let kuyrukBakildi = false; sonucKur(() => aktifUye()?.id ?? null, simdi); coinDinle((d) => { if (d.hazir && !kuyrukBakildi) { kuyrukBakildi = true; sonuclariGonder(); } });
kasaSeridi(document.getElementById('kasa'));

// ---------- Ana sayfa: duruma göre üç yol (herkes evinde, yan yana, maç günü) ve grup işleri ----------
const IKON = {
  bulusma: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5"/></svg>',
  siralama: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21V9h6v12M3 21v-7h6M15 12h6v9M2 21h20M12 3v3"/></svg>',
  istatistik: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V10m7 10V4m7 16v-7"/></svg>',
  sohbet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h18v14H9l-6 4zM8 9h8m-8 4h4"/></svg>',
  nasil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>',
};
const bolumLogo = (k) => (ozelLogo(k) ? logoHtml(k) : simge3(k, logoHtml(k)));
const bolumKart = (k, m) => `<a class="bolum-kart" href="#${k}">${bolumLogo(k)}<div><b>${LOGO_ADI[k]}</b><span>${esc(m)}</span></div></a>`;
const grupKart = ([k, href, b, m]) => `<a class="grup-kart" data-grup="${k}" href="${href}">${simge3(k, IKON[k])}<b>${b}</b><span>${esc(m)}</span></a>`;
function anaSayfa() {
  temizle?.();
  const u = aktifUye(); const site = onlineMumkun();
  $app.innerHTML = `<div class="ana-bas"><h2 class="ana-soru">Bugün ne <span>oynuyoruz?</span></h2>${araDugmesi()}</div>
    ${ligSayacYeri()}
    ${site && u ? '<section class="garajda" aria-label="Kim online"></section>' : ''}
    ${site && u ? tvYeri() : ''}
    ${site ? (u ? '<div data-bildirim style="text-align:center"><button type="button" class="kucuk">Bildirimleri aç</button><p class="not" role="status"></p></div>' : '<div style="text-align:center"><a class="dugme kucuk" href="#giris">Bildirimler için giriş yap</a></div>') : ''}
    <aside class="gun-soz" aria-label="Günün Sözü">
      <span class="gun-isaret" aria-hidden="true">“</span>
      <div><div class="gun-ust"><b>Günün Sözü</b><time></time></div>
        <blockquote></blockquote><cite></cite><small role="status"></small></div>
      <button type="button" aria-label="Günün sözünü kopyala" title="Kopyala"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/></svg></button>
    </aside>
    <div id="gunluk-kutu">${gunlukKarti()}</div>
    <div id="turnuva-kutu">${turnuvaYeri()}</div>
    <div id="bekleyen">${bekleyenler()}</div>
    <section class="ana-bolum vitrin"><h3>Herkes kendi evinde</h3>
      ${bolumKart('salon', '12 masa oyunu ve her akşam turnuva. Kimse yoksa botlarla oyna.')}
      ${site ? `<a class="misafir-kart" href="#misafir"><b>${u ? 'Üye olmayan biriyle oyna' : 'Üye değil misin?'}</b><span>${u ? 'Bütün oyunlar açık. Linki gönder, adını yazıp gelsin.' : 'Adını yaz, bütün oyunları oyna. Şifre yok.'}</span></a>` : ''}</section>
    <section class="ana-bolum"><h3>Yan yanayız</h3>
      <div class="parti">${OYUNLAR.map((o) => `<a class="parti-kart" href="#${o.id}">${simge3(o.id, o.resim)}<b>${esc(o.ad)}</b><small>${esc(o.oyuncu.replace(' · tek telefon', '').replace('2 takım · ', ''))}</small></a>`).join('')}</div>
      ${site ? `<a class="online-kart" href="${u ? '#online' : '#giris'}"><b>Herkes kendi telefonundan</b><span>Bu oyunlarda rolünü ve kelimeni yalnız sen gör. Oda kur, kodu söyle.</span></a>` : ''}</section>
    <section class="ana-bolum"><h3>Tek başına</h3>
      <div class="parti tek">${TEK_OYUNLAR.map((o) => `<a class="parti-kart" href="#${o.id}">${simge3(o.id, o.resim)}<b>${esc(o.ad)}</b><small>${esc(o.oyuncu)}</small></a>`).join('')}</div></section>
    <section class="ana-bolum"><h3>Maç günü</h3>
      <div class="bolumler">${bolumKart('mac', 'GS, FB ve BJK maçları, hakemler ve skor tahmini.')}${bolumKart('onbir', u ? onbirDurumu() : '4-4-2 haftanın en iyilerini seç.')}</div>
      </section>
    <section class="ana-bolum"><h3>Grup</h3>
      <div class="grup">${[['bulusma', '#bulusma', 'Buluşma', u ? bulusmaDurumu().yazi : 'Gün ve yer anketi.'], ['siralama', '#siralama', 'Sıralama', 'Her oyunun ilk üçü.'], ['istatistik', '#istatistik', 'İstatistik', 'Kim kimi yeniyor?'], ['sohbet', '#salon/sohbet', 'Sohbet', 'Grupla yazış.'], ['nasil', '#nasil', 'Nasıl oynanır?', 'Bütün oyunların kuralı.']].map(grupKart).join('')}</div></section>
    ${site && u ? '<section class="ana-bolum dilek" aria-label="Duygu, dilek ve şikâyet kutusu"></section>' : ''}`;
  const lg = $app.querySelector('.ls-yer'); const kapatLig = lg ? ligSayacKur(lg) : null;
  const kapatAra = aramaKur($app.querySelector('.ana-bas')); const kapatSoz = sozKartiniKur($app.querySelector('.gun-soz')); const kapatSimge = simgeCanlandir($app); const gr = $app.querySelector('.garajda'); const kapatGaraj = gr ? garajdaKur(gr) : null; const ty = $app.querySelector('.tv-yer'); const kapatTv = ty ? tvKur(ty) : null; const dk = $app.querySelector('.dilek'); const kapatKutu = dk ? kutuKur(dk, u.id) : null; temizle = () => { kapatAra(); kapatLig?.(); kapatSoz?.(); kapatSimge(); kapatGaraj?.(); kapatTv?.(); kapatKutu?.(); };
  if (site && u) bildirimKur($app, u.id);
}

const turnuvaYeri = () => { const u = aktifUye(); return u && onlineMumkun() && coinVerisi().hazir ? turnuvaKutusu(u.id, simdi()) : ''; };
function turnuvaYenile() { const e = document.getElementById('turnuva-kutu'); if (!e) return; const h = turnuvaYeri(); const k = h.replace(/>[\d:]+<\/strong>/g, '><'); if (e.dataset.son !== k) { const ilk = e.dataset.son === undefined && e.innerHTML; e.dataset.son = k; if (!ilk || !e.querySelector('.s3')) { e.innerHTML = h; simgeBas([e.querySelector('.s3')]); } } }

// ---------- Yönlendirme ----------
const SAYFALAR = {
  giris: (kok) => girisSayfasi(kok),
  profil: (kok) => profilSayfasi(kok),
  online: (kok) => onlineSayfasi(kok),
  mac: (kok) => macSayfasi(kok),
  salon: (kok, p) => salonSayfasi(kok, p),
  bulusma: (kok) => bulusmaSayfasi(kok),
  istatistik: (kok) => istatistikSayfasi(kok),
  siralama: (kok, p) => siralamaSayfasi(kok, p),
  dokum: (kok, uye) => dokumSayfasi(kok, uye),
  nasil: (kok, oyun) => nasilSayfasi(kok, oyun),
  onbir: (kok) => onbirSayfasi(kok),
  lig: (kok) => ligSayfasi(kok),
  ligkatalog: (kok) => ligKatalogSayfasi(kok),
  gunluk: (kok) => gunlukSayfasi(kok),
  tv: (kok) => tvSayfasi(kok),
  turnuva: (kok) => turnuvaSayfasi(kok),
  bot: (kok, id) => botSayfasi(kok, id),
  misafir: (kok, id) => (id ? misafirMasasi(kok, id) : misafirSayfasi(kok)),
};

function yonlendir() {
  if (temizle) { try { temizle(); } catch { /* yok say */ } temizle = null; }
  const [id, param] = location.hash.replace(/^#/, '').split('/');
  const oyun = [...OYUNLAR, ...TEK_OYUNLAR].find((o) => o.id === id);
  const sayfa = SAYFALAR[id] || (id === 'oda' && param ? (kok) => odaSayfasi(kok, param.toUpperCase()) : id === 'masa' && param ? (kok) => masaSayfasi(kok, param) : id === 'oyun' && param ? (kok) => kmasaSayfasi(kok, param) : null);
  document.title = oyun ? `${oyun.ad} · Garaj` : 'Garaj';
  document.body.dataset.sayfa = oyun ? 'oyun' : (id || 'ana');
  if (!oyun && !sayfa) { anaSayfa(); window.scrollTo(0, 0); return; }
  $app.innerHTML = '';
  const kok = document.createElement('div');
  $app.appendChild(kok);
  temizle = oyun ? (oyun.baslat(kok, { sample, anaSayfa: () => { location.hash = ''; } }) || null) : sayfa(kok, param);
  window.scrollTo(0, 0);
}

// Kurulum ekranındaki "Oda kur": giriş yoksa önce girişe gönderir, sonra oyuna döner.
document.addEventListener('click', async (e) => {
  const b = e.target.closest?.('[data-online-kur]'); if (!b || b.disabled) return; const oyun = b.dataset.onlineKur; const u = aktifUye(); if (!u) { sessionStorage.setItem('garaj-sonra', `#${oyun}`); location.hash = '#giris'; return; }
  b.disabled = true; b.textContent = 'Oda kuruluyor…'; try { location.hash = `#oda/${await odaKur(u, oyun)}`; } catch { b.disabled = false; b.textContent = 'Kurulamadı, tekrar dene'; }
});
window.addEventListener('hashchange', yonlendir);
banSakasiBaslat();
turnuvaDuyurusu(document.getElementById('turnuva-bant'));
surumDenetle();
setInterval(turnuvaYenile, 5000);
yonlendir();
const anadayim = () => !location.hash || location.hash === '#';
uyeYukle().then(() => { if (anadayim()) { anaSayfa(); } });
simgeBas([...document.querySelectorAll('.kapi-logo .s3, .ust .logo .s3')]);
logoDinle(() => { for (const k of Object.keys(LOGO_ADI)) { const e = document.querySelector(`.bolum-kart[href="#${k}"] :is(.logo-kutu, .s3)`); if (e && ozelLogo(k)) (e.closest('.s3') ?? e).outerHTML = logoHtml(k); } });
coinDinle((d) => { const e = document.querySelector('.bolum-kart[href="#onbir"] div > span'); if (e && aktifUye() && d.maclarHam) e.textContent = onbirDurumu(); turnuvaYenile(); const gk = document.getElementById('gunluk-kutu'); if (gk) { const h = gunlukKarti(); if (gk.dataset.son !== h) { gk.dataset.son = h; gk.innerHTML = h; } } const b = document.getElementById('bekleyen'); if (b) { const h = bekleyenler(); if (b.dataset.son !== h) { b.dataset.son = h; b.innerHTML = h; } } const g = document.querySelector('[data-grup="bulusma"] span'); if (g && aktifUye() && d.hazir) g.textContent = bulusmaDurumu().yazi; });

// Ana ekrana eklenen uygulama için çevrimdışı önbellek (yalnızca https sitede; artifact içinde sessizce atlanır).
if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname.endsWith('github.io')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* desteklenmiyor */ });
}
