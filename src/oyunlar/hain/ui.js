// Sitede Hain Var — giriş ekranı: botlarla hemen oyna ya da oda kur.
import { kur, acik, kisisel, VARSAYILAN, EN_COK, ayarDuzelt } from './hain.js';
import { hainAyarHtml, hainAyarSec, NASIL } from './ayar.js';
import { yonetici } from './yonetici.js';
import { BOT_AD } from './bot.js';
import { hainEkrani } from './ekran.js';
import { onlineMumkun } from '../../platform/bulut.js';
import { aktifUye, uyeDinle, fotoAl, avatarHtml } from '../../platform/online.js';

const AYAR = 'garaj-hain'; const oku = () => { try { return JSON.parse(localStorage.getItem(AYAR)) ?? {}; } catch { return {}; } };
/** Botlarla bu telefonda oynanan oyun. */
export function yerelOyun(kok, { ben = 'ben', ad = 'Sen', ayar, avatar, foto = () => null, cik }) {
  let ekran = null; let y = null; let z = 0; let d = null;
  const basla = () => { const a = ayarDuzelt(ayar); d = kur([{ id: ben, ad }, ...BOT_AD.slice(0, Math.max(3, a.bot)).map((x, i) => ({ id: `bot${i}`, ad: x, bot: true }))], a, z + 1); y = yonetici(d, { degisti: () => ekran?.yenile(), soz: (id, m) => ekran?.sozGeldi(id, m, false) }); };
  basla(); const bag = {
    ben, simdi: () => z, durum: () => acik(d), ozel: () => kisisel(d, ben), konum: (id) => y.yer(id), gonder: (n) => { if (!y.niyet(ben, n, z)) ekran?.yenile(); }, konumYaz: (k) => y.konum(ben, k), avatar: (id) => avatar(id, d.kisi[id]?.ad ?? '?'), foto: (id) => (id === ben ? foto(id) : null), yonetir: () => true,
    soz(m) { const h = !d.kisi[ben].c; ekran.sozGeldi(ben, m, h); if (!h) y.soylendi(ben, m); }, adim(dt) { z += dt * 1000; y.adim(dt, z); }, yeni() { basla(); ekran.yenile(); }, lobi: cik, cik,
  };
  ekran = hainEkrani(kok, bag); return { kapat() { ekran?.kapat(); ekran = null; }, ekran, test: { get d() { return d; }, bag, get y() { return y; } } };
}

export function baslat(kok) {
  let ayar = ayarDuzelt({ ...VARSAYILAN, bot: 7, ...oku() }); if (ayar.bot < 3) ayar.bot = 7; let oyun = null; let kapandi = false; const u = () => aktifUye();
  const ciz = () => {
    if (kapandi || oyun) return; kok.innerHTML = `<div class="at-sayfa hn-giris"><div class="oyunust"><a class="kucuk geri" href="#oyunlar">← Oyunlar</a><h2>Sitede Hain Var</h2></div>
      <div class="hn-kapak"><p>Ensar Sitesi'nde aranızdan biri hain. Görevleri bitirin, haini bulun.</p></div>
      ${onlineMumkun() ? `<section class="kart"><h3>Arkadaşlarınla</h3><p class="not">Oda kur, linki paylaş. ${EN_COK} kişiye kadar, herkes kendi telefonundan. Eksikleri botlar doldurur.</p><button type="button" class="ana hn-basla" data-online-kur="hain">Oda kur</button></section>` : ''}
      <section class="kart hn-ayarlar"><h3>Botlarla oyna</h3>${hainAyarHtml(ayar, ayar.bot + 1, { ad: 'Bot sayısı', l: [4, 5, 7, 9] })}<button type="button" class="${onlineMumkun() ? '' : 'ana '}hn-basla" data-hbasla>Botlarla başla</button></section>${NASIL}</div>`;
  };
  kok.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || oyun) return; const a = hainAyarSec(ayar, b); if (a) { ayar = a; try { localStorage.setItem(AYAR, JSON.stringify(ayar)); } catch { /* yok say */ } const acikNasil = kok.querySelector('.hn-nasil')?.open; ciz(); if (acikNasil) kok.querySelector('.hn-nasil').open = true; return; } if ('hbasla' in b.dataset) { const kisi = u(); const ben = kisi?.id ?? 'ben'; const yer = document.createElement('div'); kok.replaceChildren(yer); oyun = yerelOyun(yer, { ben, ad: kisi?.ad ?? 'Sen', ayar, avatar: avatarHtml, foto: fotoAl, cik: () => { oyun?.kapat(); oyun = null; ciz(); } }); if (!oyun.ekran) oyun = { kapat() {} }; } });
  ciz(); const birak = uyeDinle(() => ciz()); return () => { kapandi = true; oyun?.kapat(); birak(); };
}
