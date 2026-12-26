import { efekt } from '../../platform/efekt.js';
import { gorsel } from '../../platform/efekt-gorsel.js';
// Söyleme! — arayüz. baslat(kok, ortam) platforma bağlanır.
import { yeniMac, elBaslat, dogru, yasakDedi, pasGec, kalanSure, elSurdu, elBitir, kartEkle, deserialize, serialize, SURELER, HEDEFLER } from './oyun.js';
import { kartIstemi, kartCevabiniCoz } from './kart.js';
import { DESTE } from './deste.js';
import { sahneBagla } from '../../parti/bagla.js';
import { SOYLEME } from '../../parti/soyleme-uc.js';
import { soylemeDurumu } from '../../parti/gosteri.js';

export function baslat(kok, ortam) {
  const KAYIT = 'soyleme-v1';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  kok.innerHTML = `<div class="soyleme"><div class="oyunust"><button class="kucuk" data-garaj>← Oyunlar</button><h2>Söyleme!</h2><p class="durum"></p></div><div class="sy-icerik"></div></div>`;
  kok.querySelector('[data-garaj]').addEventListener('click', () => ortam.anaSayfa());
  const $app = kok.querySelector('.sy-icerik');
  const $durum = kok.querySelector('.durum');
  const uc = sahneBagla(kok.firstElementChild, $app, SOYLEME, (id) => { if (!S.mac) kok.querySelector(`#sy-${id}`)?.focus(); });
  const ucGoster = (sus) => uc?.goster(soylemeDurumu(S, S.mac?.el ? kalanSure(S.mac, Date.now()) : null), sus);

  let S = { ekran: 'kurulum', mac: null, gecmis: [], hata: '', ekKartlar: [], taslak: { takimlar: ['Mavi takım', 'Kırmızı takım'], sure: 60, pasHakki: 3, hedef: 30 } };
  let sample = null; let mesgul = false; let kapandi = false; let saat = null;

  const kaydet = () => { try { localStorage.setItem(KAYIT, JSON.stringify(S)); } catch { /* yok say */ } };
  try {
    const k = JSON.parse(localStorage.getItem(KAYIT) || 'null');
    if (k && k.taslak) { if (k.mac) deserialize(serialize(k.mac)); S = { ...S, ...k, hata: '' }; }
  } catch { /* bozuk kayıt: baştan */ }

  const takimAdi = (i) => S.mac.takimlar[i].ad;
  const skor = () => `<div class="sy-skor">${S.mac.takimlar.map((t, i) => `<div class="${S.mac.sira === i && !S.mac.kazanan ? 'sira' : ''}"><span>${esc(t.ad)}</span><b>${t.puan}</b></div>`).join('')}<small>Hedef ${S.mac.ayar.hedef}</small></div>`;

  function kurulum() {
    const t = S.taslak;
    const sec = (id, deger, ops, eki = '') => `<select id="${id}">${ops.map((o) => `<option value="${o}"${o === deger ? ' selected' : ''}>${o}${eki}</option>`).join('')}</select>`;
    return `<div class="kurulum">
      <section class="kart">
        <h3>Takımlar</h3><div class="ara"></div>
        <label for="sy-t0">1. takım</label><input id="sy-t0" data-takim="0" value="${esc(t.takimlar[0])}" maxlength="20" autocomplete="off">
        <div class="ara"></div>
        <label for="sy-t1">2. takım</label><input id="sy-t1" data-takim="1" value="${esc(t.takimlar[1])}" maxlength="20" autocomplete="off">
        <div class="ara"></div>
        <div class="satir">
          <div style="flex:1"><label for="sy-sure">Süre</label>${sec('sy-sure', t.sure, SURELER, ' sn')}</div>
          <div style="flex:1"><label for="sy-pas">Pas hakkı</label>${sec('sy-pas', t.pasHakki, [0, 1, 2, 3, 4, 5])}</div>
          <div style="flex:1"><label for="sy-hedef">Hedef</label>${sec('sy-hedef', t.hedef, HEDEFLER, ' puan')}</div>
        </div>
        <div class="ara"></div>
        ${S.hata ? `<p class="hata">${esc(S.hata)}</p>` : ''}
        <button id="sy-basla" class="ana">Maçı başlat</button>
        <p class="not">${DESTE.length + S.ekKartlar.length} kart hazır${S.ekKartlar.length ? ` (${S.ekKartlar.length} tanesi Claude'dan)` : ''}.</p>
      </section>
      <section class="kart">
        <h3>Nasıl oynanır?</h3>
        <ul class="kural">
          <li>Anlatıcı kartın üstündeki kelimeyi takımına anlatır; alttaki 5 kelimeyi söylemek <b>yasak</b>.</li>
          <li>Bilirlerse <b>Doğru</b> (+1). Yasak kelime ağızdan kaçarsa rakip takım <b>Yasak</b>'a basar (−1).</li>
          <li>Takılırsan <b>Pas</b> geç; elde sınırlı pas hakkın var.</li>
          <li>Süre bitince sıra öbür takıma geçer. İki takım da oynayınca hedefi geçen kazanır.</li>
        </ul>
        ${sample ? `<div class="ara"></div><h3>Claude'dan ek kart</h3><div class="ara"></div>
          <label for="sy-konu">Konu</label><input id="sy-konu" placeholder="Örn. futbol, 90'lar, Garaj'ın mekanları" maxlength="60">
          <div class="ara"></div><button id="sy-uret"${mesgul ? ' disabled' : ''}>${mesgul ? 'Claude kart yazıyor…' : '20 kart üret'}</button>` : ''}
      </section>
    </div>`;
  }

  function siraEkrani() {
    const ozet = S.mac.son ? `<p class="not">Son el — ${esc(takimAdi(S.mac.son.takim))}: ${S.mac.son.dogru} doğru, ${S.mac.son.yasak} yasak, ${S.mac.son.pas} pas</p>` : '';
    return `<div class="sahne">${skor()}
      <section class="kart sy-hazir"><div class="not">${S.mac.elSayisi + 1}. el</div>
        <div class="dev">${esc(takimAdi(S.mac.sira))} anlatıyor</div>
        <p>Cihazı anlatıcıya verin. Rakip takım ekranı görebilir, yasak kelimeleri kollasın.</p>
        ${ozet}
        <div class="eylem"><button id="sy-el" class="ana">Başla (${S.mac.ayar.sure} sn)</button><button id="sy-bitir">Maçı bitir</button></div>
      </section></div>`;
  }

  function elEkrani() {
    const el = S.mac.el;
    return `<div class="sahne">${skor()}
      <section class="kart sy-kart">
        <div class="sy-ust"><span>${esc(takimAdi(el.takim))}</span><b id="sy-sayac">${kalanSure(S.mac, Date.now())}</b></div>
        <div class="sy-kelime">${esc(el.kart.kelime)}</div>
        <ul class="sy-yasak">${el.kart.yasak.map((y) => `<li>${esc(y)}</li>`).join('')}</ul>
      </section>
      <div class="sy-butonlar">
        <button id="sy-dogru" class="sy-dogru">Doğru</button>
        <button id="sy-pasbtn"${el.pasKalan > 0 ? '' : ' disabled'}>Pas (${el.pasKalan})</button>
        <button id="sy-yasakbtn" class="ana">Yasak!</button>
      </div>
      <div class="eylem"><button id="sy-geri" class="kucuk"${S.gecmis.length ? '' : ' disabled'}>Son hamleyi geri al</button></div>
      <p class="not" style="text-align:center">Bu el: ${el.dogru} doğru · ${el.yasak} yasak · ${el.pas} pas</p>
    </div>`;
  }

  function kazananEkrani() {
    return `<div class="sahne">${skor()}<section class="kart kazanan"><div>Maçın kazananı</div><div class="dev">${esc(S.mac.kazanan)}</div>
      <p>${S.mac.takimlar.map((t) => `${esc(t.ad)} ${t.puan}`).join(' — ')}</p></section>
      <div class="eylem"><button id="sy-rovans" class="ana">Rövanş</button><button id="sy-yeni">Yeni maç kur</button></div></div>`;
  }

  function ciz() {
    $durum.textContent = S.mac ? `${S.mac.takimlar[0].ad} ${S.mac.takimlar[0].puan} – ${S.mac.takimlar[1].puan} ${S.mac.takimlar[1].ad}` : 'Yasak kelimeleri söylemeden anlat';
    const e = S.mac?.kazanan ? kazananEkrani : S.ekran === 'el' && S.mac?.el ? elEkrani : S.ekran === 'sira' && S.mac ? siraEkrani : kurulum;
    $app.innerHTML = e();
    ucGoster();
    saatAyarla();
  }

  function saatAyarla() {
    const gerek = S.ekran === 'el' && S.mac?.el && !kapandi;
    if (!gerek) { if (saat) { clearInterval(saat); saat = null; } return; }
    if (saat) return;
    saat = setInterval(tik, 250);
    tik();
  }

  let sonSaniye;
  function tik() {
    if (!S.mac?.el) return;
    const simdi = Date.now();
    if (elSurdu(S.mac, simdi)) { elSonu(); return; }
    const k = kalanSure(S.mac, simdi);
    if (k > 0 && k <= 10 && k < sonSaniye) {
      if (k % 2) efekt('tik'); else efekt('tak');
    }
    sonSaniye = k;
    const $s = kok.querySelector('#sy-sayac');
    if ($s && $s.textContent !== String(k)) { $s.textContent = String(k); ucGoster(true); }
    kok.querySelector('.sy-kart')?.classList.toggle('acil', k <= 10);
  }

  function elSonu() {
    S.mac = elBitir(S.mac); efekt('duduk'); if (S.mac.kazanan) gorsel('konfeti'); S.gecmis = []; S.ekran = 'sira';
    kaydet(); ciz();
  }

  function hamle(fn) {
    if (elSurdu(S.mac, Date.now())) { elSonu(); return; }
    S.gecmis = [...S.gecmis.slice(-20), S.mac];
    S.mac = fn(S.mac);
    if (fn === dogru) { efekt('dogru'); gorsel('yildiz'); }
    if (fn === pasGec) efekt('sayfa');
    if (fn === yasakDedi) { efekt('yasak'); gorsel('sars'); }
    S.hata = '';
    kaydet(); ciz();
  }

  async function kartUret() {
    const konu = kok.querySelector('#sy-konu')?.value.trim();
    if (!konu) { S.hata = 'Önce bir konu yaz.'; ciz(); return; }
    if (!sample || mesgul) return;
    mesgul = true; S.hata = ''; ciz();
    try {
      const r = await sample(kartIstemi(konu, 20, [...DESTE, ...S.ekKartlar].map((k) => k.kelime)), { modelTier: 'default', cache: false });
      if (kapandi) return;
      const yeni = kartCevabiniCoz(r.text);
      const var_ = new Set([...DESTE, ...S.ekKartlar].map((k) => k.kelime.toLocaleLowerCase('tr')));
      S.ekKartlar = [...S.ekKartlar, ...yeni.filter((k) => !var_.has(k.kelime.toLocaleLowerCase('tr')))];
      if (S.mac && !S.mac.kazanan) S.mac = kartEkle(S.mac, yeni);
    } catch (e) {
      if (kapandi) return;
      S.hata = e?.code === 'rate_limited' ? 'Claude şu an yoğun; biraz sonra tekrar dene.' : `Kart üretilemedi: ${e?.message || 'hata'}. Hazır desteyle oynayabilirsin.`;
    }
    mesgul = false; kaydet(); if (!kapandi) ciz();
  }

  function macKur() {
    const t = S.taslak;
    S.mac = yeniMac({ takimlar: t.takimlar, sure: t.sure, pasHakki: t.pasHakki, hedef: t.hedef, deste: [...DESTE, ...S.ekKartlar] });
    S.gecmis = []; S.hata = ''; S.ekran = 'sira';
    kaydet(); ciz();
  }

  $app.addEventListener('input', (e) => {
    const i = e.target.dataset?.takim;
    if (i != null) { S.taslak.takimlar[Number(i)] = e.target.value; kaydet(); ucGoster(); }
  });
  $app.addEventListener('change', (e) => {
    const v = Number(e.target.value);
    if (e.target.id === 'sy-sure') S.taslak.sure = v;
    if (e.target.id === 'sy-pas') S.taslak.pasHakki = v;
    if (e.target.id === 'sy-hedef') S.taslak.hedef = v;
    kaydet();
  });
  $app.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    try {
      switch (b.id) {
        case 'sy-basla': macKur(); break;
        case 'sy-uret': kartUret(); break;
        case 'sy-el': S.mac = elBaslat(S.mac, Date.now()); S.gecmis = []; S.ekran = 'el'; kaydet(); ciz(); break;
        case 'sy-dogru': hamle(dogru); break;
        case 'sy-yasakbtn': hamle(yasakDedi); break;
        case 'sy-pasbtn': hamle(pasGec); break;
        case 'sy-geri': if (S.gecmis.length) { S.mac = S.gecmis.at(-1); S.gecmis = S.gecmis.slice(0, -1); kaydet(); ciz(); } break;
        case 'sy-bitir': case 'sy-yeni': S.mac = null; S.ekran = 'kurulum'; S.gecmis = []; kaydet(); ciz(); break;
        case 'sy-rovans': macKur(); break;
        default: break;
      }
    } catch (err) { S.hata = err.message; S.ekran = S.mac ? S.ekran : 'kurulum'; ciz(); }
  });

  // Yenilemede: el sürüyorsa kalan süreyle devam, süre geçtiyse el biter.
  if (S.mac?.el) { S.ekran = 'el'; if (elSurdu(S.mac, Date.now())) { S.mac = elBitir(S.mac); S.ekran = 'sira'; S.gecmis = []; } }
  ciz();

  Promise.resolve(ortam.sample).then((s) => { sample = s || null; if (!kapandi && sample && (!S.mac || S.ekran === 'kurulum')) ciz(); }).catch(() => { sample = null; });

  return () => { kapandi = true; uc?.kapat(); if (saat) { clearInterval(saat); saat = null; } };
}
