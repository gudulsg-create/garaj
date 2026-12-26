// Pasaparolla — arayüz. baslat(kok, ortam) platforma bağlanır.
import { efekt } from '../../platform/efekt.js';

import { rekorAl, rekorYaz } from '../atari/sahne.js';
import { SURELER, EN_COK, yeniOyun, soruSec, basla, durdur, cevapla, duzelt, kalanSure, siradakiSoru, siralama, say, dogruMu, sade } from './oyun.js';
import { HARFLER, SORULAR } from './sorular.js';
import { tasSahnesi, tasKlavye, tasUst } from '../../parti/tas-uc.js';

const BUTUN = new Set(HARFLER.flatMap((h) => SORULAR[h].flatMap((x) => x.c.map(sade))));
const ADET = HARFLER.reduce((t, h) => t + SORULAR[h].length, 0);
const DURUM = { dogru: 'Doğru', yanlis: 'Yanlış', pas: 'Pas', acik: 'Açık' };

export function baslat(kok, ortam) {
  const KAYIT = 'pasaparolla-v1';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  kok.innerHTML = '<div class="pasaparolla"><div class="oyunust"><button class="kucuk" data-garaj>← Oyunlar</button><h2>Pasaparolla</h2><p class="durum"></p></div><div class="pp-icerik"></div></div>';
  kok.querySelector('[data-garaj]').addEventListener('click', () => ortam.anaSayfa());
  const $app = kok.querySelector('.pp-icerik'); const $durum = kok.querySelector('.durum');
  const $ = (s) => $app.querySelector(s);

  let S = { ekran: 'kurulum', oyun: null, taslak: { adlar: ['Sen'], sure: 180, usul: 'yaz' }, kullanilan: [], rekor: false };
  let hata = ''; let saat = null; let sonSaniye = Infinity; let kapandi = false; let uc = null; let olay = 0; let sonSoru = null; let yazi = '';
  const kaydet = () => { try { localStorage.setItem(KAYIT, JSON.stringify(S)); } catch { /* yok say */ } };
  try {
    const k = JSON.parse(localStorage.getItem(KAYIT) || 'null');
    if (k && Array.isArray(k.taslak?.adlar) && k.taslak.adlar.length && SURELER.includes(k.taslak.sure)) {
      S = { ...S, ...k };
      if (!Array.isArray(S.oyun?.oyuncular)) { S.oyun = null; S.ekran = 'kurulum'; } else S.oyun = durdur(S.oyun, Date.now());
    }
  } catch { /* bozuk kayıt: baştan */ }

  const yaziyla = () => S.taslak.usul === 'yaz';
  const dk = (ms) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const secenek = (ad, l, secili) => `<div class="pp-secenek" role="group" aria-label="${ad}">${l.map(([v, y]) => `<button data-${v[0]}="${v[1]}" aria-pressed="${v[1] === secili}">${y}</button>`).join('')}</div>`;

  function kurulum() {
    const t = S.taslak; const r = rekorAl(`pasaparolla-${t.sure}`);
    return `<div class="kurulum">
      <section class="kart">
        <h3>Kim oynuyor?</h3><div class="ara"></div>
        ${t.adlar.map((a, i) => `<div class="oyuncu"><input id="pp-ad${i}" data-ad="${i}" value="${esc(a)}" maxlength="16" autocomplete="off" aria-label="${i + 1}. oyuncunun adı" placeholder="${i + 1}. oyuncu ya da takım">${t.adlar.length > 1 ? `<button class="kucuk" data-sil="${i}" aria-label="${i + 1}. oyuncuyu çıkar">Çıkar</button>` : ''}</div>`).join('')}
        <button id="pp-ekle" class="kucuk"${t.adlar.length >= EN_COK ? ' disabled' : ''}>+ Rakip ekle</button>
        <div class="ara"></div><b>Kişi başına süre</b>${secenek('Kişi başına süre', SURELER.map((s) => [['sure', s], `${s / 60} dk`]), t.sure)}
        <div class="ara"></div><b>Cevaplar nasıl verilecek?</b>${secenek('Cevap usulü', [[['usul', 'yaz'], 'Yazarak'], [['usul', 'sunucu'], 'Sunucu okur']], t.usul)}
        <p class="not">${yaziyla() ? 'Oynayan ipucunu okur, cevabı yazar. Küçük yazım hataları sorun olmaz.' : 'Telefonu oynamayan biri tutar: ipucunu okur, cevabı görür, Doğru ya da Yanlış’a basar.'}</p>
        ${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}
        <button id="pp-basla" class="ana">Oyunu başlat</button>
        ${t.adlar.length === 1 && r ? `<p class="not">${t.sure / 60} dakikada rekorun: <b>${r} doğru</b></p>` : ''}
      </section>
      <section class="kart">
        <h3>Nasıl oynanır?</h3>
        <ul class="kural">
          <li>Çemberde A’dan Z’ye <b>${HARFLER.length} harf</b> var. Her cevap kendi harfiyle başlar.</li>
          <li>Bilemezsen <b>Pas</b> de, çember dönünce o harfe yeniden gelirsin.</li>
          <li>Rakip varsa doğru bildikçe devam edersin; <b>pas ya da yanlışta sıra geçer</b> ve süren durur.</li>
          <li>Yanlış verilen harf kapanır, bir daha sorulmaz.</li>
          <li>En çok doğrusu olan kazanır. Eşitlikte yanlışı az olan öne geçer.</li>
        </ul>
        <p class="not">Bankada ${ADET} soru var. Herkese ayrı soru gelir, sorulanlar en sona kalır.</p>
      </section></div>`;
  }

  // ---------- Oyun ekranı: tam ekran 3B masa. İskelet bir kez kurulur, sonra parçalar güncellenir ----------
  const iskelet = () => `<div class="to-tam pp-oyun">${tasUst({ geri: 'data-cik', geriAd: 'Oyunlara dön', ad: 'Pasaparolla', sag: '<button id="pp-bitir" class="to-metin">Oyunu bitir</button>' })}<ol class="to-kisi pp-skor"></ol>
    <div class="to-govde"><div class="pp-kap"><div class="pp-sahne" data-t3="yazitahta" data-yuv data-yazisiz data-k="tahta" data-sabit data-z="-14">${HARFLER.map((h, i) => { const a = (i / HARFLER.length) * 2 * Math.PI; return `<span class="pp-harf" data-yuv data-aci="${a}" data-k="h${i}" data-g="0" style="left:${(50 + 44 * Math.sin(a)).toFixed(2)}%;top:${(50 - 44 * Math.cos(a)).toFixed(2)}%">${h}</span>`; }).join('')}
      <div class="pp-orta"><div class="pp-sayac" role="timer"></div><div class="pp-metin" aria-live="polite"></div></div></div></div>
    <div class="pp-taraf"><div class="pp-son to-yazi" role="status"></div><div class="pp-alt"></div></div></div></div>`;

  function sonHtml(o) {
    const x = o.son; if (!x) return '';
    const p = o.oyuncular[x.oyuncu]; const q = p.cember[x.yer]; const kim = o.oyuncular.length > 1 ? `${esc(p.ad)}: ` : '';
    if (x.sonuc === 'sure') return `<span class="pp-kotu">${kim}Süre bitti!</span>`;
    if (x.sonuc === 'pas') return `<span>${kim}${q.h} pas geçildi</span>`;
    const iyi = x.sonuc === 'dogru';
    return `<span class="${iyi ? 'pp-iyi' : 'pp-kotu'}">${kim}${iyi ? 'Doğru!' : 'Yanlış. Cevap:'} ${esc(q.c[0])}</span>${iyi && yaziyla() ? '' : `<button id="pp-duzelt" class="kucuk">${iyi ? 'Yanlış say' : 'Doğru say'}</button>`}`;
  }

  function oyunCiz() {
    const o = S.oyun; const p = o.oyuncular[o.sira]; const q = siradakiSoru(o); const oynuyor = o.asama === 'oyun';
    if (!$('.pp-oyun')) $app.innerHTML = iskelet();
    const cok = o.oyuncular.length > 1;
    $('.pp-skor').innerHTML = o.oyuncular.map((x, i) => `<li class="${cok && i === o.sira ? 'ben' : ''} ${x.kalan <= 0 ? 'yok' : ''}"><div><span>${esc(x.ad)}</span><b>${say(x, 'dogru')}</b> <small>doğru, ${say(x, 'yanlis')} yanlış${cok && i !== o.sira ? `, ${dk(x.kalan)}` : ''}</small></div></li>`).join('');
    $app.querySelectorAll('.pp-harf').forEach((e, i) => { const x = p.cember[i]; const simdi = i === p.yer; e.className = `pp-harf ${simdi ? 'simdi' : ''}`; e.dataset.t3 = simdi ? 'vurgu' : { dogru: 'dogru', yanlis: 'kirmizi', pas: 'yer' }[x.d] ?? 'mavi'; e.toggleAttribute('data-buyuk', simdi); e.dataset.z = simdi ? 22 : 6;
      delete e.dataset.ara;
      if (o.son?.yer === i && olay) {
        if (o.son.oyuncu !== o.sira) e.dataset.ara = { dogru: 'dogru', yanlis: 'kirmizi', pas: 'yer' }[o.son.sonuc] ?? 'soluk';
        e.dataset.olay = String(olay); e.dataset.hareket = o.son.sonuc === 'pas' ? 'pas' : 'ac';
      } else { delete e.dataset.olay; delete e.dataset.hareket; } e.toggleAttribute('data-canli', simdi && oynuyor); e.setAttribute('aria-label', `${x.h}: ${DURUM[x.d ?? 'acik']}`); });
    const soru = oynuyor ? `${o.sira}-${p.yer}-${olay}` : `hazir-${o.sira}`;
    $('.pp-oyun').dataset.tepki = olay ? `${o.son?.sonuc}-${olay}` : '';
    $('.pp-sahne').dataset.yon = String(p.yer * 2 * Math.PI / HARFLER.length);
    if (sonSoru !== soru) $('.pp-metin').innerHTML = oynuyor
      ? `<div class="pp-levha"><div class="pp-baslik">${esc(q.h)} ile başlıyor</div><p class="pp-soru">${esc(q.s)}</p></div>`
      : `<div class="pp-baslik">${cok ? 'Sıra' : 'Hazır mısın?'}</div><div class="dev">${esc(p.ad)}</div><button id="pp-devam" data-t3="vurgu" data-k="devam" data-z="10">${p.kalan < o.sure * 1000 ? 'Devam et' : 'Başla'}</button>`;
    sonSoru = soru;
    const $alt = $('.pp-alt'); const tur = oynuyor ? S.taslak.usul : 'bos';
    if ($alt.dataset.tur !== tur) {
      $alt.dataset.tur = tur;
      $alt.innerHTML = tur === 'yaz' ? `<div class="pp-yaz"><p class="pp-cevabin" aria-live="polite"></p><button id="pp-pas" data-t3="yer" data-k="pas" data-sabit>Pas</button></div>${tasKlavye(undefined, { tam: true })}`
        : tur === 'sunucu' ? '<p class="pp-cevap to-yazi">Cevap: <b></b></p><div class="to-dugmeler buyuk"><button id="pp-yanlis" data-t3="kirmizi" data-k="yanlis" data-sabit>Yanlış</button><button id="pp-pas" data-t3="yer" data-k="pas" data-sabit>Pas</button><button id="pp-dogru" data-t3="dogru" data-k="dogru" data-sabit>Doğru</button></div>' : '';
    }
    yazi = ''; if (tur === 'yaz') yaziCiz();
    if (tur === 'sunucu') $('.pp-cevap b').textContent = q.c.join(' ya da ');
    $('.pp-son').innerHTML = sonHtml(o);
    sayacYaz(); uc ??= tasSahnesi(); uc.bagla($('.to-tam'));
  }
  const yaziCiz = () => { const e = $('.pp-cevabin'); if (!e) return; e.innerHTML = yazi ? esc(yazi.toLocaleUpperCase('tr')) : `<small>${esc(siradakiSoru(S.oyun).h)} ile başlayan cevabı yaz</small>`; };
  /** Ekrandaki ya da bilgisayardaki klavyeden bir tuş: harf, 'sil' ya da 'gir'. */
  const tusla = (t) => { if (S.oyun?.asama !== 'oyun' || !yaziyla()) return; if (t === 'gir') { yazilan(); return; } if (t === 'sil') yazi = yazi.slice(0, -1); else if (yazi.length < 40) { yazi += t; efekt('tik'); } yaziCiz(); };

  function sayacYaz() {
    const k = kalanSure(S.oyun, Date.now()); const e = $('.pp-sayac'); if (!e) return k;
    const y = dk(k); if (e.textContent !== y) e.textContent = y;
    e.classList.toggle('acil', k <= 10000);
    return k;
  }

  function bitisCiz() {
    const o = S.oyun; const l = siralama(o); const bir = l.filter((x) => x.derece === 1); const tek = l.length === 1;
    const baslik = tek ? `${l[0].dogru} / ${HARFLER.length}` : bir.length > 1 ? `Berabere: ${bir.map((x) => esc(x.ad)).join(', ')}` : `${esc(bir[0].ad)} kazandı!`;
    const alt = tek ? (S.rekor ? 'Yeni rekor!' : l[0].dogru === HARFLER.length ? 'Çember tamam!' : `Rekorun: ${rekorAl(`pasaparolla-${o.sure}`)} doğru`) : 'Oyun bitti';
    $app.innerHTML = `<div class="sahne pp-bitis"><div class="to-tam to-kucuk pp-final ${uc ? 'pp-geldi' : ''}" data-tepki="${o.son?.sonuc}-${olay}"><div class="pp-kap"><div class="pp-sahne" data-t3="yazitahta" data-yazisiz data-yuv data-k="tahta" data-sabit data-z="-14">
        ${o.oyuncular[o.sira].cember.map((x, i) => {
          const a = 2 * Math.PI * i / HARFLER.length;
          return `<span class="pp-harf" data-k="h${i}" data-yuv data-hareket="patla" data-olay="son" data-g="${i * 38}" data-t3="${{ dogru: 'dogru', yanlis: 'kirmizi', pas: 'yer' }[x.d] ?? 'mavi'}" style="left:${50 + 44 * Math.sin(a)}%;top:${50 - 44 * Math.cos(a)}%">${x.h}</span>`;
        }).join('')}
        <div class="pp-orta"><div class="pp-odul"><div>${alt}</div><div class="dev">${baslik}</div></div></div>
      </div></div></div>
      ${tek ? '' : `<section class="kart"><table class="tablo"><tbody>${l.map((x) => `<tr><td>${x.derece}. <b>${esc(x.ad)}</b></td><td>${x.dogru} doğru, ${x.yanlis} yanlış</td></tr>`).join('')}</tbody></table></section>`}
      <div class="eylem"><button id="pp-tekrar" class="ana">Yeni sorularla tekrar</button><button id="pp-kurulum">Kuruluma dön</button></div>
      ${o.oyuncular.map((p) => `<section class="kart pp-dokum"><details${tek ? ' open' : ''}><summary>${tek ? 'Bütün cevaplar' : `${esc(p.ad)}: bütün cevaplar`}</summary><ol>${p.cember.map((x) => `<li class="${x.d ?? ''}"><i aria-hidden="true">${x.h}</i><span><b>${esc(x.c[0])}</b><small>${esc(x.s)}</small></span><em>${DURUM[x.d ?? 'acik']}</em></li>`).join('')}</ol></details></section>`).join('')}</div>`;
  }

  function ciz() {
    const o = S.oyun; const oyunda = S.ekran === 'oyun' && o;
    $durum.textContent = oyunda ? '' : 'A’dan Z’ye harf çemberi';
    if (!oyunda) { sonSoru = null; uc?.kapat(); uc = null; }
    if (!oyunda) $app.innerHTML = kurulum(); else if (o.asama === 'bitti') { bitisCiz(); uc ??= tasSahnesi(); uc.bagla($('.pp-final'), 1800); } else oyunCiz();
    const gerek = !kapandi && oyunda && o.asama === 'oyun';
    if (gerek && !saat) saat = setInterval(tik, 200); else if (!gerek && saat) { clearInterval(saat); saat = null; }
  }

  function tik() {
    if (S.oyun?.asama !== 'oyun') return;
    const k = sayacYaz(); const s = Math.ceil(k / 1000);
    if (s > 0 && s <= 10 && s < sonSaniye) efekt(s % 2 ? 'tik' : 'tak');
    sonSaniye = s;
    if (k <= 0) hamle((o) => cevapla(o, 'pas', Date.now()));
  }

  function hamle(fn, sesli = true) {
    const once = S.oyun; const o = fn(once); S.oyun = o; sonSaniye = Infinity;
    if (sesli) {
      olay++;
      const r = o.son?.sonuc;
      if (r === 'dogru') efekt('dogru'); else if (r === 'yanlis') efekt('hata'); else if (r === 'pas') efekt('gecis'); else if (r === 'sure') efekt('duduk');
    }
    if (o.asama === 'bitti') bitir();
    kaydet(); ciz();
    if (o.asama === 'bitti' && once.asama !== 'bitti') window.scrollTo(0, 0);
  }

  function bitir() {
    const o = S.oyun; S.rekor = o.oyuncular.length === 1 && rekorYaz(`pasaparolla-${o.sure}`, say(o.oyuncular[0], 'dogru'));
    efekt(S.rekor ? 'rekor' : 'kazan');
  }

  function kur() {
    const t = S.taslak; hata = ''; sonSoru = null; olay = 0; uc?.kapat(); uc = null;
    try {
      const cemberler = soruSec({ sorular: SORULAR, harfler: HARFLER, adet: t.adlar.length, kullanilan: S.kullanilan });
      S.oyun = yeniOyun({ adlar: t.adlar, sure: t.sure, cemberler });
      const bu = cemberler.flat().map((x) => x.c[0]); const yeni = new Set(bu);
      S.kullanilan = [...S.kullanilan.filter((x) => !yeni.has(x)), ...bu]; S.ekran = 'oyun'; S.rekor = false;
      $app.innerHTML = '';
    } catch (e) { hata = e.message; }
    kaydet(); ciz(); window.scrollTo(0, 0);
  }

  function yazilan() {
    const y = sade(yazi); if (!y) return;
    if (y === 'pas' || y === 'pasaparola' || y === 'pasaparolla') { hamle((o) => cevapla(o, 'pas', Date.now())); return; }
    const d = dogruMu(yazi, siradakiSoru(S.oyun).c, BUTUN);
    hamle((o) => cevapla(o, d ? 'dogru' : 'yanlis', Date.now()));
  }

  $app.addEventListener('input', (e) => { const i = e.target.dataset?.ad; if (i != null) { S.taslak.adlar[Number(i)] = e.target.value; kaydet(); } });
  const klavye = (e) => { if (S.oyun?.asama !== 'oyun' || !yaziyla() || e.ctrlKey || e.metaKey || e.altKey || (e.key === 'Enter' && e.target.closest?.('button,a'))) return; const t = e.key === 'Enter' ? 'gir' : e.key === 'Backspace' ? 'sil' : /^[\p{L}\d ]$/u.test(e.key) ? e.key.toLocaleLowerCase('tr') : null; if (!t) return; e.preventDefault(); tusla(t); };
  document.addEventListener('keydown', klavye);
  let bitirSor = null;
  $app.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const t = S.taslak; const simdi = Date.now();
    if ('cik' in b.dataset) { ortam.anaSayfa(); return; } if (b.dataset.harf) { tusla(b.dataset.harf); return; } if ('gir' in b.dataset) { tusla('gir'); return; } if (b.dataset.sil === '') { tusla('sil'); return; }
    if (b.dataset.sil != null) { t.adlar.splice(Number(b.dataset.sil), 1); hata = ''; kaydet(); ciz(); return; }
    if (b.dataset.sure) { t.sure = Number(b.dataset.sure); kaydet(); ciz(); return; }
    if (b.dataset.usul) { t.usul = b.dataset.usul; kaydet(); ciz(); return; }
    const cevap = { 'pp-pas': 'pas', 'pp-dogru': 'dogru', 'pp-yanlis': 'yanlis' }[b.id];
    if (cevap) { if (S.oyun.asama === 'oyun') hamle((o) => cevapla(o, cevap, simdi)); return; }
    switch (b.id) {
      case 'pp-ekle': t.adlar.push(`${t.adlar.length + 1}. oyuncu`); hata = ''; kaydet(); ciz(); break;
      case 'pp-basla': case 'pp-tekrar': kur(); break;
      case 'pp-devam': hamle((o) => basla(o, Date.now()), false); break;
      case 'pp-duzelt': hamle((o) => duzelt(o, simdi)); break;
      case 'pp-bitir': // ikinci basışta biter (onay kutusu her yerde açılmıyor)
        if (!bitirSor) { b.textContent = 'Emin misin?'; bitirSor = setTimeout(() => { bitirSor = null; if (b.isConnected) b.textContent = 'Oyunu bitir'; }, 3000); break; }
        clearTimeout(bitirSor); bitirSor = null; hamle((o) => ({ ...durdur(o, simdi), asama: 'bitti' }), false); break;
      case 'pp-kurulum': S.oyun = null; S.ekran = 'kurulum'; kaydet(); ciz(); break;
      default: break;
    }
  });

  // Sayfa gizlenince süre durur, soru kapanır.
  const dur = () => { if (S.oyun?.asama === 'oyun') { S.oyun = durdur(S.oyun, Date.now()); kaydet(); if (!kapandi) ciz(); } };
  const gorunum = () => { if (document.hidden) dur(); };
  document.addEventListener('visibilitychange', gorunum); window.addEventListener('pagehide', dur);
  ciz();
  return () => { kapandi = true; dur(); if (saat) clearInterval(saat); clearTimeout(bitirSor); uc?.kapat(); document.removeEventListener('keydown', klavye); document.removeEventListener('visibilitychange', gorunum); window.removeEventListener('pagehide', dur); };
}
