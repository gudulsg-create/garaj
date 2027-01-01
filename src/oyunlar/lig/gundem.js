// Garaj Ligi — ligin gündemi (saf): iki saatte bir sırası değişen, yalnız sezonun kendi kayıtlarından çıkan haberler.
import { KULUPLER, LIG_N } from './kadro.js';
import { puanDurumu, krallik, FIKSTUR, HAFTA } from './sezon.js';
import { kadrosu, deger } from './transfer.js';
import { stadKapasitesi } from './koreografi.js';
import { ekle } from './haber.js';

const ad = (k) => KULUPLER[k].ad; const ve = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}`); const mn = (x) => `${x.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} milyon €`;
const lig = () => Array.from({ length: LIG_N }, (_, k) => k); const sirali = (f) => lig().map((k) => ({ k, n: f(k) })).sort((a, b) => b.n - a.n || a.k - b.k);
/** Konular: her biri {baslik, ozet, govde, k} ya da null verir. */
const KONU = [
  (s, t) => { const l = [...t].sort((a, b) => b.a - a.a || a.k - b.k); return l[0].a ? { baslik: `Ligin en golcüsü ${ad(l[0].k)}`, ozet: `${ad(l[0].k)} ${l[0].o} maçta ${l[0].a} gol attı.`, govde: [`Arkasından gelenler: ${l.slice(1, 4).map((x) => `${ad(x.k)} (${x.a})`).join(', ')}.`], k: l[0].k } : null; },
  (s, t) => { const l = [...t].sort((a, b) => a.y - b.y || a.k - b.k); return { baslik: `En az gol yiyen takım ${ad(l[0].k)}`, ozet: `${ad(l[0].k)} ${l[0].o} maçta kalesinde yalnız ${l[0].y} gol gördü.`, govde: [`Sonraki sağlam savunmalar: ${l.slice(1, 4).map((x) => `${ad(x.k)} (${x.y})`).join(', ')}.`], k: l[0].k }; },
  (s, t) => { const p = (x) => x.form.slice(-5).reduce((a, f) => a + { G: 3, B: 1, M: 0 }[f], 0); const l = [...t].sort((a, b) => p(b) - p(a) || a.k - b.k); return { baslik: `Ligin en formda takımı ${ad(l[0].k)}`, ozet: `${ad(l[0].k)} son ${Math.min(5, l[0].o)} maçında ${p(l[0])} puan topladı.`, govde: [`Son maçlarda en az puan toplayan takım ${ad(l.at(-1).k)}, ${p(l.at(-1))} puan.`], k: l[0].k }; },
  (s) => { const l = krallik(s, 'asist'); if (l.length < 3) return null; const o = KULUPLER[l[0].k].oyuncular[l[0].i]; return { baslik: `Asist listesinin başında ${o.ad} var`, ozet: `${o.ad} (${ad(l[0].k)}) ${l[0].n} gol pası verdi.`, govde: [`Takipçileri: ${l.slice(1, 4).map((x) => `${KULUPLER[x.k].oyuncular[x.i].ad} (${x.n})`).join(', ')}.`], k: l[0].k }; },
  (s) => { const l = sirali((k) => s.durum[k].filter((d) => !d.gitti && d.sakat > 0).length); return l[0].n ? { baslik: `En kalabalık revir ${ekle(ad(l[0].k), 'de')}`, ozet: `${ekle(ad(l[0].k), 'de')} ${l[0].n} oyuncu sakat.`, govde: [`Ligde toplam ${l.reduce((a, x) => a + x.n, 0)} oyuncu sakatlığı nedeniyle oynayamıyor.`], k: l[0].k } : null; },
  (s) => { const l = sirali((k) => kadrosu(k).reduce((a, o) => a + deger(o), 0)); return { baslik: `En değerli kadro ${ekle(ad(l[0].k), 'de')}`, ozet: `${ekle(ad(l[0].k), 'in')} kadro değeri ${mn(l[0].n)}.`, govde: [`Arkasından ${ve(l.slice(1, 3).map((x) => `${ad(x.k)} (${mn(x.n)})`))} geliyor.`], k: l[0].k }; },
  (s) => { const l = sirali((k) => stadKapasitesi(s, k)); return { baslik: `Ligin en büyük tribünü ${ekle(ad(l[0].k), 'de')}`, ozet: `${ekle(ad(l[0].k), 'in')} statı ${l[0].n.toLocaleString('tr-TR')} kişilik.`, govde: [`Sonraki büyük statlar: ${l.slice(1, 4).map((x) => `${ad(x.k)} (${x.n.toLocaleString('tr-TR')})`).join(', ')}.`], k: l[0].k }; },
  (s, t) => { if (s.hafta >= HAFTA) return null; const yer = (k) => t.findIndex((x) => x.k === k) + 1; const m = [...FIKSTUR[s.hafta]].sort((a, b) => yer(a.e) + yer(a.d) - yer(b.e) - yer(b.d))[0]; return { baslik: `${s.hafta + 1}. haftanın maçı: ${ad(m.e)} - ${ad(m.d)}`, ozet: `Sıralamada ${yer(m.e)}. olan ${ad(m.e)}, ${yer(m.d)}. sıradaki ${ekle(ad(m.d), 'i')} ağırlıyor.`, govde: [`${ekle(ad(m.e), 'in')} ${t[yer(m.e) - 1].p}, ${ekle(ad(m.d), 'in')} ${t[yer(m.d) - 1].p} puanı var.`], k: m.e, k2: m.d }; },
  (s) => { const l = sirali((k) => s.durum[k].reduce((a, d) => a + (d.gitti ? 0 : d.sari ?? 0), 0)); return l[0].n ? { baslik: `En çok sarı kart ${ekle(ad(l[0].k), 'de')}`, ozet: `${ad(l[0].k)} oyuncularının toplam ${l[0].n} sarı kartı var.`, govde: [`En az sarı kart gören takım ${ad(l.at(-1).k)} (${l.at(-1).n}).`], k: l[0].k } : null; },
];
/** dilim: iki saatlik dilimin sırası; null ise gündem yok. Her dilimde iki konu, birer adım kayar. */
export function gundemHaberleri(s, dilim) {
  if (!Number.isInteger(dilim) || !s.sonuc.length) return []; const t = puanDurumu(s.sonuc); const l = KONU.map((f) => f(s, t)).filter(Boolean); const bit = (dilim * 2) % 24; const n = l.length; return [0, Math.floor(n / 2)].map((i) => ({ etiket: `Gündem ${String(bit).padStart(2, '0')}.00`, bolum: 'lig', ...l[(dilim + i) % n] }));
}
