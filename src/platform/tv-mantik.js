// Garaj TV — akış kartları (saf): maç, rekor, turnuva ve lig kartları var olan kayıtlardan hesaplanır, ayrıca saklanmaz.
import { bitenOyunlar } from './istatistik-mantik.js';
import { odaMaclari, TEKLER } from './siralama-mantik.js';
import { oduller } from './turnuva-mantik.js';
import { ligSayaci } from './lig-sayac-mantik.js';
import { kapaliMasa } from './kapali-masa.js';
import { KMASA } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI } from '../masa/masa-mantik.js';
import { gunYazisi } from './onemli-gun.js';

const EN_COK = 60; const ARA = 2 * 3600_000; const LIG_GALIP = 3000; const KUPA_GALIP = [5000, 7000, 9000, 35_000]; // galibiyet ödülleri; kupa gecesinde 3.000 galibiyet değildir
/** Garaj Ligi'nin kupa geceleri (maç günü numarası). */
export const LIG_KUPA_GUN = [4, 8, 10, 13, 16, 19, 23, 25, 29, 33, 38, 41, 45];
const ODA = { hain: 'Sitede Hain Var', sucortagi: 'Suç Ortağı', kimfarkli: 'Kim Farklı?', ajansensin: 'Ajan Sensin', kapis: 'Kapış!', kacak: 'Kaçak Puf Yarışı', kafatopu: 'Kafa Topu', dovus: 'Garaj Dövüşü' };
const TEK = Object.fromEntries(TEKLER.map(([id, , ad]) => [id, ad])); const SKORLU = ['kafatopu', 'dovus'];
export const oyunAdi = (id) => ODA[id] ?? TEK[id] ?? (KMASA[id] ?? MASA_OYUNLARI[id])?.ad ?? 'Garaj Ligi';

/** Maç kartları, eskiden yeniye. Aynı ikilinin aynı oyunda ara vermeden oynadığı maçlar tek karttır. */
function macKartlari(d) {
  const var_ = (u) => !!d.uyeler?.[u]; const turMu = (id) => !!(d.masalar?.[id]?.tur ?? d.kmasalar?.[id]?.tur); const kartlar = []; const seri = {}; const arada = {}; const acik = {};
  const hepsi = [...bitenOyunlar(d.masalar, d.kmasalar).filter((x) => !kapaliMasa(x.oyun)), ...odaMaclari(d.sonuc).map((x) => ({ ...x, oda: true }))].filter((x) => x.kazanan && Number.isFinite(x.z)).sort((a, b) => a.z - b.z);
  for (const x of hepsi) {
    const kim = x.kim.filter(var_); if (kim.length < 2 || !x.kazanan.every(var_)) continue; const berabere = !x.kazanan.length || x.kazanan.length === x.kim.length; const galip = berabere ? [] : x.kazanan;
    if (!berabere) for (const u of kim) seri[`${x.oyun} ${u}`] = galip.includes(u) ? (seri[`${x.oyun} ${u}`] ?? 0) + 1 : 0;
    const tek = galip.length === 1 ? seri[`${x.oyun} ${galip[0]}`] : 0; const ortak = { z: x.z, seri: tek >= 3 ? tek : 0 }; const ikili = x.kim.length === 2; const tur = turMu(x.id);
    if (!ikili) { kartlar.push({ id: `m-${x.id}`, tur: 'mac', oyun: x.oyun, oda: !!x.oda, turnuva: tur, kim, kazanan: galip, skor: null, adet: 1, arada: null, ...ortak }); continue; }
    const cift = `${x.oyun} ${[...kim].sort().join(' ')}`; const h = arada[cift] ??= Object.fromEntries(kim.map((u) => [u, 0])); if (galip.length) h[galip[0]]++; const o = acik[cift];
    if (o && !tur && !o.turnuva && x.z - o.z <= ARA) {
      o.adet++; for (const u of galip) o.gal[u]++; const [a, b] = o.kim; o.skor = { ...o.gal }; o.kazanan = o.gal[a] === o.gal[b] ? [] : [o.gal[a] > o.gal[b] ? a : b]; Object.assign(o, ortak, { arada: { ...h } }); if (!o.kazanan.includes(galip[0])) o.seri = 0; continue;
    }
    const kayit = d.sonuc?.[x.id]?.k; const skor = x.oda && SKORLU.includes(x.oyun) && kim.every((u) => Number.isFinite(kayit?.[u]?.p)) ? Object.fromEntries(kim.map((u) => [u, kayit[u].p])) : null;
    const k = { id: `m-${x.id}`, tur: 'mac', oyun: x.oyun, oda: !!x.oda, turnuva: tur, kim, kazanan: galip, skor, adet: 1, arada: { ...h }, ...ortak, gal: Object.fromEntries(kim.map((u) => [u, galip.includes(u) ? 1 : 0])) }; acik[cift] = k; kartlar.push(k);
  }
  return kartlar;
}
/** Tek kişilik oyunlar: zirvedeki puan rekor kartı, ötekiler kişinin en iyisi. */
function rekorKartlari(d) {
  return TEKLER.flatMap(([oyun, yol]) => {
    const l = Object.entries(d.skor?.[yol] ?? {}).filter(([u, x]) => d.uyeler?.[u] && x?.p > 0 && Number.isFinite(x.z)).sort((a, b) => b[1].p - a[1].p || a[1].z - b[1].z);
    return l.map(([u, x], i) => ({ id: `r-${yol}-${u}-${x.p}`, tur: i ? 'eniyi' : 'rekor', oyun, z: x.z, kim: [u], kazanan: [u], puan: x.p, sira: i + 1, ikinci: !i && l[1] ? { u: l[1][0], p: l[1][1].p } : null }));
  });
}
/** Garaj Ligi'nin oynanan maç günleri: ödül kayıtlarından kim kazandı, kim kazanamadı. */
function ligGunleri(d) {
  const g = {}; for (const [id, h] of Object.entries(d.hediye ?? {})) { const m = /^mac(\d+)-(\d+)-/.exec(id); if (m && d.uyeler?.[h?.u] && Number.isFinite(h.z)) { const mac = id.replace(/-\d+$/, (x) => (id.split('-').length > 3 ? '' : x)); const y = ((g[`${m[1]}-${m[2]}`] ??= {})[mac] ??= { u: h.u, n: 0, z: 0 }); y.n += h.n; y.z = Math.max(y.z, h.z); } } // bölünmüş ödül tek maçtır
  return Object.entries(g).map(([k, maclar]) => { const [no, gun] = k.split('-').map(Number); const galip = (h) => (LIG_KUPA_GUN.includes(gun) ? KUPA_GALIP.includes(h.n) : h.n >= LIG_GALIP); const l = Object.values(maclar); l.sort((a, b) => b.n - a.n || (a.u < b.u ? -1 : 1)); return { id: `l-${k}`, tur: 'liggun', oyun: 'lig', no, gun, z: Math.max(...l.map((h) => h.z)), kim: [...new Set(l.map((h) => h.u))], kazanan: [...new Set(l.filter(galip).map((h) => h.u))] }; });
}
const gunKarti = (g) => ({ id: `g-${g.id}`, tur: 'gun', oyun: 'gun', z: 0, kim: g.uye ? [g.uye] : [], kazanan: [], gun: g.id, hedef: g.hedef, geldi: g.geldi, sus: g.sus, kat: g.kat });
function ligKarti(d) {
  if (!d.lig) return null; const x = ligSayaci(d.lig, d.simdi ?? 0, d.ligKatilim, d.ben); if (!x.sayac.length) return null; const { ad, hedef } = x.sayac[0];
  return { id: `s-${x.no}-${x.durum}`, tur: 'lig', oyun: 'lig', z: 0, kim: [], kazanan: [], ad, hedef, yazi: x.yazi, dugme: x.dugme };
}
/**
 * d: coinVerisi() alanları + sonuc (oyunsonu), skor {yol: {üye: {p, z}}}, lig (lig/sezon), gunler (onemliGunler), haberler (tvHaberleri), ben, simdi.
 * → [{id, tur: 'mac' | 'rekor' | 'eniyi' | 'kupa' | 'liggun' | 'lig' | 'gun' | 'haber', oyun, z, kim, kazanan, …}], yeniden eskiye. Haberler en önde, en yakın önemli gün başta, öteki sayaçlar maç kartlarının arasında durur.
 */
export function tvKartlari(d) {
  const kupa = oduller(d.turnuva, d.masalar, d.kmasalar, d.simdi ?? 0).filter((o) => d.uyeler?.[o.u]).map((o) => ({ id: `k-${o.no}-${o.oyun}`, tur: 'kupa', oyun: o.oyun, z: o.z, kim: [o.u], kazanan: [o.u], coin: o.n }));
  const sayac = [...(d.gunler ?? []).map(gunKarti), ligKarti(d)].filter(Boolean); const ilk = d.gunler?.length ? 0 : 1; const l = [...macKartlari(d).map(({ gal, ...k }) => k), ...rekorKartlari(d), ...ligGunleri(d), ...kupa].sort((a, b) => b.z - a.z || (a.id < b.id ? -1 : 1)).slice(0, EN_COK - sayac.length);
  sayac.forEach((k, i) => l.splice(ilk + i * 2, 0, k)); return [...(d.haberler ?? []).map((h) => ({ tur: 'haber', kim: [], kazanan: [], ...h })), ...l].slice(0, EN_COK);
}
/** Bitmiş bir şeyi değil, geri sayımı gösteren kartlar. */
export const SAYAC = ['lig', 'gun'];
export const yeniSayisi = (kartlar, goruldu) => kartlar.filter((k) => k.z > goruldu).length;

const say = (n) => n.toLocaleString('tr-TR'); const birlestir = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}`);
/** Kartın yazıları. ad(u): üyenin kısa adı. → {etiket, baslik, alt} */
export function kartYazisi(k, ad) { const y = yazilar(k, ad); return { ...y, alt: y.alt.replace(/\.\.(?=\s|$)/g, '.') }; } // kısa ad "Ali K." ile biten cümle
/** Televizyonun altından akan haberler: en yeni altı kart. */
export function seritYazilari(l, ad) { return l.filter((k) => !SAYAC.includes(k.tur)).slice(0, 6).map((k) => { const y = kartYazisi(k, ad); return `${y.etiket}: ${y.baslik}`; }); }
function yazilar(k, ad) {
  const oyun = oyunAdi(k.oyun); const galip = birlestir(k.kazanan.map(ad));
  if (k.tur === 'rekor') return { etiket: oyun, baslik: `Rekor: ${say(k.puan)}`, alt: k.ikinci ? `${ad(k.kim[0])} zirvede. Arkasında ${ad(k.ikinci.u)} var, ${say(k.ikinci.p)} puan.` : `${ad(k.kim[0])} zirvede. Henüz rakibi yok.` };
  if (k.tur === 'eniyi') return { etiket: oyun, baslik: `${ad(k.kim[0])}: ${say(k.puan)} puan`, alt: `Kendi en iyisi. Grupta ${k.sira}. sırada.` };
  if (k.tur === 'kupa') return { etiket: `${oyun} turnuvası`, baslik: `Şampiyon ${ad(k.kim[0])}`, alt: `Kupayı aldı, ${say(k.coin)} coin kazandı.` };
  if (k.tur === 'haber') return { etiket: 'Garaj Ligi', baslik: k.baslik, alt: k.alt };
  if (k.tur === 'gun') return gunYazisi({ ...k, id: k.gun }, k.kim[0] ? ad(k.kim[0]) : '');
  if (k.tur === 'lig') return { etiket: 'Garaj Ligi', baslik: `${k.ad} kalan süre`, alt: k.yazi };
  if (k.tur === 'liggun') { const diger = k.kim.filter((u) => !k.kazanan.includes(u)); return { etiket: `Garaj Ligi, ${k.gun}. maç günü`, baslik: galip ? `${galip} kazandı` : 'Bugün kazanan çıkmadı', alt: diger.length ? `Kazanamayanlar: ${birlestir(diger.map(ad))}.` : 'Herkes sahadan galip ayrıldı.' }; }
  const etiket = k.turnuva ? `${oyun}, turnuva maçı` : oyun; const [a, b] = k.kim;
  if (!k.arada) return { etiket, baslik: galip ? `${galip} kazandı` : 'Berabere', alt: `Oynayanlar: ${birlestir(k.kim.map(ad))}.${k.seri ? ` ${ad(k.kazanan[0])} üst üste ${k.seri}. kez kazandı.` : ''}` };
  const skor = k.skor && `${k.skor[a]} – ${k.skor[b]}`; const ikili = skor ? `${ad(a)} ${skor} ${ad(b)}.` : `${ad(a)} ile ${ad(b)} oynadı.`; const toplam = k.arada[a] + k.arada[b];
  const alt = [ikili, k.adet > 1 ? `${k.adet} maç üst üste oynandı.` : '', k.seri ? `Üst üste ${k.seri}. galibiyeti.` : '', toplam > k.adet ? `Bugüne kadar ${ad(a)} ${k.arada[a]}, ${ad(b)} ${k.arada[b]} kez kazandı.` : ''].filter(Boolean).join(' ');
  return { etiket, baslik: galip ? `${galip} kazandı` : k.adet > 1 ? `Eşitlik: ${skor}` : 'Berabere', alt };
}
/** Kartın büyük düğmesi. salon: masa kurulur, kime listesi çağrılır; oda: oda kurulur; git: sayfa açılır. */
export function kartEylemi(k, ben) {
  if (k.tur === 'rekor' || k.tur === 'eniyi') return { tur: 'git', href: `#${k.oyun}`, yazi: k.kim[0] === ben ? 'Yeniden oyna' : k.sira === 1 ? 'Rekoru kır' : 'Sen de oyna' };
  if (k.tur === 'gun') return k.kat > 1 ? { tur: 'git', href: '#oyunlar', yazi: k.sus ? `${{ 2: 'İki', 3: 'Üç' }[k.kat] ?? k.kat} kat coine oyna` : 'Oyunlara git' } : { tur: 'git', href: '#sohbet', yazi: k.geldi ? 'Tebrik et' : 'Sohbete yaz' };
  if (k.tur === 'kupa') return { tur: 'git', href: '#turnuva', yazi: 'Turnuvaya git' }; if (['lig', 'liggun', 'haber'].includes(k.tur)) return { tur: 'git', href: '#lig', yazi: k.dugme ?? 'Ligi aç' };
  const oynadim = k.kim.includes(ben); const kime = oynadim ? k.kim.filter((u) => u !== ben) : k.kazanan.length ? k.kazanan : k.kim;
  return { tur: k.oda ? 'oda' : 'salon', oyun: k.oyun, kime, yazi: k.oda ? (oynadim ? 'Rövanş için oda kur' : 'Oda kur') : oynadim ? 'Rövanş iste' : 'Meydan oku' };
}

/** Tepkiler: anahtar kayda yazılır, ad ekran okuyucuya söylenir. */
export const TEPKILER = { alkis: ['👏', 'Alkış'], ates: ['🔥', 'Ateş'], kahkaha: ['😂', 'Kahkaha'], saskin: ['😱', 'Şaşkın'] };
export const YORUM_SINIR = 140;
// Tepki ve yorum tek sohbet odasında satır satır durur: "<kart> t <tepki>" ya da "<kart> y <yazı>". Kayıt değiştirilemediği için son tepki geçerlidir.
export const tepkiMetni = (kart, tepki) => `${kart} t ${tepki ?? '-'}`;
export function yorumMetni(kart, yazi) { const m = String(yazi).replace(/\s+/g, ' ').trim().slice(0, YORUM_SINIR).trim(); return m ? `${kart} y ${m}` : null; }
/** Oda kaydı → {kart: {say: {tepki: n}, kimin: {üye: tepki}, yorum: [{id, u, m, z}]}} */
export function akisOku(kayit, uyeler) {
  const o = {}; const l = Object.entries(kayit ?? {}).filter(([, x]) => uyeler?.[x?.u] && typeof x.m === 'string').sort((a, b) => a[1].z - b[1].z || (a[0] < b[0] ? -1 : 1));
  for (const [id, { u, m, z }] of l) {
    const p = /^(\S+) ([ty]) (.+)$/.exec(m); if (!p) continue; const t = p[2] === 't'; if (t && p[3] !== '-' && !Object.hasOwn(TEPKILER, p[3])) continue;
    const x = o[p[1]] ??= { say: {}, kimin: {}, yorum: [] }; if (!t) x.yorum.push({ id, u, m: p[3], z }); else if (p[3] === '-') delete x.kimin[u]; else x.kimin[u] = p[3];
  }
  for (const x of Object.values(o)) for (const t of Object.values(x.kimin)) x.say[t] = (x.say[t] ?? 0) + 1;
  return o;
}
