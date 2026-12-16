// Garaj — haftalık turnuva sayfası: kayıt, eleme ağacı, maçını başlatma.
import { onlineMumkun, yaz, sil } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, simdi, baglantiHatasi, kullanilabilir } from './coin.js';
import { SAMPIYON, GIRIS, odul, EN_AZ_KISI, AYAR, IKI_KISILIK, oyunlari, baslama, bitisi, kayitTurnuvasi, sonTurnuva, katilanlar, agac, turnuvaMaclari, maclarim, turAdi, oduller } from './turnuva-mantik.js';
import { KMASA } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI } from '../masa/masa-mantik.js';
import { SIMGE } from '../masa/tahta.js';
import { K_SIMGE } from './kmasa-ekran.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ZAMAN = { '.sv': 'timestamp' }; const SIM = { ...SIMGE, ...K_SIMGE };
export const turnuvaOyunAdi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k]).ad;
const tarih = (t, ek = {}) => new Date(t).toLocaleString('tr-TR', { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul', ...ek }); const gunAy = { day: 'numeric', month: 'long' };
const kalan = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); const g = Math.floor(s / 86400); const sa = Math.floor((s % 86400) / 3600); const dk = Math.floor((s % 3600) / 60); return g ? `${g} gün ${sa} saat` : sa ? `${sa} saat ${dk} dakika` : `${dk} dakika`; };
const acikMasa = (m) => (m.masa ? `#${coinVerisi().masalar[m.masa] ? 'masa' : 'oyun'}/${m.masa}` : null);

/** Maçın masasına gider; masa yoksa açar. İki rakip aynı anda açarsa ikisi de en yeni açık masaya yönelir. */
export async function maciBaslat({ oyun, m }) {
  const var_ = acikMasa(m); if (var_) { location.hash = var_; return; } const u = aktifUye(); const a = AYAR[oyun]; const id = `${Math.floor(simdi() / 1000).toString(36)}${Math.random().toString(36).slice(2, 6)}`; const ortak = { oyun, sure: a.sure, kurucu: u.id, tur: m.ad, izin: { 0: m.a, 1: m.b } };
  if (IKI_KISILIK.includes(oyun)) { await yaz(`masalar/${id}`, { ...ortak, bahis: 0, olusturma: ZAMAN }); location.hash = `#masa/${id}`; } else { await yaz(`kmasa/${id}`, { ...ortak, bahis: 1, ek: a.ek, z: ZAMAN, oyuncu: { 0: { u: u.id, z: ZAMAN } } }); location.hash = `#oyun/${id}`; } // bahis 1 yalnız kazananı kayda geçirmek içindir, turnuva masaları coin defterine girmez
}

export function turnuvaSayfasi(kok) {
  let kapandi = false; let hata = ''; let mesgul = false; const ad = (u) => esc(coinVerisi().uyeler[u]?.ad ?? u); const av = (u) => avatarHtml(u, coinVerisi().uyeler[u]?.ad ?? '?');
  const cerceve = (ic) => `<div class="on-sayfa tr-sayfa"><div class="oyunust"><a class="kucuk geri" href="#salon">← Salon</a><h2>Turnuva</h2></div>${ic}</div>`;
  const oyuncu = (u, m) => (u ? `<span class="${m.kazanan ? (m.kazanan === u ? 'kazandi' : 'elendi') : ''}">${av(u)}${ad(u)}</span>` : '<span class="bos">Belli değil</span>');
  const agacHtml = (no, oyun, maclar, t) => {
    const d = coinVerisi(); const a = agac(no, oyun, d.turnuva, maclar, t); const bas = `<h3 class="tr-baslik"><span class="sl-simge">${SIM[oyun]}</span>${turnuvaOyunAdi(oyun)}</h3>`; if (a.iptal) return `<section class="kart">${bas}<p>En az ${EN_AZ_KISI} kişi kaydolmadığı için bu hafta oynanmıyor. Giriş coinleri geri verildi.</p></section>`; const R = a.turlar.length; const b = aktifUye()?.id;
    return `<section class="kart tr-agac">${bas}${a.sampiyon ? `<p class="tr-sampiyon">${av(a.sampiyon.u)}<span><b>${ad(a.sampiyon.u)}</b> şampiyon oldu, ${odul(a.kisi.length)} coin kazandı.</span></p>` : ''}${a.turlar.map((l, r) => `<div class="tr-tur"><h4>${turAdi(r, R)}<small>${tarih(l[0].son, gunAy)} bitiyor</small></h4>${l.filter((m) => m.neden !== 'bay').map((m) => `<div class="tr-mac ${m.a === b || m.b === b ? 'ben' : ''}">${oyuncu(m.a, m)}${oyuncu(m.b, m)}<small>${m.kazanan ? { mac: '', gelmedi: 'Rakibi masaya gelmedi', kura: 'Maç oynanmadı, kura çekildi' }[m.neden] : m.suruyor ? 'Oynanıyor' : ''}</small>${m.suruyor && !m.kazanan && m.a !== b && m.b !== b ? `<a class="kucuk dugme" href="${acikMasa(m)}">İzle</a>` : ''}</div>`).join('')}${r === 0 && l.some((m) => m.neden === 'bay') ? `<p class="not">Kurayla maçsız geçenler: ${l.filter((m) => m.neden === 'bay').map((m) => ad(m.a)).join(', ')}.</p>` : ''}</div>`).join('')}</section>`;
  };
  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Turnuva yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('<section class="kart"><p>Turnuvaya katılmak için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; } if (d.hata || d.salonHata || d.kasaHata) { kok.innerHTML = cerceve(baglantiHatasi('Turnuva açılamadı')); return; } if (!d.hazir) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Turnuva hazırlanıyor…</p></section>'); return; }
    const t = simdi(); const kn = kayitTurnuvasi(t); const sn = sonTurnuva(t); const maclar = turnuvaMaclari(d.masalar, d.kmasalar); const benim = maclarim(u.id, d.turnuva, d.masalar, d.kmasalar, t); const para = kullanilabilir(u.id); const eski = oduller(d.turnuva, d.masalar, d.kmasalar, t).sort((a, b) => b.z - a.z);
    kok.innerHTML = cerceve(`${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}
      ${benim.map(({ oyun, r, m, R }, i) => { const rakip = m.a === u.id ? m.b : m.a; return `<section class="kart tr-benim"><h3>Maçın var: ${turnuvaOyunAdi(oyun)}</h3><p>${turAdi(r, R)}. Rakibin <b>${ad(rakip)}</b>. Son tarih ${tarih(m.son, gunAy)}, ${kalan(m.son - t)} kaldı.</p><button class="ana" data-mac="${i}" ${mesgul ? 'disabled' : ''}>${m.masa ? (m.suruyor ? 'Maça dön' : 'Masaya git') : 'Maça başla'}</button><p class="not">Masayı açıp rakibine haber ver. Süre bitmeden gelmezse tur senin olur.</p></section>`; }).join('')}
      ${kn ? `<section class="kart tr-kayit"><h3>${sn ? 'Gelecek turnuva' : 'Bu haftanın turnuvası'}</h3><p>Kayıt ${tarih(baslama(kn), gunAy)} kapanıyor, ${kalan(baslama(kn) - t)} kaldı. Final en geç ${tarih(bitisi(kn), gunAy)}.</p>
        ${oyunlari(kn).map((o) => { const l = katilanlar(kn, o, d.turnuva); const ben = l.includes(u.id); return `<div class="tr-oyun"><span class="sl-simge">${SIM[o]}</span><div><b>${turnuvaOyunAdi(o)}</b><small>${AYAR[o].not}. Şampiyona şu an ${odul(l.length)} coin</small></div><button data-kayit="${o}" class="${ben ? '' : 'ana'}" ${mesgul || (!ben && para < GIRIS) ? 'disabled' : ''}>${ben ? 'Vazgeç' : para < GIRIS ? 'Coin yetmiyor' : `Katıl, ${GIRIS} coin`}</button><p>${l.length ? `${l.length} kişi: ${l.map((x) => (x === u.id ? 'sen' : ad(x).split(' ')[0])).join(', ')}.` : 'Daha kimse katılmadı.'}${l.length < EN_AZ_KISI ? ` En az ${EN_AZ_KISI} kişi gerekiyor.` : ''}</p></div>`; }).join('')}</section>` : `<section class="kart"><p>Yeni turnuvanın kaydı perşembe 00.00'da açılacak.</p></section>`}
      ${sn && Object.keys(d.turnuva[sn] ?? {}).length ? `<h3 class="bolum">${t < bitisi(sn) ? 'Süren turnuva' : 'Son turnuva'}</h3>${oyunlari(sn).map((o) => agacHtml(sn, o, maclar, t)).join('')}` : ''}
      ${eski.length ? `<h3 class="bolum">Şampiyonlar</h3><section class="kart"><ol class="id-tablo">${eski.slice(0, 12).map((x) => `<li>${av(x.u)}<span class="id-kim">${ad(x.u)}<small>${turnuvaOyunAdi(x.oyun)}, ${tarih(x.z, { weekday: undefined, hour: undefined, minute: undefined, ...gunAy })}</small></span><b>+${x.n}</b></li>`).join('')}</ol></section>` : ''}
      <p class="not">Giriş ${GIRIS} coin. Her hafta iki oyunun turnuvası olur, kaybeden elenir. Şampiyon ${SAMPIYON} coin ile girişlerin tamamını alır. Kayıt kapanmadan vazgeçersen ya da ${EN_AZ_KISI} kişi toplanmazsa girişin geri gelir. Maç süresinde oynanmazsa masaya gelen geçer; iki taraf da gelmezse kura çekilir. Berabere biten maç yeniden oynanır.</p>`);
  }
  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', '#turnuva'); return; } const b = e.target.closest('button'); if (!b || b.disabled) return; const d = coinVerisi(); const u = aktifUye(); const t = simdi(); if (b.dataset.kayit == null && b.dataset.mac == null) return;
    mesgul = true; hata = ''; ciz();
    try { if (b.dataset.kayit) { const n = kayitTurnuvasi(t); const y = `turnuva/${n}/${b.dataset.kayit}/${u.id}`; if (katilanlar(n, b.dataset.kayit, d.turnuva).includes(u.id)) await sil(y); else await yaz(y, { z: ZAMAN, b: baslama(n) }); } else await maciBaslat(maclarim(u.id, d.turnuva, d.masalar, d.kmasalar, t)[Number(b.dataset.mac)]); } catch (err) { hata = /permission/i.test(err.message) ? 'Kaydedilmedi. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : `Kaydedilmedi: ${err.message}`; }
    mesgul = false; ciz();
  });
  const k = [coinDinle(ciz), uyeDinle(ciz)]; const saat = setInterval(ciz, 30_000); return () => { kapandi = true; clearInterval(saat); k.forEach((f) => f()); };
}
/** Salonun üstündeki turnuva kutusu. */
export function turnuvaKutusu(u, t) {
  const d = coinVerisi(); const benim = maclarim(u, d.turnuva, d.masalar, d.kmasalar, t); const kn = kayitTurnuvasi(t); const sn = sonTurnuva(t); const suren = sn && t < bitisi(sn) && Object.keys(d.turnuva[sn] ?? {}).length;
  const yazi = benim.length ? `${turnuvaOyunAdi(benim[0].oyun)} maçın var, rakibin ${esc((d.uyeler[benim[0].m.a === u ? benim[0].m.b : benim[0].m.a]?.ad ?? '').split(' ')[0])}. ${kalan(benim[0].m.son - t)} kaldı.` : kn ? `${oyunlari(kn).map(turnuvaOyunAdi).join(' ve ')}. Kayıt ${tarih(baslama(kn))} kapanıyor.` : suren ? 'Maçlar sürüyor.' : 'Yeni kayıt perşembe açılıyor.';
  return `<a class="tr-kutu ${benim.length ? 'sira' : ''}" href="#turnuva"><svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#141210" stroke-width="3" stroke-linejoin="round"><path d="M18 14H8c0 10 4 15 12 16M46 14h10c0 10-4 15-12 16" fill="none"/><path d="M18 9h28v14c0 10-6 17-14 17s-14-7-14-17z" fill="#ffd23f"/><path d="M28 40h8v8h-8z" fill="#ffd23f"/><path d="M20 48h24v8H20z" fill="#e5352b"/></g></svg><span><b>${benim.length ? 'Turnuva maçın seni bekliyor' : 'Haftanın turnuvası'}</b><small>${yazi}</small></span><em>${SAMPIYON}+ coin</em></a>`;
}
