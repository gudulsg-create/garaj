// Garaj — Garaj Ligi sayfası (#lig). Oyun ayrı dosyadadır (lig.js, yalnız açılınca iner) ve kendi çerçevesinde çalışır; stilleri Garaj'a karışmaz.
import { onlineMumkun, dinle, oku, guncelle } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { coinDinle, coinVerisi, kullanilabilir, simdi } from './coin.js';
import { siralamaBolumleri, ligSirasi, TEKLER } from './siralama-mantik.js';

const B = 'scr' + 'ipt'; // derleyici betik etiketi istemez
const surum = () => document.querySelector('footer.alt')?.textContent.match(/Garaj (\d+\.\d+\.\d+)/)?.[1] ?? '0';
export function ligSayfasi(kok) {
  const cerceve = (ic) => `<div class="on-sayfa"><div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>Garaj Ligi</h2></div><section class="kart">${ic}</section></div>`;
  let kapandi = false; let acik = null; let kapatU = null; let kapatC = null; let ek = null;
  async function ac(u) {
    acik = u.id; let eksik = false; const al = (yol) => oku(yol).catch(() => { eksik = true; return null; }).then((v) => v ?? {});
    const [skor, tekil, sonuc] = await Promise.all([Promise.all(TEKLER.map(([, o]) => al(`skor/${o}`).then((v) => [o, v]))).then(Object.fromEntries), al('tekil'), al('oyunsonu')]); if (kapandi || acik !== u.id) return; ek = eksik ? null : { skor, tekil, sonuc };
    window.garajLig = {
      ben: u.id, simdi, dinle, oku, guncelle: (v) => guncelle('/', v), veri: coinVerisi, kullanilabilir, geri: () => { location.hash = ''; },
      sira: () => { const d = coinVerisi(); return ek && ligSirasi(siralamaBolumleri({ ...d, ...ek, simdi: simdi() }), Object.keys(d.uyeler ?? {})); }, // Sıralama sayfasındaki tabloyla aynı; kayıtlar eksik geldiyse null
    };
    const f = document.createElement('iframe'); f.className = 'lig-cerceve'; f.title = 'Garaj Ligi';
    f.srcdoc = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><base href="${new URL('.', location.href).href}"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600;700;800&family=Roboto:wght@400;500;700&display=swap"></head><body><div id="app"></div><${B} src="lig.js?s=${surum()}"></${B}></body></html>`;
    kok.replaceChildren(f); document.body.classList.add('lig-acik');
  }
  function ciz() {
    if (kapandi) return; if (!onlineMumkun()) { kok.innerHTML = cerceve('<p>Garaj Ligi yalnızca Garaj sitesinde oynanır.</p>'); return; } const u = aktifUye();
    if (!u) { kok.innerHTML = cerceve('<p>Lige katılmak için giriş yap.</p><a class="dugme ana" href="#giris">Giriş yap</a>'); return; } if (acik) return; const d = coinVerisi(); if (!d.hazir) { kok.innerHTML = cerceve(d.hata || d.salonHata || d.kasaHata ? '<p>Garaj’a bağlanamadım. Bağlantını denetleyip sayfayı yenile.</p>' : '<p>Lig açılıyor…</p>'); return; } ac(u);
  }
  kapatU = uyeDinle(ciz); kapatC = coinDinle(ciz); ciz();
  return () => { kapandi = true; kapatU?.(); kapatC?.(); document.body.classList.remove('lig-acik'); kok.replaceChildren(); delete window.garajLig; };
}
