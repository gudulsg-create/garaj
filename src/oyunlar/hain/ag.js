// Sitede Hain Var — ağ paketleri (saf): yerler kısa yazıya sığar, gelen yerler arası yumuşatılır.
const y1 = (v) => Math.round(v * 10) / 10;
export const yerPaketle = (k) => `${y1(k.x)},${y1(k.z)}${k.g ? ',1' : ''}`;
export function yerAc(s) { const [x, z, g] = String(s ?? '').split(',').map(Number); return s && Number.isFinite(x) && Number.isFinite(z) ? { x, z, g: g ? 1 : 0 } : null; }
export const botPaketle = (l) => l.filter(([, k]) => k).map(([id, k]) => `${id}:${yerPaketle(k)}`).join(';');
export const botAc = (s) => String(s ?? '').split(';').map((p) => p.split(':')).map(([id, k]) => [id, yerAc(k)]).filter(([, k]) => k);
/** Numaralı kayıtlardan sonuncudan yenileri sırayla verir. */
export const yeniler = (o, son = 0) => Object.entries(o ?? {}).map(([n, v]) => [Number(n), v]).filter(([n]) => n > (son ?? 0)).sort((a, b) => a[0] - b[0]);
/** Uzaktaki oyuncunun izi: biraz geriden gösterilir ki iki haber arası boşluk kalmasın. */
export function izKur(gecikme = 240) {
  const l = new Map(); return {
    ekle(id, k, t) { let q = l.get(id); if (!q) l.set(id, (q = [])); const s = q.at(-1); if (s && s.x === k.x && s.z === k.z && s.g === k.g) { s.son = t; return; } if (s && Math.hypot(s.x - k.x, s.z - k.z) > 8) q.length = 0; else if (s && t - s.t > gecikme) q.push({ ...s, t: Math.max(s.t, t - gecikme) }); q.push({ ...k, t }); while (q.length > 12) q.shift(); },
    al(id, t) { const q = l.get(id); if (!q?.length) return null; const h = t - gecikme; let i = q.length - 1; while (i > 0 && q[i].t > h) i--; const a = q[i]; const b = q[i + 1]; if (!b || h <= a.t) return { x: a.x, z: a.z, g: b && h > a.t ? b.g : a.g }; const u = Math.min(1, (h - a.t) / Math.max(1, b.t - a.t)); return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, g: a.g || b.g ? 1 : 0 }; },
  };
}
