// Pasaparolla — saf oyun mantığı (harf çemberi, pas, kişi başına süre). Fonksiyonlar yeni nesne döner.

const kopya = (o) => JSON.parse(JSON.stringify(o));
const karistir = (a, rastgele) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rastgele() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};

export const SURELER = [120, 180, 240, 300]; // saniye, kişi başına
export const EN_COK = 4;

// ---------- Cevap denetimi ----------
const SADE = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
/** Büyük küçük harf, boşluk, noktalama ve Türkçe karakter farkını siler. */
export const sade = (s) => String(s ?? '').normalize('NFC').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => SADE[c]).replace(/[^a-z0-9]/g, '');

/** İki sözcük arasında en çok bir harf eksik, fazla ya da farklı mı? */
export function birHarf(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1);
}

/** baska: bankadaki bütün cevapların sade hali; "İrlanda" yazan "İzlanda" bilmiş sayılmasın diye. */
export function dogruMu(yazilan, cevaplar, baska = new Set()) {
  const y = sade(yazilan);
  if (!y) return false;
  return cevaplar.some((c) => {
    const d = sade(c);
    return y === d || (d.length >= 6 && y[0] === d[0] && !baska.has(y) && birHarf(y, d));
  });
}

// ---------- Soru seçimi ----------
/** Her oyuncuya her harften ayrı soru. Hiç sorulmamışlar önce, sonra en eskiler. kullanilan: ilk cevapların listesi, yenisi sonda. */
export function soruSec({ sorular, harfler, adet, kullanilan = [], rastgele = Math.random }) {
  const yas = new Map(kullanilan.map((c, i) => [c, i]));
  const cemberler = Array.from({ length: adet }, () => []);
  for (const h of harfler) {
    const l = karistir(sorular[h], rastgele).sort((a, b) => (yas.get(a.c[0]) ?? -1) - (yas.get(b.c[0]) ?? -1)).slice(0, adet);
    if (l.length < adet) throw new Error(`${h} harfinde yeterli soru yok.`);
    karistir(l, rastgele).forEach((x, i) => cemberler[i].push({ h, c: x.c, s: x.s, d: null }));
  }
  return cemberler;
}

// ---------- Oyun ----------
export function yeniOyun({ adlar, sure, cemberler }) {
  const l = (adlar ?? []).map((a) => String(a ?? '').trim());
  if (!l.length || l.length > EN_COK) throw new Error(`1 ile ${EN_COK} arasında oyuncu olmalı.`);
  if (l.some((a) => !a)) throw new Error('Her oyuncunun adı olmalı.');
  if (new Set(l.map((a) => a.toLocaleLowerCase('tr'))).size !== l.length) throw new Error('Oyuncu adları farklı olmalı.');
  if (!SURELER.includes(sure)) throw new Error('Süre seçilmeli.');
  return {
    oyuncular: l.map((ad, i) => ({ ad, kalan: sure * 1000, cember: cemberler[i], yer: 0 })),
    sure, sira: 0,
    asama: 'hazir', // hazir: süre durur, sıradaki başlamayı bekler | oyun: süre işler | bitti
    bas: null, // sürenin işlemeye başladığı an
    son: null, // son cevap: { oyuncu, yer, sonuc }
  };
}

export const kalanSure = (o, simdi) => Math.max(0, o.oyuncular[o.sira].kalan - (o.asama === 'oyun' ? Math.max(0, simdi - o.bas) : 0));
export const siradakiSoru = (o) => o.oyuncular[o.sira].cember[o.oyuncular[o.sira].yer];
export const say = (p, d) => p.cember.filter((x) => x.d === d).length;
const acik = (x) => x.d === null || x.d === 'pas';
const oynar = (p) => p.kalan > 0 && p.cember.some(acik);

/** İmleci sıradaki açık harfe götürür. */
function ilerlet(p) {
  const n = p.cember.length;
  for (let i = 1; i <= n; i++) { const y = (p.yer + i) % n; if (acik(p.cember[y])) { p.yer = y; return; } }
}
/** Sırayı oynayabilen bir sonrakine verir; yalnız kendisi kaldıysa süre durmadan sürer. */
function devret(o, simdi) {
  const n = o.oyuncular.length;
  for (let i = 1; i <= n; i++) {
    const s = (o.sira + i) % n;
    if (!oynar(o.oyuncular[s])) continue;
    if (s === o.sira) return;
    o.sira = s; o.asama = 'hazir'; o.bas = null; return;
  }
  o.asama = 'bitti'; o.bas = null;
}
function sureyiIsle(o, simdi) { const k = kalanSure(o, simdi); o.oyuncular[o.sira].kalan = k; o.bas = simdi; return k; }

export function basla(oyun, simdi) {
  if (oyun.asama !== 'hazir') throw new Error('Tur zaten başladı.');
  return { ...kopya(oyun), asama: 'oyun', bas: simdi };
}

/** Süreyi durdurur (sayfa kapanınca, telefon kilitlenince). */
export function durdur(oyun, simdi) {
  if (oyun.asama !== 'oyun') return oyun;
  const o = kopya(oyun);
  if (sureyiIsle(o, simdi) <= 0) { devret(o, simdi); return o; }
  o.asama = 'hazir'; o.bas = null;
  return o;
}

/** sonuc: 'dogru' | 'yanlis' | 'pas'. Süre dolmuşsa cevap sayılmaz, sıra geçer. */
export function cevapla(oyun, sonuc, simdi) {
  if (oyun.asama !== 'oyun') throw new Error('Şu an cevaplanacak soru yok.');
  const o = kopya(oyun);
  const p = o.oyuncular[o.sira];
  if (sureyiIsle(o, simdi) <= 0) { o.son = { oyuncu: o.sira, yer: p.yer, sonuc: 'sure' }; devret(o, simdi); return o; }
  p.cember[p.yer].d = sonuc;
  o.son = { oyuncu: o.sira, yer: p.yer, sonuc };
  ilerlet(p);
  if (sonuc !== 'dogru' || !oynar(p)) devret(o, simdi);
  return o;
}

/** Son cevabın kararını çevirir (yanlış basıldıysa ya da yazım yüzünden yanlış sayıldıysa). */
export function duzelt(oyun, simdi) {
  if (!['dogru', 'yanlis'].includes(oyun.son?.sonuc)) throw new Error('Düzeltilecek cevap yok.');
  const o = kopya(oyun);
  const { oyuncu, yer, sonuc } = o.son; const p = o.oyuncular[oyuncu];
  if (o.asama === 'oyun') sureyiIsle(o, simdi);
  const yeni = sonuc === 'dogru' ? 'yanlis' : 'dogru';
  p.cember[yer].d = yeni; o.son.sonuc = yeni;
  if (o.asama === 'bitti') return o;
  if (yeni === 'yanlis' && o.sira === oyuncu) devret(o, simdi);
  else if (yeni === 'dogru' && o.sira !== oyuncu && oynar(p)) { o.sira = oyuncu; o.asama = 'hazir'; o.bas = null; }
  return o;
}

/** Sıralama: çok doğru, eşitse az yanlış. İkisi de eşitse aynı derece. */
export function siralama(o) {
  const l = o.oyuncular.map((p, i) => ({ i, ad: p.ad, dogru: say(p, 'dogru'), yanlis: say(p, 'yanlis') })).sort((a, b) => b.dogru - a.dogru || a.yanlis - b.yanlis);
  l.forEach((x, i) => { const u = l[i - 1]; x.derece = u && u.dogru === x.dogru && u.yanlis === x.yanlis ? u.derece : i + 1; });
  return l;
}
