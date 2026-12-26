import { sesAcik } from '../../platform/kasa-sesi.js';
import { efekt } from '../../platform/efekt.js';
import { gorsel } from '../../platform/efekt-gorsel.js';
// Ajan Sensin — Kim Farklı?'nın kopyası; ajanlar kelime görmez, kartlarında "Ajan sensin" yazar. Tek telefon moderatördür. baslat(kok, ortam) platforma bağlanır.
import { onlineSecim } from '../../platform/online-secim.js';
import { sahneBagla, tikla } from '../../parti/bagla.js';
import { MASA } from '../../parti/masa-uc.js';
import { kelimeDurumu } from '../../parti/durum.js';
import { SURELER, IMPOSTER_SECENEK, SON_MASUM, ayarHatasi, yeniOyun, ipucuSirasi, oylamayaGec, ipucuyaDon, kalanSure, esitlik, ele, geriAl } from '../kimfarkli/oyun.js';
import { CIFTLER, KATEGORILER } from '../kimfarkli/deste.js';
import { ciftIstemi, ciftCevabiniCoz } from '../kimfarkli/cift.js';
import { ipuclari } from './ipuclari.js';

export function baslat(kok, ortam) {
  const KAYIT = 'ajansensin-v1';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  kok.innerHTML = `<div class="kimfarkli"><div class="oyunust"><button class="kucuk" data-garaj>← Oyunlar</button><h2>Ajan Sensin</h2><p class="durum"></p></div><div class="kf-icerik"></div></div>`;
  kok.querySelector('[data-garaj]').addEventListener('click', () => ortam.anaSayfa());
  const $app = kok.querySelector('.kf-icerik');
  const $durum = kok.querySelector('.durum');
  const uc = sahneBagla(kok.firstElementChild, $app, MASA, (id) => {
    if (S.ekran === 'kurulum') { kok.querySelector(`#kf-ad-${id}`)?.focus(); return; }
    if (S.ekran === 'dagitim') { tikla(kok, `[data-kart="${id === 'kart' ? S.dagitim.acik : id}"]`); return; }
    tikla(kok, `[data-oy="${id}"]`);
  });
  const ucGoster = (sus) => { if (!uc) return; const a = S.oyun?.oyuncular[S.dagitim.acik]; uc.goster(kelimeDurumu(S, { tema: 'ajan', kotu: 'ajan', k: S.oyun?.faz === 'oylama' ? kalanSure(S.oyun, Date.now()) : null, kart: a ? kartYazisi(a) : null }), sus); };
  const ck = ([a, b]) => [a, b].map((x) => x.toLocaleLowerCase('tr')).sort().join('|');

  let S = {
    ekran: 'kurulum', oyun: null, hata: '',
    taslak: { adlar: ['', '', '', '', '', '', ''], sure: 2, kategori: 'karisik', imposter: 2 },
    ekCiftler: [], kullanilan: [],
    dagitim: { acik: null, gorulen: [], oyunda: false },
    secili: null, esitlikModu: false, esitSecim: [], uyarilan: null,
  };
  let sample = null; let mesgul = false; let kapandi = false; let saat = null;

  const kaydet = () => { try { localStorage.setItem(KAYIT, JSON.stringify(S)); } catch { /* yok say */ } };
  try {
    const k = JSON.parse(localStorage.getItem(KAYIT) || 'null');
    if (k && k.taslak && Array.isArray(k.taslak.adlar)) {
      S = { ...S, ...k, hata: '', secili: null, esitlikModu: false, esitSecim: [] };
      S.dagitim = { acik: null, gorulen: Array.isArray(k.dagitim?.gorulen) ? k.dagitim.gorulen : [], oyunda: !!k.dagitim?.oyunda }; // yenilemede bütün kartlar kapalı gelir
      if (S.ekran !== 'kurulum' && !S.oyun) S.ekran = 'kurulum';
      if (!IMPOSTER_SECENEK.includes(S.taslak.imposter)) S.taslak.imposter = 2;
      if (!['karisik', 'claude', ...KATEGORILER].includes(S.taslak.kategori) || (S.taslak.kategori === 'claude' && !S.ekCiftler.length)) S.taslak.kategori = 'karisik';
    }
  } catch { /* bozuk kayıt: baştan */ }

  const soyle = (metin) => { if (!sesAcik()) return; try { const u = new SpeechSynthesisUtterance(metin); u.lang = 'tr-TR'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* ses yok */ } };
  const ad = (i) => S.oyun.oyuncular[i].ad;
  const mmss = (sn) => `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`;

  function havuz() {
    const kat = S.taslak.kategori;
    if (kat === 'claude') return S.ekCiftler;
    const hazir = CIFTLER.filter((c) => kat === 'karisik' || c.kategori === kat).map((c) => c.cift);
    return kat === 'karisik' ? [...hazir, ...S.ekCiftler] : hazir;
  }

  function ciftSec() {
    const h = havuz();
    if (!h.length) throw new Error('Bu seçimde kelime çifti yok.');
    const kul = new Set(S.kullanilan);
    let aday = h.filter((c) => !kul.has(ck(c)));
    if (!aday.length) { const sil = new Set(h.map(ck)); S.kullanilan = S.kullanilan.filter((x) => !sil.has(x)); aday = h; }
    const c = aday[Math.floor(Math.random() * aday.length)];
    S.kullanilan = [...S.kullanilan, ck(c)].slice(-400);
    return c;
  }

  function kurulum() {
    const t = S.taslak;
    const katlar = [['karisik', `Karışık (${CIFTLER.length + S.ekCiftler.length})`], ...KATEGORILER.map((k) => [k, k]), ...(S.ekCiftler.length ? [['claude', `Claude'un çiftleri (${S.ekCiftler.length})`]] : [])];
    return `${onlineSecim('ajansensin')}<div class="kurulum">
      <section class="kart">
        <h3>Oyuncular (${t.adlar.length})</h3><div class="ara"></div>
        <div>${t.adlar.map((a, i) => `<div class="oyuncu"><input id="kf-ad-${i}" data-i="${i}" placeholder="${i + 1}. oyuncunun adı" value="${esc(a)}" maxlength="20" autocomplete="off">${t.adlar.length > 5 ? `<button class="kucuk" data-sil="${i}" aria-label="Oyuncuyu çıkar">Çıkar</button>` : ''}</div>`).join('')}</div>
        <button id="kf-ekle" class="kucuk"${t.adlar.length >= 16 ? ' disabled' : ''}>+ Oyuncu ekle</button>
        <div class="ara"></div>
        <div class="satir">
          <div style="flex:1"><label for="kf-kat">Kelimeler</label><select id="kf-kat">${katlar.map(([v, l]) => `<option value="${esc(v)}"${v === t.kategori ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
          <div style="flex:1"><label for="kf-imp">Ajan</label><select id="kf-imp">${IMPOSTER_SECENEK.map((n) => `<option value="${n}"${n === t.imposter ? ' selected' : ''}>${n} ajan</option>`).join('')}</select></div>
          <div style="flex:1"><label for="kf-sure">Oylama süresi</label><select id="kf-sure">${SURELER.map((d) => `<option value="${d}"${d === t.sure ? ' selected' : ''}>${d ? `${d} dk` : 'Süresiz'}</option>`).join('')}</select></div>
        </div>
        <p class="not">${t.imposter} ajan · ${Math.max(0, t.adlar.length - t.imposter)} masum${t.adlar.length < Math.max(t.imposter * 2 + 1, t.imposter + SON_MASUM + 1) ? ` · en az ${Math.max(t.imposter * 2 + 1, t.imposter + SON_MASUM + 1)} oyuncu gerekli` : ''}</p>
        ${S.hata ? `<p class="hata">${esc(S.hata)}</p>` : ''}
        <button id="kf-basla" class="ana">Kelimeleri dağıt</button>
      </section>
      <section class="kart">
        <h3>Nasıl oynanır?</h3>
        <ul class="kural">
          <li>Ekranda herkesin adıyla <b>kapalı kartı</b> var. Kendi adına dokun, kelimene <b>gizlice</b> bak, tekrar dokunup kapat. Oyun sırasında da bakabilirsin.</li>
          <li>Masumların hepsi aynı kelimeyi alır. <b>${t.imposter} ajanın</b> kartında kelime yok, sadece <b>"Ajan sensin"</b> yazar. Ajanlar ajan olduklarını bilir; her ajanın kartında kelimeyle uzaktan ilgili farklı bir <b>ipucu</b> yazar.</li>
          <li>Sırayla herkes kelimesiyle ilgili <b>tek kelime</b> söyler. Ajanlar ötekileri dinleyip kelimeyi tahmin etmeye ve uyum sağlamaya çalışır. Çok açık verirsen ajan kelimeyi çözer.</li>
          <li>Sonra oylanır: en çok oyu alan elenir ve ajan olup olmadığı açıklanır. Eşitlikte berabere kalanlar arasında tekrar oylanır.</li>
          <li>Bütün ajanlar elenince <b>masumlar</b> kazanır. Oyunda <b>${SON_MASUM} masum</b> kaldığında hâlâ ajan varsa <b>ajanlar</b> kazanır.</li>
        </ul>
        ${sample ? `<div class="ara"></div><h3>Claude'dan kelime çifti</h3><div class="ara"></div>
          <label for="kf-konu">Konu</label><input id="kf-konu" placeholder="Örn. 90'lar, futbol, Garaj'ın mekanları" maxlength="60">
          <div class="ara"></div><button id="kf-uret"${mesgul ? ' disabled' : ''}>${mesgul ? 'Claude çift yazıyor…' : '15 zor çift üret'}</button>` : ''}
      </section>
    </div>`;
  }

  function dagitimEkrani() {
    const { acik, gorulen } = S.dagitim;
    const o = S.oyun;
    return `<div class="sahne">
      <section class="kart kf-merkez"><div class="dev">Kelime kartları</div>
        <p>Herkes kendi adına dokunsun, kelimesine baksın, tekrar dokunup kapatsın. Başkası bakmasın!</p>
        <p class="not"><span id="kf-sayi">${gorulen.length}</span> / ${o.oyuncular.length} kişi baktı</p></section>
      <div class="kf-kartlar">${o.oyuncular.map((p, i) => `<button class="kf-kart${acik === i ? ' acik' : ''}${gorulen.includes(i) ? ' goruldu' : ''}" data-kart="${i}" aria-label="${esc(p.ad)} kartı">
        <span class="ic"><span class="on"><b>${esc(p.ad)}</b><small>${gorulen.includes(i) ? 'baktı ✓' : 'dokun'}</small></span>
        <span class="arka">${acik === i ? arkaYuz(p) : ''}</span></span></button>`).join('')}</div>
      <div class="eylem kf-ortala" id="kf-dag-eylem">${dagitimEylem()}</div>
    </div>`;
  }

  // Ajanın ve masumun kartı aynı biçimde: uzaktan bakan farkı görmesin.
  const kartYazisi = (p) => { const ip = p.imposter ? S.ajanIpucu?.[S.oyun.oyuncular.indexOf(p)] : null; return { ust: p.ad, buyuk: p.imposter ? 'Ajan sensin' : p.kelime, alt: p.imposter ? (ip ? `İpucun: ${ip}` : 'Kelimeyi bilmiyorsun, uyum sağla') : 'Ortak kelime bu, çok açık verme' }; };
  function arkaYuz(p) {
    const i = S.oyun.oyuncular.indexOf(p);
    const ip = p.imposter ? S.ajanIpucu?.[i] : null;
    return `<small>${esc(p.ad)}</small><b>${p.imposter ? 'Ajan sensin' : esc(p.kelime)}</b>${ip ? `<small class="kf-ipucu">İpucun: <b>${esc(ip)}</b></small>` : ''}<small>kapatmak için dokun</small>`;
  }

  function dagitimEylem() {
    const { gorulen, oyunda } = S.dagitim;
    const hepsi = S.oyun.oyuncular.every((_, i) => gorulen.includes(i));
    return `${oyunda
        ? '<button id="kf-oyunadon" class="ana">Oyuna dön</button>'
        : `<button id="kf-basla2" class="ana"${hepsi ? '' : ' disabled'}>${hepsi ? 'Herkes baktı, başlayalım' : 'Herkes bakınca başlayın'}</button>${hepsi ? '' : '<button id="kf-yinede" class="kucuk">Yine de başla</button>'}`}`;
  }

  // Kartı ekranı yeniden çizmeden döndürür (animasyon görünsün diye).
  function kartCevir(i) {
    const d = S.dagitim;
    const onceki = d.acik; efekt('kart');
    S.dagitim = { ...d, acik: onceki === i ? null : i, gorulen: d.gorulen.includes(i) ? d.gorulen : [...d.gorulen, i] };
    kaydet();
    const kart = (j) => kok.querySelector(`[data-kart="${j}"]`);
    if (onceki != null && kart(onceki)) {
      const k = kart(onceki); k.classList.remove('acik');
      setTimeout(() => { if (S.dagitim.acik !== onceki) k.querySelector('.arka').innerHTML = ''; }, 460);
    }
    if (S.dagitim.acik === i && kart(i)) {
      const k = kart(i);
      k.querySelector('.arka').innerHTML = arkaYuz(S.oyun.oyuncular[i]);
      k.classList.add('goruldu');
      k.querySelector('.on small').textContent = 'baktı ✓';
      requestAnimationFrame(() => k.classList.add('acik'));
    }
    const $s = kok.querySelector('#kf-sayi'); if ($s) $s.textContent = String(S.dagitim.gorulen.length);
    const $e = kok.querySelector('#kf-dag-eylem'); if ($e) $e.innerHTML = dagitimEylem();
    ucGoster();
  }

  function sonucKutusu() {
    const o = S.oyun;
    if (o.son == null) return '';
    const p = o.oyuncular[o.son];
    return `<section class="kart kf-merkez kf-sonuc ${p.imposter ? 'kf-imp' : ''}"><div class="dev">${esc(p.ad)} elendi</div>
      <p><b>${p.imposter ? 'İmposter\'dı!' : 'Masumdu.'}</b> ${p.imposter ? `Geriye ${o.oyuncular.filter((x) => x.canli && x.imposter).length} ajan kaldı.` : ''}</p></section>`;
  }

  function ipucuEkrani() {
    const o = S.oyun;
    const sira = ipucuSirasi(o);
    return `<div class="sahne">
      ${sonucKutusu()}
      <section class="kart kf-merkez"><div class="not">${o.tur}. tur</div><div class="dev">Sırayla tek kelime</div>
        <ol class="kf-sira">${sira.map((x, i) => `<li${i === 0 ? ' class="ilk"' : ''}>${esc(x)}</li>`).join('')}</ol>
        <div class="eylem"><button id="kf-oylama" class="ana">Herkes söyledi, oylamaya geç</button><button id="kf-kartlar" class="kucuk">Kelime kartları</button>${o.olumler.length ? '<button id="kf-geri" class="kucuk">Son elemeyi geri al</button>' : ''}</div>
      </section>
      ${elenenler()}
    </div>`;
  }

  function elenenler() {
    const o = S.oyun;
    if (!o.olumler.length) return '';
    return `<p class="not">Elenenler: ${o.olumler.map((i) => `<s>${esc(ad(i))}</s> (${o.oyuncular[i].imposter ? 'ajan' : 'masum'})`).join(', ')}</p>`;
  }

  function oylamaEkrani() {
    const o = S.oyun;
    const canlilar = o.oyuncular.map((p, i) => ({ ...p, i })).filter((p) => p.canli);
    const k = kalanSure(o, Date.now());
    const aday = o.adaylar;
    const secilebilir = (i) => !aday || aday.includes(i);
    let alt;
    if (S.secili != null) {
      alt = `<section class="kart kf-merkez"><div class="dev">${esc(ad(S.secili))} elensin mi?</div>
        <div class="eylem"><button id="kf-ele" class="ana">Evet, en çok oyu aldı</button><button id="kf-vazgec">Vazgeç</button></div></section>`;
    } else if (S.esitlikModu) {
      alt = `<div class="eylem"><button id="kf-tekrar" class="ana"${S.esitSecim.length >= 2 ? '' : ' disabled'}>Bu ${S.esitSecim.length} kişi arasında tekrar oylat</button><button id="kf-esitvazgec">Vazgeç</button></div>`;
    } else {
      alt = `<div class="eylem"><button id="kf-esit">Berabere kaldı</button>${aday ? '' : '<button id="kf-ipucuya" class="kucuk">İpuçlarına dön</button>'}<button id="kf-terk" class="kucuk">Oyunu bitir</button></div>`;
    }
    const saatHtml = k == null ? '' : `<b id="kf-sayac" class="kf-sayac">${mmss(k)}</b>`;
    return `<div class="sahne">
      <section class="kart kf-merkez kf-saat ${k != null && k <= 15 ? 'acil' : ''}">
        <div class="not">${o.tur}. tur · oylama${aday ? ' · tekrar' : ''}</div>${saatHtml}
        <div id="kf-uyari">${k === 0 ? '<b>Süre doldu, oylayın!</b>' : aday ? `Sadece ${aday.map((i) => esc(ad(i))).join(', ')} arasında oylayın.` : 'Kim farklı? El kaldırarak oylayın.'}</div>
      </section>
      <p class="not">${S.esitlikModu ? 'Berabere kalanları seç:' : 'En çok oyu alana dokun:'}</p>
      <div class="kf-oyuncular">${canlilar.map((p) => `<button data-oy="${p.i}" class="${(S.esitlikModu && S.esitSecim.includes(p.i)) || S.secili === p.i ? 'secili' : ''}"${secilebilir(p.i) ? '' : ' disabled'}>${esc(p.ad)}</button>`).join('')}</div>
      ${alt}
      ${S.hata ? `<p class="hata">${esc(S.hata)}</p>` : ''}
      ${elenenler()}
    </div>`;
  }

  function bitisEkrani() {
    const o = S.oyun;
    const masum = o.kazanan === 'masum';
    return `<div class="sahne">
      ${sonucKutusu()}
      <section class="kart kazanan ${masum ? '' : 'kf-imp'}"><div>Oyun bitti</div><div class="dev">${masum ? 'Masumlar kazandı!' : 'İmposter\'lar kazandı!'}</div>
        <p>Kelime: <b>${esc(o.kelimeler.masum)}</b></p></section>
      <section class="kart"><h3>Kim neydi?</h3>
        <table class="tablo">${o.oyuncular.map((p) => `<tr><td>${p.canli ? esc(p.ad) : `<s>${esc(p.ad)}</s>`}</td><td class="${p.imposter ? 'kf-kirmizi' : ''}">${p.imposter ? 'Ajan' : `Masum · ${esc(p.kelime)}`}</td></tr>`).join('')}</table>
      </section>
      ${S.hata ? `<p class="hata">${esc(S.hata)}</p>` : ''}
      <div class="eylem"><button id="kf-yeni" class="ana">Yeni kelimeyle tekrar</button><button id="kf-kurulum">Oyuncuları değiştir</button><button id="kf-geri" class="kucuk">Son elemeyi geri al</button></div>
    </div>`;
  }

  function ciz() {
    const o = S.oyun;
    $durum.textContent = !o ? `Aranızdaki ${S.taslak.imposter} ajanı bulun` : o.kazanan ? (o.kazanan === 'masum' ? 'Masumlar kazandı' : 'İmposter\'lar kazandı')
      : `${o.oyuncular.filter((p) => p.canli).length} kişi oyunda`;
    let e = kurulum;
    if (o && S.ekran === 'dagitim') e = dagitimEkrani;
    else if (o && o.kazanan) e = bitisEkrani;
    else if (o && S.ekran === 'oyun') e = o.faz === 'oylama' ? oylamaEkrani : ipucuEkrani;
    $app.innerHTML = e();
    ucGoster();
    saatAyarla();
  }

  function saatAyarla() {
    const gerek = !kapandi && S.ekran === 'oyun' && S.oyun && !S.oyun.kazanan && S.oyun.faz === 'oylama' && S.oyun.bitis != null;
    if (!gerek) { if (saat) { clearInterval(saat); saat = null; } return; }
    if (saat) return;
    saat = setInterval(tik, 250);
    tik();
  }

  function tik() {
    if (!S.oyun || S.oyun.bitis == null) return;
    const k = kalanSure(S.oyun, Date.now());
    const $s = kok.querySelector('#kf-sayac');
    if ($s && $s.textContent !== mmss(k)) { $s.textContent = mmss(k); ucGoster(true); }
    kok.querySelector('.kf-saat')?.classList.toggle('acil', k <= 15);
    if (k === 0) {
      const $u = kok.querySelector('#kf-uyari');
      if ($u && !$u.dataset.doldu) { $u.dataset.doldu = '1'; $u.innerHTML = '<b>Süre doldu, oylayın!</b>'; }
      if (S.uyarilan !== S.oyun.bitis) { S.uyarilan = S.oyun.bitis; kaydet(); efekt('davul'); soyle('Süre doldu, oylayın!'); }
    }
  }

  function oyunKur() {
    const t = S.taslak;
    const adlar = t.adlar.map((x) => x.trim());
    const hata = ayarHatasi({ adlar, imposter: t.imposter });
    if (hata) { S.hata = hata; S.ekran = 'kurulum'; ciz(); return; }
    const cift = ciftSec();
    S.oyun = yeniOyun({ adlar, cift, sure: t.sure, imposter: t.imposter });
    // Her ajana ortak kelimeyle uzaktan ilgili, birbirinden farklı bir ipucu (destede varsa).
    const ip = ipuclari(cift) ?? [];
    S.ajanIpucu = {};
    S.oyun.oyuncular.forEach((p, i) => { if (p.imposter) { const k = Object.keys(S.ajanIpucu).length; if (ip[k]) S.ajanIpucu[i] = ip[k]; } });
    S.ekran = 'dagitim'; S.dagitim = { acik: null, gorulen: [], oyunda: false };
    S.secili = null; S.esitlikModu = false; S.esitSecim = []; S.uyarilan = null; S.hata = '';
    kaydet(); ciz();
  }

  function sifirSecim() { S.secili = null; S.esitlikModu = false; S.esitSecim = []; S.hata = ''; }

  async function ciftUret() {
    const konu = kok.querySelector('#kf-konu')?.value.trim();
    if (!konu) { S.hata = 'Önce bir konu yaz.'; ciz(); return; }
    if (!sample || mesgul) return;
    mesgul = true; S.hata = ''; ciz();
    try {
      const mevcut = [...CIFTLER.map((c) => c.cift), ...S.ekCiftler].map(([a, b]) => `${a}–${b}`);
      const r = await sample(ciftIstemi(konu, 15, mevcut), { modelTier: 'default', cache: false });
      if (kapandi) { mesgul = false; return; }
      const yeni = ciftCevabiniCoz(r.text);
      const var_ = new Set([...CIFTLER.map((c) => c.cift), ...S.ekCiftler].map(ck));
      S.ekCiftler = [...S.ekCiftler, ...yeni.filter((c) => !var_.has(ck(c)))];
      if (S.ekran === 'kurulum') S.taslak.kategori = 'claude';
    } catch (e) {
      if (kapandi || S.ekran !== 'kurulum') { mesgul = false; return; }
      S.hata = e?.code === 'rate_limited' ? 'Claude şu an yoğun; biraz sonra tekrar dene.' : `Çift üretilemedi: ${e?.message || 'hata'}. Hazır desteyle oynayabilirsin.`;
    }
    mesgul = false; kaydet(); if (!kapandi && S.ekran === 'kurulum') ciz();
  }

  $app.addEventListener('input', (e) => {
    const i = e.target.dataset?.i;
    if (i != null && S.ekran === 'kurulum') { S.taslak.adlar[Number(i)] = e.target.value; kaydet(); ucGoster(); }
  });
  $app.addEventListener('change', (e) => {
    if (e.target.id === 'kf-sure') S.taslak.sure = Number(e.target.value);
    else if (e.target.id === 'kf-kat') S.taslak.kategori = e.target.value;
    else if (e.target.id === 'kf-imp') { S.taslak.imposter = Number(e.target.value); S.hata = ''; kaydet(); ciz(); return; }
    else return;
    S.hata = ''; kaydet();
  });
  $app.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    try {
      if (b.dataset.sil != null) { S.taslak.adlar.splice(Number(b.dataset.sil), 1); kaydet(); ciz(); return; }
      if (b.dataset.kart != null) {
        kartCevir(Number(b.dataset.kart)); return;
      }
      if (b.dataset.oy != null) {
        const i = Number(b.dataset.oy);
        if (S.esitlikModu) S.esitSecim = S.esitSecim.includes(i) ? S.esitSecim.filter((x) => x !== i) : [...S.esitSecim, i];
        else { if (S.secili !== i) efekt('tak'); S.secili = i; }
        ciz(); return;
      }
      switch (b.id) {
        case 'kf-ekle': S.taslak.adlar.push(''); kaydet(); ciz(); kok.querySelector(`#kf-ad-${S.taslak.adlar.length - 1}`)?.focus(); break;
        case 'kf-basla': case 'kf-yeni': oyunKur(); break;
        case 'kf-uret': ciftUret(); break;
        case 'kf-basla2': case 'kf-yinede': case 'kf-oyunadon': S.dagitim = { ...S.dagitim, acik: null, oyunda: false }; S.ekran = 'oyun'; kaydet(); ciz(); break;
        case 'kf-kartlar': S.dagitim = { ...S.dagitim, acik: null, oyunda: true }; S.ekran = 'dagitim'; kaydet(); ciz(); break;
        case 'kf-oylama': S.oyun = oylamayaGec(S.oyun, Date.now()); efekt('davul'); sifirSecim(); kaydet(); ciz(); break;
        case 'kf-ipucuya': S.oyun = ipucuyaDon(S.oyun); sifirSecim(); kaydet(); ciz(); break;
        case 'kf-ele': {
          S.oyun = ele(S.oyun, S.secili); efekt('perde'); gorsel('yildiz'); sifirSecim();
          const p = S.oyun.oyuncular[S.oyun.son];
          soyle(S.oyun.kazanan ? (S.oyun.kazanan === 'masum' ? 'Masumlar kazandı!' : 'Ajanlar kazandı!') : `${p.ad} ${p.imposter ? 'ajandı!' : 'masumdu.'}`);
          kaydet(); ciz(); break;
        }
        case 'kf-vazgec': S.secili = null; ciz(); break;
        case 'kf-esit': S.esitlikModu = true; S.esitSecim = []; ciz(); break;
        case 'kf-esitvazgec': S.esitlikModu = false; S.esitSecim = []; ciz(); break;
        case 'kf-tekrar': S.oyun = esitlik(S.oyun, S.esitSecim, Date.now()); sifirSecim(); kaydet(); ciz(); break;
        case 'kf-geri':
          if (S.oyun.kazanan && !confirm('Kelimeler açıklandı. Yine de son eleme geri alınıp oyun sürsün mü?')) break;
          S.oyun = geriAl(S.oyun); S.ekran = 'oyun'; sifirSecim(); kaydet(); ciz(); break;
        case 'kf-terk': if (confirm('Oyun bitirilsin mi?')) { S.oyun = null; S.ekran = 'kurulum'; S.hata = ''; kaydet(); ciz(); } break;
        case 'kf-kurulum': S.oyun = null; S.ekran = 'kurulum'; S.hata = ''; kaydet(); ciz(); break;
        default: break;
      }
    } catch (err) { S.hata = err.message; ciz(); }
  });

  ciz();
  Promise.resolve(ortam.sample).then((s) => { sample = s || null; if (!kapandi && sample && S.ekran === 'kurulum') ciz(); }).catch(() => { sample = null; });

  return () => { kapandi = true; uc?.kapat(); if (saat) { clearInterval(saat); saat = null; } try { speechSynthesis.cancel(); } catch { /* yok */ } };
}
