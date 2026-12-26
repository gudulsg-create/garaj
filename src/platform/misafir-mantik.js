// Garaj — misafir kimliği (saf): üye olmayan oyuncunun kimliği m_ ile başlar.
export const misafirMi = (id) => String(id).startsWith('m_');
/** Kalıcı sıralama kaydından misafirleri çıkarır; en az iki üye kalmıyorsa ya da yazan misafirse kayıt olmaz (null). */
export function uyeKaydi(x) { if (misafirMi(x.y)) return null; const l = Object.entries(x.k).filter(([u]) => !misafirMi(u)); return l.length < 2 ? null : { ...x, k: Object.fromEntries(l) }; }
