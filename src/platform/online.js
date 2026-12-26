import { lobiDurum, cagriGonder, lobiTemizle } from './bulut.js';
import { garajdakiler, acikOdalar } from './lobi-mantik.js';
// Garaj Online — giriş, profil, yönetim, oda kur/katıl ve oda lobisi ekranları.
import { bildirimKur, bildirimKapat } from './bildirim.js';
import { onlineMumkun, uyeleriGetir, mevcutUye, girisYap, cikisYap, pinSifirla, uyeEkle, odaKur, odayaKatil, odadanCik, dinle, fotoKaydet, fotoSil, lakapKaydet, cevrimiciBirak, yaz, sil, odadanAt, atilaniGeriAl, odayiKapat, oku, kimlikAl } from './bulut.js';
import { odayiDuzelt, atildiMi } from './oda-mantik.js';
import { misafirAdi, adKutusu, adAl } from './misafir-ad.js';
import { LOGO_ADI, LOGO_SINIR, logoHtml, ozelLogo, logoDinle } from './logo.js';
import { kodGecerli, kirpmaAlani, fotoGecerli, FOTO_SINIR, lakapTemizle, LAKAP_SINIR } from './hesap.js';
import { KELIME_OYUNLARI, lobiAyarlari, lobiOlaylari, kelimeOyunu } from './online-kelime.js';
import { sucLobiAyarlari, sucLobiOlaylari, sucOyunu } from './online-suc.js';
import { kacakLobiAyarlari, kacakLobiOlaylari, kacakOyunu } from './online-kacak.js';
import { kafaLobiAyarlari, kafaLobiOlaylari, kafaOyunu } from './online-kafatopu.js';
import { dovusLobiAyarlari, dovusLobiOlaylari, dovusOyunu } from './online-dovus.js';
import { kapisLobiAyarlari, kapisLobiOlaylari, kapisOyunu } from './online-kapis.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const basHarf = (ad) => String(ad ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toLocaleUpperCase('tr');

let uye = null; // giriş yapmış üye (önbellek)
let fotolar = {}; // üyeId → küçük JPEG (data URL)
let fotoDinleniyor = false;
let lakaplar = {}; // üyeId → lakap
/** Giriş yapan üyenin görünen adı lakabıdır; gerçek adı gercekAd'da durur. */
const lakapUygula = () => { if (!uye) return; uye.gercekAd ??= uye.ad; uye.ad = lakaplar[uye.id] || uye.gercekAd; };
export const lakaplariAl = () => lakaplar;
export const fotoAl = (id) => (fotoGecerli(fotolar[id]) ? fotolar[id] : null);
/** Fotoğraf varsa resim, yoksa baş harfler. */
let cerceveli = () => false;
/** Çarktan altın çerçeve kazananları gösterir. */
export function cerceveAyarla(f) { cerceveli = f; }
export function avatarHtml(id, ad, sinif = '') {
  if (cerceveli(id)) sinif = `${sinif} altin`;
  const f = fotolar[id];
  const a = fotoGecerli(f)
    ? `<span class="avatar foto ${sinif}" aria-hidden="true"><img src="${f}" alt=""></span>`
    : `<span class="avatar ${sinif}" aria-hidden="true">${esc(basHarf(ad))}</span>`;
  return a;
}

/** Resmi ortadan kare kırpıp 128×128 JPEG'e küçültür. */
async function fotoHazirla(dosya, boy = 128, sinir = FOTO_SINIR) {
  if (!dosya || !/^image\//.test(dosya.type)) throw new Error('Bir resim dosyası seç.');
  const resim = await new Promise((tamam, hata) => {
    const img = new Image(); const url = URL.createObjectURL(dosya);
    img.onload = () => { URL.revokeObjectURL(url); tamam(img); };
    img.onerror = () => { URL.revokeObjectURL(url); hata(new Error('Resim açılamadı.')); };
    img.src = url;
  });
  const { sx, sy, s } = kirpmaAlani(resim.naturalWidth, resim.naturalHeight);
  const c = document.createElement('canvas'); c.width = boy; c.height = boy;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, boy, boy); g.drawImage(resim, sx, sy, s, s, 0, 0, boy, boy);
  for (const kalite of [0.82, 0.65, 0.5]) {
    const v = c.toDataURL('image/jpeg', kalite);
    if (v.length < sinir) return v;
  }
  throw new Error('Resim küçültülemedi.');
}
let uyeYuklendi = false;
const dinleyiciler = new Set();
const bildir = () => { lakapUygula(); dinleyiciler.forEach((f) => { try { f(uye); } catch { /* yok say */ } }); };

/** Başlıktaki profil düğmesi gibi yerler üye değişince haberdar olur. */
export function uyeDinle(f) { dinleyiciler.add(f); if (uyeYuklendi) f(uye); return () => dinleyiciler.delete(f); }

export async function uyeYukle() {
  if (!onlineMumkun()) { uyeYuklendi = true; bildir(); return null; }
  try { uye = await mevcutUye(); } catch { uye = null; }
  if (!fotoDinleniyor) { fotoDinleniyor = true; dinle('fotolar', (v) => { fotolar = v ?? {}; bildir(); }).catch(() => { fotoDinleniyor = false; }); dinle('lakaplar', (v) => { lakaplar = v ?? {}; bildir(); }).catch(() => {}); }
  uyeYuklendi = true; bildir();
  return uye;
}
export const aktifUye = () => uye;

const cerceve = (baslik, ic, alt = '') => `<div class="on-sayfa"><div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>${baslik}</h2></div>${ic}${alt}</div>`;
const hataKutusu = (m) => (m ? `<p class="hata" role="alert">${esc(m)}</p>` : '');
const bekleKutusu = (m) => `<section class="kart on-bekle"><span class="donen" aria-hidden="true"></span><p>${esc(m)}</p></section>`;

function onlineYok(kok) {
  kok.innerHTML = cerceve('Online', `<section class="kart"><p>Online oyunlar yalnızca Garaj sitesinde çalışır:</p>
    <p><a href="https://gudulsg-create.github.io/garaj/" target="_blank" rel="noopener"><b>gudulsg-create.github.io/garaj</b></a></p></section>`);
  return () => {};
}

// ---------- Giriş ----------

export function girisSayfasi(kok, { sonra = sessionStorage.getItem('garaj-sonra') || '#online' } = {}) {
  if (!onlineMumkun()) return onlineYok(kok);
  let kapandi = false;
  let liste = null; let secili = null; let pin = ''; let ilkPin = null; let hata = ''; let mesgul = false;

  const ciz = () => {
    if (kapandi) return;
    if (!liste) { kok.innerHTML = cerceve('Giriş', hata ? hataKutusu(hata) : bekleKutusu('Üyeler yükleniyor…')); return; }
    if (!secili) {
      kok.innerHTML = cerceve('Sen kimsin?', `<p class="not">Adına dokun, PIN'inle gir.</p>
        <div class="on-uyeler">${liste.map((u) => `<button class="on-uye" data-uye="${u.id}">${avatarHtml(u.id, u.ad)}<span>${esc(u.ad)}</span>${u.pinVar ? '' : '<small>ilk giriş</small>'}</button>`).join('')}</div>${hataKutusu(hata)}`);
      return;
    }
    const yeni = !secili.pinVar;
    const baslik = yeni ? (ilkPin == null ? 'Kendine bir PIN belirle' : 'PIN\'i tekrar gir') : 'PIN\'ini gir';
    kok.innerHTML = cerceve(esc(secili.ad), `<section class="kart on-pin">
        ${avatarHtml(secili.id, secili.ad, 'buyuk')}
        <p><b>${baslik}</b></p>
        ${yeni && ilkPin == null ? '<p class="not">4 rakam. Unutursan yönetici sıfırlayabilir.</p>' : ''}
        <div class="pin-nokta" aria-label="${pin.length} rakam girildi">${[0, 1, 2, 3].map((i) => `<i class="${i < pin.length ? 'dolu' : ''}"></i>`).join('')}</div>
        ${hataKutusu(hata)}
        <div class="tus-takimi">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-tus="${n}"${mesgul ? ' disabled' : ''}>${n}</button>`).join('')}
          <button data-tus="geri" class="kucuk" aria-label="Geri"${mesgul ? ' disabled' : ''}>Sil</button><button data-tus="0"${mesgul ? ' disabled' : ''}>0</button><button data-tus="vazgec" class="kucuk"${mesgul ? ' disabled' : ''}>Vazgeç</button></div>
        ${mesgul ? '<p class="not">Kontrol ediliyor…</p>' : ''}
      </section>`);
  };

  const tamam = async () => {
    if (secili.pinVar === false && ilkPin == null) { ilkPin = pin; pin = ''; hata = ''; ciz(); return; }
    if (secili.pinVar === false && ilkPin !== pin) { ilkPin = null; pin = ''; hata = 'İki PIN aynı değil, baştan belirle.'; ciz(); return; }
    mesgul = true; hata = ''; ciz();
    try {
      uye = await girisYap(secili.id, pin);
      if (kapandi) return;
      bildir();
      sessionStorage.removeItem('garaj-sonra');
      location.hash = sonra;
    } catch (e) {
      mesgul = false; pin = ''; hata = e.message || 'Giriş yapılamadı.'; if (!kapandi) ciz();
    }
  };

  kok.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.uye) { secili = liste.find((u) => u.id === b.dataset.uye); pin = ''; ilkPin = null; hata = ''; ciz(); return; }
    const t = b.dataset.tus; if (t == null) return;
    if (t === 'vazgec') { secili = null; pin = ''; ilkPin = null; hata = ''; ciz(); return; }
    if (t === 'geri') { pin = pin.slice(0, -1); ciz(); return; }
    if (pin.length < 4) { pin += t; ciz(); if (pin.length === 4) tamam(); }
  });

  ciz();
  uyeleriGetir().then((l) => { liste = l; ciz(); }).catch(() => { hata = 'Bağlanılamadı. İnternetini kontrol edip sayfayı yenile.'; ciz(); });
  return () => { kapandi = true; };
}

// ---------- Profil ve yönetim ----------

export function profilSayfasi(kok) {
  if (!onlineMumkun()) return onlineYok(kok);
  let kapandi = false; let liste = null; let hata = ''; let bilgi = ''; let ekBilgi = ''; let yeniAd = ''; let ekleniyor = false; let coinBilgi = ''; let coinKime = ''; let coinKac = '1000'; let veriliyor = false; let logoBilgi = ''; let fotoMesgul = false;
  kok.addEventListener('submit', async (e) => {
    if (e.target.id !== 'on-lakap') return; e.preventDefault(); const v = lakapTemizle(kok.querySelector('#on-lakap-g').value); hata = '';
    try { await lakapKaydet(uye.id, v); lakaplar = { ...lakaplar, [uye.id]: v || undefined }; bildir(); } catch (err) { hata = /permission/i.test(err.message) ? 'Lakap kaydedilemedi. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : 'Lakap kaydedilemedi.'; } ciz();
  });
  kok.addEventListener('change', async (e) => {
    const l = e.target.dataset?.logo; if (l && e.target.files?.[0]) { hata = ''; logoBilgi = 'Yükleniyor…'; ciz(); try { await yaz(`logolar/${l}`, await fotoHazirla(e.target.files[0], 256, LOGO_SINIR)); logoBilgi = `${LOGO_ADI[l]} logosu değişti.`; } catch (err) { logoBilgi = ''; hata = /permission/i.test(err.message) ? 'Logo kaydedilemedi. Veritabanı kuralları güncellenmeli.' : err.message; } ciz(); return; }
    if (e.target.id !== 'on-foto' || !e.target.files?.[0]) return;
    fotoMesgul = true; hata = ''; ciz();
    try { await fotoKaydet(uye.id, await fotoHazirla(e.target.files[0])); } catch (err) { hata = err.message || 'Fotoğraf kaydedilemedi.'; }
    fotoMesgul = false; ciz();
  });
  const ciz = () => {
    if (kapandi) return;
    if (!uye) { kok.innerHTML = cerceve('Profil', `<section class="kart"><p>Giriş yapmadın.</p><a class="dugme ana" href="#giris">Giriş yap</a></section>`); return; }
    const yon = uye.yonetici ? `<section class="kart"><h3>Yönetici: logolar</h3><p class="not">Ana sayfadaki bölümlerin logosu. Resim ortadan kare kırpılır, herkeste değişir.</p>${logoBilgi ? `<p class="iyi">${esc(logoBilgi)}</p>` : ''}<div class="on-yonetim">${Object.entries(LOGO_ADI).map(([k, a]) => `<div class="satir">${logoHtml(k)}<span style="flex:1">${a}</span><label class="dugme-etiket">Değiştir<input type="file" accept="image/*" data-logo="${k}" aria-label="${a} logosunu değiştir"></label>${ozelLogo(k) ? `<button class="kucuk" data-logosil="${k}">Hazır logoya dön</button>` : ''}</div>`).join('')}</div></section>` : '';
    const ekle = uye.yonetici ? `<section class="kart"><h3>Yönetici: kişi ekle</h3><p class="not">Eklenen kişi giriş ekranında adını görür, ilk girişte PIN'ini kendisi belirler.</p>${ekBilgi ? `<p class="iyi" role="status">${esc(ekBilgi)}</p>` : ''}<label for="on-yeniad">Ad soyad</label><div class="oyuncu"><input id="on-yeniad" maxlength="40" autocomplete="off" autocapitalize="words" value="${esc(yeniAd)}"><button id="on-ekle" class="ana"${ekleniyor ? ' disabled' : ''}>Ekle</button></div></section>` : '';
    const coin = uye.yonetici ? `<section class="kart"><h3>Yönetici: coin ver</h3><p class="not">Verdiğin coin hemen hesaba geçer, geri alınamaz. Bunu yalnız sen ve coini alan kişi görür.</p>${coinBilgi ? `<p class="iyi" role="status">${esc(coinBilgi)}</p>` : ''}
      ${liste ? `<label for="on-coinkime">Kime</label><select id="on-coinkime">${liste.map((u) => `<option value="${u.id}"${(coinKime || uye.id) === u.id ? ' selected' : ''}>${esc(u.ad)}</option>`).join('')}</select><label for="on-coinkac">Kaç coin</label><div class="oyuncu"><input id="on-coinkac" type="number" inputmode="numeric" min="1" max="10000" value="${esc(coinKac)}"><button id="on-coinver" class="ana"${veriliyor ? ' disabled' : ''}>Ver</button></div>` : '<p class="not">Yükleniyor…</p>'}</section>` : '';
    const pinler = uye.yonetici ? `<section class="kart"><h3>Yönetici: PIN sıfırlama</h3><p class="not">Sıfırlanan kişi bir sonraki girişte yeni PIN belirler.</p>${bilgi ? `<p class="iyi">${esc(bilgi)}</p>` : ''}
      ${liste ? `<div class="on-yonetim">${liste.map((u) => `<div class="satir"><span style="flex:1">${esc(u.ad)}</span><small class="not">${u.pinVar ? 'PIN var' : 'PIN yok'}</small><button class="kucuk" data-sifirla="${u.id}"${u.pinVar ? '' : ' disabled'}>Sıfırla</button></div>`).join('')}</div>` : '<p class="not">Yükleniyor…</p>'}</section>` : '';
    kok.innerHTML = cerceve('Profil', `<section class="kart on-profil"><label class="foto-sec" title="Fotoğraf seç">${avatarHtml(uye.id, uye.ad, 'buyuk')}<input id="on-foto" type="file" accept="image/*" hidden><span>${fotolar[uye.id] ? 'Değiştir' : 'Fotoğraf ekle'}</span></label><div><div class="dev">${esc(uye.ad)}</div>${uye.ad !== uye.gercekAd ? `<small class="not">${esc(uye.gercekAd)}</small>` : ''}<form class="lakap" id="on-lakap"><label for="on-lakap-g">Lakap</label><div><input id="on-lakap-g" maxlength="${LAKAP_SINIR}" placeholder="Örnek: Kara Şimşek" value="${esc(lakaplar[uye.id] ?? '')}" autocomplete="off"><button class="kucuk" type="submit">Kaydet</button></div><small class="not">Oyunlarda ve listelerde adın yerine görünür. Boş bırakıp kaydedersen silinir.</small></form>${uye.yonetici ? '<span class="rozet">Yönetici</span>' : ''}${fotolar[uye.id] ? '<div><button id="on-fotosil" class="kucuk">Fotoğrafı kaldır</button></div>' : ''}${fotoMesgul ? '<p class="not">Fotoğraf yükleniyor…</p>' : ''}</div>
      <div class="eylem"><a class="dugme ana" href="#online">Online oyna</a><button id="on-cikis" class="kucuk">Çıkış yap</button></div></section>${hataKutusu(hata)}<section class="kart" data-bildirim><h3>Bildirimler</h3><p class="not" role="status"></p><button class="kucuk" type="button">Bildirimleri aç</button></section>${ekle}${coin}${pinler}${yon}`);
    bildirimKur(kok, uye.id);
  };
  const yenile = () => { if (uye?.yonetici) uyeleriGetir().then((l) => { liste = l; ciz(); }).catch(() => {}); };
  kok.addEventListener('input', (e) => { if (e.target.id === 'on-yeniad') yeniAd = e.target.value; if (e.target.id === 'on-coinkac') coinKac = e.target.value; if (e.target.id === 'on-coinkime') coinKime = e.target.value; });
  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.id === 'on-ekle') {
      ekleniyor = true; hata = ''; ekBilgi = ''; ciz();
      try { const y = await uyeEkle(yeniAd); ekBilgi = `${y.ad} eklendi. Artık giriş ekranından adına dokunup girebilir.`; yeniAd = ''; yenile(); } catch (err) { hata = /permission/i.test(err.message) ? 'Kişi eklenemedi. Veritabanı kuralları güncellenmeli.' : err.message; }
      ekleniyor = false; ciz(); return;
    }
    if (b.id === 'on-coinver') {
      const n = Number(coinKac); const kime = liste.find((x) => x.id === (coinKime || uye.id)); hata = ''; coinBilgi = ''; if (!Number.isInteger(n) || n < 1 || n > 10000) { hata = 'Coin 1 ile 10.000 arası tam sayı olmalı.'; ciz(); return; }
      const yazi = n.toLocaleString('tr-TR'); if (!confirm(`${kime.ad} adlı kişiye ${yazi} coin verilsin mi?`)) return; veriliyor = true; ciz();
      try { await yaz(`coin/hediye/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, { u: kime.id, n, v: uye.id, z: { '.sv': 'timestamp' } }); coinBilgi = `${kime.ad}: ${yazi} coin verildi.`; } catch (err) { hata = /permission/i.test(err.message) ? 'Coin verilemedi. Veritabanı kuralları güncellenmeli.' : err.message; }
      veriliyor = false; ciz(); return;
    }
    try {
      if (b.id === 'on-fotosil') { await fotoSil(uye.id); return; }
      if (b.id === 'on-cikis') { await bildirimKapat().catch(() => {}); await cikisYap(); uye = null; bildir(); location.hash = ''; return; }
      if (b.dataset.logosil) { await sil(`logolar/${b.dataset.logosil}`); logoBilgi = 'Hazır logoya dönüldü.'; ciz(); return; }
      if (b.dataset.sifirla) {
        const u = liste.find((x) => x.id === b.dataset.sifirla);
        if (!confirm(`${u.ad} için PIN sıfırlansın mı?`)) return;
        await pinSifirla(u.id); bilgi = `${u.ad} için PIN sıfırlandı.`; yenile();
      }
    } catch (err) { hata = err.message; ciz(); }
  });
  const kapat = uyeDinle(() => { ciz(); yenile(); }); const kapatLogo = logoDinle(ciz);
  return () => { kapandi = true; kapat(); kapatLogo(); };
}

// ---------- Online: oda kur / katıl ----------

export const ONLINE_OYUNLAR = [
  { id: 'ajansensin', ad: 'Ajan Sensin' },
  { id: 'kimfarkli', ad: 'Kim Farklı?' },
  { id: 'sucortagi', ad: 'Suç Ortağı' },
  { id: 'kapis', ad: 'Kapış! (açık artırma)' },
  { id: 'kacaklastik', ad: 'Kaçak Puf' },
  { id: 'kafatopu', ad: 'Kafa Topu' },
  { id: 'dovus', ad: 'Garaj Dövüşü' },
];
const OYUN_MOTORU = { dovus: 'dovus', kafatopu: 'kafa', kacaklastik: 'kacak', sucortagi: 'suc', kapis: 'kapis', ajansensin: 'kelime', kimfarkli: 'kelime' };

export function onlineSayfasi(kok) {
  if (!onlineMumkun()) return onlineYok(kok);
  let kapandi = false; let hata = ''; let mesgul = false; let cevrimici = null; let odalar = null; let temizlendi = false;
  const kapatlar = [];
  const oyunAdi = (id) => ONLINE_OYUNLAR.find((o) => o.id === id)?.ad ?? 'oyun';
  const ciz = () => {
    if (kapandi) return;
    if (!uyeYuklendi) { kok.innerHTML = cerceve('Online', bekleKutusu('Bağlanıyor…')); return; }
    if (!uye) { location.hash = '#giris'; return; }
    const kod = kok.querySelector('#on-kod')?.value ?? '';
    const kisiler = garajdakiler(cevrimici, null, uye.id);
    if (!kisiler.some((k) => k.id === uye.id)) kisiler.unshift({ id: uye.id, ad: uye.ad, oda: null, oyun: null });
    const acik = acikOdalar(odalar, Date.now(), cevrimici);
    kok.innerHTML = cerceve('Online', `<section class="kart lobi-bolum"><div class="lobi-ust"><h3 class="lobi-baslik">Garajdakiler</h3><p class="lobi-sayac"><i class="nokta acik"></i><b>${kisiler.length}</b> kişi garajda</p></div>
        <ul class="lobi-kisiler">${kisiler.map((k) => `<li class="lobi-kisi${k.id === uye.id ? ' ben' : ''}">${avatarHtml(k.id, k.ad)}<b>${esc(k.ad)}${k.id === uye.id ? ' <small class="not">(sen)</small>' : ''}</b><small>${k.oyun ? `${esc(oyunAdi(k.oyun))} oynuyor` : 'lobide'}</small></li>`).join('')}</ul></section>
      ${acik.length ? `<section class="lobi-bolum"><h3 class="bolum">Açık odalar <span>${acik.length}</span></h3>
        <div class="lobi-odalar">${acik.map((o) => `<a class="lobi-oda" href="#oda/${esc(o.kod)}"><b>${esc(oyunAdi(o.oyun))}</b><span>${esc(o.kurucuAd)} kurdu · ${o.kisi} kişi</span><span class="ok">Katıl →</span></a>`).join('')}</div></section>` : ''}
      <div class="kurulum">
        <section class="kart"><h3>Oda kur</h3><p class="not">Oyunu seç; odada "Herkesi çağır" ile garajdakilere haber ver.</p>
          <div class="on-oyunlar">${ONLINE_OYUNLAR.map((o) => `<button class="ana" data-kur="${o.id}"${mesgul ? ' disabled' : ''}>${esc(o.ad)}</button>`).join('')}</div></section>
        <section class="kart"><h3>Odaya katıl</h3><label for="on-kod">Oda kodu</label>
          <div class="oyuncu"><input id="on-kod" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD" inputmode="text" value="${esc(kod)}"><button id="on-katil" class="ana"${mesgul ? ' disabled' : ''}>Katıl</button></div></section>
      </div>${hataKutusu(hata)}`);
  };
  const katil = async () => {
    const kod = kodGecerli(kok.querySelector('#on-kod')?.value);
    if (!kod) { hata = 'Oda kodu 4 harf olmalı.'; ciz(); return; }
    mesgul = true; hata = ''; ciz();
    try { await odayaKatil(kod, uye); if (!kapandi) location.hash = `#oda/${kod}`; } catch (e) { mesgul = false; hata = e.message; ciz(); }
  };
  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.id === 'on-katil') { katil(); return; }
    if (b.dataset.kur) {
      mesgul = true; hata = ''; ciz();
      try { const kod = await odaKur(uye, b.dataset.kur); if (!kapandi) location.hash = `#oda/${kod}`; } catch (err) { mesgul = false; hata = err.message; ciz(); }
    }
  });
  kok.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'on-kod') katil(); });
  const izle = (yol, ata) => dinle(yol, (v) => { ata(v); if (document.activeElement?.id !== 'on-kod') ciz(); }).then((k) => (kapandi ? k() : kapatlar.push(k))).catch(() => {});
  let baslandi = false;
  kapatlar.push(uyeDinle((u) => {
    ciz();
    if (u && !baslandi) {
      baslandi = true;
      izle('cevrimici', (v) => { cevrimici = v; });
      izle('odalar', (v) => { odalar = v; if (!temizlendi && v) { temizlendi = true; lobiTemizle(v); } });
    }
  }));
  return () => { kapandi = true; kapatlar.forEach((k) => { try { k(); } catch { /* yok say */ } }); };
}

// ---------- Oda lobisi ----------

export function odaSayfasi(kok, kod) {
  if (!onlineMumkun()) return onlineYok(kok);
  let uye = null; let kapi = null; let konuk = null; // uye: üye ya da adını yazmış misafir; kapi: misafire gösterilen giriş (oda ya da false)
  const cikis = () => (aktifUye() ? '#online' : '#misafir');
  let kapandi = false; let oda; let hata = ''; let kapatDinle = null; let katildi = false;
  let oyun = null; // çalışan online oyun (kelimeOyunu)
  let cagrildi = false; let cagriZaman = null; let durumOyun = null;
  const oyunuKapat = () => { oyun?.kapat(); oyun = null; };
  let atildi = false; let vardi = false; let yonet = false; let sorulan = null; let sorSaat = null; let islemde = false; // odayı yönetme
  const oyuncuListesi = () => Object.entries(oda.oyuncular).sort((a, b) => a[1].katilma - b[1].katilma);
  const cikarDugmesi = (id) => (id === uye.id ? '' : `<button class="kucuk ${sorulan === id ? 'oda-emin' : ''}" data-at="${esc(id)}"${islemde ? ' disabled' : ''}>${sorulan === id ? 'Emin misin?' : 'Çıkar'}</button>`);
  const kapatDugmesi = () => `<button class="kucuk ${sorulan === '*oda' ? 'oda-emin' : ''}" id="on-kapat"${islemde ? ' disabled' : ''}>${sorulan === '*oda' ? 'Herkes çıkacak, emin misin?' : 'Odayı kapat'}</button>`;
  const atilanlar = () => { const l = Object.entries(oda.atilan ?? {}).filter(([id]) => atildiMi(oda, id)); return l.length ? `<h3 class="oda-atilan">Çıkarılanlar</h3><ul class="on-liste">${l.map(([id, p]) => `<li>${avatarHtml(id, p.ad)}<span style="flex:1">${esc(p.ad)}</span><button class="kucuk" data-gerial="${esc(id)}"${islemde ? ' disabled' : ''}>Geri al</button></li>`).join('')}</ul>` : ''; };
  /** Oyun sırasında kurucunun yönetim kutusu (oyun ekranından bağımsız çizilir). */
  const yonetCiz = () => {
    const y = kok.querySelector('.oda-yonet'); if (!y) return; const d = kok.querySelector('#on-yonet'); const benim = oda.kurucu === uye.id; d.hidden = !benim; d.setAttribute('aria-expanded', String(yonet)); d.textContent = yonet ? 'Yönetimi gizle' : 'Odayı yönet';
    const h = benim && yonet ? `${hataKutusu(hata)}<section class="kart"><h3>Odadakiler</h3><ul class="on-liste">${oyuncuListesi().map(([id, p]) => `<li>${avatarHtml(id, p.ad)}<span style="flex:1">${esc(p.ad)}${id === uye.id ? ' <small class="not">(sen)</small>' : ''}</span>${cikarDugmesi(id)}</li>`).join('')}</ul>${atilanlar()}<div class="eylem">${kapatDugmesi()}</div></section>` : '';
    if (y.dataset.son !== h) { y.dataset.son = h; y.innerHTML = h; }
  };
  /** İlk dokunuş sorar, 4 saniye içindeki ikinci dokunuş yapar. */
  const eminMi = (anahtar) => { clearTimeout(sorSaat); if (sorulan === anahtar) { sorulan = null; return true; } sorulan = anahtar; sorSaat = setTimeout(() => { sorulan = null; ciz(); }, 4000); ciz(); return false; };
  const yonetIsi = async (fn) => { if (islemde) return; islemde = true; hata = ''; ciz(); try { await fn(); } catch (e) { hata = e.message || 'Olmadı, tekrar dene.'; } islemde = false; ciz(); };
  /** Üye olmayan linkle geldi: oda misafire açıksa adını sorar, değilse girişe yollar. */
  const kapiCiz = () => {
    if (kok.querySelector('#ms-ad')) return; const giris = '<p class="not">Üye misin? <button class="kucuk" data-uyegir>Giriş yap</button></p>';
    if (kapi === null) { kok.innerHTML = cerceve(`Oda ${esc(kod)}`, bekleKutusu('Odaya bağlanıyor…')); return; } const ad = ONLINE_OYUNLAR.find((o) => o.id === kapi?.oyun)?.ad;
    kok.innerHTML = kapi ? cerceve(esc(ad ?? 'Oda'), `<p><b>${esc(kapi.oyuncular[kapi.kurucu]?.ad ?? 'Bir arkadaşın')}</b> seni ${esc(ad ?? 'oyun')} oynamaya çağırıyor.</p>${hataKutusu(hata)}${adKutusu('Odaya gir')}${giris}`) : cerceve(`Oda ${esc(kod)}`, `<section class="kart"><p>Bu oda kapanmış ya da misafire açık değil. Odadaki paylaş düğmesine basılınca misafire açılır.</p><a class="dugme ana" href="#misafir">Misafir sayfasına dön</a>${giris}</section>`);
  };
  const kapiBak = async () => {
    if (konuk) return; konuk = {}; try { const id = `m_${await kimlikAl()}`; konuk.id = id; const v = odayiDuzelt(await oku(`odalar/${kod}`)); if (kapandi || aktifUye()) return; kapi = v?.misafir ? v : false; if (kapi && misafirAdi() && kapi.oyuncular[id]) { misafirGir(); return; } } catch { kapi = false; } if (!kapandi && !aktifUye()) kapiCiz();
  };
  const misafirGir = () => { konuk.ad = misafirAdi(); uye = konuk; ciz(); baslat(); };
  const ciz = () => {
    if (kapandi) return;
    if (oda && uye && oda.durum === 'oyun' && OYUN_MOTORU[oda.oyun]) {
      if (!oyun) {
        const ad = ONLINE_OYUNLAR.find((o) => o.id === oda.oyun)?.ad ?? 'Oyun';
        kok.innerHTML = `<div class="on-sayfa"><div class="oyunust"><a class="kucuk geri" href="${cikis()}">← Çık</a><h2>${esc(ad)}</h2><p class="durum">Oda ${esc(kod)}</p></div><button id="on-yonet" class="kucuk" hidden>Odayı yönet</button><div class="oda-yonet"></div><div class="ok-oyun"></div></div>`;
        oyun = ({ dovus: dovusOyunu, kafa: kafaOyunu, kacak: kacakOyunu, suc: sucOyunu, kapis: kapisOyunu, kelime: kelimeOyunu })[OYUN_MOTORU[oda.oyun]](kok.querySelector('.ok-oyun'), kod, uye, avatarHtml, fotoAl);
      }
      oyun.guncelle(oda); yonetCiz();
      return;
    }
    oyunuKapat();
    if (uyeYuklendi && !uye) { kapiCiz(); return; }
    if (!uyeYuklendi || oda === undefined) { kok.innerHTML = cerceve(`Oda ${esc(kod)}`, bekleKutusu('Odaya bağlanıyor…')); return; }
    if (!oda) { kok.innerHTML = cerceve(`Oda ${esc(kod)}`, `<section class="kart"><p>${atildi ? 'Kurucu seni bu odadan çıkardı.' : vardi ? 'Kurucu odayı kapattı.' : esc(hata || 'Bu oda kapanmış ya da hiç yok.')}</p><a class="dugme ana" href="${cikis()}">${aktifUye() ? "Online'a dön" : 'Misafir sayfasına dön'}</a></section>`); return; }
    const oyunBilgi = ONLINE_OYUNLAR.find((o) => o.id === oda.oyun);
    const oyuncular = oyuncuListesi();
    const kurucu = oda.kurucu === uye.id;
    kok.innerHTML = cerceve(esc(oyunBilgi?.ad ?? 'Oda'), `<section class="kart on-oda">
        <div><div class="not">Oda kodu</div><div class="oda-kod">${esc(kod)}</div>
          <div class="eylem">${kurucu && oda.durum === 'lobi' ? `<button id="on-cagir" class="ana"${cagrildi ? ' disabled' : ''}>${cagrildi ? 'Çağrıldı ✓' : 'Herkesi çağır'}</button>` : ''}<button id="on-paylas"${kurucu && oda.durum === 'lobi' ? '' : ' class="ana"'}>WhatsApp'ta paylaş</button></div>
          <p class="not">Linke dokunan doğrudan bu odaya gelir. Üye olmayan adını yazıp girer.</p></div>
      </section>
      <section class="kart"><h3>Odadakiler (${oyuncular.length})</h3>
        <ul class="on-liste">${oyuncular.map(([id, p]) => `<li>${avatarHtml(id, p.ad)}<span style="flex:1">${esc(p.ad)}${id === oda.kurucu ? ' <small class="rozet">kurucu</small>' : ''}${id === uye.id ? ' <small class="not">(sen)</small>' : ''}</span><i class="nokta ${p.cevrimici ? 'acik' : ''}" title="${p.cevrimici ? 'bağlı' : 'bağlantı yok'}"></i>${kurucu ? cikarDugmesi(id) : ''}</li>`).join('')}</ul>${kurucu ? atilanlar() : ''}
      </section>
      ${KELIME_OYUNLARI[oda.oyun] ? lobiAyarlari(oda, kurucu) : oda.oyun === 'sucortagi' ? sucLobiAyarlari(oda, kurucu) : oda.oyun === 'kapis' ? kapisLobiAyarlari(oda, kurucu) : oda.oyun === 'kacaklastik' ? kacakLobiAyarlari(oda, kurucu) : oda.oyun === 'kafatopu' ? kafaLobiAyarlari(oda, kurucu) : oda.oyun === 'dovus' ? dovusLobiAyarlari(oda, kurucu, uye) : ''}
      ${hataKutusu(hata)}
      <div class="eylem"><button id="on-ayril" class="kucuk">Odadan çık</button>${kurucu ? kapatDugmesi() : ''}</div>`);
    if (kurucu && KELIME_OYUNLARI[oda.oyun]) lobiOlaylari(kok, kod, oda, uye, (m) => { hata = m; ciz(); });
    if (kurucu && oda.oyun === 'sucortagi') sucLobiOlaylari(kok, kod, oda, uye, (m) => { hata = m; ciz(); });
    if (kurucu && oda.oyun === 'kacaklastik') kacakLobiOlaylari(kok, kod, oda, uye, (m) => { hata = m; ciz(); });
    if (oda.oyun === 'dovus') dovusLobiOlaylari(kok, kod, oda, uye, (m) => { hata = m; ciz(); });
    if (kurucu && oda.oyun === 'kafatopu') kafaLobiOlaylari(kok, kod, oda, uye, (m) => { hata = m; ciz(); });
    if (kurucu && oda.oyun === 'kapis') kapisLobiOlaylari(kok, kod, oda, uye, (m) => { hata = m; ciz(); });
  };
  const baslat = async () => {
    if (!uye || katildi) return;
    katildi = true;
    try {
      await odayaKatil(kod, uye);
      kapatDinle = await dinle(`odalar/${kod}`, (v) => {
        if (kapandi) return;
        const once = atildi; atildi = atildiMi(v, uye.id); oda = atildi ? null : odayiDuzelt(v); if (oda) vardi = true;
        if (!oda) cevrimiciBirak(false); // silinen kayıt bu telefondan yeniden yazılmasın
        else if (once) odayaKatil(kod, uye).catch(() => {}); // kurucu geri aldı
        if ((oda?.oyun ?? null) !== durumOyun) { durumOyun = oda?.oyun ?? null; lobiDurum({ oda: oda ? kod : null, oyun: durumOyun }); }
        ciz();
      });
      if (kapandi) kapatDinle?.();
    } catch (e) { oda = null; hata = e.message; ciz(); }
  };
  kok.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'ms-ad') kok.querySelector('[data-ad]').click(); });
  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if ('ad' in b.dataset && !uye) { if (adAl(kok)) misafirGir(); return; } if ('uyegir' in b.dataset) { sessionStorage.setItem('garaj-sonra', `#oda/${kod}`); location.hash = '#giris'; return; }
    if (b.id === 'on-ayril') { try { await odadanCik(kod, uye.id); } catch { /* yok say */ } location.hash = cikis(); }
    if (b.id === 'on-yonet') { yonet = !yonet; sorulan = null; yonetCiz(); return; }
    if (b.dataset.at) { const id = b.dataset.at; const ad = oda?.oyuncular?.[id]?.ad; if (oda?.kurucu === uye.id && ad && eminMi(id)) await yonetIsi(async () => { if (oyun) await oyun.cikar(id); await odadanAt(kod, id, ad); }); return; }
    if (b.dataset.gerial) { await yonetIsi(() => atilaniGeriAl(kod, b.dataset.gerial)); return; }
    if (b.id === 'on-kapat') { if (oda?.kurucu === uye.id && eminMi('*oda')) await yonetIsi(async () => { await odayiKapat(kod); location.hash = '#online'; }); return; }
    if (b.id === 'on-cagir') {
      try {
        await cagriGonder(kod, uye, oda.oyun);
        cagrildi = true; ciz();
        cagriZaman = setTimeout(() => { cagrildi = false; ciz(); }, 120000);
      } catch (err) { hata = err.message || 'Çağrı gönderilemedi.'; ciz(); }
      return;
    }
    if (b.id === 'on-paylas') {
      if (!oda?.misafir && aktifUye()) yaz(`odalar/${kod}/misafir`, true).catch(() => {}); // linki alan üye olmasa da girebilsin
      const url = `${location.origin}${location.pathname}#oda/${kod}`;
      const ad = ONLINE_OYUNLAR.find((o) => o.id === oda?.oyun)?.ad ?? 'oyun';
      const metin = `Garaj'da ${ad} odası açtım, gel! Linke dokun, adını yaz, oyna. Oda kodu: ${kod}`;
      try {
        if (navigator.share) await navigator.share({ title: 'Garaj', text: metin, url });
        else window.open(`https://wa.me/?text=${encodeURIComponent(`${metin} ${url}`)}`, '_blank', 'noopener');
      } catch { /* paylaşım iptal edildi */ }
    }
  });
  const kapat = uyeDinle((u) => { if (u) uye = u; else if (uye !== konuk) uye = null; if (!uye) kapiBak(); ciz(); baslat(); });
  return () => { kapandi = true; kapat(); kapatDinle?.(); oyunuKapat(); cevrimiciBirak(); clearTimeout(cagriZaman); clearTimeout(sorSaat); lobiDurum({ oda: null, oyun: null }); };
}
