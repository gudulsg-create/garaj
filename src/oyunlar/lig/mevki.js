// Garaj Ligi — oyuncunun ayrıntılı mevkisi (sağ bek, sol kanat, ön libero…). Yalnız gösterimdir: maç motoru oyuncunun K/D/O/F harfini kullanır.
export const MEVKI_AD = { KL: 'Kaleci', SĞB: 'Sağ bek', STP: 'Stoper', SLB: 'Sol bek', DOS: 'Defansif orta saha', MO: 'Merkez orta saha', OK: 'Ofansif orta saha', SĞK: 'Sağ kanat', SLK: 'Sol kanat', SNT: 'Santrfor' };
/** Ayrıntısı bilinmeyenler (Avrupa kulüpleri, birkaç genç) harfinden genel adıyla yazılır. */
const GENEL = { K: ['Kaleci', 'KL'], D: ['Defans', 'DEF'], DO: ['Defans / orta saha', 'DEF'], DF: ['Bek / kanat', 'DEF'], O: ['Orta saha', 'ORT'], OF: ['Kanat / forvet', 'KNT'], F: ['Forvet', 'FRV'] };
const kodlar = (o) => (o.yer ? o.yer.split(' ') : []);
/** "Sağ bek, stoper": önce asıl mevkisi, sonra oynadığı öteki yerler. */
export const mevkiYaz = (o) => kodlar(o).map((k, i) => (i ? MEVKI_AD[k].toLocaleLowerCase('tr') : MEVKI_AD[k])).join(', ') || GENEL[o.mv][0];
/** Ekranda yazan kısaltmalar. Forvet de oynayan kanat oyuncusu açıktır: SA ya da SO, sonra kanadı. */
const KISA = { DOS: 'DOF', MO: 'MOF', OK: 'OOF', SNT: 'SF' }; const ACIK = { SĞK: 'SA', SLK: 'SO' };
const kisalar = (o) => { const l = kodlar(o).flatMap((k) => (ACIK[k] && o.mv.includes('F') ? (o.mv === 'F' ? [ACIK[k]] : [ACIK[k], k]) : [KISA[k] ?? k])); return l.length ? l : [GENEL[o.mv][1]]; };
/** Oynadığı bütün mevkiler, asıl mevkisi başta: "SĞB/STP". */
export const mevkiKod = (o) => kisalar(o).join('/');
export const mevkiKisa = (o) => kisalar(o)[0];
const HAT = [['Kaleci', ['KL']], ['Defans', ['SĞB', 'SLB', 'STP', 'DEF']], ['Orta saha', ['DOF', 'MOF', 'OOF', 'SĞK', 'SLK', 'ORT']], ['Hücum', ['SA', 'SO', 'KNT', 'SF', 'FRV']]];
/** Kadroyu kaleden hücuma dört hatta ayırır: [{ad, l}]. Hat içinde mevki sırası, aynı mevkide güçlü oyuncu önde. */
export const mevkiGruplari = (l) => HAT.map(([ad, sira]) => ({ ad, l: l.filter((o) => sira.includes(mevkiKisa(o))).sort((a, b) => sira.indexOf(mevkiKisa(a)) - sira.indexOf(mevkiKisa(b)) || b.guc - a.guc) })).filter((x) => x.l.length);
