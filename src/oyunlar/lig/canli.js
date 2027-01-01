// Garaj Ligi — canlı grup sezonu: veritabanı kayıtlarını oyunun beklediği biçime getirir. prova.js ile aynı işlevleri verir.
// G: ana sayfadaki köprü (src/platform/lig.js): {ben, simdi, dinle, oku, guncelle, veri, kullanilabilir, sira, geri}; sira(): takım seçme sırası [{u, puan}], Sıralama sayfasıyla aynı
import { KULUPLER } from './kadro.js';
import { girisUcreti } from './transfer.js';
import { coinHareketleri, macOdulleri, sezonuKur, GUN_SAYISI } from './grup.js';
import { sezonSirasi } from './sezon.js';
import { firsatTur, firsatTurlu, FIRSAT_ARA } from './firsat.js';
import { ALTYAPI_AN } from './altyapi.js';
import { formYukle } from './form.js';
import { FORM_HAFTA } from './kis-kural.js';
import { GUNLER } from './takvim.js';
import { antrenmanli, antrenmanDurumu, antrenmanPlani } from './uc-antrenman.js';
import { coz, OTURUM, SORU_SAYI, sonSozTemiz } from './roportaj.js';
import { grupYaziTemiz } from './tribun.js';

/** Gerçek form kayıtlarının ilk kez gerektiği gün. O günden sonra lig, kayıtlar gelmeden açılmaz: yanlış formla farklı sonuç çıkmasın. */
const FORM_GUN = GUNLER.find((x) => x.hafta === FORM_HAFTA[0] - 1).gun + 1; const FORM_ARA = 10 * 60_000;
const HEDIYE_SINIR = 10_000; // Garaj'da tek hediye en çok 10.000 coin; büyük ödül parçalara bölünür
const TS = { '.sv': 'timestamp' }; const GUN = 86400_000; const TR = { timeZone: 'Europe/Istanbul' };
export const tarihYaz = (z) => new Date(z).toLocaleString('tr-TR', { ...TR, day: 'numeric', month: 'long', weekday: 'long', hour: '2-digit', minute: '2-digit' });
/** Bugünden sonraki n. günün 20.30'u (Türkiye). */
export const aksam = (simdi, n) => { const t = new Date(simdi + 3 * 3600_000); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + n, 17, 30); };
/** Sezon kaydı: kulüp listeleri ilk maçtan bir gün önce kapanır (gun.0.a), her günün işlemleri k anında kilitlenir. */
export const sezonKaydi = ({ bas, sira, puan, onceki, tohum, v }) => ({ z: TS, v, tohum, sira: sira.join(','), puan: puan.join(','), ...(onceki ? { onceki: onceki.join(',') } : {}), gun: Object.fromEntries(Array.from({ length: GUN_SAYISI }, (_, g) => [`g${g}`, { a: bas + (g - 1) * GUN, k: bas + g * GUN }])) });

/** g. günün açılış ve kilit saati. 40 günlük açılmış kayıtta sonraki günler aynı düzenle sürer. */
export const gunu = (s, g) => s.gun[`g${g}`] ?? { a: s.gun.g0.k + (g - 1) * GUN, k: s.gun.g0.k + g * GUN };
/** Veritabanı kuralı kulüp numarasını 99'da sınırlar; sonrakiler oyuncu numarasına 100 eklenerek yazılır. */
export const kulupYaz = (x) => (x.k > 99 ? { ...x, k: x.k - 100, i: x.i + 100 } : x);
export const kulupOku = (x) => (x?.k !== undefined && x.i > 99 ? { ...x, k: x.k + 100, i: x.i - 100 } : x);

/** Maç ödüllerinin hediye kayıtları: [[kimlik, {u, n}]]. Kimlik sezon, gün ve üyeden oluşur; kayıt değiştirilemediği için aynı maç iki kez ödenmez. */
const macKimlik = (no, gun, u, kupa) => `mac${no}-${gun}-${u}${kupa === 'tk' ? '-t' : ''}`; // aynı gece Avrupa maçı da olabilir
/** Bir hediye kaydına sığmayan ödülün parçaları: ilki ek almaz, sonrakiler -2, -3… */
const parcala = (n) => Array.from({ length: Math.ceil(n / HEDIYE_SINIR) }, (_, p) => Math.min(HEDIYE_SINIR, n - p * HEDIYE_SINIR));
const macKayit = (no, s) => macOdulleri(s).flatMap((x) => parcala(x.n).map((n, p) => [`${macKimlik(no, x.gun, x.u, x.kupa)}${p ? `-${p + 1}` : ''}`, { u: x.u, n }]));
/** Son saniyede gönderilen taktik ve transferler ulaşsın diye ödeme maçtan bu kadar sonra yapılır. */
const ODUL_BEKLE = 60_000;

export function canliKur(G) {
  const { ben } = G; let sezonlar = null; let no = 0; let S = null; let bildir = () => {}; let hata = ''; const kapat = []; let sezonKapat = []; let ropKapat = [];
  let ropSon = ''; let K = {}; const alinan = new Set(); const tamam = new Set(); const bekleyen = new Map(); let kararSaati = null; let sonGun = -1; let sonTur = -1; let kesit = null; const acilis = G.simdi(); let gencBekle = acilis < ALTYAPI_AN; let gecikti = false; let kayit = 'bos'; let kayitBildir = () => {}; const kayitOl = (x) => { if (kayit !== x) { kayit = x; kayitBildir(x); } };
  const bos = () => { K = { katilim: {}, tercih: {}, benim: null, karar: {}, islem: {}, coin: {}, harca: {}, saat: {}, antrenman: {}, roportaj: {}, grup: {} }; ropSon = ''; alinan.clear(); tamam.clear(); bekleyen.clear(); sonGun = -1; kesit = null; };
  bos(); const ad = (u) => G.veri().uyeler?.[u]?.ad ?? u; const gun = () => { if (!S) return 0; let g = 0; while (g < GUN_SAYISI && gunu(S, g).k <= G.simdi()) g++; return g; };
  const secimAcik = () => !!S && G.simdi() < S.gun.g0.a; const yonetici = () => G.veri().uyeler?.[ben]?.yonetici === true;
  /** Oyunun okuduğu kayıt: coin eklemeleri de işlem olarak karışır. Katılım damgası olmayan liste sayılmaz. */
  function L() {
    if (kesit) return kesit; const islem = {}; const koy = (g, id, x) => { (islem[g] ??= {})[id] = x; };
    for (const [g, l] of Object.entries(K.islem ?? {})) for (const [id, x] of Object.entries(l)) koy(Number(g.slice(1)), id, kulupOku(x));
    for (const [u, l] of Object.entries(K.coin ?? {})) for (const [id, x] of Object.entries(l)) koy(Number(x.g.slice(1)), id, { u, z: x.z, tur: 'coin', n: x.n });
    for (const [u, l] of Object.entries(K.harca ?? {})) for (const [id, x] of Object.entries(l)) { const [g, t] = id.split('-'); koy(Number(g.slice(1)), `${u}-${id}`, { u, z: x.z, tur: 'harca', t, n: x.n, ...(x.i === undefined ? {} : { i: x.i }) }); }
    for (const [id, { g, x }] of bekleyen) if (!islem[g]?.[id]) koy(g, id, x);
    const tercih = Object.fromEntries(Object.entries(K.tercih ?? {}).filter(([u]) => K.katilim?.[u]));
    return kesit = { no, tohum: S.tohum, sira: S.sira.split(','), onceki: S.onceki ? S.onceki.split(',').map((id) => KULUPLER.findIndex((k) => k.id === id)) : null, tercih, karar: Object.fromEntries(Object.entries(K.karar).map(([g, l]) => [Number(g.slice(1)), l])), islem, saat: K.saat, antrenman: Object.fromEntries(Object.entries(K.antrenman).map(([g, l]) => [Number(g.slice(1)), l])), ac: (g) => gunu(S, g).a, simdi: G.simdi(), ad: (u) => G.veri().uyeler?.[u]?.ad };
  }
  const degisti = () => { kesit = null; bildir(); }; const antVar = (g) => !!S?.gun[`g${g}`] && antrenmanli({ no, ac: gunu }, g);
  let formVar = !G.form; let formAn = -Infinity; let formYolda = false; let formSon = '';
  const formAl = () => { if (!G.form || formYolda || G.simdi() - formAn < (formVar ? FORM_ARA : 4000)) return; formYolda = true; formAn = G.simdi(); G.form().then((v) => { const y = JSON.stringify(v); formVar = true; if (y !== formSon) { formSon = y; formYukle(v); degisti(); } }).catch(() => { /* sonraki denemede */ }).finally(() => { formYolda = false; }); };
  const bir = async (anahtar, yol, al) => { if (alinan.has(anahtar)) return; alinan.add(anahtar); const n = no; try { const v = await G.oku(yol); if (n === no) { al(v ?? {}); tamam.add(anahtar); degisti(); } } catch { alinan.delete(anahtar); } };
  /** Üyenin o gün için daha önce kaydettiği kararı okur. */
  const benimAl = (n) => bir(`benim${n}`, `lig/karar/${no}/g${n}/${ben}`, (v) => { if (typeof v === 'string') (K.karar[`g${n}`] ??= {})[ben] ??= v; });
  /** Saati gelen gizli kayıtları alır: önce kulüp listeleri, sonra kilitlenen günlerin taktikleri. */
  function tik() {
    formAl();
    if (!gecikti && G.simdi() - acilis > 12_000 && !hazirMi()) { gecikti = true; bildir(); } if (kayit === 'hata') gonderKarar(); if (G.antrenmanBildir && hazirMi()) { const p = O.antrenmanPlani(); if (p) G.antrenmanBildir(p); }
    if (!S) return; const n = gun(); if (!secimAcik()) bir('tercih', `lig/tercih/${no}`, (v) => { K.tercih = v; });
    for (let g = 0; g < n; g++) if (S.gun[`g${g}`]) bir(`g${g}`, `lig/karar/${no}/g${g}`, (v) => { K.karar[`g${g}`] = v; });
    for (let g = 0; g < n; g++) if (antVar(g)) bir(`ant${g}`, `lig/antrenman/${no}/g${g}`, (v) => { K.antrenman[`g${g}`] = v; });
    if (n < GUN_SAYISI && antVar(n) && !secimAcik()) bir(`antben${n}`, `lig/antrenman/${no}/g${n}/${ben}`, (v) => { (K.antrenman[`g${n}`] ??= {})[ben] = { ...v, ...K.antrenman[`g${n}`]?.[ben] }; });
    roportajDinle(n);
    if (n !== sonGun) { sonGun = n; if (n < GUN_SAYISI && S.gun[`g${n}`] && !secimAcik()) benimAl(n); degisti(); }
    if (gencBekle && G.simdi() >= ALTYAPI_AN) { gencBekle = false; degisti(); } // altyapı oyuncuları geldi
    const t = n < GUN_SAYISI && !secimAcik() ? firsatTur(gunu(S, n).a, G.simdi()) : -1; if (t !== sonTur) { sonTur = t; degisti(); } // artırma yenilendi
  }
  /** Bugünün ve dünün röportajları herkese açıktır. Okunamazsa lig yine açılır, sonraki denemede alınır. */
  function roportajDinle(n) {
    const l = [n - 1, n].filter((g) => g >= 0 && g < GUN_SAYISI && S.gun[`g${g}`]); if (secimAcik() || ropSon === `${no}|${l}`) return; ropSon = `${no}|${l}`; const m = no; ropKapat.forEach((f) => f()); ropKapat = []; for (const g of Object.keys(K.roportaj)) if (!l.includes(Number(g.slice(1)))) delete K.roportaj[g];
    const an = ropSon; for (const g of l) G.dinle(`lig/roportaj/${no}/g${g}`, (v) => { if (m === no && an === ropSon) { K.roportaj[`g${g}`] = v ?? {}; bildir(); } }, () => { if (an === ropSon) ropSon = ''; }).then((k) => (an === ropSon ? ropKapat.push(k) : k()), () => { if (an === ropSon) ropSon = ''; });
  }
  /** Sezon kaydında olmayan güne kimse taktik yazamaz, kural okutmaz da; o gün boş sayılır. */
  const gunHazir = (g) => !S.gun[g] || (tamam.has(g) && (!antVar(Number(g.slice(1))) || tamam.has(`ant${g.slice(1)}`)));
  const hazirMi = () => !!S && gelen.size === 5 && (formVar || gun() < FORM_GUN) && (secimAcik() ? gelenBenim : tamam.has('tercih') && Object.keys(K.tercih).length >= Math.min(1, Object.keys(K.katilim).length)) && Array.from({ length: gun() }, (_, g) => `g${g}`).every(gunHazir);
  const gelen = new Set(); let gelenBenim = false;
  function sezonAc(yeni) {
    sezonKapat.forEach((f) => f()); sezonKapat = []; gelen.clear(); gelenBenim = false; no = yeni; S = sezonlar[no]; bos(); const n = no;
    for (const x of ['katilim', 'islem', 'coin', 'harca', 'saat']) G.dinle(`lig/${x}/${no}`, (v) => { if (n !== no) return; K[x] = v ?? {}; gelen.add(x); if (x !== 'katilim') for (const id of bekleyen.keys()) if (Object.values(K[x]).some((l) => l && id in l) || (x === 'harca' && K.harca[ben]?.[id.slice(ben.length + 1)])) bekleyen.delete(id); degisti(); }, () => { if (x === 'harca' || x === 'saat') { if (n === no) { gelen.add(x); degisti(); } return; } /* kural henüz yüklenmemişse lig yine açılır */ hata = 'Lig kayıtları okunamadı.'; bildir(); }).then((k) => (n === no ? sezonKapat.push(k) : k()));
    G.dinle(`lig/grup/${no}`, (v) => { if (n === no) { K.grup = v ?? {}; bildir(); } }, () => { /* grup adları olmadan da lig açılır */ }).then((k) => (n === no ? sezonKapat.push(k) : k()), () => {});
    G.oku(`lig/tercih/${no}/${ben}`).then((v) => { if (n === no) { K.benim = typeof v === 'string' ? v : null; gelenBenim = true; degisti(); } }).catch(() => { gelenBenim = true; degisti(); }); tik();
  }
  const bekleYazi = () => (gecikti ? 'Kayıtlar hâlâ gelmedi. İnternetini denetle; bağlantı gelince lig kendiliğinden açılır.' : 'Kayıtlar geliyor…');
  const kimlik = () => `${Math.floor(G.simdi()).toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const yaz = async (v, geri) => { try { await G.guncelle(v); hata = ''; } catch { hata = 'Kaydedilemedi. Bağlantını denetleyip yeniden dene; saat 20.30’u geçtiyse o günün işlemleri kapanmıştır.'; geri?.(); degisti(); } };
  const gonderKarar = () => { clearTimeout(kararSaati); kararSaati = null; const x = gonderKarar.x; if (!x) { if (kayit === 'hata') kayitOl('bos'); return; } if (x.no !== no || x.g < gun()) { gonderKarar.x = null; kayitOl('bos'); return; } if (gonderKarar.yolda === x) return; gonderKarar.yolda = x;
    G.guncelle({ [`lig/karar/${x.no}/g${x.g}/${ben}`]: x.v }).then(() => { if (gonderKarar.x === x) { gonderKarar.x = null; kayitOl('tamam'); } }, () => { if (gonderKarar.x === x) kayitOl('hata'); }).finally(() => { if (gonderKarar.yolda === x) gonderKarar.yolda = null; }); };

  /** Taraftar grubunun yazısı: kurarken adı, pankartta sözü. → {v: yazılacak yollar, geri} */
  function grupYaz(t, g, yazi) {
    const m = /^(tg|pk)([abcd])$/.exec(t); const y = m && grupYaziTemiz(yazi); if (!y) return { v: {}, geri() {} }; const eski = structuredClone(K.grup); const x = ((K.grup[ben] ??= {})[m[2]] ??= {}); if (m[1] === 'tg') x.ad = y; else x.p = { ...x.p, [`g${g}`]: y };
    return { v: { [`lig/grup/${no}/${ben}/${m[2]}/${m[1] === 'tg' ? 'ad' : `p/g${g}`}`]: y }, geri() { K.grup = eski; } };
  }
  let aciliyor = false;
  const O = {
    prova: false, ben, ad, L, gun, secimAcik, simdi: G.simdi, kilit: () => gunu(S, Math.min(gun(), GUN_SAYISI - 1)).k, geri: G.geri,
    sirali: () => { const l = S.sira.split(','); const p = S.puan.split(','); return l.map((u, i) => ({ u, puan: Number(p[i]) || 0 })); },
    katilan: () => Object.keys(K.katilim ?? {}), listem: () => (K.benim ? K.benim.split(',').map((id) => KULUPLER.findIndex((k) => k.id === id)).filter((i) => i >= 0) : []),
    gunSaati: (n) => gunu(S, n).k,
    /** Açık artırmanın kapanacağı saat; iki saatlik düzen o gün geçerli değilse günün kilidi. */
    firsatBiter: () => { const g = Math.min(gun(), GUN_SAYISI - 1); const { a, k } = gunu(S, g); return firsatTurlu(no, g) ? Math.min(k, a + (firsatTur(a, G.simdi()) + 1) * FIRSAT_ARA) : k; }, firsatTurlu: () => firsatTurlu(no, gun()), secimBitis: () => tarihYaz(S.gun.g0.a), ilkMac: () => tarihYaz(S.gun.g0.k), hata: () => hata,
    magazin: () => G.magazin?.() ?? null, macKati: (n) => G.coinKati?.(gunu(S, n).k) ?? 1,
    coin: () => G.kullanilabilir(ben), giris: () => girisUcreti(no), macOdendi: (n, kupa) => !!G.veri().hediye?.[macKimlik(no, n, ben, kupa)],
    tercihYaz(l) { const v = l.map((i) => KULUPLER[i].id).join(','); if (!K.katilim[ben] && G.kullanilabilir(ben) < girisUcreti(no)) { hata = `Giriş ${girisUcreti(no)} coin; bakiyen yetmiyor.`; return; } const eski = K.benim; K.benim = v; yaz({ [`lig/tercih/${no}/${ben}`]: v, ...(K.katilim[ben] ? {} : { [`lig/katilim/${no}/${ben}`]: TS }) }, () => { K.benim = eski; }); degisti(); },
    islemYaz(x) {
      const g = gun(); const id = kimlik(); const z = G.simdi(); if (x.tur === 'coin') { if (G.kullanilabilir(ben) < x.n) { hata = 'Coinin yetmiyor.'; return; } bekleyen.set(id, { g, x: { u: ben, z, ...x } }); kesit = null; yaz({ [`lig/coin/${no}/${ben}/${id}`]: { g: `g${g}`, n: x.n, z: TS } }, () => bekleyen.delete(id)); return; }
      if (x.tur === 'harca') { if (G.kullanilabilir(ben) < x.n) { hata = 'Coinin yetmiyor.'; return; } const { yazi, ...h } = x; const y = `g${g}-${x.t}`; const b = `${ben}-${y}`; bekleyen.set(b, { g, x: { u: ben, z, ...h } }); kesit = null; const grupta = grupYaz(x.t, g, yazi); yaz({ [`lig/harca/${no}/${ben}/${y}`]: { n: x.n, z: TS, ...(x.i === undefined ? {} : { i: x.i }) }, ...grupta.v }, () => { bekleyen.delete(b); grupta.geri(); }); return; }
      bekleyen.set(id, { g, x: { u: ben, z, ...x } }); kesit = null; yaz({ [`lig/islem/${no}/g${g}/${id}`]: { ...kulupYaz(x), u: ben, z: TS } }, () => bekleyen.delete(id)); },
    /** Üyenin taraftar gruplarının yazıları: {a: {ad, p: son pankartın sözü}}. */
    gruplar: (u) => Object.fromEntries(Object.entries(K.grup?.[u] ?? {}).filter(([, x]) => x?.ad).map(([h, x]) => [h, { ad: grupYaziTemiz(x.ad) ?? '', p: grupYaziTemiz(x.p?.[Object.keys(x.p).sort((a, b) => b.slice(1) - a.slice(1))[0]]) ?? '' }])),
    grupAdiYaz(h, yazi) { const x = grupYaz(`tg${h}`, gun(), yazi); if (Object.keys(x.v).length) { yaz(x.v, x.geri); degisti(); } },
    foto: (u) => G.foto?.(u) ?? null, otoYanitVar: () => yonetici(), yoneticiMi: (u) => G.veri().uyeler?.[u]?.yonetici === true,
    /** Bugünün ve dünün röportajları: [{u, g, n, q, r, z}]. */
    roportajlar: () => Object.entries(K.roportaj).flatMap(([g, l]) => Object.entries(l).flatMap(([u, o]) => Object.entries(o ?? {}).map(([y, x]) => ({ ...x, u, g: Number(g.slice(1)), n: Object.hasOwn(OTURUM, y) ? y : Number(y.slice(1)) })))),
    /** Günde üç antrenman: ekranın durumu, bildirim planı, n. antrenmana giriş ve saat seçimi. */
    antrenman: () => (S && !secimAcik() && gun() < GUN_SAYISI ? antrenmanDurumu(L(), ben, gun(), G.simdi()) : null),
    antrenmanPlani: () => (S && K.katilim?.[ben] && gun() < GUN_SAYISI ? antrenmanPlani(L(), ben, gun(), GUN_SAYISI) : null),
    /** Bugünün maç röportajlarından yapılanlar: {on, son, top}; röportajlar henüz başlamadıysa null. */
    oturumlar: () => { const g = gun(); return S && !secimAcik() && g < GUN_SAYISI && S.gun[`g${g}`] ? Object.fromEntries(Object.keys(OTURUM).map((t) => [t, !!K.roportaj[`g${g}`]?.[ben]?.[t]])) : null; },
    /** tur: OTURUM anahtarı, rop: kodla()'nın sonucu. */
    roportajGonder(tur, rop) {
      const g = gun(); if (O.oturumlar()?.[tur] !== false || coz(rop)?.length !== OTURUM[tur].n || (OTURUM[tur].soz ? sonSozTemiz(rop.y) !== rop.y : rop.y !== undefined)) return; const r = (K.roportaj[`g${g}`] ??= {}); r[ben] = { ...r[ben], [tur]: { ...rop, z: G.simdi() } };
      yaz({ [`lig/roportaj/${no}/g${g}/${ben}/${tur}`]: { ...rop, z: TS } }, () => { delete K.roportaj[`g${g}`]?.[ben]?.[tur]; }); degisti();
    },
    /** Röportajı yanıtlanmamış antrenman gönderilmez; veritabanı da kabul etmez. rop: kodla()'nın sonucu. */
    antrenmanGir(n, c, rop) {
      const g = gun(); if (coz(rop)?.length !== SORU_SAYI || O.antrenman()?.l[n - 1]?.d !== 'acik' || !tamam.has(`antben${g}`)) return; const l = (K.antrenman[`g${g}`] ??= {}); l[ben] = { ...l[ben], [`s${n}`]: { c, z: G.simdi() } }; const r = (K.roportaj[`g${g}`] ??= {}); r[ben] = { ...r[ben], [`s${n}`]: { ...rop, z: G.simdi() } };
      yaz({ [`lig/roportaj/${no}/g${g}/${ben}/s${n}`]: { ...rop, z: TS }, [`lig/antrenman/${no}/g${g}/${ben}/s${n}`]: { c, z: TS } }, () => { delete K.antrenman[`g${g}`]?.[ben]?.[`s${n}`]; delete K.roportaj[`g${g}`]?.[ben]?.[`s${n}`]; }); degisti();
    },
    saatSec(l) { const g = O.antrenman()?.hedef; if (!(g < GUN_SAYISI)) return; const v = l.join(','); const o = (K.saat[ben] ??= {}); const eski = o[`g${g}`]; o[`g${g}`] = v; yaz({ [`lig/saat/${no}/${ben}/g${g}`]: v }, () => { if (eski) K.saat[ben][`g${g}`] = eski; else delete K.saat[ben]?.[`g${g}`]; }); degisti(); },
    kararYaz(k) { const g = gun(); if (g >= GUN_SAYISI) return; const v = JSON.stringify(k); (K.karar[`g${g}`] ??= {})[ben] = v; if (kesit) (kesit.karar[g] ??= {})[ben] = v; gonderKarar.x = { no, g, v }; kayitOl('gidiyor'); clearTimeout(kararSaati); kararSaati = setTimeout(gonderKarar, 700); },
    /** Bugünkü girişi bir kez kaydeder. Saklı kararı okumadan yazmaz, yoksa onu ezerdi. → bugün girildi mi */
    gir(k) {
      const g = gun(); if (!S || g >= GUN_SAYISI || secimAcik() || !S.gun[`g${g}`]) return false; if (!tamam.has(`benim${g}`)) { benimAl(g); return false; }
      const eski = K.karar[`g${g}`]?.[ben]; let v = null; try { v = JSON.parse(eski); } catch { /* bugün kayıt yok */ } if (v?.g) return true; O.kararYaz(v ? { ...v, g: 1 } : { ...k, e: '', g: 2 }); return true;
    },
    /** Taktiğin kaydı: 'bos' | 'gidiyor' | 'tamam' | 'hata'. kaydet: bekleyen kaydı hemen gönderir. */
    kayit: () => kayit, kayitDinle(f) { kayitBildir = f; }, kaydet: () => gonderKarar(),
    /** Oyun dışı ekran: yükleniyor, sezon yok. Oyun hazırsa null. */
    ekran() {
      if (hata && !S) return { baslik: 'Bağlanamadım', yazi: hata, ek: sezonlar !== null && yonetici() ? acForm() : '' }; if (sezonlar === null) return { baslik: 'Lig açılıyor', yazi: bekleYazi() };
      if (!S) return { baslik: 'İlk sezon yakında', yazi: yonetici() ? 'İlk maç gününü seç. Kulüp listeleri bir gün önce 20.30’da kapanır; seçim sırası Garaj’daki Sıralama’nın şu anki oyun puanından alınır ve sonra değişmez.' : 'Yönetici sezonu açınca kulüp listeni buradan göndereceksin.', ek: yonetici() ? acForm() : '' };
      return hazirMi() ? null : { baslik: 'Lig açılıyor', yazi: bekleYazi() };
    },
    /** Sezon bitince yöneticinin işleri: ödüller, yeni sezon. */
    serit(s) {
      const h = hata ? `<p class="uyari" role="alert">${hata}</p>` : ''; if (!s || !yonetici() || gun() < GUN_SAYISI) return h; const kalan = odulKayit(s);
      return `${h}<div class="onay"><p>${kalan.length ? `Sezon bitti. Menajerlere ${kalan.reduce((t, [, y]) => t + y.n, 0).toLocaleString('tr-TR')} coin dağıtılmayı bekliyor.` : 'Ödüller dağıtıldı. Yeni sezonun ilk maç gününü seç.'}</p>${kalan.length ? '<div><button class="ana" data-is="g-odul">Ödülleri dağıt</button></div>' : acForm()}</div>`;
    },
    eylem(x, s) {
      if (x === 'odul') { const l = odulKayit(s); yaz(Object.fromEntries(l.map(([id, y]) => [`coin/hediye/${id}`, { ...y, v: ben, z: TS }]))); }
      if (x === 'ac' && !aciliyor) {
        const n = Number(document.getElementById('g-gun').value); if (!(n >= 2 && n <= 8)) return; const bas = aksam(G.simdi(), n); const son = s && gun() >= GUN_SAYISI ? s : null; const yeni = no + 1; aciliyor = true;
        // Sıra o anda yeniden okunur; okunamazsa sezon açılmaz, çünkü açılan sezonun sırası değiştirilemez.
        G.sira().then((l) => { if (!l.length) throw new Error('boş sıra'); hata = ''; yaz({ [`lig/sezon/${yeni}`]: sezonKaydi({ bas, sira: l.map((y) => y.u), puan: l.map((y) => y.puan), onceki: son ? sezonSirasi(son).map((k) => KULUPLER[k].id) : null, tohum: kimlik(), v: ben }) }); }).catch(() => { hata = 'Sıralama okunamadı, sezon açılmadı. Bağlantını denetleyip yeniden dene.'; degisti(); }).finally(() => { aciliyor = false; });
      }
    },
    dinle(f) { bildir = f; },
    kapat() { gonderKarar(); clearInterval(saat); ropKapat.forEach((f) => f()); sezonKapat.forEach((f) => f()); kapat.forEach((f) => f()); },
  };
  const acForm = () => `<label for="g-gun">İlk maç günü</label><select id="g-gun">${Array.from({ length: 7 }, (_, i) => i + 2).map((n) => `<option value="${n}">${tarihYaz(aksam(G.simdi(), n))}</option>`).join('')}</select><div><button class="ana" data-is="g-ac">Sezonu aç</button></div>`;
  const odulKayit = (s) => [...sezonOdulu(s), ...macKayit(no, s)].filter(([id]) => !G.veri().hediye?.[id]);
  const sezonOdulu = (s) => coinHareketleri(s).filter((x) => x.n > 0).flatMap((x, i) => parcala(Math.round(x.n)).map((n, p) => [`lig${no}-${i}-${p}`, { u: x.u, n }]));
  G.dinle('lig/sezon', (v) => { sezonlar = v ?? {}; const son = Math.max(0, ...Object.keys(sezonlar).filter((x) => sezonlar[x]).map(Number)); if (son && son !== no) sezonAc(son); else { S = sezonlar[no] ?? null; } degisti(); }, () => { hata = 'Lig kayıtları okunamadı. Garaj güncellenmiş ama veritabanı kuralları henüz yüklenmemiş olabilir.'; bildir(); }).then((k) => kapat.push(k)).catch(() => { hata = 'Bağlantı kurulamadı.'; bildir(); });
  const saat = setInterval(tik, 2000); return O;
}
/** Oynanan maçların ödenmemiş ödüllerini yazar; yalnız yöneticinin telefonunda çalışır. → {no, gun: ödenen gün sayısı} */
export async function macOdulYatir(G) {
  const O = canliKur(G);
  try {
    for (let i = 0; O.ekran(); i++) { if (i > 300) throw new Error('lig kayıtları gelmedi'); await new Promise((r) => { setTimeout(r, 200); }); }
    const L = O.L(); let gun = O.gun(); if (gun && G.simdi() < O.gunSaati(gun - 1) + ODUL_BEKLE) gun--; if (O.secimAcik() || !gun) return { no: L.no, gun: 0 };
    const var_ = (await G.oku('coin/hediye')) ?? {}; const l = macKayit(L.no, sezonuKur(L, gun)).filter(([id]) => !var_[id]);
    for (let i = 0; i < l.length; i += 100) await G.guncelle(Object.fromEntries(l.slice(i, i + 100).map(([id, y]) => [`coin/hediye/${id}`, { ...y, v: G.ben, z: TS }])));
    return { no: L.no, gun };
  } finally { O.kapat(); }
}
/** Sınama ve ana sayfa kartı için: sezon kaydından o anki durum. */
export const sezonDurumu = (s, simdi) => (!s ? 'yok' : simdi < s.gun.g0.a ? 'secim' : simdi < gunu(s, GUN_SAYISI - 1).k ? 'suruyor' : 'bitti');
