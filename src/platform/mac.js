// Garaj — Maç Merkezi, spor yayını görünümünde: sıradaki maç 3B stüdyoda, ötekiler yana kayan şeritte. GS, FB, BJK maçları (TFF verisi), hava durumu (Open-Meteo), skor tahmini ve puan tablosu.
import { onlineMumkun, dinle, yaz } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { armaHtml } from './arma.js';
import { macAyrintisi, macAyir, macDurumu } from './mac-mantik.js';
import { macStudyosu } from './mac-uc.js';
import { rakamHtml, rakamTazele } from './lig-sayac.js';
import { tahminPuani, puanTablosu, kilitliMi, tahminGecerli } from './tahmin.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BIZIM = { 3604: 'Galatasaray', 3592: 'Fenerbahçe', 3590: 'Beşiktaş' };
const KISA = { gs: 'Galatasaray', fb: 'Fenerbahçe', bjk: 'Beşiktaş' };

const LIG_BIZIM = new Set(['3604', '3592', '3590']);
/** Trendyol Süper Lig puan tablosu; veri yoksa boş. */
export function ligTablosu(puan) {
  if (!puan?.length) return ''; const say = (n) => (n > 0 ? `+${n}` : n);
  return `<h3 class="bolum">Trendyol Süper Lig puan tablosu</h3><section class="kart lig-kart"><table class="lig"><thead><tr><th scope="col"><span class="gizli-yazi">Sıra</span></th><th scope="col">Takım</th>${[['O', 'Oynadığı'], ['G', 'Galibiyet'], ['B', 'Beraberlik'], ['M', 'Mağlubiyet'], ['A', 'Attığı gol', 'genis'], ['Y', 'Yediği gol', 'genis'], ['AV', 'Averaj'], ['P', 'Puan']].map(([k, a, c]) => `<th scope="col" class="${c ?? ''}"><abbr title="${a}">${k}</abbr></th>`).join('')}</tr></thead>
    <tbody>${puan.map((t, i) => `<tr class="${LIG_BIZIM.has(t.id) ? 'bizim' : ''}"><td>${i + 1}</td><th scope="row"><span>${armaHtml(t, kisaAd(t), 'ufak')}<b>${esc(kisaAd(t))}</b></span></th><td>${t.o}</td><td>${t.g}</td><td>${t.b}</td><td>${t.m}</td><td class="genis">${t.a}</td><td class="genis">${t.y}</td><td>${say(t.av)}</td><td><strong>${t.p}</strong></td></tr>`).join('')}</tbody></table></section>`;
}
/** "GAZİANTEP FUTBOL KULÜBÜ A.Ş." → "Gaziantep" gibi okunur kısa ad. */
export function kisaAd(takim) {
  if (takim.kisa) return takim.kisa; // Avrupa maçlarında hazır gelir
  if (BIZIM[takim.id]) return BIZIM[takim.id];
  if (takim.id === '3678' || /^AMED SPORT/.test(takim.ad ?? '')) return 'Diyarbakırspor'; // Garaj'da bu adla görünür
  const at = /^(A\.?Ş\.?|FK|SK|FUTBOL|KULÜBÜ|SPOR KULÜBÜ|CORENDON|TÜMOSAN|ÇAYKUR|ARCA|SPORTİF|FAALİYETLER)$/i;
  const kel = takim.ad.split(/\s+/).filter((k) => !at.test(k));
  const s = (kel.length ? kel : takim.ad.split(/\s+/)).slice(0, 2).join(' ');
  return s.toLocaleLowerCase('tr').replace(/(^|\s)\S/g, (c) => c.toLocaleUpperCase('tr'));
}

const HAVA = [[0, 'Açık'], [2, 'Parçalı bulutlu'], [3, 'Kapalı'], [48, 'Sisli'], [57, 'Çiseleme'], [67, 'Yağmurlu'], [77, 'Karlı'], [82, 'Sağanak'], [86, 'Kar sağanağı'], [99, 'Fırtına']];
const havaAdi = (kod) => (HAVA.find(([ust]) => kod <= ust) ?? [0, ''])[1];

const havaOnbellek = new Map();
async function havaGetir(mac) {
  if (!mac.sehir || !mac.tarih) return null;
  const anahtar = `${mac.sehir}|${mac.tarih}`;
  if (havaOnbellek.has(anahtar)) return havaOnbellek.get(anahtar);
  const is = (async () => {
    const g = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(mac.sehir.toLocaleLowerCase('tr'))}&count=1&language=tr&countryCode=TR`)).json();
    const yer = g.results?.[0]; if (!yer) return null;
    const gun = mac.tarih.slice(0, 10); const saat = mac.tarih.slice(0, 13) + ':00';
    const h = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${yer.latitude}&longitude=${yer.longitude}&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m&timezone=Europe%2FIstanbul&start_date=${gun}&end_date=${gun}`)).json();
    const i = h.hourly?.time?.indexOf(saat) ?? -1;
    if (i < 0) return null;
    return { derece: Math.round(h.hourly.temperature_2m[i]), yagis: h.hourly.precipitation_probability?.[i], ruzgar: Math.round(h.hourly.wind_speed_10m[i]), durum: havaAdi(h.hourly.weather_code[i]) };
  })().catch(() => null);
  havaOnbellek.set(anahtar, is);
  return is;
}

const tarihYaz = (iso) => {
  if (!iso) return 'Tarih açıklanmadı';
  const d = new Date(iso);
  return d.toLocaleString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
};

export function macSayfasi(kok) {
  let kapandi = false; let veri = null; let hata = ''; let tahminler = {}; let uyeler = {};
  let kapatTahmin = null; let kapatUye = null; const hava = {}; let bilgi = ''; let bolum = 'tahmin'; const acik = new Set(); const studyo = macStudyosu();

  const cerceve = (ic) => `<div class="on-sayfa mac-sayfa"><div class="oyunust mm-ust"><a class="kucuk geri" href="#turnuvalar">← Turnuvalar</a><h2>Maç Merkezi</h2></div>${ic}</div>`;

  const secenekler = (m) => [['1', `${kisaAd(m.ev)} kazanır`], ['X', 'Berabere'], ['2', `${kisaAd(m.dep)} kazanır`]];
  const etiket = (m, d) => (secenekler(m).find(([x]) => x === d) ?? [d, d])[1];

  /** buyuk: sayfanın başındaki stüdyolu maç; ötekiler şeritteki küçük kartlar. */
  function macKarti(m, buyuk = false) {
    const uye = aktifUye();
    const kilit = kilitliMi(m, Date.now());
    const benim = uye ? tahminler[m.macId]?.[uye.id] : null;
    const ayrinti = macAyrintisi(m, hava[m.macId]);
    const skor = m.skor ?? veri.sonuclar?.[m.macId] ?? null;
    let tahminHtml;
    if (!onlineMumkun()) tahminHtml = '<p class="not">Tahmin için Garaj sitesinden giriş yap.</p>';
    else if (!uye) tahminHtml = '<a class="dugme ana" href="#giris">Tahmin için giriş yap</a>';
    else if (!kilit) {
      tahminHtml = `<div class="tahmin-sec" role="group" aria-label="Tahminin">
        ${secenekler(m).map(([d, l]) => `<button data-tahmin="${d}" data-mac="${m.macId}" class="${benim?.sonuc === d ? 'secili' : ''}" aria-pressed="${benim?.sonuc === d}">${esc(l)}</button>`).join('')}</div>
        ${benim || buyuk ? `<p class="not">${benim ? `Tahminin: <b>${esc(etiket(m, benim.sonuc))}</b>${buyuk ? ' · maç başlayana kadar değiştirebilirsin.' : ''}` : 'Bir seçeneğe dokun, kaydedilir.'}${buyuk ? ' Başkalarının tahminleri maç başlayınca açılır.' : ''}</p>` : ''}`;
    } else {
      const liste = Object.entries(tahminler[m.macId] ?? {});
      tahminHtml = `<p class="not">${skor ? 'Maç bitti.' : 'Maç başladı, tahminler kilitlendi.'}</p>
        ${liste.length ? `<ul class="tahmin-liste">${liste.map(([id, t]) => { const p = tahminPuani(t, skor); return `<li>${avatarHtml(id, uyeler[id]?.ad ?? '?')}<span>${esc(uyeler[id]?.ad ?? id)}</span><b>${esc(etiket(m, t.sonuc))}</b>${p != null ? `<em class="p${p}">${p ? '✓' : '✗'}</em>` : ''}</li>`; }).join('')}</ul>` : '<p class="not">Bu maça tahmin yapılmadı.</p>'}`;
    }
    const durum = macDurumu(m, skor, Date.now()); const sayac = buyuk && m.tarih && !skor && !kilit; const takim = (t) => `<span class="mac-takim">${armaHtml(t, kisaAd(t))}<b>${esc(kisaAd(t))}</b></span>`;
    const ust = `<p class="mm-durum"><b class="${durum === 'Maç başladı' ? 'canli' : ''}">${durum}</b><span>${m.hafta}. hafta</span></p>`; const orta = `<div class="mac-takimlar">${takim(m.ev)}<span class="mac-skor">${skor ? `${skor.ev} - ${skor.dep}` : 'vs'}</span>${takim(m.dep)}</div>`;
    return `<section class="mm-kart ${buyuk ? 'mm-buyuk' : ''}" aria-label="${esc(`${kisaAd(m.ev)} - ${kisaAd(m.dep)}`)}">
      ${buyuk ? `<div class="mm-sahne">${ust}${orta}</div>` : `${ust}${orta}`}
      <div class="mm-govde"><p class="mm-tarih">${esc(tarihYaz(m.tarih))}</p>${sayac ? rakamHtml(Date.parse(m.tarih), Date.now()) : ''}
      ${tahminHtml}
      ${ayrinti.length ? `<details class="mac-ayrinti" data-ayrinti="${m.macId}" ${acik.has(m.macId) ? 'open' : ''}><summary>Ayrıntı</summary><dl class="mac-bilgi">${ayrinti.map(([x, y]) => `<div><dt>${x}</dt><dd>${esc(y)}</dd></div>`).join('')}</dl></details>` : ''}</div>
    </section>`;
  }

  const serit = (ad, l) => (l.length ? `<h3 class="bolum">${ad}</h3><div class="mm-serit" data-serit="${ad}" tabindex="0" role="group" aria-label="${ad}">${l.map((m) => macKarti(m)).join('')}</div>` : '');
  function ciz() {
    if (kapandi) return; const yerler = new Map([...kok.querySelectorAll('.mm-serit')].map((e) => [e.dataset.serit, e.scrollLeft])); yaz3();
    if (studyo) kok.querySelector('.mm-sahne')?.prepend(studyo.el); for (const e of kok.querySelectorAll('.mm-serit')) e.scrollLeft = yerler.get(e.dataset.serit) ?? 0;
  }
  function yaz3() {
    if (hata) { kok.innerHTML = cerceve(`<p class="hata">${esc(hata)}</p>`); return; }
    if (!veri) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Maçlar yükleniyor…</p></section>'); return; }
    const { gelecek, gecmis } = macAyir(veri, Date.now());
    const tablo = puanTablosu(tahminler, veri.sonuclar);
    const tahminBolumu = () => `${bilgi ? `<p class="iyi">${esc(bilgi)}</p>` : ''}
      ${gelecek.length ? macKarti(gelecek[0], true) : '<p class="not">Yaklaşan maç bilgisi yok.</p>'}
      ${serit('Sonraki maçlar', gelecek.slice(1))}
      <h3 class="bolum">Kim kaç maç bildi?</h3>
      <section class="kart">${tablo.length ? `<table class="tablo"><tr><td><b>Üye</b></td><td><b>Puan</b></td></tr>${tablo.map((x, i) => `<tr><td>${i + 1}. ${esc(uyeler[x.uyeId]?.ad ?? x.uyeId)} <small class="not">(${x.dogru} doğru / ${x.tahmin} tahmin)</small></td><td>${x.puan}</td></tr>`).join('')}</table>` : '<p class="not">Puanlar ilk maç bitince oluşur. Her doğru tahmin 1 puan.</p>'}</section>`;
    const sonucBolumu = () => `<h3 class="bolum">Son 5 maç</h3>
      <div class="form-izgara">${Object.entries(veri.form ?? {}).map(([k, liste]) => `<details class="kart form-kart" data-ayrinti="form-${k}" ${acik.has(`form-${k}`) ? 'open' : ''}><summary><span class="form-ad">${armaHtml({ id: '', ad: KISA[k] }, KISA[k], 'orta')}<b>${KISA[k]}</b></span><span class="form-seri">${liste.map((m) => `<span class="f-${m.sonuc}" title="${esc(m.rakip)}">${m.sonuc}</span>`).join('')}</span></summary>
        <ul class="form-liste">${liste.map((m) => `<li><span class="f-${m.sonuc}">${m.sonuc}</span>${armaHtml({ id: '', ad: m.rakip }, kisaAd({ id: '', ad: m.rakip }), 'ufak')}<span class="form-rakip">${esc(kisaAd({ id: '', ad: m.rakip }))} <small>${m.evMi ? 'evde' : 'deplasman'}</small></span><b>${esc(m.skor)}</b></li>`).join('')}</ul></details>`).join('')}</div>
      ${serit('Tahmin yapılan maçlar', gecmis)}`;
    kok.innerHTML = cerceve(`<div class="id-sekmeler" role="group" aria-label="Bölüm">${[['tahmin', 'Tahmin'], ['puan', 'Puan durumu'], ['sonuc', 'Sonuçlar']].map(([k, y]) => `<button type="button" data-bolum="${k}" aria-pressed="${bolum === k}" class="${bolum === k ? 'secili' : ''}">${y}</button>`).join('')}</div>
      ${bolum === 'tahmin' ? tahminBolumu() : bolum === 'puan' ? ligTablosu(veri.puan) || '<p class="not">Puan durumu şu an alınamıyor.</p>' : sonucBolumu()}
      <p class="not">Maçlar TFF’den, hava Open-Meteo’dan. Güncelleme: ${esc(new Date(veri.guncelleme).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }))}</p>`);
  }

  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.bolum) { bolum = b.dataset.bolum; bilgi = ''; ciz(); kok.querySelector(`[data-bolum="${bolum}"]`)?.focus({ preventScroll: true }); return; } if (!b.dataset.tahmin) return;
    const uye = aktifUye(); const m = veri.maclar.find((x) => x.macId === b.dataset.mac);
    if (!uye || !m) return;
    if (kilitliMi(m, Date.now())) { ciz(); return; }
    const t = { sonuc: b.dataset.tahmin };
    if (!tahminGecerli(t)) return;
    try { await yaz(`tahminler/${m.macId}/${uye.id}`, { ...t, zaman: Date.now() }); bilgi = `${kisaAd(m.ev)} – ${kisaAd(m.dep)}: ${etiket(m, t.sonuc)}`; ciz(); } catch (err) { bilgi = ''; alert(`Kaydedilemedi: ${err.message}`); }
  });

  // Açılan ayrıntı, sayfa yeniden çizilince açık kalır
  kok.addEventListener('toggle', (e) => { const k = e.target.dataset?.ayrinti; if (k) { if (e.target.open) acik.add(k); else acik.delete(k); } }, true);

  (async () => {
    try {
      const r = await fetch(`data/maclar.json?v=${Math.floor(Date.now() / 60000)}`);
      if (!r.ok) throw new Error();
      veri = await r.json();
    } catch { hata = 'Maç bilgileri alınamadı. Maç Merkezi yalnızca Garaj sitesinde çalışır.'; ciz(); return; }
    ciz();
    for (const m of veri.maclar) havaGetir(m).then((h) => { hava[m.macId] = h; ciz(); });
    if (onlineMumkun()) {
      try {
        kapatTahmin = await dinle('tahminler', (v) => { tahminler = v ?? {}; ciz(); });
        kapatUye = await dinle('uyeler', (v) => { uyeler = v ?? {}; ciz(); });
      } catch { /* girişsiz: tahminler okunamaz */ }
    }
  })();
  const saat = setInterval(() => { const r = kok.querySelector('.mm-buyuk .ls-rakam'); if (!r || document.hidden) return; if (Date.now() >= Number(r.dataset.hedef)) ciz(); else rakamTazele(kok, Date.now()); }, 1000);
  const kapatOturum = uyeDinle(() => ciz());
  return () => { kapandi = true; clearInterval(saat); studyo?.kapat(); kapatTahmin?.(); kapatUye?.(); kapatOturum(); };
}
