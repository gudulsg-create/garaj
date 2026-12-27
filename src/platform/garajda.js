// Garaj — ana sayfada "Kim online": uygulaması açık olanlar 3B garaj koltuğunda, nerede oldukları adlarının altında.
import { dinle, lobiYer } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { coinDinle, coinVerisi } from './coin.js';
import { yerKodu, onlineOlanlar } from './garajda-mantik.js';
import { OYUNLAR, TEK_OYUNLAR } from './oyunlar.js';
import { MASA_OYUNLARI } from '../masa/masa-mantik.js';
import { KMASA } from '../masa/kmasa-mantik.js';

let adTablo = null;
const adlar = () => { adTablo ??= Object.fromEntries([...OYUNLAR, ...TEK_OYUNLAR].map((o) => [o.id, o.ad]).concat(Object.entries({ ...MASA_OYUNLARI, ...KMASA }).map(([k, o]) => [k, o.ad]))); return adTablo; };
export const oyunAdlari = () => adlar();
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

/** Şu an uygulamada olanlar, ben başta: [{id, ad, oda, kisa, uzun}]; geldi: kayıt okundu mu. */
export function garajdakilerim() { const u = aktifUye(); if (!u) return { kisi: [], geldi }; const uyeler = coinVerisi().uyeler; return { kisi: onlineOlanlar(kayit, Object.keys(uyeler ?? {}).length ? uyeler : null, u, adlar()), geldi }; }
/** Biri girip çıkınca f çağrılır; dönen işlev bırakır. */
export function garajdaDinle(f) { ekran = f; const birak = coinDinle(f); return () => { if (ekran === f) ekran = null; birak(); }; }
