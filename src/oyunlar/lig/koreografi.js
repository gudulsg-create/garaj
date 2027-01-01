// Garaj Ligi — maçın tribünü (saf): ev sahibinin o günkü taraftar desteği ve maç öncesi koreografi. Yalnız görüntü ve ses içindir, sonucu etkilemez.
import { kis } from './ortak.js';
import { destegi, statBasamagi } from './tribun.js';
import { KULUPLER } from './kadro.js';
import { tesisi } from './tesis.js';

/** Stadyum basamağına göre kapasitenin katı. Yalnız taraftar sayısını ve görüntüyü büyütür; tribün baskısı basamağın kendi ekiyle artar. */
export const STAD_KAP = [1, 1.25, 1.5, 2];
export const stadKapasitesi = (s, k) => Math.round(tesisi(KULUPLER[k]).kap * STAD_KAP[statBasamagi(s, k)]);
/** Maça gelen taraftar. K: ev sahibi kulüp, d: tribunDurumu. */
export const seyirciSayisi = (K, d) => Math.round(tesisi(K).kap * STAD_KAP[d.stad ?? 0] * d.dolu);
/** 3B statın kat sayısı, 1–4: gerçek kapasiteden başlar, ilk ve son basamak birer kat ekler. */
export const statKati = (K, stad = 0) => { const c = tesisi(K).kap; return Math.min(4, (c > 38000 ? 3 : c > 16000 ? 2 : 1) + (stad >= 1 ? 1 : 0) + (stad >= 3 ? 1 : 0)); };

/** Ev sahibinin tribünü: {mot, yemek, bilet: 0–2, ates, dolu: 0–1 koltuk, cosku: 0–1, grup: taraftar gruplarının toplam basamağı, gr: {a: basamak}, stad: stadyum basamağı}. baski: o maçın tribün baskısı. */
export function tribunDurumu(s, k, baski = 0.5, tarafsiz = false) {
  const d = destegi(s, k); const bilet = tarafsiz ? 0 : d.bil ?? 0; const ates = tarafsiz ? 0 : d.ates; const mot = d.mot; const grup = tarafsiz ? 0 : Object.values(d.tg ?? {}).reduce((a, b) => a + b, 0);
  return { ...(tarafsiz ? { notr: 1 } : {}), mot, yemek: !tarafsiz && d.gun.yemek ? 1 : 0, bilet, ates, dolu: tarafsiz ? 0.97 : Math.max(kis(0.6 + baski * 0.26 + (mot - 50) / 250, 0.5, 0.97), [0, 0.92, 0.985][bilet]), cosku: kis(0.25 + (mot - 50) / 90 + ates * 0.25 + baski * 0.1, 0.15, 1), ...(!tarafsiz && d.stad ? { stad: d.stad } : {}), ...(grup ? { grup, gr: { ...d.tg } } : {}) };
}
/** Maç öncesi gösteri; kat: stadın kat sayısı (1–4). kart: kartla boyanan kat, tifo: dev pankartın yarı eni (m), mesale/bayrak: adet, atki/konfeti: 0–1, sure: açılışa eklenen saniye. */
export function koreografi(d, kat) {
  const y = d?.yemek ? 1 : 0; const b = d?.bilet ?? 0; const a = d?.ates ? 1 : 0; const hepsi = y && b === 2 && a; const n = y + (b ? 1 : 0) + a;
  return { kart: b === 2 ? kat : 0, atki: b === 1 ? 0.7 : 0, tifo: a ? [0, 13, 19, 26, 26][kat] : 0, mesale: a * [0, 8, 14, 20, 24][kat] * (hepsi ? 1.4 : 1), konfeti: a ? (hepsi ? 1 : 0.6) : 0, bayrak: Math.min(60, (y * 8 + (hepsi ? 6 : 0) + (d?.mot >= 75 ? 3 : 0) + (d?.grup ?? 0)) * kat), davul: !!y || Object.values(d?.gr ?? {}).some((n) => n > 1) || d?.grup > 1, sure: n ? 2.5 + n * 1.5 : 0 };
}
