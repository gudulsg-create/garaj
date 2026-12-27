import { kacakEfekti } from '../oyunlar/atari/kacak-efekt.js';
import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
// Garaj Online — Kaçak Puf yarışı. Yol tohumdan kurulur, başlangıç sunucu saatine bağlıdır; her telefon yalnız kendi yerini yazar (oylar/{kod}/y{no}/{üye}).
import { dinle, yaz, guncelle, sil } from './bulut.js';
import { sonucKaydet } from './sonuc-kayit.js';
import { yarisKaydi } from './siralama-mantik.js';
import { kacakKur, kacakAdim, kacakHareket, DEPO, TURBO, GUC, SERIT } from '../oyunlar/atari/kacak.js';
import { PARKUR, EN_COK, GERI_SAY, RENK, renkYazi, rastKur, katilanlar, yarisKur, yonetenKim, siralama, yarisBitti, tahmin, sureYazi, galibiyet } from '../oyunlar/atari/kacak-yaris.js';
import { tuval, dongu, kafaKur } from '../oyunlar/atari/cizim.js';
import { gokyuzu, ufukOrani } from '../oyunlar/atari/kacak-uc.js';
import { kosuKur } from '../oyunlar/kosu/giris.js';
import { kosuHazirla } from '../oyunlar/kosu/sahne.js';
import { ayarAl } from '../oyunlar/dovus/ekran.js';
import { duzCiz } from '../oyunlar/atari/kacak-duz.js';
import { TUS, kaydirma } from '../oyunlar/atari/kacak-kumanda.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ZAMAN = { '.sv': 'timestamp' }; const W = 360; const H = 560; const ARA = 180;
const tohumAl = () => 1 + Math.floor(Math.random() * 2e9);
const baslatYarisi = async (kod, oda, metre) => { await sil(`oylar/${kod}`).catch(() => {}); await guncelle(`odalar/${kod}`, { durum: 'oyun', ayar: { metre: Number(metre) }, yaris: yarisKur(oda, metre, tohumAl(), ZAMAN) }); };

export function kacakLobiAyarlari(oda, kurucu) {
  const n = katilanlar(oda).length; const uygun = n >= 2; const metre = String(oda.ayar?.metre ?? 1500);
  if (!kurucu) return `<p class="not">Kurucu parkuru seçip yarışı başlatacak.${uygun ? '' : ' En az 2 kişi gerekli.'}</p>`;
  return `<section class="kart"><h3>Parkur</h3><div class="kl-parkur" role="group" aria-label="Parkur">${Object.entries(PARKUR).map(([m, ad]) => `<button type="button" data-metre="${m}" aria-pressed="${m === metre}"><b>${ad}</b><small>${Number(m).toLocaleString('tr-TR')} m</small></button>`).join('')}</div>
    <p class="not">Bitişe ilk varan kazanır. Çarpan elenmez, kalkıp devam eder. ${DEPO} kapak turbo verir. En çok ${EN_COK} kişi yarışır.</p><button id="kl-basla" class="ana"${uygun ? '' : ' disabled'}>${uygun ? 'Yarışı başlat' : 'En az 2 kişi gerekli'}</button></section>`;
}
export function kacakLobiOlaylari(kok, kod, oda, uye, hataGoster) {
  kosuHazirla();
  kok.querySelectorAll('[data-metre]').forEach((b) => b.addEventListener('click', () => yaz(`odalar/${kod}/ayar`, { metre: Number(b.dataset.metre) }).catch((e) => hataGoster(e.message))));
  kok.querySelector('#kl-basla')?.addEventListener('click', async (e) => { e.currentTarget.disabled = true; try { await baslatYarisi(kod, oda, oda.ayar?.metre ?? 1500); } catch (err) { hataGoster(err.message); } });
}

export function kacakOyunu(kok, kod, uye, avatar, foto = () => null) {
  kok.innerHTML = `<div class="at-sayfa kl-oda"><div class="at-alan dik kacak"><canvas aria-label="Kaçak Puf yarış alanı"></canvas><div class="kl-ust"><div class="kl-yol" aria-hidden="true"></div><div class="kl-bilgi"><b class="kl-sira"></b><div class="kl-depo" aria-label="Turbo"><span>Turbo</span><i><u></u></i></div></div></div><div class="kl-guc" hidden><span></span><i><u></u></i></div><div class="kl-say" aria-live="assertive"></div><div class="at-perde alt" hidden></div></div><section class="kart kl-tablo" hidden></section><p class="not at-not">Sağa sola kaydır: şerit değiştir. Yukarı: zıpla. Aşağı: kay.</p></div>`;
  const $ = (q) => kok.querySelector(q); const alan = $('.at-alan'); const c = alan.querySelector('canvas'); const yuzler = new Map(); let oda = null; const adi = (id) => oda?.yaris?.katilan?.[id]?.ad ?? oda?.oyuncular?.[id]?.ad ?? '?';
  const yuz = (id) => { if (!yuzler.has(id)) yuzler.set(id, kafaKur(() => adi(id), () => foto(id))); return yuzler.get(id); };
  let g = null; const sahne = kosuKur(alan, c, { yuz: yuz(uye.id), ayar: ayarAl(uye.id).yuz[uye.id] }, { sure: 8000 }); sahne.hazir.then(() => { if (kapandi || alan.classList.contains('ks-yeni')) return; if (sahne.duz()) g = tuval(alan, W, H).g; else alan.style.backgroundImage = `url(${gokyuzu(720, 1120, ufukOrani(W / H)).toDataURL('image/jpeg', 0.85)})`; });
  let fark = 0; let kapandi = false; let Y = null; let s = null; let kayit = {}; let kesDinle = null; let sonYaz = 0; let yolda = 0; let varis = null; let basladi = false; let mesgul = false; let galipYazildi = 0; let sonTablo = ''; let sonYol = ''; let bitti = false; let canliVaris = false; const birak = []; const yer = new Map();
  dinle('.info/serverTimeOffset', (v) => { fark = v ?? 0; }, () => {}).then((k) => (kapandi ? k() : birak.push(k))).catch(() => {});
  const simdi = () => Date.now() + fark; const benim = () => !!Y?.katilan?.[uye.id]; const gecen = () => simdi() - Y.z - GERI_SAY; const odada = (id) => !!oda?.oyuncular?.[id];

  const gonder = (zorla) => {
    if (!s || !benim() || varis?.yazildi) return; const n = Date.now(); if (!zorla && (n - sonYaz < ARA || yolda > 3)) return; sonYaz = n; yolda++; const no = Y.no; const v = { d: Math.round(Math.min(s.yol, Y.metre) * 10) / 10, h: Math.round(s.hiz * 10) / 10, x: Math.round((s.serit - 1) * SERIT * 100) / 100, y: Math.round(s.y * 100) / 100, v: Math.round(s.vy * 10) / 10, e: s.dustu > 0 ? 2 : s.yat > 0 ? 1 : 0, t: Math.round(simdi()), n: s.somun, c: s.carpma ?? 0, ...(varis ? { b: varis.b } : {}) };
    const bu = varis; if (bu) bu.yazildi = true; yaz(`oylar/${kod}/y${no}/${uye.id}`, v).catch(() => { if (bu) { bu.yazildi = false; sonYaz = Date.now() + 700; } }).finally(() => { yolda--; });
  };
  /** Yeni yarış: yol tohumdan kurulur. Sayfası yenilenen kendi kaldığı yerden sürer. */
  const kur = () => {
    Y = oda.yaris; const no = Y.no; kayit = {}; yer.clear(); varis = null; basladi = false; bitti = false; canliVaris = false; sonTablo = ''; sonYol = ''; s = kacakKur(rastKur(Y.tohum), Y.metre); const i = Y.katilan?.[uye.id]?.s ?? 0; s.serit = i % 3; s.x = (s.serit - 1) * SERIT; s.hiz = 0; kesDinle?.(); kesDinle = null; let ilk = true; const zil = benim(); alan.hidden = !zil; $('.at-not').hidden = !zil; if (zil) requestAnimationFrame(() => alan.scrollIntoView({ block: 'center' }));
    dinle(`oylar/${kod}/y${no}`, (v) => { if (Y?.no !== no) return; kayit = v ?? {}; const b = kayit[uye.id]; if (ilk && b && !basladi) { s.yol = b.d ?? 0; s.dokunmaz = 1.5; s.somun = b.n ?? 0; s.carpma = b.c ?? 0; if (b.b) { varis = { b: b.b, yazildi: true }; s.vardi = true; } } ilk = false; }, () => {}).then((k) => { if (kapandi || Y?.no !== no) k(); else kesDinle = k; }).catch(() => {});
  };
  const satirlar = (l) => l.map((x, i) => `<li${x.id === uye.id ? ' class="ben" aria-current="true"' : ''}><i>${x.durum === 'koptu' ? '–' : i + 1}</i>${avatar(x.id, x.ad)}<span class="id-kim">${esc(x.ad)}${x.id === uye.id ? ' (sen)' : ''}${galibiyet(oda.galip, x.id) ? `<small>${galibiyet(oda.galip, x.id)} galibiyet</small>` : ''}</span><b>${x.durum === 'bitti' ? sureYazi(x.b) : x.durum === 'koptu' ? 'ayrıldı' : `${Math.floor(x.d).toLocaleString('tr-TR')} m`}</b></li>`).join('');
  const tabloCiz = (l) => {
    const p = $('.at-perde'); const t = $('.kl-tablo'); const yon = yonetenKim(oda) === uye.id; const goster = benim() ? !!varis || bitti : true; const bs = l.findIndex((x) => x.id === uye.id); const kazanan = l[0]?.durum === 'bitti' ? l[0] : null;
    const baslik = bitti ? (kazanan ? (kazanan.id === uye.id ? 'Kazandın!' : `${esc(kazanan.ad)} kazandı`) : 'Yarış bitti') : benim() ? `${bs + 1}. geldin!` : 'Yarış sürüyor'; const alt = bitti ? (yon ? `<button type="button" class="ana" data-kl="tekrar"${mesgul || katilanlar(oda).length < 2 ? ' disabled' : ''}>${katilanlar(oda).length < 2 ? 'Rakip bekleniyor' : 'Tekrar yarış'}</button><button type="button" data-kl="lobi">Parkuru değiştir</button>` : '<p>Kurucu yeni yarışı başlatacak.</p>') : `<p>${benim() ? 'Diğerleri bitişe geliyor.' : 'Bitince sıradaki yarışa girersin.'}</p>`;
    const h = goster ? `<h3>${baslik}</h3><ol class="id-tablo">${satirlar(l)}</ol>${alt}` : ''; if (h === sonTablo) return; sonTablo = h; const ic = benim(); p.hidden = !h || !ic; p.innerHTML = h && ic ? `<div>${h}</div>` : ''; t.hidden = !h || ic; t.innerHTML = h && !ic ? h : '';
  };
  const yolCiz = (l) => { const h = l.filter((x) => x.durum !== 'koptu').reverse().map((x) => `<span class="${x.id === uye.id ? 'ben' : ''}" style="left:${Math.min(100, Math.round((x.d / Y.metre) * 200) / 2)}%;--r:${renkYazi(x.s)}">${avatar(x.id, x.ad)}</span>`).join(''); if (h !== sonYol) { sonYol = h; $('.kl-yol').innerHTML = `<i></i>${h}`; } };

  const durdur = dongu(1 / 120, (dt) => {
    if (!Y || !s || !benim()) return; const t = gecen(); if (t < 0) return; if (!basladi) { basladi = true; }
    const yol = s.yol;
    kacakAdim(s, dt);
    kacakEfekti(s, yol);
    if (s.vardi && !varis) { canliVaris = true; varis = { b: Math.max(1, Math.round(t)), yazildi: false }; efekt('zil'); gorsel('yildiz'); gonder(true); }
  }, () => {
    if (!Y || !s || !oda) return; const t = gecen(); const n = simdi(); if (benim()) gonder(false); const canli = Object.fromEntries(Object.entries(kayit).map(([id, k]) => [id, k?.b || typeof k?.t !== 'number' ? k : { ...k, d: Math.min(Y.metre, tahmin(k, n).d) }])); if (benim()) canli[uye.id] = { ...canli[uye.id], d: Math.min(s.yol, Y.metre), t: n, ...(varis ? { b: varis.b } : {}) }; const l = siralama(Y, canli, n, odada); bitti = yarisBitti(Y, l, n); if (canliVaris && bitti) {
      canliVaris = false;
      if (l[0]?.id === uye.id) { efekt('kazan'); gorsel('konfeti'); }
      else efekt('kaybet');
    }
    tabloCiz(l); if (!benim()) return; yolCiz(l);
    if (bitti && l[0]?.durum === 'bitti' && galipYazildi !== Y.no && yonetenKim(oda) === uye.id) { galipYazildi = Y.no; const Q = Y; if (l.length > 1) sonucKaydet(`${kod}-${Q.z}`, () => yarisKaydi(Q, l, uye.id)); if (!oda.galip?.[`g${Y.no}`]) yaz(`odalar/${kod}/galip/g${Y.no}`, l[0].id).catch(() => {}); }
    const say = $('.kl-say'); const y = t < 0 ? (t > -3000 ? String(Math.ceil(-t / 1000)) : 'Hazır ol') : t < 700 ? 'Kaç!' : ''; if (say.textContent !== y) { say.textContent = y; say.classList.toggle('kisa', y.length > 1); } const sr = $('.kl-sira'); const yz = `${l.findIndex((x) => x.id === uye.id) + 1}.<small> / ${l.length}</small>`; if (sr.dataset.son !== yz) { sr.dataset.son = yz; sr.innerHTML = yz; }
    const u = $('.kl-depo u'); u.style.width = `${s.turbo > 0 ? (s.turbo / TURBO) * 100 : (s.depo / DEPO) * 100}%`; $('.kl-depo').classList.toggle('acik', s.turbo > 0); const gc = $('.kl-guc'); const gy = s.miknatis > 0 ? 'Mıknatıs' : s.kalkan ? 'Kalkan' : ''; if (gc.hidden === !!gy) gc.hidden = !gy; if (gy) { gc.firstChild.textContent = gy; gc.querySelector('u').style.width = `${s.miknatis > 0 ? (s.miknatis / GUC.miknatis) * 100 : 100}%`; }
    const rakipler = l.filter((x) => x.id !== uye.id && x.durum !== 'koptu').map((x) => { const k = kayit[x.id] ?? { d: 0, x: ((x.s % 3) - 1) * SERIT, t: n }; const h = tahmin(k, n); let o = yer.get(x.id); if (!o || Math.abs(o.d - h.d) > 14) { o = { d: h.d, y: h.y }; yer.set(x.id, o); } o.d += (h.d - o.d) * 0.2; o.y += (h.y - o.y) * 0.45; return { id: x.id, ad: x.ad, yuz: yuz(x.id), renk: RENK[x.s % RENK.length], renkYazi: renkYazi(x.s), h: k.h ?? 0, ...h, d: o.d, y: o.y }; });
    const i = Y.katilan[uye.id].s; if (g) duzCiz(g, s, yuz(uye.id), rakipler, renkYazi(i)); else sahne.ciz(s, t < -3000, { rakipler, renk: RENK[i % RENK.length] });
  });
  const oyna = (h) => { if (Y && benim() && !varis && gecen() >= 0 && kacakHareket(s, h)) { gonder(Date.now() - sonYaz > 60); if (h === 'zipla') efekt('zipla'); else efekt('kumas'); } }; kaydirma(c, oyna);
  const tus = (e) => { const h = TUS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!h || e.target.closest?.('a,button,input')) return; e.preventDefault(); if (!e.repeat) oyna(h); }; document.addEventListener('keydown', tus);
  kok.addEventListener('click', async (e) => { const b = e.target.closest('[data-kl]'); if (!b || mesgul) return; mesgul = true; try { if (b.dataset.kl === 'tekrar') await baslatYarisi(kod, oda, Y.metre); else await guncelle(`odalar/${kod}`, { durum: 'lobi' }); } catch { /* düğme yeniden açılır */ } mesgul = false; });
  return {
    guncelle(o) { oda = o; if (o.yaris?.katilan && typeof o.yaris.z === 'number') { if (o.yaris.no !== Y?.no) kur(); else Y = o.yaris; } },
    cikar: async () => {},
    kapat() { kapandi = true; durdur(); sahne.kapat(); kesDinle?.(); birak.forEach((k) => k()); document.removeEventListener('keydown', tus); },
  };
}
