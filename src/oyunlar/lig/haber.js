// Garaj Ligi — maç sonrası haberler. Yalnız oyundaki sonuçlardan yazılır: aynı sezon her telefonda aynı haberi verir, kimsenin ağzından söz uydurulmaz.
import { cezaYaz } from './kis-kural.js';
import { KULUPLER, LIG_N, SERBEST } from './kadro.js';
import { puanDurumu, krallik, FIKSTUR, KULUP_BILGI, HAFTA, kupaSirasi } from './sezon.js';
import { tkTuru, tkMaclari, TK_FINAL } from './turkiye.js';
import { KUPA, KUPALAR, TK_TUR, KUPA_HAFTA, GECE_SAYISI, LIG_GECE, geceAdi, geceMaclari, kupaMaci, kupaYeri, ligTablo, kazanan } from './kupa.js';
import { kisaAd } from './anlatim.js';
import { tesisi } from './tesis.js';
import { karma } from './ortak.js';

/** Bültenin bölümleri, yayın sırasıyla. */
export const BOLUM = { mac: 'Maç', magazin: 'Magazin', transfer: 'Transfer', avrupa: 'Avrupa', lig: 'Lig' };
const KISALTMA = { FK: 'a', SK: 'a', SF: 'e', FC: 'e', JK: 'a', AŞ: 'e', PSV: 'e', SG: 'e', OFI: 'i' };
const RAKAM = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
/** Özel ada Türkçe ek: 'i' belirtme, 'e' yönelme, 'de' bulunma, 'den' ayrılma, 'in' tamlayan. */
export function ekle(ad, tur) {
  if (ad.endsWith('birliği')) return `${ad}’${{ i: 'ni', e: 'ne', de: 'nde', den: 'nden', in: 'nin' }[tur]}`;
  if (/(Stadyumu|Tesisleri|Sahaları|Kompleksi|sahası)$/.test(ad)) { const g = /[aıou][^aeıioöuü]*$/.test(ad) ? 'a' : 'e'; const d = { a: ad.endsWith('u') ? 'u' : 'ı', e: 'i' }[g]; return `${ad}’${{ i: `n${d}`, e: `n${g}`, de: `nd${g}`, den: `nd${g}n`, in: `n${d}n` }[tur]}`; }
  const son = ad.split(' ').at(-1).replace(/^\d*(\d)$/, (_, r) => RAKAM[r]); const k = KISALTMA[son]; const duz = son.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0301\u0300\u0302\u030c]/g, '').normalize('NFC').replace(/([^aeıioöuü])y$/, '$1i'); const unlu = k ?? [...duz].filter((c) => 'aeıioöuü'.includes(c)).at(-1) ?? 'e';
  const acik = !!k || 'aeıioöuü'.includes(duz.at(-1)); const kalin = 'aıou'.includes(unlu); const dar = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[unlu]; const gen = kalin ? 'a' : 'e'; const sert = !acik && 'fstkçşhpxc'.includes(duz.at(-1));
  return `${ad}’${{ i: `${acik ? 'y' : ''}${dar}`, e: `${acik ? 'y' : ''}${gen}`, de: `${sert ? 't' : 'd'}${gen}`, den: `${sert ? 't' : 'd'}${gen}n`, in: `${acik ? 'n' : ''}${dar}n` }[tur]}`;
}
const ve = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}`);
const golMu = (x) => x.tur === 'gol' || x.tur === 'penalti'; const dkYaz = (d) => (d > 90 ? `90+${d - 90}` : `${d}`); const ad = (k) => KULUPLER[k].ad; const oy = (k, i) => KULUPLER[k].oyuncular[i];
const skorYaz = ([e, d, x, y]) => `${ad(e)} ${x}-${y} ${ad(d)}`;

/** Golleri oyuncuya göre toplar: "Osimhen (12, 45), Sané (67 pen.)" */
function golcu(m, t) { const M = new Map(); for (const x of m.olay) if (x.t === t && golMu(x)) M.set(x.o, [...(M.get(x.o) ?? []), `${dkYaz(x.dk)}${x.tur === 'penalti' ? ' pen.' : ''}`]); return [...M].map(([o, l]) => ({ ad: kisaAd(oy([m.e, m.d][t], o).ad), n: l.length, yazi: `${kisaAd(oy([m.e, m.d][t], o).ad)} (${l.join(', ')})` })).sort((a, b) => b.n - a.n); }

function macHaberi(s, m, sec) {
  const t = m.e === s.kulup ? 0 : 1; const [K, R] = t ? [m.d, m.e] : [m.e, m.d]; const [a, y] = t ? [m.skor[1], m.skor[0]] : m.skor; const goller = m.olay.filter(golMu); const son = goller.at(-1); const biz = golcu(m, t); const onlar = golcu(m, 1 - t); const final = m.kupa && geceAdi(m.kupa, m.gece) === 'Final';
  let v = 0; let enGeri = 0; let enOnde = 0; for (const x of goller) { v += x.t === t ? 1 : -1; enGeri = Math.min(enGeri, v); enOnde = Math.max(enOnde, v); }
  const pen = m.pen ? kazanan([m.e, m.d, ...m.skor, ...m.pen]) === K : null; const gec = son && son.dk >= 85 && Math.abs(a - y) <= 1; const yildiz = biz[0];
  const baslik = pen !== null ? (pen ? `${ad(K)} penaltılarda güldü` : `${ad(K)} penaltılarda veda etti`)
    : final && a > y ? `Kupa ${ekle(ad(K), 'in')}!`
    : a > y ? (gec && son.t === t && a - y === 1 ? `${ekle(ad(K), 'i')} ${dkYaz(son.dk)}. dakikada ${kisaAd(oy(K, son.o).ad)} güldürdü` : enGeri < 0 ? `${ad(K)} geriden gelip kazandı` : yildiz?.n >= 3 ? `${kisaAd(yildiz.ad)} coştu, ${ad(K)} kazandı` : a - y >= 3 ? `${ad(K)}, ${ekle(ad(R), 'i')} ${a} golle geçti` : sec(t ? [`${ad(K)} deplasmandan galibiyetle döndü`, `${ad(K)} dışarıda da kazandı`] : [`${ad(K)} evinde hata yapmadı`, `${ad(K)}, ${ekle(ad(R), 'i')} boş gönderdi`]))
    : a === y ? (a === 0 ? `${ad(K)} ile ${ad(R)} golsüz berabere` : gec ? (son.t === t ? `${ekle(ad(K), 'e')} son anda bir puan` : `${ad(K)} galibiyeti son anda kaçırdı`) : enGeri < 0 && enOnde <= 0 ? `${ad(K)} geriden geldi, beraberliği aldı` : `${ad(K)} ile ${ad(R)} yenişemedi`)
    : gec && son.t !== t ? `${ad(K)} son dakikalarda yıkıldı` : y - a >= 3 ? `${ekle(ad(K), 'den')} ağır yenilgi` : enOnde > 0 ? `${ad(K)} öne geçti, sonunu getiremedi` : sec([`${ad(R)}, ${ekle(ad(K), 'i')} yendi`, `${ad(R)} engeli aşılamadı`]);
  const nerede = final ? 'Tarafsız sahadaki final' : `${ekle(tesisi(KULUPLER[m.e]).stat, 'de')} oynanan ${m.kupa ? `${KUPALAR[m.kupa].ad} ${geceAdi(m.kupa, m.gece).toLocaleLowerCase('tr')}` : `${m.h + 1}. hafta maçı`}`;
  const ozet = `${nerede}${m.kupa && !final && (m.kupa === 'tk' || m.gece >= LIG_GECE) ? ' maçı' : ''} ${skorYaz([m.e, m.d, ...m.skor])} bitti${m.pen ? `, penaltılar ${m.pen.join('-')}` : ''}.`;
  const g = []; if (biz.length || onlar.length) g.push([biz.length && `${ekle(ad(K), 'in')} ${biz.length + a > 2 ? 'golleri' : 'golü'}: ${biz.map((x) => x.yazi).join(', ')}.`, onlar.length && `${ad(R)} adına: ${onlar.map((x) => x.yazi).join(', ')}.`].filter(Boolean).join(' '));
  const top = t ? 100 - m.topa : m.topa; const [su, rs] = [m.sut[t], m.sut[1 - t]]; g.push(`${ad(K)} topa yüzde ${top} sahip oldu, ${su} şut çekti; bunların ${m.isabet[t]} tanesi kaleyi buldu. ${ad(R)} ${rs < su ? `${rs} şutta kaldı` : `${rs} şut çekti`}.${a <= y && su > rs + 5 ? ' Üstün oyun skora yansımadı.' : a > y && rs > su + 4 ? ' Az pozisyon, çok verim getirdi.' : ''}`);
  const atilan = m.olay.filter((x) => x.tur === 'ikinci' || x.tur === 'kirmizi'); if (atilan.length) g.push(`Hakem kırmızı kart gösterdi: ${atilan.map((x) => `${kisaAd(oy([m.e, m.d][x.t], x.o).ad)} (${ad([m.e, m.d][x.t])}, ${dkYaz(x.dk)}. dakika)`).join(', ')}.`);
  return { etiket: m.kupa ? KUPALAR[m.kupa].ad : 'Maç sonu', baslik, ozet, govde: g, k: K, k2: R, mac: true };
}

function haftaHaberi(s, L) {
  const l = L.filter(([e, d]) => e !== s.kulup && d !== s.kulup); const G = (k) => KULUP_BILGI[k].guc; const puanla = ([e, d, x, y]) => { const w = x > y ? e : y > x ? d : null; const z = w === e ? d : e; const f = w === null ? Math.abs(G(e) - G(d)) * 0.4 : Math.max(0, G(z) - G(w)); return f * 1.2 + Math.abs(x - y) * 2 + (x + y) * 0.5; };
  const m = [...l].sort((a, b) => puanla(b) - puanla(a))[0]; const [e, d, x, y] = m; const w = x > y ? e : y > x ? d : null; const z = w === e ? d : e; const gol = L.reduce((t, q) => t + q[2] + q[3], 0);
  const baslik = w === null ? `${ad(e)} ile ${ad(d)} puanları paylaştı` : G(z) - G(w) >= 4 ? `Haftanın sürprizi ${ekle(ad(w), 'den')}` : Math.abs(x - y) >= 4 ? [`${ad(w)} fark attı`, `${ad(w)} gol yağdırdı`, `${ekle(ad(w), 'den')} gol şov`][karma(`${s.tohum}|fark|${s.hafta}`) % 3] : Math.abs(x - y) === 3 ? [`${ad(w)} rahat kazandı`, `${ad(w)}, ${ekle(ad(z), 'e')} şans tanımadı`, `${ekle(ad(w), 'den')} üç farklı galibiyet`][karma(`${s.tohum}|fark|${s.hafta}`) % 3] : x + y >= 5 ? `${tesisi(KULUPLER[e]).stat} gole doydu` : `${ad(w)}, ${ekle(ad(z), 'i')} yendi`;
  return { etiket: 'Süper Lig', baslik, ozet: `${skorYaz(m)}. Haftanın dokuz maçında ${gol} gol atıldı.`, govde: [`Diğer sonuçlar: ${l.filter((q) => q !== m).map(skorYaz).join(', ')}.`], k: w ?? e };
}

function zirveHaberi(s) {
  const t = puanDurumu(s.sonuc); const o = puanDurumu(s.sonuc.slice(0, -1)); const [b, i2] = t; const yer = t.findIndex((x) => x.k === s.kulup); const eski = o.findIndex((x) => x.k === s.kulup); const yeni = s.sonuc.length > 1 && o[0].k !== b.k; const fark = b.p - i2.p;
  const ozet = `${ad(b.k)} ${b.p} puanla ilk sırada, ${ad(i2.k)} ${fark ? `${fark} puan geride` : 'averajla ikinci'}.`; const hr = eski === yer || s.sonuc.length < 2 ? 'yerini korudu' : eski > yer ? `${eski - yer} sıra yükseldi` : `${yer - eski} sıra geriledi`; const h = KULUP_BILGI[s.kulup].hedef;
  return { etiket: 'Puan durumu', baslik: s.sonuc.length >= HAFTA ? `Şampiyon ${ad(b.k)}` : yeni ? `Liderlik el değiştirdi: ${ad(b.k)}` : fark >= 6 ? `${ad(b.k)} arayı açıyor` : `Zirvede ${ad(b.k)} var`, ozet, govde: [`${ad(s.kulup)} ${s.sonuc.length > 1 ? `bu hafta ${hr} ve ` : ''}${yer + 1}. sırada, ${t[yer].p} puanda. Hedef ${h === 1 ? 'şampiyonluk' : `ilk ${h}`}${s.sonuc.length < 6 ? '.' : yer < h ? '; takım şu an hedefin içinde.' : '; takım şu an hedefin gerisinde.'}`, `Son üç sıra: ${ve(t.slice(-3).map((x) => ad(x.k)))}.`], k: b.k };
}

function yildizHaberi(s) {
  const l = [...(s.onbir ?? [])].sort((a, b) => b[2] - a[2]); if (!l.length) return null; const [k, i, p] = l[0]; const bizim = l.filter((x) => x[0] === s.kulup); const d = s.durum[k][i];
  return { etiket: 'Haftanın 11’i', baslik: `Haftanın yıldızı ${oy(k, i).ad}`, ozet: `${ekle(ad(k), 'in')} oyuncusu haftayı ${p} puanla kapattı.`, govde: [`Ligde ${d.mac} maçta ${d.gol} golü ve ${d.asist} asisti var.`, bizim.length ? `${ekle(ad(s.kulup), 'den')} 11’e girenler: ${ve(bizim.map((x) => kisaAd(oy(x[0], x[1]).ad)))}.` : `Bu hafta 11’de ${ad(s.kulup)} oyuncusu yok.`], k };
}

function kadroHaberi(s) {
  const D = s.durum[s.kulup]; const l = (f) => D.flatMap((d, i) => (!d.gitti && f(d) ? [[kisaAd(oy(s.kulup, i).ad), d]] : [])); const sk = l((d) => d.sakat); const cz = l((d) => cezaYaz(d)); const sn = l((d) => d.sari % 4 === 3); const yor = l((d) => d.kond < 65); if (!sk.length && !cz.length) return null;
  return { etiket: 'Kadro', baslik: sk.length && cz.length ? `${ekle(ad(s.kulup), 'de')} ${sk.length + cz.length} eksik var` : sk.length ? (sk.length > 1 ? `${ekle(ad(s.kulup), 'in')} revirinde ${sk.length} isim` : `${ekle(ad(s.kulup), 'de')} ${sk[0][0]} sakat`) : `${ekle(ad(s.kulup), 'de')} ceza sıkıntısı`, ozet: [sk.length && `Sakatlar: ${sk.map(([a, d]) => `${a} (${d.sakat} maç)`).join(', ')}.`, cz.length && `Cezalılar: ${cz.map(([a, d]) => `${a} (${cezaYaz(d)})`).join(', ')}.`].filter(Boolean).join(' '), govde: [sn.length ? `Sarı kart sınırındakiler: ${ve(sn.map((x) => x[0]))}.` : 'Sarı kart sınırında oyuncu yok.', ...(yor.length ? [`Dinlenmeye ihtiyacı olanlar: ${ve(yor.map((x) => x[0]))}.`] : [])], k: s.kulup };
}

function transferHaberi(s) {
  const l = (s.tr ?? []).filter((x) => x[4] >= s.hafta - 1 && x[2] >= 0); if (!l.length) return null; const z = [...l].sort((a, b) => (b[5] ?? 0) - (a[5] ?? 0)); const [a, i, b, , , u] = z[0]; const mn = (x) => `${x.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} milyon €`; const isim = oy(a, i)?.ad; if (!isim) return null;
  return { etiket: 'Transfer', baslik: `${kisaAd(isim)} artık ${ekle(ad(b), 'de')}`, ozet: a === SERBEST ? `Boştaki ${isim}, açık artırmada ${mn(u)} veren ${ekle(ad(b), 'e')} imza attı.` : `${isim}, ${ekle(ad(a), 'den')} ${ekle(ad(b), 'e')} ${mn(u)} karşılığında geçti.`, govde: z.length > 1 ? [`Diğer transferler: ${z.slice(1, 6).map(([p, j, q, , , c]) => `${kisaAd(oy(p, j).ad)} (${ad(p)} → ${ad(q)}, ${mn(c)})`).join(', ')}.`] : [], k: b };
}

/** Sezonun transfer bilançosu: en çok harcayan kulüp ve en pahalı oyuncular. */
function bilancoHaberi(s) {
  const l = (s.tr ?? []).filter((x) => x[2] >= 0 && x[2] < LIG_N && x[5] > 0 && oy(x[0], x[1])); const M = new Map(); for (const x of l) { const y = M.get(x[2]) ?? { k: x[2], n: 0, kac: 0 }; y.n += x[5]; y.kac++; M.set(x[2], y); } const t = [...M.values()].sort((a, b) => b.n - a.n || a.k - b.k); if (t.length < 3) return null;
  const mn = (x) => `${x.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} milyon €`; const ben = M.get(s.kulup); return { etiket: 'Transfer', baslik: `Transferde en çok harcayan ${ad(t[0].k)}`, ozet: `${ad(t[0].k)} bu sezon ${t[0].kac} oyuncuya ${mn(t[0].n)} ödedi.`, govde: [`Ardından gelenler: ${t.slice(1, 4).map((x) => `${ad(x.k)} (${mn(x.n)})`).join(', ')}.`, `En pahalı transferler: ${[...l].sort((a, b) => b[5] - a[5]).slice(0, 3).map((x) => `${kisaAd(oy(x[0], x[1]).ad)} (${ad(x[2])}, ${mn(x[5])})`).join(', ')}.`, ...(ben && ben !== t[0] ? [`${ad(s.kulup)} bu sezon ${ben.kac} oyuncuya ${mn(ben.n)} harcadı.`] : [])], k: t[0].k };
}

function kralHaberi(s) { const l = krallik(s); if (s.sonuc.length < 4 || l.length < 3) return null; const [a, b] = l; const isim = (x) => oy(x.k, x.i).ad; return { etiket: 'Krallık', baslik: a.n === b.n ? 'Gol krallığında baş başa yarış' : `Krallıkta ${kisaAd(isim(a))} önde`, ozet: `${isim(a)} (${ad(a.k)}) ${a.n} golde.`, govde: [`Takipçileri: ${l.slice(1, 5).map((x) => `${kisaAd(isim(x))} (${ad(x.k)}, ${x.n})`).join(', ')}.`], k: a.k }; }

function antrenmanHaberi(s, menajer) {
  if (s.sonuc.length >= HAFTA && !kupaSirasi(s)) return null; const T = tesisi(KULUPLER[s.kulup]); const D = s.durum[s.kulup]; const on = s.on.filter((i) => i !== null); const kond = Math.round(on.reduce((a, i) => a + D[i].kond, 0) / Math.max(1, on.length)); const kg = kupaSirasi(s); const tur = kg ? tkTuru(s.kg) : -1; const tm = tkMaclari(s.tk, tur).find((x) => x.e === s.kulup || x.d === s.kulup); const km = kg ? kupaMaci(s.kupa, s.kulup, s.kg) ?? (tm ? { ...tm, c: 'tk' } : null) : null; const kgece = km?.c === 'tk' ? tur : s.kg; const m = km ?? (kg ? null : FIKSTUR[s.hafta].find((x) => x.e === s.kulup || x.d === s.kulup));
  const govde = [`İlk 11’in ortalama kondisyonu ${kond}. ${kond < 75 ? 'Yorgun oyuncuları dinlendirmek iyi gelebilir.' : 'Takım dinç görünüyor.'}`]; const yer = `Hazırlıklar ${ekle(T.tesis, 'de')} sürüyor.`;
  if (!m) return { etiket: 'Antrenman', baslik: `${ad(s.kulup)} kupa gecesini dinlenerek geçirecek`, ozet: yer, govde, k: s.kulup };
  const r = m.e === s.kulup ? m.d : m.e; const men = r < LIG_N ? menajer?.(r) : ''; if (!km && s.sonuc.length) { const t = puanDurumu(s.sonuc); const i = t.findIndex((x) => x.k === r); govde.unshift(`${ad(r)} ligde ${i + 1}. sırada, ${t[i].p} puanda.${men ? ` Takımı ${men} yönetiyor.` : ''}`); }
  return { etiket: 'Antrenman', baslik: `${ad(s.kulup)} ${ad(r)} maçına hazırlanıyor`, ozet: `${yer} ${km ? `${KUPALAR[km.c].ad} ${geceAdi(km.c, kgece).toLocaleLowerCase('tr')}` : `${s.hafta + 1}. hafta`}${km && geceAdi(km.c, kgece) === 'Final' ? ' tarafsız sahada' : `, ${tesisi(KULUPLER[m.e]).stat}`}.`, govde, k: s.kulup };
}

function kupaHaberi(s) {
  const gece = s.kg - 1; const l = Object.keys(KUPA).flatMap((c) => s.kupa[c].m[gece].filter(([e, d]) => (e < LIG_N) !== (d < LIG_N) || (e < LIG_N && d < LIG_N)).map((m) => ({ c, m }))).filter(({ m }) => m[0] !== s.kulup && m[1] !== s.kulup); const biz = l.map(({ c, m }) => ({ c, m, k: m[0] < LIG_N ? m[0] : m[1] }));
  if (!biz.length) return null; const kazandi = biz.filter(({ m, k }) => (gece >= LIG_GECE ? kazanan(m) === k : (m[0] === k ? m[2] - m[3] : m[3] - m[2]) > 0)); return { etiket: 'Avrupa', baslik: kazandi.length === biz.length ? `${ve(biz.map((x) => ad(x.k)))} kazandı` : kazandi.length ? `Avrupa’da gecenin ${kazandi.length > 1 ? 'kazananları' : 'kazananı'} ${ve(kazandi.map((x) => ad(x.k)))}` : 'Avrupa’da galibiyet çıkmadı', ozet: `${biz.map(({ c, m }) => `${skorYaz(m)}${m.length > 4 ? ` (pen. ${m[4]}-${m[5]})` : ''}, ${KUPA[c].ad}`).join('; ')}.`, govde: [], k: (kazandi[0] ?? biz[0]).k };
}

/** Kupa gecesinde Avrupa kulüplerinin kendi arasındaki en farklı maç. */
function devlerHaberi(s) {
  const l = Object.keys(KUPA).flatMap((c) => s.kupa[c].m[s.kg - 1].filter(([e, d]) => e >= LIG_N && d >= LIG_N).map((m) => ({ c, m }))); if (!l.length) return null; const f = ({ m }) => Math.abs(m[2] - m[3]) * 10 + m[2] + m[3]; const z = [...l].sort((a, b) => f(b) - f(a)); const { c, m } = z[0]; const fark = Math.abs(m[2] - m[3]); const w = kazanan(m); const r = w === m[0] ? m[1] : m[0];
  const K = s.kupa[c]; const T = K.m.length <= LIG_GECE ? ligTablo(K) : null; return { etiket: KUPA[c].ad, baslik: fark >= 3 ? `Avrupa’da gecenin farkı: ${ad(w)}` : `${ad(w)}, ${ekle(ad(r), 'i')} geçti`, ozet: `${KUPA[c].ad} maçında sonuç: ${skorYaz(m)}${m.length > 4 ? ` (pen. ${m[4]}-${m[5]})` : ''}.`, govde: [...(z.length > 1 ? [`Gecenin diğer maçları: ${z.slice(1, 4).map((x) => skorYaz(x.m)).join(', ')}.`] : []), ...(T ? [`${KUPA[c].ad} zirvesi: ${T.slice(0, 3).map((x) => `${ad(x.k)} (${x.p} puan)`).join(', ')}.`] : [])], k: w };
}

/** Avrupa'da kalan Türk takımlarının sıradaki maçı ve yeri. */
function avrupaGundemi(s) {
  if (!s.kupa || s.kg >= GECE_SAYISI) return null; const l = Object.keys(KUPA).flatMap((c) => Object.values(s.kupa[c].yer).map((k) => { const y = kupaYeri(s.kupa[c], k); const m = y.elendi ? null : geceMaclari(s.kupa[c], s.kg).find((x) => x.e === k || x.d === k); return { c, k, y, m, p: ligTablo(s.kupa[c]).find((x) => x.k === k).p }; })).filter((x) => !x.y.elendi); if (!l.length) return null;
  const z = l.find((x) => x.m && x.k === s.kulup) ?? l.find((x) => x.m); const durum = l.map((x) => `${ad(x.k)} (${KUPA[x.c].ad}, ${s.kg ? `${x.y.sira}. sıra, ${x.p} puan` : 'ilk maçını bekliyor'})`).join(', '); const govde = [`Avrupa’da yoluna devam edenler: ${durum}.`]; if (!z) return { etiket: 'Avrupa', baslik: 'Avrupa’da sıradaki gece bekleniyor', ozet: `${ve(l.map((x) => ad(x.k)))} yoluna devam ediyor.`, govde, k: l[0].k };
  const ev = z.m.e === z.k; const r = ev ? z.m.d : z.m.e; const gun = geceAdi(z.c, s.kg); const baska = l.filter((x) => x.m && x !== z).map((x) => `${ad(x.m.e)} - ${ad(x.m.d)}`);
  return { etiket: 'Avrupa', baslik: `${ad(z.k)} için sıradaki rakip ${ad(r)}`, ozet: `${KUPA[z.c].ad} ${gun.toLocaleLowerCase('tr')} ${gun === 'Final' ? 'tarafsız sahada' : ev ? 'kendi evinde' : 'deplasmanda'}.`, govde: [...(baska.length ? [`Aynı gecenin diğer maçları: ${baska.join(', ')}.`] : []), ...govde], k: z.k };
}

/** Türkiye Kupası gecesi: öteki sonuçlar ve sıradaki turun kurası. */
function tkHaberi(s) {
  const tur = tkTuru(s.kg - 1); const l = s.tk?.m[tur]; if (!l) return null; const yaz = (m) => `${skorYaz(m)}${m.length > 4 ? ` (pen. ${m[4]}-${m[5]})` : ''}`; const w = l.map(kazanan); if (tur === TK_FINAL) return { etiket: 'Türkiye Kupası', baslik: `Türkiye Kupası ${ekle(ad(w[0]), 'in')}`, ozet: `Finalin sonucu: ${yaz(l[0])}.`, govde: [`${ad(w[0])} gelecek sezon Avrupa Ligi’ne katılma hakkı kazandı. Ligi ilk ikide bitirirse Şampiyonlar Ligi’nde oynar.`], k: w[0] };
  const G = (k) => KULUP_BILGI[k].guc; const s0 = l.map((m, i) => ({ m, w: w[i], z: w[i] === m[0] ? m[1] : m[0] })).sort((a, b) => G(b.z) - G(b.w) - G(a.z) + G(a.w))[0]; const kura = tkMaclari(s.tk, tur + 1).map(({ e, d }) => `${ad(e)} - ${ad(d)}`).join(', ');
  return { etiket: 'Türkiye Kupası', baslik: G(s0.z) - G(s0.w) >= 4 ? `Kupada sürpriz: ${ad(s0.w)}, ${ekle(ad(s0.z), 'i')} eledi` : `Kupada ${TK_TUR[tur + 1].toLocaleLowerCase('tr')} eşleşmeleri belli oldu`, ozet: `${l.map(yaz).join(', ')}.`, govde: [`${TK_TUR[tur + 1]} kurası: ${kura}.`], k: s0.w };
}

/** Son maç gününün haberleri, bölüm bölüm. magazin: magazin.js'in hazır haberleri. → [{etiket, bolum, baslik, ozet, govde: [], k, k2?, mac?}], ilki manşet. menajer(k): kulübü yöneten arkadaşın adı ya da ''. */
export function haberler(s, { menajer, magazin = [] } = {}) {
  if (!s || s.kulup < 0 || !s.sonuc.length) return []; const sec = (l) => l[karma(`${s.tohum}|haber|${s.hafta}|${s.kg}`) % l.length]; const kupaGecesi = s.kg > 0 && s.hafta === KUPA_HAFTA[s.kg - 1]; const m = s.sonMac; const benim = m && (kupaGecesi ? m.kupa && (m.kg ?? m.gece) === s.kg - 1 : !m.kupa && m.h === s.hafta - 1);
  const B = { mac: [benim ? macHaberi(s, m, sec) : null, benim && s.ilkMac ? macHaberi(s, s.ilkMac, sec) : null], magazin, transfer: [transferHaberi(s), bilancoHaberi(s)], avrupa: [...(kupaGecesi ? [kupaHaberi(s), devlerHaberi(s)] : []), avrupaGundemi(s)], lig: [...(kupaGecesi ? [tkHaberi(s)] : [haftaHaberi(s, s.sonuc.at(-1)), zirveHaberi(s), yildizHaberi(s)]), kadroHaberi(s), kupaGecesi ? null : kralHaberi(s), antrenmanHaberi(s, menajer)] };
  return Object.keys(BOLUM).flatMap((bolum) => B[bolum].filter(Boolean).map((x) => ({ ...x, bolum })));
}
