// Garaj Ligi — Sevap Coin'le taraftar, prim ve stat (saf). Harcama yalnız yapıldığı günden sonraki maçları etkiler; hiç harcama yoksa sezon birebir eskisi gibidir.
import { kis } from './ortak.js';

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
};
/** Bugün satın alınabilenler. */
export const SATILAN = Object.keys(HARCA).filter((t) => t !== 'prim' && t !== 'stat');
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
/** Bu harcama neden olmaz? Olursa null. */
export function harcaEngel(s, k, t, n) {
  if (!Object.hasOwn(HARCA, t) || !HARCA[t].fiyat.includes(n)) return 'Bilinmeyen harcama.'; const d = destegi(s, k);
  if (Object.hasOwn(HOCA, t)) return d.hoca?.[t] ? 'Hocan sezon sonuna kadar takımda.' : null;
  if (t === 'stad' || t === 'saha') { const i = d[t] ?? 0; if (i >= HARCA[t].fiyat.length) return `${t === 'stad' ? 'Stadyumun' : 'Antrenman sahan'} son basamakta.`; if (d.gun[t]) return 'Bugün bir basamak yükselttin; yenisi yarın.'; return HARCA[t].fiyat[i] === n ? null : 'Önce sıradaki basamak yapılır.'; }
  if (t === 'kprim' && d.kprim) return 'Prim verildi; sıradaki maçı bekliyor.';
  if (t === 'stat' && d.stat >= HARCA.stat.fiyat.length) return 'Stadın son basamakta.'; if (t === 'ates' && d.ates) return 'Tribün hazır; sıradaki iç saha maçını bekliyor.'; if (t === 'prim' && d.prim) return 'Prim verildi; sıradaki maçı bekliyor.'; if (d.gun[t]) return t === 'stat' ? 'Bugün bir basamak yükselttin; yenisi yarın.' : 'Bugün yaptın; yarın yeniden yapabilirsin.';
  if (t === 'stat' && HARCA.stat.fiyat[d.stat] !== n) return 'Önce sıradaki basamak yapılır.'; return null;
}
export function harcaUygula(s, k, { t, n }) {
  const e = harcaEngel(s, k, t, n); if (e) return e; const d = (s.destek ??= {})[k] ??= ILK(); const i = HARCA[t].fiyat.indexOf(n); d.gun[t] = 1; (s.harcanan ??= []).push([k, t, n]);
  if (HARCA[t].mot) d.mot = Math.min(100, d.mot + HARCA[t].mot[i]); if (t === 'ates') d.ates = 1; if (t === 'prim') d.prim = HARCA.prim.moral[i]; if (t === 'stat') d.stat++; if (t === 'kprim') d.kprim = HARCA.kprim.moral[i]; if (t === 'stad' || t === 'saha') d[t] = (d[t] ?? 0) + 1; if (Object.hasOwn(HOCA, t)) (d.hoca ??= {})[t] = 1; return null;
}
/** Harcamaların iç sahada tribün baskısına eklediği. */
export const baskiEki = (s, k) => { const d = s.destek?.[k]; return d ? (MOT_BASKI * (d.mot - 50)) / 50 + STAT_BASKI * d.stat + ATES_BASKI * d.ates + STAD_BASKI.slice(0, d.stad ?? 0).reduce((a, b) => a + b, 0) : 0; };
export const baskiTopla = (taban, ek) => (ek ? kis(taban + ek, 0, BASKI_TAVAN) : taban);
export const primMorali = (s, k) => (s.destek?.[k]?.prim ?? 0) + (s.destek?.[k]?.kprim ?? 0);
export const statBasamagi = (s, k) => s.destek?.[k]?.stad ?? 0;
export const sahaBasamagi = (s, k) => s.destek?.[k]?.saha ?? 0;
/** Kulübün hocasının bu oyuncuya eklediği güç. */
export const hocaGucu = (s, k, o, guc = HOCA_GUC) => (s.destek?.[k]?.hoca?.[hocaGrubu(o)] ? guc : 0);
/** Çalışmanın o maçtaki etkisi, antrenman sahasının basamağıyla büyür. */
export function sahaliCalisma(s, k, x) { const n = sahaBasamagi(s, k); if (!n) return x; const c = 1 + SAHA_ETKI * n; return { ...x, huc: x.huc * c, sav: x.sav * c, orta: x.orta * c }; }
/** Maç günü bitti: kullanılan prim ve ateşleme düşer, motivasyon söner, günlük haklar yenilenir. l: [[e, d]], tarafsiz: ev sahibi yok. */
export function destekGunu(s, l, tarafsiz = false) {
  if (!s.destek) return; for (const [e, d] of l) { for (const k of [e, d]) if (s.destek[k]?.kprim) s.destek[k].kprim = 0; if (s.destek[e]) { s.destek[e].prim = 0; if (!tarafsiz) s.destek[e].ates = 0; } if (s.destek[d]) s.destek[d].prim = 0; }
  for (const x of Object.values(s.destek)) { x.mot = Math.round((50 + (x.mot - 50) * SONME) * 10) / 10; x.gun = {}; }
}
