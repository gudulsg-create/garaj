// Garaj — canlı coin defteri: kayıtları dinler, bakiyeyi hesaplar, günlük +100'ü yazar. Bütün coinli ekranlar buradan okur.
import { KANAL, GIRIS, DAMGA, YUVALAR, UCUS_TURU, sonNo, turAdi, girisAdi } from '../oyunlar/ucus/tur.js';
import { onlineMumkun, dinle, yaz, birKez } from './bulut.js';
import { uyeDinle, aktifUye, lakaplariAl } from './online.js';
import { lakapli } from './hesap.js';
import { maclariHazirla } from './iddaa-mantik.js';
import { defter, gunNo, ayrilan, topluHediye } from './coin-mantik.js';

const d = { maclarHam: null, avrupa: [], macHata: false, maclar: [], kuponlar: {}, yonetim: {}, masalar: {}, kasa: {}, ucuslar: {}, turlar: {}, turHata: false, kmasalar: {}, gunluk: {}, hediye: {}, turnuva: {}, ligKatilim: {}, ligCoin: {}, ligHarca: {}, ligSezon: {}, lig: {}, bot: {}, borc: {}, borcHata: false, bulusma: {}, anket: {}, uyeler: {}, defter: defter({}), hazir: false, hata: false, salonHata: false, kasaHata: false, fark: 0, gunlukGeldi: false };
const dinleyenler = new Set(); const gelen = new Set(); const YOLLAR = { uyeler: 'uyeler', gunluk: 'coin/gunluk', kuponlar: 'iddaa/kuponlar', yonetim: 'iddaa/yonetim', masalar: 'masalar', kasa: 'kasa', ucuslar: 'ucuslar', turlar: 'turlar', kmasalar: 'kmasa' };
let basladi = false; let kapatlar = []; let bekleyen = false; let yazilan = null; let baglanti = 0;

export const coinVerisi = () => d;
// Lakap değişince üye adları yenilenir.
uyeDinle(() => { if (!d.uyelerHam) return; const y = lakapli(d.uyelerHam, lakaplariAl()); if (JSON.stringify(y) !== JSON.stringify(d.uyeler)) { d.uyeler = y; hesapla(); } });
export const simdi = () => Date.now() + d.fark; // sunucu saati
/** Oynanabilir coin: bakiye − açtığı masalara ayırdığı. */
export const kullanilabilir = (u) => d.defter.uye(u).bakiye - ayrilan(d.masalar, u, d.kmasalar, simdi());
export const ayrilanCoin = (u) => ayrilan(d.masalar, u, d.kmasalar, simdi());

// Yazılan kayıt sunucuya ulaşana kadar telefonda tahmini saat taşır; sonucu yanlış göstermemek için onaylanana dek sayılmaz.
const onaysiz = new Set(); // "id" ya da "id/hamle"
export const onayBekle = (k) => onaysiz.add(k);
export function onayla(k) { onaysiz.delete(k); hesapla(true); }
let ucusSaati;
function kasaOnayli() {
  if (!onaysiz.size) return d.kasa; const u = aktifUye()?.id; const l = {};
  for (const [id, k] of Object.entries(d.kasa[u] ?? {})) if (!onaysiz.has(id)) l[id] = k.h ? { ...k, h: Object.fromEntries(Object.entries(k.h).filter(([n]) => !onaysiz.has(`${id}/${n}`))) } : k;
  for (const [id, k] of Object.entries(l)) if (UCUS_TURU.has(k.o) && onaysiz.has(id + '/al')) l[id] = { ...k, al: null };
  return { ...d.kasa, [u]: l };
}

// Defter bütün kayıtlardan hesaplanır. Peş peşe gelen olaylarda telefonu kilitlemesin diye son hesabın dört katı kadar ara verilir (en çok 400 ms).
// hemen: kullanıcının kendi işlemi ve biten uçuş beklemez.
let sonSure = 0; let sonBitis = 0; let araSaati;
function hesapla(hemen = false) {
  if (bekleyen === 'simdi' || (bekleyen && hemen !== true)) return;
  const ara = hemen === true ? 0 : Math.min(400, sonSure * 4) - (performance.now() - sonBitis); clearTimeout(araSaati);
  const calis = () => {
    const bas = performance.now(); bekleyen = false;
    d.maclar = maclariHazirla(d.maclarHam && [...d.maclarHam, ...d.avrupa], d.yonetim);
    d.hazir = !!d.maclarHam && Object.keys(YOLLAR).every((k) => gelen.has(k));
    d.hediye = { ...d.hediye, ...topluHediye(d.uyeler) };
    d.lig = { katilim: d.ligKatilim, coin: d.ligCoin, harca: d.ligHarca, sezon: d.ligSezon }; d.defter = defter({ ...d, simdi: simdi(), kasa: kasaOnayli() }); gunlukAl();
    clearTimeout(ucusSaati);
    let bitis = Infinity;
    for (const liste of Object.values(d.defter.kasa)) for (const x of Object.values(liste)) {
      if (UCUS_TURU.has(x.o) && !x.bitti) bitis = Math.min(bitis, x.bitis);
    }
    if (Number.isFinite(bitis)) ucusSaati = setTimeout(() => hesapla(true), Math.max(1, bitis - simdi() + 1));
    dinleyenler.forEach((f) => { try { f(d); } catch (e) { console.error(e); } }); sonBitis = performance.now(); sonSure = sonBitis - bas;
  };
  if (ara > 4) { bekleyen = 'sonra'; araSaati = setTimeout(calis, ara); } else { bekleyen = 'simdi'; queueMicrotask(calis); }
}

async function gunlukAl() {
  const u = aktifUye(); const gun = gunNo(simdi()); const k = `${u?.id}/${gun}`;
  if (!u || d.salonHata || !gelen.has('gunluk') || !gelen.has('fark') || d.gunluk[u.id]?.[gun] || yazilan === k) return;
  yazilan = k;
  try { await yaz(`coin/gunluk/${k}`, { '.sv': 'timestamp' }); d.gunlukGeldi = true; hesapla(); } catch { /* kurallar eski ya da bağlantı yok; sonraki açılışta yeniden denenir */ }
}

async function maclariGetir() {
  const al = async (ad) => { const r = await fetch(`data/${ad}.json?v=${Math.floor(Date.now() / 60000)}`); if (r.status === 404 && ad !== 'iddaa') return []; if (!r.ok) throw new Error(); return (await r.json()).maclar; };
  try { const [a, b, c] = await Promise.all([al('iddaa'), al('avrupa'), al('ligler')]); d.avrupa = [...b, ...c]; d.maclarHam = a; d.macHata = false; } catch { d.macHata = true; }
  hesapla();
}

async function canliyaBagla() {
  const nesil = ++baglanti; const eski = () => nesil !== baglanti;
  const ac = async (ad, yol, al) => { const k = await dinle(yol, (v) => { if (eski()) return; al(v); gelen.add(ad); hesapla(); }, () => { if (eski()) return; if (ad === 'turlar') { d.turHata = true; gelen.add(ad); } else if (ad === 'ucuslar' || ad === 'kasa' || ad === 'kmasalar') { d.kasaHata = true; gelen.add(ad); } else if (ad === 'gunluk' || ad === 'masalar') { d.salonHata = true; gelen.add(ad); } else d.hata = true; hesapla(); }); if (eski()) k(); else kapatlar.push(k); }; // salon kuralları eskiyse iddaa yine çalışır
  for (const [ad, yol] of [['hediye', 'coin/hediye'], ['turnuva', 'turnuva'], ['ligKatilim', 'lig/katilim'], ['ligCoin', 'lig/coin'], ['ligHarca', 'lig/harca'], ['ligSezon', 'lig/sezon'], ['bot', 'bot'], ['borc', 'borc'], ['bulusma', 'bulusma'], ['anket', 'anket']]) dinle(yol, (v) => { if (eski()) return; d[ad] = v ?? {}; hesapla(); }, () => { if (ad === 'borc' && !eski()) { d.borcHata = true; hesapla(); } }).then((k) => { if (eski()) k(); else kapatlar.push(k); }).catch(() => {}); // kurallar eskiyse yalnız bu kısım boş kalır
  try { await Promise.all([ac('fark', '.info/serverTimeOffset', (v) => { d.fark = v ?? 0; }), ...Object.entries(YOLLAR).map(([ad, yol]) => ac(ad, yol, (v) => { if (ad === 'uyeler') { d.uyelerHam = v ?? {}; d.uyeler = lakapli(d.uyelerHam, lakaplariAl()); } else d[ad] = v ?? {}; }))]); } catch { if (!eski()) { d.hata = true; hesapla(); } }
}
function birak() { baglanti++; kapatlar.forEach((k) => k()); kapatlar = []; gelen.clear(); yazilan = null; Object.assign(d, { hazir: false, hata: false, salonHata: false, kasaHata: false, turHata: false, borcHata: false, gunlukGeldi: false }); for (const k of Object.keys(YOLLAR)) d[k] = {}; d.hediye = {}; d.turnuva = {}; d.ligKatilim = {}; d.ligCoin = {}; d.ligHarca = {}; d.ligSezon = {}; d.bot = {}; d.borc = {}; d.bulusma = {}; d.anket = {}; }

const kopuk = () => d.hata || d.salonHata || d.kasaHata;
/** Bağlantıyı baştan kurar ("Yeniden dene" düğmesi ve hata varken uygulamaya dönüş). */
export function yenidenBaglan() { if (!aktifUye()) return; birak(); canliyaBagla(); if (d.macHata) maclariGetir(); hesapla(); }
export const baglantiHatasi = (ne) => `<section class="kart bag-hata" role="alert"><h3>${ne}</h3><p>Bağlantı koptu. Coinlerin ve masaların duruyor.</p><button class="ana" data-baglan>Yeniden dene</button></section>`;

/** Giriş süresi dolan turun kalkışını sunucu saatiyle damgalar; ilk damga geçerlidir. Önce yolcular dener, sonra açık olan herkes. */
let damgaBekliyor = false;
async function ortakKalkis() {
  const u = aktifUye(); if (!u || !d.hazir || damgaBekliyor || d.turHata) return; const an = simdi();
  for (const o of Object.keys(KANAL)) {
    const n = sonNo(d.turlar, o); if (!n) continue; const id = turAdi(o, n); const t = d.turlar[id]; const ben = YUVALAR.some((y) => d.kasa[u.id]?.[girisAdi(id, y)]);
    if (t.k || an < t.a + GIRIS + (ben ? 0 : 1500) || an >= t.a + DAMGA) continue; damgaBekliyor = true;
    try { await birKez(`turlar/${id}/k`, { '.sv': 'timestamp' }); } catch { /* süre dolana kadar yeniden denenir, damgasız tur iade eder */ } finally { damgaBekliyor = false; }
  }
}

/** Uygulama açılışında bir kez çağrılır. */
export function coinBaslat() {
  if (basladi) return; basladi = true; setInterval(ortakKalkis, 200); let kim = null;
  setInterval(() => { if (document.visibilityState === 'visible' && Object.keys(d.turnuva).length) hesapla(); }, 60_000); // turnuva saatle ilerler
  maclariGetir(); setInterval(() => { if (document.visibilityState === 'visible') maclariGetir(); }, 5 * 60_000);
  document.addEventListener('click', (e) => { if (e.target.closest?.('[data-baglan]')) yenidenBaglan(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && kopuk()) yenidenBaglan(); });
  if (onlineMumkun()) uyeDinle((u) => { if ((u?.id ?? null) === kim) return; kim = u?.id ?? null; birak(); if (u) canliyaBagla(); hesapla(); });
}
export function coinDinle(f) { dinleyenler.add(f); f(d); return () => dinleyenler.delete(f); }
export const COIN_SVG = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#ffd23f" stroke="#141210" stroke-width="2"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#141210" stroke-width="1.6"/><path d="M12 8.6v6.8" stroke="#141210" stroke-width="2.2" stroke-linecap="round"/></svg>';
