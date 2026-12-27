// Garaj — günlük turnuva (saf). Eleme ağacı hiçbir yere yazılmaz: kayıtlardan ve oynanan maçlardan hesaplanır, herkeste aynı çıkar.
// Her gün tek oyun: kayıt 20.00'de kapanır ve eşleşmeler belli olur, maçlar 21.00–22.00 arasında oynanır. Bir saat turlara eşit bölünür.
// 1 numaralı turnuva eski haftalık düzendendir (27 Aralık 2026'da biter), günlük turnuvalar 101'den başlar. 2–100 hiç oynanmadı; o kayıtların girişi geri verilir.
import { karma } from '../masa/ortak.js';
import { oturanlar } from '../masa/kmasa-mantik.js';
import { coinKati } from './onemli-gun.js';

const SAAT = 3600_000; const GUN = 24 * SAAT; const HAFTA = 7 * GUN;
const BAZ = Date.parse('2026-12-23T21:00:00+03:00'); // 1. turnuvanın başlangıcı
export const SAMPIYON = 2500;
const ZAM = Date.parse('2026-12-25T17:00:00+03:00');
/** z anında kaydolanın katılım coini; hepsi şampiyonun ödülüne eklenir. Zamdan önce kaydolan eski ücreti öder; ücretsiz özel turnuvada 0. */
export const ucret = (z, no) => (OZEL[no]?.ucretsiz ? 0 : z >= ZAM ? 250 : 50);
/** Şampiyonun taban ödülü, girişler hariç. Önemli günlerde oynanan turnuvada katlanır. */
export const tabanOdul = (no) => (OZEL[no]?.odul ?? (gunluk(no) ? SAMPIYON : 500)) * coinKati(baslama(no));
/** Şampiyonun alacağı coin: taban ödül + ödenen girişler. Son haftalık turnuva eski ödülüyle biter. */
export const odul = (no, oyun, kayit) => tabanOdul(no) + katilanlar(no, oyun, kayit).reduce((n, u) => n + ucret(kayit[no]?.[oyun]?.[u]?.z, no), 0);
export const EN_AZ_KISI = 4;
const DK = 60_000; const UZATMA = SAAT; // son dakikada başlayan maçın bitmesi için
const IKILI = [['pisti', 'kapak'], ['tavla', 'penalti'], ['satranc', 'pisti']]; // her hafta sıradaki ikili
export const AYAR = { pisti: { ek: 5, sure: 600, not: '51 puan' }, kapak: { ek: 20, sure: 600, not: '2 gol' }, penalti: { ek: 5, sure: 600, not: '5 atış' }, tavla: { sure: 600, not: 'tek oyun' }, satranc: { sure: 600, not: 'tek oyun' } };

const ILK = 101; const GUN_BAZ = Date.parse('2026-12-25T21:00:00+03:00'); const ONE_ALINDI = Date.parse('2026-12-25T19:10:00+03:00'); // ilk günlük turnuva 26'sından 25'ine alındı, hepsi bir gün öne kaydı
const GECIS = Date.parse('2026-12-25T16:00:00+03:00'); // günlük düzene geçiş anı
const GUNLUK = ['penalti', 'pisti', 'kapak', 'tombala']; // bir saate sığan oyunlar, sırayla
/** Günlük takvimin dışında, istek üzerine açılan turnuvalar: numara → {oyun, ilan: kaydın açıldığı an, bas, eski: ertelenmeden önceki başlangıç; o saatle yapılan kayıtlar geçerli kalır, ucretsiz: giriş coini yok, odul: şampiyonun taban ödülü, iptal: yarıda bırakıldı, ödülü yok, devral: kayıtları da geçerli sayılan turnuva}. Kayıt maçlar başlayana kadar açıktır; kuralları günlük turnuvayla aynıdır. */
const OZEL = { 901: { oyun: 'penalti', ilan: Date.parse('2026-12-25T22:00:00+03:00'), bas: Date.parse('2026-12-25T22:45:00+03:00'), eski: Date.parse('2026-12-25T22:30:00+03:00') }, 902: { oyun: 'penalti', ilan: Date.parse('2026-12-25T23:00:00+03:00'), bas: Date.parse('2026-12-25T23:20:00+03:00'), ucretsiz: true, odul: 1000, iptal: true }, 903: { oyun: 'penalti', ilan: Date.parse('2026-12-25T23:22:00+03:00'), bas: Date.parse('2026-12-25T23:30:00+03:00'), ucretsiz: true, odul: 1000, devral: 902 } };
/** Günlük turnuva masalarının ayarı: hamle süresi kısa, maçlar birkaç dakikada biter. */
export const GUN_AYAR = { penalti: { ek: 5, sure: 45, not: '5 atış' }, pisti: { ek: 1, sure: 45, not: 'Tek deste' }, kapak: { ek: 20, sure: 45, not: '2 gol' }, tombala: { ek: 1, sure: 60, not: '1 kart' } };
export const GELME = 5 * DK; // maç saatinden sonra masaya gelmek için
const PAY = 15_000; // iki taraf oturduktan sonra oyunun başlaması için
const SON_UZATMA = 12 * DK; // tur bitince süren maçın tamamlanması için: oynanan maç kurayla kesilmesin
const EN_KISA = 10 * DK; // önceki tur uzadıysa sıradaki maça kalan en kısa süre
export const gunluk = (no) => no >= ILK;
const oynanir = (no) => no === 1 || gunluk(no);
export const baslama = (no) => OZEL[no]?.bas ?? (gunluk(no) ? GUN_BAZ + (no - ILK) * GUN : BAZ + (no - 1) * HAFTA);
/** Kaydın kapandığı ve eşleşmelerin belli olduğu an. */
export const kapanis = (no) => OZEL[no]?.bas ?? (gunluk(no) ? baslama(no) - SAAT : baslama(no));
export const bitisi = (no) => baslama(no) + (gunluk(no) ? SAAT : 4 * GUN + SAAT);
export const oyunlari = (no) => (OZEL[no] ? [OZEL[no].oyun] : gunluk(no) ? [GUNLUK[(no - ILK) % GUNLUK.length]] : IKILI[(no - 1) % IKILI.length]);
/** Kaydı önceki turnuvadan taşınan üye mi? */
export const devralindi = (u, no, oyun, kayit) => katilanlar(no, oyun, kayit).includes(u) && !kayit?.[no]?.[oyun]?.[u];
export const yarida = (no) => !!OZEL[no]?.iptal;
/** Kaydı açık olan günlük turnuva: biri kapanınca ertesi günününki açılır. */
export const gunlukKayit = (t) => Math.max(ILK, ILK + Math.floor((t - kapanis(ILK)) / GUN) + 1);
/** Kaydı açık olan turnuva: özel turnuva varsa o, yoksa günlük. */
export const kayitTurnuvasi = (t) => Number(Object.keys(OZEL).find((n) => t >= OZEL[n].ilan && t < OZEL[n].bas)) || gunlukKayit(t);
const sonGunluk = (t) => ILK + Math.floor((t - kapanis(ILK)) / GUN);
/** Eşleşmeleri belli olan son turnuva (maçları bekliyor, sürüyor ya da bitti). */
export const sonTurnuva = (t) => (t >= kapanis(ILK) ? Number(Object.keys(OZEL).findLast((n) => t >= OZEL[n].bas && OZEL[n].bas > kapanis(sonGunluk(t)))) || sonGunluk(t) : t >= BAZ ? 1 : null);
/** Yenisi başlamışken son maçları süren özel turnuvalar. */
const suregelen = (t) => Object.keys(OZEL).map(Number).filter((n) => n !== sonTurnuva(t) && t >= OZEL[n].bas && t < bitisi(n) + SON_UZATMA);
/** Eşleşmeleri belli olup bitmemiş turnuvalar. */
const surenler = (t) => [...(t >= BAZ && t < bitisi(1) + UZATMA ? [1] : []), ...(sonTurnuva(t) >= ILK ? [sonTurnuva(t)] : []), ...suregelen(t)];

/** Geçerli kayıtlar, kura sırasıyla. Takvim bir gün öne alınmadan önce eski kapanış saatiyle yapılan kayıtlar da sayılır. */
export function katilanlar(no, oyun, kayit) { const l = kayitlilar(no, oyun, kayit); if (!OZEL[no]?.devral) return l; return [...new Set([...l, ...kayitlilar(OZEL[no].devral, oyun, kayit)])].sort((a, b) => karma(`${no}|${oyun}|${a}`) - karma(`${no}|${oyun}|${b}`)); }
function kayitlilar(no, oyun, kayit) { return Object.entries(kayit?.[no]?.[oyun] ?? {}).filter(([, k]) => k && (k.b === kapanis(no) || k.b === OZEL[no]?.eski || (gunluk(no) && k.z < ONE_ALINDI && k.b === kapanis(no) + GUN)) && k.z < kapanis(no)).map(([u]) => u).sort((a, b) => karma(`${no}|${oyun}|${a}`) - karma(`${no}|${oyun}|${b}`)); }
export const macAdi = (no, oyun, r, j) => `${no}-${oyun}-${r}-${j}`;

/** Masayı ortak biçime çevirir: {id, acildi, gelen: [üye], basladi, bitti, kazanan: üye | null (berabere)}. */
function macKaydi(id, m) {
  if (m.olusturma !== undefined) return { id, acildi: m.olusturma, gelen: [m.kurucu, m.katilim?.uye].filter(Boolean), oturma: {}, basladi: m.katilim?.zaman, bitti: m.sonuc?.zaman, kazanan: m.sonuc && m.sonuc.kazanan !== 'berabere' ? m.sonuc.kazanan : null, iptal: !!m.iptal };
  const p = Object.entries(m.sonuc?.pay ?? {}).sort((a, b) => b[1] - a[1]); return { id, acildi: m.z, gelen: oturanlar(m).map((x) => x.u), oturma: Object.fromEntries(Object.values(m.oyuncu ?? {}).map((x) => [x.u, x.z ?? m.z])), basladi: m.basla?.z, bitti: m.sonuc?.z, kazanan: p.length && p[0][1] > (p[1]?.[1] ?? 0) ? p[0][0] : null, iptal: !!m.iptal };
}
/** Turnuva masalarını maç adına göre toplar. */
export function turnuvaMaclari(masalar, kmasalar) { const g = {}; for (const l of [masalar, kmasalar]) for (const [id, m] of Object.entries(l ?? {})) if (m.tur && m.izin) (g[m.tur] ??= []).push({ ...macKaydi(id, m), izin: [m.izin[0], m.izin[1]].sort().join('|') }); for (const l of Object.values(g)) l.sort((a, b) => a.acildi - b.acildi); return g; }

/** Günlük turnuvada bir maç: saati gelince iki rakip kendi telefonundan girer. Beş dakika içinde gelmeyen elenir, berabere biten maç hemen yeniden oynanır. */
function gunlukMac(m, l, t) {
  const kura = (z) => ({ ...m, kazanan: karma(`${m.ad}|kura`) % 2 ? m.a : m.b, neden: 'kura', z }); let bas = m.vade; let bekleyen = new Set(); let masa;
  for (const x of l) {
    const son = Math.min(bas + GELME, m.son); if (x.basladi && x.basladi <= son + PAY) {
      if (!x.bitti || x.bitti > m.son + SON_UZATMA) return t < m.son + SON_UZATMA ? { ...m, masa: x.id, suruyor: true } : kura(m.son + SON_UZATMA);
      if (x.kazanan) return { ...m, kazanan: x.kazanan, neden: 'mac', masa: x.id, z: x.bitti };
      bas = x.bitti; bekleyen = new Set(); masa = undefined; if (bas >= m.son) return kura(bas); continue;
    }
    if (x.iptal) continue; for (const u of x.gelen) if ((x.oturma[u] ?? x.acildi) <= son) bekleyen.add(u); masa = x.id;
  }
  const son = Math.min(bas + GELME, m.son); if (t < son + PAY) return { ...m, masa, gelme: son, tekrar: bas !== m.vade }; return bekleyen.size === 1 ? { ...m, kazanan: [...bekleyen][0], neden: 'gelmedi', z: son + PAY } : kura(son + PAY);
}
/**
 * Eleme ağacı: {kisi, iptal, turlar: [[{a, b, ad, son, kazanan, neden, masa, z}]], sampiyon: {u, z} | null}
 * acilis: günlük turnuvada maça girilebilen an; önceki turun bütün maçları bitince beklemeden açılır. vade: planlı saat, gelmeyen buna göre elenir (erken açılan tur kimseyi erken elemez). gelme: masaya gelmek için son an
 * neden: 'mac' oynandı, 'bay' rakipsiz geçti, 'gelmedi' rakibi masaya gelmedi, 'kura' maç oynanmadı.
 */
export function agac(no, oyun, kayit, maclar, t) {
  const kisi = katilanlar(no, oyun, kayit); const bas = baslama(no); if (t < kapanis(no) || !oynanir(no)) return { kisi, turlar: [], sampiyon: null }; if (kisi.length < EN_AZ_KISI || OZEL[no]?.iptal) return { kisi, iptal: true, turlar: [], sampiyon: null };
  const R = Math.ceil(Math.log2(kisi.length)); const bay = 2 ** R - kisi.length; const kuyruk = [...kisi]; const turlar = []; const aralik = (bitisi(no) - bas) / R;
  for (let r = 0; r < R; r++) {
    const son = bas + (r + 1) * aralik; const turBitti = r && turlar[r - 1].every((x) => x.kazanan) ? Math.max(...turlar[r - 1].map((x) => x.z)) : Infinity; turlar.push(Array.from({ length: 2 ** (R - 1 - r) }, (_, j) => {
      const ad = macAdi(no, oyun, r, j); const m = r ? { a: turlar[r - 1][2 * j].kazanan, b: turlar[r - 1][2 * j + 1].kazanan } : { a: kuyruk.shift(), b: j < bay ? undefined : kuyruk.shift() }; Object.assign(m, { ad, son });
      if (!r && m.b === undefined) return { ...m, kazanan: m.a, neden: 'bay', z: bas }; if (gunluk(no)) { m.vade = Math.max(son - aralik, r ? turlar[r - 1][2 * j].z ?? 0 : 0, r ? turlar[r - 1][2 * j + 1].z ?? 0 : 0); m.acilis = Math.min(m.vade, turBitti); m.son = Math.max(son, m.vade + EN_KISA); } if (!m.a || !m.b) return m;
      const l = (maclar[ad] ?? []).filter((x) => x.izin === [m.a, m.b].sort().join('|') && x.gelen.every((u) => u === m.a || u === m.b)).filter((x) => gunluk(no) || !x.iptal); if (gunluk(no)) return gunlukMac(m, l, t); const oyn = l.find((x) => x.kazanan && x.basladi <= son && x.bitti <= son + UZATMA); if (oyn) return { ...m, kazanan: oyn.kazanan, neden: 'mac', masa: oyn.id, z: oyn.bitti };
      const acik = l.filter((x) => !x.bitti).at(-1); m.masa = acik?.id; m.suruyor = !!acik?.basladi; if (t < son || (m.suruyor && acik.basladi <= son && t < son + UZATMA)) return m;
      const bekleyen = [...new Set(l.filter((x) => !x.basladi && x.acildi <= son).flatMap((x) => x.gelen))]; const z = acik?.basladi && acik.basladi <= son ? son + UZATMA : son; if (bekleyen.length === 1) return { ...m, kazanan: bekleyen[0], neden: 'gelmedi', z };
      return { ...m, kazanan: karma(`${ad}|kura`) % 2 ? m.a : m.b, neden: 'kura', z };
    }));
  }
  const f = turlar[R - 1][0]; return { kisi, turlar, sampiyon: f.kazanan ? { u: f.kazanan, z: f.z } : null };
}
/** Bitmiş turnuvaların şampiyonluk ödülleri: [{u, n, z, no, oyun}]. */
export function oduller(kayit, masalar, kmasalar, t) {
  const l = []; const nolar = Object.keys(kayit ?? {}).map(Number).filter((n) => Number.isInteger(n) && oynanir(n) && kapanis(n) <= t); if (!nolar.length) return l; const m = turnuvaMaclari(masalar, kmasalar);
  for (const no of nolar) for (const oyun of oyunlari(no)) { const a = agac(no, oyun, kayit, m, t); if (a.sampiyon) l.push({ ...a.sampiyon, n: odul(no, oyun, kayit), no, oyun }); } return l;
}
/** Ödüllerden son biten ücretli turnuvanın şampiyonu ya da null; ücretsiz turnuvalar sayılmaz. */
export const ucretliSampiyon = (l) => l.filter((x) => !OZEL[x.no]?.ucretsiz).sort((a, b) => b.z - a.z)[0] ?? null;
/** Sayfanın üstündeki geri sayım: süren turnuvanın bitişi, yoksa sıradakinin başlangıcı: {no, oyun, hedef, suruyor}. */
export function geriSayim(kayit, masalar, kmasalar, t) {
  const sn = sonTurnuva(t); if (gunluk(sn) && t < bitisi(sn)) { const oyun = oyunlari(sn)[0]; const a = agac(sn, oyun, kayit, turnuvaMaclari(masalar, kmasalar), t); if (!a.iptal && !a.sampiyon) return { no: sn, oyun, suruyor: t >= baslama(sn), hedef: t >= baslama(sn) ? bitisi(sn) : baslama(sn) }; }
  const no = kayitTurnuvasi(t); return { no, oyun: oyunlari(no)[0], hedef: baslama(no), suruyor: false };
}
/** Turnuva başlayalı beş dakika olmadıysa katılanların geçidi: {no, oyun, kisi}, yoksa null. */
export function acilisGecidi(kayit, t) { const no = sonTurnuva(t); if (!gunluk(no) || OZEL[no]?.iptal || t < baslama(no) || t >= baslama(no) + GELME) return null; const oyun = oyunlari(no)[0]; const kisi = katilanlar(no, oyun, kayit); return kisi.length >= EN_AZ_KISI ? { no, oyun, kisi } : null; }
/** Ödenen giriş coinleri: [{u, z, n: ücret, no, oyun, iade: geri verildiği an | null}]. Dört kişi olmazsa giriş geri verilir. */
export function girisler(kayit, t) { return Object.keys(kayit ?? {}).map(Number).filter((n) => Number.isInteger(n) && n >= 1).flatMap((no) => oyunlari(no).flatMap((oyun) => { const l = katilanlar(no, oyun, kayit); const iade = l.length < EN_AZ_KISI && t >= kapanis(no) ? kapanis(no) : null; return l.map((u) => { const z = kayit[no]?.[oyun]?.[u]?.z; return { u, z, n: ucret(z, no), no, oyun, iade: oynanir(no) ? iade : Math.max(z, GECIS) }; }).filter((g) => g.n); })); }
/** Üyenin eşleşmesi belli, sonucu belli olmayan turnuva maçları: [{no, oyun, r, m, R}]. */
export function maclarim(u, kayit, masalar, kmasalar, t) { if (!u) return []; const g = turnuvaMaclari(masalar, kmasalar); return surenler(t).flatMap((no) => oyunlari(no).flatMap((oyun) => { const a = agac(no, oyun, kayit, g, t); return a.turlar.flatMap((l, r) => l.filter((m) => m.a && m.b && !m.kazanan && (m.a === u || m.b === u)).map((m) => ({ no, oyun, r, m, R: a.turlar.length }))); })); }
/** Günlük turnuvada üyenin sıradaki maçı; rakibi önceki turdan bekleniyorsa m.a ya da m.b boştur ve adaylar o maçtaki iki kişidir. Elendiyse ya da turnuvada değilse null. */
export function siradakiMacim(u, kayit, masalar, kmasalar, t) { const son = sonTurnuva(t); const l = [son, ...suregelen(t)].map((no) => turnuvadakiMacim(no, u, kayit, masalar, kmasalar, t)).filter(Boolean); return l.find((x) => x.m.suruyor) ?? l[0] ?? null; }
function turnuvadakiMacim(no, u, kayit, masalar, kmasalar, t) {
  if (!u || !no || !gunluk(no)) return null; const oyun = oyunlari(no)[0]; const a = agac(no, oyun, kayit, turnuvaMaclari(masalar, kmasalar), t); if (!a.kisi.includes(u)) return null;
  for (const [r, l] of a.turlar.entries()) for (const [j, m] of l.entries()) if (!m.kazanan && (m.a === u || m.b === u)) { const rakip = m.a === u ? m.b : m.a; const o = r && !rakip ? a.turlar[r - 1][2 * j + (m.a === u ? 1 : 0)] : null; return { no, oyun, r, m, R: a.turlar.length, rakip, adaylar: o ? [o.a, o.b].filter(Boolean) : [] }; }
  return null;
}
/** Maça şimdi girilebilir mi? Günlük turnuvada maç saatinde açılır. */
export const girilir = (m, t) => !m.acilis || t >= m.acilis;
/** Bu maç için sıradaki masanın kimliği iki telefonda aynı çıkar: açık masa varsa o, yoksa biten ya da kapananlardan sonraki. */
export function masaKimligi(m, masalar, kmasalar) { if (m.masa) return m.masa; return `t${m.ad}-${(turnuvaMaclari(masalar, kmasalar)[m.ad] ?? []).length}`; }
export const turAdi = (r, R) => ['Final', 'Yarı final', 'Çeyrek final', 'Son 16', 'Son 32'][R - 1 - r] ?? `${r + 1}. tur`;
/** Turnuvalar kartındaki tuş: ücreti yazar; coin yetiyorsa dokununca kaydeder. */
export const katilTusu = (giris, para) => (para < giris ? { yazi: `Coin yetmiyor, giriş ${giris} coin`, katil: false } : { yazi: giris ? `Katıl, ${giris} coin` : 'Ücretsiz katıl', katil: true });
