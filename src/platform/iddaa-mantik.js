// Garaj İddaa — saf oyun mantığı: oranlar, kupon sonucu, haftalık coin cüzdanı, tablolar.
// Hem uygulama hem araclar/iddaa.mjs kullanır. Gerçek para yoktur.

export const HAFTALIK_COIN = 1000;
export const EN_AZ = 10;
export const ILK_HAFTA = 16;

/** Oyun türleri ve seçenekleri. Seçim kodu hem veritabanında hem oran nesnesinde anahtardır. */
export const PAZARLAR = [
  { ad: 'Maç Sonucu', sec: [['MS1', '1'], ['MSX', 'X'], ['MS2', '2']] },
  { ad: 'Çifte Şans', sec: [['CS1X', '1-X'], ['CS12', '1-2'], ['CSX2', 'X-2']] },
  { ad: '2,5 Gol', sec: [['ALT', 'Alt'], ['UST', 'Üst']] },
  { ad: 'Karşılıklı Gol', sec: [['VAR', 'Var'], ['YOK', 'Yok']] },
];
const UZUN = { MS1: 'MS 1', MSX: 'MS X', MS2: 'MS 2', CS1X: 'Çifte Şans 1-X', CS12: 'Çifte Şans 1-2', CSX2: 'Çifte Şans X-2', ALT: '2,5 Alt', UST: '2,5 Üst', VAR: 'KG Var', YOK: 'KG Yok' };
export const secimAdi = (kod) => UZUN[kod] ?? kod;

/** Seçim bu skorla tuttu mu? */
export function secimTuttu(kod, { ev, dep }) {
  switch (kod) {
    case 'MS1': return ev > dep;
    case 'MSX': return ev === dep;
    case 'MS2': return ev < dep;
    case 'CS1X': return ev >= dep;
    case 'CS12': return ev !== dep;
    case 'CSX2': return ev <= dep;
    case 'ALT': return ev + dep < 2.5;
    case 'UST': return ev + dep > 2.5;
    case 'VAR': return ev > 0 && dep > 0;
    case 'YOK': return ev === 0 || dep === 0;
    default: return false;
  }
}

// ---------- Oran hesabı ----------
const PAY = 1.15; // iddaa bültenindeki gibi ihtimallerin toplamı %100'ün üstünde
const yuvarla = (x) => Math.round(x * 100) / 100;
const oranYap = (p) => Math.min(50, Math.max(1.03, yuvarla(1 / (p * PAY))));

/** Çifte şans, maç sonucu oranlarından türetilir; 1,03 altı seçenek oynatılmaz (null). */
export function cifteSans(o) {
  const c = (a, b) => { const x = Math.floor(100 / (1 / a + 1 / b)) / 100; return x >= 1.03 ? x : null; };
  return { CS1X: c(o.MS1, o.MSX), CS12: c(o.MS1, o.MS2), CSX2: c(o.MSX, o.MS2) };
}

/** Oynanmış maçlardan takımların hücum/savunma gücü (az maçta lig ortalamasına çekilir). */
export function gucHesapla(fikstur) {
  const oyn = fikstur.filter((m) => m.skor);
  const n = Math.max(1, oyn.length);
  const evOrt = oyn.reduce((t, m) => t + m.skor.ev, 0) / n || 1.5;
  const depOrt = oyn.reduce((t, m) => t + m.skor.dep, 0) / n || 1.2;
  const ids = [...new Set(fikstur.flatMap((m) => [m.ev.id, m.dep.id]))];
  let huc = Object.fromEntries(ids.map((i) => [i, 1]));
  let sav = { ...huc };
  const ONCUL = 12; // gol cinsinden ön kabul ağırlığı
  for (let tur = 0; tur < 30; tur++) {
    const g = {}; const b = {}; const y = {}; const c = {};
    for (const i of ids) { g[i] = ONCUL; b[i] = ONCUL; y[i] = ONCUL; c[i] = ONCUL; }
    for (const m of oyn) {
      g[m.ev.id] += m.skor.ev; b[m.ev.id] += evOrt * sav[m.dep.id];
      g[m.dep.id] += m.skor.dep; b[m.dep.id] += depOrt * sav[m.ev.id];
      y[m.ev.id] += m.skor.dep; c[m.ev.id] += depOrt * huc[m.dep.id];
      y[m.dep.id] += m.skor.ev; c[m.dep.id] += evOrt * huc[m.ev.id];
    }
    huc = Object.fromEntries(ids.map((i) => [i, g[i] / b[i]]));
    sav = Object.fromEntries(ids.map((i) => [i, y[i] / c[i]]));
  }
  return { evOrt, depOrt, huc, sav };
}

const poisson = (l) => { const p = [Math.exp(-l)]; for (let k = 1; k <= 12; k++) p.push(p[k - 1] * l / k); return p; };

/** Bir maçın Garaj oranları (gol dağılımı: Poisson). */
export function garajOrani(guc, evId, depId) {
  const a = poisson(guc.evOrt * (guc.huc[evId] ?? 1) * (guc.sav[depId] ?? 1));
  const b = poisson(guc.depOrt * (guc.huc[depId] ?? 1) * (guc.sav[evId] ?? 1));
  const t = { MS1: 0, MSX: 0, MS2: 0, ALT: 0, UST: 0, VAR: 0, YOK: 0 };
  let top = 0;
  a.forEach((x, ev) => b.forEach((y, dep) => {
    const p = x * y; top += p;
    for (const k of Object.keys(t)) if (secimTuttu(k, { ev, dep })) t[k] += p;
  }));
  const o = Object.fromEntries(Object.entries(t).map(([k, p]) => [k, oranYap(p / top)]));
  return { ...o, ...cifteSans(o) };
}

const gecerli = (x) => typeof x === 'number' && x > 1 && x <= 100;

/** Garaj oranının üstüne yöneticinin girdiği resmî oranları koyar (pazar pazar, eksiksizse). */
export function oranBirlestir(oran, resmi) {
  const o = { ...oran }; let kaynak = 'garaj';
  if (!resmi) return { oran: o, kaynak };
  for (const p of [['MS1', 'MSX', 'MS2'], ['ALT', 'UST'], ['VAR', 'YOK']]) {
    if (!p.every((k) => gecerli(resmi[k]))) continue;
    for (const k of p) o[k] = resmi[k];
    if (p[0] === 'MS1') { Object.assign(o, cifteSans(o)); kaynak = 'iddaa'; }
  }
  return { oran: o, kaynak };
}

/** Bülten verisi + yönetici girişleri → uygulamanın kullandığı maç listesi. TFF skoru elle girilen skordan önce gelir. */
export function maclariHazirla(maclar, yonetim) {
  return (maclar ?? []).map((m) => {
    const y = yonetim?.[m.macId];
    const elle = Number.isInteger(y?.skor?.ev) && Number.isInteger(y?.skor?.dep) ? y.skor : null;
    return { ...m, ...oranBirlestir(m.oran, y?.oran), garajOran: m.oran, skor: m.skor ?? elle };
  });
}

// ---------- Kupon ----------
const DK = 60_000;
const basladi = (m, t) => !!m.tarih && t >= Date.parse(m.tarih);
export const oynanabilir = (m, simdi) => !!m.tarih && !m.skor && !m.iade && !basladi(m, simdi);

/** Kupona yazılan oran, yayınlanan oranların belirgin üstündeyse yayınlanana indirilir. */
function guvenliOran(m, kod, o) {
  const tavan = Math.max(m.oran?.[kod] ?? 0, m.garajOran?.[kod] ?? 0);
  if (!gecerli(o)) return 1;
  return tavan && o > tavan * 1.25 ? tavan : o;
}

export const toplamOran = (oranlar) => oranlar.reduce((t, o) => t * o, 1);

/**
 * Kuponun durumu. durum: tuttu | yatti | bekliyor | iade | gecersiz
 * Maç başladıktan sonra yatırılan kupon geçersizdir (zaman damgasını sunucu verir).
 */
export function kuponSonucu(k, macMap) {
  const ayak = Object.entries(k.sec ?? {}).map(([macId, s]) => {
    const m = macMap[macId];
    if (!m) return { macId, kod: s.s, oran: s.o, durum: 'gecersiz' };
    const oran = guvenliOran(m, s.s, s.o);
    if (m.iade) return { macId, m, kod: s.s, oran: 1, durum: 'iade' };
    if (basladi(m, k.zaman)) return { macId, m, kod: s.s, oran, durum: 'gecersiz' };
    if (!m.skor) return { macId, m, kod: s.s, oran, durum: 'bekliyor' };
    return { macId, m, kod: s.s, oran, durum: secimTuttu(s.s, m.skor) ? 'tuttu' : 'yatti' };
  });
  const var_ = (d) => ayak.some((a) => a.durum === d);
  const oran = toplamOran(ayak.map((a) => a.oran));
  const durum = !ayak.length || var_('gecersiz') ? 'gecersiz' : var_('yatti') ? 'yatti' : var_('bekliyor') ? 'bekliyor' : var_('tuttu') ? 'tuttu' : 'iade';
  const kazanc = Math.floor(k.yatir * oran + 1e-9);
  return { ayak, oran, durum, kazanc, odenen: durum === 'tuttu' || durum === 'iade' ? kazanc : 0 };
}

/**
 * Üyenin o haftaki cüzdanı. Kuponlar zaman sırasıyla yeniden oynatılır: o anda coini yetmeyen kupon sayılmaz.
 * Kazanılan coin, kuponun son maçı bittikten sonra aynı hafta yeniden oynanabilir.
 */
export function cuzdan(kuponlar, macMap) {
  const sira = Object.entries(kuponlar ?? {}).map(([id, k]) => ({ id, ...k })).sort((a, b) => a.zaman - b.zaman || a.id.localeCompare(b.id));
  const gelir = []; const liste = []; let harcanan = 0; let bekleyen = 0; let oynanan = 0; let tutan = 0;
  for (const k of sira) {
    let s = kuponSonucu(k, macMap);
    const elde = HAFTALIK_COIN - harcanan + gelir.filter((g) => g.zaman <= k.zaman).reduce((t, g) => t + g.miktar, 0);
    if (!Number.isInteger(k.yatir) || k.yatir < EN_AZ || k.yatir > elde) s = { ...s, durum: 'gecersiz', odenen: 0 };
    liste.push({ ...k, ...s });
    if (s.durum === 'gecersiz') continue;
    harcanan += k.yatir; oynanan += 1;
    if (s.durum === 'bekliyor') bekleyen += k.yatir;
    if (s.durum === 'tuttu') tutan += 1;
    if (s.odenen) gelir.push({ miktar: s.odenen, zaman: Math.max(...s.ayak.map((a) => Date.parse(a.m.tarih) || 0)) + 100 * DK });
  }
  const bakiye = HAFTALIK_COIN - harcanan + gelir.reduce((t, g) => t + g.miktar, 0);
  return { bakiye, bekleyen, oynanan, tutan, kar: bakiye + bekleyen - HAFTALIK_COIN, liste };
}

// ---------- Hafta ve tablolar ----------
/** Oynanan hafta: sonucu beklenen maçı olan ilk hafta (iade edilen maç beklenmez); hepsi bittiyse son hafta. */
export function aktifHafta(maclar) {
  const h = [...new Set(maclar.map((m) => m.hafta))].sort((a, b) => a - b);
  return h.find((x) => maclar.some((m) => m.hafta === x && !m.skor && !m.iade)) ?? h.at(-1) ?? null;
}

export const haftaBitti = (maclar, hafta) => {
  const l = maclar.filter((m) => m.hafta === hafta);
  return l.length > 0 && l.every((m) => m.skor || m.iade);
};

export const haftaAnahtari = (hafta) => `h${hafta}`;

/** Yalnız o haftanın maçları: her haftanın coini kendi maçlarında kullanılır. */
export const haftaMaclari = (maclar, hafta) => Object.fromEntries(maclar.filter((m) => m.hafta === hafta).map((m) => [m.macId, m]));

/** Haftanın sıralaması; yalnız geçerli kupon oynayanlar. */
export function haftaTablosu(haftaKupon, macMap) {
  return Object.entries(haftaKupon ?? {}).map(([uyeId, k]) => ({ uyeId, ...cuzdan(k, macMap) }))
    .filter((s) => s.oynanan).sort((a, b) => b.kar - a.kar || b.tutan - a.tutan || a.uyeId.localeCompare(b.uyeId));
}

/** Biten haftaların toplam kârı ve hafta birincilikleri (kârda olmayan birinci sayılmaz). */
export function sezonTablosu(kuponlar, maclar) {
  const t = {};
  for (const h of new Set(maclar.map((m) => m.hafta))) {
    if (!haftaBitti(maclar, h)) continue;
    const tablo = haftaTablosu(kuponlar?.[haftaAnahtari(h)], haftaMaclari(maclar, h));
    for (const s of tablo) {
      const u = (t[s.uyeId] ??= { uyeId: s.uyeId, kar: 0, hafta: 0, birinci: 0 });
      u.kar += s.kar; u.hafta += 1;
      if (s.kar > 0 && s.kar === tablo[0].kar) u.birinci += 1;
    }
  }
  return Object.values(t).sort((a, b) => b.kar - a.kar || b.birinci - a.birinci || a.uyeId.localeCompare(b.uyeId));
}
