// Garaj Ligi — maçın tribünü (saf): ev sahibinin o günkü taraftar desteği ve maç öncesi koreografi. Yalnız görüntü ve ses içindir, sonucu etkilemez.
import { kis } from './ortak.js';
import { destegi } from './tribun.js';

/** Ev sahibinin tribünü: {mot, yemek, bilet: 0–2, ates, dolu: 0–1 koltuk, cosku: 0–1}. baski: o maçın tribün baskısı. */
export function tribunDurumu(s, k, baski = 0.5, tarafsiz = false) {
  const d = destegi(s, k); const bilet = tarafsiz ? 0 : d.bil ?? 0; const ates = tarafsiz ? 0 : d.ates; const mot = d.mot;
  return { ...(tarafsiz ? { notr: 1 } : {}), mot, yemek: !tarafsiz && d.gun.yemek ? 1 : 0, bilet, ates, dolu: tarafsiz ? 0.97 : Math.max(kis(0.6 + baski * 0.26 + (mot - 50) / 250, 0.5, 0.97), [0, 0.92, 0.985][bilet]), cosku: kis(0.25 + (mot - 50) / 90 + ates * 0.25 + baski * 0.1, 0.15, 1) };
}
/** Maç öncesi gösteri; kat: stadın kat sayısı (1–3). kart: kartla boyanan kat, tifo: dev pankartın yarı eni (m), mesale/bayrak: adet, atki/konfeti: 0–1, sure: açılışa eklenen saniye. */
export function koreografi(d, kat) {
  const y = d?.yemek ? 1 : 0; const b = d?.bilet ?? 0; const a = d?.ates ? 1 : 0; const hepsi = y && b === 2 && a; const n = y + (b ? 1 : 0) + a;
  return { kart: b === 2 ? kat : 0, atki: b === 1 ? 0.7 : 0, tifo: a ? [0, 13, 19, 26][kat] : 0, mesale: a * [0, 8, 14, 20][kat] * (hepsi ? 1.4 : 1), konfeti: a ? (hepsi ? 1 : 0.6) : 0, bayrak: (y * 8 + (hepsi ? 6 : 0) + (d?.mot >= 75 ? 3 : 0)) * kat, davul: !!y, sure: n ? 2.5 + n * 1.5 : 0 };
}
