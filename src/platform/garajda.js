// Garaj — ana sayfada "Kim online": uygulaması açık olanlar 3B garaj koltuğunda, nerede oldukları adlarının altında.
import { dinle, lobiYer } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml, fotoAl } from './online.js';
import { coinDinle, coinVerisi } from './coin.js';
import { yerKodu, onlineOlanlar } from './garajda-mantik.js';
import { sahneBagla } from '../parti/bagla.js';
import { GARAJDA } from '../parti/garajda-uc.js';
import { kisaAdlar } from '../parti/sahne.js';
import { OYUNLAR, TEK_OYUNLAR } from './oyunlar.js';
import { MASA_OYUNLARI } from '../masa/masa-mantik.js';
import { KMASA } from '../masa/kmasa-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let adTablo = null;
const adlar = () => { adTablo ??= Object.fromEntries([...OYUNLAR, ...TEK_OYUNLAR].map((o) => [o.id, o.ad]).concat(Object.entries({ ...MASA_OYUNLARI, ...KMASA }).map(([k, o]) => [k, o.ad]))); return adTablo; };
let kayit = null; let geldi = false; let kapat = null; let sahip = null; let ekran = null;

/** Adres ya da masa bilgisi değiştikçe "neredeyim" kaydını tazeler. */
const yerim = () => { if (aktifUye()) lobiYer(yerKodu(location.hash, coinVerisi(), adlar())); };
export function garajdaBaslat() {
  uyeDinle((u) => {
    if ((u?.id ?? null) === sahip) return; sahip = u?.id ?? null; kapat?.(); kapat = null; kayit = null; geldi = false; ekran?.();
    if (!u) return; yerim(); const bu = sahip; let k = null; let bitti = false; kapat = () => { bitti = true; k?.(); };
    dinle('cevrimici', (v) => { if (bitti || bu !== sahip) return; kayit = v; geldi = true; ekran?.(); }, () => {}).then((f) => { if (bitti) f(); else k = f; }).catch(() => {});
  });
  coinDinle(yerim); window.addEventListener('hashchange', yerim);
}

/** Bölümü kurar; dönen işlev kapatır. */
export function garajdaKur(kok) {
  kok.innerHTML = '<div class="gr-ust"><h3><i class="nokta acik"></i><span role="status"></span></h3><a class="dugme kucuk" href="#online">Oda kur</a></div><ul class="gr-liste"></ul>';
  const liste = kok.querySelector('.gr-liste'); const say = kok.querySelector('[role=status]'); let son = ''; let kisiler = [];
  const git = (id) => { const k = kisiler.find((x) => x.id === id); if (k) location.hash = k.oda ? `#oda/${k.oda}` : id === aktifUye()?.id ? '#profil' : `#siralama/kisi-${encodeURIComponent(id)}`; };
  const uc = sahneBagla(kok, liste, GARAJDA, git, { foto: fotoAl });
  const ciz = () => {
    const u = aktifUye(); kok.hidden = !u; if (!u) return; const uyeler = coinVerisi().uyeler; kisiler = onlineOlanlar(kayit, Object.keys(uyeler ?? {}).length ? uyeler : null, u, adlar());
    const k = JSON.stringify([kisiler, geldi]); if (k === son) return; son = k; const kisa = kisaAdlar(kisiler.map((x) => x.ad)); const sira = Object.keys(uyeler ?? {}).sort();
    say.textContent = !geldi ? 'Kim online?' : kisiler.length === 1 ? 'Şu an yalnız sensin' : `${kisiler.length} kişi online`;
    liste.innerHTML = kisiler.map((x) => `<li><button type="button" data-kisi="${esc(x.id)}">${avatarHtml(x.id, x.ad)}<b>${esc(x.ad)}</b><small>${esc(x.uzun)}</small></button></li>`).join('');
    uc?.goster({ boy: kisiler.length > 8 ? 'kalabalik' : 'kurulum', ben: u.id, kisi: kisiler.map((x, i) => ({ id: x.id, i: Math.max(0, sira.indexOf(x.id)), ad: kisa[i], kisa: x.kisa })) });
  };
  liste.addEventListener('click', (e) => { const b = e.target.closest('[data-kisi]'); if (b) git(b.dataset.kisi); });
  ekran = ciz; const birak = coinDinle(ciz); ciz(); return () => { if (ekran === ciz) ekran = null; birak(); uc?.kapat(); };
}
