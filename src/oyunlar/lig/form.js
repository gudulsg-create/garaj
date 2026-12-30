// Garaj Ligi — gerçek form kayıtları (saf). data/lig-form.json: {gunler: {'2027-01-07': {kulüp: {forma no: +2 … −1}}}}. araclar/lig/form.mjs yazar; yazılan gün bir daha değişmez, böylece her telefon aynı formu kullanır.
/** Son 5 maçın ortalama kart puanından güç eki: +2 … −1; oynamadıysa 0. */
export const formEki = (p) => (!p ? 0 : p >= 77 ? 2 : p >= 73 ? 1 : p < 62 ? -1 : 0);
let gunler = {}; let surum = 0;
export function formYukle(v) { gunler = v?.gunler && typeof v.gunler === 'object' ? v.gunler : {}; surum++; }
export const formSurumu = () => surum;
export const formu = (gun) => gunler[gun] ?? null;
/** Verilen günde (YYYY-AA-GG) geçerli kayıt: o günkü ya da ondan önceki son kayıt. Gün verilmezse en yenisi; kayıt yoksa null. */
export const formGunu = (gun) => Object.keys(gunler).filter((x) => !gun || x <= gun).sort().at(-1) ?? null;
/** Saatin Türkiye'deki günü. */
export const trGunu = (z) => new Date(z + 3 * 3600_000).toISOString().slice(0, 10);
