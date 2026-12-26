// Garaj — Garaj Ligi sayfası (#lig). Oyun ayrı dosyadadır (lig.js, yalnız açılınca iner) ve kendi çerçevesinde çalışır; stilleri Garaj'a karışmaz.
import { onlineMumkun, dinle, oku, guncelle } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { coinDinle, coinVerisi, kullanilabilir, simdi } from './coin.js';
import { bitenOyunlar, uyeOzeti } from './istatistik-mantik.js';
import { odaMaclari, TEKLER } from './siralama-mantik.js';

const B = 'scr' + 'ipt'; // derleyici betik etiketi istemez
const surum = () => document.querySelector('footer.alt')?.textContent.match(/Garaj (\d+\.\d+\.\d+)/)?.[1] ?? '0';
export function ligSayfasi(kok) {
  const cerceve = (ic) => `<div class="on-sayfa"><div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>Garaj Ligi</h2></div><section class="kart">${ic}</section></div>`;
  let kapandi = false; let acik = null; let kapatU = null; let kapatC = null; let ek = null;
  async function ac(u) {
    acik = u.id; const [skor, sonuc] = await Promise.all([Promise.all(TEKLER.map(([, o]) => oku(`skor/${o}`).catch(() => null).then((v) => [o, v ?? {}]))).then(Object.fromEntries), oku('oyunsonu').catch(() => null)]); if (kapandi || acik !== u.id) return; ek = { skor, sonuc: sonuc ?? {} };
    window.garajLig = {
      ben: u.id, simdi, dinle, oku, guncelle: (v) => guncelle('/', v), veri: coinVerisi, kullanilabilir, geri: () => { location.hash = ''; },
      istatistik: () => { const d = coinVerisi(); const l = [...bitenOyunlar(d.masalar, d.kmasalar), ...odaMaclari(ek.sonuc)].sort((a, b) => b.z - a.z); return { online: Object.fromEntries(Object.keys(d.uyeler ?? {}).map((x) => [x, uyeOzeti(l, x)])), skor: ek.skor }; },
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
