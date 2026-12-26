// Garaj — arkadaş şakasının ekranı: tam ekran "30 gün banlandınız" yazısı; 15 dakika sonra şaka olduğu söylenir.
import { oynadiMi, banDurumu, banAcik, sahteKalan, SON } from './ban-saka-mantik.js';
import { oku, onlineMumkun } from './bulut.js';
import { coinDinle, coinVerisi, simdi } from './coin.js';
import { aktifUye } from './online.js';
import { simge3, simgeCanlandir } from './simge-uc.js';

const AD = 'garaj-ban-saka'; let ekran = null; let kapatSimge = null; let sonuc = null; let soruldu = false;
const kayit = (u) => { try { return JSON.parse(localStorage.getItem(AD))?.[u] ?? null; } catch { return null; } };
/** Telefona yazılamıyorsa ban hiç başlamaz: yoksa her açılışta yeniden gelirdi. */
const yazBasi = (u, x) => { try { localStorage.setItem(AD, JSON.stringify({ ...JSON.parse(localStorage.getItem(AD) ?? '{}'), [u]: x })); return true; } catch { return false; } };
function kapat() { const e = ekran; ekran = null; kapatSimge?.(); kapatSimge = null; e?.close(); e?.remove(); }
function ac(tur, ic) {
  if (ekran?.dataset.tur === tur) return; kapat(); ekran = document.createElement('dialog'); ekran.className = 'ban'; ekran.dataset.tur = tur; ekran.setAttribute('aria-labelledby', 'ban-b'); ekran.innerHTML = ic; ekran.addEventListener('cancel', (e) => e.preventDefault());
  ekran.addEventListener('click', (e) => { if (e.target.closest('[data-ban]')) kapat(); }); document.body.append(ekran); ekran.showModal(); kapatSimge = simgeCanlandir(ekran);
}
function bak() {
  const u = aktifUye()?.id; if (!u || !onlineMumkun()) { kapat(); return; } const d = coinVerisi(); if (!d.hazir || ekran?.dataset.tur === 'saka') return; const t = simdi(); let k = kayit(u); const durum = banDurumu(k?.b ?? null, t);
  if (durum === 'baslat') {
    if (!oynadiMi(u, { masalar: d.masalar, kmasalar: d.kmasalar, sonuc })) { if (!soruldu) { soruldu = true; oku('oyunsonu').then((v) => { sonuc = v; bak(); }).catch(() => {}); } return; }
    if (banAcik(location.hash, u, d) || !yazBasi(u, { b: t })) return; k = { b: t };
  } else if (durum === 'bitti') { if (k && !k.s && yazBasi(u, { ...k, s: 1 }) && t < SON + 86400_000) ac('saka', `${simge3('kupa', '', 'surekli')}<h2 id="ban-b">Şakaydı!</h2><p>Ban yok, 30 gün de yok. Hadi oyuna.</p><button class="ana" data-ban>Oyuna dön</button>`); else kapat(); return; }
  if (banAcik(location.hash, u, d)) { kapat(); return; }
  ac('ban', `${simge3('masakapat', '', 'surekli')}<h2 id="ban-b">30 gün banlandınız</h2><p>Garaj'dan atılan üyeyle maç yaptığınız tespit edildi.</p><p class="ban-sayac" role="timer" aria-live="off"></p><p class="ban-not">Turnuvan varsa <a href="#turnuva">turnuva sayfası</a> açık.</p>`);
  ekran.querySelector('.ban-sayac').textContent = sahteKalan(t - k.b);
}
export function banSakasiBaslat() { coinDinle(bak); window.addEventListener('hashchange', bak); setInterval(bak, 1000); }
