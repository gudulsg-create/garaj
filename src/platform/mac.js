// Garaj — Maç Merkezi: GS, FB, BJK maçları (TFF verisi), hava durumu (Open-Meteo), skor tahmini ve puan tablosu.
import { onlineMumkun, dinle, yaz } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { tahminPuani, puanTablosu, kilitliMi, tahminGecerli } from './tahmin.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BIZIM = { 3604: 'Galatasaray', 3592: 'Fenerbahçe', 3590: 'Beşiktaş' };
const KISA = { gs: 'Galatasaray', fb: 'Fenerbahçe', bjk: 'Beşiktaş' };

/** "GAZİANTEP FUTBOL KULÜBÜ A.Ş." → "Gaziantep" gibi okunur kısa ad. */
export function kisaAd(takim) {
  if (BIZIM[takim.id]) return BIZIM[takim.id];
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
  let kapatTahmin = null; let kapatUye = null; const hava = {}; let bilgi = '';

  const cerceve = (ic) => `<div class="on-sayfa mac-sayfa"><div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>Maç Merkezi</h2><p class="durum">GS · FB · BJK</p></div>${ic}</div>`;

  function macKarti(m) {
    const uye = aktifUye();
    const kilit = kilitliMi(m, Date.now());
    const benim = uye ? tahminler[m.macId]?.[uye.id] : null;
    const h = hava[m.macId];
    const skor = m.skor ?? veri.sonuclar?.[m.macId] ?? null;
    let tahminHtml;
    if (!onlineMumkun()) tahminHtml = '<p class="not">Tahmin için Garaj sitesinden giriş yap.</p>';
    else if (!uye) tahminHtml = '<a class="dugme ana" href="#giris">Tahmin için giriş yap</a>';
    else if (!kilit) {
      tahminHtml = `<div class="tahmin-gir" data-mac="${m.macId}">
        <div class="skor-sec"><button data-art="ev:-1" aria-label="Ev sahibi golü azalt">−</button><b data-gol="ev">${benim?.ev ?? 0}</b><button data-art="ev:1" aria-label="Ev sahibi golü artır">+</button></div>
        <span class="tire">–</span>
        <div class="skor-sec"><button data-art="dep:-1" aria-label="Deplasman golü azalt">−</button><b data-gol="dep">${benim?.dep ?? 0}</b><button data-art="dep:1" aria-label="Deplasman golü artır">+</button></div>
        <button class="ana" data-kaydet="${m.macId}">${benim ? 'Güncelle' : 'Tahmini kaydet'}</button></div>
        <p class="not">${benim ? `Tahminin: <b>${benim.ev}-${benim.dep}</b> · ` : ''}Maç başlayınca kilitlenir. Başkalarının tahminleri o zaman açılır.</p>`;
    } else {
      const liste = Object.entries(tahminler[m.macId] ?? {});
      tahminHtml = `<p class="not">${skor ? 'Maç bitti.' : 'Maç başladı, tahminler kilitlendi.'}</p>
        ${liste.length ? `<ul class="tahmin-liste">${liste.map(([id, t]) => { const p = tahminPuani(t, skor); return `<li>${avatarHtml(id, uyeler[id]?.ad ?? '?')}<span>${esc(uyeler[id]?.ad ?? id)}</span><b>${t.ev}-${t.dep}</b>${p != null ? `<em class="p${p}">+${p}</em>` : ''}</li>`; }).join('')}</ul>` : '<p class="not">Bu maça tahmin yapılmadı.</p>'}`;
    }
    return `<section class="kart mac-kart">
      <div class="mac-ust"><span class="not">${m.hafta}. hafta · ${esc(tarihYaz(m.tarih))}</span></div>
      <div class="mac-takimlar"><b>${esc(kisaAd(m.ev))}</b><span class="mac-skor">${skor ? `${skor.ev} - ${skor.dep}` : 'vs'}</span><b>${esc(kisaAd(m.dep))}</b></div>
      <dl class="mac-bilgi">
        <div><dt>Stadyum</dt><dd>${esc(m.stadyum ?? 'Açıklanmadı')}</dd></div>
        <div><dt>Hakem</dt><dd>${esc(m.hakem ?? 'Henüz açıklanmadı')}</dd></div>
        <div><dt>Hava</dt><dd>${h ? `${h.derece}°C · ${esc(h.durum)}${h.yagis != null ? ` · yağış %${h.yagis}` : ''} · rüzgar ${h.ruzgar} km/s` : h === null ? 'Tahmin yok (maça 16 günden fazla var ya da alınamadı)' : 'Yükleniyor…'}</dd></div>
      </dl>
      ${tahminHtml}
    </section>`;
  }

  function ciz() {
    if (kapandi) return;
    if (hata) { kok.innerHTML = cerceve(`<p class="hata">${esc(hata)}</p>`); return; }
    if (!veri) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Maçlar yükleniyor…</p></section>'); return; }
    const simdi = Date.now();
    const gelecek = veri.maclar.filter((m) => !m.skor && !veri.sonuclar?.[m.macId] && (!m.tarih || Date.parse(m.tarih) > simdi - 3 * 3600_000));
    const gecmis = veri.maclar.filter((m) => !gelecek.includes(m)).slice(-6).reverse();
    const tablo = puanTablosu(tahminler, veri.sonuclar);
    kok.innerHTML = cerceve(`${bilgi ? `<p class="iyi">${esc(bilgi)}</p>` : ''}
      <h3 class="bolum">Sıradaki maçlar</h3>
      <div class="mac-izgara">${gelecek.length ? gelecek.map(macKarti).join('') : '<p class="not">Yaklaşan maç bilgisi yok.</p>'}</div>
      <h3 class="bolum">Son 5 maç</h3>
      <div class="form-izgara">${Object.entries(veri.form ?? {}).map(([k, liste]) => `<section class="kart form-kart"><h3>${KISA[k]}</h3>
        <div class="form-seri">${liste.map((m) => `<span class="f-${m.sonuc}" title="${esc(m.rakip)}">${m.sonuc}</span>`).join('')}</div>
        <ul class="form-liste">${liste.map((m) => `<li><span class="f-${m.sonuc}">${m.sonuc}</span><span>${m.evMi ? 'vs' : '@'} ${esc(kisaAd({ id: '', ad: m.rakip }))}</span><b>${esc(m.skor)}</b></li>`).join('')}</ul></section>`).join('')}</div>
      ${gecmis.length ? `<h3 class="bolum">Tahmin yapılan geçmiş maçlar</h3><div class="mac-izgara">${gecmis.map(macKarti).join('')}</div>` : ''}
      <h3 class="bolum">Tahmin puan tablosu</h3>
      <section class="kart">${tablo.length ? `<table class="tablo"><tr><td><b>Üye</b></td><td><b>Puan</b></td></tr>${tablo.map((s, i) => `<tr><td>${i + 1}. ${esc(uyeler[s.uyeId]?.ad ?? s.uyeId)} <small class="not">(${s.tam} tam skor, ${s.dogru} doğru sonuç)</small></td><td>${s.puan}</td></tr>`).join('')}</table>` : '<p class="not">Puanlar ilk maç bitince oluşur. Tam skor 3, doğru sonuç 1 puan.</p>'}</section>
      <p class="not">Maç bilgileri TFF resmi sitesinden, hava durumu Open-Meteo'dan alınır. Son güncelleme: ${esc(new Date(veri.guncelleme).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' }))}</p>`);
  }

  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const kutu = b.closest('.tahmin-gir');
    if (b.dataset.art && kutu) {
      const [taraf, d] = b.dataset.art.split(':');
      const el = kutu.querySelector(`[data-gol="${taraf}"]`);
      el.textContent = String(Math.max(0, Math.min(20, Number(el.textContent) + Number(d))));
      return;
    }
    if (b.dataset.kaydet && kutu) {
      const uye = aktifUye(); const m = veri.maclar.find((x) => x.macId === b.dataset.kaydet);
      if (!uye || !m) return;
      if (kilitliMi(m, Date.now())) { bilgi = ''; hata = ''; ciz(); return; }
      const t = { ev: Number(kutu.querySelector('[data-gol="ev"]').textContent), dep: Number(kutu.querySelector('[data-gol="dep"]').textContent) };
      if (!tahminGecerli(t)) return;
      try { await yaz(`tahminler/${m.macId}/${uye.id}`, { ...t, zaman: Date.now() }); bilgi = `${kisaAd(m.ev)} – ${kisaAd(m.dep)} tahminin kaydedildi: ${t.ev}-${t.dep}`; ciz(); } catch (err) { bilgi = ''; alert(`Kaydedilemedi: ${err.message}`); }
    }
  });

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
  const kapatOturum = uyeDinle(() => ciz());
  return () => { kapandi = true; kapatTahmin?.(); kapatUye?.(); kapatOturum(); };
}
