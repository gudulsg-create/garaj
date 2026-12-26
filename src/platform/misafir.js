// Garaj — misafir masaları: üye olmayan biri adını yazıp linkle oynar. Coine, sohbete ve grubun verilerine dokunmaz.
import { onlineMumkun, yaz, dinle, kimlikAl } from './bulut.js';
import { aktifUye, uyeYukle } from './online.js';
import { MASA_OYUNLARI, sureleri, masaDurumu } from '../masa/masa-mantik.js';
import { SIMGE } from '../masa/tahta.js';
import { KMASA, TOPLU, SURESIZ, SURESIZ_OLUR, kmasaDurumu, oturanlar } from '../masa/kmasa-mantik.js';
import { K_SIMGE } from './kmasa-ekran.js';
import { kmasaSayfasi } from './kmasa.js';
import { masaSayfasi } from './masa.js';
import { botBaslat } from './bot.js';
import { varsayilanBot } from '../masa/bot-masa.js';
import { misafirAdi, adKutusu, adAl } from './misafir-ad.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ZAMAN = { '.sv': 'timestamp' }; const SIM = { ...SIMGE, ...K_SIMGE }; const adi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k]).ad;
let uid = null; let fark = 0; let farkKapat = null;
const ben = () => { const u = aktifUye(); return u ? { id: u.id, ad: u.ad } : uid && misafirAdi() ? { id: `m_${uid}`, ad: misafirAdi() } : null; };
async function hazirla() { await uyeYukle().catch(() => {}); uid ??= await kimlikAl(); farkKapat ??= await dinle('.info/serverTimeOffset', (v) => { fark = v ?? 0; }, () => {}); }
/** Masada oturan telefonu kaydeder; hamleyi yalnız kayıtlı telefonlar yazabilir. */
const otur = async (id) => { await yaz(`mmasa/${id}/oturan/${uid}`, true).catch(() => {}); };

const cerceve = (ic) => `<div class="on-sayfa ms-sayfa"><div class="oyunust"><a class="kucuk geri" href="#oyunlar">← Oyunlar</a><h2>Misafir</h2></div>${ic}</div>`;

/** Misafir masasını kurar ve açar; üye de linkle davet etmek için kullanır. */
export async function misafirMasaAc({ oyun, ek, sure }) {
  await hazirla(); const b = ben(); const id = `${Math.floor((Date.now() + fark) / 1000).toString(36)}${Math.random().toString(36).slice(2, 8)}`; const ortak = { oyun, bahis: 0, sure, kurucu: b.id, ad: b.ad, oturan: { [uid]: true } };
  await yaz(`mmasa/${id}`, KMASA[oyun] ? { ...ortak, ek, z: ZAMAN, oyuncu: { 0: { u: b.id, z: ZAMAN, ad: b.ad } } } : { ...ortak, olusturma: ZAMAN }); location.hash = `#misafir/${id}`;
}
/** Üye olmayanın gördüğü kurulum: adını yazar, masa açar ya da botla oynar. */
export function misafirKurulumu(kok, oyun) {
  const k = KMASA[oyun]; let kapandi = false; let hata = ''; let mesgul = false; let adDegis = false; const secim = { ek: k?.ek[0][0], sure: 120, suresiz: false };
  const cer = (ic) => `<div class="on-sayfa ms-sayfa"><div class="oyunust"><a class="kucuk geri" href="#oyunlar">← Oyunlar</a><h2>${esc(adi(oyun))}</h2></div>${ic}<p class="oy-giris">Üye misin? <a href="#giris" data-giris>Giriş yap</a></p></div>`;
  const ciz = () => {
    if (kapandi) return; if (!uid) { kok.innerHTML = cer(hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : '<section class="kart on-bekle"><span class="donen"></span><p>Bağlanılıyor…</p></section>'); return; }
    const b = ben(); if (!b || adDegis) { kok.innerHTML = cer(adKutusu('Devam et')); return; }
    kok.innerHTML = cer(`<p class="ms-kim">Merhaba <b>${esc(b.ad)}</b> <button class="kucuk" data-degis>Adı değiştir</button></p>
      <section class="kart sl-ac"><div class="sl-secili"><span class="sl-simge">${SIM[oyun]}</span><h3>${esc(adi(oyun))}</h3></div>
      ${k?.ek.length > 1 ? `<div class="sl-secenek" role="group" aria-label="Uzunluk">${k.ek.map(([x, l]) => `<button class="kucuk ${secim.ek === x ? 'secili' : ''}" aria-pressed="${secim.ek === x}" data-ek="${x}">${l}</button>`).join('')}</div>` : ''}
      ${SURESIZ_OLUR.includes(oyun) ? `<div class="sl-secenek" role="group" aria-label="Süre">${[['0', `${TOPLU[oyun] / 60} dakika`], ['1', 'Süresiz']].map(([y, l]) => `<button class="kucuk ${secim.suresiz === (y === '1') ? 'secili' : ''}" aria-pressed="${secim.suresiz === (y === '1')}" data-suresiz="${y}">${l}</button>`).join('')}</div>` : ''}
      ${TOPLU[oyun] ? '' : `<div class="sl-secenek" role="group" aria-label="Hamle süresi">${sureleri(oyun).map((x) => `<button class="kucuk ${secim.sure === x.sn ? 'secili' : ''}" aria-pressed="${secim.sure === x.sn}" data-sure="${x.sn}">${x.ad.replace('Hamle başına ', '')}</button>`).join('')}</div>`}
      ${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}<button class="ana id-yatir" data-ac ${mesgul ? 'disabled' : ''}>Masa aç, linki al</button><button class="id-yatir" data-botla ${mesgul ? 'disabled' : ''}>Botla oyna</button>
      <p class="not">Çıkan linki oynayacağın kişiye gönder. O da üye olmadan adını yazıp oturur. Coin kullanılmaz.</p></section>`);
  };
  kok.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'ms-ad') kok.querySelector('[data-ad]').click(); });
  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', `#salon/${oyun}`); return; } const t = e.target.closest('button'); if (!t || t.disabled) return; const x = t.dataset;
    if ('ad' in x) { if (adAl(kok)) { adDegis = false; ciz(); } return; } if ('degis' in x) { adDegis = true; ciz(); return; }
    if (x.ek) { secim.ek = Number(x.ek); ciz(); return; } if (x.suresiz) { secim.suresiz = x.suresiz === '1'; ciz(); return; } if (x.sure) { secim.sure = Number(x.sure); ciz(); return; }
    if ('botla' in x) { try { await botBaslat({ oyun, ek: secim.ek, bot: varsayilanBot(oyun) }, ben().ad); } catch (err) { hata = err.message; ciz(); } return; }
    if ('ac' in x) { mesgul = true; hata = ''; ciz(); try { await misafirMasaAc({ oyun, ek: secim.ek, sure: (SURESIZ_OLUR.includes(oyun) && secim.suresiz ? SURESIZ : TOPLU[oyun]) ?? secim.sure }); return; } catch (err) { hata = /permission/i.test(err.message) ? 'Masa açılamadı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : `Masa açılamadı: ${err.message}`; } mesgul = false; ciz(); }
  });
  ciz(); hazirla().then(ciz).catch(() => { hata = 'Bağlanılamadı. İnternetini kontrol edip sayfayı yenile.'; ciz(); }); return () => { kapandi = true; };
}

/** Linkle gelinen misafir masası. */
export function misafirMasasi(dis, id) {
  let kapandi = false; let masa; let ic = null; let oturdu = false; let kopuk = false; const dinleyen = new Set(); const kapat = []; const kok = document.createElement('div'); dis.append(kok);
  const veri = () => { const uyeler = {}; if (masa) { uyeler[masa.kurucu] = { ad: masa.ad }; if (masa.katilim) uyeler[masa.katilim.uye] = { ad: masa.katilim.ad }; for (const o of oturanlar(masa)) uyeler[o.u] = { ad: Object.values(masa.oyuncu).find((y) => y.u === o.u).ad }; } return { hazir: true, hata: false, kasaHata: false, salonHata: false, uyeler, masalar: { [id]: masa }, kmasalar: { [id]: masa }, defter: { uye: () => ({ bakiye: Infinity, oyunda: 0 }), masa: {} } }; };
  const ort = { aktifUye: ben, uyeDinle: () => () => {}, coinDinle: (f) => { dinleyen.add(f); f(); return () => dinleyen.delete(f); }, coinVerisi: veri, kullanilabilir: () => Infinity, simdi: () => Date.now() + fark, KOK: 'mmasa', HAMLE: 'mhamle', KART: 'm', misafir: true, imza: () => ({ ad: ben().ad }) };
  const ciz = () => {
    if (kapandi) return; if (ic) { dinleyen.forEach((f) => f()); return; } if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Misafir masaları yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (kopuk) { kok.innerHTML = cerceve('<section class="kart"><p>Bağlanılamadı. İnternetini kontrol et.</p><button class="ana" data-yeniden>Yeniden dene</button></section>'); return; }
    if (!uid || masa === undefined) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Masa açılıyor…</p></section>'); return; }
    if (!masa || masa.hata) { kok.innerHTML = cerceve(`<section class="kart"><p>Bu masa bulunamadı. Link eksik kopyalanmış olabilir.</p><a class="dugme ana" href="#oyunlar">Oyunlara dön</a></section>`); return; }
    if (!ben()) { kok.innerHTML = cerceve(`<p><b>${esc(masa.ad)}</b> seni ${esc(adi(masa.oyun))} oynamaya çağırıyor.</p>${adKutusu('Masaya geç')}`); return; }
    kok.innerHTML = ''; const yer = document.createElement('div'); kok.append(yer); ic = KMASA[masa.oyun] ? kmasaSayfasi(yer, id, ort) : masaSayfasi(yer, id, ort); if (!oturdu) { oturdu = true; if (!masa.oturan?.[uid]) otur(id); }
  };
  kok.addEventListener('keydown', (e) => { if (e.target.id === 'ms-ad' && e.key === 'Enter') kok.querySelector('[data-ad]').click(); }); kok.addEventListener('click', (e) => { if (e.target.closest('[data-yeniden]')) { baglan(); return; } const t = e.target.closest('[data-ad]'); if (t && !ic && adAl(kok)) ciz(); });
  const baglan = () => { kopuk = false; ciz(); hazirla().then(() => dinle(`mmasa/${id}`, (v) => { masa = v; ciz(); }, () => { masa ??= null; ciz(); })).then((k) => { if (kapandi) k(); else kapat.push(k); }).catch(() => { kopuk = true; ciz(); }); };
  if (onlineMumkun()) baglan(); else ciz();
  return () => { kapandi = true; ic?.(); kapat.forEach((k) => k()); };
}

/** Salondaki liste için bekleyen misafir masaları (yalnız üyeler okuyabilir). */
export function misafirMasalariDinle(f) { let k = null; let bitti = false; dinle('mmasa', (v) => f(Object.entries(v ?? {}).filter(([, m]) => (KMASA[m.oyun] ? kmasaDurumu(m) === 'acik' && oturanlar(m).length < KMASA[m.oyun].en && oturanlar(m).length : masaDurumu(m) === 'acik') && Date.now() - (m.z ?? m.olusturma) < 6 * 3600_000)), () => f([])).then((x) => { if (bitti) x(); else k = x; }).catch(() => {}); return () => { bitti = true; k?.(); }; }
export const misafirSatiri = ([id, m]) => `<a class="sl-masa" href="#misafir/${id}"><span class="sl-simge">${SIM[m.oyun] ?? ''}</span><span class="id-kim">${esc(adi(m.oyun))}<small>${esc(m.ad)} bekliyor, misafir masası, coinsiz</small></span><em class="id-durum sira">Git</em></a>`;
