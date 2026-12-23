// Garaj — borç sayfası (#borc): borç iste, borç teklif et, onayla, öde, sil. Ayrıca başlığın altındaki kasa ve borç şeridi.
import { onlineMumkun, yaz } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, kullanilabilir, baglantiHatasi } from './coin.js';
import { BORC_AZ, BORC_COK, borcTutar, borcOzeti } from './borc-mantik.js';

const SIMDI = { '.sv': 'timestamp' };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n) => Math.round(n).toLocaleString('tr-TR'); const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ozet = (u) => borcOzeti(coinVerisi().borc, coinVerisi().defter.borc, u);

/** Başlığın altındaki ince şerit: kasanın parası herkese görünür, yanında borç bağlantısı. */
export function kasaSeridi(yer) {
  coinDinle((d) => {
    const u = aktifUye(); const n = d.defter.kasaNet; const b = u && d.hazir ? ozet(u.id).cevapla.length : 0;
    const h = u && d.hazir && !d.kasaHata ? `<span title="Uçuş oyunlarında kaybedilen coinlerden ödenenler çıkınca kalan">Kasa <b class="${n < 0 ? 'eksi' : ''}">${n < 0 ? '−' : ''}${sayi(Math.abs(n))}</b> coin</span><a href="#borc">Borç al ver${b ? ` <em>${b}</em>` : ''}</a>` : '';
    if (yer.dataset.son !== h) { yer.dataset.son = h; yer.innerHTML = h; }
  });
}

export function borcSayfasi(kok) {
  let kapandi = false; let yon = 'iste'; let hata = ''; let bilgi = ''; let mesgul = false; let silinecek = null; let kurulu = false;
  const cerceve = (ic) => `<div class="on-sayfa br-sayfa"><div class="oyunust"><a class="kucuk geri" href="#salon">← Salon</a><h2>Borç</h2></div>${ic}</div>`;
  const ad = (x) => coinVerisi().uyeler[x]?.ad ?? x; const $ = (s) => kok.querySelector(s);

  function form(u) {
    const d = coinVerisi(); const l = Object.keys(d.uyeler).filter((x) => x !== u.id).sort((a, b) => ad(a).localeCompare(ad(b), 'tr'));
    return `<div class="br-ust"></div><p class="br-mesaj" role="status"></p><form class="kart br-form"><div class="id-sekmeler" role="group" aria-label="Ne yapacaksın?"><button type="button" data-yon="iste">Borç iste</button><button type="button" data-yon="ver">Borç ver</button></div>
      <div><label for="br-kim"></label><select id="br-kim"><option value="">Seç</option>${l.map((x) => `<option value="${esc(x)}">${esc(ad(x))}</option>`).join('')}</select></div>
      <div><label for="br-n">Kaç coin?</label><input id="br-n" inputmode="numeric" maxlength="6" autocomplete="off" value="500"><div class="sl-secenek bes">${[100, 250, 500, 1000, 2000].map((n) => `<button type="button" class="kucuk" data-n="${n}">${sayi(n)}</button>`).join('')}</div></div>
      <div><label for="br-m">Not (istersen)</label><input id="br-m" maxlength="60" autocomplete="off"></div>
      <button class="ana"></button><p class="not"></p></form><div class="br-liste"></div>`;
  }
  const kisi = (x, yazi, sag = '') => `<li>${avatarHtml(x.kim, ad(x.kim))}<div class="br-kim"><b>${esc(ad(x.kim))}</b><span>${yazi}</span>${x.m ? `<q>${esc(x.m)}</q>` : ''}</div>${sag ? `<div class="br-is">${sag}</div>` : ''}</li>`;
  const kutu = (b, l, ek = '') => (l.length ? `<h3 class="bolum">${b}</h3><section class="kart"><ul class="br-ul">${l.join('')}</ul>${ek}</section>` : '');
  const dugme = (is, id, yazi, sinif = 'kucuk', kapali = false) => `<button type="button" class="${sinif}" data-is="${is}" data-id="${id}"${mesgul || kapali ? ' disabled' : ''}>${yazi}</button>`;

  function cevapla(u) {
    const s = ozet(u.id); const elde = kullanilabilir(u.id);
    return kutu('Cevabını bekleyenler', s.cevapla.map((x) => kisi(x, x.alan ? `Sana <b>${sayi(x.n)}</b> coin borç vermek istiyor` : `Senden <b>${sayi(x.n)}</b> coin borç istiyor${x.n > elde ? `. Sende ${sayi(Math.max(0, elde))} var` : ''}`, dugme('ok', x.id, x.alan ? 'Al' : 'Ver', 'ana', !x.alan && x.n > elde) + dugme('red', x.id, x.alan ? 'Alma' : 'Verme'))));
  }
  function liste(u) {
    const s = ozet(u.id); const elde = kullanilabilir(u.id); const BITTI = { odendi: 'Ödendi', silindi: 'Borç silindi', red: 'Olmadı', gecersiz: 'Verenin coini yetmedi' };
    return `${kutu('Borçların', s.borcum.map((x) => kisi(x, `Kalan <b>${sayi(x.kalan)}</b> coin${x.odenen ? `, ${sayi(x.odenen)} ödedin` : ''}`, `<input data-ode="${x.id}" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="Ödenecek coin" value="${Math.max(0, Math.min(x.kalan, elde))}">${dugme('ode', x.id, 'Öde', 'ana', elde < 1)}`)), s.borcum.length > 1 ? `<p class="not">Toplam borcun ${sayi(s.toplamBorc)} coin.</p>` : '')}
      ${kutu('Alacakların', s.alacak.map((x) => kisi(x, `Sana <b>${sayi(x.kalan)}</b> coin borcu var${x.odenen ? `, ${sayi(x.odenen)} ödedi` : ''}`, silinecek === x.id ? dugme('sil', x.id, 'Evet, sil', 'ana') + dugme('vazgec', x.id, 'Vazgeç') : dugme('silsor', x.id, 'Borcu sil'))), s.alacak.length > 1 ? `<p class="not">Toplam alacağın ${sayi(s.toplamAlacak)} coin.</p>` : '')}
      ${kutu('Cevap bekliyorsun', s.giden.map((x) => kisi(x, x.alan ? `${sayi(x.n)} coin istedin` : `${sayi(x.n)} coin teklif ettin`, dugme('red', x.id, 'Geri çek'))))}
      ${kutu('Bitenler', s.biten.slice(0, 10).map((x) => kisi(x, `${sayi(x.n)} coin, ${x.alan ? 'sen aldın' : 'sen verdin'}`.replace(/, sen (aldın|verdin)$/, (m) => (['red', 'gecersiz'].includes(x.durum) ? '' : m)), `<small>${BITTI[x.durum]}</small>`)))}`;
  }

  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); const bos = (ic) => { kurulu = false; kok.innerHTML = cerceve(ic); };
    if (!onlineMumkun()) { bos('<section class="kart"><p>Borç yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { bos('<section class="kart"><p>Borç alıp vermek için giriş yap.</p><a class="dugme ana" href="#giris">Giriş yap</a></section>'); return; }
    if (d.hata || d.salonHata || d.kasaHata) { bos(baglantiHatasi('Borç sayfası açılamadı')); return; }
    if (d.borcHata) { bos('<section class="kart"><p>Borç şu an kapalı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.</p></section>'); return; }
    if (!d.hazir) { bos('<section class="kart on-bekle"><span class="donen"></span><p>Coinler sayılıyor…</p></section>'); return; }
    if (!kurulu) { kok.innerHTML = cerceve(form(u)); kurulu = true; }
    const iste = yon === 'iste'; for (const b of kok.querySelectorAll('[data-yon]')) { const s = b.dataset.yon === yon; b.classList.toggle('secili', s); b.setAttribute('aria-pressed', String(s)); }
    $('label[for=br-kim]').textContent = iste ? 'Kimden?' : 'Kime?'; const gonder = $('.br-form .ana'); gonder.textContent = iste ? 'İsteği gönder' : 'Teklifi gönder'; gonder.disabled = mesgul;
    $('.br-form .not').textContent = iste ? 'Karşı taraf onaylayınca coin sana geçer. Faiz yok, istediğin kadar parçayla ödersin.' : `Karşı taraf kabul edince coin senden çıkar. Şu an ${sayi(Math.max(0, kullanilabilir(u.id)))} coinin var.`;
    const m = $('.br-mesaj'); m.textContent = hata || bilgi; m.className = `br-mesaj ${hata ? 'hata' : bilgi ? 'iyi' : ''}`;
    const L = $('.br-liste'); const eski = Object.fromEntries([...L.querySelectorAll('[data-ode]')].filter((e) => e.dataset.yazildi).map((e) => [e.dataset.ode, e.value])); const odak = document.activeElement?.dataset?.ode; L.innerHTML = liste(u); $('.br-ust').innerHTML = cevapla(u); // ödenecek tutarı yazarken gelen güncelleme yazılanı silmesin
    for (const [id, v] of Object.entries(eski)) { const e = L.querySelector(`[data-ode="${id}"]`); if (e) { e.value = v; e.dataset.yazildi = '1'; } } if (odak) L.querySelector(`[data-ode="${odak}"]`)?.focus({ preventScroll: true });
  }

  async function yap(fn, tamam) {
    if (mesgul) return; mesgul = true; hata = ''; bilgi = ''; ciz();
    try { await fn(); bilgi = tamam; } catch (e) { hata = /permission/i.test(e.message) ? 'Bu işlem artık yapılamıyor. Karşı taraf cevap vermiş olabilir.' : e.message; } finally { mesgul = false; ciz(); }
  }
  kok.addEventListener('submit', (e) => {
    e.preventDefault(); const u = aktifUye(); if (!u || mesgul) return; const kim = $('#br-kim').value; const n = borcTutar($('#br-n').value); const not = $('#br-m').value.replace(/\s+/g, ' ').trim().slice(0, 60); const iste = yon === 'iste'; bilgi = '';
    hata = !kim ? 'Önce kişiyi seç.' : n === null ? `Tutar ${BORC_AZ} ile ${sayi(BORC_COK)} arasında olmalı.` : !iste && n > kullanilabilir(u.id) ? 'Bu kadar coinin yok.' : ozet(u.id).giden.some((x) => x.kim === kim && x.alan === iste) ? `${ad(kim)} önceki isteğine daha cevap vermedi.` : ''; if (hata) { ciz(); return; }
    yap(() => yaz(`borc/${yeniId()}`, { a: iste ? u.id : kim, v: iste ? kim : u.id, n, y: u.id, z: SIMDI, ...(not ? { m: not } : {}) }), iste ? `${ad(kim)} isteğini Garaj'da görecek.` : `${ad(kim)} teklifini Garaj'da görecek.`).then(() => { if (!hata && $('#br-m')) $('#br-m').value = ''; });
  });
  kok.addEventListener('input', (e) => { if (e.target.dataset.ode) e.target.dataset.yazildi = '1'; });
  kok.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.yon) { yon = b.dataset.yon; hata = bilgi = ''; ciz(); return; } if (b.dataset.n) { $('#br-n').value = b.dataset.n; return; } const { is, id } = b.dataset; const u = aktifUye(); const x = is && u ? [...Object.values(ozet(u.id)).filter(Array.isArray).flat()].find((y) => y.id === id) : null; if (!x) return;
    if (is === 'silsor') { silinecek = id; ciz(); } else if (is === 'vazgec') { silinecek = null; ciz(); } else if (is === 'sil') { silinecek = null; yap(() => yaz(`borc/${id}/sil`, SIMDI), `${ad(x.kim)} artık sana borçlu değil.`); }
    else if (is === 'red') yap(() => yaz(`borc/${id}/red`, SIMDI), x.y === u.id ? 'Geri çektin.' : 'Kabul etmedin.');
    else if (is === 'ok') { if (!x.alan && x.n > kullanilabilir(u.id)) { hata = 'Bu kadar coinin yok.'; ciz(); return; } yap(() => yaz(`borc/${id}/ok`, SIMDI), x.alan ? `${sayi(x.n)} coin aldın.` : `${sayi(x.n)} coin verdin.`); }
    else if (is === 'ode') { const en = Math.min(x.kalan, kullanilabilir(u.id)); const n = borcTutar($(`[data-ode="${id}"]`).value, en, 1); if (n === null) { hata = `1 ile ${sayi(Math.max(0, en))} arasında bir tutar yaz.`; ciz(); return; } delete $(`[data-ode="${id}"]`).dataset.yazildi; yap(() => yaz(`borc/${id}/o/${yeniId()}`, { n, z: SIMDI }), `${sayi(n)} coin ödedin.`); }
  });
  const k = [coinDinle(ciz), uyeDinle(() => { kurulu = false; ciz(); })]; return () => { kapandi = true; k.forEach((f) => f?.()); };
}
