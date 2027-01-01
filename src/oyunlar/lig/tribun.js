// Garaj Ligi — Sevap Coin'le taraftar, prim ve stat (saf). Harcama yalnız yapıldığı günden sonraki maçları etkiler; hiç harcama yoksa sezon birebir eskisi gibidir.
import { kis } from './ortak.js';
import { kadrosu, kulupGucu, deger } from './transfer.js';
import { kisalan, rehabEngel, bireyEngel, bireyUygula } from './birey.js';

/** Türler: fiyat seçenekleri (coin) ve etkisi. src/platform/coin-mantik.js'teki LIG_HARCA ve veritabanı kuralı aynı fiyatları bilir. */
export const HARCA = {
  yemek: { ad: 'Taraftar yemeği', not: 'Taraftar gruplarına maç öncesi sofra kur.', fiyat: [300], mot: [10], oldu: 'Sofra kuruldu, taraftarın keyfi yerinde.' },
  bilet: { ad: 'Bilet indirimi', not: 'Bilet farkını sen öde, tribün dolsun.', fiyat: [250, 500], secim: ['Dörtte bir', 'Yarı yarıya'], mot: [6, 12], oldu: 'Biletler ucuzladı, tribün dolacak.' },
  ates: { ad: 'Tribünü ateşle', not: 'Meşale, koreografi ve davullar. Sıradaki iç saha maçında geçer.', fiyat: [600], oldu: 'Tribün sıradaki iç saha maçına hazır.' },
  // prim ve stat artık satılmaz; yalnız eski kayıtlar aynı sonucu versin diye durur.
  prim: { ad: 'Takıma prim', not: 'Oyuncular sıradaki maça daha istekli çıkar.', fiyat: [500, 1000, 2000], secim: ['Küçük', 'Orta', 'Büyük'], moral: [10, 20, 30], oldu: 'Prim dağıtıldı, takım sıradaki maça hazır.' },
  stat: { ad: 'Stadı geliştir', not: 'Kalıcıdır, bütün iç saha maçlarında geçer.', fiyat: [2000, 3000, 5000, 8000, 12000], oldu: 'Stadın bir basamak yükseldi.' },
  kprim: { ad: 'Takıma prim', not: 'Oyuncular sıradaki maça daha istekli çıkar.', fiyat: [1000, 5000, 10000], secim: ['Küçük', 'Orta', 'Büyük'], moral: [20, 35, 50], oldu: 'Prim dağıtıldı, takım sıradaki maça hazır.' },
  saha: { ad: 'Antrenman sahası', not: 'Kalıcıdır. Çalışmaların etkisi büyür, takım her gün daha iyi dinlenir.', fiyat: [1000, 5000, 10000], oldu: 'Antrenman sahan bir basamak yükseldi.' },
  stad: { ad: 'Stadyumu geliştir', not: 'Kalıcıdır, bütün iç saha maçlarında geçer.', fiyat: [10000, 20000, 50000], oldu: 'Stadyumun bir basamak yükseldi.' },
  hkal: { ad: 'Kaleci hocası', fiyat: [3000], oldu: 'Kaleci hocası işe başladı.' },
  hstp: { ad: 'Stoper hocası', fiyat: [3000], oldu: 'Stoper hocası işe başladı.' },
  hbek: { ad: 'Bek hocası', fiyat: [3000], oldu: 'Bek hocası işe başladı.' },
  hort: { ad: 'Orta saha hocası', fiyat: [3000], oldu: 'Orta saha hocası işe başladı.' },
  hfor: { ad: 'Forvet hocası', fiyat: [3000], oldu: 'Forvet hocası işe başladı.' },
  // Oyuncuya yapılanlar: kayıtta oyuncunun sırası (i) da durur. Rehabilitasyonun fiyatı kısalan maça göredir: 1, 2 ya da 3. Kat 1'in altına inmez, yani hiçbir kulüp 10.000 coinden az ödemez.
  rehab: { ad: 'Rehabilitasyon', enAz: 1, taban: [10000, 12500, 15000], oldu: 'Rehabilitasyon başladı, sakatlık süresi kısaldı.' },
  birey: { ad: 'Bireysel antrenör', enAz: 1, taban: [10000], oldu: 'Bireysel çalışma başladı.' },
};
/** Taraftar grupları: bir takımın en çok dört grubu olur, her biri kendi basamaklarında ilerler. Kayıtta tga–tgd basamak, pka–pkd pankarttır. Aşağıdaki sayılar yayından sonra değiştirilmez. */
export const GRUP_HARF = ['a', 'b', 'c', 'd'];
export const GRUP_ADIM = ['Grup kurulur', 'Davul ekibi', 'Dev bayraklar', 'Kale arkası onların'];
/** Her basamağın içeride baskıya eklediği ve deplasmanda ev sahibinin baskısından eksilttiği. */
export const GRUP_EV = [0.01, 0.015, 0.02, 0.03];
export const GRUP_DEP = [0.005, 0.01, 0.01, 0.015];
export const PANKART_MOT = 20;
for (const h of GRUP_HARF) { HARCA[`tg${h}`] = { ad: 'Taraftar grubu', fiyat: [10000, 15000, 25000, 40000], oldu: 'Taraftar grubun güçlendi.' }; HARCA[`pk${h}`] = { ad: 'Grup pankartı', fiyat: [5000], mot: [PANKART_MOT], oldu: 'Pankart tribüne asıldı, taraftar coştu.' }; }
const GRUPLU = new Set(GRUP_HARF.flatMap((h) => [`tg${h}`, `pk${h}`]));
/** Grubun adı ve pankart sözü: 3–24 harf; harf, rakam ve sade noktalama kalır. Olmazsa null. */
export const grupYaziTemiz = (x) => { const y = typeof x === 'string' ? x.replace(/[^\p{L}\p{N} .,!?'’&-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24).trim() : ''; return y.length >= 3 ? y : null; };
HARCA.bireyb = HARCA.birey; // aynı gün başlayan ikinci çalışma
HARCA.stadb = HARCA.stad; // aynı gün yapılan ikinci stadyum basamağı
/** Kullanıcının isteğiyle yalnız ilk sezonun 2 Ocak 2027 gününde stadyum iki basamak yükselebilir. */
export const ikiStad = (s) => !!s.grup && s.no === 1 && s.gun === 6;
/** Fiyatı kulübe göre değişen türler ve karşılıkları. Etki aynıdır; sabit fiyatlı karşılıkları artık satılmaz, eski kayıtlar için durur. */
export const ORANLI = { oates: 'ates', oprim: 'kprim', okal: 'hkal', ostp: 'hstp', obek: 'hbek', oort: 'hort', ofor: 'hfor' };
for (const [t, e] of Object.entries(ORANLI)) { const { fiyat, ...h } = HARCA[e]; HARCA[t] = { ...h, taban: fiyat }; }
const SABIT = new Set(['prim', 'stat', ...Object.values(ORANLI)]);
/** Oyuncuya yapılan harcamalar; Antrenman bölümünde satılır. */
export const OYUNCULU = new Set(['rehab', 'birey', 'bireyb']);
/** Taraftar bölümünde bugün satın alınabilenler. */
export const SATILAN = Object.keys(HARCA).filter((t) => !SABIT.has(t) && !OYUNCULU.has(t) && !GRUPLU.has(t) && t !== 'stadb');
/** Fiyatın 1 kat olduğu kulüp: ortalama güç ve milyon € kadro değeri. Kat en az ve en çok bu kadar olur; veritabanı kuralı bu aralığı bilir. */
const OLCU = { guc: 75, deger: 90 }; const KAT = [0.4, 4];
const katHesap = (k) => kis(Math.sqrt(kadrosu(k).reduce((t, o) => t + deger(o), 0) / OLCU.deger) * (kulupGucu(k) / OLCU.guc) ** 2, ...KAT);
/** Kulübün fiyat katı. Grup sezonunda gün başında belirlenir, gün içindeki transferlerle değişmez. */
export const fiyatKati = (s, k) => s.fiyatKat?.[k] ?? katHesap(k);
export function fiyatYenile(s) { s.fiyatKat = Object.fromEntries(s.insan.map((k) => [k, katHesap(k)])); }
/** Türün bu kulüp için fiyatları (coin). */
export const fiyatlari = (s, k, t) => (HARCA[t].taban ? HARCA[t].taban.map((n) => Math.round((n * Math.max(HARCA[t].enAz ?? 0, fiyatKati(s, k))) / 50) * 50) : HARCA[t].fiyat);
/** Özel hocalar ve çalıştırdıkları oyuncular. */
export const HOCA = { hkal: 'Kaleciler', hstp: 'Stoperler', hbek: 'Sağ ve sol bekler', hort: 'Orta sahalar', hfor: 'Kanatlar ve santrforlar' };
/** Hocanın kendi mevkisindeki her oyuncuya eklediği güç. */
export const HOCA_GUC = 1.5;
const YER_HOCA = { KL: 'hkal', STP: 'hstp', SĞB: 'hbek', SLB: 'hbek', DOS: 'hort', MO: 'hort', OK: 'hort', SĞK: 'hfor', SLK: 'hfor', SNT: 'hfor' };
/** Oyuncuyu hangi hoca çalıştırır? Asıl mevkisi belli değilse harfine bakılır. */
export const hocaGrubu = (o) => YER_HOCA[o.yer?.split(' ')[0]] ?? { K: 'hkal', D: 'hstp', DO: 'hstp', DF: 'hbek', O: 'hort', OF: 'hfor', F: 'hfor' }[o.mv];
export const STAD_ADIM = ['Yeni tribün katı', 'Kapanan çatı ve ses kubbesi', 'Şampiyonlar stadyumu'];
export const SAHA_ADIM = ['Yeni çim ve ışıklar', 'Kondisyon salonu', 'Performans merkezi'];
/** Her stadyum basamağının tribün baskısına eklediği. */
export const STAD_BASKI = [0.08, 0.12, 0.2];
/** Her antrenman sahası basamağı çalışmanın etkisini bu oranda, kondisyonu bu kadar artırır. */
export const SAHA_ETKI = 0.3;
export const STAT_ADIM = ['Yeni ses sistemi', 'Tribün çatısı', 'Taraftar terası', 'Dev ekran ve ışıklar', 'Sahaya yakın kale arkası'];
/** Baskı ekleri; tribün baskısı 0–1 ölçeğindedir, harcamayla en çok BASKI_TAVAN olur. */
export const ATES_BASKI = 0.2;
export const STAT_BASKI = 0.06;
const MOT_BASKI = 0.35;
export const BASKI_TAVAN = 1.4;
const SONME = 0.85; // motivasyonun fazlası her maç gününde bu oranda kalır
const ILK = () => ({ mot: 50, stat: 0, ates: 0, prim: 0, gun: {} });
export const destegi = (s, k) => s.destek?.[k] ?? ILK();
/** Bu harcama neden olmaz? Olursa null. oy: oyuncuya yapılanlarda oyuncunun sırası. */
export function harcaEngel(s, k, t, n, oy) {
  if (!Object.hasOwn(HARCA, t) || !fiyatlari(s, k, t).includes(n)) return 'Bilinmeyen harcama.'; if (t === 'birey' || t === 'bireyb') return bireyEngel(s, k, oy, t); if (t === 'rehab') return rehabEngel(s, k, oy) ?? (fiyatlari(s, k, t)[kisalan(s.durum[k][oy].sakat) - 1] === n ? null : 'Fiyat bu sakatlığa uymuyor.');
  const d = destegi(s, k); if (Object.hasOwn(ORANLI, t)) t = ORANLI[t];
  if (t === 'stadb') { if (!ikiStad(s)) return 'Bilinmeyen harcama.'; if (!d.gun.stad) return 'Önce bugünkü ilk basamak yapılır.'; if (d.gun.stadb) return 'Bugün iki basamak yükselttin; yenisi yarın.'; const i = d.stad ?? 0; if (i >= HARCA.stad.fiyat.length) return 'Stadyumun son basamakta.'; return HARCA.stad.fiyat[i] === n ? null : 'Önce sıradaki basamak yapılır.'; }
  if (GRUPLU.has(t)) {
    const i = grupSeviyesi(s, k, t[2]); if (t[0] === 'p') return !i ? 'Önce bu grubu kur.' : d.gun[t] ? 'Bugün pankart açtı; yenisi yarın.' : null;
    if (i >= GRUP_ADIM.length) return 'Grup son basamakta.'; if (d.gun[t]) return 'Bugün bir basamak güçlendi; yenisi yarın.'; return HARCA[t].fiyat[i] === n ? null : 'Önce sıradaki basamak yapılır.';
  }
  if (Object.hasOwn(HOCA, t)) return d.hoca?.[t] ? 'Hocan sezon sonuna kadar takımda.' : null;
  if (t === 'stad' || t === 'saha') { const i = d[t] ?? 0; if (i >= HARCA[t].fiyat.length) return `${t === 'stad' ? 'Stadyumun' : 'Antrenman sahan'} son basamakta.`; if (d.gun[t]) return 'Bugün bir basamak yükselttin; yenisi yarın.'; return HARCA[t].fiyat[i] === n ? null : 'Önce sıradaki basamak yapılır.'; }
  if (t === 'kprim' && d.kprim) return 'Prim verildi; sıradaki maçı bekliyor.';
  if (t === 'stat' && d.stat >= HARCA.stat.fiyat.length) return 'Stadın son basamakta.'; if (t === 'ates' && d.ates) return 'Tribün hazır; sıradaki iç saha maçını bekliyor.'; if (t === 'prim' && d.prim) return 'Prim verildi; sıradaki maçı bekliyor.'; if (d.gun[t]) return t === 'stat' ? 'Bugün bir basamak yükselttin; yenisi yarın.' : 'Bugün yaptın; yarın yeniden yapabilirsin.';
  if (t === 'stat' && HARCA.stat.fiyat[d.stat] !== n) return 'Önce sıradaki basamak yapılır.'; return null;
}
export function harcaUygula(s, k, { t, n, i: oy }) {
  const e = harcaEngel(s, k, t, n, oy); if (e) return e; const d = (s.destek ??= {})[k] ??= ILK(); const i = fiyatlari(s, k, t).indexOf(n); (s.harcanan ??= []).push([k, t, n]); t = ORANLI[t] ?? t; d.gun[t] = 1; if (OYUNCULU.has(t)) { bireyUygula(s, k, t, oy, d); return null; }
  if (t === 'bilet') d.bil = i + 1; if (HARCA[t].mot) d.mot = Math.min(100, d.mot + HARCA[t].mot[i]); if (t === 'ates') d.ates = 1; if (t === 'prim') d.prim = HARCA.prim.moral[i]; if (t === 'stat') d.stat++; if (t === 'kprim') d.kprim = HARCA.kprim.moral[i]; if (t === 'stad' || t === 'saha') d[t] = (d[t] ?? 0) + 1; if (t === 'stadb') d.stad = (d.stad ?? 0) + 1; if (GRUPLU.has(t) && t[0] === 't') (d.tg ??= {})[t[2]] = grupSeviyesi(s, k, t[2]) + 1; if (Object.hasOwn(HOCA, t)) (d.hoca ??= {})[t] = 1; return null;
}
/** Grubun basamağı, 0–4. */
export const grupSeviyesi = (s, k, h) => s.destek?.[k]?.tg?.[h] ?? 0;
const grupTopla = (d, l) => Object.values(d?.tg ?? {}).reduce((t, n) => t + l.slice(0, n).reduce((a, b) => a + b, 0), 0);
/** Harcamaların iç sahada tribün baskısına eklediği. */
export const baskiEki = (s, k) => { const d = s.destek?.[k]; return d ? (MOT_BASKI * (d.mot - 50)) / 50 + STAT_BASKI * d.stat + ATES_BASKI * d.ates + STAD_BASKI.slice(0, d.stad ?? 0).reduce((a, b) => a + b, 0) + grupTopla(d, GRUP_EV) : 0; };
/** Deplasmana giden grupların ev sahibinin baskısından eksilttiği. */
export const grupDeplasman = (s, k) => grupTopla(s.destek?.[k], GRUP_DEP);
export const baskiTopla = (taban, ek) => (ek ? kis(taban + ek, 0, BASKI_TAVAN) : taban);
export const primMorali = (s, k) => (s.destek?.[k]?.prim ?? 0) + (s.destek?.[k]?.kprim ?? 0);
export const statBasamagi = (s, k) => s.destek?.[k]?.stad ?? 0;
export const sahaBasamagi = (s, k) => s.destek?.[k]?.saha ?? 0;
/** Kulübün hocasının bu oyuncuya eklediği güç. */
export const hocaGucu = (s, k, o, guc = HOCA_GUC) => (s.destek?.[k]?.hoca?.[hocaGrubu(o)] ? guc : 0);
/** Çalışmanın o maçtaki etkisi, antrenman sahasının basamağıyla büyür. */
export function sahaliCalisma(s, k, x) { const n = sahaBasamagi(s, k); if (!n) return x; const c = 1 + SAHA_ETKI * n; return { ...x, huc: x.huc * c, sav: x.sav * c, orta: x.orta * c }; }
/** Primi alınan maç oynandı: tarafsız sahadaki maç için, tribün ateşlemesi durur. */
export function primBitti(s, k) { const x = s.destek?.[k]; if (x) { x.prim = 0; if (x.kprim) x.kprim = 0; } }
/** Maç günü bitti: kullanılan prim ve ateşleme düşer, motivasyon söner, günlük haklar yenilenir. l: [[e, d]], tarafsiz: ev sahibi yok. */
export function destekGunu(s, l, tarafsiz = false) {
  if (!s.destek) return; for (const [e, d] of l) { for (const k of [e, d]) if (s.destek[k]?.kprim) s.destek[k].kprim = 0; if (s.destek[e]) { s.destek[e].prim = 0; if (!tarafsiz) s.destek[e].ates = 0; } if (s.destek[d]) s.destek[d].prim = 0; }
  for (const x of Object.values(s.destek)) { x.mot = Math.round((50 + (x.mot - 50) * SONME) * 10) / 10; x.gun = {}; delete x.bil; }
}
