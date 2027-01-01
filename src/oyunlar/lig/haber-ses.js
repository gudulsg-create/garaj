// Garaj Ligi — haber spikerinin sesi (saf): cihazdaki Türkçe seslerden kadın ve doğal olanı seçer, haberi kulağa doğru gelecek biçime çevirir, cümlelere böler.
const TR = (s) => /^tr\b|^tr[-_]/i.test(s.lang);
const ERKEK = /yusuf|ahmet|tolga|cem\b|\bmale|erkek/i; const KADIN = /elif|emel|yelda|filiz|seda|female|kad[ıi]n/i; const DOGAL = /natural|neural|enhanced|premium|geliştirilmiş/i;
export const erkekMi = (s) => !!s && ERKEK.test(s.name) && !KADIN.test(s.name);
/** Spikerin sesi. cihazda: yalnız cihazın kendi sesleri (internet sesi gelmediğinde). null: Türkçe ses yok; undefined: liste henüz gelmedi. */
export function haberSesi(l, cihazda = false) {
  if (!l.length) return undefined; const tr = l.filter((s) => TR(s) && s.insan !== 'yusuf'); const yerel = tr.filter((s) => s.localService !== false); const puan = (s) => (s.insan ? 16 : 0) + (erkekMi(s) ? 0 : 8) + (KADIN.test(s.name) ? 2 : 0) + (DOGAL.test(s.name) ? 4 : 0);
  return [...(cihazda && yerel.length ? yerel : tr)].sort((a, b) => puan(b) - puan(a))[0] ?? null;
}
/** Hız ve perde: başlık ağır, magazin biraz daha canlı okunur; sevinçte ses yükselir ve hızlanır, üzüntüde ağırlaşıp iner. Kadın ses yoksa erkek sesin perdesi hafif yükselir. */
export const haberTonu = (ses, basMi, bolum, duygu = 0) => [(basMi ? 0.95 : 0.99) + (bolum === 'magazin' ? 0.05 : 0) + (duygu > 0 ? 0.06 : duygu < 0 ? -0.11 : 0), (erkekMi(ses) ? 1.15 : 1) + (bolum === 'magazin' ? 0.04 : 0) + (duygu > 0 ? 0.12 : duygu < 0 ? -0.1 : 0)];
/** Cümleden sonraki duraklama (ms). */
export const haberArasi = (basMi) => (basMi ? 420 : 260);

const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz']; const ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
/** 0–999 arası sayı yazıyla. */
export const sayiYaz = (n) => (n ? [n > 199 ? BIR[Math.floor(n / 100)] : '', n > 99 ? 'yüz' : '', ON[Math.floor(n / 10) % 10], BIR[n % 10]].filter(Boolean).join(' ') : 'sıfır');
const SIRA = { bir: 'birinci', iki: 'ikinci', üç: 'üçüncü', dört: 'dördüncü', beş: 'beşinci', altı: 'altıncı', yedi: 'yedinci', sekiz: 'sekizinci', dokuz: 'dokuzuncu', on: 'onuncu', yirmi: 'yirminci', otuz: 'otuzuncu', kırk: 'kırkıncı', elli: 'ellinci', altmış: 'altmışıncı', yetmiş: 'yetmişinci', seksen: 'sekseninci', doksan: 'doksanıncı', yüz: 'yüzüncü', sıfır: 'sıfırıncı' };
/** 12 → "on ikinci". */
export const siraYaz = (n) => sayiYaz(n).replace(/\S+$/, (x) => SIRA[x]);
const HARF = { FK: 'Fe Ka', SK: 'Se Ka', FC: 'Ef Si', JK: 'Je Ka', PSV: 'Pe Se Ve' };
const dakika = (x) => { const [a, b] = x.split('+').map((y) => parseInt(y, 10)); return b ? `${sayiYaz(a)} artı ${siraYaz(b)}` : siraYaz(a); };
/** Gol dakikaları: "12, 45, 67 pen." → "on ikinci ve kırk beşinci dakikada, altmış yedinci dakikada penaltıdan". */
function dakikalar(ic) {
  const l = ic.split(', '); const duz = l.filter((x) => !x.includes('pen')).map(dakika); const pen = l.filter((x) => x.includes('pen')).map(dakika); const ve = (y) => (y.length < 2 ? y.join('') : `${y.slice(0, -1).join(', ')} ve ${y.at(-1)}`);
  return [duz.length && `${ve(duz)} dakikada`, pen.length && `${ve(pen)} dakikada penaltıdan`].filter(Boolean).join(', ');
}
/** Ekrandaki haberin okunacak hâli. */
export const okunur = (m) => m
  .replace(/ \((\d{1,3}(?:\+\d+)?(?: pen\.)?(?:, \d{1,3}(?:\+\d+)?(?: pen\.)?)*)\)/g, (_, x) => `, ${dakikalar(x)}`)
  .replace(/\bpen\. /g, 'penaltılar ').replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1')
  .replace(/(\d+)\+(\d+)\. (?=[a-zçğıöşü])/g, (_, a, b) => `${sayiYaz(Number(a))} artı ${siraYaz(Number(b))} `).replace(/(^|[^\d,+])(\d{1,3})\. (?=[a-zçğıöşü])/g, (_, a, b) => `${a}${siraYaz(Number(b))} `)
  .replace(/(^|[^\d-])(\d{1,2})-(\d{1,2})(?![\d-])/g, (_, a, b, c) => `${a}${sayiYaz(Number(b))} ${sayiYaz(Number(c))}`)
  .replace(/(?:Mn|mn) €|milyon €/g, 'milyon avro').replace(/€/g, 'avro').replace(/(^|[^A-ZÇĞİÖŞÜa-zçğıöşü])(FK|SK|FC|JK|PSV)(?![A-ZÇĞİÖŞÜa-zçğıöşü])/g, (_, a, b) => a + HARF[b])
  .replace(/ → /g, ', yeni takımı ').replace(/ - /g, ' ile ').replace(/ \(/g, ', ').replace(/\)(?=[.,;:!?])/g, '').replace(/\)/g, ',').replace(/,$/, '').replace(/\s+/g, ' ').trim();

const EN = 150;
/** Cümlelere böler; çok uzun cümleyi virgülden ayırır ki tarayıcı sözü yarıda kesmesin. */
export function cumleler(m) {
  const l = []; let k = ''; for (const x of m.split(' ')) { const son = k ? `${k} ${x}` : x; if (k.length > 60 && son.length > EN) { const v = k.lastIndexOf(', '); if (v > 30) { l.push(k.slice(0, v + 1)); k = `${k.slice(v + 2)} ${x}`; } else { l.push(k); k = x; } } else k = son; if (/[^\sA-ZÇĞİÖŞÜ][.!?]$/.test(k)) { l.push(k); k = ''; } }
  return k ? [...l, k] : l;
}
