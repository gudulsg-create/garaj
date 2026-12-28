// Garaj — haftalık sıralama ve altın ödülü (saf). Hafta pazartesi 00.00'da, Türkiye saatiyle başlar. Hiçbir kayıt silinmez: haftanın sıralaması yalnız o haftanın oyunlarından hesaplanır.
import { gunNo } from './gunluk-mantik.js';
import { siralamaBolumleri, sayilirMi, TEKLER } from './siralama-mantik.js';

const GUN = 86400_000; const TR = 3 * 3600_000;
export const haftaNo = (t) => Math.floor((gunNo(t) + 3) / 7);
/** Haftanın başladığı an. */
export const haftaBas = (h) => (h * 7 - 3) * GUN - TR;
/** Altın ödülünün başladığı hafta: 28 Aralık 2026. */
export const ILK_HAFTA = haftaNo(Date.parse('2026-12-28T12:00:00+03:00'));
/** Sıralamaya sayılan her oyunun haftalık birincisine verilen coin. */
export const HAFTA_ODUL = 1000;
/** Pazar gecesi biten oyunun kaydı bu süre içinde gelebilir; ödül daha sonra hesaplanır. */
export const GEC_KALAN = 3600_000;
export function kalanYazi(t) {
  const k = haftaBas(haftaNo(t) + 1) - t; const g = Math.floor(k / GUN); const s = Math.floor((k % GUN) / 3600_000); return g ? `${g} gün${s ? ` ${s} saat` : ''}` : s ? `${s} saat` : `${Math.max(1, Math.ceil(k / 60_000))} dakika`;
}

/** Tek kişilik oyunda haftanın en iyileri: haftalık kayıt ile bu hafta kırılan rekorun büyüğü. Yastık Sapanı'nın rekoru bölümlerin toplamıdır, haftanın puanıyla karışmaz. {üye: {p, z}} */
export function haftaSkor(kayit, skor, oyun, h) {
  const o = {}; for (const [u, x] of Object.entries(kayit ?? {})) if (x?.p > 0) o[u] = { p: x.p, z: x.z };
  if (oyun !== 'sapan') for (const [u, x] of Object.entries(skor ?? {})) if (x?.p > (o[u]?.p ?? 0) && haftaNo(x.z) === h) o[u] = { p: x.p, z: x.z };
  return o;
}
const suz = (l, f) => Object.fromEntries(Object.entries(l ?? {}).filter(([, x]) => f(x)));
/** siralamaBolumleri'nin verisini bir haftaya indirir. d.haftalik: {hafta: {oyun: {üye: {p, n, t, z}}}}. Bakiye, kupon, kupa ve giriş haftalık değildir, çıkmaz. */
export function haftaVerisi(d, h) {
  const bu = (z) => Number.isFinite(z) && haftaNo(z) === h; const k = d.haftalik?.[h] ?? {};
  return { uyeler: d.uyeler, simdi: d.simdi, turnuva: {}, masalar: suz(d.masalar, (m) => bu(m.sonuc?.zaman)), kmasalar: suz(d.kmasalar, (m) => bu(m.sonuc?.z)), sonuc: suz(d.sonuc, (x) => bu(x?.z)), tekil: k,
    skor: Object.fromEntries(TEKLER.map(([, o]) => [o, haftaSkor(k[o], d.skor?.[o], o, h)])), defter: { masa: d.defter?.masa ?? {}, kupon: {}, seri: {}, kasa: Object.fromEntries(Object.entries(d.defter?.kasa ?? {}).map(([u, l]) => [u, suz(l, (x) => bu(x.z))])) } };
}
/** Bir haftanın oyun oyun sıralaması. */
export const haftaBolumleri = (d, h) => siralamaBolumleri(haftaVerisi(d, h)).map((b) => (b.tur === 'tek' ? { ...b, olcutler: b.olcutler.map((o) => (o.id === 'rekor' ? { ...o, ad: 'Haftanın en iyisi' } : o)) } : b));
/** Sayılan her oyunun birincileri: [{oyun, u}]; eşitlerin hepsi. */
export const altinlar = (bolumler) => bolumler.filter(sayilirMi).flatMap((b) => b.olcutler[0].liste.filter((x) => x.sira === 1).map((x) => ({ oyun: b.id, u: x.u })));

// ---------- Ödeme: yöneticinin telefonu coin/hediye altına yazar ----------
/** Haftanın altın kaydının kimliği: alt<hafta>-<oyun>-<sıra> → {h, oyun}; değilse null. */
export function haftaOdulu(id) { const m = /^alt(\d+)-([a-z0-9]+)-\d+$/.exec(id); return m && { h: Number(m[1]), oyun: m[2] }; }
export function haftaOdemeleri(d, h) { const say = {}; return altinlar(haftaBolumleri(d, h)).map(({ oyun, u }) => [`alt${h}-${oyun}-${say[oyun] = (say[oyun] ?? -1) + 1}`, { u, n: HAFTA_ODUL }]); }
/** Ödenmemiş ilk biten hafta, yoksa null. bos: altını çıkmamış, bakılmış haftalar. */
export function odenecekHafta(hediye, simdi, bos = []) {
  const odenen = new Set([...bos, ...Object.keys(hediye ?? {}).map((id) => haftaOdulu(id)?.h)]);
  for (let h = ILK_HAFTA; haftaBas(h + 1) + GEC_KALAN < simdi; h++) if (!odenen.has(h)) return h; return null;
}

// ---------- Tek kişilik oyunların haftalık kaydı: haftalik/<hafta>/<oyun>/<üye> ----------
/** Telefondaki sıraya biten oyunu ekler. kuyruk: {'hafta/oyun': {p, n, t}} */
export function haftaEkle(kuyruk, h, oyun, puan) { const x = kuyruk[`${h}/${oyun}`] ??= { p: 0, n: 0, t: 0 }; const p = Math.round(puan); x.p = Math.max(x.p, p); x.n++; x.t += p; }
export const haftaBirlestir = (eski, x, h) => ({ h, p: Math.max(eski?.p ?? 0, x.p), n: (eski?.n ?? 0) + Math.min(100, x.n), t: (eski?.t ?? 0) + x.t });
/** Haftası kapanan kayıt artık yazılamaz. */
export const haftaKapandi = (h, simdi) => simdi > haftaBas(h + 1) + GEC_KALAN;
