// Garaj — bütün oyunların sıralaması (saf). Masalar, uçuşlar ve rekorlar kendi kayıtlarından, oda oyunları oyunsonu kaydından hesaplanır; hiçbiri silinmez.
import { bitenOyunlar, uyeOzeti } from './istatistik-mantik.js';
import { oduller } from './turnuva-mantik.js';
import { oturanlar, KMASA } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI } from '../masa/masa-mantik.js';
import { kotuMu } from '../oyunlar/sucortagi/oyun.js';

/** Yüzde ve ortalama bu kadar oyundan sonra sıralamaya girer: tek oyunla birinci olunmasın. */
export const EN_AZ_OYUN = 3;
/** Tek kişilik oyunlar: sayfa adı, puanın veritabanındaki adı. */
export const TEKLER = [['cepbalik', 'balik', 'Cep Balığı'], ['kacaklastik', 'kacak', 'Kaçak Puf'], ['ucankafa', 'ucus', 'Uçan Kafa'], ['sapan', 'sapan', 'Yastık Sapanı'], ['parca', 'parca', 'Garajı Döşe'], ['teker', 'teker', 'Koliye Düşür']];
const ODALAR = [['sucortagi', 'Suç Ortağı'], ['kimfarkli', 'Kim Farklı?'], ['ajansensin', 'Ajan Sensin'], ['kapis', 'Kapış!'], ['kacak', 'Kaçak Puf Yarışı'], ['kafatopu', 'Kafa Topu'], ['dovus', 'Garaj Dövüşü']];
const UCUSLAR = [['gece', 'gp', 'Gece Postası'], ['irtifa', 'yi', 'Yüksek İrtifa']]; const PARKURLAR = [[800, 'Kısa parkur'], [1500, 'Orta parkur'], [2500, 'Uzun parkur']];

/** Sıralamadaki oyunun adı. */
export const siraOyunAdi = (id) => [...ODALAR, ...UCUSLAR.map(([i, , a]) => [i, a]), ...TEKLER.map(([i, , a]) => [i, a])].find(([i]) => i === id)?.[1] ?? MASA_OYUNLARI[id]?.ad ?? KMASA[id]?.ad ?? id;
/** [[üye, değer]] → [{u, v, sira}]. Eşit değer aynı sırayı paylaşır, sonraki sıra atlanır. artan: küçük olan önde (süre). */
export function sirala(l, { artan = false } = {}) {
  const s = l.filter(([, v]) => Number.isFinite(v)).sort((a, b) => (artan ? a[1] - b[1] : b[1] - a[1]) || (a[0] < b[0] ? -1 : 1)); let sira = 0;
  return s.map(([u, v], i) => { if (!i || v !== s[i - 1][1]) sira = i + 1; return { u, v, sira }; });
}
/** Oda oyunlarının kalıcı kayıtları istatistik biçiminde: {id: {o, z, k: {üye: {g}}}} → [{id, oyun, z, kim, kazanan}] */
export const odaMaclari = (sonuc) => Object.entries(sonuc ?? {}).filter(([, x]) => x?.k && x.o).map(([id, x]) => { const kim = Object.keys(x.k); return { id, oyun: x.o, z: x.z, kim, kazanan: kim.filter((u) => x.k[u].g === 1) }; });

const enIyi = (h, u, v, kucuk) => { if (Number.isFinite(v) && (h[u] === undefined || (kucuk ? v < h[u] : v > h[u]))) h[u] = v; }; const topla = (h, u, n) => { h[u] = (h[u] ?? 0) + n; };
/** Salon masalarının coin sonucu, oyun oyun: {oyun: {üye: net}}. Turnuva maçı ve coini geçersiz masa sayılmaz. */
function masaCoin(d) {
  const o = {}; const gecerli = d.defter?.masa ?? {};
  for (const [id, m] of Object.entries(d.masalar ?? {})) { if (!m.sonuc || !m.katilim || m.tur || !(m.bahis > 0) || !gecerli[id]) continue; const h = o[m.oyun] ??= {}; for (const u of [m.kurucu, m.katilim.uye]) topla(h, u, m.sonuc.kazanan === 'berabere' ? 0 : m.sonuc.kazanan === u ? m.bahis : -m.bahis); }
  for (const [id, m] of Object.entries(d.kmasalar ?? {})) {
    if (!m.sonuc || !m.basla || m.tur || !(m.bahis > 0) || !gecerli[id]) continue; const kim = oturanlar(m).map((x) => x.u); const pay = m.sonuc.pay ?? {}; if (kim.reduce((t, u) => t + (pay[u] ?? 0), 0) !== kim.length * m.bahis) continue;
    const h = o[m.oyun] ??= {}; for (const u of kim) topla(h, u, (pay[u] ?? 0) - m.bahis);
  }
  return o;
}

/**
 * d: coinVerisi() alanları + skor {oyun: {üye: {p, z}}}, tekil {oyun: {üye: {n, t}}}, sonuc (oyunsonu).
 * → [{id, ad, tur: 'genel' | 'oda' | 'salon' | 'ucus' | 'tek', olcutler: [{id, ad, bicim, liste: [{u, v, sira}]}]}]; kaydı olmayan ölçüt ve oyun çıkmaz.
 */
export function siralamaBolumleri(d) {
  const uyeler = d.uyeler ?? {}; const kim = Object.keys(uyeler); const bolumler = [];
  const olc = (id, ad, bicim, h, sec) => ({ id, ad, bicim, liste: sirala((Array.isArray(h) ? h : Object.entries(h)).filter(([u]) => uyeler[u]), sec) }); const arti = (l) => l.filter(([, v]) => v > 0);
  const ekle = (id, ad, tur, olcutler) => { const l = olcutler.filter((o) => o.liste.length); if (l.length) bolumler.push({ id, ad, tur, olcutler: l }); };
  const ozetler = (l) => kim.map((u) => [u, uyeOzeti(l, u)]).filter(([, x]) => x.o); const karar = (x) => x.k + x.y + x.b;
  const macOlcut = (l, enAz = EN_AZ_OYUN) => { const o = ozetler(l); return [olc('galibiyet', 'Galibiyet', 'sayi', arti(o.map(([u, x]) => [u, x.k]))), olc('yuzde', 'Kazanma yüzdesi', 'yuzde', o.filter(([, x]) => karar(x) >= enAz).map(([u, x]) => [u, Math.round((x.k / karar(x)) * 100)])), olc('seri', 'En uzun seri', 'seri', o.filter(([, x]) => x.enSeri > 1).map(([u, x]) => [u, x.enSeri])), olc('oynanan', 'Oynanan oyun', 'oyun', o.map(([u, x]) => [u, x.o]))]; };
  const salon = bitenOyunlar(d.masalar, d.kmasalar); const oda = odaMaclari(d.sonuc); const hepsi = [...salon, ...oda].sort((a, b) => b.z - a.z); const coin = masaCoin(d);

  // Genel
  const kupa = {}; for (const o of oduller(d.turnuva, d.masalar, d.kmasalar, d.simdi ?? 0)) topla(kupa, o.u, 1); const tutan = {}; const kar = {};
  for (const h of Object.values(d.defter?.kupon ?? {})) for (const [u, l] of Object.entries(h)) for (const k of l) { if (k.durum === 'tuttu') topla(tutan, u, 1); if (k.durum === 'tuttu' || k.durum === 'yatti') topla(kar, u, (k.odenen ?? 0) - k.yatir); }
  const giris = Object.entries(d.defter?.seri ?? {}).map(([u, s]) => [u, Math.max(0, ...s.gunler.map((g) => g.seri))]); const [galibiyet, yuzde, seri, oynanan] = macOlcut(hepsi, 5);
  const kayitli = hepsi.length || Object.keys(d.gunluk ?? {}).length || Object.keys(d.defter?.kasa ?? {}).length;
  ekle('genel', 'Genel', 'genel', [galibiyet, yuzde, seri, oynanan, olc('kupa', 'Turnuva kupası', 'kupa', kupa), olc('coin', 'Sevap Coin', 'coin', kayitli && d.defter?.uye ? kim.map((u) => [u, d.defter.uye(u).bakiye]) : []), olc('kupon', 'Tutan kupon', 'sayi', tutan), olc('kuponnet', 'Kupon kazancı', 'net', kar), olc('giris', 'Üst üste giriş', 'gun', giris.filter(([, v]) => v > 1))]);

  // Oda oyunları
  for (const [id, ad] of ODALAR) {
    const l = oda.filter((x) => x.oyun === id); if (!l.length) continue; const ek = []; const kayit = Object.values(d.sonuc).filter((x) => x.o === id);
    if (id === 'kapis') { const en = {}; for (const x of kayit) for (const [u, k] of Object.entries(x.k)) enIyi(en, u, k.p); ek.push(olc('puan', 'En güçlü takım', 'puan', en)); } else if (id === 'kacak') for (const [m, y] of PARKURLAR) { const en = {}; for (const x of kayit) if (x.m === m) for (const [u, k] of Object.entries(x.k)) enIyi(en, u, k.p, true); ek.push(olc(`sure${m}`, `${y} süresi`, 'sure', en, { artan: true })); } else if (id === 'kafatopu') { const gol = {}; for (const x of kayit) for (const [u, k] of Object.entries(x.k)) topla(gol, u, k.p ?? 0); ek.push(olc('gol', 'Attığı gol', 'gol', arti(Object.entries(gol)))); } else if (id === 'dovus') { const raund = {}; for (const x of kayit) for (const [u, k] of Object.entries(x.k)) topla(raund, u, k.p ?? 0); ek.push(olc('raund', 'Aldığı raund', 'raund', arti(Object.entries(raund)))); } else { const kotu = {}; const iyi = {}; for (const x of kayit) for (const [u, k] of Object.entries(x.k)) if (k.g) topla(k.r ? kotu : iyi, u, 1); ek.push(olc('kotu', id === 'sucortagi' ? 'Suçluyken galibiyet' : id === 'ajansensin' ? 'Ajanken galibiyet' : 'Imposterken galibiyet', 'sayi', kotu), olc('masum', 'Masumken galibiyet', 'sayi', iyi)); }
    ekle(id, ad, 'oda', [...macOlcut(l), ...ek]);
  }
  // Salon
  for (const [id, o] of [...Object.entries(MASA_OYUNLARI), ...Object.entries(KMASA)]) { const l = salon.filter((x) => x.oyun === id); if (l.length) ekle(id, o.ad, 'salon', [...macOlcut(l), olc('coin', 'Coin kazancı', 'net', coin[id] ?? {})]); }
  // Uçuşlar
  for (const [id, o, ad] of UCUSLAR) {
    const net = {}; const carpan = {}; const buyuk = {}; const n = {};
    for (const [u, l] of Object.entries(d.defter?.kasa ?? {})) for (const x of Object.values(l)) { if (x.o !== o || !x.bitti || !(x.bahis > 0)) continue; topla(n, u, 1); topla(net, u, x.odeme - x.bahis); if (x.odeme > 0) { enIyi(carpan, u, Math.round((x.odeme / x.bahis) * 100) / 100); enIyi(buyuk, u, x.odeme - x.bahis); } }
    ekle(id, ad, 'ucus', [olc('net', 'Net kazanç', 'net', net), olc('carpan', 'En yüksek çarpan', 'carpan', carpan), olc('buyuk', 'Tek uçuşta kazanç', 'net', buyuk), olc('oynanan', 'Uçuş sayısı', 'ucus', n)]);
  }
  // Tek kişilik
  for (const [id, yol, ad] of TEKLER) { const t = Object.entries(d.tekil?.[yol] ?? {}).filter(([, x]) => x?.n > 0); ekle(id, ad, 'tek', [olc('rekor', 'Rekor', 'puan', Object.entries(d.skor?.[yol] ?? {}).filter(([, x]) => x?.p > 0).map(([u, x]) => [u, x.p])), olc('oynanan', 'Oynanan oyun', 'oyun', t.map(([u, x]) => [u, x.n])), olc('toplam', 'Toplam puan', 'puan', t.map(([u, x]) => [u, x.t])), olc('ortalama', 'Ortalama puan', 'puan', t.filter(([, x]) => x.n >= EN_AZ_OYUN).map(([u, x]) => [u, Math.round(x.t / x.n)]))]); }
  return bolumler;
}
/** Garaj Ligi'nde takım seçme puanı: her oyunda birinciden onuncuya. */
export const LIG_PUAN = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
/** Bir oyun ancak bu kadar üye oynayınca puan verir: tek başına oynayan birinci sayılmasın. */
export const EN_AZ_KISI = 3;
/** Oyun takım seçme puanına sayılır mı? Uçuşlar şansa dayanır, sayılmaz; kimsenin kazanmadığı oyun da puan vermez. */
export const sayilirMi = (b) => b.tur !== 'genel' && b.tur !== 'ucus' && ['galibiyet', 'rekor'].includes(b.olcutler[0].id) && Math.max(...b.olcutler.map((o) => o.liste.length)) >= EN_AZ_KISI;
const oyunPuani = (b, sira) => (sayilirMi(b) ? LIG_PUAN[sira - 1] ?? 0 : 0);
/** Takım seçme sırası: her oyunun ilk ölçütündeki yere göre puan. Eşitlikte birinciliği, sonra galibiyeti, en son oyunu çok olan öne geçer. uyeler verilirse puansızlar da sonda yer alır. Sıralama sayfası da Garaj Ligi de bunu kullanır. [{u, puan, altin, gumus, bronz, g, o, sira}] */
export function ligSirasi(bolumler, uyeler = []) {
  const m = {}; const kisi = (u) => m[u] ??= { u, puan: 0, altin: 0, gumus: 0, bronz: 0 }; uyeler.forEach(kisi); const genel = bolumler.find((b) => b.tur === 'genel'); const al = (id, u) => genel?.olcutler.find((o) => o.id === id)?.liste.find((x) => x.u === u)?.v ?? 0;
  for (const b of bolumler.filter(sayilirMi)) for (const x of b.olcutler[0].liste) { const k = kisi(x.u); k.puan += oyunPuani(b, x.sira); if (x.sira <= 3) k[['altin', 'gumus', 'bronz'][x.sira - 1]]++; }
  const SIRA = ['puan', 'altin', 'g', 'o']; const fark = (a, b) => SIRA.reduce((f, k) => f || b[k] - a[k], 0);
  const l = Object.values(m).map((x) => ({ ...x, g: al('galibiyet', x.u), o: al('oynanan', x.u) })).sort((a, b) => fark(a, b) || (a.u < b.u ? -1 : 1)); let sira = 0;
  return l.map((x, i) => { if (!i || fark(l[i - 1], x)) sira = i + 1; return { ...x, sira }; });
}
/** Üyenin her oyundaki yeri: [{id, ad, tur, sira, kisi, olcut, v, bicim, puan}]; iyi sıradan kötüye. */
export const kisiKarnesi = (bolumler, u) => bolumler.filter((b) => b.tur !== 'genel').flatMap((b) => { const o = b.olcutler[0]; const x = o.liste.find((y) => y.u === u); return x ? [{ id: b.id, ad: b.ad, tur: b.tur, sira: x.sira, kisi: o.liste.length, olcut: o.ad, v: x.v, bicim: o.bicim, puan: oyunPuani(b, x.sira) }] : []; }).sort((a, b) => a.sira - b.sira || b.kisi - a.kisi);

// ---------- Oda oyunu bitince yazılan kayıtlar. g: kazandı mı, r: kötü roldeydi mi, p: puan ya da süre ----------
const rolluKayit = (a, o, yazan, kotu) => ({ o, y: yazan, k: Object.fromEntries(Object.entries(a.sonuc.roller).map(([u, x]) => { const r = kotu(x) ? 1 : 0; return [u, { g: (a.kazanan === 'masum') === !r ? 1 : 0, r }]; })) });
export const sucKaydi = (a, o, yazan) => rolluKayit(a, o, yazan, (x) => kotuMu(x.rol));
export const kelimeKaydi = (a, o, yazan) => rolluKayit(a, o, yazan, (x) => x.imposter);
export const kapisKaydi = (K, yazan) => ({ o: 'kapis', y: yazan, k: Object.fromEntries(K.sonuc.map((x) => [x.id, { g: K.kazananlar.includes(x.id) ? 1 : 0, p: Math.max(0, Math.round(x.toplam)) }])) });
/** Kafa Topu: kim [sol, sağ], galip üye kimliği ya da 'berabere', skor [sol, sağ]. p: attığı gol. */
export const kafaTopuKaydi = (kim, galip, skor, yazan) => ({ o: 'kafatopu', y: yazan, k: Object.fromEntries(kim.map((u, i) => [u, { g: u === galip ? 1 : 0, p: skor[i] }])) });
/** Garaj Dövüşü: kim [sol, sağ], galip üye kimliği, raund [sol, sağ]. p: aldığı raund. Berabere biten ya da oynanamayan dövüş kayda girmez (null), kimseye galibiyet yazılmaz. */
export const dovusKaydi = (kim, galip, raund, yazan) => (kim.includes(galip) ? { o: 'dovus', y: yazan, k: Object.fromEntries(kim.map((u, i) => [u, { g: u === galip ? 1 : 0, p: raund[i] }])) } : null);
/** l: siralama() çıktısı. Kimse varamadıysa kazanan yoktur. */
export const yarisKaydi = (yaris, l, yazan) => ({ o: 'kacak', y: yazan, m: yaris.metre, k: Object.fromEntries(l.map((x, i) => [x.id, { g: !i && x.durum === 'bitti' ? 1 : 0, ...(x.durum === 'bitti' ? { p: Math.round(x.b) } : {}) }])) });
/** Genel tabloyu böler: kürsüdeki ilk üç, puanı olan ötekiler, puansızlar. varKursu: 3B kürsü çizilebiliyor mu; çizilemiyorsa liste baştan başlar. */
export function kursuAyir(l, varKursu) { const kursu = l.filter((x) => x.sira <= 3 && x.puan).slice(0, 3); return { kursu, liste: l.filter((x) => x.puan && !(varKursu && kursu.includes(x))), puansiz: l.filter((x) => !x.puan) }; }
