// Garaj — Haftanın 11'i (saf): oylama zamanı, oy geçerliliği, 4-4-2 sonucu.
import { karma } from '../masa/ortak.js';
import { KADRO } from './kadro.js';

const SAAT = 3600_000;
export const HATLAR = [['K', 1, 'Kaleci'], ['D', 4, 'Defans'], ['O', 4, 'Orta saha'], ['F', 2, 'Forvet']];
/** 11 yuva sırayla: 1 kaleci, 4 defans, 4 orta saha, 2 forvet. */
export const YUVALAR = HATLAR.flatMap(([h, n]) => Array(n).fill(h));

/** Yöneticinin değişiklikleriyle güncel kadro: ek = {id: {ad, t, m, no} ya da {gizli: true}} */
export function kadroKur(ek) { const m = new Map(KADRO.map((o) => [o.id, o])); for (const [id, o] of Object.entries(ek ?? {})) { if (o.gizli) { if (m.has(id)) m.set(id, { ...m.get(id), gizli: true }); } else m.set(id, { id, ...o }); } return m; }

/** Her haftanın oylaması, haftanın son maçı başladıktan 2 saat sonra açılır ve 24 saat sürer. Saati belli olmayan maç varsa hafta listeye girmez. */
export function oylamalar(maclar) {
  const h = {}; for (const m of maclar) if (!m.iade && !m.lig) (h[m.hafta] ??= []).push(m.tarih ? Date.parse(m.tarih) : NaN);
  return Object.entries(h).filter(([, l]) => l.every(Number.isFinite)).map(([hafta, l]) => { const bas = Math.max(...l) + 2 * SAAT; return { hafta: Number(hafta), bas, bit: bas + 24 * SAAT }; }).sort((a, b) => a.hafta - b.hafta);
}
export const oylamaDurumu = (o, simdi) => (simdi < o.bas ? 'bekliyor' : simdi < o.bit ? 'acik' : 'bitti');

export function oyGecerli(ids, kadro) { return ids.length === 11 && new Set(ids).size === 11 && ids.every((id, i) => kadro.get(id)?.m.includes(YUVALAR[i])); }

/** oylar: {uye: {k: "id,id,…", z}} → {katilan, hatlar: {K:[{id, oy}], …}, yildiz}. Her hatta en çok oy alanlar; eşitlikte kura. */
export function onbirSonucu(oylar, o, kadro) {
  const say = { K: {}, D: {}, O: {}, F: {} }; const top = {}; let katilan = 0;
  for (const v of Object.values(oylar ?? {})) { const ids = String(v.k ?? '').split(','); if (v.z < o.bas || v.z >= o.bit || !oyGecerli(ids, kadro)) continue; katilan++; ids.forEach((id, i) => { say[YUVALAR[i]][id] = (say[YUVALAR[i]][id] ?? 0) + 1; top[id] = (top[id] ?? 0) + 1; }); }
  const sirala = (s) => Object.entries(s).map(([id, oy]) => ({ id, oy })).sort((a, b) => b.oy - a.oy || karma(`${o.hafta}|${a.id}`) - karma(`${o.hafta}|${b.id}`)); const alinan = new Set(); const hatlar = {};
  // Kanat oyuncusu iki hatta da oy aldıysa daha çok oy aldığı hatta sayılır
  const aday = Object.entries(say).flatMap(([h, s]) => sirala(s).map((x) => ({ ...x, h }))).sort((a, b) => b.oy - a.oy || karma(`${o.hafta}|${a.id}`) - karma(`${o.hafta}|${b.id}`)); for (const [h] of HATLAR) hatlar[h] = [];
  for (const x of aday) { const n = HATLAR.find(([h]) => h === x.h)[1]; if (hatlar[x.h].length < n && !alinan.has(x.id)) { hatlar[x.h].push({ id: x.id, oy: x.oy }); alinan.add(x.id); } }
  return { katilan, hatlar, yildiz: sirala(top)[0] ?? null };
}
