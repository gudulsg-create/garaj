// Garaj Ligi — maç izlerken komşu skorlar (saf): puan durumunda izleyenin bir üstündeki ve bir altındaki takımın aynı geceki maçı.
import { puanDurumu, ozetAdi } from './sezon.js';
import { tkTuru } from './turkiye.js';

/** m: izlenen maç. → en çok iki maç [{e, d, k: [komşu kulüpler], sira: [sıraları], gol: [[dk, taraf]]}], önce üstteki. Komşu izlenen maçın rakibiyse bir sonrakine bakılır; o gece maçı olmayan atlanır. */
export function komsuMaclar(s, m) {
  if (!s.ozet || m?.h === undefined || s.kulup < 0) return []; const lig = m.gece === undefined; const t = puanDurumu(s.sonuc.slice(0, m.h)); const i = t.findIndex((x) => x.k === s.kulup); if (i < 0) return [];
  const gece = lig ? (s.sonuc[m.h] ?? []).map(([e, d]) => ({ e, d, ad: ozetAdi({ hafta: m.h, e }) })) : [...Object.entries(s.kupa ?? {}).flatMap(([c, K]) => (K?.m?.[m.kg] ?? []).map(([e, d]) => ({ e, d, c, ad: ozetAdi({ gece: m.kg, e }) }))), ...(s.tk?.m?.[tkTuru(m.kg)] ?? []).map(([e, d]) => ({ e, d, c: 'tk', ad: ozetAdi({ kupa: 'tk', gece: tkTuru(m.kg), e }) }))].sort((a, b) => (b.c === m.kupa) - (a.c === m.kupa));
  const l = []; for (const y of [-1, 1]) { let j = i + y; if (t[j] && [m.e, m.d].includes(t[j].k)) j += y; const k = t[j]?.k; if (k === undefined) continue; const x = gece.find((g) => g.e === k || g.d === k); const o = x && s.ozet[x.ad]; if (!o || (x.e === m.e && x.d === m.d)) continue; const ayni = l.find((z) => z.ad === x.ad); if (ayni) { ayni.k.push(k); ayni.sira.push(j + 1); } else l.push({ ad: x.ad, e: x.e, d: x.d, k: [k], sira: [j + 1], gol: o.o.filter((z) => z[2] === 'gol' || z[2] === 'penalti').map(([dk, tk]) => [dk, tk]) }); }
  return l;
}
/** Maçın o dakikadaki skoru. */
export const canliSkor = (x, dk) => [0, 1].map((t) => x.gol.filter((g) => g[1] === t && g[0] <= dk).length);
