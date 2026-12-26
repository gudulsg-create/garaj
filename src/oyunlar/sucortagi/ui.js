import { sesAcik } from '../../platform/kasa-sesi.js';
import { efekt } from '../../platform/efekt.js';
import { onlineSecim } from '../../platform/online-secim.js';
import { gorsel } from '../../platform/efekt-gorsel.js';
// Suç Ortağı — arayüz. Tek telefon moderatördür. baslat(kok, ortam) platforma bağlanır.
import { SURELER, ROL_ADI, kotuMu, ayarHatasi, yeniOyun, ortaklar, turBaslat, kalanSure, esitlik, idam, geriAl, cezaEkibi } from './oyun.js';
import { CEZALAR, cezaIstemi, cezaCevabiniCoz } from './cezalar.js';

const ROL_ACIKLAMA = {
  hirsiz: 'Kötüsün. Ortaklarınla birlikte masumları oylamada ele, yakalanma.',
  azmettirici: 'Kötüsün. Hırsızı koru, masumları birbirine düşür, yakalanma.',
  hakim: 'Masumsun ve gizli hakimsin. Masumlar kazanırsa kaybedenlerin cezasına sen karar verirsin.',
  cellat: 'Masumsun ve gizli cellatsın. Masumlar kazanırsa cezayı sen uygularsın.',
  koylu: 'Masumsun. Hırsızı ve azmettiriciyi bulup oylamayla ele.',
};

const GECE = [
  { metin: 'Herkes gözünü kapatsın.', sn: 5 },
  { metin: 'Hırsız ve azmettirici, gözlerinizi açın ve birbirinize bakın.', sn: 10 },
  { metin: 'Hırsız ve azmettirici, gözlerinizi kapatın.', sn: 4 },
  { metin: 'Herkes gözünü açsın. Gündüz başladı!', sn: 0 },
];

import { sahneBagla, tikla } from '../../parti/bagla.js';
import { MASA } from '../../parti/masa-uc.js';
import { sucDurumu } from '../../parti/durum.js';

export function baslat(kok, ortam) {
  const KAYIT = 'sucortagi-v1';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  kok.innerHTML = `<div class="sucortagi"><div class="oyunust"><button class="kucuk" data-garaj>← Oyunlar</button><h2>Suç Ortağı</h2><p class="durum"></p></div><div class="so-icerik"></div></div>`;
  kok.querySelector('[data-garaj]').addEventListener('click', () => ortam.anaSayfa());
  const $app = kok.querySelector('.so-icerik');
  const $durum = kok.querySelector('.durum');
  const uc = sahneBagla(kok.firstElementChild, $app, MASA, (id) => {
    if (S.ekran === 'kurulum') { kok.querySelector(`#so-ad-${id}`)?.focus(); return; }
    if (S.ekran === 'dagitim') { if (id === 'kart' || Number(id) === S.dagitim.sira) tikla(kok, S.dagitim.acik ? '#so-gizle' : '#so-goster'); return; }
    if (S.ekran === 'gunduz') tikla(kok, `[data-oy="${id}"]`);
  });
  const rolKarti = () => { const i = S.dagitim.sira; const p = S.oyun.oyuncular[i]; const ort = ortaklar(S.oyun, i); return { ust: p.ad, buyuk: ROL_ADI[p.rol], alt: kotuMu(p.rol) ? (ort.length ? `Ortakların: ${ort.join(', ')}` : 'Bu oyunda tek kötü sensin') : ROL_ACIKLAMA[p.rol] }; };
  const ucGoster = (sus) => {
    if (!uc) return; const a = S.ekran === 'gece' && S.gece ? GECE[S.gece.adim] : null;
    uc.goster(sucDurumu(S, { k: S.oyun?.bitis != null ? kalanSure(S.oyun, Date.now()) : null, kart: S.ekran === 'dagitim' && S.dagitim.acik ? rolKarti() : null, sn: a?.sn ? Math.max(0, Math.ceil((S.gece.bitis - Date.now()) / 1000)) : null, geceMetin: a?.metin ?? '' }), sus);
  };

  const karistir = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const yeniCeza = () => ({ oneriler: karistir(CEZALAR).slice(0, 6), secilen: '', ekler: [] });

  let S = {
    ekran: 'kurulum', oyun: null, hata: '',
    taslak: { adlar: ['', '', '', '', ''], hirsiz: 1, azmettirici: 1, sure: 3 },
    dagitim: { sira: 0, acik: false }, gece: null,
    secili: null, esitlikModu: false, esitSecim: [], sonOlen: null, uyarilan: null,
    ceza: yeniCeza(),
  };
  let sample = null; let mesgul = false; let kapandi = false; let saat = null;

  const kaydet = () => { try { localStorage.setItem(KAYIT, JSON.stringify(S)); } catch { /* yok say */ } };
  try {
    const k = JSON.parse(localStorage.getItem(KAYIT) || 'null');
    if (k && k.taslak && Array.isArray(k.taslak.adlar)) {
      S = { ...S, ...k, hata: '', secili: null };
      S.dagitim = { sira: k.dagitim?.sira ?? 0, acik: false }; // yenilemede rol kartı kapalı gelir
      if (S.ekran !== 'kurulum' && !S.oyun) S.ekran = 'kurulum';
    }
  } catch { /* bozuk kayıt: baştan */ }

  const soyle = (metin) => {
    if (!sesAcik()) return; try { const u = new SpeechSynthesisUtterance(metin); u.lang = 'tr-TR'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* ses yok */ }
  };
  const ad = (i) => S.oyun.oyuncular[i].ad;
  const mmss = (sn) => `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`;
  const sayiSec = (id, deger, min, max) => `<select id="${id}">${Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => `<option value="${n}"${n === deger ? ' selected' : ''}>${n}</option>`).join('')}</select>`;

  function kurulum() {
    const t = S.taslak;
    const adlar = t.adlar.map((x) => x.trim());
    const kotu = t.hirsiz + t.azmettirici;
    return `${onlineSecim('sucortagi')}<div class="kurulum">
      <section class="kart">
        <h3>Oyuncular (${t.adlar.length})</h3><div class="ara"></div>
        <div>${t.adlar.map((a, i) => `<div class="oyuncu"><input id="so-ad-${i}" data-i="${i}" placeholder="${i + 1}. oyuncunun adı" value="${esc(a)}" maxlength="20" autocomplete="off">${t.adlar.length > 5 ? `<button class="kucuk" data-sil="${i}" aria-label="Oyuncuyu çıkar">Çıkar</button>` : ''}</div>`).join('')}</div>
        <button id="so-ekle" class="kucuk"${t.adlar.length >= 16 ? ' disabled' : ''}>+ Oyuncu ekle</button>
        <div class="ara"></div>
        <div class="satir">
          <div style="flex:1"><label for="so-hirsiz">Hırsız</label>${sayiSec('so-hirsiz', t.hirsiz, 1, 5)}</div>
          <div style="flex:1"><label for="so-azm">Azmettirici</label>${sayiSec('so-azm', t.azmettirici, 0, 5)}</div>
          <div style="flex:1"><label for="so-sure">Tur süresi</label><select id="so-sure">${SURELER.map((d) => `<option value="${d}"${d === t.sure ? ' selected' : ''}>${d} dk</option>`).join('')}</select></div>
        </div>
        <p class="not">${kotu} kötü · ${adlar.length - kotu} masum (1 hakim, 1 cellat, ${Math.max(0, adlar.length - kotu - 2)} köylü)</p>
        ${S.hata ? `<p class="hata">${esc(S.hata)}</p>` : ''}
        <button id="so-basla" class="ana">Rolleri dağıt</button>
      </section>
      <section class="kart">
        <h3>Nasıl oynanır?</h3>
        <ul class="kural">
          <li>Telefon elden ele dolaşır; herkes rolünü <b>gizlice</b> görür. Hakim ve cellat da gizlidir.</li>
          <li><b>Gece</b> herkes gözünü kapatır; hırsız ve azmettirici açıp birbirini görür. Telefon sesli yönetir.</li>
          <li><b>Gündüz</b> süre işlerken tartışın, el kaldırarak oylayın. En çok oyu alan ölür; rolü açıklanmaz. Eşitlikte berabere kalanlar arasında tekrar oylanır.</li>
          <li>Bütün kötüler ölünce <b>masumlar</b>, kötüler masumlardan fazla olunca <b>kötüler</b> kazanır.</li>
          <li><b>Ceza:</b> masumlar kazanırsa hakim karar verir, cellat uygular. Kötüler kazanırsa hırsız hakim, azmettirici cellat olur.</li>
        </ul>
      </section>
    </div>`;
  }

  function dagitimEkrani() {
    const { sira, acik } = S.dagitim;
    const p = S.oyun.oyuncular[sira];
    const sayac = `<div class="not">${sira + 1} / ${S.oyun.oyuncular.length}</div>`;
    if (!acik) {
      return `<div class="sahne"><section class="kart so-merkez">${sayac}
        <p>Telefonu ver:</p><div class="dev">${esc(p.ad)}</div>
        <p class="not">Başkası ekrana bakmasın.</p>
        <div class="eylem"><button id="so-goster" class="ana">Ben ${esc(p.ad)}'im, rolümü göster</button></div>
      </section></div>`;
    }
    const ort = ortaklar(S.oyun, sira);
    return `<div class="sahne"><section class="kart so-merkez so-rol">${sayac}
      <p>${esc(p.ad)}, rolün:</p><div class="dev">${ROL_ADI[p.rol]}</div>
      <p>${ROL_ACIKLAMA[p.rol]}</p>
      ${kotuMu(p.rol) ? `<p><b>${ort.length ? `Ortakların: ${ort.map(esc).join(', ')}` : 'Bu oyunda tek kötü sensin.'}</b></p>` : ''}
      <div class="eylem"><button id="so-gizle" class="ana">Gördüm, gizle</button></div>
    </section></div>`;
  }

  function geceEkrani() {
    const g = S.gece;
    if (!g) {
      return `<div class="sahne"><section class="kart so-merkez"><div class="dev">Gece</div>
        <p>Telefonu masaya koyun. Başlayınca telefon adımları sesli okur:</p>
        <ol class="kural so-sol">${GECE.map((a) => `<li>${a.metin}</li>`).join('')}</ol>
        <div class="eylem"><button id="so-gece" class="ana">Geceyi başlat</button><button id="so-geceatla">Atla</button></div>
      </section></div>`;
    }
    const a = GECE[g.adim];
    return `<div class="sahne"><section class="kart so-merkez so-gece"><div class="dev">${esc(a.metin)}</div>
      ${a.sn ? `<b id="so-sayac" class="so-sayac">${Math.max(0, Math.ceil((g.bitis - Date.now()) / 1000))}</b>` : `<div class="eylem"><button id="so-gunduz" class="ana">Gündüze geç</button></div>`}
    </section></div>`;
  }

  function gunduzEkrani() {
    const o = S.oyun;
    const canlilar = o.oyuncular.map((p, i) => ({ ...p, i })).filter((p) => p.canli);
    const olular = o.olumler.map((i) => ad(i));
    const geriBtn = `<button id="so-geri" class="kucuk"${o.olumler.length ? '' : ' disabled'}>Son ölümü geri al</button>`;
    const oluListe = olular.length ? `<p class="not">Ölenler (rolleri gizli): ${olular.map((x) => `<s>${esc(x)}</s>`).join(', ')}</p>` : '';
    if (o.bitis == null) {
      return `<div class="sahne"><section class="kart so-merkez">
        ${S.sonOlen != null ? `<div class="dev">${esc(ad(S.sonOlen))} öldü</div><p>Rolü oyun sonuna kadar gizli.</p>` : '<div class="dev">Gündüz</div>'}
        <p>Kalan ${canlilar.length} kişi. Tartışma ve oylama için ${o.ayar.sure} dakikanız var.</p>
        <div class="eylem"><button id="so-tur" class="ana">${o.tur}. turu başlat</button>${geriBtn}</div>
        ${oluListe}
      </section></div>`;
    }
    const k = kalanSure(o, Date.now());
    const aday = o.adaylar;
    const secilebilir = (i) => !aday || aday.includes(i);
    let alt;
    if (S.secili != null) {
      alt = `<section class="kart so-merkez so-onay"><div class="dev">${esc(ad(S.secili))} ölsün mü?</div>
        <div class="eylem"><button id="so-olsun" class="ana">Evet, en çok oyu aldı</button><button id="so-vazgec">Vazgeç</button></div></section>`;
    } else if (S.esitlikModu) {
      alt = `<div class="eylem"><button id="so-tekrar" class="ana"${S.esitSecim.length >= 2 ? '' : ' disabled'}>Bu ${S.esitSecim.length} kişi arasında tekrar oylat</button><button id="so-esitvazgec">Vazgeç</button></div>`;
    } else {
      alt = `<div class="eylem"><button id="so-esit">Berabere kaldı</button>${geriBtn}<button id="so-terk" class="kucuk">Oyunu bitir</button></div>`;
    }
    return `<div class="sahne">
      <section class="kart so-merkez so-saat ${k <= 15 ? 'acil' : ''}">
        <div class="not">${o.tur}. tur${aday ? ' · tekrar oylama' : ''}</div>
        <b id="so-sayac" class="so-sayac">${mmss(k)}</b>
        <div id="so-uyari">${k === 0 ? '<b>Süre doldu, oylayın!</b>' : aday ? `Sadece ${aday.map((i) => esc(ad(i))).join(', ')} arasında oylayın.` : 'Tartışın, sonra el kaldırarak oylayın.'}</div>
      </section>
      <p class="not">${S.esitlikModu ? 'Berabere kalanları seç:' : 'En çok oyu alana dokun:'}</p>
      <div class="so-oyuncular">${canlilar.map((p) => `<button data-oy="${p.i}" class="${S.esitSecim.includes(p.i) && S.esitlikModu ? 'secili' : ''}${S.secili === p.i ? ' secili' : ''}"${secilebilir(p.i) ? '' : ' disabled'}>${esc(p.ad)}</button>`).join('')}</div>
      ${alt}
      ${oluListe}
    </div>`;
  }

  function bitisEkrani() {
    const o = S.oyun;
    const masum = o.kazanan === 'masum';
    return `<div class="sahne">
      <section class="kart kazanan ${masum ? '' : 'so-kotu'}"><div>Oyun bitti</div><div class="dev">${masum ? 'Masumlar kazandı!' : 'Kötüler kazandı!'}</div></section>
      <section class="kart"><h3>Roller</h3>
        <table class="tablo">${o.oyuncular.map((p) => `<tr><td>${p.canli ? esc(p.ad) : `<s>${esc(p.ad)}</s>`}</td><td class="${kotuMu(p.rol) ? 'so-kirmizi' : ''}">${ROL_ADI[p.rol]}</td></tr>`).join('')}</table>
      </section>
      <div class="eylem"><button id="so-cezaya" class="ana">Cezaya geç</button><button id="so-geriac" class="kucuk">Son ölümü geri al</button></div>
    </div>`;
  }

  function cezaEkrani() {
    const o = S.oyun;
    const e = cezaEkibi(o);
    const kaybeden = o.kazanan === 'masum' ? 'Kötüler' : 'Masumlar';
    const kaybedenler = o.oyuncular.filter((p) => (o.kazanan === 'masum' ? kotuMu(p.rol) : !kotuMu(p.rol))).map((p) => p.ad);
    const c = S.ceza;
    return `<div class="sahne">
      <section class="kart so-merkez">
        <p>${kaybeden} kaybetti: ${kaybedenler.map(esc).join(', ')}</p>
        <p>Cezaya <b>${e.karar.map(esc).join(' ve ')}</b> karar veriyor, <b>${e.uygulayan.map(esc).join(' ve ')}</b> uyguluyor.</p>
        ${c.secilen ? `<div class="so-ceza">${esc(c.secilen)}</div>` : '<p class="not">Aşağıdan bir ceza seç ya da kendin yaz.</p>'}
      </section>
      <section class="kart"><h3>Öneriler</h3><div class="ara"></div>
        <div class="so-oneriler">${[...c.ekler, ...c.oneriler].map((x, i) => `<button data-ceza="${i}" class="${x === c.secilen ? 'secili' : ''}">${esc(x)}</button>`).join('')}</div>
        <div class="ara"></div>
        <div class="satir"><button id="so-baska" class="kucuk">Başka öner</button>${sample ? `<button id="so-claude" class="kucuk"${mesgul ? ' disabled' : ''}>${mesgul ? 'Claude düşünüyor…' : "Claude'dan öner"}</button>` : ''}</div>
        <div class="ara"></div>
        <label for="so-ozel">Kendi cezanı yaz</label>
        <div class="oyuncu"><input id="so-ozel" maxlength="120" autocomplete="off" placeholder="Örn. bir hafta grubun fotoğrafçısı olur"><button id="so-ozelsec" class="kucuk">Seç</button></div>
        ${S.hata ? `<p class="hata">${esc(S.hata)}</p>` : ''}
      </section>
      <div class="eylem"><button id="so-yeni" class="ana">Yeni oyun (aynı oyuncular)</button><button id="so-bitise" class="kucuk">Rollere dön</button></div>
    </div>`;
  }

  function ciz() {
    const o = S.oyun;
    $durum.textContent = !o ? 'Hırsızı ve azmettiriciyi bul' : o.kazanan ? (o.kazanan === 'masum' ? 'Masumlar kazandı' : 'Kötüler kazandı')
      : `${o.oyuncular.filter((p) => p.canli).length} kişi hayatta`;
    const ekranlar = { kurulum, dagitim: dagitimEkrani, gece: geceEkrani, gunduz: gunduzEkrani, bitis: bitisEkrani, ceza: cezaEkrani };
    $app.innerHTML = (ekranlar[S.ekran] || kurulum)();
    ucGoster();
    saatAyarla();
  }

  function saatAyarla() {
    const gerek = !kapandi && ((S.ekran === 'gunduz' && S.oyun?.bitis != null) || (S.ekran === 'gece' && S.gece && GECE[S.gece.adim].sn));
    if (!gerek) { if (saat) { clearInterval(saat); saat = null; } return; }
    if (saat) return;
    saat = setInterval(tik, 250);
    tik();
  }

  function tik() {
    const simdi = Date.now();
    if (S.ekran === 'gece' && S.gece) {
      if (simdi >= S.gece.bitis) { geceAdim(S.gece.adim + 1); return; }
      const $s = kok.querySelector('#so-sayac');
      const v = String(Math.ceil((S.gece.bitis - simdi) / 1000));
      if ($s && $s.textContent !== v) { $s.textContent = v; ucGoster(true); }
      return;
    }
    if (S.ekran !== 'gunduz' || S.oyun?.bitis == null) return;
    const k = kalanSure(S.oyun, simdi);
    const $s = kok.querySelector('#so-sayac');
    if ($s && $s.textContent !== mmss(k)) { $s.textContent = mmss(k); ucGoster(true); }
    kok.querySelector('.so-saat')?.classList.toggle('acil', k <= 15);
    if (k === 0) {
      const $u = kok.querySelector('#so-uyari');
      if ($u && !$u.dataset.doldu) { $u.dataset.doldu = '1'; $u.innerHTML = '<b>Süre doldu, oylayın!</b>'; }
      if (S.uyarilan !== S.oyun.bitis) { S.uyarilan = S.oyun.bitis; kaydet(); efekt('davul'); soyle('Süre doldu, oylayın!'); }
    }
  }

  function geceAdim(adim) {
    const a = GECE[adim];
    S.gece = { adim, bitis: Date.now() + a.sn * 1000 };
    soyle(a.metin); efekt('davul');
    kaydet(); ciz();
  }

  function gunduzeGec() {
    S.gece = null; S.ekran = 'gunduz'; S.sonOlen = null; S.secili = null;
    kaydet(); ciz();
  }

  function oyunKur() {
    const t = S.taslak;
    const adlar = t.adlar.map((x) => x.trim());
    const hata = ayarHatasi({ adlar, hirsiz: t.hirsiz, azmettirici: t.azmettirici });
    if (hata) { S.hata = hata; ciz(); return; }
    S.oyun = yeniOyun({ adlar, hirsiz: t.hirsiz, azmettirici: t.azmettirici, sure: t.sure });
    S.ekran = 'dagitim'; S.dagitim = { sira: 0, acik: false }; S.gece = null;
    S.secili = null; S.esitlikModu = false; S.esitSecim = []; S.sonOlen = null; S.uyarilan = null;
    S.ceza = yeniCeza(); S.hata = '';
    kaydet(); ciz();
  }

  function oldur() {
    const i = S.secili;
    S.oyun = idam(S.oyun, i);
    S.secili = null; S.esitlikModu = false; S.esitSecim = []; S.sonOlen = i; efekt('perde'); gorsel('yildiz');
    if (S.oyun.kazanan) { S.ekran = 'bitis'; soyle(S.oyun.kazanan === 'masum' ? 'Masumlar kazandı!' : 'Kötüler kazandı!'); }
    kaydet(); ciz();
  }

  function sonuGeriAl() {
    S.oyun = geriAl(S.oyun);
    S.ekran = 'gunduz'; S.secili = null; S.esitlikModu = false; S.esitSecim = []; S.sonOlen = null; S.hata = '';
    S.ceza = yeniCeza();
    kaydet(); ciz();
  }

  async function claudeCeza() {
    if (!sample || mesgul) return;
    mesgul = true; S.hata = ''; ciz();
    const oyun = S.oyun;
    const gecerli = () => !kapandi && S.ekran === 'ceza' && S.oyun === oyun;
    try {
      const kaybeden = S.oyun.kazanan === 'masum' ? 'kötüler' : 'masumlar';
      const r = await sample(cezaIstemi(kaybeden, 10, [...S.ceza.ekler, ...S.ceza.oneriler]), { modelTier: 'default', cache: false });
      if (!gecerli()) { mesgul = false; return; }
      const yeni = cezaCevabiniCoz(r.text);
      const var_ = new Set([...S.ceza.ekler, ...S.ceza.oneriler].map((x) => x.toLocaleLowerCase('tr')));
      S.ceza.ekler = [...yeni.filter((x) => !var_.has(x.toLocaleLowerCase('tr'))), ...S.ceza.ekler];
    } catch (e) {
      if (!gecerli()) { mesgul = false; return; }
      S.hata = e?.code === 'rate_limited' ? 'Claude şu an yoğun; biraz sonra tekrar dene.' : `Öneri alınamadı: ${e?.message || 'hata'}. Hazır önerilerden seçebilirsin.`;
    }
    mesgul = false; kaydet(); if (!kapandi) ciz();
  }

  $app.addEventListener('input', (e) => {
    const i = e.target.dataset?.i;
    if (i != null && S.ekran === 'kurulum') { S.taslak.adlar[Number(i)] = e.target.value; kaydet(); ucGoster(); }
  });
  $app.addEventListener('change', (e) => {
    const v = Number(e.target.value);
    if (e.target.id === 'so-hirsiz') S.taslak.hirsiz = v;
    else if (e.target.id === 'so-azm') S.taslak.azmettirici = v;
    else if (e.target.id === 'so-sure') S.taslak.sure = v;
    else return;
    S.hata = ''; kaydet(); ciz();
  });
  $app.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    try {
      if (b.dataset.sil != null) { S.taslak.adlar.splice(Number(b.dataset.sil), 1); kaydet(); ciz(); return; }
      if (b.dataset.oy != null) {
        const i = Number(b.dataset.oy);
        if (S.esitlikModu) S.esitSecim = S.esitSecim.includes(i) ? S.esitSecim.filter((x) => x !== i) : [...S.esitSecim, i];
        else { if (S.secili !== i) efekt('tak'); S.secili = i; }
        ciz(); return;
      }
      if (b.dataset.ceza != null) { S.ceza.secilen = [...S.ceza.ekler, ...S.ceza.oneriler][Number(b.dataset.ceza)]; kaydet(); ciz(); return; }
      switch (b.id) {
        case 'so-ekle': S.taslak.adlar.push(''); kaydet(); ciz(); kok.querySelector(`#so-ad-${S.taslak.adlar.length - 1}`)?.focus(); break;
        case 'so-basla': oyunKur(); break;
        case 'so-goster': efekt('kart'); S.dagitim.acik = true; ciz(); break;
        case 'so-gizle':
          if (S.dagitim.sira + 1 >= S.oyun.oyuncular.length) { S.ekran = 'gece'; S.gece = null; }
          S.dagitim = { sira: Math.min(S.dagitim.sira + 1, S.oyun.oyuncular.length - 1), acik: false };
          kaydet(); ciz(); break;
        case 'so-gece': geceAdim(0); break;
        case 'so-geceatla': case 'so-gunduz': gunduzeGec(); break;
        case 'so-tur': S.oyun = turBaslat(S.oyun, Date.now()); efekt('davul'); S.sonOlen = null; kaydet(); ciz(); break;
        case 'so-olsun': oldur(); break;
        case 'so-vazgec': S.secili = null; ciz(); break;
        case 'so-esit': S.esitlikModu = true; S.esitSecim = []; ciz(); break;
        case 'so-esitvazgec': S.esitlikModu = false; S.esitSecim = []; ciz(); break;
        case 'so-tekrar':
          S.oyun = esitlik(S.oyun, S.esitSecim, Date.now());
          S.esitlikModu = false; S.esitSecim = []; kaydet(); ciz(); break;
        case 'so-geri': sonuGeriAl(); break;
        case 'so-geriac': if (confirm('Roller açıklandı. Yine de son ölüm geri alınıp oyun sürsün mü?')) sonuGeriAl(); break;
        case 'so-terk': if (confirm('Oyun bitirilsin mi? Roller kaybolur.')) { S.oyun = null; S.ekran = 'kurulum'; kaydet(); ciz(); } break;
        case 'so-cezaya': efekt('yasak'); gorsel('sars'); S.ekran = 'ceza'; S.hata = ''; kaydet(); ciz(); break;
        case 'so-bitise': S.ekran = 'bitis'; kaydet(); ciz(); break;
        case 'so-baska': S.ceza.oneriler = karistir(CEZALAR.filter((x) => !S.ceza.oneriler.includes(x))).slice(0, 6); kaydet(); ciz(); break;
        case 'so-claude': claudeCeza(); break;
        case 'so-ozelsec': {
          const v = kok.querySelector('#so-ozel')?.value.trim();
          if (v) { S.ceza.secilen = v; S.ceza.ekler = [v, ...S.ceza.ekler.filter((x) => x !== v)]; kaydet(); ciz(); }
          break;
        }
        case 'so-yeni': S.oyun = null; S.ekran = 'kurulum'; S.hata = ''; kaydet(); ciz(); break;
        default: break;
      }
    } catch (err) { S.hata = err.message; ciz(); }
  });

  ciz();
  Promise.resolve(ortam.sample).then((s) => { sample = s || null; if (!kapandi && sample && S.ekran === 'ceza') ciz(); }).catch(() => { sample = null; });

  return () => { kapandi = true; uc?.kapat(); if (saat) { clearInterval(saat); saat = null; } try { speechSynthesis.cancel(); } catch { /* yok */ } };
}
