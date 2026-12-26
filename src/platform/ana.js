import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
import { sozKartiniKur } from './gunun-sozu.js';
// Garaj — açılış, ana sayfa ve yönlendirme (#kapis, #giris, #online, #oda/KOD ...).
import { sesiHazirla, sesAcik, sesDegistir, sesDinle } from './kasa-sesi.js';
import { OYUNLAR, TEK_OYUNLAR } from './oyunlar.js';
import { yolDegisti, eskiYol } from './gezinti.js';
import { altMenuKur } from './alt-menu.js';
import { odaYeri, odaSahnesi } from './oda.js';
import { oyunlarSayfasi } from './oyunlar-sayfasi.js';
import { turnuvalarSayfasi } from './turnuvalar.js';
import { grupSayfasi, sohbetSayfasi } from './grup.js';
import { bildirimlerSayfasi, zilKur } from './bildirimler.js';
import { coinSirasi } from './coin-sira.js';
import { garajdaBaslat } from './garajda.js';
import { tvSayfasi } from './tv.js';
import { onbirSayfasi } from './onbir.js';
import { gunlukSayfasi } from './gunluk-odul.js';
import { istatistikSayfasi } from './istatistik.js';
import { bulusmaSayfasi } from './bulusma.js';
import { siralamaSayfasi } from './siralama.js';
import { sonucKur, sonuclariGonder } from './sonuc-kayit.js';
import { nasilSayfasi } from './nasil.js';
import { dokumSayfasi } from './dokum.js';
import { girisSayfasi, profilSayfasi, odaSayfasi, uyeYukle, uyeDinle, aktifUye, avatarHtml } from './online.js';
import { onlineMumkun, odaKur } from './bulut.js';
import { macSayfasi } from './mac.js';
import { salonSayfasi } from './salon.js';
import { masaSayfasi } from './masa.js';
import { kmasaSayfasi } from './kmasa.js';
import { surumDenetle } from './surum.js';
import { turnuvaSayfasi, turnuvaDuyurusu } from './turnuva.js';
import { botSayfasi } from './bot.js';
import { misafirMasasi } from './misafir.js';
import { ligSayfasi } from './lig.js';
import { ligKatalogSayfasi } from './lig-katalog.js';
import { logoHtml, logoDinle, ozelLogo, LOGO_ADI } from './logo.js';
import { simgeBas } from './simge-uc.js';
import { davetBaslat } from './davet.js';
import { ligOdulBaslat } from './lig-odul.js';
import { coinBaslat, coinDinle, simdi, COIN_SVG } from './coin.js';

import { lobiVarlik } from './bulut.js';
import { cagriKatmani } from './lobi.js';
import { banSakasiBaslat } from './ban-saka.js';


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
  document.body.classList.toggle('uyeli', !!u && onlineMumkun());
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
  const yeni = u && d.hazir ? `<a class="coin-cip" href="#gunluk" aria-label="Sevap Coin'in: ${d.defter.uye(u.id).bakiye}. Günlük ödül">${COIN_SVG}<b>${d.defter.uye(u.id).bakiye.toLocaleString('tr-TR')}</b></a>` : ''; if ($coin.innerHTML !== yeni) $coin.innerHTML = yeni; });

let kuyrukBakildi = false; sonucKur(() => aktifUye()?.id ?? null, simdi); coinDinle((d) => { if (d.hazir && !kuyrukBakildi) { kuyrukBakildi = true; sonuclariGonder(); } });

// ---------- Ana sayfa: koltuk ve televizyonun aynı odada durduğu garaj, altında günün sözü ----------
const menu = altMenuKur();
zilKur(document.getElementById('zil'), menu.say);
function anaSayfa() {
  temizle?.(); const giris = onlineMumkun() && !aktifUye();
  $app.innerHTML = `${odaYeri()}${giris ? '<p class="oda-giris"><a class="dugme ana" href="#giris">Giriş yap</a><span>Üye değilsen Oyunlar’dan adını yazıp oynayabilirsin.</span></p>' : ''}
    <aside class="gun-soz" aria-label="Günün Sözü">
      <span class="gun-isaret" aria-hidden="true">“</span>
      <div><div class="gun-ust"><b>Günün Sözü</b><time></time></div>
        <blockquote></blockquote><cite></cite><small role="status"></small></div>
      <button type="button" aria-label="Günün sözünü kopyala" title="Kopyala"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/></svg></button>
    </aside>`;
  const kapatOda = odaSahnesi($app.querySelector('.oda')); const kapatSoz = sozKartiniKur($app.querySelector('.gun-soz')); temizle = () => { kapatOda(); kapatSoz?.(); };
}

// ---------- Yönlendirme ----------
const SAYFALAR = {
  giris: (kok) => girisSayfasi(kok),
  profil: (kok) => profilSayfasi(kok),
  oyunlar: (kok) => oyunlarSayfasi(kok),
  turnuvalar: (kok) => turnuvalarSayfasi(kok),
  grup: (kok) => grupSayfasi(kok),
  sohbet: (kok) => sohbetSayfasi(kok),
  bildirim: (kok) => bildirimlerSayfasi(kok),
  mac: (kok) => macSayfasi(kok),
  salon: (kok, p) => salonSayfasi(kok, p),
  bulusma: (kok) => bulusmaSayfasi(kok),
  siralama: (kok, p) => (p === 'coin' ? coinSirasi(kok) : p === 'istatistik' ? istatistikSayfasi(kok) : siralamaSayfasi(kok, p)),
  dokum: (kok, uye) => dokumSayfasi(kok, uye),
  nasil: (kok, oyun) => nasilSayfasi(kok, oyun),
  onbir: (kok) => onbirSayfasi(kok),
  lig: (kok) => ligSayfasi(kok),
  ligkatalog: (kok) => ligKatalogSayfasi(kok),
  gunluk: (kok) => gunlukSayfasi(kok),
  tv: (kok) => tvSayfasi(kok),
  turnuva: (kok) => turnuvaSayfasi(kok),
  bot: (kok, id) => botSayfasi(kok, id),
  misafir: (kok, id) => misafirMasasi(kok, id),
};

function yonlendir() {
  const yeni = eskiYol(location.hash); if (yeni) history.replaceState(null, '', yeni); // kaldırılan sayfanın linki yeni yerini açar
  yolDegisti(location.hash); menu.goster(location.hash);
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
  temizle = oyun ? (oyun.baslat(kok, { sample, anaSayfa: () => { location.hash = '#oyunlar'; } }) || null) : sayfa(kok, param);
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
yonlendir();
const anadayim = () => !location.hash || location.hash === '#';
uyeYukle().then(() => { if (anadayim()) { anaSayfa(); } });
simgeBas([...document.querySelectorAll('.kapi-logo .s3, .ust .logo .s3')]);
logoDinle(() => { for (const k of Object.keys(LOGO_ADI)) { const e = document.querySelector(`.tk-kart[href="#${k}"] :is(.logo-kutu, .s3)`); if (e && ozelLogo(k)) (e.closest('.s3') ?? e).outerHTML = logoHtml(k); } });

// Ana ekrana eklenen uygulama için çevrimdışı önbellek (yalnızca https sitede; artifact içinde sessizce atlanır).
if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname.endsWith('github.io')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* desteklenmiyor */ });
}
