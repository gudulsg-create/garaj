// Garaj — sudoku notları (saf). Her karenin iki ayrı notu var: orta (kareye yazılabilecek sayılar) ve köşe (kutuda yeri aranan sayılar).
const YER = ['1/1', '1/3', '3/1', '3/3', '1/2', '3/2', '2/1', '2/3', '2/2']; // önce dört köşe, sonra kenarlar
export const notBos = () => ({ orta: [], kose: [] });
/** Sayıyı seçilen nota ekler; zaten varsa siler. */
export const notDegistir = (n, tur, d) => ({ ...n, [tur]: n[tur].includes(d) ? n[tur].filter((x) => x !== d) : [...n[tur], d].sort() });
export const notHtml = ({ orta, kose }) => (kose.length ? `<span class="sn-kose">${kose.map((d, i) => `<i style="grid-area:${YER[i]}">${d}</i>`).join('')}</span>` : '') + (orta.length ? `<span class="sn-orta ${orta.length > 5 ? 'cok' : orta.length > 3 ? 'orta5' : ''}">${orta.join('')}</span>` : '');
export const notOku = ({ orta, kose }) => (orta.length ? `, orta not ${orta.join(' ')}` : '') + (kose.length ? `, köşe not ${kose.join(' ')}` : '');
/** Telefonda saklanan 81 karenin notu; kayıt yoksa ya da bozuksa boş başlar. */
export const notlariDuzelt = (l) => Array.from({ length: 81 }, (_, i) => { const n = Array.isArray(l) && l.length === 81 ? l[i] : null; const al = (x) => (Array.isArray(x) ? x.filter((d) => Number.isInteger(d) && d >= 1 && d <= 9) : []); return { orta: al(n?.orta), kose: al(n?.kose) }; });
