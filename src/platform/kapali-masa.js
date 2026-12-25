// Geçmiş hareketler hesaplanır, bu masalar yeniden açılmaz.
const KAPALI = ['poker', 'zar', 'istif', 'antep'];
export const kapaliMasa = (oyun) => KAPALI.includes(oyun);
/** İstif ve Antep Turu'nun kaldırıldığı an. */
export const KALKTI = 1798236900000;
/** Kaldırıldığı sırada sürdüğü için bitirilemeyen masa: bahis hiç düşmemiş sayılır. z: başlama anı. */
export const iadeMasa = (oyun, z) => (oyun === 'istif' || oyun === 'antep') && z > KALKTI - 24 * 3600_000;
