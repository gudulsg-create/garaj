// Garaj Online — odayı yönetme: saf mantık.

/** Bu üyeyi kurucu odadan çıkardı mı? Kurucu kendisi çıkarılamaz. */
export const atildiMi = (oda, id) => !!oda?.atilan?.[id] && oda.kurucu !== id;

/** Odanın ekranda kullanılan hâli: kurucusuz (kapanmış) oda null olur; çıkarılanlar ve kopan telefondan kalan adsız kayıtlar listeden düşer. */
export function odayiDuzelt(oda) {
  if (!oda?.kurucu) return null;
  return { ...oda, oyuncular: Object.fromEntries(Object.entries(oda.oyuncular ?? {}).filter(([id, p]) => p?.ad && !atildiMi(oda, id))) };
}
