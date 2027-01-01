// Garaj Ligi — oto mod (saf): menajerin yardımcı antrenöre bıraktığı kararlar. Her telefonda aynı kayıtlardan aynı seçim çıkar.
// Rakibin o akşamki taktiği gizlidir: oto yalnız herkesin gördüğü bilgiyi, rakibin son maçtaki taktiğini ve kadro güçlerini kullanır.
import { KULUPLER, LIG_N, gencYeri } from './kadro.js';
import { DIZILIS, TARZ, CIZGI, MARKAJ, yerler, yerGucu, eslesme } from './motor.js';
import { enIyiOn, duzelt, otoCalisma, rakibi, gunDurumu, yanli, KULUP_BILGI } from './sezon.js';
import { disla, duzenKurali } from './kis-kural.js';
import { pazar, engel, teklif, satEngel, kadrosu, deger, bosKasa, donem, al, sat, tasi, bagli, kadroSinir, transferHakki } from './transfer.js';
import { enAz, firsatEngel, firsatTeklif } from './firsat.js';

/** Kararlar: [kayıttaki harfi, adı]. */
export const OTO = [['k', 'İlk 11'], ['d', 'Diziliş'], ['t', 'Oyun tarzı'], ['b', 'Baskı ve tempo'], ['s', 'Savunma'], ['a', 'Antrenman'], ['p', 'Transfer ve satış'], ['y', 'Tekliflere cevap'], ['f', 'Açık artırma']];
export const OTO_ILK = 'kdtbsa';
export const otoTemiz = (x) => (typeof x === 'string' ? OTO.map(([h]) => h).filter((h) => x.includes(h)).join('') : '');

/** Kulübün dizilişteki gücü. secili: yalnız bu oyuncularla. → {on, guc} */
function dizilisGucu(k, D, dizilis, secili) {
  const yer = yerler(dizilis); const on = secili ? yerlestir(k, yer, secili) : enIyiOn(KULUPLER[k], D, dizilis);
  return { on, guc: on.reduce((t, i, n) => t + (i === null ? 30 : yerGucu(KULUPLER[k].oyuncular[i], yer[n]) - (100 - D[i].kond) * 0.16), 0) / 11 };
}
/** Seçilmiş oyuncuları yeni dizilişin yerlerine dağıtır. */
function yerlestir(k, yer, secili) {
  const on = Array(11).fill(null); const bos = new Set(secili.filter((i) => i !== null)); const aday = []; yer.forEach((y, n) => bos.forEach((i) => aday.push([yerGucu(KULUPLER[k].oyuncular[i], y), n, i]))); aday.sort((a, b) => b[0] - a[0] || a[1] - b[1] || a[2] - b[2]);
  for (const [, n, i] of aday) if (on[n] === null && bos.has(i)) { on[n] = i; bos.delete(i); } return on;
}
const SUR = [35, 50, 65];
/** Taktiğin bu rakibe karşı değeri: kendi pozisyonları eksi verdikleri. Denenmemiş rakibe dengeli bakılır. */
const deger2 = (a, b, fark) => { const e = Math.log(eslesme(a, b)); const y = Math.log(eslesme(b, a)); return e - y + kisa(fark) * (e + y) * 0.5; };
/** Rakipten beklenen plan. Arkadaşların takımında son maçtaki planı; ötekilerde alışkanlığı ve güç farkı: zayıf olan geride bekler, güçlü olan önde basar. */
export function beklenen(s, r, fark) {
  const son = (r !== null && s.sonT?.[r]) || { dizilis: '4-4-2', tarz: 'yok', baski: 50, tempo: 50, cizgi: 'orta', markaj: 'alan', sertlik: 'normal' }; if (r === null || s.menajer?.[r]) return son;
  const sur = (n) => Math.max(10, Math.min(90, 50 - fark * n)); return { ...son, dizilis: fark > 4 ? '5-3-2' : son.dizilis, tarz: fark > 5 ? 'kontra' : son.tarz, cizgi: fark > 4 ? 'geri' : fark < -4 ? 'on' : 'orta', baski: sur(2.5), tempo: sur(2), markaj: 'alan', sertlik: 'normal' };
}
const kisa = (x) => Math.max(-0.6, Math.min(0.6, x / 10));
/**
 * Menajerin otodaki kararlarını verir; m: {taktik, on, calisma, oto} yerinde değişir, nedenler m.neden'e yazılır.
 * elle: bugün elle yapılan kararların harfleri, onlara dokunulmaz.
 */
export function otoUygula(s, k, m, elle = '') {
  const oto = (h) => m.oto.includes(h) && !elle.includes(h); const D = gunDurumu(s, k); const E = disla(D, m.disi); m.neden = {}; m.taktik = { ...m.taktik }; const r = rakibi(s, k); const fark = r === null ? 0 : (KULUP_BILGI[k]?.guc ?? 75) - (KULUP_BILGI[r]?.guc ?? KULUPLER[r].duzey ?? 75); const biliyor = r !== null && !!s.sonT?.[r]; const b = beklenen(s, r, fark);
  if (oto('d')) {
    const secili = oto('k') ? null : m.on; const l = Object.keys(DIZILIS).map((d) => ({ d, ...dizilisGucu(k, E, d, secili) })); const en = l.reduce((x, y) => (y.guc > x.guc + 1e-9 ? y : x)); m.taktik.dizilis = en.d; m.on = en.on;
  }
  if (oto('k')) m.donus = true; else delete m.donus; // aynı gece ikinci maç varsa yorulanlar dinlenir
  if (oto('k')) { if (!oto('d')) m.on = enIyiOn(KULUPLER[k], E, m.taktik.dizilis); }
  m.on = duzelt(KULUPLER[k], D, m.taktik.dizilis, m.on); if (oto('k') || oto('d')) m.on = yanli(s, k, m.on, m.taktik.dizilis); const dene = (l, yaz) => { let en = null; for (const x of l) { const a = { ...m.taktik, ...yaz(x) }; const n = deger2(a, b, fark); if (!en || n > en.n + 1e-9) en = { x: yaz(x), n }; } Object.assign(m.taktik, en.x); };
  if (oto('t')) { dene(Object.keys(TARZ), (tarz) => ({ tarz })); m.neden.t = biliyor ? 'Rakibin son maçına ve gücüne göre seçildi.' : 'Rakibin henüz maçı yok, kadrona göre seçildi.'; }
  if (oto('s')) { dene(Object.keys(CIZGI).flatMap((cizgi) => Object.keys(MARKAJ).map((markaj) => ({ cizgi, markaj }))), (x) => x); m.taktik.sertlik = 'normal'; m.neden.s = biliyor ? 'Rakibin son maçına ve gücüne göre kuruldu.' : 'Dengeli savunma.'; }
  if (oto('b')) { dene(SUR.flatMap((baski) => SUR.map((tempo) => ({ baski, tempo }))), (x) => x); m.neden.b = fark > 3 ? 'Favorisin, oyunu hızlandırır.' : fark < -3 ? 'Rakip güçlü, oyunu yavaşlatır.' : 'Güçler yakın, dengeli oynar.'; }
  if (oto('a')) { const [c, n] = otoCalisma(s, k); m.calisma = c; m.neden.a = n; } return m;
}
const as11 = (k) => new Set([...kadrosu(k)].sort((a, b) => b.guc - a.guc || a.i - b.i).slice(0, 11).map((o) => o.i));
/** Oyuncu kulübün o mevkideki as oyuncusundan ne kadar iyi? */
const kazanc = (k, o) => { const say = { K: 1, D: 4, O: 3, F: 3 }[o.mv[0]]; const l = kadrosu(k).filter((x) => x.mv[0] === o.mv[0]).sort((a, b) => b.guc - a.guc); return o.guc - (l[say - 1]?.guc ?? 40); };
/** Oto, hakkını ancak mevkisindeki as oyuncudan en az bu kadar güçlü birine harcar. */
const enAzKazanc = (s) => (duzenKurali(s) ? 3 : 1);
/** Yeni gün açılınca: otodaki menajerler için bir satış, bir transfer ve açık artırma teklifleri. Coin harcamaz, ilk 11'i satmaz. */
export function otoPazar(s, l = Object.entries(s.menajer ?? {}).map(([k, m]) => [Number(k), m])) {
  const sirali = (h) => l.filter(([, m]) => m.oto.includes(h));
  if (donem(s) >= 0) for (const [k] of sirali('p')) {
    const as = as11(k); if (kadrosu(k).length > 25 + gencYeri()) { const y = [...kadrosu(k)].filter((o) => !o.alt && !as.has(o.i) && !satEngel(k, o.i)).sort((a, b) => a.guc - b.guc || a.i - b.i).map((o) => ({ o, t: teklif(s, k, o.i) })).find(({ o, t }) => t && t.ucret >= deger(o) * 0.9); if (y) sat(s, k, y.o.i); }
    const x = pazar(s).map((y) => ({ ...y, n: kazanc(k, KULUPLER[y.k].oyuncular[y.i]) })).filter((y) => y.n >= enAzKazanc(s) && y.ucret <= bosKasa(s, k) * 0.6 && !engel(s, k, y.k, y.i, y.ucret)).sort((a, b) => b.n - a.n || a.ucret - b.ucret || a.k - b.k)[0]; if (x) al(s, k, x.k, x.i);
  }
  otoFirsat(s, l);
}
/** Otodaki menajerler açık artırmada yükseltir: gün başında ve her yeni dilimde. */
export function otoFirsat(s, l = Object.entries(s.menajer ?? {}).map(([k, m]) => [Number(k), m])) {
  const sirali = (h) => l.filter(([, m]) => m.oto.includes(h));
  for (const x of s.firsat?.l ?? []) for (let tur = 0, oldu = true; oldu && tur < 40; tur++) { oldu = false; for (const [k] of sirali('f')) { const o = KULUPLER[x.k].oyuncular[x.i]; const p = enAz(x); if (x.alici === k || kazanc(k, o) < enAzKazanc(s) || p > deger(o) || p > bosKasa(s, k) * 0.5 || firsatEngel(s, k, x.k, x.i, p)) continue; if (!firsatTeklif(s, k, x.k, x.i, p)) oldu = true; } }
}
/** Maçtan hemen önce: otodaki menajer cevapsız teklifleri cevaplar. As oyuncu değerinin iki katından, ötekiler 1,3 katından aşağı satılmaz. */
export function otoCevap(s) {
  if (donem(s) < 0) return;
  for (const t of [...s.teklif].sort((a, b) => b.p - a.p || (a.id < b.id ? -1 : 1))) {
    if (!s.menajer[t.k]?.oto.includes('y') || !s.teklif.includes(t)) continue; const o = KULUPLER[t.k].oyuncular[t.i]; s.teklif = s.teklif.filter((y) => y !== t);
    if (o.gitti || t.p < deger(o) * (as11(t.k).has(t.i) ? 2 : 1.3) || satEngel(t.k, t.i) || bosKasa(s, t.alici) < t.p || transferHakki(s, t.alici) < 1 || kadrosu(t.alici).length + bagli(s, t.alici).n >= kadroSinir()) continue; tasi(s, t.k, t.i, t.alici, t.p); s.teklif = s.teklif.filter((y) => !(y.k === t.k && y.i === t.i));
  }
}
