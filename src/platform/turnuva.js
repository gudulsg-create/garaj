// Garaj — günlük turnuva: kayıt, eleme ağacı, maç saati ve rakip duyurusu, maça tek dokunuşla girme.
import { baslikKur, marsCal } from './toren.js';
import { onlineMumkun, yaz, sil } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, simdi, baglantiHatasi, kullanilabilir } from './coin.js';
import { SAMPIYON, ucret, tabanOdul, odul, EN_AZ_KISI, AYAR, GUN_AYAR, gunluk, oyunlari, baslama, kapanis, bitisi, kayitTurnuvasi, gunlukKayit, sonTurnuva, katilanlar, agac, turnuvaMaclari, maclarim, siradakiMacim, girilir, masaKimligi, turAdi, oduller } from './turnuva-mantik.js';
import { KMASA } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI } from '../masa/masa-mantik.js';
import { SIMGE } from '../masa/tahta.js';
import { K_SIMGE } from './kmasa-ekran.js';
import { oturIste } from './devam.js';
import { simge3, simgeResmi, simgeCanlandir } from './simge-uc.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ZAMAN = { '.sv': 'timestamp' }; const SIM = { ...SIMGE, ...K_SIMGE }; const BOLGE = { timeZone: 'Europe/Istanbul' };
export const turnuvaOyunAdi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k]).ad;
const tarih = (t, ek = {}) => new Date(t).toLocaleString('tr-TR', { weekday: 'long', hour: '2-digit', minute: '2-digit', ...BOLGE, ...ek }); const gunAy = { day: 'numeric', month: 'long' };
const saat = (t) => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', ...BOLGE }).replace(':', '.');
/** "22.30’da", "21.00’de": saatin okunuşuna uyan ek. */
export const saatte = (t) => { const y = saat(t); const [sa, dk] = y.split('.').map(Number); const n = dk || sa; return `${y}’${n % 10 ? ['', 'de', 'de', 'te', 'te', 'te', 'da', 'de', 'de', 'da'][n % 10] : { 0: 'da', 10: 'da', 20: 'de', 30: 'da', 40: 'ta', 50: 'de' }[n]}`; };
const gunNo = (t) => Math.floor((t + 3 * 3600_000) / 86400_000); const gunAdi = (z, t) => ['Bugün', 'Yarın'][gunNo(z) - gunNo(t)] ?? new Date(z).toLocaleDateString('tr-TR', { weekday: 'long', ...BOLGE });
const kalan = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); const g = Math.floor(s / 86400); const sa = Math.floor((s % 86400) / 3600); const dk = Math.floor((s % 3600) / 60); return g ? `${g} gün ${sa} saat` : sa ? `${sa} saat ${dk} dakika` : `${dk} dakika`; };
/** Geri sayım: 1:05:09 ya da 4:09. */
const sayac = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); const iki = (n) => String(n).padStart(2, '0'); return s >= 3600 ? `${Math.floor(s / 3600)}:${iki(Math.floor((s % 3600) / 60))}:${iki(s % 60)}` : `${Math.floor(s / 60)}:${iki(s % 60)}`; };
const adi = (u) => coinVerisi().uyeler[u]?.ad ?? u; const ilkAd = (u) => esc(adi(u)).split(' ')[0]; const av = (u) => avatarHtml(u, coinVerisi().uyeler[u]?.ad ?? '?');
const KUPA_CIZIM = '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#141210" stroke-width="3" stroke-linejoin="round"><path d="M18 14H8c0 10 4 15 12 16M46 14h10c0 10-4 15-12 16" fill="none"/><path d="M18 9h28v14c0 10-6 17-14 17s-14-7-14-17z" fill="#ffd23f"/><path d="M28 40h8v8h-8z" fill="#ffd23f"/><path d="M20 48h24v8H20z" fill="#e5352b"/></g></svg>';
const resim = (k, sinif) => { const u = simgeResmi(k); return `<span class="${sinif}" aria-hidden="true">${u ? `<img src="${u}" alt="">` : KUPA_CIZIM}</span>`; };
/** Kadro yazısı gibi isim: ad küçük, soyad büyük. */
export const isimlik = (ad) => { const l = String(ad ?? '').trim().split(/\s+/); return l.length > 1 ? `<small>${esc(l.slice(0, -1).join(' '))}</small><b>${esc(l.at(-1))}</b>` : `<b>${esc(l[0])}</b>`; };
const benimMacim = (t = simdi()) => { const d = coinVerisi(); const u = aktifUye(); return u && d.hazir ? siradakiMacim(u.id, d.turnuva, d.masalar, d.kmasalar, t) : null; };

/** Maçın masasına götürür ve oturtur. Masanın kimliği iki telefonda aynıdır: ilk giren kurar, ikincisi oturur, oyun kendiliğinden başlar. */
export async function macaGir({ no, oyun, m }) {
  const d = coinVerisi(); const u = aktifUye(); const a = (gunluk(no) ? GUN_AYAR : AYAR)[oyun]; const id = masaKimligi(m, d.masalar, d.kmasalar);
  if (d.kmasalar[id]) oturIste(id); else try { await yaz(`kmasa/${id}`, { oyun, sure: a.sure, kurucu: u.id, tur: m.ad, izin: { 0: m.a, 1: m.b }, bahis: 1, ek: a.ek, z: ZAMAN, oyuncu: { 0: { u: u.id, z: ZAMAN } } }); } catch (e) { for (let i = 0; i < 20 && !coinVerisi().kmasalar[id]; i++) await new Promise((r) => { setTimeout(r, 150); }); if (!coinVerisi().kmasalar[id]) throw e; oturIste(id); } // bahis 1 yalnız kazananı kayda geçirmek içindir, turnuva masaları coin defterine girmez
  location.hash = `#oyun/${id}`;
}
const rakipYazi = (x) => (x.rakip ? `Rakibin ${ilkAd(x.rakip)}` : x.adaylar.length === 2 ? `Rakibin ${ilkAd(x.adaylar[0])} – ${ilkAd(x.adaylar[1])} maçından gelecek` : 'Rakibin önceki turdan gelecek');
const karsi = (x) => `<div class="tr-vs"><span>${av(aktifUye().id)}<b>Sen</b></span><em>VS</em><span>${x.rakip ? `${av(x.rakip)}<b>${ilkAd(x.rakip)}</b>` : `<span class="avatar">?</span><b>${x.adaylar.length === 2 ? `${ilkAd(x.adaylar[0])} ya da ${ilkAd(x.adaylar[1])}` : 'Belli olacak'}</b>`}</span></div>`;
/** Maçın durumu: [başlık, geri sayım hedefi, geri sayımın anlamı]. */
function macDurumu(x, t) { const { m } = x; if (m.suruyor) return ['Maçın sürüyor', null, '']; if (!girilir(m, t) || !x.rakip) return [`Maçın ${t < m.acilis ? `${gunAdi(m.acilis, t).toLocaleLowerCase('tr')} ${saatte(m.acilis)}` : 'birazdan'}`, t < m.acilis ? m.acilis : null, 'başlamasına']; return [m.tekrar ? 'Berabere bitti, yeniden oynuyorsunuz' : 'Maçın başladı', m.gelme, 'içinde gir, yoksa elenirsin']; }
const sayacHtml = (h, t, ek = '') => (h ? `<strong class="tr-sayac" data-bitis="${h}">${sayac(h - t)}</strong>${ek}` : '');

export function turnuvaSayfasi(kok) {
  let kapandi = false; let hata = ''; let mesgul = false; const ad = (u) => esc(adi(u)); const acikMasa = (m) => (m.masa ? `#oyun/${m.masa}` : null);
  kok.innerHTML = `<div class="on-sayfa tr-sayfa"><div class="oyunust"><a class="kucuk geri" href="#salon">← Salon</a><button class="tr-ses" aria-label="Sesleri kapat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/><path d="m16 9 6 6m0-6-6 6"/></svg></button></div><div class="cl-bas"><i class="tr-isik" aria-hidden="true"></i><button class="tr-cal" aria-label="Marşı çal"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v18l15-9z"/><path d="M5 5h14v14H5z"/></svg></button>${simge3('sampiyonlar', KUPA_CIZIM, 'surekli')}<h2>Garaj<span>Şampiyonlar Ligi</span></h2></div><div class="cl-ic"></div></div>`;
  const toren = baslikKur(kok); const ic = kok.querySelector('.cl-ic'); const simgeKapat = simgeCanlandir(kok);
  const oyuncu = (u, m) => (u ? `<div class="cl-kisi ${m.kazanan ? (m.kazanan === u ? 'kazandi' : 'elendi') : ''}">${av(u)}<span>${isimlik(adi(u))}</span></div>` : '<div class="cl-kisi bos"><span class="avatar">?</span><span><b>Belli değil</b></span></div>');
  const kadro = (l) => `<ul class="cl-kadro">${l.map((u) => `<li>${av(u)}<span>${isimlik(adi(u))}</span></li>`).join('')}</ul>`;
  const agacHtml = (no, oyun, maclar, t) => {
    const d = coinVerisi(); const a = agac(no, oyun, d.turnuva, maclar, t); const bas = `<h3 class="tr-baslik"><span class="sl-simge">${SIM[oyun]}</span>${turnuvaOyunAdi(oyun)}</h3>`; if (a.iptal) return `<section class="kart">${bas}<p>En az ${EN_AZ_KISI} kişi kaydolmadığı için oynanmadı. Giriş coinleri geri verildi.</p></section>`; if (a.sampiyon) toren.kutla(no, oyun);
    const R = a.turlar.length; const b = aktifUye()?.id;
    return `<section class="kart tr-agac">${bas}${a.sampiyon ? `<div class="cl-sampiyon">${resim('sampiyonkupa', 'cl-kupa')}${av(a.sampiyon.u)}<span>${isimlik(adi(a.sampiyon.u))}</span><p>Şampiyon, ${odul(no, oyun, d.turnuva)} coin kazandı</p></div>` : ''}${a.turlar.map((l, r) => `<div class="cl-tur ${r === R - 1 ? 'cl-final' : ''}">${r === R - 1 && !a.sampiyon ? resim('sampiyonkupa', 'cl-kupa') : ''}<h4>${turAdi(r, R)}<small>${gunluk(no) ? saat(Math.min(...l.map((m) => m.acilis ?? Infinity).filter(Number.isFinite), l[0].son)) : `${tarih(l[0].son, gunAy)} bitiyor`}</small></h4>${l.filter((m) => m.neden !== 'bay').map((m) => `<div class="cl-mac ${m.a === b || m.b === b ? 'ben' : ''}">${oyuncu(m.a, m)}<i aria-hidden="true">${m.kazanan ? '★' : 'VS'}</i>${oyuncu(m.b, m)}<small>${m.kazanan ? { mac: '', gelmedi: 'Rakibi maça gelmedi', kura: 'Maç tamamlanmadı, kura çekildi' }[m.neden] : m.suruyor ? 'Oynanıyor' : ''}</small>${m.suruyor && !m.kazanan && m.a !== b && m.b !== b ? `<a class="kucuk dugme" href="${acikMasa(m)}">İzle</a>` : ''}</div>`).join('')}${r === 0 && l.some((m) => m.neden === 'bay') ? `<p class="cl-not">Kurayla maçsız geçenler</p>${kadro(l.filter((m) => m.neden === 'bay').map((m) => m.a))}` : ''}</div>`).join('')}</section>`;
  };
  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); if (!onlineMumkun()) { ic.innerHTML = ('<section class="kart"><p>Turnuva yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { ic.innerHTML = ('<section class="kart"><p>Turnuvaya katılmak için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; } if (d.hata || d.salonHata || d.kasaHata) { ic.innerHTML = (baglantiHatasi('Turnuva açılamadı')); return; } if (!d.hazir) { ic.innerHTML = ('<section class="kart on-bekle"><span class="donen"></span><p>Turnuva hazırlanıyor…</p></section>'); return; }
    const t = simdi(); const kn = kayitTurnuvasi(t); const sn = sonTurnuva(t); const maclar = turnuvaMaclari(d.masalar, d.kmasalar); const x = benimMacim(t); const eskiMac = maclarim(u.id, d.turnuva, d.masalar, d.kmasalar, t).filter((y) => !gunluk(y.no)); const para = kullanilabilir(u.id); const eski = oduller(d.turnuva, d.masalar, d.kmasalar, t).sort((a, b) => b.z - a.z);
    const o = oyunlari(kn)[0]; const l = katilanlar(kn, o, d.turnuva); const ben = l.includes(u.id); const gosterilen = [...(gunluk(sn) ? [sn] : []), ...(t < bitisi(1) ? [1] : [])].filter((n) => Object.keys(d.turnuva[n] ?? {}).length); const gun = gunAdi(baslama(kn), t);
    ic.innerHTML = (`${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}
      ${x ? `<section class="kart tr-benim"><h3>${turnuvaOyunAdi(x.oyun)}, ${turAdi(x.r, x.R).toLocaleLowerCase('tr')}</h3>${karsi(x)}<p class="tr-an"><b>${macDurumu(x, t)[0]}</b>${sayacHtml(macDurumu(x, t)[1], t, ` ${macDurumu(x, t)[2]}${t < x.m.acilis ? ' kaldı' : ''}`)}</p>${x.rakip ? `<button class="ana" data-gir ${mesgul || !girilir(x.m, t) ? 'disabled' : ''}>${x.m.suruyor ? 'Maça dön' : girilir(x.m, t) ? 'Maça gir' : `${saatte(x.m.acilis)} açılacak`}</button>` : ''}<p class="not">Davet yok: saatinde ikiniz de “Maça gir”e basın, oyun kendiliğinden başlar.</p></section>` : ''}
      ${eskiMac.map(({ oyun, r, m, R }, i) => `<section class="kart tr-benim"><h3>Haftalık turnuvadan maçın var: ${turnuvaOyunAdi(oyun)}</h3><p>${turAdi(r, R)}. Rakibin <b>${ad(m.a === u.id ? m.b : m.a)}</b>. Son tarih ${tarih(m.son, gunAy)}, ${kalan(m.son - t)} kaldı.</p><button class="ana" data-mac="${i}" ${mesgul ? 'disabled' : ''}>${m.masa ? (m.suruyor ? 'Maça dön' : 'Masaya git') : 'Maça başla'}</button></section>`).join('')}
      <section class="kart tr-kayit"><div class="tr-bugun"><span class="sl-simge">${SIM[o]}</span><div><small>${gun} ${saat(baslama(kn))} – ${saat(bitisi(kn))}</small><h3>${turnuvaOyunAdi(o)} turnuvası</h3><p>${GUN_AYAR[o].not}. Şampiyona şu an <b>${odul(kn, o, d.turnuva)} coin</b>.</p></div></div>
        <ol class="tr-adim">${kapanis(kn) === baslama(kn) ? `<li><b>${saat(baslama(kn))}</b> Kayıt kapanır, rakibin belli olur ve ilk tur hemen başlar</li>` : `<li><b>${saat(kapanis(kn))}</b> Kayıt kapanır, rakibin ve saatin belli olur</li><li><b>${saat(baslama(kn))}</b> İlk tur başlar</li>`}<li><b>${saat(bitisi(kn))}</b> Şampiyon belli; uzayan maç bitene kadar beklenir</li></ol>
        <button data-kayit="${o}" class="${ben ? '' : 'ana'}" ${mesgul || (!ben && para < ucret(t, kn)) ? 'disabled' : ''}>${ben ? 'Kaydımı sil' : para < ucret(t, kn) ? `Coin yetmiyor, giriş ${ucret(t, kn)} coin` : ucret(t, kn) ? `Katıl, ${ucret(t, kn)} coin` : 'Ücretsiz katıl'}</button>${!ben && para < ucret(t, kn) ? `<p class="tr-eksik">Oynanabilir coinin <b>${Math.max(0, para).toLocaleString('tr-TR')}</b>, katılmak için <b>${(ucret(t, kn) - Math.max(0, para)).toLocaleString('tr-TR')}</b> coin daha gerekiyor.</p>` : ''}
        <p>${ben ? '<b>Kayıtlısın.</b> ' : ''}${l.length ? `${l.length} kişi katıldı.` : 'Daha kimse katılmadı.'}${l.length < EN_AZ_KISI ? ` En az ${EN_AZ_KISI} kişi gerekiyor.` : ''} Kayıt için ${kalan(kapanis(kn) - t)} kaldı.</p>${l.length ? kadro(l) : ''}</section>
      ${gosterilen.map((n) => `<h3 class="bolum">${gunluk(n) ? `${gunAdi(baslama(n), t) === 'Bugün' ? 'Bugünün' : 'Son'} turnuva${gunAdi(baslama(n), t) === 'Bugün' ? 'sı' : ''}` : 'Süren haftalık turnuva'}</h3>${oyunlari(n).map((y) => agacHtml(n, y, maclar, t)).join('')}`).join('')}
      <h3 class="bolum">Sıradaki günler</h3><section class="kart"><ul class="tr-takvim">${[0, 1, 2, 3, 4].map((i) => gunlukKayit(t) + i).filter((n) => n !== kn).slice(0, 4).map((n) => { const y = oyunlari(n)[0]; return `<li><span class="sl-simge">${SIM[y]}</span><b>${turnuvaOyunAdi(y)}</b><small>${gunAdi(baslama(n), t)} ${saat(baslama(n))}</small></li>`; }).join('')}</ul></section>
      ${eski.length ? `<h3 class="bolum">Şampiyonlar</h3><section class="kart"><ol class="id-tablo">${eski.slice(0, 12).map((y) => `<li>${av(y.u)}<span class="id-kim">${ad(y.u)}<small>${turnuvaOyunAdi(y.oyun)}, ${tarih(y.z, { weekday: undefined, hour: undefined, minute: undefined, ...gunAy })}</small></span><b>+${y.n}</b></li>`).join('')}</ol></section>` : ''}
      <p class="not">Her gün tek oyun, 21.00–22.00 arası. Giriş ${ucret(t)} coin; şampiyon ${SAMPIYON} coin ile girişlerin tamamını alır. Kaybeden elenir. Maç saatinden sonra 5 dakika içinde girmeyen elenir, ikisi de girmezse kura çekilir. Berabere biten maç hemen yeniden oynanır. Turdaki bütün maçlar bitince sonraki tur beklemeden açılır. Maçtan yanlışlıkla çıkan “Maça dön” ile dönebilir; hamle süresi bitince 90 saniye daha beklenir. Süresi uzayan maç kesilmez. ${EN_AZ_KISI} kişi toplanmazsa girişler geri verilir.</p>`);
  }
  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', '#turnuva'); return; } const b = e.target.closest('button'); if (!b || b.disabled) return; const d = coinVerisi(); const u = aktifUye(); const t = simdi(); if (b.dataset.kayit == null && b.dataset.mac == null && b.dataset.gir == null) return;
    mesgul = true; hata = ''; ciz();
    try { if (b.dataset.kayit) { const n = kayitTurnuvasi(t); const y = `turnuva/${n}/${b.dataset.kayit}/${u.id}`; if (katilanlar(n, b.dataset.kayit, d.turnuva).includes(u.id)) await sil(y); else await yaz(y, { z: ZAMAN, b: kapanis(n) }); } else await macaGir(b.dataset.gir != null ? benimMacim(t) : maclarim(u.id, d.turnuva, d.masalar, d.kmasalar, t).filter((y) => !gunluk(y.no))[Number(b.dataset.mac)]); } catch (err) { hata = /permission/i.test(err.message) ? 'Kaydedilmedi. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : `Kaydedilmedi: ${err.message}`; }
    mesgul = false; ciz();
  });
  const k = [coinDinle(ciz), uyeDinle(ciz)]; let onceki = ''; const tik = setInterval(() => { const t = simdi(); const x = benimMacim(t); const h = `${kayitTurnuvasi(t)}|${Math.floor(t / 30_000)}|${x?.m.ad}|${x && macDurumu(x, t)[0]}`; if (h !== onceki) { onceki = h; ciz(); } }, 1000); return () => { kapandi = true; clearInterval(tik); toren.kapat(); simgeKapat(); k.forEach((f) => f()); };
}
/** Ana sayfa ve salondaki turnuva kutusu: maçın varsa rakibin ve saati, yoksa günün oyunu ve kaydı. */
export function turnuvaKutusu(u, t) {
  const d = coinVerisi(); const x = benimMacim(t); const kn = kayitTurnuvasi(t); const o = oyunlari(kn)[0]; const l = katilanlar(kn, o, d.turnuva); const sn = sonTurnuva(t); const yeni = kn > 900 && !l.includes(u); const suren = !yeni && gunluk(sn) && t < bitisi(sn) && katilanlar(sn, oyunlari(sn)[0], d.turnuva).length >= EN_AZ_KISI;
  if (x) { const [b, h] = macDurumu(x, t); return `<a class="tr-kutu sira" href="#turnuva"><span class="tr-kutu-av">${x.rakip ? av(x.rakip) : resim('sampiyonlar', 'tr-amblem')}</span><span><b>${b}</b><small>${turnuvaOyunAdi(x.oyun)}, ${turAdi(x.r, x.R).toLocaleLowerCase('tr')}. ${rakipYazi(x)}.</small></span><em>${h ? sayacHtml(h, t) : 'Git'}</em></a>`; }
  return `<a class="tr-kutu" href="#turnuva">${resim('sampiyonlar', 'tr-amblem')}<span><b>${suren ? `${turnuvaOyunAdi(oyunlari(sn)[0])} turnuvası sürüyor` : `${gunAdi(baslama(kn), t)} ${saat(baslama(kn))}: ${turnuvaOyunAdi(o)} turnuvası`}</b><small>${suren ? 'Eşleşmelere bak.' : l.includes(u) ? `Kayıtlısın. Rakibin ${saatte(kapanis(kn))} belli olacak.` : `${ucret(t, kn) ? `Giriş ${ucret(t, kn)} coin` : `Giriş ücretsiz, şampiyona ${tabanOdul(kn)} coin`}. ${l.length ? `${l.length} kişi katıldı. ` : ''}Kayıt ${saatte(kapanis(kn))} kapanıyor.`}</small></span><em>${suren ? 'Bak' : l.includes(u) ? 'Kayıtlı' : 'Katıl'}</em></a>`;
}
/** Üstteki şerit ve duyuru: rakibin belli olunca bir kez, maç saati gelince bir kez ekrana gelir. */
export function turnuvaDuyurusu(el) {
  let son = ''; let kapat = null; const gorulen = (k) => { try { if (localStorage.getItem('garaj-turnuva-duyuru')?.split(',').includes(k)) return true; localStorage.setItem('garaj-turnuva-duyuru', [...(localStorage.getItem('garaj-turnuva-duyuru') ?? '').split(',').filter(Boolean).slice(-12), k].join(',')); } catch { /* gizli sekme */ } return false; };
  const gir = async (x, b) => { b.disabled = true; try { await macaGir(x); } catch { b.disabled = false; b.textContent = 'Girilemedi, tekrar dene'; } };
  const duyur = (x, t) => {
    kapat?.(); const basladi = girilir(x.m, t); const k = document.createElement('dialog'); k.className = 'tr-duyuru'; k.innerHTML = `<h3>${basladi ? (x.m.tekrar ? 'Berabere! Yeniden' : 'Maçın başladı') : 'Rakibin belli oldu'}</h3><p>${turnuvaOyunAdi(x.oyun)}, ${turAdi(x.r, x.R).toLocaleLowerCase('tr')}</p>${karsi(x)}<p class="tr-an">${basladi ? '' : `<b>${gunAdi(x.m.acilis, t)} ${saat(x.m.acilis)}</b>`}${sayacHtml(basladi ? x.m.gelme : x.m.acilis, t, basladi ? ' içinde gir, yoksa elenirsin' : ' kaldı')}</p>${basladi ? '<button class="ana" data-d="gir">Maça gir</button>' : ''}<button data-d="kapat">${basladi ? 'Sonra' : 'Tamam'}</button>`;
    let dur; const bit = () => { dur?.(); k.remove(); if (kapat === bit) kapat = null; }; kapat = bit; k.addEventListener('close', bit); k.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (!b) return; if (b.dataset.d === 'gir') gir(benimMacim() ?? x, b).then(() => { if (location.hash.startsWith('#oyun/')) bit(); }); else bit(); }); document.body.append(k); k.showModal(); if (basladi) dur = marsCal('giris');
  };
  const ciz = () => {
    const t = simdi(); for (const e of document.querySelectorAll('.tr-sayac')) e.textContent = sayac(Number(e.dataset.bitis) - t); const x = onlineMumkun() ? benimMacim(t) : null; const h = location.hash; const [sayfa] = h.slice(1).split('/'); const macta = x?.m.masa && h === `#oyun/${x.m.masa}`;
    if (!x || macta) { if (son) { son = ''; el.innerHTML = ''; } kapat?.(); return; }
    const acik = girilir(x.m, t) && x.rakip; const oyunda = ['oyun', 'masa', 'oda'].includes(sayfa); const kapida = document.body.classList.contains('kapida');
    const yeni = `${x.m.ad}|${acik}|${x.m.suruyor}|${x.m.tekrar}|${x.rakip}|${sayfa === 'turnuva'}`; if (yeni !== son) { son = yeni; const [b, hd] = macDurumu(x, t); el.innerHTML = sayfa === 'turnuva' ? '' : `<div class="tr-bant ${acik ? 'acik' : ''}"><a href="#turnuva"><b>${b}</b><small>${rakipYazi(x)}</small></a>${sayacHtml(hd, t)}${acik ? `<button data-bant>${x.m.suruyor ? 'Maça dön' : 'Maça gir'}</button>` : ''}</div>`; if (kapat && acik) kapat(); }
    if (kapida || document.visibilityState !== 'visible' || kapat || x.m.suruyor || !x.rakip) return;
    if (acik ? !oyunda && !gorulen(`${x.m.ad}s${x.m.gelme}`) : ['', 'salon', 'turnuva'].includes(sayfa) && !gorulen(x.m.ad)) duyur(x, t);
  };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-bant]'); const x = b && benimMacim(); if (x) gir(x, b); }); ciz(); setInterval(ciz, 1000); coinDinle(ciz); window.addEventListener('hashchange', ciz);
}
