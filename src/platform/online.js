// Garaj Online — giriş, profil, yönetim, oda kur/katıl ve oda lobisi ekranları.
import { onlineMumkun, uyeleriGetir, mevcutUye, girisYap, cikisYap, pinSifirla, odaKur, odayaKatil, odadanCik, dinle, fotoKaydet, fotoSil, cevrimiciBirak, lobiDurum, cagriGonder, lobiTemizle } from './bulut.js';
import { garajdakiler, acikOdalar } from './lobi-mantik.js';
import { kodGecerli, kirpmaAlani, fotoGecerli, FOTO_SINIR } from './hesap.js';
import { KELIME_OYUNLARI, lobiAyarlari, lobiOlaylari, kelimeOyunu } from './online-kelime.js';
import { sucLobiAyarlari, sucLobiOlaylari, sucOyunu } from './online-suc.js';
import { kapisLobiAyarlari, kapisLobiOlaylari, kapisOyunu } from './online-kapis.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const basHarf = (ad) => String(ad ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toLocaleUpperCase('tr');

let uye = null; // giriş yapmış üye (önbellek)
let fotolar = {}; // üyeId → küçük JPEG (data URL)
let fotoDinleniyor = false;

/** Fotoğraf varsa resim, yoksa baş harfler. */
export function avatarHtml(id, ad, sinif = '') {
  const f = fotolar[id];
  return fotoGecerli(f)
    ? `<span class="avatar foto ${sinif}" aria-hidden="true"><img src="${f}" alt=""></span>`
    : `<span class="avatar ${sinif}" aria-hidden="true">${esc(basHarf(ad))}</span>`;
}

/** Resmi ortadan kare kırpıp 128×128 JPEG'e küçültür. */
async function fotoHazirla(dosya) {
  if (!dosya || !/^image\//.test(dosya.type)) throw new Error('Bir resim dosyası seç.');
  const resim = await new Promise((tamam, hata) => {
    const img = new Image(); const url = URL.createObjectURL(dosya);
    img.onload = () => { URL.revokeObjectURL(url); tamam(img); };
    img.onerror = () => { URL.revokeObjectURL(url); hata(new Error('Resim açılamadı.')); };
    img.src = url;
  });
  const { sx, sy, s } = kirpmaAlani(resim.naturalWidth, resim.naturalHeight);
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  c.getContext('2d').drawImage(resim, sx, sy, s, s, 0, 0, 128, 128);
  for (const kalite of [0.82, 0.65, 0.5]) {
    const v = c.toDataURL('image/jpeg', kalite);
    if (v.length < FOTO_SINIR) return v;
  }
  throw new Error('Resim küçültülemedi.');
}
let uyeYuklendi = false;
const dinleyiciler = new Set();
const bildir = () => dinleyiciler.forEach((f) => { try { f(uye); } catch { /* yok say */ } });

/** Başlıktaki profil düğmesi gibi yerler üye değişince haberdar olur. */
export function uyeDinle(f) { dinleyiciler.add(f); if (uyeYuklendi) f(uye); return () => dinleyiciler.delete(f); }

export async function uyeYukle() {
  if (!onlineMumkun()) { uyeYuklendi = true; bildir(); return null; }
  try { uye = await mevcutUye(); } catch { uye = null; }
  if (!fotoDinleniyor) { fotoDinleniyor = true; dinle('fotolar', (v) => { fotolar = v ?? {}; bildir(); }).catch(() => { fotoDinleniyor = false; }); }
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
  let kapandi = false; let liste = null; let hata = ''; let bilgi = ''; let fotoMesgul = false;
  kok.addEventListener('change', async (e) => {
    if (e.target.id !== 'on-foto' || !e.target.files?.[0]) return;
    fotoMesgul = true; hata = ''; ciz();
    try { await fotoKaydet(uye.id, await fotoHazirla(e.target.files[0])); } catch (err) { hata = err.message || 'Fotoğraf kaydedilemedi.'; }
    fotoMesgul = false; ciz();
  });
  const ciz = () => {
    if (kapandi) return;
    if (!uye) { kok.innerHTML = cerceve('Profil', `<section class="kart"><p>Giriş yapmadın.</p><a class="dugme ana" href="#giris">Giriş yap</a></section>`); return; }
    const yon = uye.yonetici ? `<section class="kart"><h3>Yönetici: PIN sıfırlama</h3><p class="not">Sıfırlanan kişi bir sonraki girişte yeni PIN belirler.</p>${bilgi ? `<p class="iyi">${esc(bilgi)}</p>` : ''}
      ${liste ? `<div class="on-yonetim">${liste.map((u) => `<div class="satir"><span style="flex:1">${esc(u.ad)}</span><small class="not">${u.pinVar ? 'PIN var' : 'PIN yok'}</small><button class="kucuk" data-sifirla="${u.id}"${u.pinVar ? '' : ' disabled'}>Sıfırla</button></div>`).join('')}</div>` : '<p class="not">Yükleniyor…</p>'}</section>` : '';
    kok.innerHTML = cerceve('Profil', `<section class="kart on-profil"><label class="foto-sec" title="Fotoğraf seç">${avatarHtml(uye.id, uye.ad, 'buyuk')}<input id="on-foto" type="file" accept="image/*" hidden><span>${fotolar[uye.id] ? 'Değiştir' : 'Fotoğraf ekle'}</span></label><div><div class="dev">${esc(uye.ad)}</div>${uye.yonetici ? '<span class="rozet">Yönetici</span>' : ''}${fotolar[uye.id] ? '<div><button id="on-fotosil" class="kucuk">Fotoğrafı kaldır</button></div>' : ''}${fotoMesgul ? '<p class="not">Fotoğraf yükleniyor…</p>' : ''}</div>
      <div class="eylem"><a class="dugme ana" href="#online">Online oyna</a><button id="on-cikis" class="kucuk">Çıkış yap</button></div></section>${hataKutusu(hata)}${yon}`);
  };
  const yenile = () => { if (uye?.yonetici) uyeleriGetir().then((l) => { liste = l; ciz(); }).catch(() => {}); };
  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    try {
      if (b.id === 'on-fotosil') { await fotoSil(uye.id); return; }
      if (b.id === 'on-cikis') { await cikisYap(); uye = null; bildir(); location.hash = ''; return; }
      if (b.dataset.sifirla) {
        const u = liste.find((x) => x.id === b.dataset.sifirla);
        if (!confirm(`${u.ad} için PIN sıfırlansın mı?`)) return;
        await pinSifirla(u.id); bilgi = `${u.ad} için PIN sıfırlandı.`; yenile();
      }
    } catch (err) { hata = err.message; ciz(); }
  });
  const kapat = uyeDinle(() => { ciz(); yenile(); });
  return () => { kapandi = true; kapat(); };
}

// ---------- Online: oda kur / katıl ----------

export const ONLINE_OYUNLAR = [
  { id: 'ajansensin', ad: 'Ajan Sensin' },
  { id: 'kimfarkli', ad: 'Kim Farklı?' },
  { id: 'sucortagi', ad: 'Suç Ortağı' },
  { id: 'kapis', ad: 'Kapış! (açık artırma)' },
];
const OYUN_MOTORU = { sucortagi: 'suc', kapis: 'kapis', ajansensin: 'kelime', kimfarkli: 'kelime' };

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
  let kapandi = false; let oda; let hata = ''; let kapatDinle = null; let katildi = false;
  let oyun = null; // çalışan online oyun (kelimeOyunu)
  let cagrildi = false; let cagriZaman = null; let durumOyun = null;
  const oyunuKapat = () => { oyun?.kapat(); oyun = null; };
  const ciz = () => {
    if (kapandi) return;
    if (oda && uye && oda.durum === 'oyun' && OYUN_MOTORU[oda.oyun]) {
      if (!oyun) {
        const ad = ONLINE_OYUNLAR.find((o) => o.id === oda.oyun)?.ad ?? 'Oyun';
        kok.innerHTML = `<div class="on-sayfa"><div class="oyunust"><a class="kucuk geri" href="#online">← Çık</a><h2>${esc(ad)}</h2><p class="durum">Oda ${esc(kod)}</p></div><div class="ok-oyun"></div></div>`;
        oyun = ({ suc: sucOyunu, kapis: kapisOyunu, kelime: kelimeOyunu })[OYUN_MOTORU[oda.oyun]](kok.querySelector('.ok-oyun'), kod, uye);
      }
      oyun.guncelle(oda);
      return;
    }
    oyunuKapat();
    if (!uyeYuklendi || oda === undefined) { kok.innerHTML = cerceve(`Oda ${esc(kod)}`, bekleKutusu('Odaya bağlanıyor…')); return; }
    if (!uye) { sessionStorage.setItem('garaj-sonra', `#oda/${kod}`); location.hash = '#giris'; return; }
    if (!oda) { kok.innerHTML = cerceve(`Oda ${esc(kod)}`, `<section class="kart"><p>Bu oda kapanmış ya da hiç yok.</p><a class="dugme ana" href="#online">Online'a dön</a></section>`); return; }
    const oyunBilgi = ONLINE_OYUNLAR.find((o) => o.id === oda.oyun);
    const oyuncular = Object.entries(oda.oyuncular ?? {}).sort((a, b) => a[1].katilma - b[1].katilma);
    const kurucu = oda.kurucu === uye.id;
    kok.innerHTML = cerceve(esc(oyunBilgi?.ad ?? 'Oda'), `<section class="kart on-oda">
        <div><div class="not">Oda kodu</div><div class="oda-kod">${esc(kod)}</div>
          <div class="eylem">${kurucu && oda.durum === 'lobi' ? `<button id="on-cagir" class="ana"${cagrildi ? ' disabled' : ''}>${cagrildi ? 'Çağrıldı ✓' : 'Herkesi çağır'}</button>` : ''}<button id="on-paylas"${kurucu && oda.durum === 'lobi' ? '' : ' class="ana"'}>WhatsApp'ta paylaş</button></div>
          <p class="not">Linke dokunan doğrudan bu odaya gelir. İstersen kodu da söyleyebilirsin: Online → Odaya katıl.</p></div>
      </section>
      <section class="kart"><h3>Odadakiler (${oyuncular.length})</h3>
        <ul class="on-liste">${oyuncular.map(([id, p]) => `<li>${avatarHtml(id, p.ad)}<span style="flex:1">${esc(p.ad)}${id === oda.kurucu ? ' <small class="rozet">kurucu</small>' : ''}${id === uye.id ? ' <small class="not">(sen)</small>' : ''}</span><i class="nokta ${p.cevrimici ? 'acik' : ''}" title="${p.cevrimici ? 'bağlı' : 'bağlantı yok'}"></i></li>`).join('')}</ul>
      </section>
      ${KELIME_OYUNLARI[oda.oyun] ? lobiAyarlari(oda, kurucu) : oda.oyun === 'sucortagi' ? sucLobiAyarlari(oda, kurucu) : oda.oyun === 'kapis' ? kapisLobiAyarlari(oda, kurucu) : ''}
      ${hataKutusu(hata)}
      <div class="eylem"><button id="on-ayril" class="kucuk">Odadan çık</button></div>`);
    if (kurucu && KELIME_OYUNLARI[oda.oyun]) lobiOlaylari(kok, kod, oda, uye, (m) => { hata = m; ciz(); });
    if (kurucu && oda.oyun === 'sucortagi') sucLobiOlaylari(kok, kod, oda, uye, (m) => { hata = m; ciz(); });
    if (kurucu && oda.oyun === 'kapis') kapisLobiOlaylari(kok, kod, oda, uye, (m) => { hata = m; ciz(); });
  };
  const baslat = async () => {
    if (!uye || katildi) return;
    katildi = true;
    try {
      await odayaKatil(kod, uye);
      kapatDinle = await dinle(`odalar/${kod}`, (v) => {
        oda = v;
        if ((v?.oyun ?? null) !== durumOyun) { durumOyun = v?.oyun ?? null; lobiDurum({ oda: v ? kod : null, oyun: durumOyun }); }
        ciz();
      });
      if (kapandi) kapatDinle?.();
    } catch (e) { oda = null; hata = e.message; ciz(); }
  };
  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.id === 'on-ayril') { try { await odadanCik(kod, uye.id); } catch { /* yok say */ } location.hash = '#online'; }
    if (b.id === 'on-cagir') {
      try {
        await cagriGonder(kod, uye, oda.oyun);
        cagrildi = true; ciz();
        cagriZaman = setTimeout(() => { cagrildi = false; ciz(); }, 120000);
      } catch (err) { hata = err.message || 'Çağrı gönderilemedi.'; ciz(); }
      return;
    }
    if (b.id === 'on-paylas') {
      const url = `${location.origin}${location.pathname}#oda/${kod}`;
      const ad = ONLINE_OYUNLAR.find((o) => o.id === oda?.oyun)?.ad ?? 'oyun';
      const metin = `Garaj'da ${ad} odası açtım, gel! Oda kodu: ${kod}`;
      try {
        if (navigator.share) await navigator.share({ title: 'Garaj', text: metin, url });
        else window.open(`https://wa.me/?text=${encodeURIComponent(`${metin} ${url}`)}`, '_blank', 'noopener');
      } catch { /* paylaşım iptal edildi */ }
    }
  });
  const kapat = uyeDinle(() => { ciz(); baslat(); });
  return () => { kapandi = true; kapat(); kapatDinle?.(); oyunuKapat(); cevrimiciBirak(); clearTimeout(cagriZaman); lobiDurum({ oda: null, oyun: null }); };
}
