// Garaj — Kafa Topu online: sıradaki eşleşme ve ağ tahmini. Saf mantık.
import { ac, macAdim, ADIM } from './kafatopu.js';

export const SURELER = [60, 90, 120];
export const HAZIRLIK = 1200; const KOPUK = 9000; const EN_COK_TAHMIN = 0.35;
export const baglilar = (oda) => Object.entries(oda?.oyuncular ?? {}).filter(([, p]) => p?.ad && p.cevrimici).sort((a, b) => a[1].katilma - b[1].katilma).map(([id]) => id);
/** Kazanan sahada kalır, en uzun süredir bekleyen karşısına çıkar. Eksikse null. */
export function sonrakiIkili(oda) {
  const l = baglilar(oda); if (l.length < 2) return null; const m = oda.mac; const son = Object.values(m?.ikili ?? {}); const oynadi = (id) => m?.oynadi?.[id] ?? 0; const bekleyen = l.filter((id) => !son.includes(id)).sort((a, b) => oynadi(a) - oynadi(b));
  const g = oda.galip?.[`g${m?.no}`]; const kalan = son.includes(g) && l.includes(g) ? g : son.find((id) => l.includes(id)); if (!kalan) return bekleyen.slice(0, 2); return [kalan, bekleyen[0] ?? l.find((id) => id !== kalan)];
}
export function yeniMac(oda, sure, z) {
  const ikili = sonrakiIkili(oda); if (!ikili) return null; const no = (oda.mac?.no ?? 0) + 1;
  return { no, sure: SURELER.includes(Number(sure)) ? Number(sure) : 90, z, ikili: { a: ikili[0], b: ikili[1] }, ad: Object.fromEntries(ikili.map((id) => [id, oda.oyuncular[id].ad])), oynadi: { ...(oda.mac?.oynadi ?? {}), [ikili[0]]: no, [ikili[1]]: no } };
}
/** Karşıdaki ayrıldı mı? sonT: son haberinin sunucu saati. */
export const koptuMu = (mac, sonT, simdi, odada) => !odada || simdi - Math.max(sonT ?? 0, mac.z + HAZIRLIK) > KOPUK;
/** Sunucu özetini bugüne yürütür. gecmis: bu telefonun [{n, t, g}] tuşları; islenen: karşı tarafın gördüğü son tuş numarası; ben: 1 ya da -1 (izleyici). */
export function ilerlet(yazi, t, simdi, { gecmis = [], islenen = 0, ben = 1 } = {}) {
  const s = ac(yazi); if (!s) return null; const adim = Math.floor(Math.max(0, Math.min(EN_COK_TAHMIN, (simdi - t) / 1000)) / ADIM); const rakip = s.o.map((p) => p.once);
  for (let i = 0; i < adim; i++) { const an = t + i * ADIM * 1000; const tus = [...rakip]; if (ben === 1) for (const x of gecmis) if (x.n <= islenen || x.t <= an) tus[1] = x.g; macAdim(s, tus); } return s;
}
