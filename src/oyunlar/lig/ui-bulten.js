// Garaj Ligi — haber bülteni: 3B stüdyoda sunucu, yanda krallık panosu, altta başlık, haber yazısı ve akan sonuçlar.
// Haberler haber.js'ten gelir, yani yalnız oyundaki sonuçlardan. Yayın akışı saftır: saat dışarıdan verilir, ekranı ui.js yeniler.
import { KULUPLER } from './kadro.js';
import { krallik, puanDurumu } from './sezon.js';
import { soyAd } from './spiker.js';
import { haberSesi, haberTonu, haberArasi, okunur, cumleler } from './haber-ses.js';
import { BOLUM } from './haber.js';
import { bayrakSvg } from './bayrak.js';
import { KUPA_HAFTA } from './kupa.js';
import { avrupaMaclari } from './takvim.js';
import { HARF_SN } from './uc/spiker3.js';

/** Alt bantta bir seferde görünen en uzun yazı (harf). */
export const SAYFA_EN = 150;
/** Uzun yazıyı önce cümle, olmazsa virgül, en son kelime arasından böler. */
function bol(yazi) {
  const l = []; let k = yazi; while (k.length > SAYFA_EN) { const p = k.slice(0, SAYFA_EN + 1); const ara = [/[a-zçğıöşü)’][.!?] /g, /, /g, / /g].map((r) => [...p.matchAll(r)].at(-1)).find((m, i) => m && m.index > (i < 2 ? 40 : 0)); const n = ara.index + ara[0].trimEnd().length; l.push(k.slice(0, n)); k = k.slice(n).trimStart(); } return [...l, k];
}
/** Bültenin sayfaları: [{i: haberin sırası, metin}]. */
export const sayfalar = (l) => l.flatMap((x, i) => [x.ozet, ...(x.okunan ?? x.govde)].flatMap(bol).filter(Boolean).map((metin) => ({ i, metin })));
/** n. haberin yanındaki pano: krallıklar ve puan durumu dönüşümlü; gol atılmadıysa yalnız puan durumu. */
export function yanPano(s, n) {
  const kral = (alan) => krallik(s, alan).slice(0, 5).map((x) => ({ k: x.k, ad: soyAd(KULUPLER[x.k].oyuncular[x.i].ad), n: x.n }));
  const l = [{ ad: 'Gol krallığı', l: kral('gol') }, { ad: 'Asist krallığı', l: kral('asist') }, { ad: 'Puan durumu', l: puanDurumu(s.sonuc).slice(0, 5).map((x) => ({ k: x.k, ad: KULUPLER[x.k].ad, n: x.p })) }].filter((x) => x.l.length); return l[n % l.length];
}
/** Alttaki akan yazı: son oynanan gecenin sonuçları, Avrupa gecesinde Türk takımları başta. */
export const altYazi = (s) => (s.kg > 0 && s.hafta === KUPA_HAFTA[s.kg - 1] ? avrupaMaclari(s, s.kg - 1).l.flatMap((x) => x.m).sort((a, b) => b.turk - a.turk).map((m) => [m.e, m.d, ...m.skor]) : s.sonuc.at(-1) ?? []).map(([e, d, x, y]) => `${KULUPLER[e].ad} ${x}-${y} ${KULUPLER[d].ad}`);
const panoHtml = (p, { arma, esc }) => `<h3>${p.ad}</h3><ol>${p.l.map((x, i) => `<li><em>${i + 1}</em>${arma(x.k, 'mini')}<span>${esc(x.ad)}</span><b>${x.n}</b></li>`).join('')}</ol>`;
const IKON = { geri: '<path d="M18 6l-8 6 8 6zM6 6v12"/>', ileri: '<path d="M6 6l8 6-8 6zM18 6v12"/>', dur: '<path d="M8 5v14M16 5v14"/>', oynat: '<path d="M8 5l11 7-11 7z"/>', ses: '<path d="M4 9v6h4l5 4V5L8 9zM16 9q2 3 0 6M18.500 6.500q4 5.500 0 11"/>' };
const dug = (is, ikon, ad, ek = '') => `<button data-is="${is}" id="${is}" ${ek} ${ek.includes('pressed') ? '' : `aria-label="${ad}"`}><svg viewBox="0 0 24 24" aria-hidden="true">${IKON[ikon]}</svg>${ek.includes('pressed') ? ad : ''}</button>`;

/** Bir sayfanın değişen parçaları; ui.js yalnız bunları yeniler ki 3B sahne ve akan yazı kesilmesin. */
export function bultenParca(s, l, sayfa, y) { const p = sayfalar(l)[sayfa]; const h = l[p.i]; return { etiket: `${h.bayrak ? bayrakSvg() : ''}${y.esc(h.etiket)}`, baslik: y.esc(h.baslik), metin: y.esc(p.metin), pano: panoHtml(yanPano(s, p.i), y), yer: `${p.i + 1} / ${l.length}`, i: p.i, bolum: h.bolum }; }
export function bultenEkrani(s, l, { arma, esc, uc, sayfa = 0, durak = false, sesli = false, sesVar = false }) {
  const p = bultenParca(s, l, sayfa, { arma, esc }); const alt = altYazi(s).map(esc).join('<i></i>'); const [a, b] = KULUPLER[l[p.i].k].renk; const pn = l.map((_, i) => `<i${i === p.i ? ' class="on"' : ''}></i>`).join('');
  return `<section class="bulten" aria-label="Haber bülteni"><div class="b-ekran${p.bolum === 'magazin' ? ' magazin' : p.bolum === 'basin' ? ' basin' : ''}${l[p.i].bayrak ? ' bayrakli' : ''}" style="--a:${a};--b:${b}">${uc ? '<div class="uc-yer" data-uc="studyo"></div>' : `<div class="b-duz">${arma(l[p.i].k, 'dev')}</div>`}
    <div class="b-marka" aria-hidden="true"><b>Garaj</b><span>Spor</span></div><div class="b-ilk" id="b-nokta" aria-hidden="true">${pn}</div><aside class="b-pano" id="b-pano">${p.pano}</aside>
    <div class="b-bant"><div class="b-bas"><em id="b-etiket">${p.etiket}</em><b id="b-baslik">${p.baslik}</b></div><p id="b-metin">${p.metin}</p><time id="b-saat"></time></div>
    <div class="b-alt" aria-hidden="true"><b>Sonuçlar</b><div style="animation-duration:${Math.max(46, altYazi(s).length * 5)}s"><span>${alt}<i></i></span><span>${alt}<i></i></span></div></div></div>
    <div class="b-bolum" role="group" aria-label="Bölümler">${Object.keys(BOLUM).filter((x) => l.some((h) => h.bolum === x)).map((x) => `<button data-bolum="${x}" aria-pressed="${x === p.bolum}">${BOLUM[x]}</button>`).join('')}</div>
    <div class="b-dug">${dug('b-geri', 'geri', 'Önceki haber')}${dug('b-dur', durak ? 'oynat' : 'dur', durak ? 'Devam et' : 'Durdur')}${dug('b-ileri', 'ileri', 'Sonraki haber')}<span id="b-yer">${p.yer}</span>${sesVar ? dug('b-ses', 'ses', 'Sesli oku', `aria-pressed="${sesli}"`) : ''}</div></section>`;
}
export const durIkonu = (durak) => IKON[durak ? 'oynat' : 'dur'];

/** Yayın akışı: sayfa kendi süresi dolunca, sesli okumada söz bitince geçer. */
export function yayinKur({ motor = globalThis.speechSynthesis, Soz = globalThis.SpeechSynthesisUtterance, sonra = (f, ms) => setTimeout(f, ms) } = {}) {
  let no = 0; let kuyruk = []; let cihazda = false; let sessiz = 0; // kuyruk: sayfanın okunmamış cümleleri; cihazda: internet sesi gelmedi, cihazın kendi sesi okur
  let l = []; let p = []; let an = ''; let n = 0; let son = null; let kalan = 0; let durak = false; let sesli = false; let soz = null; let okunan = -1; let yazi = ''; let bas = null; let yer = null;
  const sure = () => Math.max(5000, 1800 + (p[n].metin.length + (n && p[n - 1].i === p[n].i ? 0 : l[p[n].i].baslik.length)) * 62);
  const sesVar = () => { try { return !!motor && !!Soz && haberSesi(motor.getVoices()) !== null; } catch { return false; } };
  const sus = () => { no++; kuyruk = []; soz = null; try { motor?.cancel?.(); } catch { /* ses yok */ } };
  const oku = () => { sus(); bas = yer = null; yazi = ''; if (durak || !p.length) return; yazi = okunan === p[n].i ? p[n].metin : `${l[p[n].i].baslik}. ${p[n].metin}`; okunan = p[n].i; if (!sesli) return; kuyruk = sozler(n, yazi !== p[n].metin); cumle(no); hazirla(); };
  /** Sayfanın okunacak cümleleri; haberin ilk sayfasında başlık öne gelir. */
  const sozler = (k, baslikli) => { const metin = cumleler(okunur(p[k].metin)).map((m) => ({ m })); return baslikli ? [{ m: okunur(`${l[p[k].i].baslik}.`.replace(/([!?])\.$/, '$1')), bas: true }, ...metin] : metin; };
  /** Sayfanın kalanını ve sonraki sayfayı önden indirir ki cümleler arasında boşluk kalmasın. */
  const hazirla = () => {
    if (!motor?.hazirla) return; const ses = haberSesi(motor.getVoices(), cihazda); if (!ses?.insan) return; const k = (n + 1) % p.length;
    const yap = (s, x) => s.map((c) => { const [rate, pitch] = haberTonu(ses, c.bas, x.bolum, x.duygu); return { text: c.m, voice: ses, rate, pitch }; }); motor.hazirla([...yap(kuyruk.slice(1), l[p[n].i]), ...(p.length > 1 ? yap(sozler(k, p[k].i !== p[n].i), l[p[k].i]) : [])]);
  };
  /** Sıradaki cümleyi okur; bitince kısa bir nefes payıyla sonrakine geçer. */
  const cumle = (k) => {
    const c = kuyruk[0]; if (k !== no || !c) return; bas = yer = null; yazi = c.m; sessiz = 0; const ses = haberSesi(motor.getVoices(), cihazda); const u = new Soz(c.m); u.basladi = false; u.lang = 'tr-TR'; if (ses) u.voice = ses; u.bekle = 5000; [u.rate, u.pitch] = haberTonu(ses, c.bas, l[p[n].i].bolum, l[p[n].i].duygu); soz = u;
    u.onstart = () => { u.basladi = true; }; u.onboundary = (e) => { yer = e.charIndex; }; u.onend = () => { if (soz !== u) return; soz = null; kuyruk.shift(); if (kuyruk.length) sonra(() => cumle(k), haberArasi(c.bas)); else kalan = 0; };
    u.onerror = (e) => { if (soz !== u) return; if (u.basladi) return u.onend(); soz = null; if (ses?.localService === false && !cihazda && e?.error !== 'not-allowed') { cihazda = true; return cumle(k); } if (e?.error === 'gec') { c.gec = (c.gec ?? 0) + 1; if (c.gec >= 3) kuyruk.shift(); if (kuyruk.length) return sonra(() => cumle(k), 0); kalan = 0; return; } /* ses yolda: aynı cümle yeniden beklenir, üçüncüde atlanır */ kuyruk = []; kalan = sure(); }; // ses hiç çıkmadı: sayfa okunma süresi kadar ekranda kalır
    try { kalan = Math.max(6000, c.m.length * HARF_SN * 2500); motor.speak(u); } catch { soz = null; kuyruk = []; kalan = sure(); }
  };
  const gec = (k) => { n = (k + p.length) % p.length; kalan = sure(); oku(); };
  return {
    sesVar, sus,
    /** Ekrandan çıkıldı: ses susar, dönünce kaldığı sayfadan sessiz sürer. */
    birak() { sesli = false; okunan = -1; son = null; if (p.length) { kalan = sure(); oku(); } }, durum: () => ({ sayfa: n, durak, sesli }),
    kur(y) { const a = JSON.stringify(y.map((x) => [x.baslik, x.ozet])); if (a === an) return; an = a; l = y; p = sayfalar(y); n = 0; okunan = -1; son = null; if (p.length) { kalan = sure(); oku(); } },
    /** Spikerin o anki sözü ve kaçıncı saniyesinde olduğu; susuyorsa metin boş. */
    soyle(t) {
      if (!yazi || durak || (sesli && !soz?.basladi)) return { metin: '', hz: 0 }; if (yer !== null) { bas = t - yer * HARF_SN * 1000; yer = null; } bas ??= t; let hz = (t - bas) / 1000; const son_ = yazi.length * HARF_SN; if (sesli && hz >= son_ - 0.2) hz = Math.max(0, son_ - 0.2 - ((hz - son_) % Math.min(1.8, son_ * 0.6))); return { metin: yazi, hz };
    },
    /** Saat ilerledi; sayfa değiştiyse true. Uzun aradan (gizli sekme) sonra birden atlamaz. */
    kare(t) { const dt = son === null ? 0 : Math.min(1000, t - son); son = t; if (durak || !p.length) return false; if (sesli && soz && !soz.basladi && !cihazda && (sessiz += dt) > 4000 && soz.voice?.localService === false) { cihazda = true; soz = null; try { motor.cancel(); } catch { /* ses yok */ } cumle(no); return false; } kalan -= dt; if (kalan > 0) return false; gec(n + 1); return true; },
    git(yon) { const i = (p[n].i + yon + l.length) % l.length; okunan = -1; gec(p.findIndex((x) => x.i === i)); },
    /** Bölümün ilk haberine atlar. */
    bolum(b) { const i = l.findIndex((x) => x.bolum === b); if (i >= 0) { okunan = -1; gec(p.findIndex((x) => x.i === i)); } },
    durdur() { durak = !durak; okunan = -1; oku(); return durak; },
    sesDegis() { sesli = !sesli; okunan = -1; if (sesli) durak = false; else kalan = Math.min(kalan, sure()); oku(); return sesli; },
  };
}
