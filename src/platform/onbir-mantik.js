// Garaj — Haftanın 11'i (saf): oylama zamanı, oy geçerliliği, 4-4-2 sonucu.
import { karma } from '../masa/ortak.js';
import { KADRO } from './kadro.js';

const SAAT = 3600_000;
export const HATLAR = [['K', 1, 'Kaleci'], ['D', 4, 'Defans'], ['O', 4, 'Orta saha'], ['F', 2, 'Forvet']];
/** 11 yuva sırayla: 1 kaleci, 4 defans, 4 orta saha, 2 forvet. */
export const YUVALAR = HATLAR.flatMap(([h, n]) => Array(n).fill(h));

/** Yöneticinin değişiklikleriyle güncel kadro: ek = {id: {ad, t, m, no} ya da {gizli: true}} */
export function kadroKur(ek) { const m = new Map(KADRO.map((o) => [o.id, o])); for (const [id, o] of Object.entries(ek ?? {})) { if (o.gizli) { if (m.has(id)) m.set(id, { ...m.get(id), gizli: true }); } else m.set(id, { id, ...o }); } return m; }

/**
 * Her haftanın oylaması, haftanın son maçı başladıktan 2 saat sonra açılır ve 24 saat sürer. Saati belli olmayan maç varsa hafta listeye girmez.
 * Ligin 10 günden uzun arası (devre arası) varsa haftalık oylama bitince devrenin 11'i oylaması açılır, sonraki haftanın ilk maçına kadar sürer.
 * anahtar: oyların yeri (h16, d16); ad: ekranda ("16. hafta", "İlk yarı").
 */
export function oylamalar(maclar) {
  const h = {}; for (const m of maclar) if (!m.iade && !m.lig) (h[m.hafta] ??= []).push(m.tarih ? Date.parse(m.tarih) : NaN);
  const l = Object.entries(h).filter(([, x]) => x.every(Number.isFinite)).map(([hafta, x]) => { const bas = Math.max(...x) + 2 * SAAT; return { hafta: Number(hafta), anahtar: `h${hafta}`, ad: `${hafta}. hafta`, bas, bit: bas + 24 * SAAT, ilk: Math.min(...x) }; }).sort((a, b) => a.hafta - b.hafta);
  const d = []; for (let i = 0; i + 1 < l.length; i++) { const a = l[i]; const b = l[i + 1]; if (b.hafta === a.hafta + 1 && b.ilk - (a.bas - 2 * SAAT) > 10 * 24 * SAAT) d.push({ hafta: a.hafta, devre: true, anahtar: `d${a.hafta}`, ad: a.hafta <= 17 ? 'İlk yarı' : 'Devre', bas: a.bit, bit: b.ilk }); }
  return [...l, ...d].map(({ ilk, ...o }) => o).sort((a, b) => a.bas - b.bas);
}
export const oylamaDurumu = (o, simdi) => (simdi < o.bas ? 'bekliyor' : simdi < o.bit ? 'acik' : 'bitti');

export function oyGecerli(ids, kadro) { return ids.length === 11 && new Set(ids).size === 11 && ids.every((id, i) => kadro.get(id)?.m.includes(YUVALAR[i])); }

/** oylar: {uye: {k: "id,id,…", z}} → {katilan, hatlar: {K:[{id, oy}], …}, yildiz}. Her hatta en çok oy alanlar; eşitlikte kura. */
export function onbirSonucu(oylar, o, kadro) {
  const say = { K: {}, D: {}, O: {}, F: {} }; const top = {}; let katilan = 0;
  for (const v of Object.values(oylar ?? {})) { const ids = String(v.k ?? '').split(','); if (v.z < o.bas || v.z >= o.bit || !oyGecerli(ids, kadro)) continue; katilan++; ids.forEach((id, i) => { say[YUVALAR[i]][id] = (say[YUVALAR[i]][id] ?? 0) + 1; top[id] = (top[id] ?? 0) + 1; }); }
  const tohum = o.devre ? o.anahtar : o.hafta; const sirala = (s) => Object.entries(s).map(([id, oy]) => ({ id, oy })).sort((a, b) => b.oy - a.oy || karma(`${tohum}|${a.id}`) - karma(`${tohum}|${b.id}`)); const alinan = new Set(); const hatlar = {};
  // Kanat oyuncusu iki hatta da oy aldıysa daha çok oy aldığı hatta sayılır
  const aday = Object.entries(say).flatMap(([h, s]) => sirala(s).map((x) => ({ ...x, h }))).sort((a, b) => b.oy - a.oy || karma(`${tohum}|${a.id}`) - karma(`${tohum}|${b.id}`)); for (const [h] of HATLAR) hatlar[h] = [];
  for (const x of aday) { const n = HATLAR.find(([h]) => h === x.h)[1]; if (hatlar[x.h].length < n && !alinan.has(x.id)) { hatlar[x.h].push({ id: x.id, oy: x.oy }); alinan.add(x.id); } }
  return { katilan, hatlar, yildiz: sirala(top)[0] ?? null };
}

/** Oylamada kimin kimi seçtiği: [{uye, z, ids}] (geçerli oylar, ilk oy veren önce). */
export function kimKime(oylar, o, kadro) { return Object.entries(oylar ?? {}).map(([uye, v]) => ({ uye, z: v.z, ids: String(v.k ?? '').split(',') })).filter((x) => x.z >= o.bas && x.z < o.bit && oyGecerli(x.ids, kadro)).sort((a, b) => a.z - b.z); }
