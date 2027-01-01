// Garaj Ligi — maç içi olayların haberi (saf): goller, kartlar ve sakatlıklar dakika dakika. Yalnız oynanmış maçın özetinden (s.ozet) yazılır.
import { KULUPLER, LIG_N } from './kadro.js';
import { KUPA, kazanan } from './kupa.js';
import { tkTuru } from './turkiye.js';
import { ozetAdi, KULUP_BILGI } from './sezon.js';
import { kisaAd } from './anlatim.js';

const ad = (k) => KULUPLER[k].ad; const dkYaz = (d) => (d > 90 ? `90+${d - 90}` : `${d}`);
const NASIL = { penalti: 'penaltıdan attı', frikik: 'frikikten attı', korner: 'kornerden attı' };
/** Maçın akışı. m: {e, d, hafta | gece+kupa}. → {akis: [cümle], sari: [ad], sakat: [ad], n: gol, kirmizi, pen, uc: üç gol atan, gec: sonucu değiştiren geç golün dakikası, geri: geriden gelen taraf}; özeti yoksa null. */
export function macAkisi(s, m) {
  const z = s.ozet?.[ozetAdi(m)]; if (!z) return null; const K = [m.e, m.d]; const sk = [0, 0]; const say = new Map(); const geride = [false, false];
  const r = { akis: [], sari: [], sakat: [], n: 0, kirmizi: 0, pen: 0, uc: null, gec: null, geri: null }; const isim = (t, i) => kisaAd(KULUPLER[K[t]].oyuncular[i]?.ad ?? 'Bir oyuncu');
  for (const [dk, t, tur, i, j, n] of z.o) {
    const kim = isim(t, i); const ne = `${dkYaz(dk)}. dakikada ${kim}`; const tam = `${kim} (${ad(K[t])})`;
    if (tur === 'gol' || tur === 'penalti') {
      const fark = sk[t] - sk[1 - t]; sk[t]++; r.n++; if (tur === 'penalti') r.pen++; geride[1 - t] ||= fark >= 0; const c = `${t}|${i}`; say.set(c, (say.get(c) ?? 0) + 1); if (say.get(c) === 3) r.uc = kim; r.gec = dk >= 85 && (fark === 0 || fark === -1) ? dkYaz(dk) : fark >= 1 ? r.gec : null; const skor = sk.join('-');
      r.akis.push(`${ne} ${NASIL[n] ?? NASIL[tur] ?? 'attı'}${j === null || tur === 'penalti' ? '' : ` (asist: ${isim(t, j)})`}, ${fark === 0 ? `${ad(K[t])} ${skor} öne geçti` : fark === -1 ? `eşitliği sağladı: ${skor}` : fark < 0 ? `farkı azalttı: ${skor}` : `farkı artırdı: ${skor}`}.`);
    } else if (tur === 'sari') r.sari.push(tam);
    else if (tur === 'sakat') { r.sakat.push(tam); r.akis.push(`${ne} (${ad(K[t])}) sakatlandı.`); }
    else if (tur === 'ikinci' || tur === 'kirmizi') { r.kirmizi++; r.akis.push(`${ne} (${ad(K[t])}) ${tur === 'ikinci' ? 'ikinci sarıdan atıldı' : 'doğrudan kırmızı kart gördü'}.`); }
  }
  const o = sk[0] === sk[1] ? null : sk[0] > sk[1] ? 0 : 1; if (o !== null && geride[o]) r.geri = o; return r;
}
/** Akışın haberdeki paragrafları. */
export const akisGovde = (z) => (z ? [z.akis.length ? z.akis.join(' ') : 'Golsüz ve olaysız geçti.', ...(z.sari.length ? [`Sarı kart görenler: ${z.sari.length > 6 ? `${z.sari.slice(0, 5).join(', ')} ve ${z.sari.length - 5} oyuncu daha` : z.sari.join(', ')}.`] : [])] : []);

const skorYaz = ([e, d, x, y, p, q]) => `${ad(e)} ${x}-${y} ${ad(d)}${p === undefined ? '' : ` (pen. ${p}-${q})`}`;
const heyecan = (z) => z.kirmizi * 3 + z.pen * 2 + (z.gec ? 5 : 0) + (z.geri === null ? 0 : 3) + (z.uc ? 5 : 0) + z.n;
function macHaberi({ m, l, z }) {
  const ikili = `${ad(m.e)} - ${ad(m.d)}`; const w = l[2] === l[3] ? null : l[2] > l[3] ? 0 : 1; const K = [m.e, m.d];
  const baslik = z.uc ? `${z.uc} üç golle yıldızlaştı` : z.gec && w !== null ? `${ad(K[w])} ${z.gec}. dakikada kazandı` : z.gec ? `Son anda eşitlik: ${ikili}` : z.geri !== null ? `${ad(K[z.geri])} geriden gelip kazandı` : z.kirmizi ? `Kırmızı kartlı maç: ${ikili}` : z.pen ? `Penaltılı maç: ${ikili}` : z.n ? `${ikili} maçında ${z.n} gol` : `${ikili} maçında gol sesi çıkmadı`;
  return { etiket: 'Maç olayları', baslik, ozet: `${skorYaz(l)}. Maç dakika dakika şöyle geçti.`, govde: akisGovde(z), k: w === null ? m.e : K[w], k2: w === null ? m.d : K[1 - w] };
}
/** Son gecenin maç olayları: önce kendi maçın, sonra en heyecanlı üç maç, sonunda ötekilerin kırmızı kartları ve sakatları. */
export function olayHaberleri(s, kupaGecesi) {
  const sec = []; const ekle = (l, m) => { for (const x of l ?? []) { const y = { e: x[0], d: x[1], ...m }; const z = macAkisi(s, y); if (z) sec.push({ m: y, l: x, z, ben: x[0] === s.kulup || x[1] === s.kulup }); } };
  if (kupaGecesi) { const g = s.kg - 1; for (const c of Object.keys(KUPA)) ekle(s.kupa[c].m[g]?.filter(([e, d]) => e === s.kulup || d === s.kulup), { kupa: c, gece: g }); const tur = tkTuru(g); ekle(s.tk?.m[tur], { kupa: 'tk', gece: tur }); } else ekle(s.sonuc.at(-1), { hafta: s.hafta - 1 });
  if (!sec.length) return []; const ben = sec.filter((x) => x.ben); const oteki = sec.filter((x) => !x.ben).sort((a, b) => heyecan(b.z) - heyecan(a.z) || a.m.e - b.m.e); const one = oteki.slice(0, 3); const kalan = oteki.slice(3);
  const topla = (f) => kalan.flatMap(f); const kart = topla(({ z }) => z.akis.filter((c) => /atıldı|kırmızı kart gördü/.test(c))); const sakat = topla(({ z }) => z.sakat);
  const son = kart.length || sakat.length ? [{ etiket: 'Maç olayları', baslik: 'Öteki maçlarda kart ve sakatlık', ozet: kart.length ? kart.join(' ') : 'Öteki maçlarda kırmızı kart çıkmadı.', govde: sakat.length ? [`Sakatlananlar: ${sakat.join(', ')}.`] : [], k: kalan[0].m.e }] : [];
  return [...[...ben, ...one].map(macHaberi), ...son];
}

/** Avrupa gecesinde Türk takımlarının haberleri, takım takım: bayraklı ve duygulu. Senin kulübün manşette olduğundan burada yok. son: final gecesi mi, eleme: eleme gecesi mi. */
export function turkHaberleri(s, { eleme, son }) {
  const g = s.kg - 1; const l = Object.keys(KUPA).flatMap((c) => (s.kupa[c].m[g] ?? []).filter(([e, d]) => (e < LIG_N || d < LIG_N) && e !== s.kulup && d !== s.kulup).map((m) => ({ c, m })));
  return l.map(({ c, m }) => {
    const ikisi = m[0] < LIG_N && m[1] < LIG_N; const k = m[0] < LIG_N ? m[0] : m[1]; const duygu = ikisi ? 0 : eleme ? (kazanan(m) === k ? 1 : -1) : Math.sign((m[2] - m[3]) * (m[0] === k ? 1 : -1));
    const baslik = ikisi ? `Avrupa’da Türk derbisi: ${ad(m[0])} - ${ad(m[1])}` : duygu > 0 ? (son ? `${ad(k)} ${KUPA[c].ad} şampiyonu!` : eleme ? `${ad(k)} Avrupa’da tur atladı` : `${ad(k)} Avrupa’da kazandı`) : duygu ? (son ? `${ad(k)} kupayı finalde kaçırdı` : eleme ? `${ad(k)} Avrupa’ya veda etti` : `${ad(k)} Avrupa’da yenildi`) : `${ad(k)} Avrupa’da berabere kaldı`;
    return { etiket: KUPA[c].ad, baslik, ozet: `${['Üzücü bir haber. ', '', 'Harika bir haber! '][duygu + 1]}${skorYaz(m)}.`, govde: akisGovde(macAkisi(s, { e: m[0], d: m[1], kupa: c, gece: g })), k, k2: m[0] === k ? m[1] : m[0], bayrak: true, duygu };
  }).sort((a, b) => b.duygu - a.duygu || KULUP_BILGI[b.k].guc - KULUP_BILGI[a.k].guc);
}
