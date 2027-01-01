// Garaj — botlu masa (saf): bütün kayıtlar veritabanı yerine telefondaki ağaçta durur, botların işi bu ağaca bakılarak belirlenir.
// Ağaç: {masa: {id: …}, hamle, kart, acik, kacek, tuz}; yollar veritabanındakilerle aynı biçimdedir, bu yüzden masa ekranları aynen kullanılır.
import { KMASA, TOPLU, masaSuresi, kmasaOynat, kmasaDurumu, karistir } from './kmasa-mantik.js';
import { MASA_OYUNLARI, masaOynat, masaDurumu } from './masa-mantik.js';
import { botHamle, botHesabi, parcaliHesap, DUSUNME, acilanlar, istifSec, penaltiSec, penaltiVur, penaltiAtla, satrancDurumu, damaDurumu } from './bot-zeka.js';
import { muhur } from './penalti.js';
import { hareket } from './kapak.js';
import { vurusSuresi } from './bilardo.js';
import { istifKoy } from './istif.js';
import { karma } from './ortak.js';
import { lingoBot } from './lingo.js';
import { kiBot, turu, SURE } from './kelimeislem.js';

export const BOTLAR = ['Rıza', 'Nuri', 'Hacer', 'Dursun', 'Cemile', 'Şaban', 'Zeliha', 'İsmet', 'Nazmi'];
export const botMu = (u) => /^bot\d$/.test(u);
export const botAdi = (u) => `${BOTLAR[Number(u.slice(3)) - 1]} Bot`;
/** Masaya kaç bot oturabilir: seçenekler. */
export const botSayilari = (oyun) => { const k = KMASA[oyun]; if (!k) return [1]; return (k.sayilar ?? Array.from({ length: k.en - k.az + 1 }, (_, i) => k.az + i)).map((n) => n - 1).filter((n) => n <= 3 || n === 5 || n === 9); };
/** Bot sayısı sorulmayan yerde masayı dolduracak en küçük sayı: 101 ve batakta üç, ötekilerde bir. */
export const varsayilanBot = (oyun) => botSayilari(oyun)[0];

/** Yeni botlu masanın ağacı. ben: {id, ad} */
export function botAgaci(id, { oyun, bahis, ek, bot, sure }, ben, t) {
  const ortak = { oyun, bahis, sure: TOPLU[oyun] ? masaSuresi({ oyun, sure }) : 604800, kurucu: ben.id }; const adlar = BOTLAR.map((_, i) => i + 1).sort((a, b) => karma(`${id}|${a}`) - karma(`${id}|${b}`)).slice(0, bot).map((n) => `bot${n}`);
  const masa = KMASA[oyun] ? { ...ortak, ek, z: t, basla: { z: t }, oyuncu: Object.fromEntries([ben.id, ...adlar].map((u, k) => [k, { u, z: t }])) } : { ...ortak, olusturma: t, katilim: { uye: adlar[0], zaman: t } };
  return { ben, masa: { [id]: masa }, hamle: {}, kart: {}, acik: {}, kacek: {}, tuz: {} };
}
const bol = (yol) => yol.split('/');
export const agacOku = (a, yol) => bol(yol).reduce((x, k) => x?.[k], a) ?? null;
const zamanla = (v, t) => (v && typeof v === 'object' ? (v['.sv'] ? t : Array.isArray(v) ? v.map((x) => zamanla(x, t)) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, zamanla(x, t)]))) : v);
/** Veritabanı gibi yazar; aynı numaraya ikinci hamle yazılamaz. */
export function agacYaz(a, yol, v, t) {
  const l = bol(yol); if (l[0] === 'hamle' && l.length === 3 && agacOku(a, yol) !== null) throw new Error('PERMISSION_DENIED'); const son = l.pop(); let x = a; for (const k of l) x = x[k] ??= {}; if (v === null) delete x[son]; else x[son] = zamanla(v, t);
}

/** Kmasa oyununun şu anki durumu. */
export function botDurumu(a, id) { const m = a.masa[id]; if (!KMASA[m.oyun]) return masaOynat(id, m, a.hamle[id]); const deste = {}; for (const [el, k] of Object.entries(a.kart[id] ?? {})) deste[el] = k.z; return kmasaOynat(id, m, a.hamle[id] ?? {}, a.acik[id] ?? {}, deste); }

const GECIKME = { satranc: 500, dama: 700, tavla: 1100, pisti: 1000, batak: 900, poker: 1300, yuzbir: 900, antep: 900, zar: 900, penalti: 900, bilardo: 900 };
const sans = (metin, n) => Math.floor(karma(metin) / 4096) % n;

/**
 * Botların sıradaki işi: {ms: ne kadar sonra, yap()} ya da null. yaz(yol, değer, zaman?) ağaca yazar.
 * parcali(dilim): varsa yap() yerine kullanılabilir; dönen iş bitene kadar false verir, her çağrı en çok dilim ms sürer.
 * hizli: oyuncu masadan kalktıysa kalan oyun beklemeden biter.
 */
export function botIsi(a, id, yaz, simdi) {
  const m = a.masa[id]; if (!m || m.sonuc) return null; const o = botDurumu(a, id); const { s } = o; const hamle = (u, h, z) => yaz(`hamle/${id}/${o.n}`, { h, u, z: z ?? simdi() });
  if (!KMASA[m.oyun]) {
    if (masaDurumu(m) !== 'oyun' || s.bitti) return null; const b = botMu(o.kim[s.sira]) ? s.sira : 1 - s.sira; const teklif = m.teklif?.[o.kim[1 - b]] === o.n && m.teklifGoruldu !== o.n;
    if (teklif) return { ms: 1200, yap: () => { if ((m.oyun === 'dama' ? damaDurumu : satrancDurumu)(s, b) < -120) yaz(`masa/${id}/sonuc`, { kazanan: 'berabere', neden: 'anlasma', yazan: o.kim[b], zaman: simdi() }); else yaz(`masa/${id}/teklifGoruldu`, o.n); } };
    if (s.sira !== b) return null; const is = { ms: GECIKME[m.oyun], yap: () => hamle(o.kim[b], botHamle(m.oyun, s, b)) };
    if (DUSUNME[m.oyun]) is.parcali = (dilim) => { const h = parcaliHesap(botHesabi(m.oyun, s), DUSUNME[m.oyun], dilim); return () => { const k = h(); if (k !== undefined) hamle(o.kim[b], k); return k !== undefined; }; };
    return is;
  }
  if (s.bitti || kmasaDurumu(m) !== 'oyun' || !o.kim.some((x) => botMu(x.u))) return null; const ben = o.kim.findIndex((x) => !botMu(x.u)); const hizli = ben >= 0 && !s.aktif[ben]; const ms = (x) => (hizli ? 10 : x);
  if (TOPLU[m.oyun]) return topluIs(a, id, m, o, yaz, simdi, hizli);
  const deste = a.kart[id]?.[s.el]; const t = (ref) => { const [k, j] = ref.split('-'); return o.deger(s.el, ref) ?? (k === 'p' ? deste?.p?.[j] : deste?.e?.[o.kim[k].k]?.[j]) ?? null; };
  const ac = (l) => l.forEach((ref) => { const [k, j] = ref.split('-'); if (o.deger(s.el, ref) === null) yaz(`acik/${id}/${s.el}/${k === 'p' ? 'p' : `e/${o.kim[k].k}`}/${j}`, t(ref)); });
  if (s.faz === 'dagit' && !deste) return { ms: ms(s.el === 1 ? 300 : m.oyun === 'pisti' ? 1200 : 5000), yap: () => { const d = KMASA[m.oyun].dagit(s, karistir); yaz(`kart/${id}/${s.el}`, { d: 'bot', z: simdi(), e: Object.fromEntries(Object.entries(d.e).map(([i, l]) => [o.kim[i].k, l])), ...(d.p ? { p: d.p } : {}) }); } };
  if (o.acilacak.length) return { ms: ms(s.faz === 'dagit' ? 50 : 600), yap: () => ac(o.acilacak.map((j) => `p-${j}`)) };
  const l = o.bekleyen.filter((i) => botMu(o.kim[i].u)); if (!l.length) return null;
  if (s.faz === 'goster' || s.faz === 'say') return { ms: ms(400), yap: () => ac(l.flatMap((i) => (s.faz === 'say' ? s.tas[i] : [`${i}-0`, `${i}-1`]))) };
  const i = l[0]; const u = o.kim[i].u;
  if (m.oyun === 'penalti' && !s.mod && !s.hazir[i]) return { ms: ms(100), yap: () => hamle(u, 'x|9') };
  if (m.oyun === 'penalti') return { ms: ms(s.mod !== 'sirali' ? (s.faz === 'sec' ? 700 : 300) : s.faz === 'sec' ? (s.no > 1 ? 3600 : 1200) : 200), yap: () => { const sirali = s.mod === 'sirali'; const n = sirali ? `y${s.no}` : s.tur; const yol = `tuz/${id}/${n}`; let k = agacOku(a, yol); if (!k) { k = { v: (!sirali ? penaltiSec : i === s.vuran ? penaltiVur : penaltiAtla)(Math.random), t: Array.from({ length: 24 }, () => Math.floor(Math.random() * 36).toString(36)).join('') }; yaz(yol, k); } hamle(u, s.faz === 'sec' ? `${sirali ? 'a' : 'h'}|${muhur(k.v, k.t, s.tohum, n)}` : `${sirali ? 'b' : 'r'}|${k.v}|${k.t}`); } };
  let bekle = GECIKME[m.oyun] + sans(`${id}|${o.n}`, 600); if (m.oyun === 'kapak') { bekle = 900; if (s.son) { const h = hareket(s.son.yer, s.yag, s.son.i, s.son.dx, s.son.dy, s.kaleIci); while (!h.dur) h.adimla(); bekle = 900 + (h.n * 1000) / 60 + (s.son.gol === null ? 0 : 1500) + (s.son.donus ? 750 : 0); } } if (m.oyun === 'bilardo') bekle += s.son ? vurusSuresi(s.son, s.tur) : 0; // son vuruşun hareketi ekranda bitsin
  return { ms: ms(bekle), yap: () => { const h = botHamle(m.oyun, s, i, t); ac(acilanlar(m.oyun, h)); hamle(u, h); } };
}

/** Herkesin aynı anda oynadığı oyunlar: botun hızı baştan bellidir; sayfa kapalıyken geçen sürede yaptıkları dönünce eklenir. */
function topluIs(a, id, m, o, yaz, simdi, hizli) {
  const { s } = o; const t0 = m.basla.z; const ben = o.kim.findIndex((x) => !botMu(x.u)); const bekler = ['lingo', 'kelimeislem'].includes(m.oyun) && ben >= 0 && s.oyuncu[ben].bitti; // oyuncu bitirdiyse botlar bekletmez
  const gecen = hizli || bekler ? Infinity : simdi() - t0; let sayac = 0; const is = []; // [zaman, üye, hamle]
  o.kim.forEach(({ u }, i) => {
    if (!botMu(u) || !s.aktif[i]) return; const r = (k, n) => sans(`${id}|${u}|${k}`, n);
    if (m.oyun === 'istif') { const k = s.oyuncu[i]; if (k.bitti) return; const hiz = 3000 + r('hiz', 2300); const olan = Math.min(s.adet, Math.floor((gecen - 4000) / hiz)); if (olan < k.n + (olan >= s.adet ? 1 : 3)) return; const kopya = { ...k, kasa: k.kasa.map((x) => [...x]) }; let harf = ''; for (let n = k.n; n < olan && !kopya.bitti; n++) { const c = istifSec(kopya, s.tohum, Math.random); harf += c; const y = istifIleri(kopya, s, c); if (!y) break; } if (harf) is.push([Math.min(gecen, olan * hiz + 4000), u, `y|${k.n}|${harf}`]); }
    if (m.oyun === 'sudoku') { const bos = s.bulmaca.filter((x) => !x).length; const sure = [0, 420, 780, 1140][m.ek] * 1000 + r('sure', [0, 300, 420, 540][m.ek]) * 1000; if (gecen >= sure) { is.push([sure, u, `b|${s.cozum.join('')}`]); return; } const n = Math.floor((bos * Math.max(0, gecen - 15000)) / sure); if (n >= s.dolu[i] + 3) is.push([gecen, u, `i|${n}`]); }
    if (m.oyun === 'lingo') { const k = s.oyuncu[i]; if (k.bitti) return; const g = k.tahmin.flat().length; const z = 6000 + (g + 1) * (10000 + r('hiz', 7000)) + r(`t${g}`, 3000); if (gecen >= z) is.push([z, u, `t|${k.k}|${k.tahmin[k.k].length}|${lingoBot(s, i, (n) => r(`w${g}-${sayac++}`, n))}`]); }
    if (m.oyun === 'kelimeislem') { const k = s.oyuncu[i]; if (k.bitti) return; const z = k.ac ? k.ac - t0 + SURE[turu(k.q)] * (450 + r(`s${k.q}`, 500)) : (k.son ? k.son - t0 : 0) + 4000; if (gecen >= z) is.push([z, u, k.ac ? `c|${k.q}|${kiBot(s, k.q, (n) => r(`c${k.q}-${sayac++}`, n))}` : `s|${k.q}`]); }
    if (m.oyun === 'tombala') [0, 1, 2].forEach((p) => { const z = 6000 + (s.an[i][p] - 1) * 4000 + 1800 + r(`p${p}`, 3500); if (!s.odul[p] && gecen >= z && !s.istek.some((x) => x.i === i && x.p === p)) is.push([z, u, `c|${p}`]); });
  });
  if (!is.length) return { ms: 400, yap: null }; is.sort((x, y) => x[0] - y[0]); const [z, u, h] = is[0]; return { ms: 0, yap: () => yaz(`hamle/${id}/${o.n}`, { h, u, z: Number.isFinite(z) ? t0 + z : simdi() }) };
}
function istifIleri(k, s, c) { istifKoy(k, s.tohum, s.adet, c); return !k.bitti; }

/** Oyuncunun masadan aldığı coin; oyun bitmediyse null. */
export function botOdemesi(a, id) { const m = a.masa[id]; if (!m?.sonuc) return null; if (KMASA[m.oyun]) return m.sonuc.pay?.[a.ben.id] ?? 0; return m.sonuc.kazanan === 'berabere' ? m.bahis : m.sonuc.kazanan === a.ben.id ? 2 * m.bahis : 0; }
export const botOyunu = (oyun) => !!(KMASA[oyun] || MASA_OYUNLARI[oyun]);
