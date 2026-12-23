// Garaj — ortak uçuş turları (saf). Yüksek İrtifa ve Gece Postası aynı kuralla, ayrı kanallarda uçar.
// Tur kaydı: turlar/{kanal}{n} = {n, a: girişin açıldığı an, k: kalkış damgası}. İlk binen turu açar, GIRIS ms sonra uçak kalkar.
// Uçağın kaybolacağı kat kalkış damgasından türetilir; girişler kapanmadan kimse bilemez. Zamanların hepsi sunucu saatidir.
export const KANAL = { yi: 'y', gp: 'g' };
export const ILK = 1000001;
export const GIRIS = 6000;
export const KOSU = 1500;
export const DAMGA = 20000;
export const AZAMI = 5000;
export const TUTAR_AZ = 10;
export const TUTAR_COK = 1000;
export const YUVALAR = [1, 2];
export const UCUS_TURU = new Set(['irtifa', 'ucus', 'yi', 'gp']);

const HIZ = 0.19;
export const turAdi = (o, n) => KANAL[o] + n;
export const girisAdi = (tur, yuva) => `${tur}-${yuva}`;

/** r: [0, 1) → uçağın kaybolacağı kat (yüzde bir). 5001, 50 kata kadar kaybolmaz demektir. */
export const kayipKati = (r) => Math.max(100, Math.min(AZAMI + 1, Math.floor(98 / (1 - r))));
/** Kalkıştan ms sonra ekrandaki kat. */
export const anKat = (ms) => Math.min(AZAMI, Math.floor(100 * Math.exp((Math.max(0, ms) / 1000) * HIZ) + 1e-7));
export const katSuresi = (kat) => Math.ceil((1000 * Math.log(kat / 100)) / HIZ);

/** Damgalı turun uçuşu. sansi(id, damga) → [0, 1) */
export function turHesap(id, tur, sansi) { const son = kayipKati(sansi(id, tur.k)); const basla = tur.k + KOSU; return { basla, son, inis: basla + katSuresi(Math.min(AZAMI, son)) }; }

const tam = (x, az, cok) => Number.isInteger(x) && x >= az && x <= cok;
export const hedefGecerli = (h) => h === 0 || tam(h, 101, AZAMI);
export const tutarGecerli = (b) => tam(b, TUTAR_AZ, TUTAR_COK);

/** Bir girişin sonucu ya da bozuksa null. Damgasız kalan tur girişi iade eder. */
export function girisHesap(id, g, tur, sansi) {
  if (!KANAL[g.o] || !tur || !Number.isSafeInteger(tur.a) || g.t !== turAdi(g.o, tur.n) || !YUVALAR.some((y) => id === girisAdi(g.t, y))) return null;
  if (!tutarGecerli(g.b) || !hedefGecerli(g.hedef) || !Number.isSafeInteger(g.z) || g.z < tur.a || g.z >= tur.a + GIRIS) return null;
  const ortak = { bahis: g.b, hedef: g.hedef, t: g.t };
  if (!tur.k) return { ...ortak, bitis: tur.a + DAMGA, kat: 0, odeme: g.b, iade: true };
  const { basla, son, inis } = turHesap(g.t, tur, sansi); const sinir = Math.min(son, g.hedef || AZAMI); const sonAn = basla + katSuresi(sinir);
  const elle = Number.isSafeInteger(g.al) && g.al >= basla && g.al < sonAn; const kat = elle ? anKat(g.al - basla) : sinir;
  return { ...ortak, basla, son, inis, bitis: elle ? g.al : sonAn, kat, odeme: kat < son ? Math.floor((g.b * kat) / 100) : 0 };
}

export function sonNo(turlar, o) { let n = 0; for (const [id, t] of Object.entries(turlar ?? {})) if (id[0] === KANAL[o] && id === turAdi(o, t.n)) n = Math.max(n, t.n); return n; }
/** Kanalın şu anki durumu. ad: acik (binen yok) | giris | bekle (damga bekleniyor) | kos | havada. once: az önce biten uçuş. */
export function asama(turlar, o, an, sansi) {
  const n = sonNo(turlar, o); if (!n) return { ad: 'acik', n: ILK, once: null }; const id = turAdi(o, n); const t = turlar[id]; const ortak = { n, id };
  if (!t.k) return an < t.a + GIRIS ? { ad: 'giris', ...ortak, kalan: t.a + GIRIS - an } : an < t.a + DAMGA ? { ad: 'bekle', ...ortak } : { ad: 'acik', n: n + 1, id: turAdi(o, n + 1), once: null };
  const h = turHesap(id, t, sansi); if (an >= h.inis) return { ad: 'acik', n: n + 1, id: turAdi(o, n + 1), once: { n, id, ...h } };
  return { ad: an < h.basla ? 'kos' : 'havada', ...ortak, ...h, kat: anKat(an - h.basla) };
}
/** Biten son uçuşların katları, yeniden eskiye. */
export function gecmis(turlar, o, an, sansi, kac = 14) { const l = []; for (let n = sonNo(turlar, o); n >= ILK && l.length < kac; n--) { const id = turAdi(o, n); const t = turlar[id]; if (!t?.k) continue; const h = turHesap(id, t, sansi); if (h.inis <= an) l.push({ n, kat: Math.min(AZAMI, h.son) }); } return l; }
/** Turdaki girişler: [{uye, ad, yuva, bahis, kat, odeme, bitti, iade}] */
export function yolcular(kasa, uyeler, id) { const l = []; for (const [uye, k] of Object.entries(kasa ?? {})) for (const yuva of YUVALAR) { const g = k[girisAdi(id, yuva)]; if (g) l.push({ ...g, uye, yuva, ad: String(uyeler?.[uye]?.ad ?? uye) }); } return l.sort((a, b) => a.z - b.z || a.uye.localeCompare(b.uye) || a.yuva - b.yuva); }

/** Üyenin bu oyundaki kazanma oranı: biten girişlerin kaçını kaybolmadan aldı. İadeler sayılmaz. */
export function uyeOrani(kayitlar, o) { const tur = o === 'yi' ? ['yi', 'ucus', 'irtifa'] : [o]; let n = 0; let kazanc = 0; for (const k of Object.values(kayitlar ?? {})) { if (!tur.includes(k.o) || !k.bitti || k.iade) continue; n++; if (k.odeme > 0) kazanc++; } return { n, kazanc, yuzde: n ? Math.round((100 * kazanc) / n) : 0 }; }
/** "2,5" → 250; boş → 0 (kapalı); anlaşılmıyorsa ya da sınır dışındaysa null. */
export function hedefOku(m) { const s = String(m ?? '').trim().replace(/[×x]/gi, '').replace(',', '.').trim(); if (!s) return 0; if (!/^\d{1,3}(\.\d{1,2})?$/.test(s)) return null; const h = Math.round(Number(s) * 100); return h !== 0 && hedefGecerli(h) ? h : null; }
export function tutarOku(m) { const s = String(m ?? '').trim().replace(/\./g, ''); return /^\d{1,4}$/.test(s) && tutarGecerli(Number(s)) ? Number(s) : null; }
/** Eldeki coinin yarısı, giriş sınırları içinde; en küçük girişe yetmiyorsa 0. */
export const yarimPot = (elde) => { const y = Math.min(TUTAR_COK, Math.floor(elde / 2)); return y >= TUTAR_AZ ? y : 0; };
