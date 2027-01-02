// Garaj — Garaj Ligi sayfası (#lig). Oyun ayrı dosyadadır (lig.js, yalnız açılınca iner) ve kendi çerçevesinde çalışır; stilleri Garaj'a karışmaz.
import { onlineMumkun, dinle, oku, guncelle } from './bulut.js';
import { aktifUye, uyeDinle, fotoAl } from './online.js';
import { coinDinle, coinVerisi, kullanilabilir, simdi } from './coin.js';
import { simgeResmi } from './simge-uc.js';
import { coinKati } from './onemli-gun.js';
import { insanSesi, konusmaSus } from './insan-sesi.js';
import { sesAcik, sesiAc, sesBaglami, sesCikisi, sesiHazirla } from './kasa-sesi.js';
import { magazinOlaylari, magazinAkisi, dilimi, sonGece } from './magazin-mantik.js';
import { antrenmanBildir } from './bildirim.js';
import { siralamaBolumleri, ligSirasi, TEKLER } from './siralama-mantik.js';

const B = 'scr' + 'ipt'; // derleyici betik etiketi istemez
const surum = () => document.querySelector('footer.alt')?.textContent.match(/Garaj (\d+\.\d+\.\d+)/)?.[1] ?? '0';
export const ligBetigi = () => `<${B} src="lig.js?s=${surum()}"></${B}>`;
let mg = null;
/** Oda oyunları ve rekorlar; her iki saatlik dilimde bir kez okunur. Okunamazsa beş dakika sonra yeniden denenir, akış o arada coin kayıtlarıyla sürer. */
let ek = { dilim: 0, v: null, z: 0, yolda: false };
function ekOku(dilim, t) {
  if (ek.yolda || ek.dilim === dilim || t - ek.z < 300_000) return; ek.yolda = true; ek.z = t;
  Promise.all([oku('oyunsonu'), ...TEKLER.map(([, o]) => oku(`skor/${o}`))]).then(([sonuc, ...l]) => { ek = { dilim, z: 0, yolda: false, v: { sonuc: sonuc ?? {}, skor: Object.fromEntries(TEKLER.map(([, o], i) => [o, l[i] ?? {}])) } }; mg = null; }).catch(() => { ek.yolda = false; });
}
/** Garaj Haber'in magazin olayları: biten gece ve iki saatlik akış. Biten dilim değişmez; geç gelen kayıt için beş dakikada bir yeniden bakılır. surum değişince ekran yenilenir. */
const magazin = () => { const t = simdi(); const d = coinVerisi(); if (!d.hazir) return null; const dilim = dilimi(t); ekOku(dilim, t); if (mg?.dilim !== dilim || mg.gun !== sonGece(t).gun || t - mg.z > 300_000) mg = { dilim, gun: sonGece(t).gun, z: t, m: { ...magazinOlaylari(d, t), akis: magazinAkisi(d, t, ek.v ?? {}), dilim, surum: `${dilim}|${ek.dilim}` } }; return mg.m; };
/** Lig çerçevesinin Garaj'dan kullandıkları. */
export const ligKoprusu = (u) => ({
  magazin, coinKati, foto: fotoAl, antrenmanBildir: (p) => antrenmanBildir(u.id, p), ben: u.id, simdi, dinle, oku, guncelle: (v) => guncelle('/', v), veri: coinVerisi, kullanilabilir, geri: () => { location.hash = '#turnuvalar'; },
  /** Oyuncuların gerçek form kayıtları; dosya yoksa boş, bağlantı koparsa hata verir. */
  form: async () => { const r = await fetch(`data/lig-form.json?z=${Math.floor(Date.now() / 60_000)}`); if (r.status === 404) return {}; if (!r.ok) throw new Error('form okunamadı'); return r.json(); },
  /** Takım seçme sırası, Sıralama sayfasındaki hesapla. Okunamayan kayıt hata verir: eksik veriyle sıra çıkmaz. */
  sira: async () => { const [sonuc, tekil, ...l] = await Promise.all(['oyunsonu', 'tekil', ...TEKLER.map(([, o]) => `skor/${o}`)].map((y) => oku(y))); const d = coinVerisi(); if (d.hata || d.salonHata || d.kasaHata) throw new Error('kayıtlar eksik'); return ligSirasi(siralamaBolumleri({ ...d, skor: Object.fromEntries(TEKLER.map(([, o], i) => [o, l[i] ?? {}])), tekil: tekil ?? {}, sonuc: sonuc ?? {}, simdi: simdi() }), Object.keys(d.uyeler ?? {})); },
});
export function ligSayfasi(kok) {
  const cerceve = (ic) => `<div class="on-sayfa"><div class="oyunust"><a class="kucuk geri" href="#turnuvalar">← Turnuvalar</a><h2>Garaj Ligi</h2></div><section class="kart">${ic}</section></div>`;
  let kapandi = false; let acik = null; let kapatU = null; let kapatC = null;
  function ac(u) {
    acik = u.id;
    window.garajLig = { ...ligKoprusu(u), logo: simgeResmi('lig'), ses: insanSesi(), sesiAc, tribun: { ortam: () => (sesBaglami() ? { ctx: sesBaglami(), cikis: sesCikisi() } : null), sesAcik } };
    const f = document.createElement('iframe'); f.className = 'lig-cerceve'; f.title = 'Garaj Ligi'; f.addEventListener('load', () => sesiHazirla(f.contentDocument));
    f.srcdoc = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><base href="${new URL('.', location.href).href}"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;600;700;800&family=Roboto:wght@400;500;700&display=swap"></head><body><div id="app"></div>${ligBetigi()}</body></html>`;
    kok.replaceChildren(f); document.body.classList.add('lig-acik');
  }
  function ciz() {
    if (kapandi) return; if (!onlineMumkun()) { kok.innerHTML = cerceve('<p>Garaj Ligi yalnızca Garaj sitesinde oynanır.</p>'); return; } const u = aktifUye();
    if (!u) { kok.innerHTML = cerceve('<p>Lige katılmak için giriş yap.</p><a class="dugme ana" href="#giris">Giriş yap</a>'); return; } if (acik) return; const d = coinVerisi(); if (!d.hazir) { kok.innerHTML = cerceve(d.hata || d.salonHata || d.kasaHata ? '<p>Garaj’a bağlanamadım. Bağlantını denetleyip sayfayı yenile.</p>' : '<p>Lig açılıyor…</p>'); return; } ac(u);
  }
  kapatU = uyeDinle(ciz); kapatC = coinDinle(ciz); ciz();
  return () => { kapandi = true; konusmaSus(); kapatU?.(); kapatC?.(); document.body.classList.remove('lig-acik'); kok.replaceChildren(); delete window.garajLig; };
}
