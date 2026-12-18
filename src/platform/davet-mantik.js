import { kapaliMasa } from './kapali-masa.js';
// Garaj — davet kuralları: kim çağrılabilir, hangi davet hâlâ geçerli. Saf işlevler.
import { KMASA, kmasaDurumu, oturanlar, sinir } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI, masaDurumu } from '../masa/masa-mantik.js';

const SAAT = 3600_000;
/** Davetin gösterdiği masa: {m, yol, kurucu, oturan: [üye]}; yer yoksa, başladıysa ya da kapandıysa null. */
export function acikMasa(yer, id, masalar, kmasalar) {
  if (yer === 'masa') { const m = masalar?.[id]; return m && MASA_OYUNLARI[m.oyun] && !m.tur && masaDurumu(m) === 'acik' ? { m, yol: `#masa/${id}`, oturan: [m.kurucu] } : null; }
  const m = kmasalar?.[id]; if (!m || kapaliMasa(m.oyun) || !KMASA[m.oyun] || m.tur || kmasaDurumu(m) !== 'acik') return null;
  const oturan = oturanlar(m).map((x) => x.u); return oturan.length < sinir(m).en ? { m, yol: `#oyun/${id}`, oturan } : null;
}
/** Üyeye gelen, hâlâ geçerli davetler; yeniden eskiye. */
export function gelenDavetler(davet, uye, masalar, kmasalar, t) {
  return Object.entries(davet?.[uye] ?? {}).filter(([, x]) => x?.k && !x.c && t - x.z < 2 * SAAT).map(([id, x]) => ({ id, kim: x.k, z: x.z, ...(acikMasa(x.y, id, masalar, kmasalar) ?? {}) }))
    .filter((x) => x.m && x.oturan.includes(x.kim) && !x.oturan.includes(uye)).sort((a, b) => b.z - a.z);
}
/** Masadaki davet listesi: şu an Garaj'da olanlar önce. durum: hazir | cagrildi | yine | red | yetmez */
export function davetListesi({ uyeler, burada, davet, oturan, id, bahis, bakiye, t }) {
  return Object.keys(uyeler).filter((u) => !oturan.includes(u)).map((u) => {
    const x = davet?.[u]?.[id]; const durum = bahis && bakiye(u) < bahis ? 'yetmez' : !x ? 'hazir' : x.c ? 'red' : t - x.z < 60_000 ? 'cagrildi' : 'yine';
    return { u, ad: uyeler[u].ad, burada: Object.keys(burada?.[u] ?? {}).length > 0, durum };
  }).sort((a, b) => b.burada - a.burada || (a.durum === 'yetmez') - (b.durum === 'yetmez') || a.ad.localeCompare(b.ad, 'tr'));
}
