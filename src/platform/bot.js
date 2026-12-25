import { kapaliMasa } from './kapali-masa.js';
// Garaj — botlu masalar: masa bu telefonda durur (veritabanına yazılmaz), ekranlar gerçek masalarla aynıdır.
// Coinli oyunun yalnız başlangıcı ve sonucu deftere yazılır: bot/<üye>/<id> = {o, b, n, z, s: {p, z}}. Yarıda bırakılan oyunun coini gider.
import { onlineMumkun, yaz as uzagaYaz } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { coinVerisi, kullanilabilir, simdi } from './coin.js';
import { botHakki, gunNo } from './coin-mantik.js';
import { botAgaci, agacYaz, agacOku, botIsi, botOdemesi, botMu, botAdi, botOyunu } from '../masa/bot-masa.js';
import { KMASA, oturanlar } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI } from '../masa/masa-mantik.js';
import { kmasaSayfasi } from './kmasa.js';
import { masaSayfasi } from './masa.js';

const ON = 'garaj-bot-'; const ZAMAN = { '.sv': 'timestamp' };
const yazilan = new Set(); // sonucu deftere geçmiş oyunlar
const getir = (id) => { try { return JSON.parse(localStorage.getItem(ON + id)); } catch { return null; } };
const sakla = (id, a) => { if (yazilan.has(id)) a.yazildi = true; try { localStorage.setItem(ON + id, JSON.stringify(a)); return true; } catch { return false; } };
const hepsi = () => { const l = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(ON)) { const id = k.slice(ON.length); const a = getir(id); if (a?.masa?.[id]) l.push([id, a]); } } } catch { /* yok say */ } return l; };
const acilis = (m) => m.z ?? m.olusturma;

/** Bugün kalan coinli bot oyunu hakkı. */
export const kalanBot = (u) => { const g = gunNo(simdi()); return Math.max(0, botHakki(coinVerisi().defter.seri?.[u], g) - Object.values(coinVerisi().bot?.[u] ?? {}).filter((k) => gunNo(k.z) === g).length); };
export const botRakipleri = (a, id) => { const m = a.masa[id]; return (KMASA[m.oyun] ? oturanlar(m).map((x) => x.u) : [m.katilim.uye]).filter(botMu).map(botAdi); };
/** Bu telefonda yarım duran oyunlar, yeniden eskiye. */
export const surenBotlar = () => { const u = aktifUye()?.id ?? 'ben'; return hepsi().filter(([id, a]) => !kapaliMasa(a.masa[id].oyun) && !a.masa[id].sonuc && a.ben.id === u).sort((x, y) => acilis(y[1].masa[y[0]]) - acilis(x[1].masa[x[0]])).slice(0, 5); };

const yolda = new Set(); // yazılmakta olan sonuçlar
/** Bitmiş ama daha deftere yazılmamış sonuçları yazar (bağlantı koptuysa sonraki açılışta yeniden denenir). */
export async function botOdemeleri() {
  const u = aktifUye(); if (!u || !onlineMumkun()) return;
  for (const [id, a] of hepsi()) { const p = botOdemesi(a, id); if (!a.coinli || a.yazildi || a.ben.id !== u.id || p === null || yolda.has(id) || yazilan.has(id)) continue; if (coinVerisi().bot?.[u.id]?.[id]?.s) { yazilan.add(id); a.yazildi = true; sakla(id, a); continue; } yolda.add(id); try { await uzagaYaz(`bot/${u.id}/${id}/s`, { p, z: ZAMAN }); } catch (e) { if (!/permission/i.test(e.message) || coinVerisi().bot?.[u.id]?.[id]?.s === undefined) continue; } finally { yolda.delete(id); } yazilan.add(id); const y = getir(id); if (y) { y.yazildi = true; sakla(id, y); } }
}
/** Eski bitmiş oyunları telefondan siler. */
function temizle() { const bitmis = hepsi().filter(([id, a]) => a.masa[id].sonuc && (!a.coinli || a.yazildi)).sort((x, y) => acilis(y[1].masa[y[0]]) - acilis(x[1].masa[x[0]])); for (const [id] of bitmis.slice(3)) try { localStorage.removeItem(ON + id); } catch { /* yok say */ } const t = simdi(); for (const [id, a] of hepsi()) if (t - acilis(a.masa[id]) > 7 * 86400_000) try { localStorage.removeItem(ON + id); } catch { /* yok say */ } }

/** Oyunu kurar ve sayfasına gider. secim: {oyun, bahis, ek, bot}. Coinliyse önce deftere yazar. */
export async function botBaslat(secim, ad) {
  const u = aktifUye(); if (kapaliMasa(secim.oyun) || !botOyunu(secim.oyun)) return; const bahis = u ? secim.bahis : 0; if (bahis && kalanBot(u.id) < 1) throw new Error('Bugünkü coinli bot hakkın bitti. Coinsiz oynayabilirsin.'); if (bahis && kullanilabilir(u.id) < bahis) throw new Error(`Bu bahse coinin yetmiyor: oynanabilir coinin ${kullanilabilir(u.id)}.`);
  temizle(); const id = `${Math.floor(simdi() / 1000).toString(36)}${Math.random().toString(36).slice(2, 7)}`; const a = botAgaci(id, { ...secim, bahis }, u ? { id: u.id, ad: u.ad } : { id: 'ben', ad: ad || 'Sen' }, simdi()); a.coinli = !!bahis;
  if (bahis) await uzagaYaz(`bot/${u.id}/${id}`, { o: secim.oyun, b: bahis, n: secim.bot + 1, z: ZAMAN }); if (!sakla(id, a)) throw new Error('Telefonunda yer yok ya da gizli sekmedesin, oyun kaydedilemedi.'); location.hash = `#bot/${id}`;
}

export function botSayfasi(dis, id) {
  const a = getir(id); let kapandi = false; let saat = null; let tur = false; const ekran = new Set(); const izleyen = new Set();
  if (!a?.masa?.[id] || kapaliMasa(a.masa[id].oyun)) { dis.innerHTML = `<div class="on-sayfa ms-sayfa"><div class="oyunust"><a class="kucuk geri" href="#salon">← Salon</a><h2>Bot masası</h2></div><section class="kart"><p>Bu oyun bu telefonda yok. Botlu oyunlar başladıkları telefonda durur.</p><a class="dugme ana" href="${aktifUye() ? '#salon' : '#misafir'}">Yeni oyun</a></section></div>`; return () => {}; }
  const masa = () => a.masa[id]; const uyeler = { [a.ben.id]: { ad: a.ben.ad } }; for (const b of KMASA[masa().oyun] ? oturanlar(masa()).map((x) => x.u) : [masa().katilim.uye]) if (botMu(b)) uyeler[b] = { ad: botAdi(b) };
  const ilgili = (x, y) => x === y || x.startsWith(`${y}/`) || y.startsWith(`${x}/`);
  const haber = (yol) => { for (const z of [...izleyen]) if (ilgili(z.yol, yol)) queueMicrotask(() => izleyen.has(z) && z.al(agacOku(a, z.yol))); if (yol.startsWith('masa/')) queueMicrotask(() => !kapandi && ekran.forEach((f) => f())); };
  const koy = (yol, v, t) => { agacYaz(a, yol, v, t ?? simdi()); haber(yol); };
  const bitir = () => { if (masa().sonuc && !a.kapandi) { a.kapandi = true; sakla(id, a); botOdemeleri(); } };
  /** Botların sıradaki işini kurar; her değişiklikten sonra çağrılır. */
  const kur = () => { clearTimeout(saat); if (kapandi) return; const is = botIsi(a, id, koy, simdi); if (is) saat = setTimeout(() => { if (kapandi) return; if (is.yap) { is.yap(); sakla(id, a); } kur(); }, is.ms); };
  const sonra = () => { if (tur) return; tur = true; queueMicrotask(() => { tur = false; sakla(id, a); bitir(); kur(); }); };
  const depo = { yaz: async (yol, v) => { koy(yol, v); sonra(); }, sil: async (yol) => { koy(yol, null); sonra(); }, oku: async (yol) => agacOku(a, yol), dinle: async (yol, al) => { const z = { yol, al }; izleyen.add(z); queueMicrotask(() => izleyen.has(z) && al(agacOku(a, yol))); return () => izleyen.delete(z); } };
  const veri = () => ({ hazir: true, hata: false, kasaHata: false, salonHata: false, uyeler, masalar: { [id]: masa() }, kmasalar: { [id]: masa() }, defter: { uye: () => ({ bakiye: Infinity, oyunda: 0 }), masa: { [id]: true } } });
  // Sayfa kapalıyken geçen sürede botların yaptıkları, ekran açılmadan önce eklenir
  for (let i = 0; i < 400; i++) { const is = botIsi(a, id, koy, simdi); if (!is?.yap || is.ms > 0) break; is.yap(); } sakla(id, a);
  const ort = { aktifUye: () => a.ben, uyeDinle: () => () => {}, coinDinle: (f) => { ekran.add(f); f(); return () => ekran.delete(f); }, coinVerisi: veri, kullanilabilir: () => Infinity, simdi, KOK: 'masa', HAMLE: 'hamle', misafir: true, bot: true, depo, devam: (m) => botBaslat({ oyun: m.oyun, bahis: m.bahis, ek: m.ek, bot: KMASA[m.oyun] ? oturanlar(m).length - 1 : 1, }, a.ben.ad) };
  const kapat = (KMASA[masa().oyun] ? kmasaSayfasi : masaSayfasi)(dis, id, ort); const k2 = uyeDinle(() => { botOdemeleri(); }); bitir(); kur();
  return () => { kapandi = true; clearTimeout(saat); izleyen.clear(); sakla(id, a); k2(); kapat(); };
}
export const botOyunAdi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k])?.ad ?? k;
