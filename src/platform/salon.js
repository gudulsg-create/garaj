// Garaj — Oyun Salonu: coin hesabı, masa aç / katıl, süren oyunlar, coin sıralaması.
import { onlineMumkun, yaz, dinle } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, kullanilabilir, simdi, COIN_SVG } from './coin.js';
import { GUNLUK } from './coin-mantik.js';
import { MASA_OYUNLARI, SURELER, NEDEN, masaDurumu, masaOynat } from '../masa/masa-mantik.js';
import { SIMGE } from '../masa/tahta.js';
import { sohbetKur, okunmayan } from './sohbet.js';
import { KASA_SIMGE, kalanOyun } from './kasa.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n) => Math.round(n).toLocaleString('tr-TR');
const bahisYaz = (n) => (n ? `${sayi(n)} coin` : 'Coinsiz');
const sureAdi = (sn) => SURELER.find((s) => s.sn === sn)?.ad ?? `Hamle başına ${sn} sn`;
let secim = { oyun: 'satranc', bahis: 100, sure: 600 }; let sekme = 'oyna';

export function salonSayfasi(dis) {
  const kok = document.createElement('div'); const sohbetYeri = document.createElement('div'); sohbetYeri.className = 'sl-sohbet'; sohbetYeri.hidden = true; dis.append(kok, sohbetYeri); let kapatSohbet = null;
  let kapandi = false; let hata = ''; let mesgul = false; const hamle = {}; const izlenen = new Map();
  const cerceve = (ic) => `<div class="on-sayfa sl-sayfa"><div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>Oyun Salonu</h2></div>${ic}</div>`;
  const ad = (id) => esc(coinVerisi().uyeler[id]?.ad ?? id); const av = (id) => avatarHtml(id, coinVerisi().uyeler[id]?.ad ?? '?');

  /** Süren masalarımda sıra bende mi diye hamleleri izler. */
  function izle(ids) {
    for (const [id, k] of izlenen) if (!ids.includes(id)) { k.then((f) => f?.()); izlenen.delete(id); }
    for (const id of ids) if (!izlenen.has(id)) izlenen.set(id, dinle(`hamleler/${id}`, (v) => { hamle[id] = v ?? []; ciz(); }, () => {}).catch(() => null));
  }

  function ciz() {
    if (kapandi) return;
    const d = coinVerisi(); const u = aktifUye();
    if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Oyun Salonu yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('<section class="kart"><p>Coinlerin ve masaların profiline bağlı.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; }
    if (d.hata || d.salonHata) { kok.innerHTML = cerceve('<p class="hata">Salon açılamadı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor olabilir.</p>'); return; }
    if (!d.hazir) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Coinler sayılıyor…</p></section>'); return; }
    const c = d.defter.uye(u.id); const elde = kullanilabilir(u.id); const m = Object.entries(d.masalar).sort((a, b) => b[1].olusturma - a[1].olusturma);
    const acik = m.filter(([, x]) => masaDurumu(x) === 'acik'); const suren = m.filter(([, x]) => masaDurumu(x) === 'oyun'); const benim = suren.filter(([, x]) => x.kurucu === u.id || x.katilim.uye === u.id);
    const biten = m.filter(([, x]) => x.sonuc).sort((a, b) => b[1].sonuc.zaman - a[1].sonuc.zaman).slice(0, 8); izle(benim.map(([id]) => id));
    const siraBende = (id, x) => { const o = masaOynat(id, x, hamle[id]); return o.kim[o.s.sira] === u.id; };
    const satir = (id, x, sag, alt) => `<a class="sl-masa" href="#masa/${id}"><span class="sl-simge">${SIMGE[x.oyun] ?? ''}</span><span class="id-kim">${esc(MASA_OYUNLARI[x.oyun]?.ad ?? x.oyun)}<small>${alt}</small></span>${sag}</a>`;
    const sirali = Object.keys(d.uyeler).map((id) => { const x = d.defter.uye(id); return { id, top: x.bakiye + x.oyunda }; }).sort((a, b) => b.top - a.top || ad(a.id).localeCompare(ad(b.id), 'tr'));
    const rakipId = (x) => (x.kurucu === u.id ? x.katilim.uye : x.kurucu);
    const oyna = () => `
      ${benim.length ? `<h3 class="bolum">Süren oyunların</h3><section class="kart sl-liste">${benim.map(([id, x]) => satir(id, x, siraBende(id, x) ? '<em class="id-durum sira">Sıra sende</em>' : '<em class="id-durum">Rakipte</em>', `${ad(rakipId(x))} ile, ${bahisYaz(x.bahis)}`)).join('')}</section>` : ''}
      <h3 class="bolum">Kasaya karşı <span>${kalanOyun(u.id)} oyun hakkın kaldı</span></h3>
      <div class="sl-kasa">${[['slot', 'Slot'], ['rulet', 'Rulet'], ['blackjack', 'Blackjack']].map(([k, l]) => `<a href="#${k}">${KASA_SIMGE[k]}<b>${l}</b></a>`).join('')}</div>
      <h3 class="bolum">Bekleyen masalar</h3>
      <section class="kart sl-liste">${acik.length ? acik.map(([id, x]) => satir(id, x, x.kurucu === u.id ? '<em class="id-durum">Senin masan</em>' : '<em class="id-durum sira">Otur</em>', `${ad(x.kurucu)}, ${bahisYaz(x.bahis)}, ${sureAdi(x.sure).toLocaleLowerCase('tr')}`)).join('') : '<p class="not">Bekleyen masa yok. Sen aç, linki arkadaşına gönder.</p>'}</section>
      <h3 class="bolum">Masa aç</h3>
      <section class="kart sl-ac">
        <div class="sl-oyunlar" role="group" aria-label="Oyun">${Object.entries(MASA_OYUNLARI).map(([k, o]) => `<button data-oyun="${k}" aria-pressed="${secim.oyun === k}" class="${secim.oyun === k ? 'secili' : ''}">${SIMGE[k]}<span>${o.ad}</span></button>`).join('')}</div>
        <div><b id="sl-b">Ortaya kaç coin?</b><div class="sl-secenek bes" role="group" aria-labelledby="sl-b">${[0, 50, 100, 250, 500].map((n) => `<button class="kucuk ${secim.bahis === n ? 'secili' : ''}" aria-pressed="${secim.bahis === n}" data-bahis="${n}" ${n > elde ? 'disabled' : ''}>${n || 'Coinsiz'}</button>`).join('')}</div></div>
        <div><b id="sl-s">Süre</b><div class="sl-secenek" role="group" aria-labelledby="sl-s">${SURELER.map((s) => `<button class="kucuk ${secim.sure === s.sn ? 'secili' : ''}" aria-pressed="${secim.sure === s.sn}" data-sure="${s.sn}">${s.ad.replace('Hamle başına ', '')}</button>`).join('')}</div><p class="not">Hamle başına verilen süre. Süresi dolan kaybeder.</p></div>
        ${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}
        <button class="ana id-yatir" data-is="ac" ${mesgul || secim.bahis > elde ? 'disabled' : ''}>${secim.bahis ? `${sayi(secim.bahis)} coine masa aç` : 'Coinsiz masa aç'}</button>
        <p class="not">İki oyuncu da aynı coini koyar, kazanan hepsini alır. Berabere biterse herkes kendi coinini geri alır. Gerçek para yoktur, coin paraya çevrilmez.</p>
      </section>`;
    const siralama = () => `
      <h3 class="bolum">Coin sıralaması</h3>
      <section class="kart"><ol class="id-tablo">${sirali.map((s, i) => `<li><span class="id-sira">${i + 1}</span>${av(s.id)}<span class="id-kim">${ad(s.id)}${s.id === u.id ? '<small>sen</small>' : ''}</span><b>${sayi(s.top)}</b></li>`).join('')}</ol></section>
      ${biten.length ? `<h3 class="bolum">Son oyunlar</h3><section class="kart sl-liste">${biten.map(([id, x]) => satir(id, x, `<b>${x.bahis && d.defter.masa[id] ? (x.sonuc.kazanan === 'berabere' ? 'İade' : `+${sayi(x.bahis)}`) : ''}</b>`, x.sonuc.kazanan === 'berabere' ? `${ad(x.kurucu)} ve ${ad(x.katilim.uye)} berabere` : `${ad(x.sonuc.kazanan)}, ${ad(x.sonuc.kazanan === x.kurucu ? x.katilim.uye : x.kurucu)} karşısında kazandı. ${esc(NEDEN[x.sonuc.neden] ?? '')}`)).join('')}</section>` : ''}`;
    const okunmamis = sekme === 'sohbet' ? 0 : okunmayan('salon');
    sohbetYeri.hidden = sekme !== 'sohbet'; if (!kapatSohbet) kapatSohbet = sohbetKur(sohbetYeri, 'salon', { baslik: 'Salon sohbeti', hazir: ['Tavlaya kim var?', 'Satranca kim var?', 'Damaya kim var?'], gorunur: () => sekme === 'sohbet', yeni: ciz });
    kok.innerHTML = cerceve(`
      <section class="id-cuzdan"><div><span>Coinin</span><b>${sayi(c.bakiye)}</b></div><p>${c.oyunda ? `Ayrıca ${sayi(c.oyunda)} coin oyunda. ` : ''}${d.gunlukGeldi ? `Bugünkü +${GUNLUK} coinin geldi.` : `Uygulamaya girdiğin her gün +${GUNLUK} coin gelir.`}</p></section>
      <nav class="id-sekmeler">${[['oyna', 'Oyna'], ['sohbet', `Sohbet${okunmamis ? ` <em class="sl-yeni">${okunmamis}</em>` : ''}`], ['sira', 'Sıralama']].map(([k, l]) => `<button data-sekme="${k}" class="${sekme === k ? 'secili' : ''}" ${sekme === k ? 'aria-current="page"' : ''}>${l}</button>`).join('')}</nav>
      ${sekme === 'oyna' ? oyna() : sekme === 'sira' ? siralama() : ''}`);
  }

  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', '#salon'); return; }
    const b = e.target.closest('button'); if (!b || b.disabled) return; const x = b.dataset;
    if (x.sekme) { sekme = x.sekme; ciz(); if (sekme === 'sohbet') sohbetYeri.dispatchEvent(new Event('goster')); return; }
    if (x.oyun) secim.oyun = x.oyun; else if (x.bahis) secim.bahis = Number(x.bahis); else if (x.sure) secim.sure = Number(x.sure);
    if (x.is === 'ac') {
      mesgul = true; hata = ''; ciz(); const id = `${Math.floor(simdi() / 1000).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      try { await yaz(`masalar/${id}`, { oyun: secim.oyun, bahis: secim.bahis, sure: secim.sure, kurucu: aktifUye().id, olusturma: { '.sv': 'timestamp' } }); mesgul = false; location.hash = `#masa/${id}`; return; } catch (err) { hata = /permission/i.test(err.message) ? 'Masa açılamadı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : `Masa açılamadı: ${err.message}`; mesgul = false; }
    }
    const sec = Object.entries(x).map(([k, v]) => `[data-${k}="${v}"]`).join(''); ciz(); kok.querySelector(sec)?.focus({ preventScroll: true });
  });
  const k1 = coinDinle(ciz); const k2 = uyeDinle(ciz);
  return () => { kapandi = true; k1(); k2(); izle([]); kapatSohbet?.(); };
}
