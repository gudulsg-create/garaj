// Garaj — istatistik sayfası: kişinin özeti, rakiplerine karşı durumu, oyunların ustaları.
import { siraSekmeleri } from './coin-sira.js';
import { onlineMumkun } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, baglantiHatasi } from './coin.js';
import { bitenOyunlar, uyeOzeti, ustalar } from './istatistik-mantik.js';
import { KMASA } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI } from '../masa/masa-mantik.js';
import { SIMGE } from '../masa/tahta.js';
import { K_SIMGE } from './kmasa-ekran.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SIM = { ...SIMGE, ...K_SIMGE }; const oyunAdi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k])?.ad ?? k;
const yuzde = (x) => { const n = x.k + x.y + x.b; return n ? Math.round((x.k / n) * 100) : 0; };

export function istatistikSayfasi(kok, secilen) {
  let kapandi = false; let kisi = secilen ?? null; const cerceve = (ic) => `<div class="on-sayfa stt-sayfa"><div class="oyunust"><a class="kucuk geri" href="#grup">← Grup</a><h2>Sıralama</h2></div>${siraSekmeleri('/istatistik')}${ic}</div>`;
  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>İstatistikler yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('<section class="kart"><p>İstatistikleri görmek için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; } if (d.hata || d.salonHata || d.kasaHata) { kok.innerHTML = cerceve(baglantiHatasi('İstatistikler açılamadı')); return; } if (!d.hazir) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Oyunlar sayılıyor…</p></section>'); return; }
    const l = bitenOyunlar(d.masalar, d.kmasalar); const ad = (x) => esc(d.uyeler[x]?.ad ?? x); const av = (x) => avatarHtml(x, d.uyeler[x]?.ad ?? '?'); if (!d.uyeler[kisi]) kisi = u.id; const ben = kisi === u.id; const o = uyeOzeti(l, kisi); const us = ustalar(l);
    const tablo = Object.keys(d.uyeler).map((x) => ({ u: x, ...uyeOzeti(l, x) })).filter((x) => x.o).sort((a, b) => b.k - a.k || yuzde(b) - yuzde(a) || a.o - b.o); const rakip = Object.entries(o.rakipler).filter(([x]) => d.uyeler[x]).sort((a, b) => (b[1].k + b[1].y) - (a[1].k + a[1].y)); const oyunlar = Object.entries(o.oyunlar).sort((a, b) => b[1].o - a[1].o);
    const bk = Object.values(d.bot?.[kisi] ?? {}).filter((x) => x.s); const bz = bk.filter((x) => x.s.p > x.b).length;
    kok.innerHTML = cerceve(`${l.length ? '' : '<section class="kart"><p>Daha bitmiş masa yok. Bir masa oyunu bitince sayılar burada birikir.</p></section>'}
      <section class="stt-ozet">${av(kisi)}<div><b>${ad(kisi)}</b><span>${o.o ? `${o.o} oyun, ${o.k} galibiyet` : 'Henüz oyun bitirmedi'}</span></div><strong>%${yuzde(o)}<small>kazanma</small></strong></section>
      ${ben ? '' : '<button class="kucuk" data-kisi="ben">Kendi sayılarıma dön</button>'}
      ${o.o ? `<p class="stt-seri">${o.seri > 1 ? `Şu an üst üste <b>${o.seri}</b> galibiyet. ` : ''}${o.enSeri > 1 ? `En uzun seri <b>${o.enSeri}</b>. ` : ''}${bk.length ? `Botlara karşı coinli ${bk.length} oyunda <b>${bz}</b> galibiyet.` : ''}</p>` : ''}
      ${rakip.length ? `<h3 class="bolum">${ben ? 'Rakiplerin' : 'Rakipleri'}</h3><section class="kart stt-rakip">${rakip.map(([x, r]) => `<div><span>${av(x)}${ad(x)}</span><b class="${r.k > r.y ? 'arti' : r.k < r.y ? 'eksi' : ''}">${r.k} – ${r.y}</b><small>${r.k > r.y ? (ben ? 'Öndesin' : 'Önde') : r.k < r.y ? (ben ? 'O önde' : 'Geride') : 'Başa baş'}${r.b ? `, ${r.b} berabere` : ''}</small></div>`).join('')}</section>` : ''}
      ${oyunlar.length ? `<h3 class="bolum">Oyun oyun</h3><section class="kart stt-oyun">${oyunlar.map(([k, x]) => `<div><span class="sl-simge">${SIM[k] ?? ''}</span><span class="id-kim">${oyunAdi(k)}<small>${x.o} oyun</small></span><b>${x.k} galibiyet</b></div>`).join('')}</section>` : ''}
      ${Object.keys(us).length ? `<h3 class="bolum">Oyunların ustaları</h3><section class="kart stt-oyun">${Object.entries(us).sort((a, b) => b[1].k - a[1].k).map(([k, x]) => `<div><span class="sl-simge">${SIM[k] ?? ''}</span><span class="id-kim">${x.u.map((y) => ad(y).split(' ')[0]).join(', ')}<small>${oyunAdi(k)}</small></span><b>${x.k} galibiyet</b></div>`).join('')}</section>` : ''}
      ${tablo.length ? `<h3 class="bolum">Grup tablosu</h3><section class="kart"><ol class="id-tablo">${tablo.map((x, i) => `<li><span class="id-sira">${i + 1}</span><button class="stt-kisi" data-kisi="${esc(x.u)}">${av(x.u)}<span class="id-kim">${ad(x.u)}<small>${x.o} oyun, %${yuzde(x)}</small></span></button><b>${x.k}</b></li>`).join('')}</ol><p class="not">Sağdaki sayı galibiyettir. Birinin adına dokununca onun sayıları açılır.</p></section>` : ''}
      <p class="not">Arkadaşlarla biten masa oyunları sayılır. Coinsiz kart ve masa oyunlarında kazanan 4.5.0 sürümünden beri kaydediliyor, öncekiler yalnızca oynanan sayısına girer.</p>`);
  }
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', '#siralama/istatistik'); return; } const b = e.target.closest('[data-kisi]'); if (b) { kisi = b.dataset.kisi === 'ben' ? null : b.dataset.kisi; ciz(); window.scrollTo(0, 0); } });
  const k = [coinDinle(ciz), uyeDinle(ciz)]; return () => { kapandi = true; k.forEach((f) => f()); };
}
