// Garaj İddaa — bülten, kupon, tablo ve yönetici ekranı (resmî oran / skor girişi).
import { onlineMumkun, yaz } from './bulut.js';
import { coinDinle, coinVerisi, kullanilabilir, simdi } from './coin.js';
import { BASLANGIC } from './coin-mantik.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { kisaAd } from './mac.js';
import { EN_AZ, PAZARLAR, secimAdi, oynanabilir, toplamOran, LIGLER, aktifHafta, haftalari, haftaBitti, haftaAnahtari, haftaOzeti, haftaTablosu, sezonTablosu } from './iddaa-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n) => Math.round(n).toLocaleString('tr-TR');
const oranYaz = (o) => o.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const isaretli = (n) => `${n > 0 ? '+' : ''}${sayi(n)}`;
const TZ = 'Europe/Istanbul';
const gunYaz = (t) => new Date(t).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ });
const saatYaz = (t) => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: TZ });
const DURUM = { tuttu: 'Tuttu', yatti: 'Yattı', bekliyor: 'Bekliyor', iade: 'İade', gecersiz: 'Geçersiz' };

let taslak = {}; // {macId: seçim kodu} — sayfa değişse de kupon kaybolmaz
let miktar = 100;

export function iddaaSayfasi(kok) {
  let kapandi = false; let bilgi = ''; let sekme = 'bulten'; let lig = ''; let acik = false; let gonderiliyor = false;
  let yonetim = {}; let uyeler = {}; let bulutHata = false; let defter = coinVerisi().defter; const kapat = [];
  const kaydedilen = {}; let maclar = []; let macMap = {}; let hafta = null; let izlenenHafta = null;

  const hesapla = () => {
    const d = coinVerisi(); ({ maclar, uyeler, defter } = d); yonetim = { ...d.yonetim, ...kaydedilen }; bulutHata = d.hata; macMap = Object.fromEntries(maclar.map((m) => [m.macId, m]));
    hafta = aktifHafta(maclar);
    for (const id of Object.keys(taslak)) if (!macMap[id] || (!macMap[id].lig && macMap[id].hafta !== hafta) || !oynanabilir(macMap[id], simdi()) || !macMap[id].oran[taslak[id]]) delete taslak[id];
  };
  const benim = (h = hafta) => { const liste = defter.kupon[haftaAnahtari(h)]?.[aktifUye()?.id] ?? []; return { liste, ...haftaOzeti(liste) }; };
  const macAdi = (m) => `${esc(kisaAd(m.ev))} – ${esc(kisaAd(m.dep))}`;
  const uyeAdi = (id) => esc(uyeler[id]?.ad ?? id);

  // ---------- Bülten ----------
  const ligMaclari = () => maclar.filter((m) => (lig ? m.lig === lig && !(m.skor && simdi() > Date.parse(m.tarih) + 3 * 24 * 3600_000) : !m.lig && m.hafta === hafta));
  const ligSec = () => { const s = (k) => Object.keys(taslak).filter((id) => (macMap[id]?.lig ?? '') === k).length; return `<div class="id-haftalar id-ligler" role="group" aria-label="Lig seç">${LIGLER.filter(([k]) => !k || k === lig || maclar.some((m) => m.lig === k)).map(([k, l]) => `<button class="kucuk ${k === lig ? 'secili' : ''}" aria-pressed="${k === lig}" data-lig="${k}">${l}${s(k) ? ` (${s(k)})` : ''}</button>`).join('')}</div>`; };
  function macHtml(m) {
    const acikMi = oynanabilir(m, simdi());
    return `<section class="kart id-mac">
      <div class="id-mac-ust"><b>${macAdi(m)}</b><span class="id-saat">${m.skor ? `${m.skor.ev} - ${m.skor.dep}` : m.tarih ? saatYaz(m.tarih) : '—'}</span></div>
      ${acikMi ? `<div class="id-pazarlar">${PAZARLAR.map((p) => `<div class="id-pazar" role="group" aria-label="${macAdi(m)}, ${p.ad}"><span>${p.ad}</span><div>${p.sec.map(([k, l]) => {
    const o = m.oran[k]; const s = taslak[m.macId] === k;
    return `<button data-sec="${k}" data-mac="${m.macId}" class="${s ? 'secili' : ''}" aria-pressed="${s}" ${o ? '' : 'disabled'}><small>${l}</small>${o ? oranYaz(o) : '–'}</button>`;
  }).join('')}</div></div>`).join('')}</div>`
    : `<p class="not">${m.iade ? 'Ertelendi: kuponlarda oranı 1,00 sayılır.' : m.skor ? 'Maç bitti.' : m.tarih ? 'Maç başladı, bahisler kapandı.' : 'Maç saati açıklanınca bahse açılır.'}</p>`}
    </section>`;
  }

  function bultenHtml() {
    const liste = ligMaclari();
    if (!liste.length) return `${ligSec()}<section class="kart"><p>${lig ? 'Sıradaki maçlar açıklanınca burada görünür.' : 'Yeni haftanın maçları açıklanınca bülten burada açılır.'}</p></section>`;
    const gunler = new Map();
    const kapali = liste.filter((m) => m.tarih && !oynanabilir(m, simdi())); // başlayan ve biten maçlar en alta
    for (const m of liste.filter((x) => !kapali.includes(x))) { const g = m.tarih ? gunYaz(m.tarih) : 'Saati açıklanmayanlar'; gunler.set(g, [...(gunler.get(g) ?? []), m]); }
    if (kapali.length) gunler.set('Bahse kapananlar', kapali);
    const resmi = liste.filter((m) => m.kaynak === 'iddaa').length;
    return `${ligSec()}${[...gunler].map(([g, l]) => `<h3 class="bolum">${esc(g)}</h3><div class="id-izgara">${l.map(macHtml).join('')}</div>`).join('')}
      <p class="not">${resmi === liste.length ? 'Oranlar iddaa bülteninin yüzde 10 üstündedir.' : `Oranlar takımların bu sezonki sonuçlarından hesaplanır ve yüzde 10 artırılır${resmi ? `; ${resmi} maçta iddaa bülteninin yüzde 10 fazlası kullanılıyor` : ''}.`} ${['sl', 'al', 'kl'].includes(lig) ? 'Eleme maçlarında 90 dakikanın skoru geçerlidir. Fikstür ve skorlar Vikipedi’den gelir. ' : lig ? 'Football data provided by the Football-Data.org API. ' : ''}Gerçek para yoktur, coin paraya çevrilmez. iddaa ile bağlantısı yoktur.</p>`;
  }

  // ---------- Kupon fişi ----------
  function fisHtml() {
    const ids = Object.keys(taslak); if (!ids.length || sekme !== 'bulten') return '';
    const oran = toplamOran(ids.map((id) => macMap[id].oran[taslak[id]])); const uye = aktifUye();
    const bakiye = uye ? kullanilabilir(uye.id) : BASLANGIC;
    const ozet = `<button class="id-ozet" data-is="ac" aria-expanded="${acik}"><span>${ids.length} maç</span><b>Oran ${oranYaz(oran)}</b><span>${acik ? 'Kapat ↓' : 'Kupon ↑'}</span></button>`;
    if (!acik) return `<div class="id-fis">${ozet}</div>`;
    const yeter = miktar >= EN_AZ && miktar <= bakiye;
    return `<div class="id-fis acik">${ozet}<div class="id-fis-ic">
      <ul class="id-ayak">${ids.map((id) => `<li><span>${macAdi(macMap[id])}<small>${secimAdi(taslak[id])}</small></span><b>${oranYaz(macMap[id].oran[taslak[id]])}</b><button class="id-sil" data-is="cikar" data-mac="${id}" aria-label="${macAdi(macMap[id])} maçını çıkar">×</button></li>`).join('')}</ul>
      ${!onlineMumkun() ? '<p class="not">Kupon yatırmak için Garaj sitesini aç.</p>' : !uye ? '<a class="dugme ana" href="#giris">Kupon için giriş yap</a>' : `
      <label for="id-miktar">Kaç coin? <span class="not">(elinde ${sayi(bakiye)})</span></label>
      <div class="id-miktar"><input id="id-miktar" type="text" inputmode="numeric" maxlength="7" value="${miktar || ''}">${[50, 100, 250].map((n) => `<button class="kucuk" data-miktar="${n}">${n}</button>`).join('')}<button class="kucuk" data-miktar="${bakiye}">Hepsi</button></div>
      <p class="id-kazanc">Tutarsa <b id="id-kazanc">${sayi(Math.floor(miktar * oran + 1e-9))}</b> coin</p>
      <button class="ana id-yatir" data-is="yatir" ${yeter && !gonderiliyor && !bulutHata ? '' : 'disabled'}>${gonderiliyor ? 'Yatırılıyor…' : 'Kuponu yatır'}</button>
      <p class="not">En az ${EN_AZ} coin. Yatırılan kupon değiştirilemez ve geri alınamaz.</p>`}
    </div></div>`;
  }

  // ---------- Kupon listesi ----------
  const kuponHtml = (k, uyeId) => `<section class="kart id-kupon ${k.durum}">
      <div class="id-kupon-ust">${uyeId ? `${avatarHtml(uyeId, uyeler[uyeId]?.ad ?? '?')}<b>${uyeAdi(uyeId)}</b>` : `<b>${new Date(k.zaman).toLocaleString('tr-TR', { weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: TZ })}</b>`}<em class="id-durum ${k.durum}">${DURUM[k.durum]}</em></div>
      <ul class="id-ayak">${k.ayak.map((a) => `<li><span>${a.m ? macAdi(a.m) : 'Bilinmeyen maç'}${a.m?.skor ? ` <b>${a.m.skor.ev}-${a.m.skor.dep}</b>` : ''}<small>${esc(secimAdi(a.kod))}</small></span><b>${oranYaz(a.oran)}</b><i class="${a.durum}" role="img" aria-label="${DURUM[a.durum]}">${{ tuttu: '✓', yatti: '✗', iade: '↺' }[a.durum] ?? '·'}</i></li>`).join('')}</ul>
      <p class="id-alt"><span>${sayi(k.yatir)} coin × ${oranYaz(k.oran)}</span><b>${k.durum === 'bekliyor' ? `${sayi(k.kazanc)} olabilir` : k.durum === 'gecersiz' ? 'Sayılmadı' : `${sayi(k.odenen)} coin`}</b></p>
    </section>`;

  function kuponlarimHtml() {
    if (!aktifUye()) return '<section class="kart"><p>Kuponlarını görmek için giriş yap.</p><a class="dugme ana" href="#giris">Giriş yap</a></section>';
    const haftalar = haftalari(maclar).reverse();
    const html = haftalar.map((h) => { const c = benim(h); return c.liste.length ? `<h3 class="bolum">${h}. hafta <span>${c.bekleyen ? `${sayi(c.bekleyen)} coin oyunda` : `${isaretli(c.kar)} coin`}</span></h3><div class="id-izgara">${[...c.liste].reverse().map((k) => kuponHtml(k)).join('')}</div>` : ''; }).join('');
    return html || '<section class="kart"><p>Henüz kuponun yok. Bültenden maç seçerek başla.</p></section>';
  }

  // ---------- Tablo ----------
  function tabloHtml() {
    const haftalar = haftalari(maclar).reverse(); const h = izlenenHafta ?? hafta;
    const tablo = haftaTablosu(defter.kupon[haftaAnahtari(h)]); const sezon = sezonTablosu(defter.kupon, maclar); const an = simdi();
    // Başkasının kuponu, içindeki ilk maç başlayınca görünür
    const gorunen = tablo.flatMap((s) => s.liste.filter((k) => k.durum !== 'gecersiz' && k.ayak.some((a) => a.m?.tarih && Date.parse(a.m.tarih) <= an)).map((k) => ({ ...k, uyeId: s.uyeId }))).sort((a, b) => b.zaman - a.zaman);
    return `${haftalar.length > 1 ? `<div class="id-haftalar" role="group" aria-label="Hafta seç">${haftalar.map((x) => `<button class="kucuk ${x === h ? 'secili' : ''}" aria-pressed="${x === h}" data-hafta="${x}">${x}. hafta</button>`).join('')}</div>` : ''}
      <h3 class="bolum">${h}. hafta <span>${haftaBitti(maclar, h) ? 'bitti' : 'sürüyor'}</span></h3>
      <section class="kart">${tablo.length ? `<ol class="id-tablo">${tablo.map((s, i) => `<li><span class="id-sira">${i + 1}</span>${avatarHtml(s.uyeId, uyeler[s.uyeId]?.ad ?? '?')}<span class="id-kim">${uyeAdi(s.uyeId)}<small>${s.oynanan} kupon, ${s.tutan} tuttu${s.bekleyen ? `, ${sayi(s.bekleyen)} coin oyunda` : ''}</small></span><b class="${s.kar > 0 ? 'arti' : s.kar < 0 ? 'eksi' : ''}">${isaretli(s.kar)}</b></li>`).join('')}</ol>` : '<p class="not">Bu hafta henüz kupon yok. İlk kupon senin olsun.</p>'}</section>
      <h3 class="bolum">Sezon <span>biten haftalar</span></h3>
      <section class="kart">${sezon.length ? `<ol class="id-tablo">${sezon.map((s, i) => `<li><span class="id-sira">${i + 1}</span>${avatarHtml(s.uyeId, uyeler[s.uyeId]?.ad ?? '?')}<span class="id-kim">${uyeAdi(s.uyeId)}<small>${s.hafta} hafta, ${s.birinci} birincilik</small></span><b class="${s.kar > 0 ? 'arti' : s.kar < 0 ? 'eksi' : ''}">${isaretli(s.kar)}</b></li>`).join('')}</ol>` : '<p class="not">Sezon tablosu ilk hafta bitince oluşur.</p>'}</section>
      <h3 class="bolum">Oynanan kuponlar</h3>
      ${gorunen.length ? `<div class="id-izgara">${gorunen.map((k) => kuponHtml(k, k.uyeId)).join('')}</div>` : '<p class="not">Kuponlar, içindeki ilk maç başlayınca herkese açılır.</p>'}`;
  }

  // ---------- Yönetim ----------
  function yonetimHtml() {
    const alan = (m, k, l, v) => `<label>${l}<input data-alan="${k}" inputmode="${k.startsWith('skor') ? 'numeric' : 'decimal'}" value="${v ?? ''}" aria-label="${macAdi(m)} ${l}"></label>`;
    const o = (m, k) => { const x = yonetim[m.macId]?.oran?.[k]; return x ? oranYaz(x) : ''; };
    return `<section class="kart"><p>iddaa bültenindeki oranı olduğu gibi yaz, yüzde 10 kendiliğinden eklenir. Yazdığın oran o maçta Garaj oranının yerine geçer. Boş bıraktığın tür Garaj oranıyla kalır, çifte şans kendiliğinden hesaplanır.</p><p class="not">Skor otomatik gelir. Gecikirse maç bitince elle yaz; resmî skor gelince onun yerine geçer. Elemelerde uzatmayı sayma, 90 dakikanın skorunu yaz.</p><a class="dugme" href="https://www.iddaa.com/program/futbol" target="_blank" rel="noopener">iddaa bültenini aç</a></section>
      ${ligSec()}${ligMaclari().length ? '' : '<p class="not">Bu ligde yayında maç yok.</p>'}
      <div class="id-izgara">${ligMaclari().map((m) => `<form class="kart id-yon" data-yon="${m.macId}">
        <b>${macAdi(m)}</b>
        ${oynanabilir(m, simdi()) ? `<div class="id-alanlar uc">${[['MS1', '1'], ['MSX', 'X'], ['MS2', '2']].map(([k, l]) => alan(m, k, l, o(m, k))).join('')}</div>
        <div class="id-alanlar">${[['ALT', '2,5 Alt'], ['UST', '2,5 Üst'], ['VAR', 'KG Var'], ['YOK', 'KG Yok']].map(([k, l]) => alan(m, k, l, o(m, k))).join('')}</div>`
    : m.tarih ? `<div class="id-alanlar iki">${alan(m, 'skorEv', kisaAd(m.ev), m.skor?.ev)}${alan(m, 'skorDep', kisaAd(m.dep), m.skor?.dep)}</div>` : '<p class="not">Maç saati bekleniyor.</p>'}
        <button class="kucuk">Kaydet</button></form>`).join('')}</div>`;
  }

  // ---------- Çizim ----------
  function ciz() {
    if (kapandi) return;
    const ust = (alt) => `<div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>Garaj İddaa</h2><p class="durum">${alt}</p></div>`;
    if (coinVerisi().macHata && !coinVerisi().maclarHam) { kok.innerHTML = `<div class="on-sayfa">${ust('')}<p class="hata">Bülten alınamadı. İnternetini kontrol edip sayfayı yenile.</p></div>`; return; }
    if (!coinVerisi().maclarHam) { kok.innerHTML = `<div class="on-sayfa">${ust('')}<section class="kart on-bekle"><span class="donen"></span><p>Bülten yükleniyor…</p></section></div>`; return; }
    hesapla();
    const uye = aktifUye(); const c = benim(); const yonetici = !!uye?.yonetici;
    if (sekme === 'yonetim' && !yonetici) sekme = 'bulten';
    const sekmeler = [['bulten', 'Bülten'], ['kupon', 'Kuponlarım'], ['tablo', 'Tablo'], ...(yonetici ? [['yonetim', 'Yönetim']] : [])];
    kok.innerHTML = `<div class="on-sayfa id-sayfa">${ust(`${hafta ?? ''}. hafta`)}
      <section class="id-cuzdan"><div><span>Sevap Coin'in</span><b>${sayi(uye ? defter.uye(uye.id).bakiye : BASLANGIC)}</b></div><p>${uye ? (c.bekleyen ? `${sayi(c.bekleyen)} coin kuponda.` : 'Sonuç bekleyen kuponun yok.') : 'Giriş yapan herkes bu kadar coinle başlar.'} Coinlerin haftadan haftaya birikir, Oyun Salonu'nda da geçer.</p></section>
      ${bulutHata ? '<p class="hata">Kuponlar okunamadı. Giriş yaptıysan yöneticinin veritabanı kurallarını güncellemesi gerekiyor.</p>' : ''}
      <div class="id-bilgi" aria-live="polite">${bilgi ? `<p class="iyi">${esc(bilgi)}</p>` : ''}</div>
      <nav class="id-sekmeler">${sekmeler.map(([k, l]) => `<button data-sekme="${k}" class="${sekme === k ? 'secili' : ''}" ${sekme === k ? 'aria-current="page"' : ''}>${l}</button>`).join('')}</nav>
      ${{ bulten: bultenHtml, kupon: kuponlarimHtml, tablo: tabloHtml, yonetim: yonetimHtml }[sekme]()}
      ${fisHtml()}</div>`;
  }
  /** Canlı veri gelince: yazı yazılıyorsa ya da yönetimde kaydedilmemiş giriş varsa ekranı bozma. */
  let bekleyenCizim = false; let kirli = false;
  const yenile = () => { if (kirli && sekme === 'yonetim') return; if (kok.contains(document.activeElement) && document.activeElement.matches('input')) bekleyenCizim = true; else ciz(); };
  kok.addEventListener('focusout', () => setTimeout(() => { if (bekleyenCizim && !kirli && !(kok.contains(document.activeElement) && document.activeElement.matches('input, form button, .id-fis button'))) { bekleyenCizim = false; ciz(); } }, 0));

  async function yatir() {
    const uye = aktifUye(); hesapla(); const ids = Object.keys(taslak);
    if (!uye || !ids.length || gonderiliyor || miktar < EN_AZ || miktar > kullanilabilir(uye.id)) { ciz(); return; }
    const sec = Object.fromEntries(ids.map((id) => [id, { s: taslak[id], o: macMap[id].oran[taslak[id]] }]));
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`; const h = hafta; const yatan = miktar;
    gonderiliyor = true; bilgi = ''; ciz();
    try {
      await yaz(`iddaa/kuponlar/${haftaAnahtari(h)}/${uye.id}/${id}`, { yatir: yatan, zaman: { '.sv': 'timestamp' }, sec });
      taslak = {}; acik = false; miktar = 100; bilgi = `Kupon yatırıldı: ${ids.length} maç, ${sayi(yatan)} coin. Bol şans!`; sekme = 'kupon'; window.scrollTo(0, 0);
    } catch (e) { alert(`Kupon yatırılamadı: ${e.message}`); }
    gonderiliyor = false; ciz();
  }

  kok.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.closest('form')) return;
    const d = b.dataset;
    if (d.sekme) { sekme = d.sekme; kirli = false; bilgi = ''; acik = false; ciz(); return; }
    if (d.lig !== undefined) { if (kok.querySelector('[data-kirli]') && !confirm('Kaydetmediğin oranlar silinsin mi?')) return; kirli = false; lig = d.lig; ciz(); kok.querySelector(`[data-lig="${lig}"]`)?.focus({ preventScroll: true }); return; }
    if (d.hafta) { izlenenHafta = Number(d.hafta); ciz(); return; }
    if (d.sec) { if (taslak[d.mac] === d.sec) delete taslak[d.mac]; else taslak[d.mac] = d.sec; bilgi = ''; ciz(); kok.querySelector(`[data-mac="${d.mac}"][data-sec="${d.sec}"]`)?.focus({ preventScroll: true }); return; }
    if (d.miktar) { miktar = Number(d.miktar); ciz(); return; }
    if (d.is === 'ac') { acik = !acik; ciz(); kok.querySelector('.id-ozet')?.focus({ preventScroll: true }); return; }
    if (d.is === 'cikar') { delete taslak[d.mac]; ciz(); return; }
    if (d.is === 'yatir') yatir();
  });
  kok.addEventListener('input', (e) => {
    if (e.target.dataset.alan) { kirli = true; e.target.closest('form').dataset.kirli = '1'; }
    if (e.target.id !== 'id-miktar') return;
    miktar = Number(e.target.value.replace(/\D/g, '')) || 0; e.target.value = miktar || '';
    const oran = toplamOran(Object.entries(taslak).map(([id, k]) => macMap[id].oran[k]));
    kok.querySelector('#id-kazanc').textContent = sayi(Math.floor(miktar * oran + 1e-9));
    kok.querySelector('.id-yatir').disabled = bulutHata || miktar < EN_AZ || miktar > kullanilabilir(aktifUye().id);
  });
  kok.addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target.closest('[data-yon]'); const m = macMap[f?.dataset.yon]; if (!m) return;
    const al = (k) => { const t = f.querySelector(`[data-alan="${k}"]`)?.value.trim().replace(',', '.'); return t ? Number(t) : null; };
    const y = { ...(yonetim[m.macId] ?? {}) };
    if (f.querySelector('[data-alan="MS1"]')) {
      const oran = {};
      for (const p of [['MS1', 'MSX', 'MS2'], ['ALT', 'UST'], ['VAR', 'YOK']]) {
        const v = p.map(al); if (v.every((x) => x === null)) continue;
        if (!v.every((x) => x > 1 && x <= 100)) { alert('Bir oyun türünün bütün oranlarını 1,01 ile 100 arasında yaz ya da hepsini boş bırak.'); return; }
        p.forEach((k, i) => { oran[k] = v[i]; });
      }
      y.oran = oran;
    } else {
      const ev = al('skorEv'); const dep = al('skorDep');
      if (ev === null && dep === null) delete y.skor;
      else if (![ev, dep].every((x) => Number.isInteger(x) && x >= 0 && x <= 20)) { alert('İki takımın golünü de yaz.'); return; } else y.skor = { ev, dep };
    }
    try { await yaz(`iddaa/yonetim/${m.macId}`, y); kaydedilen[m.macId] = y; bilgi = ''; delete f.dataset.kirli; const b = f.querySelector('button'); b.textContent = 'Kaydedildi ✓'; } catch (err) { alert(`Kaydedilemedi: ${err.message}`); }
  });

  kapat.push(coinDinle(yenile), uyeDinle(yenile));
  return () => { kapandi = true; kapat.forEach((k) => k()); };
}
