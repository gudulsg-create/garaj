// Garaj Ligi — oyuncunun ayrıntılı mevkisi (sağ bek, sol kanat, ön libero…). Yalnız gösterimdir: maç motoru oyuncunun K/D/O/F harfini kullanır.
export const MEVKI_AD = { KL: 'Kaleci', SĞB: 'Sağ bek', STP: 'Stoper', SLB: 'Sol bek', DOS: 'Defansif orta saha', MO: 'Merkez orta saha', OK: 'Ofansif orta saha', SĞK: 'Sağ kanat', SLK: 'Sol kanat', SNT: 'Santrfor' };
/** Ayrıntısı bilinmeyenler (Avrupa kulüpleri, birkaç genç) harfinden genel adıyla yazılır. */
const GENEL = { K: ['Kaleci', 'KL'], D: ['Defans', 'DEF'], DO: ['Defans / orta saha', 'DEF'], DF: ['Bek / kanat', 'DEF'], O: ['Orta saha', 'ORT'], OF: ['Kanat / forvet', 'KNT'], F: ['Forvet', 'FRV'] };
const kodlar = (o) => (o.yer ? o.yer.split(' ') : []);
/** "Sağ bek, stoper": önce asıl mevkisi, sonra oynadığı öteki yerler. */
export const mevkiYaz = (o) => kodlar(o).map((k, i) => (i ? MEVKI_AD[k].toLocaleLowerCase('tr') : MEVKI_AD[k])).join(', ') || GENEL[o.mv][0];
/** Mevki başlığı altındaki satır için: "stoper de oynar". Tek mevkisi olanda boştur. */
export const mevkiEk = (o) => { const l = kodlar(o).slice(1).map((k) => MEVKI_AD[k].toLocaleLowerCase('tr')); return l.length ? `${l.join(' ve ')} ${/[aıou][^aeıioöuü]*$/.test(l.at(-1)) ? 'da' : 'de'} oynar` : ''; };
export const mevkiKisa = (o) => kodlar(o)[0] ?? GENEL[o.mv][1];
/** Kadroyu asıl mevkiye göre ayırır, kaleden forvete: [{ad, l}]. Grup içinde güçlü oyuncu önde. */
export function mevkiGruplari(l) {
  const sira = [...Object.values(MEVKI_AD), ...Object.values(GENEL).map((x) => x[0])]; const G = new Map(); for (const o of l) { const k = kodlar(o)[0]; const ad = k ? MEVKI_AD[k] : GENEL[o.mv][0]; G.set(ad, [...(G.get(ad) ?? []), o]); }
  return [...G].sort((a, b) => sira.indexOf(a[0]) - sira.indexOf(b[0])).map(([ad, x]) => ({ ad, l: x.sort((a, b) => b.guc - a.guc) }));
}
