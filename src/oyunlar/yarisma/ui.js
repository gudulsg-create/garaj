import { efekt } from '../../platform/efekt.js';
import { gorsel } from '../../platform/efekt-gorsel.js';
// Güncel Bilgi Yarışı — arayüz. baslat(kok, ortam) platforma bağlanır.
import { SORU_SAYILARI, SURE, yeniMac, soruBaslat, cevapla, sonraki, kalanSure, siradakiSoru } from './oyun.js';
import { SORULAR, KATEGORILER, DOGRULAMA } from './sorular.js';
import { soruIstemi, soruCevabiniCoz } from './uret.js';
import { sahneBagla, tikla } from '../../parti/bagla.js';
import { YARIS } from '../../parti/yaris-uc.js';
import { yarisDurumu } from '../../parti/gosteri.js';

export function baslat(kok, ortam) {
  const KAYIT = 'yarisma-v1';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  kok.innerHTML = `<div class="yarisma"><div class="oyunust"><button class="kucuk" data-garaj>← Oyunlar</button><h2>Güncel Bilgi Yarışı</h2><p class="durum"></p></div><div class="by-icerik"></div></div>`;
  kok.querySelector('[data-garaj]').addEventListener('click', () => ortam.anaSayfa());
  const $app = kok.querySelector('.by-icerik');
  const $durum = kok.querySelector('.durum');
  const uc = sahneBagla(kok.firstElementChild, $app, YARIS, (id) => { if (id === 'dugme') tikla(kok, '#by-goster'); else if (id.startsWith('sik')) tikla(kok, `[data-sik="${id.slice(3)}"]`); else if (S.ekran === 'kurulum') kok.querySelector(`#by-${id}`)?.focus(); });
  const ucGoster = (sus) => uc?.goster(yarisDurumu(S, S.mac && (S.mac.asama === 'cevap' || S.mac.asama === 'calma') ? kalanSure(S.mac, Date.now()) : null), sus);
  const sk = (s) => s.soru.trim().toLocaleLowerCase('tr');
  const HARF = ['A', 'B', 'C', 'D'];

  let S = {
    ekran: 'kurulum', mac: null, gecmis: [], hata: '',
    taslak: { takimlar: ['Mavi takım', 'Kırmızı takım'], soruSayisi: 20, kategori: 'karisik' },
    ekSorular: [], kullanilan: [], konu: '',
  };
  let sample = null; let mesgul = false; let kapandi = false; let saat = null;

  const kaydet = () => { try { localStorage.setItem(KAYIT, JSON.stringify(S)); } catch { /* yok say */ } };
  try {
    const k = JSON.parse(localStorage.getItem(KAYIT) || 'null');
    if (k && k.taslak && Array.isArray(k.taslak.takimlar)) {
      S = { ...S, ...k, hata: '' };
      const m = S.mac;
      const gecerli = m && Array.isArray(m.takimlar) && Array.isArray(m.sorular) && Number.isInteger(m.sira)
        && (m.asama === 'bitti' || (m.sira >= 0 && m.sira < m.sorular.length));
      if (!gecerli) { S.mac = null; S.gecmis = []; }
      if (S.ekran !== 'kurulum' && !S.mac) S.ekran = 'kurulum';
      if (!['karisik', 'claude', ...KATEGORILER].includes(S.taslak.kategori) || (S.taslak.kategori === 'claude' && !S.ekSorular.length)) S.taslak.kategori = 'karisik';
    }
  } catch { /* bozuk kayıt: baştan */ }


  function havuz() {
    const kat = S.taslak.kategori;
    if (kat === 'claude') return S.ekSorular;
    if (kat === 'karisik') return [...SORULAR, ...S.ekSorular];
    return [...SORULAR, ...S.ekSorular].filter((s) => s.kategori === kat);
  }

  function soruSec(adet) {
    const h = havuz();
    // Önce hiç sorulmamışlar; yetmezse en eski sorulanlarla tamamla (son maçın soruları en sona kalır).
    const sira = new Map(S.kullanilan.map((x, i) => [x, i]));
    const yeni = h.filter((s) => !sira.has(sk(s)));
    if (yeni.length >= adet) return yeni;
    const eski = h.filter((s) => sira.has(sk(s))).sort((a, b) => sira.get(sk(a)) - sira.get(sk(b)));
    return [...yeni, ...eski.slice(0, Math.max(0, adet - yeni.length))];
  }

  const skor = () => `<div class="by-skor">${S.mac.takimlar.map((t, i) => `<div class="${S.mac.cevaplayan === i ? 'sira' : ''}"><span>${esc(t.ad)}</span><b>${t.puan}</b></div>`).join('')}</div>`;

  function kurulum() {
    const t = S.taslak;
    const katlar = [['karisik', `Karışık (${SORULAR.length + S.ekSorular.length})`], ...KATEGORILER.map((k) => [k, `${k} (${SORULAR.filter((s) => s.kategori === k).length + S.ekSorular.filter((s) => s.kategori === k).length})`]), ...(S.ekSorular.length ? [['claude', `Claude'un soruları (${S.ekSorular.length})`]] : [])];
    return `<div class="kurulum">
      <section class="kart">
        <h3>Takımlar</h3><div class="ara"></div>
        ${t.takimlar.map((a, i) => `<div class="oyuncu"><input id="by-t${i}" data-takim="${i}" value="${esc(a)}" maxlength="20" autocomplete="off" placeholder="${i + 1}. takım">${t.takimlar.length > 2 ? `<button class="kucuk" data-sil="${i}" aria-label="Takımı çıkar">Çıkar</button>` : ''}</div>`).join('')}
        <button id="by-ekle" class="kucuk"${t.takimlar.length >= 4 ? ' disabled' : ''}>+ Takım ekle</button>
        <div class="ara"></div>
        <div class="satir">
          <div style="flex:1"><label for="by-kat">Kategori</label><select id="by-kat">${katlar.map(([v, l]) => `<option value="${esc(v)}"${v === t.kategori ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
          <div style="flex:1"><label for="by-adet">Soru sayısı</label><select id="by-adet">${SORU_SAYILARI.map((n) => `<option value="${n}"${n === t.soruSayisi ? ' selected' : ''}>${n} soru</option>`).join('')}</select></div>
        </div>
        ${havuz().length < t.soruSayisi ? `<p class="not">Bu seçimde ${havuz().length} soru var; yarışma en fazla ${havuz().length - (havuz().length % t.takimlar.length)} soru sürer.</p>` : ''}
        ${S.hata ? `<p class="hata">${esc(S.hata)}</p>` : ''}
        <div class="ara"></div>
        <button id="by-basla" class="ana">Yarışmayı başlat</button>
        <p class="not">Hazır sorular ${esc(DOGRULAMA)} tarihinde internetten doğrulandı.</p>
      </section>
      <section class="kart">
        <h3>Nasıl oynanır?</h3>
        <ul class="kural">
          <li>Takımlar sırayla soru alır. Telefonu tutan soruyu ve 4 şıkkı okur.</li>
          <li>Takımın <b>${SURE} saniyesi</b> var; doğruysa <b>+1</b>.</li>
          <li>Yanlış ya da süre biterse sıradaki rakip takım <b>çalabilir</b>; doğruysa puan onun.</li>
          <li>Sorular bitince en çok puanı alan takım kazanır.</li>
        </ul>
        ${sample ? `<div class="ara"></div><h3>Claude'dan ek soru</h3>
          <p class="not">Claude'un bilgisi birkaç ay geriden gelebilir; bu sorular hazır sorular kadar güvenilir değil.</p>
          <label for="by-konu">Konu</label><input id="by-konu" value="${esc(S.konu)}" placeholder="Örn. 90'lar Türk pop, Formula 1, Harry Potter" maxlength="60">
          <div class="ara"></div><button id="by-uret"${mesgul ? ' disabled' : ''}>${mesgul ? 'Claude soru yazıyor…' : '10 soru üret'}</button>` : ''}
      </section>
    </div>`;
  }

  function soruKart(gizli) {
    const m = S.mac; const s = siradakiSoru(m);
    const sonucta = m.asama === 'sonuc';
    return `<section class="kart by-soru">
      <div class="by-ust"><span>${m.sira + 1} / ${m.sorular.length} · ${esc(s.kategori)}</span>${m.asama === 'cevap' || m.asama === 'calma' ? `<b id="by-sayac">${kalanSure(m, Date.now())}</b>` : ''}</div>
      <div class="by-metin">${esc(s.soru)}</div>
      ${gizli ? '' : `<div class="by-siklar">${s.secenekler.map((x, i) => {
        let cls = '';
        if (m.elenen.includes(i)) cls = 'elendi';
        if (sonucta && i === s.dogruIdx) cls = 'dogru';
        return `<button data-sik="${i}" class="${cls}"${sonucta || m.elenen.includes(i) ? ' disabled' : ''}><b>${HARF[i]}</b> ${esc(x)}</button>`;
      }).join('')}</div>`}
    </section>`;
  }

  function oyunEkrani() {
    const h = S.hata ? `<p class="hata">${esc(S.hata)}</p>` : '';
    return oyunGovde().replace('<div class="sahne">', `<div class="sahne">${h}`);
  }

  function oyunGovde() {
    const m = S.mac;
    const geri = `<button id="by-geri" class="kucuk"${S.gecmis.length ? '' : ' disabled'}>Geri al</button>`;
    if (m.asama === 'bitti') return bitisEkrani();
    if (m.asama === 'hazir') {
      const s = siradakiSoru(m); const t = m.takimlar[m.sira % m.takimlar.length];
      return `<div class="sahne">${skor()}
        <section class="kart by-hazir"><div class="not">${m.sira + 1}. soru · ${esc(s.kategori)}</div><div class="dev">Sıra: ${esc(t.ad)}</div>
          <div class="eylem"><button id="by-goster" class="ana">Soruyu göster</button>${geri}<button id="by-bitir" class="kucuk">Yarışmayı bitir</button></div></section></div>`;
    }
    if (m.asama === 'cevap' || m.asama === 'calma') {
      const t = m.takimlar[m.cevaplayan];
      return `<div class="sahne">${skor()}
        <div class="by-kim ${m.asama === 'calma' ? 'calma' : ''}">${m.asama === 'calma' ? `${esc(t.ad)} çalabilir!` : `${esc(t.ad)} cevaplıyor`}</div>
        ${soruKart(false)}
        <div class="eylem"><button id="by-pas">${m.asama === 'calma' ? 'Bilmiyoruz, geç' : 'Bilmiyoruz'}</button>${geri}</div></div>`;
    }
    // sonuc
    const s = siradakiSoru(m); const son = m.son;
    const mesaj = son.dogru ? `${esc(m.takimlar[son.takim].ad)} ${son.calma ? 'çaldı' : 'bildi'}! +1` : `Kimse bilemedi. Doğru cevap: ${esc(s.secenekler[s.dogruIdx])}`;
    const son_ = m.sira + 1 >= m.sorular.length;
    return `<div class="sahne">${skor()}
      <div class="by-kim ${son.dogru ? 'iyi' : ''}">${mesaj}</div>
      ${soruKart(false)}
      <div class="eylem"><button id="by-sonraki" class="ana">${son_ ? 'Sonuçları gör' : 'Sonraki soru'}</button>${geri}</div></div>`;
  }

  function bitisEkrani() {
    const m = S.mac;
    const kat = [...new Set(m.sorular.map((s) => s.kategori))];
    return `<div class="sahne">${skor()}
      <section class="kart kazanan"><div>Yarışma bitti</div><div class="dev">${m.kazanan.length > 1 ? `Berabere: ${m.kazanan.map(esc).join(', ')}` : `${esc(m.kazanan[0])} kazandı!`}</div></section>
      <section class="kart"><h3>Kategorilere göre doğrular</h3>
        <table class="tablo"><tr><td></td>${m.takimlar.map((t) => `<td><b>${esc(t.ad)}</b></td>`).join('')}</tr>
        ${kat.map((k) => `<tr><td>${esc(k)}</td>${m.takimlar.map((t) => `<td>${t.kategoriler[k] ?? 0}</td>`).join('')}</tr>`).join('')}</table>
      </section>
      <div class="eylem"><button id="by-rovans" class="ana">Rövanş (yeni sorular)</button><button id="by-kurulum">Kuruluma dön</button></div></div>`;
  }

  function ciz() {
    const m = S.mac;
    $durum.textContent = m ? m.takimlar.map((t) => `${t.ad} ${t.puan}`).join(' – ') : '2026\'ya güncel takım yarışması';
    $app.innerHTML = S.ekran === 'oyun' && m ? oyunEkrani() : kurulum();
    ucGoster();
    saatAyarla();
  }

  function saatAyarla() {
    const gerek = !kapandi && S.ekran === 'oyun' && S.mac && (S.mac.asama === 'cevap' || S.mac.asama === 'calma');
    if (!gerek) { if (saat) { clearInterval(saat); saat = null; } return; }
    if (saat) return;
    saat = setInterval(tik, 250);
    tik();
  }

  let sonSaniye;
  function tik() {
    const m = S.mac;
    if (!m || (m.asama !== 'cevap' && m.asama !== 'calma')) return;
    const k = kalanSure(m, Date.now());
    if (k > 0 && k <= 5 && k < sonSaniye) {
      if (k % 2) efekt('tik'); else efekt('tak');
    }
    sonSaniye = k;
    if (k <= 0) { efekt('duduk'); hamle((x) => cevapla(x, null, Date.now())); return; }
    const $s = kok.querySelector('#by-sayac');
    if ($s && $s.textContent !== String(k)) { $s.textContent = String(k); ucGoster(true); }
    kok.querySelector('.by-soru')?.classList.toggle('acil', k <= 5);
  }

  function hamle(fn) {
    let yeni;
    try { yeni = fn(S.mac); } catch (e) { S.hata = e.message; ciz(); return; }
    S.gecmis = [...S.gecmis.slice(-15), S.mac];
    if (yeni.asama === 'cevap') efekt('sayfa');
    if (yeni.asama === 'calma') { efekt('hata'); efekt('gecis'); gorsel('sars'); }
    if (yeni.asama === 'sonuc') {
      if (yeni.son?.dogru) { efekt('dogru'); gorsel('yildiz'); }
      else { efekt('hata'); gorsel('sars'); }
    }
    if (yeni.asama === 'bitti') { efekt('zil'); gorsel('konfeti'); }
    S.mac = yeni; S.hata = '';
    kaydet(); ciz();
  }

  function macKur() {
    const t = S.taslak;
    const aday = soruSec(t.soruSayisi);
    S.mac = yeniMac({ takimlar: t.takimlar, soruSayisi: t.soruSayisi, sorular: aday });
    const bu = new Set(S.mac.sorular.map(sk));
    S.kullanilan = [...S.kullanilan.filter((x) => !bu.has(x)), ...bu].slice(-600);
    S.gecmis = []; S.hata = '';
    S.ekran = 'oyun';
    kaydet(); ciz();
  }

  async function soruUret() {
    const konu = kok.querySelector('#by-konu')?.value.trim();
    if (!konu) { S.hata = 'Önce bir konu yaz.'; ciz(); return; }
    if (!sample || mesgul) return;
    S.konu = konu; mesgul = true; S.hata = ''; ciz();
    try {
      const r = await sample(soruIstemi(konu, 10, [...SORULAR, ...S.ekSorular].map((s) => s.soru)), { modelTier: 'default', cache: false });
      if (kapandi) { mesgul = false; return; }
      const yeni = soruCevabiniCoz(r.text, konu.slice(0, 30));
      const var_ = new Set([...SORULAR, ...S.ekSorular].map(sk));
      S.ekSorular = [...S.ekSorular, ...yeni.filter((s) => !var_.has(sk(s)))];
      if (S.ekran === 'kurulum' && S.ekSorular.length >= 5) S.taslak.kategori = 'claude';
    } catch (e) {
      if (kapandi || S.ekran !== 'kurulum') { mesgul = false; return; }
      S.hata = e?.code === 'rate_limited' ? 'Claude şu an yoğun; biraz sonra tekrar dene.' : `Soru üretilemedi: ${e?.message || 'hata'}. Hazır sorularla oynayabilirsin.`;
    }
    mesgul = false; kaydet(); if (!kapandi && S.ekran === 'kurulum') ciz();
  }

  $app.addEventListener('input', (e) => {
    const i = e.target.dataset?.takim;
    if (i != null) { S.taslak.takimlar[Number(i)] = e.target.value; kaydet(); ucGoster(); }
    if (e.target.id === 'by-konu') S.konu = e.target.value;
  });
  $app.addEventListener('change', (e) => {
    if (e.target.id === 'by-kat') S.taslak.kategori = e.target.value;
    else if (e.target.id === 'by-adet') S.taslak.soruSayisi = Number(e.target.value);
    else return;
    S.hata = ''; kaydet(); ciz();
  });
  $app.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    try {
      if (b.dataset.sil != null) { S.taslak.takimlar.splice(Number(b.dataset.sil), 1); kaydet(); ciz(); return; }
      if (b.dataset.sik != null) {
        const i = Number(b.dataset.sik);
        if (kalanSure(S.mac, Date.now()) <= 0) { hamle((x) => cevapla(x, null, Date.now())); return; }
        efekt('tak'); hamle((x) => cevapla(x, i, Date.now())); return;
      }
      switch (b.id) {
        case 'by-ekle': S.taslak.takimlar.push(`${S.taslak.takimlar.length + 1}. takım`); kaydet(); ciz(); break;
        case 'by-basla': case 'by-rovans': macKur(); break;
        case 'by-uret': soruUret(); break;
        case 'by-goster': hamle((x) => soruBaslat(x, Date.now())); break;
        case 'by-pas': hamle((x) => cevapla(x, null, Date.now())); break;
        case 'by-sonraki': hamle(sonraki); break;
        case 'by-geri':
          if (S.gecmis.length) {
            S.mac = S.gecmis.at(-1); S.gecmis = S.gecmis.slice(0, -1);
            // süreli aşamaya geri dönülürse süre yeniden başlar
            if (S.mac.asama === 'cevap' || S.mac.asama === 'calma') S.mac = { ...S.mac, bitis: Date.now() + SURE * 1000 };
            kaydet(); ciz();
          }
          break;
        case 'by-bitir': if (confirm('Yarışma bitirilsin mi?')) { S.mac = null; S.ekran = 'kurulum'; kaydet(); ciz(); } break;
        case 'by-kurulum': S.mac = null; S.ekran = 'kurulum'; kaydet(); ciz(); break;
        default: break;
      }
    } catch (err) { S.hata = err.message; if (!S.mac) S.ekran = 'kurulum'; ciz(); }
  });

  ciz();
  Promise.resolve(ortam.sample).then((s) => { sample = s || null; if (!kapandi && sample && S.ekran === 'kurulum') ciz(); }).catch(() => { sample = null; });

  return () => { kapandi = true; uc?.kapat(); if (saat) { clearInterval(saat); saat = null; } };
}
