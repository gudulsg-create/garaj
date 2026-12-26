// Garaj — "Kim online": kim, nerede (saf mantık).

const BOLUM = { salon: ['Oyun seçiyor', 'Oyun seçiyor'], bot: ['Botlarla', 'Botlarla oynuyor'], turnuva: ['Turnuvada', 'Turnuva sayfasında'], mac: ['Maçlarda', 'Maç Merkezinde'], onbir: ["11'i seçiyor", "Haftanın 11'ini seçiyor"] };

/** Adresten (#...) yer kodu: oyunun kimliği, bölüm ya da null (garajda). Masa numarası yazılmaz, yalnız oyunun adı. */
export function yerKodu(adres, veri, adlar) {
  const [id, p] = String(adres ?? '').replace(/^#/, '').split('/');
  if (id === 'oyunlar') return 'salon'; if (id === 'turnuvalar') return 'turnuva';
  if (id === 'masa' || id === 'oyun') return (id === 'masa' ? veri?.masalar : veri?.kmasalar)?.[p]?.oyun ?? 'salon';
  return adlar[id] || BOLUM[id] ? id : null;
}
export function yerYazi(v, adlar) {
  if (v?.oda && adlar[v.oyun]) return { kisa: adlar[v.oyun], uzun: `${adlar[v.oyun]} odasında` };
  if (adlar[v?.yer]) return { kisa: adlar[v.yer], uzun: `${adlar[v.yer]} oynuyor` };
  const b = BOLUM[v?.yer] ?? ['Garajda', 'Garajda']; return { kisa: b[0], uzun: b[1] };
}
/** Uygulaması açık olan üyeler: ben başta, sonra ada göre. */
export function onlineOlanlar(kayit, uyeler, ben, adlar) {
  const l = Object.entries(kayit ?? {}).filter(([id, v]) => v?.ad && id !== ben.id && (!uyeler || uyeler[id])).map(([id, v]) => ({ id, ad: String(v.ad), oda: v.oda ?? null, ...yerYazi(v, adlar) })).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  return [{ id: ben.id, ad: ben.ad, oda: null, ...yerYazi(null, adlar) }, ...l];
}
/** Kişi kartının tek düğmesi: açık odası varsa oraya, yoksa onu çağırarak oyun seçmeye. Kendi kartımda düğme yok. → {yazi, href, cagir?} | null */
export const kisiDugmesi = (k, ben) => (k.id === ben ? null : k.oda ? { yazi: 'Odasına katıl', href: `#oda/${k.oda}` } : { yazi: 'Oyuna çağır', href: '#oyunlar', cagir: k.id });
