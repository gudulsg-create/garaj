// Garaj — Oyunlar sekmesi (#oyunlar): bütün oyunlar tek listede, üstünde arama; süren oyunların, açık masalar ve odalar.
import { onlineMumkun, dinle, lobiTemizle } from './bulut.js';
import { aktifUye, uyeDinle, ONLINE_OYUNLAR } from './online.js';
import { coinDinle, coinVerisi, simdi } from './coin.js';
import { katHaberi, coinKati } from './onemli-gun.js';
import { acikOdalar } from './lobi-mantik.js';
import { kodGecerli } from './hesap.js';
import { OYUNLAR, TEK_OYUNLAR } from './oyunlar.js';
import { SIMGE } from '../masa/tahta.js';
import { K_SIMGE } from './kmasa-ekran.js';
import { KMASA } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI } from '../masa/masa-mantik.js';
import { simge3, simgeCanlandir } from './simge-uc.js';
import { cagrilanlar, cagriAd, meydanKur } from './davet.js';
import { ara, gorunurOyun, KISI, TURLER, SALON_OYUNLARI } from './oyun-ara-mantik.js';
import { surenIkili, surenMasalar, surenBotMasalari, acikMasalar } from './masalar.js';
import { misafirMasalariDinle, misafirSatiri } from './misafir.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BUYUTEC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg>';
const kisi = (k) => { const o = KMASA[k]; return !o || o.en === 2 ? '2 kişi' : o.az === o.en ? `${o.en} kişi` : `${o.az}–${o.en} kişi`; };
const liste = () => [...SALON_OYUNLARI.map((id) => ({ id, ad: (KMASA[id] ?? MASA_OYUNLARI[id]).ad, href: `#salon/${id}`, alt: kisi(id), resim: { ...SIMGE, ...K_SIMGE }[id] })), ...[...OYUNLAR, ...TEK_OYUNLAR].map((o) => ({ id: o.id, ad: o.ad, href: `#${o.id}`, alt: KISI[o.id], resim: o.resim }))];
let tur = 'hepsi'; // seçili süzgeç, oyundan dönünce kalsın

export function oyunlarSayfasi(kok) {
  let kapandi = false; let odalar = null; let cevrimici = null; let misafirler = []; let sonMasa = ''; let bakan = null; let hepsiAcik = false; let hepsiSuren = false; const hamle = {}; const izlenen = new Map(); let kapatlar = []; const l = liste();
  kok.innerHTML = `<div class="on-sayfa oy-sayfa"><h2 class="sayfa-bas">Oyunlar</h2>${katHaberi(simdi()) ? `<div class="gun-kat buyuk">${simge3('yilbasi')}<p><b>${coinKati(simdi())} kat coin</b> ${katHaberi(simdi())}</p></div>` : ''}<div class="cagri-yer"></div><div class="oy-masa"></div>
    <label class="ara-kutu">${BUYUTEC}<input type="search" aria-label="Oyun ara" placeholder="Oyun ara" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></label>
    <div class="oy-tur" role="group" aria-label="Oyun türü">${TURLER.map(([k, a]) => `<button type="button" data-tur="${k}">${a}</button>`).join('')}</div>
    <p class="ara-yok" role="status"></p><div class="ara-liste">${l.map((o) => `<a class="parti-kart" data-id="${o.id}" href="${o.href}">${simge3(o.id, o.resim)}<b>${esc(o.ad)}</b><small>${esc(o.alt)}</small></a>`).join('')}</div>
    ${onlineMumkun() ? '<form class="kart oy-kod"><label for="oy-kod">Oda kodun mu var?</label><div class="oyuncu"><input id="oy-kod" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD"><button class="ana">Katıl</button></div><p class="hata" role="alert" hidden></p></form>' : ''}</div>`;
  const g = kok.querySelector('.ara-kutu input'); const kart = new Map([...kok.querySelectorAll('.ara-liste [data-id]')].map((e) => [e.dataset.id, e])); const yer = kok.querySelector('.oy-masa'); let sonuc = [];
  const suz = () => { sonuc = ara(l, g.value).filter((id) => gorunurOyun(id, { cagri: cagrilanlar().length > 0, tur, aranan: !!g.value.trim() })); kart.forEach((e, id) => { const i = sonuc.indexOf(id); e.hidden = i < 0; e.style.order = i; }); kok.querySelector('.ara-yok').textContent = sonuc.length ? '' : 'Bu adda oyun yok.'; kok.querySelectorAll('[data-tur]').forEach((b) => b.setAttribute('aria-pressed', String(!g.value.trim() && b.dataset.tur === tur))); };
  const cagriYer = kok.querySelector('.cagri-yer'); const cagriCiz = () => { const c = cagrilanlar(); const h = c.length ? `<div class="cagri" role="status"><span><b>${esc(cagriAd(c))}</b> için oyun seç</span><button type="button" class="kucuk" data-vazgec>Vazgeç</button></div>` : ''; if (cagriYer.innerHTML !== h) cagriYer.innerHTML = h; yer.hidden = kok.querySelector('.oy-tur').hidden = c.length > 0; };
  /** Sıra bende mi diye süren iki kişilik masaların hamlelerini izler. */
  const izle = (ids) => { for (const [id, k] of izlenen) if (!ids.includes(id)) { k.then((f) => f?.()); izlenen.delete(id); } for (const id of ids) if (!izlenen.has(id)) izlenen.set(id, dinle(`hamleler/${id}`, (v) => { hamle[id] = v ?? []; ciz(); }, () => {}).catch(() => null)); };
  function ciz() {
    if (kapandi) return; const u = aktifUye(); const d = coinVerisi(); let h = '';
    const sur = (s) => (s.length ? `<div class="oy-bas"><h3 class="bolum">Süren oyunların</h3>${s.length > 1 ? `<button type="button" class="kucuk" data-suren aria-expanded="${hepsiSuren}">${hepsiSuren ? 'Daralt' : `Tümü (${s.length})`}</button>` : ''}</div><section class="kart sl-liste">${s.slice(0, hepsiSuren ? s.length : 1).join('')}</section>` : '');
    if (!u) h = sur(surenBotMasalari()); if (onlineMumkun() && !u) h = `${h}<p class="oy-giris">Üye değilsen adını yazıp oynarsın. <a href="#giris">Üye girişi</a></p>`;
    else if (u && d.hazir) {
      izle(surenIkili(u.id)); const s = surenMasalar(u.id, hamle); const oda = acikOdalar(odalar, Date.now(), cevrimici).map((o) => `<a class="sl-masa" href="#oda/${esc(o.kod)}">${simge3(o.oyun)}<span class="id-kim">${esc(ONLINE_OYUNLAR.find((x) => x.id === o.oyun)?.ad ?? 'Oyun')}<small>${esc(o.kurucuAd)} kurdu, ${o.kisi} kişi odada</small></span><em class="id-durum sira">Katıl</em></a>`);
      const a = [...oda, ...acikMasalar(u.id), ...misafirler.map(misafirSatiri)]; const kac = hepsiAcik ? a.length : 2; h = `${sur(s)}${a.length ? `<h3 class="bolum">Oyuncu bekleyenler</h3><section class="kart sl-liste">${a.slice(0, kac).join('')}${a.length > kac ? `<button type="button" class="kucuk oy-hepsi" data-hepsi>${a.length - kac} tane daha göster</button>` : ''}</section>` : ''}`;
    }
    if (h === sonMasa) return; sonMasa = h; yer.innerHTML = h; bakan?.(); bakan = yer.querySelector('.s3') ? simgeCanlandir(yer) : null;
  }
  g.addEventListener('input', suz); g.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || !g.value.trim() || !sonuc.length) return; e.preventDefault(); kart.get(sonuc[0]).click(); });
  kok.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if ('vazgec' in b.dataset) { meydanKur(null); cagriCiz(); suz(); } if (b.dataset.tur) { tur = b.dataset.tur; g.value = ''; suz(); } if ('suren' in b.dataset) { hepsiSuren = !hepsiSuren; ciz(); } if ('hepsi' in b.dataset) { hepsiAcik = true; ciz(); } });
  kok.querySelector('.oy-kod')?.addEventListener('submit', (e) => { e.preventDefault(); const kod = kodGecerli(kok.querySelector('#oy-kod').value); const h = kok.querySelector('.oy-kod .hata'); h.hidden = !!kod; h.textContent = 'Oda kodu 4 harf olmalı.'; if (kod) location.hash = `#oda/${kod}`; });
  cagriCiz(); suz(); ciz(); const simge = simgeCanlandir(kok.firstElementChild); let basladi = false; const tut = (s) => s.then((k) => { if (kapandi) k(); else kapatlar.push(k); }).catch(() => {});
  const uyeyle = (u) => { ciz(); if (!u || basladi || !onlineMumkun()) return; basladi = true; let temiz = false; tut(dinle('odalar', (v) => { odalar = v; if (v && !temiz) { temiz = true; lobiTemizle(v); } ciz(); }, () => {})); tut(dinle('cevrimici', (v) => { cevrimici = v; ciz(); }, () => {})); kapatlar.push(misafirMasalariDinle((x) => { misafirler = x; ciz(); })); };
  kapatlar.push(coinDinle(ciz), uyeDinle(uyeyle));
  return () => { kapandi = true; if (!location.hash.startsWith('#salon/')) meydanKur(null); simge(); bakan?.(); izle([]); kapatlar.forEach((k) => k()); kapatlar = []; };
}
