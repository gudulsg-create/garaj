// Garaj TV — ana sayfadaki 3B televizyon ve tam ekran dikey akış: maç, rekor, turnuva ve lig kartları, tepkiler, yorumlar, rövanş.
import { onlineMumkun, dinle, dinleSon, yaz, sil } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml, fotoAl } from './online.js';
import { coinDinle, coinVerisi, simdi, baglantiHatasi } from './coin.js';
import { TEKLER } from './siralama-mantik.js';
import { tvKartlari, kartYazisi, kartEylemi, yeniSayisi, akisOku, tepkiMetni, yorumMetni, TEPKILER, YORUM_SINIR, seritYazilari, SAYAC } from './tv-mantik.js';
import { onemliGunler } from './onemli-gun.js';
import { tvHaberleri } from './duyuru-mantik.js';
import { rakamHtml, rakamTazele } from './lig-sayac.js';
import { TV_AKIS } from './tv-uc.js';
import { sahneBagla } from '../parti/bagla.js';
import { kisaAdlar } from '../parti/sahne.js';
import { meydanKur } from './davet.js';
import { efekt } from './efekt.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const YOLLAR = [['sonuc', 'oyunsonu'], ['lig', 'lig/sezon'], ...TEKLER.map(([, yol]) => [`skor.${yol}`, `skor/${yol}`])]; const SON = 600; const GUN = 86400_000;
let ek = { skor: {} }; let gelen = new Set(); let kayit = null; let sahip = null; let nesil = 0; let kapatlar = []; let bekleyen = 0; const dinleyenler = new Set();
const haber = () => { if (!bekleyen) bekleyen = setTimeout(() => { bekleyen = 0; for (const f of [...dinleyenler]) f(); }, 60); };
/** Akışın okuduğu kayıtlar: üye başına bir kez bağlanır, sayfa değişince yeniden indirilmez. */
function kaynak() {
  const u = aktifUye()?.id ?? null; if (u === sahip) return; sahip = u; const n = ++nesil; kapatlar.forEach((f) => f()); kapatlar = []; ek = { skor: {} }; gelen = new Set(); kayit = null; if (!u || !onlineMumkun()) return;
  const tut = (s) => s.then((f) => { if (n === nesil) kapatlar.push(f); else f(); });
  for (const [ad, yol] of YOLLAR) { const tamam = () => { if (n !== nesil) return; gelen.add(ad); haber(); }; tut(dinle(yol, (v) => { if (n !== nesil) return; const [a, b] = ad.split('.'); if (b) ek.skor[b] = v; else ek[a] = v; tamam(); }, tamam)).catch(tamam); }
  tut(dinleSon('sohbet/tv', SON, (v) => { if (n === nesil) { kayit = v; haber(); } }, () => {})).catch(() => {});
}
function tvDinle(f) { kaynak(); dinleyenler.add(f); const k1 = coinDinle(haber); const k2 = uyeDinle(() => { kaynak(); haber(); }); return () => { dinleyenler.delete(f); k1(); k2(); }; }
const hazirMi = () => coinVerisi().hazir && gelen.size >= YOLLAR.length;
const gunler = () => onemliGunler(simdi(), coinVerisi().uyeler); const kartlar = () => tvKartlari({ ...coinVerisi(), ...ek, gunler: gunler(), haberler: tvHaberleri(simdi()), ben: aktifUye()?.id, simdi: simdi() });
const sayacBaslik = (k, y) => (k.tur === 'lig' ? `${k.ad} ${kalan(k.hedef - simdi())}` : k.tur === 'gun' ? (k.geldi ? y.kisa : `${y.kisa} ${kalan(k.hedef - simdi()).replace(/ gün .*/, ' gün')}`) : y.baslik);
const GORULDU = () => `garaj-tv-${aktifUye()?.id}`; const goruldu = () => { try { return Number(localStorage.getItem(GORULDU())) || 0; } catch { return 0; } };
const isaretle = (l) => { const z = Math.max(0, ...l.map((k) => k.z)); try { if (z > goruldu()) localStorage.setItem(GORULDU(), z); } catch { /* yer yok: yeni sayısı kalır */ } };

const kisaAd = () => { const uy = coinVerisi().uyeler ?? {}; const l = Object.keys(uy).sort(); const kisa = kisaAdlar(l.map((u) => uy[u].ad)); const h = Object.fromEntries(l.map((u, i) => [u, kisa[i]])); return (u) => h[u] ?? u; };
const renk = () => { const l = Object.keys(coinVerisi().uyeler ?? {}).sort(); return (u) => Math.max(0, l.indexOf(u)); };
export function neZaman(z, an) { const f = Math.max(0, an - z); return f < 60_000 ? 'az önce' : f < 3600_000 ? `${Math.floor(f / 60_000)} dakika önce` : f < GUN ? `${Math.floor(f / 3600_000)} saat önce` : f < 7 * GUN ? `${Math.floor(f / GUN)} gün önce` : new Date(z).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long' }); }
const kalan = (ms) => { const dk = Math.max(0, Math.ceil(ms / 60_000)); const g = Math.floor(dk / 1440); const s = Math.floor(dk / 60) % 24; return g ? `${g} gün ${s} saat` : s ? `${s} saat ${dk % 60} dk` : `${dk} dakika`; };
/** Kartın 3B sahnedeki karşılığı. */
function sahneKarti(k, ad, i, ben) {
  const y = kartYazisi(k, ad); const [a, b] = k.kim; const buyuk = SAYAC.includes(k.tur) ? kalan(k.hedef - simdi()) : k.tur === 'haber' ? k.buyuk : k.puan ? k.puan.toLocaleString('tr-TR') : k.skor ? `${k.skor[a]} – ${k.skor[b]}` : k.tur === 'kupa' ? 'ŞAMPİYON' : k.tur === 'liggun' ? `${k.kazanan.length} galibiyet` : !k.kazanan.length ? 'BERABERE' : k.seri ? `${k.seri} KEZ ÜST ÜSTE` : 'KAZANDI';
  return { tur: k.tur, oyun: k.oyun, esit: !k.kazanan.length, levha: { ust: k.tur === 'lig' ? k.ad : y.etiket, buyuk }, kisi: k.kim.map((u) => ({ id: u, i: i(u), ad: ad(u), galip: k.kazanan.includes(u), ben: u === ben })), ...(k.tur === 'gun' ? { gun: k.gun, geldi: k.geldi, hedef: k.hedef - coinVerisi().fark } : {}) };
}

/** Ana ekrandaki televizyonun yayını: ciz(durum, {baslik, yeni}) her değişimde çağrılır. → {giris: ekrana girerken yayını durdurur, kapat} */
export function tvYayini(ciz) {
  let l = []; let i = 0; let son = ''; let yeni = 0; let serit = []; let dur = false;
  const goster = () => {
    if (dur) return; const k = l[i % Math.max(1, l.length)]; const ad = kisaAd(); const y = k && kartYazisi(k, ad); const z = goruldu(); const sk = k && sahneKarti(k, ad, renk(), aktifUye()?.id);
    ciz({ no: k?.id ?? '', sira: l.length ? i % l.length : 0, adet: l.length, yeni, serit, kart: k ? { ...sk, levha: { ...sk.levha, ust: y.etiket }, baslik: sayacBaslik(k, y), rozet: k.tur === 'gun' ? (k.geldi ? '' : k.kat > 1 && k.sus ? `${k.kat} KAT COIN` : 'GERİ SAYIM') : k.tur === 'lig' ? 'YAKINDA' : z && k.z > z ? 'YENİ' : neZaman(k.z, simdi()) } : null }, { baslik: l[0] ? sayacBaslik(l[0], kartYazisi(l[0], ad)) : hazirMi() ? 'Oynadıkça kartlar burada çıkar.' : 'Yayın açılıyor…', yeni });
  };
  const bak = () => { if (!coinVerisi().hazir) return; const hepsi = hazirMi() ? kartlar() : []; l = hepsi.slice(0, 7); yeni = yeniSayisi(hepsi, goruldu()); serit = seritYazilari(hepsi, kisaAd()); const imza = JSON.stringify([l, yeni, hazirMi()]); if (imza === son) return; son = imza; if (i >= l.length) i = 0; goster(); };
  const birak = tvDinle(bak); goster(); bak(); let gunSon = JSON.stringify(gunler()); const saat = setInterval(() => { if (document.hidden) return; const g = JSON.stringify(gunler()); if (g !== gunSon) { gunSon = g; bak(); } if (l.length < 2) return; i = (i + 1) % l.length; goster(); }, 4500);
  return { giris() { dur = true; }, kapat() { dur = true; clearInterval(saat); birak(); } };
}

/** Tam ekran akış sayfası (#tv). */
export function tvSayfasi(kok) {
  let kapandi = false; let l = null; let uc = null; let sahne = []; let p = 0; let patla = null; let yorumda = null; let onceki = goruldu(); let odak = null; const imza = new Map(); const birakilan = [];
  kok.innerHTML = '<div class="tv"><div class="tv-akis" tabindex="0" role="feed" aria-label="Garaj TV"></div><header class="tv-ust"><h2>Garaj TV</h2><button type="button" class="tv-yeni" hidden>Yeni kart var</button><a href="#" class="tv-kapat" aria-label="Garaj TV’yi kapat"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></a></header><p class="tv-durum" role="status"></p></div>';
  const tv = kok.firstElementChild; const akis = tv.querySelector('.tv-akis'); const durum = tv.querySelector('.tv-durum'); const yeniTus = tv.querySelector('.tv-yeni'); const kartEl = (id) => [...akis.children].find((e) => e.dataset.kart === id);
  const bildir = (m) => { durum.textContent = m; clearTimeout(bildir.no); if (m) bildir.no = setTimeout(() => { durum.textContent = ''; }, 4000); };
  const mesaj = (h) => { uc?.kapat(); uc = null; tv.querySelector('.p3')?.remove(); l = null; imza.clear(); akis.innerHTML = `<div class="tv-bos">${h}</div>`; };
  const cizSahne = () => { if (uc && sahne.length) uc.goster({ boy: 'tam', p, kart: sahne, patla }); };
  const sahneKur = () => { const ad = kisaAd(); const r = renk(); const ben = aktifUye()?.id; sahne = l.map((k) => sahneKarti(k, ad, r, ben)); cizSahne(); };
  const YORUM = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v12H11l-5 4v-4H4z"/></svg>';
  function icerik(k, x, ben) {
    const y = kartYazisi(k, kisaAd()); const e = kartEylemi(k, ben); const t = x?.kimin[ben];
    return `<div class="tv-yan">${Object.entries(TEPKILER).map(([a, [em, ad]]) => `<button type="button" data-tepki="${a}" aria-pressed="${t === a}" aria-label="${ad}, ${x?.say[a] ?? 0} kişi"><i>${em}</i><b>${x?.say[a] ?? ''}</b></button>`).join('')}<button type="button" data-yorum aria-label="Yorumlar, ${x?.yorum.length ?? 0}">${YORUM}<b>${x?.yorum.length || ''}</b></button></div>
      <div class="tv-alt"><p class="tv-etiket">${esc(y.etiket)}${onceki && k.z > onceki ? '<em>Yeni</em>' : ''}</p><h3>${esc(y.baslik)}</h3>${k.tur === 'gun' && !k.geldi ? rakamHtml(k.hedef, k.hedef) : ''}<p>${esc(y.alt)}</p>${k.z ? `<time>${neZaman(k.z, simdi())}</time>` : ''}${e.tur === 'git' ? `<a class="dugme ana" href="${e.href}">${esc(e.yazi)}</a>` : `<button type="button" class="ana" data-eylem${e.tur === 'oda' ? ` data-online-kur="${e.oyun}"` : ''}>${esc(e.yazi)}</button>`}</div>`;
  }
  function yorumlar() {
    const kutu = tv.querySelector('.tv-yorum'); if (!yorumda || !kutu) return; const u = aktifUye(); const y = akisOku(kayit, coinVerisi().uyeler)[yorumda]?.yorum ?? []; const ol = kutu.querySelector('ol'); const alt = ol.scrollHeight - ol.scrollTop - ol.clientHeight < 60; const ad = (id) => coinVerisi().uyeler[id]?.ad ?? id;
    ol.innerHTML = y.length ? y.map((m) => `<li>${avatarHtml(m.u, ad(m.u))}<div><b>${esc(ad(m.u))}</b><p>${esc(m.m)}</p></div>${u?.yonetici ? `<button type="button" class="kucuk" data-yorum-sil="${esc(m.id)}">Sil</button>` : ''}</li>`).join('') : '<li class="tv-ilk">Henüz yorum yok. İlk sen yaz.</li>'; if (alt) ol.scrollTop = ol.scrollHeight;
  }
  function yorumKapat() { if (!yorumda) return; yorumda = null; tv.querySelector('.tv-yorum')?.remove(); odak?.focus({ preventScroll: true }); odak = null; }
  function yorumAc(id, dugme) {
    yorumKapat(); yorumda = id; odak = dugme; const s = document.createElement('section'); s.className = 'tv-yorum'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Yorumlar');
    s.innerHTML = `<div class="tv-yorum-ust"><h3>Yorumlar</h3><button type="button" class="kucuk" data-yorum-kapat>Kapat</button></div><ol></ol><form><input maxlength="${YORUM_SINIR}" autocomplete="off" enterkeyhint="send" placeholder="Yorum yaz" aria-label="Yorum"><button class="ana">Gönder</button></form>`; tv.append(s); yorumlar(); s.querySelector('ol').scrollTop = 1e6; s.querySelector('input').focus({ preventScroll: true });
  }
  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye();
    if (!onlineMumkun()) { mesaj('<p>Garaj TV yalnızca Garaj sitesinde çalışır.</p>'); return; } if (!u) { mesaj('<p>Garaj TV’yi izlemek için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a>'); return; }
    if (d.hata || d.salonHata) { mesaj(baglantiHatasi('Garaj TV açılamadı')); return; } if (!hazirMi()) { if (!l) mesaj('<span class="donen"></span><p>Yayın açılıyor…</p>'); return; }
    const taze = kartlar(); const tepki = akisOku(kayit, d.uyeler);
    if (!l || !l.length) {
      if (!taze.length) { mesaj('<p>Henüz gösterecek bir şey yok. İlk maçla yayın başlar.</p><a class="dugme ana" href="#oyunlar">Oyunlar</a>'); return; }
      l = taze; akis.innerHTML = l.map((k, i) => `<article class="tv-kart" data-kart="${esc(k.id)}" aria-posinset="${i + 1}" aria-setsize="${l.length}"></article>`).join(''); akis.scrollTop = 0; p = 0; imza.clear(); if (!uc) uc = sahneBagla(tv, akis, TV_AKIS, () => {}, { foto: fotoAl }); isaretle(taze); akis.focus({ preventScroll: true });
    } else { const h = new Map(taze.map((k) => [k.id, k])); l = l.map((k) => h.get(k.id) ?? k); const var_ = new Set(l.map((k) => k.id)); const son = Math.max(...l.map((k) => k.z)); yeniTus.hidden = !taze.some((k) => !var_.has(k.id) && k.z >= son); }
    for (const [i, k] of l.entries()) { const x = tepki[k.id]; const h = icerik(k, x, u.id); if (imza.get(k.id) === h) continue; imza.set(k.id, h); const e = akis.children[i]; const f = e.contains(document.activeElement) ? document.activeElement.dataset : null; e.innerHTML = h; if (f?.tepki) e.querySelector(`[data-tepki="${f.tepki}"]`)?.focus({ preventScroll: true }); else if (f && 'yorum' in f) e.querySelector('[data-yorum]')?.focus({ preventScroll: true }); }
    rakamTazele(akis, simdi()); sahneKur(); yorumlar();
  }
  const gonder = async (m) => { const u = aktifUye(); if (!u || !m) return false; const id = `${Math.floor(simdi()).toString(36).padStart(9, '0')}${Math.random().toString(36).slice(2, 6)}`; try { await yaz(`sohbet/tv/${id}`, { u: u.id, m, z: { '.sv': 'timestamp' } }); return true; } catch { bildir('Gönderilemedi, bağlantını kontrol et.'); return false; } };
  const yol = new Set();
  tv.addEventListener('click', async (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', '#tv'); return; } const b = e.target.closest('button'); if (!b || b.disabled) return; const id = b.closest('.tv-kart')?.dataset.kart; const x = b.dataset;
    if (b === yeniTus) { yorumKapat(); onceki = goruldu(); l = null; yeniTus.hidden = true; ciz(); return; }
    if (x.tepki) {
      if (yol.has(id)) return; yol.add(id); const ayni = b.getAttribute('aria-pressed') === 'true'; if (!ayni) { patla = { no: (patla?.no ?? 0) + 1, emoji: TEPKILER[x.tepki][0] }; cizSahne(); efekt('tik'); }
      await gonder(tepkiMetni(id, ayni ? null : x.tepki)); yol.delete(id); return;
    }
    if ('yorum' in x) { yorumAc(id, b); return; } if ('yorumKapat' in x) { yorumKapat(); return; }
    if (x.yorumSil) { if (confirm('Bu yorum silinsin mi?')) sil(`sohbet/tv/${x.yorumSil}`).catch(() => bildir('Yorum silinemedi.')); return; }
    if ('eylem' in x && !x.onlineKur) { const k = l?.find((y) => y.id === id); const y = k && kartEylemi(k, aktifUye()?.id); if (y?.tur === 'salon') { meydanKur(y.oyun, y.kime); location.hash = `#salon/${y.oyun}`; } }
  });
  tv.addEventListener('submit', async (e) => { e.preventDefault(); const g = e.target.querySelector('input'); const m = yorumda && yorumMetni(yorumda, g.value); if (!m) return; const eski = g.value; g.value = ''; if (!(await gonder(m)) && !g.value) g.value = eski; });
  akis.addEventListener('scroll', () => { if (!akis.clientHeight) return; p = akis.scrollTop / akis.clientHeight; cizSahne(); }, { passive: true });
  const git = (y) => { const h = akis.clientHeight; akis.scrollTo({ top: Math.round(akis.scrollTop / h + y) * h, behavior: 'smooth' }); };
  const tus = (e) => { if (e.key === 'Escape') { if (yorumda) yorumKapat(); else location.hash = ''; return; } if (yorumda || e.target.closest?.('input')) return; const y = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (y) { e.preventDefault(); git(y); } }; document.addEventListener('keydown', tus);
  // iPhone klavyesi sayfayı küçültmez, üstüne biner: yorum kutusu klavyenin üstünde kalsın
  const v = window.visualViewport; const klavye = () => tv.style.setProperty('--klavye', `${Math.max(0, Math.round(innerHeight - v.height - v.offsetTop))}px`); v?.addEventListener('resize', klavye); v?.addEventListener('scroll', klavye);
  const saniye = setInterval(() => { if (document.hidden || !l) return; rakamTazele(akis, simdi()); if (l.some((k) => k.tur === 'gun' && !k.geldi && simdi() >= k.hedef)) ciz(); }, 1000);
  const saat = setInterval(() => { if (!document.hidden) ciz(); }, 30_000); birakilan.push(tvDinle(ciz)); ciz();
  return () => { kapandi = true; clearInterval(saat); clearInterval(saniye); clearTimeout(bildir.no); document.removeEventListener('keydown', tus); v?.removeEventListener('resize', klavye); v?.removeEventListener('scroll', klavye); birakilan.forEach((f) => f()); uc?.kapat(); };
}
