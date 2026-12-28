// Garaj Online — Sitede Hain Var. Kuralları ve botları odayı kuranın telefonu yürütür; herkes kendi yerini ve niyetini kendi düğümüne yazar.
// odalar/{kod}/hain: herkese açık durum. gizli/{kod}/{üye}/hain: rol ve görevler; kurucununkinde tam: bütün durum (sayfa yenilense de sürer).
// oylar/{kod}/ses/{üye}: sesli konuşma tanışması (konusma.js). oylar/{kod}/h{no}/{üye}: k yer, i niyetler, s sohbet; kurucununkinde b botların yeri, t nabız.
import { dinle, yaz, guncelle, sil } from './bulut.js';
import { kur, acik, kisisel, ayarDuzelt, VARSAYILAN, EN_AZ, EN_COK } from '../oyunlar/hain/hain.js';
import { duyma } from '../oyunlar/hain/duyma.js';
import { gorur } from '../oyunlar/hain/harita.js';
import { konusmaKur } from './konusma.js';
import { sesiDevral, sesiGeriVer } from './ses-duzen.js';
import { yonetici } from '../oyunlar/hain/yonetici.js';
import { BOT_AD } from '../oyunlar/hain/bot.js';
import { hainEkrani } from '../oyunlar/hain/ekran.js';
import { hainAyarHtml, hainAyarSec, NASIL } from '../oyunlar/hain/ayar.js';
import { yerPaketle, yerAc, botPaketle, botAc, izKur, yeniler } from '../oyunlar/hain/ag.js';

const json = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const YAZ_ARA = 190; const NABIZ = 3000; const KOPUK = 45000; const SESSIZ = 9000;
const SES_NOT = { yakin: 'Oyunda yalnız yanındakiler, toplantıda herkes birbirini duyar.', toplanti: 'Ses yalnız toplantıda açılır.' }; const ayarAl = (oda) => ayarDuzelt({ ...VARSAYILAN, ...oda.ayar }); const kisiler = (oda) => Object.entries(oda.oyuncular ?? {}).sort((a, b) => a[1].katilma - b[1].katilma);
/** Oyuna girecekler: odadakiler, sonra seçilen kadar bot; 4 kişiden azsa botla tamamlanır. */
export function hainKadro(oda) { const l = kisiler(oda).slice(0, EN_COK).map(([id, p]) => ({ id, ad: p.ad })); const bot = Math.min(EN_COK - l.length, BOT_AD.length, Math.max(ayarAl(oda).bot, EN_AZ - l.length)); return [...l, ...BOT_AD.slice(0, Math.max(0, bot)).map((ad, i) => ({ id: `bot${i}`, ad, bot: true }))]; }
async function baslatOyun(kod, oda, uye) {
  const a = ayarAl(oda); const no = Date.now(); const d = kur(hainKadro(oda), a, no); const gizli = {}; for (const [id, k] of Object.entries(d.kisi)) if (!k.b) gizli[id] = { hain: JSON.stringify(kisisel(d, id)) }; gizli[uye.id] = { ...gizli[uye.id], tam: JSON.stringify({ ...d, z: null }) };
  await sil(`oylar/${kod}`).catch(() => {}); await yaz(`gizli/${kod}`, gizli); await guncelle(`odalar/${kod}`, { durum: 'oyun', ayar: a, hain: JSON.stringify(acik(d)) });
}

export function hainLobiAyarlari(oda, kurucu) {
  const a = ayarAl(oda); const kadro = hainKadro(oda); const bot = kadro.filter((x) => x.bot).length; const not = `${kadro.length - bot} kişi${bot ? ` ve ${bot} bot` : ''} oynayacak.`; if (!kurucu) return `<p class="not">Kurucu ayarları seçip oyunu başlatacak. ${not}</p>${NASIL}`;
  return `<section class="kart hn-ayarlar"><h3>Oyun ayarları</h3>${hainAyarHtml(a, kadro.length, { ad: 'Bot ekle', l: [0, 2, 4, 6, 9], ses: true })}<p class="not">${not}${kadro.length - bot < EN_AZ ? ` En az ${EN_AZ} kişi gerekir, eksikleri botlar doldurur.` : ''} Oyun senin telefonundan yürür, ekranını açık tut.${a.ses === 'yok' ? '' : ` ${SES_NOT[a.ses]}`}</p><button type="button" class="ana hn-basla" id="hn-basla">Oyunu başlat</button></section>${NASIL}`;
}
export function hainLobiOlaylari(kok, kod, oda, uye, hataGoster) {
  kok.querySelectorAll('[data-hayar]').forEach((b) => b.addEventListener('click', () => yaz(`odalar/${kod}/ayar`, hainAyarSec(ayarAl(oda), b)).catch((e) => hataGoster(e.message))));
  kok.querySelector('#hn-basla')?.addEventListener('click', async (e) => { e.currentTarget.disabled = true; try { await baslatOyun(kod, oda, uye); } catch (err) { hataGoster(err.message); } });
}

export function hainOyunu(kok, kod, uye, avatar, foto = () => null) {
  let oda = null; let A = null; let O = null; let y = null; let ekran = null; let kapandi = false; let fark = 0; let no = null; let kes = null; let iz = izKur(); let kayit = {}; let okundu = {}; let hostT = null; let hostZ = performance.now(); let yazT = 0; let sonYer = ''; let yolda = 0; let sayac = 0; let kuyruk = false; const kart = {}; const kopuk = new Map(); const birak = []; let gizli = null; const ben = uye.id;
  const bagla = (p, f) => dinle(p, f, () => {}).then((k) => (kapandi ? k() : birak.push(k))).catch(() => {}); const simdi = () => Date.now() + fark; const kurucu = () => oda?.kurucu === ben; const yol = () => `oylar/${kod}/h${no}/${ben}`; const siradaki = () => { sayac = Math.max(sayac + 1, Date.now()); return sayac; };
  bagla('.info/serverTimeOffset', (v) => { fark = v ?? 0; });
  bagla(`gizli/${kod}/${ben}`, (v) => { gizli = v; O = json(v?.hain); yoneticiKur(); goster(); });

  function yoneticiKur() {
    if (!kurucu()) { y = null; return; } const d = json(gizli?.tam); if (!d || !A || d.no !== A.no || y?.d.no === d.no) return; if (d.z === null) d.z = simdi(); d.is ??= {}; for (const id of Object.keys(kart)) delete kart[id]; kopuk.clear();
    y = yonetici(d, { bagli: (id) => !!oda?.oyuncular?.[id]?.cevrimici, degisti: () => { goster(); if (!kuyruk) { kuyruk = true; queueMicrotask(yayinla); } }, soz: (id, m) => { yaz(`${yol()}/s/${siradaki()}`, { m, id }).catch(() => {}); } }); isle();
  }
  /** Değişen durumu herkese yollar; kişiye özel bilgi yalnız değişene gider. */
  async function yayinla() {
    kuyruk = false; if (!y || kapandi) return; const d = y.d; const g = { [`${ben}/tam`]: JSON.stringify(d) }; for (const [id, k] of Object.entries(d.kisi)) if (!k.b) { const s = JSON.stringify(kisisel(d, id)); if (kart[id] !== s) { kart[id] = s; g[`${id}/hain`] = s; } }
    try { await guncelle(`gizli/${kod}`, g); if (y?.d === d) await yaz(`odalar/${kod}/hain`, JSON.stringify(acik(d))); } catch { for (const id of Object.keys(kart)) delete kart[id]; setTimeout(() => { if (!kuyruk && y?.d === d && !kapandi) { kuyruk = true; yayinla(); } }, 1500); }
  }
  /** Oyuncuların yolladığı yerleri ve niyetleri sırayla işler; her niyet bir kez. */
  function isle() {
    if (!y) return; for (const [id, k] of Object.entries(kayit)) { if (id === ben || !y.d.kisi[id]) continue; const p = yerAc(k.k); if (p) y.konum(id, p); for (const [n, v] of yeniler(k.i, y.d.is[id])) { y.d.is[id] = n; const q = json(v); if (q) y.niyet(id, q, simdi()); } }
  }
  function dinleOyun() {
    kes?.then((f) => f?.()); kayit = {}; okundu = {}; iz = izKur(); hostT = null; hostZ = performance.now(); sonYer = ''; const benim = no;
    kes = dinle(`oylar/${kod}/h${no}`, (v) => {
      if (benim !== no || kapandi) return; kayit = v ?? {}; const t = performance.now(); const h = kayit[oda?.kurucu]; if (h && h.t !== hostT) { hostT = h.t; hostZ = t; } for (const [id, k] of Object.entries(kayit)) if (id !== ben) { const p = yerAc(k.k); if (p) iz.ekle(id, p, t); } if (!y) for (const [id, p] of botAc(h?.b)) iz.ekle(id, p, t); isle();
      const l = []; for (const [id, k] of Object.entries(kayit)) for (const [n, s] of yeniler(k.s, okundu[id])) { okundu[id] = n; if (s?.m) l.push([n, s.id && id === oda?.kurucu ? s.id : id, String(s.m).slice(0, 120), !!s.h]); } l.sort((a, b) => a[0] - b[0]); for (const [n, id, m, hay] of l) { if (A && n < A.z - 5000) continue; ekran?.sozGeldi(id, m, hay); if (y && !hay && !y.d.kisi[id]?.b) y.soylendi(id, m); }
    }, () => {}).catch(() => null);
  }
  /** Odadan çıkan hemen, bağlantısı kopan 45 saniye sonra oyundan düşer. */
  function kopanlar() { const t = Date.now(); for (const [id, k] of Object.entries(y.d.kisi)) { if (k.b || k.g || id === ben) continue; const o = oda.oyuncular?.[id]; if (!o) { y.cikar(id, simdi()); continue; } if (o.cevrimici) kopuk.delete(id); else if (!kopuk.has(id)) kopuk.set(id, t); else if (t - kopuk.get(id) > KOPUK) y.cikar(id, simdi()); } }
  const bag = {
    ben, simdi, durum: () => (y && y.d.no === A?.no ? acik(y.d) : A), ozel: () => (y && y.d.no === A?.no && y.d.kisi[ben] ? kisisel(y.d, ben) : O), avatar: (id) => avatar(id, A.kisi[id]?.ad ?? '?'), foto,
    konum: (id) => (y ? y.d.kisi[id]?.b ? y.yer(id) : iz.al(id, performance.now()) ?? y.yer(id) : iz.al(id, performance.now())),
    gonder(n) { if (y) { y.niyet(ben, n, simdi()); return; } yaz(`${yol()}/i/${siradaki()}`, JSON.stringify(n)).catch(() => {}); },
    konumYaz(k) { if (y) y.konum(ben, k); const t = Date.now(); const s = yerPaketle(k); const oyunda = A.faz === 'oyun'; const degisti = s !== sonYer || (y && oyunda && Object.values(y.d.kisi).some((x) => x.b)); if (t - yazT < (degisti && oyunda ? YAZ_ARA : NABIZ) || yolda > 4) return; yazT = t; sonYer = s; yolda++; guncelle(yol(), { k: s, ...(y ? { t, b: botPaketle(Object.entries(y.d.kisi).filter(([, x]) => x.b).map(([id]) => [id, y.yer(id)])) || null } : {}) }).catch(() => { sonYer = ''; }).finally(() => { yolda--; }); },
    soz(m) { const h = !bag.durum().kisi[ben]?.c; if (!A.kisi[ben]) return; yaz(`${yol()}/s/${siradaki()}`, { m, h }).catch(() => {}); },
    adim(dt) { if (!y) return; kopanlar(); y.adim(dt, simdi()); }, yonetir: kurucu, yeni: () => baslatOyun(kod, oda, uye).catch(() => ekran?.yenile()), lobi: () => guncelle(`odalar/${kod}`, { durum: 'lobi' }).catch(() => {}), cik: () => { location.hash = '#oyunlar'; },
    yetim: () => kurucu() && !y && performance.now() - hostZ > 6000,
    uyari: () => (kurucu() ? (bag.yetim() ? 'Oyunu başlatan ayrıldı. Yeniden başlatman gerekiyor.' : null) : performance.now() - hostZ > SESSIZ && A.faz !== 'bitti' ? 'Kurucunun bağlantısı bekleniyor…' : null),
  };
  // sesli konuşma: kimin kimi duyacağını duyma.js söyler
  const sesYeri = (id) => (id === ben ? ekran?.yer ?? null : bag.konum(id)); const duy = (a, b) => (A ? duyma(bag.durum(), a, b, sesYeri, gorur) : 0);
  bag.ses = konusmaKur({ yol: `oylar/${kod}/ses`, ben, gider: (id) => duy(ben, id) > 0, seviye: (id) => duy(id, ben), kisiler: () => Object.keys(oda?.oyuncular ?? {}).filter((id) => id !== ben), degisti: () => ekran?.sesDegisti?.() });
  let sesOto = sesiDevral(); // sesli odadan gelen oyunda da seste başlar
  function goster() { if (kapandi || !A) return; if (!ekran) { ekran = hainEkrani(kok, bag); if (!ekran) ekran = { yenile() {}, sozGeldi() {}, kapat() {} }; } else ekran.yenile(); }
  return {
    guncelle(o) { oda = o; const a = json(o.hain); if (!a) return; A = a; if (A.no !== no) { no = A.no; if (y?.d.no !== no) y = null; dinleOyun(); } yoneticiKur(); goster(); if (sesOto && A.ayar.ses !== 'yok') { sesOto = false; bag.ses.bas().catch(() => {}); } },
    cikar: async (id) => { y?.cikar(id, simdi()); },
    kapat() { kapandi = true; const seste = bag.ses.durum === 'acik'; bag.ses.kapat(); sesiGeriVer(seste); ekran?.kapat(); ekran = null; kes?.then((f) => f?.()); birak.forEach((k) => k()); },
  };
}
