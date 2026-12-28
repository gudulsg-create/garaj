// Sitede Hain Var — sesli konuşmada kim kimi duyar (saf). Bayılan yaşayanlara konuşamaz; yakın ses kapalı bodrumdan ve duvardan zor geçer.
export const SES_MENZIL = 13;
export const SES_AD = { yakin: 'Yakında', toplanti: 'Toplantı', yok: 'Yok' };
/** a: durum; yer(id) → {x, z, g} ya da null; gorur(x0, z0, x1, z1). → konuşanın sesi dinleyene 0–1 hangi seviyede gider */
export function duyma(a, konusan, dinleyen, yer, gorur) {
  const s = a?.ayar.ses ?? 'yok'; if (s === 'yok' || konusan === dinleyen) return 0; const k = a.kisi[konusan]; const d = a.kisi[dinleyen]; if (a.faz === 'bitti') return 1; if (!k || k.g) return 0; if (!d || d.g) return a.faz === 'toplanti' && k.c ? 1 : 0;
  if (!k.c) return d.c ? 0 : 1; if (a.faz !== 'oyun') return 1; if (s !== 'yakin') return 0;
  const p = yer(konusan); const q = yer(dinleyen); if (!p || !q || p.g || q.g) return 0; const u = Math.hypot(p.x - q.x, p.z - q.z); if (u >= SES_MENZIL) return 0; return Math.min(1, 1.25 * (1 - u / SES_MENZIL)) * (gorur(p.x, p.z, q.x, q.z) ? 1 : 0.4);
}
