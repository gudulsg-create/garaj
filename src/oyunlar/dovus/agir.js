// Garaj Dövüşü — nakavtın ağır çekimi. Kurallar yarı hızda yürür; aradaki her karede iki adımın ortası gösterilir, görüntü hiç durmaz.
import { DUVAR } from './dovus.js';

const AGIR = 34; // ağır çekimde geçen kural karesi
/** Son vuruş anı ağır çekimde mi? Darbe duruşu (s.dur) zaten durgundur, uzatılmaz. */
export const agirMi = (s) => s.faz === 'nakavt' && s.dur === 0 && s.ft < AGIR && s.kazanan >= 0 && !s.o[1 - s.kazanan].can;
/** Bu kare ile sıradakinin ortası; asıl duruma dokunmaz. */
export function yarimKare(s) {
  const o = s.o.map((f) => ({ ...f, t: f.t + 0.5, x: Math.max(-DUVAR, Math.min(DUVAR, f.x + f.vx / 2)), y: f.y > 0 ? Math.max(0, f.y + f.vy / 2) : f.y }));
  return { ...s, k: s.k + 0.5, ft: s.ft + 0.5, olay: [], o, mermi: s.mermi.map((q) => ({ ...q, x: q.x + 31 * q.yon })) };
}
