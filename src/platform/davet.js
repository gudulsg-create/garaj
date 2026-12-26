// Garaj — üyeyi masaya davet: bekleme ekranındaki liste, çağrılanın ekranındaki kutu ve "şu an Garaj'da" ışığı.
import { haberVer } from './bildirim.js';
import { onlineMumkun, dinle, yaz, varlikTut } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, simdi } from './coin.js';
import { KMASA } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI } from '../masa/masa-mantik.js';
import { davetListesi, gelenDavetler } from './davet-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ZAMAN = { '.sv': 'timestamp' }; let davet = {}; let burada = {}; let kim = null; let nesil = 0; let kapatlar = []; let hata = ''; const acik = new Set(); const yolda = new Set(); const gizli = new Set();
const oyunAdi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k]).ad; const YAZI = { hazir: 'Çağır', cagrildi: 'Çağrıldı', yine: 'Yine çağır', red: 'Yine çağır', yetmez: 'Çağır' };

function icerik(yer, id) {
  const d = coinVerisi(); const u = aktifUye(); const m = (yer === 'masa' ? d.masalar : d.kmasalar)[id]; if (!u || !m) return ''; const anahtar = `${yer}/${id}`;
  if (!acik.has(anahtar)) return `<button class="ana" data-davet-ac="${anahtar}" aria-expanded="false">Davet et</button>`;
  const oturan = yer === 'masa' ? [m.kurucu] : Object.values(m.oyuncu ?? {}).map((x) => x.u); const l = davetListesi({ uyeler: d.uyeler, burada, davet, oturan, id, bahis: m.bahis, bakiye: (x) => d.defter.uye(x).bakiye, t: simdi() }); const var_ = l.filter((x) => x.burada).length;
  return `<div class="dv-liste"><div class="dv-ust"><b>Kimi çağıralım?</b><button class="kucuk" data-davet-ac="${anahtar}" aria-expanded="true">Kapat</button></div><p class="not">${var_ ? `${var_} kişi şu an Garaj’da.` : 'Şu an Garaj’da kimse görünmüyor. Çağırdığın kişi uygulamayı açınca görür; hemen gelsin istersen linki gönder.'}</p>
    ${hata ? `<p class="hata" role="alert">${hata}</p>` : ''}<ul>${l.map((x) => `<li>${avatarHtml(x.u, x.ad)}<span><b>${esc(x.ad)}</b><small class="${x.burada ? 'dv-var' : ''}">${x.durum === 'red' ? 'Şu an gelemiyor' : x.durum === 'yetmez' ? 'Coini bu masaya yetmiyor' : x.burada ? 'Şu an Garaj’da' : 'Uygulamada değil'}</small></span><button class="kucuk" data-davet="${anahtar}" data-kime="${x.u}" aria-label="${esc(x.ad)}: ${YAZI[x.durum]}" ${['cagrildi', 'yetmez'].includes(x.durum) || yolda.has(`${x.u}/${id}`) ? 'disabled' : ''}>${YAZI[x.durum]}</button></li>`).join('')}</ul></div>`;
}
/** Bekleme ekranına konan davet alanı; içini bu modül kendisi tazeler. */
export const davetAlani = (yer, id) => `<div class="dv-alan" data-davet-yer="${yer}" data-davet-id="${id}">${icerik(yer, id)}</div>`;

function kutu() {
  let k = document.getElementById('davet'); const d = coinVerisi(); const u = aktifUye(); const x = u && d.hazir ? gelenDavetler(davet, u.id, d.masalar, d.kmasalar, simdi()).find((y) => !gizli.has(`${y.id}/${y.z}`) && location.hash !== y.yol && location.hash !== '#bildirim') : null;
  if (!x) { k?.remove(); return; } if (!k) { k = document.createElement('div'); k.id = 'davet'; k.setAttribute('role', 'alert'); document.body.append(k); }
  const ad = d.uyeler[x.kim]?.ad ?? x.kim; const html = `${avatarHtml(x.kim, ad)}<p><b>${esc(ad.split(' ')[0])} seni çağırıyor</b><span>${oyunAdi(x.m.oyun)}, ${x.m.bahis ? `${x.m.bahis.toLocaleString('tr-TR')} coin` : 'coinsiz'}</span></p><div><a class="dugme ana" href="${x.yol}">Masaya git</a><button data-davet-red="${x.id}" data-z="${x.z}">Gelemem</button></div>`;
  if (k.dataset.html !== html) { k.dataset.html = html; k.innerHTML = html; }
}
function ciz() { document.querySelectorAll('[data-davet-yer]').forEach((e) => { const odak = e.contains(document.activeElement) ? document.activeElement.dataset : null; e.innerHTML = icerik(e.dataset.davetYer, e.dataset.davetId); if (odak?.kime) e.querySelector(`[data-kime="${odak.kime}"]`)?.focus({ preventScroll: true }); }); kutu(); }

/** Bildirimler sayfası için bana gelen, hâlâ geçerli davetler. */
export const davetlerim = () => { const d = coinVerisi(); const u = aktifUye(); return u && d.hazir ? gelenDavetler(davet, u.id, d.masalar, d.kmasalar, simdi()).map((x) => ({ ad: (d.uyeler[x.kim]?.ad ?? x.kim).split(' ')[0], oyun: x.m.oyun, oyunAdi: oyunAdi(x.m.oyun), coin: x.m.bahis, yol: x.yol })) : []; };
async function tikla(e) {
  const t = e.target.closest?.('[data-davet-ac],[data-davet],[data-davet-red]'); if (!t || t.disabled) return; const u = aktifUye(); if (!u) return; const x = t.dataset;
  if (x.davetAc) { if (!acik.delete(x.davetAc)) acik.add(x.davetAc); hata = ''; ciz(); document.querySelector('[data-davet-ac]')?.focus({ preventScroll: true }); return; }
  if (x.davetRed) { gizli.add(`${x.davetRed}/${x.z}`); kutu(); yaz(`davet/${u.id}/${x.davetRed}/c`, 'red').catch(() => {}); return; }
  const [yer, id] = x.davet.split('/'); const k = `${x.kime}/${id}`; yolda.add(k); hata = ''; ciz();
  try { await yaz(`davet/${k}`, { k: u.id, y: yer, z: ZAMAN }); haberVer('davet', x.kime, id); } catch (h) { hata = /permission/i.test(h.message) ? 'Davet gitmedi. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : 'Davet gitmedi, internetini kontrol et.'; } yolda.delete(k); ciz();
}
// Garaj TV'den gelen rövanş isteği: masa açılınca bu kişiler kendiliğinden çağrılır.
let meydan = null; // {oyun: null ise hangi oyun seçilirse, kime}
export function meydanKur(oyun, kime) { meydan = kime?.length ? { oyun, kime } : null; }
export const meydandakiler = (oyun) => (meydan && (!meydan.oyun || meydan.oyun === oyun) ? meydan.kime.filter((u) => coinVerisi().uyeler[u]) : []);
/** Kişi kartından çağrılan: oyun daha seçilmedi, hangi masa açılırsa davet oraya gider. */
export const cagrilanlar = () => meydandakiler(null);
export const cagriAd = (l) => l.map((u) => (coinVerisi().uyeler[u]?.ad ?? u).split(' ')[0]).join(', ');
/** yer: 'masa' | 'oyun'. Çağrı gitmezse masadaki "Davet et" listesi yine durur. */
export async function meydanGonder(oyun, yer, id) {
  const l = meydandakiler(oyun); const u = aktifUye(); meydan = null; if (!u) return;
  await Promise.all(l.filter((x) => x !== u.id).map(async (x) => { try { await yaz(`davet/${x}/${id}`, { k: u.id, y: yer, z: ZAMAN }); haberVer('davet', x, id); } catch { /* listeden yeniden çağrılabilir */ } }));
}
/** Uygulama açılışında bir kez çağrılır. */
export function davetBaslat() {
  if (!onlineMumkun()) return; document.addEventListener('click', tikla); window.addEventListener('hashchange', kutu); coinDinle(() => kutu()); setInterval(() => { if (document.visibilityState === 'visible') ciz(); }, 20_000);
  uyeDinle((u) => {
    if ((u?.id ?? null) === kim) return; kim = u?.id ?? null; const n = ++nesil; kapatlar.forEach((f) => f()); kapatlar = []; davet = {}; burada = {}; acik.clear(); ciz(); if (!u) return;
    const tut = (s) => s.then((f) => { if (n === nesil) kapatlar.push(f); else f(); }).catch(() => {}); // kurallar eskiyse yalnız davet çalışmaz
    tut(dinle('davet', (v) => { if (n === nesil) { davet = v ?? {}; ciz(); } }, () => {})); tut(dinle('burada', (v) => { if (n === nesil) { burada = v ?? {}; ciz(); } }, () => {})); tut(varlikTut(u.id));
  });
}
