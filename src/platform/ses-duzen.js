// Garaj — sesli odayla oyunun kendi sesli konuşması aynı anda çalışmasın: oyun sesi devralır, bitince geri verir.
let oda = null;
/** Sesli oda düğmesi kendini tanıtır: {devret(): seste miydi, geriAl(seste)} */
export const sesOdasi = (o) => { oda = o; };
/** Oyun başladı: sesli oda kapanır ve gizlenir. → üye o sırada sesteyse true */
export const sesiDevral = () => oda?.devret() ?? false;
/** Oyun bitti: sesli oda geri gelir; seste: üye oyunda konuşuyorduysa odaya da yeniden girer. */
export const sesiGeriVer = (seste) => oda?.geriAl(seste);
