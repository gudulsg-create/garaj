// Garaj — misafir masaları: üye olmayan biri adını yazıp linkle oynar. Coine, sohbete ve grubun verilerine dokunmaz.
import { onlineMumkun, yaz, dinle, kimlikAl } from './bulut.js';
import { aktifUye, uyeDinle, uyeYukle } from './online.js';
import { MASA_OYUNLARI, sureleri, masaDurumu } from '../masa/masa-mantik.js';
import { SIMGE } from '../masa/tahta.js';
import { KMASA, TOPLU, SURESIZ, SURESIZ_OLUR, kmasaDurumu, oturanlar } from '../masa/kmasa-mantik.js';
import { K_SIMGE } from './kmasa-ekran.js';
import { kmasaSayfasi } from './kmasa.js';
import { masaSayfasi } from './masa.js';
import { botBaslat } from './bot.js';
import { SALON_OYUNLARI } from './oyun-ara-mantik.js';
import { kodGecerli } from './hesap.js';
import { misafirAdi, adKutusu, adAl } from './misafir-ad.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ZAMAN = { '.sv': 'timestamp' }; const SIM = { ...SIMGE, ...K_SIMGE }; const adi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k]).ad;
/** Misafire açık oyunlar: salondakilerin hepsi. Aynı liste veritabanı kuralında da var. */
export const MISAFIR_OYUNLARI = SALON_OYUNLARI;
let uid = null; let fark = 0; let farkKapat = null;
const ben = () => { const u = aktifUye(); return u ? { id: u.id, ad: u.ad } : uid && misafirAdi() ? { id: `m_${uid}`, ad: misafirAdi() } : null; };
async function hazirla() { await uyeYukle().catch(() => {}); uid ??= await kimlikAl(); farkKapat ??= await dinle('.info/serverTimeOffset', (v) => { fark = v ?? 0; }, () => {}); }
/** Masada oturan telefonu kaydeder; hamleyi yalnız kayıtlı telefonlar yazabilir. */
const otur = async (id) => { await yaz(`mmasa/${id}/oturan/${uid}`, true).catch(() => {}); };

const cerceve = (ic) => `<div class="on-sayfa ms-sayfa"><div class="oyunust"><a class="kucuk geri" href="${aktifUye() ? '#salon' : '#'}">← ${aktifUye() ? 'Salon' : 'Garaj'}</a><h2>Misafir</h2></div>${ic}</div>`;

/** Misafir ana sayfası: oyun seç, masa aç, linki gönder. */
export function misafirSayfasi(kok) {
  let kapandi = false; let hata = ''; let mesgul = false; let secim = { oyun: 'tavla', ek: 1, sure: 120, suresiz: false }; let adDegis = false; const kapat = [];
  const ciz = () => {
    if (kapandi) return; if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Misafir masaları yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!uid) { kok.innerHTML = cerceve(hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : '<section class="kart on-bekle"><span class="donen"></span><p>Bağlanılıyor…</p></section>'); return; }
    const b = ben(); if (!b || adDegis) { kok.innerHTML = cerceve(adKutusu('Devam et')); return; } const k = KMASA[secim.oyun];
    kok.innerHTML = cerceve(`<p class="ms-kim">${aktifUye() ? `Üye olarak oynuyorsun: <b>${esc(b.ad)}</b>` : `Merhaba <b>${esc(b.ad)}</b> <button class="kucuk" data-degis>Adı değiştir</button>`}</p>
      <section class="kart sl-ac"><div class="sl-oyunlar ms-oyunlar" role="group" aria-label="Oyun">${MISAFIR_OYUNLARI.map((x) => `<button data-oyun="${x}" aria-pressed="${secim.oyun === x}" class="${secim.oyun === x ? 'secili' : ''}">${SIM[x]}<span>${adi(x)}</span></button>`).join('')}</div>
      ${k?.ek.length > 1 ? `<div class="sl-secenek" role="group" aria-label="Uzunluk">${k.ek.map(([x, l]) => `<button class="kucuk ${secim.ek === x ? 'secili' : ''}" aria-pressed="${secim.ek === x}" data-ek="${x}">${l}</button>`).join('')}</div>` : ''}
      ${SURESIZ_OLUR.includes(secim.oyun) ? `<div class="sl-secenek" role="group" aria-label="Süre">${[['0', `${TOPLU[secim.oyun] / 60} dakika`], ['1', 'Süresiz']].map(([y, l]) => `<button class="kucuk ${secim.suresiz === (y === '1') ? 'secili' : ''}" aria-pressed="${secim.suresiz === (y === '1')}" data-suresiz="${y}">${l}</button>`).join('')}</div>` : ''}
      ${TOPLU[secim.oyun] ? '' : `<div class="sl-secenek" role="group" aria-label="Hamle süresi">${sureleri(secim.oyun).map((x) => `<button class="kucuk ${secim.sure === x.sn ? 'secili' : ''}" aria-pressed="${secim.sure === x.sn}" data-sure="${x.sn}">${x.ad.replace('Hamle başına ', '')}</button>`).join('')}</div>`}
      ${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}<button class="ana id-yatir" data-ac ${mesgul ? 'disabled' : ''}>Masa aç</button><button class="id-yatir" data-botla ${mesgul ? 'disabled' : ''}>Kimse yok, botla oyna</button>
      <p class="not">Masayı aç, çıkan linki oynayacağın kişiye gönder. O da üye olmadan adını yazıp oturur. Coin kullanılmaz, kimsenin coini değişmez.</p></section>
      <section class="kart sl-ac"><b>Parti ve yarış oyunları</b><p class="not">Kapış!, Suç Ortağı, Kim Farklı?, Ajan Sensin, Kaçak Puf, Kafa Topu ve Garaj Dövüşü.</p>${aktifUye() ? '<a class="dugme ana id-yatir" href="#online">Oda kur</a><p class="not">Odadaki paylaş düğmesiyle linki gönder; üye olmayan da adını yazıp girer.</p>' : '<label for="ms-kod">Odanın kodu</label><div class="oyuncu"><input id="ms-kod" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD"><button class="ana" data-oda>Gir</button></div><p class="not">Odayı bir üye kurar. Sana link geldiyse ona dokunman yeter.</p>'}</section>`);
  };
  kok.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; if (e.target.id === 'ms-ad') kok.querySelector('[data-ad]').click(); else if (e.target.id === 'ms-kod') kok.querySelector('[data-oda]').click(); });
  kok.addEventListener('click', async (e) => {
    const t = e.target.closest('button'); if (!t || t.disabled) return; const x = t.dataset;
    if ('ad' in x) { if (adAl(kok)) { adDegis = false; ciz(); } return; } if ('oda' in x) { const g = kok.querySelector('#ms-kod'); const kod = kodGecerli(g.value); if (kod) location.hash = `#oda/${kod}`; else g.focus(); return; } if ('degis' in x) { adDegis = true; ciz(); return; }
    if (x.oyun) { secim.oyun = x.oyun; const ek = KMASA[x.oyun]?.ek; if (ek && !ek.some(([k]) => k === secim.ek)) secim.ek = ek[0][0]; if (!sureleri(x.oyun).some((s) => s.sn === secim.sure)) secim.sure = 120; ciz(); return; }
    if (x.ek) { secim.ek = Number(x.ek); ciz(); return; } if (x.suresiz) { secim.suresiz = x.suresiz === '1'; ciz(); return; } if (x.sure) { secim.sure = Number(x.sure); ciz(); return; }
    if ('botla' in x) { try { await botBaslat({ oyun: secim.oyun, ek: secim.ek, bot: 1 }, ben().ad); } catch (err) { hata = err.message; ciz(); } return; }
    if ('ac' in x) {
      mesgul = true; hata = ''; ciz(); const b = ben(); const id = `${Math.floor((Date.now() + fark) / 1000).toString(36)}${Math.random().toString(36).slice(2, 8)}`; const ortak = { oyun: secim.oyun, bahis: 0, sure: (SURESIZ_OLUR.includes(secim.oyun) && secim.suresiz ? SURESIZ : TOPLU[secim.oyun]) ?? secim.sure, kurucu: b.id, ad: b.ad, oturan: { [uid]: true } };
      try { await yaz(`mmasa/${id}`, KMASA[secim.oyun] ? { ...ortak, ek: secim.ek, z: ZAMAN, oyuncu: { 0: { u: b.id, z: ZAMAN, ad: b.ad } } } : { ...ortak, olusturma: ZAMAN }); location.hash = `#misafir/${id}`; return; } catch (err) { hata = /permission/i.test(err.message) ? 'Masa açılamadı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : `Masa açılamadı: ${err.message}`; }
      mesgul = false; ciz();
    }
  });
  ciz(); if (onlineMumkun()) hazirla().then(ciz).catch(() => { hata = 'Bağlanılamadı. İnternetini kontrol edip sayfayı yenile.'; ciz(); }); kapat.push(uyeDinle(ciz));
  return () => { kapandi = true; kapat.forEach((k) => k()); };
}

/** Linkle gelinen misafir masası. */
export function misafirMasasi(dis, id) {
  let kapandi = false; let masa; let ic = null; let oturdu = false; const dinleyen = new Set(); const kapat = []; const kok = document.createElement('div'); dis.append(kok);
  const veri = () => { const uyeler = {}; if (masa) { uyeler[masa.kurucu] = { ad: masa.ad }; if (masa.katilim) uyeler[masa.katilim.uye] = { ad: masa.katilim.ad }; for (const o of oturanlar(masa)) uyeler[o.u] = { ad: Object.values(masa.oyuncu).find((y) => y.u === o.u).ad }; } return { hazir: true, hata: false, kasaHata: false, salonHata: false, uyeler, masalar: { [id]: masa }, kmasalar: { [id]: masa }, defter: { uye: () => ({ bakiye: Infinity, oyunda: 0 }), masa: {} } }; };
  const ort = { aktifUye: ben, uyeDinle: () => () => {}, coinDinle: (f) => { dinleyen.add(f); f(); return () => dinleyen.delete(f); }, coinVerisi: veri, kullanilabilir: () => Infinity, simdi: () => Date.now() + fark, KOK: 'mmasa', HAMLE: 'mhamle', KART: 'm', misafir: true, imza: () => ({ ad: ben().ad }) };
  const ciz = () => {
    if (kapandi) return; if (ic) { dinleyen.forEach((f) => f()); return; } if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Misafir masaları yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!uid || masa === undefined) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Masa açılıyor…</p></section>'); return; }
    if (!masa || masa.hata) { kok.innerHTML = cerceve(`<section class="kart"><p>Bu masa bulunamadı. Link eksik kopyalanmış olabilir.</p><a class="dugme ana" href="#misafir">Yeni masa aç</a></section>`); return; }
    if (!ben()) { kok.innerHTML = cerceve(`<p><b>${esc(masa.ad)}</b> seni ${esc(adi(masa.oyun))} oynamaya çağırıyor.</p>${adKutusu('Masaya geç')}`); return; }
    kok.innerHTML = ''; const yer = document.createElement('div'); kok.append(yer); ic = KMASA[masa.oyun] ? kmasaSayfasi(yer, id, ort) : masaSayfasi(yer, id, ort); if (!oturdu) { oturdu = true; if (!masa.oturan?.[uid]) otur(id); }
  };
  kok.addEventListener('keydown', (e) => { if (e.target.id === 'ms-ad' && e.key === 'Enter') kok.querySelector('[data-ad]').click(); }); kok.addEventListener('click', (e) => { const t = e.target.closest('[data-ad]'); if (t && !ic && adAl(kok)) ciz(); });
  ciz(); if (onlineMumkun()) hazirla().then(() => dinle(`mmasa/${id}`, (v) => { masa = v; ciz(); }, () => { masa ??= null; ciz(); })).then((k) => { if (kapandi) k(); else kapat.push(k); }).catch(() => { masa = null; uid ??= ''; ciz(); });
  return () => { kapandi = true; ic?.(); kapat.forEach((k) => k()); };
}

/** Salondaki liste için bekleyen misafir masaları (yalnız üyeler okuyabilir). */
export function misafirMasalariDinle(f) { let k = null; let bitti = false; dinle('mmasa', (v) => f(Object.entries(v ?? {}).filter(([, m]) => (KMASA[m.oyun] ? kmasaDurumu(m) === 'acik' && oturanlar(m).length < KMASA[m.oyun].en && oturanlar(m).length : masaDurumu(m) === 'acik') && Date.now() - (m.z ?? m.olusturma) < 6 * 3600_000)), () => f([])).then((x) => { if (bitti) x(); else k = x; }).catch(() => {}); return () => { bitti = true; k?.(); }; }
export const misafirSatiri = ([id, m]) => `<a class="sl-masa" href="#misafir/${id}"><span class="sl-simge">${SIM[m.oyun] ?? ''}</span><span class="id-kim">${esc(adi(m.oyun))}<small>${esc(m.ad)} bekliyor, misafir masası, coinsiz</small></span><em class="id-durum sira">Git</em></a>`;
