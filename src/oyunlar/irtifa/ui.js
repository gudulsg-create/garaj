import { durum, turZamani, turId, TUR_MS, GIRIS_MS, KALKIS_MS, yolcular } from './oyun.js';
import { KASA_BAHIS, GUNLUK_OYUN } from '../../masa/kasa-mantik.js';
import { aktifUye, uyeDinle } from '../../platform/online.js';
import { dinle, yaz, onlineMumkun } from '../../platform/bulut.js';
import { coinDinle, coinVerisi, kullanilabilir, simdi, onayBekle, onayla } from '../../platform/coin.js';
import { gunNo } from '../../platform/coin-mantik.js';

const carp = n => (n / 100).toFixed(2).replace('.', ',') + '×';
const zaman = { '.sv': 'timestamp' };
const kalanOyun = u => { const g = gunNo(simdi()); return Math.max(0, GUNLUK_OYUN - Object.values(coinVerisi().defter.kasa[u] ?? {}).filter(k => gunNo(k.z) === g).length); };
export function baslat(kok, { anaSayfa }) {
  kok.innerHTML = `<section class="irt">
    <div class="oyunust"><button class="kucuk geri">← Garaj</button><h2>Yüksek İrtifa</h2></div>
    <div class="ir-veri"><span>Sevap Coin<b id="ir-elde">—</b></span><span>Giriş<b id="ir-b">10</b></span><span>Kalan hak<b id="ir-hak">—</b></span></div>
    <div class="ir-gok">
      <svg viewBox="0 0 360 240" aria-hidden="true">
        <defs>
          <linearGradient id="ir-bg" x2="0" y2="1"><stop stop-color="#101b46"/><stop offset=".59" stop-color="#334684"/><stop offset="1" stop-color="#fc927a"/></linearGradient>
          <pattern id="ir-grid" width="36" height="30" patternUnits="userSpaceOnUse"><path d="M36 0H0V30" fill="none" stroke="#c1daff" opacity=".13"/></pattern>
          <linearGradient id="ir-tail"><stop stop-color="#ffe291" stop-opacity="0"/><stop offset="1" stop-color="#ffe291"/></linearGradient>
        </defs>
        <rect width="360" height="240" fill="url(#ir-bg)"/><rect width="360" height="240" fill="url(#ir-grid)"/>
        <circle cx="270" cy="171" r="37" fill="#ffc18f"/><circle cx="270" cy="171" r="44" fill="none" stroke="#ffbf94" opacity=".4"/>
        <path fill="#696598" d="M0 200L50 171 93 191 140 161 185 193 219 171 250 191 310 155 360 180V240H0Z"/>
        <path fill="#333965" d="M0 176L69 205 108 193 141 212 231 185 286 201 360 161V240H0Z"/>
        <path fill="#162248" d="M0 203L75 217 157 207 196 223 265 205 303 211 360 188V240H0Z"/>
        <path d="M0 225H360" stroke="#ffdc87" stroke-dasharray="9 12" opacity=".6"/>
        <path id="ir-iz" fill="none" stroke="url(#ir-tail)" stroke-width="3" stroke-linecap="round"/>
        <g id="ir-jet" transform="translate(48 193) rotate(-12)">
          <path fill="#fa7656" d="M-17 -3L-30 -13H-24L-8 -5L-4 -22H3L10 -4Z"/>
          <path fill="#fff9e1" d="M-26 -4H10Q21 -3 25 2Q21 6 5 6L-23 3Z"/>
          <path fill="#142654" d="M8 -4H14L20 0H8Z"/>
          <path fill="#ffb337" d="M-25 0H24L18 3H-24ZM-8 2L-17 18H-9L10 2Z"/>
          <path stroke="#fff" stroke-width="2" d="M25 -9V12"/>
        </g>
      </svg>
      <strong id="ir-x">1,00×</strong>
    </div>


    <p role="status">Bağlanıyor…</p>
    <a class="dugme ana" id="ir-giris" href="#giris" hidden>Giriş yap</a>
    <div class="ir-sec" aria-label="Giriş tutarı">${KASA_BAHIS.map(n => `<button type="button" data-tutar="${n}">${n}</button>`).join('')}</div>
    <label>Otomatik al<select><option value="0">Elle al · sınır 15×</option><option value="150">1,50×</option><option value="200">2,00×</option><option value="300">3,00×</option><option value="500">5,00×</option></select></label>
    <button class="ir-go" disabled>Kalkış yap</button>
    <section class="ir-liste">
      <h3>Uçaktakiler <span id="ir-say"></span></h3>
      <div class="ir-satir ir-bas"><span>Oyuncu</span><span>Giriş</span><span>Aldığı ×</span><span>Ödeme</span></div>
      <div id="ir-yolcu"></div>
      <details><summary>Önceki uçuş</summary><div id="ir-once"></div></details>
    </section>
    <p class="not">Her 30 saniyede bir ortak tur açılır. İlk 10 saniyede katıl. Uçuş başladıktan sonra da diğer oyuncuları izleyebilirsin.</p>
    <p class="not">Her kalkış bir kasa hakkı kullanır ve giriş tutarı bakiyenden düşer. Uçak kaybolmadan alırsan giriş tutarı × çarpan kadar coin geri gelir. Küsurat aşağı yuvarlanır. Uçak önce kaybolursa giriş tutarını kaybedersin.</p>
    <p class="not">Elle almada sunucuya ulaşma anı geçerlidir. Bağlantı gecikmesi sonucu etkileyebilir. Uçuş başlatılamazsa giriş iade edilir. Otomatik hedef seçmezsen üst sınır 15×. Coinler gerçek paraya çevrilemez.</p>
  </section>`;
  const $ = s => kok.querySelector(s);
  const btn = $('.ir-go'), hedef = $('select'), mesaj = $('[role=status]');
  const secimler = [...kok.querySelectorAll('[data-tutar]')];
  let tutar = 10, bagli = false, bekle = false, kapali = false, hata = '', kes, sonId, hataTuru;
  function ciz(deger) {
    const t = Math.log(deger / 100) / Math.log(15);
    const x = 48 + 275 * t, y = 193 - 36 * t - 120 * t * t;
    $('#ir-iz').setAttribute('d', `M8 201L48 193 Q${48+137.5*t} ${193-18*t} ${x} ${y}`);
    $('#ir-jet').setAttribute('transform', `translate(${x} ${y}) rotate(${-Math.atan((36+240*t)/275)*180/Math.PI})`);
    $('#ir-x').textContent = carp(deger);
  }
  const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const say = ms => Math.max(0, Math.ceil(ms / 1000)) + ' sn';
  function satirlar(liste, ben, an) {
    if (!liste.length) return '<p class="not">Bu turda henüz kimse yok.</p>';
    return liste.map(k => {
      const bitti = k.bitti && an >= k.bitis;
      const etiket = bitti ? (k.iade ? 'İade' : k.odeme ? carp(k.kat) : 'Kaçırdı') : an < k.basla ? 'Hazır' : 'Havada';
      return `<div class="ir-satir${ben === k.uye ? ' ir-ben' : ''}">
        <b>${esc(k.ad)}${ben === k.uye ? ' (sen)' : ''}</b>
        <span>${k.bahis} <small>coin</small></span>
        <strong class="${bitti && !k.iade ? k.odeme ? 'ir-aldi' : 'ir-kacti' : ''}">${etiket}</strong>
        <span>${bitti ? k.odeme : '—'}</span></div>`;
    }).join('');
  }
  let etkinTur, liste = [], onceki = [], sonListe, sonOnceki;
  function ekran(yenile = true) {
    if (kapali) return;
    const u = aktifUye(), d = coinVerisi(), an = simdi(), tur = turZamani(an), id = turId(tur);
    const hazir = u && d.hazir && !d.hata && !d.kasaHata && !d.salonHata;
    if (yenile || etkinTur !== tur) {
      etkinTur = tur;
      liste = hazir ? yolcular(d.defter, d.uyeler, id) : [];
      onceki = hazir ? yolcular(d.defter, d.uyeler, turId(tur - TUR_MS)) : [];
    }
    const benim = liste.find(x => x.uye === u?.id);
    const ortak = liste[0], basla = tur + KALKIS_MS;
    const giris = an < tur + GIRIS_MS;
    const havada = !!ortak && !ortak.iade && an >= basla && an < ortak.inis;
    const al = havada && !!benim && !benim.bitti && an < benim.bitis;
    const elde = hazir ? kullanilabilir(u.id) : 0;
    const hak = hazir ? kalanOyun(u.id) : 0;
    if (benim && sonId !== id) {
      sonId = id; tutar = benim.bahis; hedef.value = String(benim.hedef);
    }
    const engel = !u ? 'Sevap Coin ile oynamak için giriş yap.' : !bagli ? 'Sunucuya bağlanılıyor…' : !hazir ? 'Bakiye bekleniyor…' : bekle ? 'Sunucu onayı bekleniyor…' : '';
    const kilit = !!benim || !!engel;
    $('#ir-giris').hidden = !!u;
    $('#ir-elde').textContent = hazir ? elde : '—';
    $('#ir-hak').textContent = hazir ? hak : '—';
    $('#ir-b').textContent = tutar;
    for (const b of secimler) {
      b.disabled = kilit || Number(b.dataset.tutar) > elde;
      b.setAttribute('aria-pressed', String(tutar === Number(b.dataset.tutar)));
    }
    hedef.disabled = kilit;
    const x = havada ? Math.min(ortak.son, durum((an - basla) / 1000, 1501, 0).deger) : an >= basla && ortak?.son ? ortak.son : 100;
    ciz(x);
    $('.ir-gok').dataset.son = an >= basla && ortak?.son && !havada ? 'kacti' : '';
    const sonraki = say(tur + TUR_MS - an);
    let durumYazi;
    if (giris) durumYazi = 'Katılım açık · ' + say(tur + GIRIS_MS - an);
    else if (!ortak) durumYazi = 'Yeni tur · ' + sonraki;
    else if (an < basla) durumYazi = 'Kalkışa ' + say(basla - an);
    else if (ortak.iade) durumYazi = 'Uçuş başlamadı · Girişler iade edildi';
    else if (havada) durumYazi = benim ? 'Ortak uçuş başladı' : 'Uçuşu izliyorsun';
    else durumYazi = 'Uçuş bitti · Yeni tur ' + sonraki;
    const sonuc = benim?.bitti && !benim.iade ? (benim.odeme ? carp(benim.kat) + ' aldın · ' + benim.odeme + ' coin' : 'Kaçırdın · −' + benim.bahis + ' coin') : '';
    const uyari = giris && !benim && (!hak ? 'Günlük hakkın bitti.' : elde < tutar ? 'Bakiye yetersiz.' : '');
    const yazi = engel || (hataTuru === tur && hata) || uyari || [durumYazi, sonuc].filter(Boolean).join(' · ');
    if (mesaj.textContent !== yazi) mesaj.textContent = yazi;
    btn.disabled = !!engel || !(al || (giris && !benim && hak && elde >= tutar));
    btn.classList.toggle('havada', al);
    btn.dataset.is = al ? 'al' : 'katil';
    btn.dataset.tur = id;
    btn.textContent = al ? 'Al · ' + Math.floor(tutar * x / 100) + ' coin'
      : benim && an < basla ? 'Katıldın · ' + tutar + ' coin'
      : giris ? 'Uçağa katıl · ' + tutar + ' coin'
      : havada ? 'Uçuş sürüyor' : 'Yeni tur · ' + sonraki;
    const html = satirlar(liste, u?.id, an), eski = satirlar(onceki, u?.id, an);
    if (html !== sonListe) {
      $('#ir-yolcu').innerHTML = sonListe = html;
      $('#ir-say').textContent = liste.length + ' kişi';
    }
    if (eski !== sonOnceki) $('#ir-once').innerHTML = sonOnceki = eski;
    return { u, id, tur, al };
  }
  for (const b of secimler) b.onclick = () => { tutar = Number(b.dataset.tutar); hata = ''; ekran(); };
  btn.onclick = async () => {
    if (bekle || btn.disabled || kapali) return;
    const is = btn.dataset.is, once = btn.dataset.tur;
    const { u, id, tur, al } = ekran();
    if (!u || btn.disabled || once !== id || al !== (is === 'al')) return;
    const yol = id + (al ? '/al' : '');
    bekle = true; hata = ''; hataTuru = tur; onayBekle(yol); ekran();
    try {
      await yaz('kasa/' + u.id + '/' + yol, al ? zaman : { o: 'ucus', b: tutar, hedef: Number(hedef.value), tur, z: zaman });
    } catch {
      hata = 'İşlem onaylanmadı. Tur listesini kontrol et.';
    } finally {
      onayla(yol); await new Promise(r => setTimeout(r, 200)); // kayıt deftere düşsün
      bekle = false;
      if (!hata && !al && !coinVerisi().defter.kasa[u.id]?.[id]) hata = 'Giriş kabul edilmedi. Bakiyeni ve günlük hakkını kontrol et.';
      ekran();
    }
  };
  $('.geri').onclick = anaSayfa;
  const coinKapat = coinDinle(() => ekran()), uyeKapat = uyeDinle(() => ekran());
  const saat = setInterval(() => { if (!document.hidden) ekran(false); }, 100);
  const don = () => ekran();
  document.addEventListener('visibilitychange', don);
  if (onlineMumkun()) dinle('.info/connected', v => { bagli = v === true; ekran(); })
    .then(f => { if (kapali) f(); else kes = f; }).catch(() => { mesaj.textContent = 'Bağlantı kurulamadı.'; });
  return () => { kapali = true; clearInterval(saat); document.removeEventListener('visibilitychange', don); kes?.(); coinKapat(); uyeKapat(); };
}
