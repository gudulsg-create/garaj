// Garaj — kesilen canlı dinlemeyi yeniden kurar. Bağlantıdan bağımsızdır, testte sahte zamanla çalışır.

export const BEKLEMELER = [400, 1500, 4000];
const SAGLAM = 30_000; // bu kadar süre ayakta kalan dinleme için deneme hakkı baştan sayılır

/**
 * ac(al, kes): dinlemeyi açar, kapatma fonksiyonunu döner. kes çağrılırsa oturum tazelenip yeniden açılır;
 * denemeler biterse hata(e) bir kez çağrılır.
 */
export function israrliDinle(ac, cb, hata, { yenile, bekle = setTimeout, iptal = clearTimeout, saat = Date.now, beklemeler = BEKLEMELER } = {}) {
  let bitti = false; let kapat = null; let sayac = null; let deneme = 0; let acilis = 0;
  const kur = () => {
    if (bitti) return; acilis = saat();
    kapat = ac((v) => { if (!bitti) cb(v); }, (e) => {
      if (bitti) return;
      if (saat() - acilis > SAGLAM) deneme = 0;
      if (deneme >= beklemeler.length) { bitti = true; hata?.(e); return; }
      sayac = bekle(async () => { try { await yenile?.(); } catch { /* internet yoksa dinleme yine kurulur, gelince bağlanır */ } kur(); }, beklemeler[deneme++]);
    });
  };
  kur();
  return () => { bitti = true; iptal(sayac); kapat?.(); };
}
