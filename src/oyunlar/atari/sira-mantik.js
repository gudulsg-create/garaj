// Garaj — tek kişilik oyunlarda grup sıralaması. kayit: {üye: {p: en iyi puan, z: zaman}}

/** Puana göre sıralı liste: [{u, p, sira}]. Eşit puan aynı sırayı paylaşır; önce ulaşan üstte durur. */
export function skorSirala(kayit) {
  const l = Object.entries(kayit ?? {}).filter(([, x]) => Number.isInteger(x?.p) && x.p > 0).map(([u, x]) => ({ u, p: x.p, z: x.z ?? 0 })).sort((a, b) => b.p - a.p || a.z - b.z);
  return l.map((x) => ({ u: x.u, p: x.p, sira: l.findIndex((y) => y.p === x.p) + 1 }));
}
/** Bu telefondaki puan gruba gönderilmeli mi? */
export const gonderilir = (kayit, u, puan) => Number.isInteger(puan) && puan > (kayit?.[u]?.p ?? 0);
