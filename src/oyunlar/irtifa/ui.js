import { durum } from './oyun.js';
import { KASA_BAHIS } from '../../masa/kasa-mantik.js';
import { aktifUye, uyeDinle } from '../../platform/online.js';
import { dinle, yaz, onlineMumkun } from '../../platform/bulut.js';
import { coinDinle, coinVerisi, kullanilabilir, simdi, onayBekle, onayla } from '../../platform/coin.js';
import { kalanOyun } from '../../platform/kasa.js';

const carp = n => (n / 100).toFixed(2).replace('.', ',') + '×';
const zaman = { '.sv': 'timestamp' };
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

    <div id="ir-turlar" aria-label="Son beş uçuşun net sonucu"></div>
    <p role="status">Bağlanıyor…</p>
    <a class="dugme ana" id="ir-giris" href="#giris" hidden>Giriş yap</a>
    <div class="ir-sec" aria-label="Giriş tutarı">${KASA_BAHIS.map(n => `<button type="button" data-tutar="${n}">${n}</button>`).join('')}</div>
    <label>Otomatik al<select><option value="0">Elle al · sınır 15×</option><option value="150">1,50×</option><option value="200">2,00×</option><option value="300">3,00×</option><option value="500">5,00×</option></select></label>
    <button class="ir-go" disabled>Kalkış yap</button>
    <p class="not">Her kalkış bir kasa hakkı kullanır ve giriş tutarı bakiyenden düşer. Uçak kaybolmadan alırsan giriş tutarı × çarpan kadar coin geri gelir. Küsurat aşağı yuvarlanır. Uçak önce kaybolursa giriş tutarını kaybedersin.</p>
    <p class="not">Elle almada sunucuya ulaşma anı geçerlidir. Bağlantı gecikmesi sonucu etkileyebilir. Sayfadan çıksan da uçuş sürer. Otomatik hedef seçmezsen üst sınır 15×. Coinler gerçek paraya çevrilemez.</p>
  </section>`;
  const $ = s => kok.querySelector(s);
  const btn = $('.ir-go'), hedef = $('select'), mesaj = $('[role=status]');
  const secimler = [...kok.querySelectorAll('[data-tutar]')];
  let tutar = 10, bagli = false, bekle = false, kapali = false, hata = '', raf, kes, sonId;
  function ciz(deger) {
    const t = Math.log(deger / 100) / Math.log(15);
    const x = 48 + 275 * t, y = 193 - 36 * t - 120 * t * t;
    $('#ir-iz').setAttribute('d', `M8 201L48 193 Q${48+137.5*t} ${193-18*t} ${x} ${y}`);
    $('#ir-jet').setAttribute('transform', `translate(${x} ${y}) rotate(${-Math.atan((36+240*t)/275)*180/Math.PI})`);
    $('#ir-x').textContent = carp(deger);
  }
  function ekran() {
    cancelAnimationFrame(raf);
    if (kapali) return;
    const u = aktifUye(), d = coinVerisi();
    const hazir = u && d.hazir && !d.hata && !d.kasaHata && !d.salonHata;
    const elde = hazir ? kullanilabilir(u.id) : 0;
    const hak = hazir ? kalanOyun(u.id) : 0;
    const liste = hazir ? Object.entries(d.defter.kasa[u.id] ?? {}).filter(([,k]) => k.o === 'irtifa').sort((a,b) => b[1].z - a[1].z) : [];
    const acik = liste.find(([,k]) => !k.bitti);
    const k = acik?.[1];
    if (k && sonId !== acik[0]) {
      sonId = acik[0]; tutar = k.bahis; hedef.value = String(k.hedef);
    }
    const kilit = !!k || bekle || !hazir || !bagli;
    $('#ir-giris').hidden = !!u;
    $('#ir-elde').textContent = hazir ? elde : '—';
    $('#ir-hak').textContent = hazir ? hak : '—';
    $('#ir-b').textContent = tutar;
    $('#ir-turlar').innerHTML = liste.filter(([,x]) => x.bitti).slice(0,5).map(([,x]) => {
      const net = x.odeme - x.bahis;
      return `<span class="${net >= 0 ? 'aldi' : 'kacti'}">${net > 0 ? '+' : ''}${net}</span>`;
    }).join('');
    for (const b of secimler) {
      b.disabled = kilit || Number(b.dataset.tutar) > elde;
      b.setAttribute('aria-pressed', String(tutar === Number(b.dataset.tutar)));
    }
    hedef.disabled = kilit;
    btn.disabled = kilit || !hak || elde < tutar;
    btn.classList.toggle('havada', !!k);
    btn.textContent = 'Kalkış yap · ' + tutar + ' coin';
    $('.ir-gok').dataset.son = '';
    const engel = !u ? 'Sevap Coin ile oynamak için giriş yap.' : !bagli ? 'Sunucuya bağlanılıyor…' : !hazir ? 'Bakiye bekleniyor…' : bekle ? 'Sunucu onayı bekleniyor…' : '';
    if (k) {
      const kare = () => {
        const an = simdi();
        const x = durum((an - k.basla) / 1000, 1501, k.hedef).deger;
        ciz(Math.min(k.kat, x));
        btn.disabled = !!engel || an < k.basla || an >= k.bitis;
        btn.textContent = an < k.basla ? 'Kalkış…' : an >= k.bitis ? 'Sonuç bekleniyor…' : 'Al · ' + Math.floor(tutar * x / 100) + ' coin';
        if (an < k.bitis) raf = requestAnimationFrame(kare);
      };
      mesaj.textContent = engel || hata || (k.hedef ? 'Otomatik hedef ' + carp(k.hedef) : 'Uçak kaybolmadan al!');
      kare();
    } else {
      const son = liste[0]?.[1];
      ciz(son?.kat ?? 100);
      if (son) $('.ir-gok').dataset.son = son.odeme ? 'aldi' : 'kacti';
      const sonuc = son ? (son.odeme ? 'Geri aldığın ' + son.odeme + ' coin · Net ' + (son.odeme - son.bahis) : 'Uçak kayboldu · −' + son.bahis + ' coin') : '';
      mesaj.textContent = engel || hata || [sonuc, !hak ? 'Günlük hakkın bitti.' : elde < tutar ? 'Bakiye yetersiz.' : ''].filter(Boolean).join(' · ') || 'Giriş tutarını seç.';
    }
    return { acik, u };
  }
  for (const b of secimler) b.onclick = () => { tutar = Number(b.dataset.tutar); hata = ''; ekran(); };
  btn.onclick = async () => {
    if (bekle || btn.disabled) return;
    const al = btn.classList.contains('havada');
    const { acik, u } = ekran();
    if (!u || btn.disabled || al !== !!acik) return;
    const id = acik ? acik[0] : crypto.randomUUID();
    const yol = id + (acik ? '/al' : '');
    bekle = true; hata = ''; onayBekle(yol); ekran();
    try {
      await yaz('kasa/' + u.id + '/' + yol, acik ? zaman : { o: 'irtifa', b: tutar, hedef: Number(hedef.value), z: zaman });
    } catch {
      hata = 'İşlem onaylanmadı. Bakiyeni kontrol et.';
    } finally {
      onayla(yol); await Promise.resolve();
      bekle = false;
      if (!hata && !acik && !coinVerisi().defter.kasa[u.id]?.[id]) hata = 'Giriş kabul edilmedi. Bakiyeni ve günlük hakkını kontrol et.';
      ekran();
    }
  };
  $('.geri').onclick = anaSayfa;
  const coinKapat = coinDinle(ekran), uyeKapat = uyeDinle(ekran);
  if (onlineMumkun()) dinle('.info/connected', v => { bagli = v === true; ekran(); })
    .then(f => { if (kapali) f(); else kes = f; }).catch(() => { mesaj.textContent = 'Bağlantı kurulamadı.'; });
  return () => { kapali = true; cancelAnimationFrame(raf); kes?.(); coinKapat(); uyeKapat(); };
}
