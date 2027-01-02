import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
// Garaj — açılış, ana sayfa ve yönlendirme (#kapis, #giris, #online, #oda/KOD ...).
import { sesiHazirla, sesAcik, sesDegistir, sesDinle } from './kasa-sesi.js';
import { OYUNLAR, TEK_OYUNLAR } from './oyunlar.js';
import { yolDegisti, eskiYol } from './gezinti.js';
import { altMenuKur } from './alt-menu.js';
import { evKur } from './ev.js';
import { oyunlarSayfasi } from './oyunlar-sayfasi.js';
import { turnuvalarSayfasi } from './turnuvalar.js';
import { grupSayfasi } from './grup.js';
import { bildirimlerSayfasi, zilKur } from './bildirimler.js';
import { coinSirasi } from './coin-sira.js';
import { garajdaBaslat } from './garajda.js';
import { vakitBaslat } from './vakit.js';
import { tvSayfasi } from './tv.js';
import { onbirSayfasi } from './onbir.js';
import { gunlukSayfasi } from './gunluk-odul.js';
import { hediyeSayfasi } from './yilbasi-hediye.js';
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
import { haftaOdulBaslat } from './hafta-odul.js';
import { coinBaslat, coinDinle, simdi, COIN_SVG } from './coin.js';

import { lobiVarlik } from './bulut.js';
import { cagriKatmani } from './lobi.js';
import { banSakasiBaslat } from './ban-saka.js';
import { sesKur } from './ses.js';
import { sesiDene } from './insan-sesi.js';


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
document.addEventListener('click', async (e) => {
  const b = e.target.closest?.('#ses-dene'); if (!b) return; const ol = b.parentElement.querySelector('#ses-sonuc'); b.disabled = true; ol.innerHTML = '<li>Deniyorum…</li>';
  const l = await sesiDene().catch((x) => [{ iyi: false, m: `Deneme yarıda kaldı (${x.name}).` }]); ol.replaceChildren(...l.map((x) => { const li = document.createElement('li'); li.textContent = x.m; if (!x.iyi) li.className = 'kotu'; return li; })); b.disabled = false; const t = b.parentElement.querySelector('[data-ses]'); t.textContent = sesAcik() ? 'Açık' : 'Kapalı'; t.setAttribute('aria-pressed', String(sesAcik()));
});
sesDinle(sesGoster);
sesGoster();
coinBaslat();
davetBaslat();
ligOdulBaslat(); haftaOdulBaslat();
if (onlineMumkun()) { garajdaBaslat(); vakitBaslat(); }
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

// ---------- Ana sayfa: üstte koltuk ve televizyonun durduğu oda, altında grup sohbeti ----------
const menu = altMenuKur(); const ses = sesKur();
zilKur(document.getElementById('zil'), menu.say);
function anaSayfa(sohbet = false) { temizle?.(); temizle = null; document.body.dataset.sayfa = 'ana'; temizle = evKur($app, sohbet); }

// ---------- Yönlendirme ----------
const SAYFALAR = {
  giris: (kok) => girisSayfasi(kok),
  profil: (kok) => profilSayfasi(kok),
  oyunlar: (kok) => oyunlarSayfasi(kok),
  turnuvalar: (kok) => turnuvalarSayfasi(kok),
  grup: (kok) => grupSayfasi(kok),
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
  hediye: (kok) => hediyeSayfasi(kok),
  tv: (kok) => tvSayfasi(kok),
  turnuva: (kok) => turnuvaSayfasi(kok),
  bot: (kok, id) => botSayfasi(kok, id),
  misafir: (kok, id) => misafirMasasi(kok, id),
};

function yonlendir() {
  const yeni = eskiYol(location.hash); if (yeni) history.replaceState(null, '', yeni); // kaldırılan sayfanın linki yeni yerini açar
  yolDegisti(location.hash); menu.goster(location.hash); ses.goster(location.hash);
  if (temizle) { try { temizle(); } catch { /* yok say */ } temizle = null; }
  const [id, param] = location.hash.replace(/^#/, '').split('/');
  const oyun = [...OYUNLAR, ...TEK_OYUNLAR].find((o) => o.id === id);
  const sayfa = SAYFALAR[id] || (id === 'oda' && param ? (kok) => odaSayfasi(kok, param.toUpperCase()) : id === 'masa' && param ? (kok) => masaSayfasi(kok, param) : id === 'oyun' && param ? (kok) => kmasaSayfasi(kok, param) : null);
  document.title = oyun ? `${oyun.ad} · Garaj` : 'Garaj';
  document.body.dataset.sayfa = oyun ? 'oyun' : (id || 'ana');
  if (!oyun && !sayfa) { anaSayfa(id === 'sohbet'); window.scrollTo(0, 0); return; }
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
