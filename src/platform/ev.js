// Garaj — ana sayfa: üstte ekranı dolduran oda, altında grup sohbeti. Aradaki sınır parmakla kayar; sohbeti yukarı itince sohbet, odayı aşağı çekince oda büyür.
import { onlineMumkun } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { sohbetKur } from './sohbet.js';
import { duyuruKur } from './duyuru.js';
import { odaYeri, odaSahnesi } from './oda.js';
import { duraklar, durakSec, komsuDurak, bolmeAlir, sinirla } from './bolme.js';

const HAZIR = ['😂', '🔥', '👏', '❤️', '😮', '👍', '🎉', '😎', '101’e kim var?', 'Batağa kim var?', 'Tavlaya kim var?'];
/** Geniş ekranda ve yan tutulan telefonda oda solda, sohbet sağda durur. */
const YAN = '(min-width:900px),(orientation:landscape) and (max-height:520px)';

/** Sohbet bölümü: üyeye sohbet, olmayana giriş. Dönen işlev kapatır. */
function sohbetBolumu(yer, gorunur) {
  let kapat = null;
  const kur = (u) => {
    if (kapat && !u) { kapat(); kapat = null; } if (kapat) return;
    if (!onlineMumkun()) { yer.innerHTML = '<p class="ev-bos">Sohbet yalnızca Garaj sitesinde çalışır.</p>'; return; }
    if (!u) { yer.innerHTML = '<div class="ev-bos"><a class="dugme ana" href="#giris">Giriş yap</a><p>Grup sohbeti burada akar. Üye değilsen Oyunlar’dan adını yazıp oynayabilirsin.</p></div>'; yer.querySelector('a').onclick = () => sessionStorage.setItem('garaj-sonra', '#sohbet'); return; }
    kapat = sohbetKur(yer, 'salon', { baslik: '', hazir: HAZIR, gorunur }); yer.dispatchEvent(new Event('goster'));
  };
  kur(aktifUye()); const birak = uyeDinle(kur); return () => { birak(); kapat?.(); };
}

/** Ana sayfayı kurar. sohbetAcik: sohbet büyük açılsın. Dönen işlev kapatır. */
export function evKur(kok, sohbetAcik = false) {
  kok.innerHTML = `<div class="ev">${odaYeri()}<section class="ev-sohbet" aria-label="Grup sohbeti"><button type="button" class="ev-tutamak"><i></i><b>Sohbet</b></button><div class="ev-duyuru-yer" hidden></div><div class="ev-ic"></div></section></div>`;
  const ev = kok.firstElementChild; const oda = ev.querySelector('.oda'); const panel = ev.querySelector('.ev-sohbet'); const tutamak = ev.querySelector('.ev-tutamak'); const ic = ev.querySelector('.ev-ic');
  let durum = sohbetAcik ? 'sohbet' : 'orta'; let boy = 0; let kapandi = false; const son = new AbortController(); const olay = { signal: son.signal }; const yan = matchMedia(YAN);
  const ustPay = () => Math.round(Math.max(document.querySelector('header.ust')?.getBoundingClientRect().bottom ?? 0, document.getElementById('turnuva-bant')?.getBoundingClientRect().bottom ?? 0));
  const kapatOda = odaSahnesi(oda, () => (yan.matches ? { ust: ustPay(), alt: 60 } : { ust: ustPay(), alt: 24 + 52 * Math.max(0, Math.min(1, (boy - 215) / 60)) }));
  const kapatSohbet = sohbetBolumu(ic, () => document.visibilityState === 'visible' && (yan.matches || durum !== 'oda'));
  const kapatDuyuru = duyuruKur(ev.querySelector('.ev-duyuru-yer'));
  const olcu = () => duraklar(ev.clientHeight || 600, ustPay(), Number(oda.style.getPropertyValue('--sira')) || 1);
  const boyVer = (h, kay) => { boy = h; ev.classList.toggle('kayar', kay); ev.style.setProperty('--oda', `${Math.round(h)}px`); };
  const yerles = (kay = true) => { ev.style.setProperty('--ust', `${ustPay()}px`); boyVer(olcu()[durum], kay); };
  function gec(yeni) { const degisti = yeni !== durum; durum = yeni; ev.dataset.durum = durum; tutamak.setAttribute('aria-label', durum === 'sohbet' ? 'Sohbeti küçült' : 'Sohbeti büyüt'); tutamak.setAttribute('aria-expanded', String(durum === 'sohbet')); yerles(); if (degisti && durum !== 'oda') ic.dispatchEvent(new Event('oku')); }

  // Sürükleme: parmağın altındaki sınır birebir izler, bırakınca en yakın durağa yumuşakça oturur
  let s = null; const basla = (y) => { s = { y, boy, d: olcu(), iz: [[performance.now(), y]], oynadi: false }; };
  const sur = (y) => { if (!s) return; s.oynadi = true; const n = performance.now(); s.iz.push([n, y]); while (s.iz.length > 2 && n - s.iz[0][0] > 90) s.iz.shift(); boyVer(sinirla(s.boy + y - s.y, s.d), false); };
  const birak = () => { if (!s) return false; const { iz, d, oynadi } = s; s = null; if (!oynadi) return false; const [t0, y0] = iz[0]; const [t1, y1] = iz.at(-1); const hiz = performance.now() - t1 > 80 ? 0 : (y1 - y0) / Math.max(1, t1 - t0); gec(durakSec(boy, hiz, d)); return true; };

  // Oda ve tutamak: fare ya da parmak. 10 pikselden kısa hareket dokunuş sayılır, kişi kartı ve televizyon çalışır.
  let aday = null; let yut = false;
  const isaretBas = (e) => { yut = false; if (yan.matches || e.button > 0 || e.target.closest('a,.gr-liste')) return; aday = { id: e.pointerId, y: e.clientY }; };
  const isaretKay = (e) => { if (aday?.id !== e.pointerId) return; if (!s) { if (Math.abs(e.clientY - aday.y) < 10) return; basla(aday.y); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* parmak kalkmış */ } } sur(e.clientY); };
  const isaretKalk = (e) => { if (aday?.id !== e.pointerId) return; aday = null; if (birak()) yut = true; };
  for (const el of [oda, tutamak]) { el.addEventListener('pointerdown', isaretBas, olay); el.addEventListener('pointermove', isaretKay, olay); el.addEventListener('pointerup', isaretKalk, olay); el.addEventListener('pointercancel', isaretKalk, olay); el.addEventListener('click', (e) => { if (yut) { yut = false; e.stopPropagation(); e.preventDefault(); } }, { ...olay, capture: true }); }
  tutamak.addEventListener('click', () => gec(durum === 'sohbet' ? 'orta' : 'sohbet'), olay);
  tutamak.addEventListener('keydown', (e) => { const y = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (y) { e.preventDefault(); gec(komsuDurak(durum, y)); } }, olay);

  // Mesaj listesi: önce sohbet büyür, sonra mesajlar kayar
  let p = null; const liste = () => ic.querySelector('.sh-liste');
  ic.addEventListener('touchstart', (e) => { p = !yan.matches && e.touches.length === 1 && !e.target.closest('input,.sh-hazir') ? { y: e.touches[0].clientY, al: null } : null; }, { ...olay, passive: true });
  ic.addEventListener('touchmove', (e) => { if (!p) return; const y = e.touches[0].clientY; if (p.al === null) { const dy = y - p.y; if (!dy) return; const l = liste(); p.al = e.cancelable && bolmeAlir({ dy, durum, tepede: !l || l.scrollTop <= 0 }); if (p.al) basla(p.y); } if (p.al) { if (e.cancelable) e.preventDefault(); sur(y); } }, { ...olay, passive: false });
  const parmakKalk = () => { if (p?.al) birak(); p = null; }; ic.addEventListener('touchend', parmakKalk, olay); ic.addEventListener('touchcancel', parmakKalk, olay);
  let teker = 0;
  ev.addEventListener('wheel', (e) => { if (yan.matches || !e.deltaY) return; const l = e.target.closest('.sh-liste'); const dy = -e.deltaY; if (!bolmeAlir({ dy, durum, tepede: !l || l.scrollTop <= 0 })) return; e.preventDefault(); if (performance.now() - teker < 380) return; teker = performance.now(); gec(komsuDurak(durum, Math.sign(dy))); }, { ...olay, passive: false });

  // Yazarken klavye sayfanın üstüne biner: oda çekilir, yazma kutusu klavyenin üstünde kalır
  const v = window.visualViewport; const klavye = () => { const k = v ? Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)) : 0; const acik = k > 90 && ev.contains(document.activeElement); ev.classList.toggle('yaziyor', acik); ev.style.setProperty('--klavye', `${acik ? k : 0}px`); };
  v?.addEventListener('resize', klavye, olay); v?.addEventListener('scroll', klavye, olay); ev.addEventListener('focusin', klavye, olay); ev.addEventListener('focusout', () => setTimeout(klavye, 60), olay);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ic.dispatchEvent(new Event('oku')); }, olay);
  const go = new ResizeObserver(() => { if (!kapandi && !s) yerles(false); }); go.observe(ev); const bant = document.getElementById('turnuva-bant'); if (bant) go.observe(bant); const mo = new MutationObserver(() => { if (!s) yerles(); }); mo.observe(oda, { attributes: true, attributeFilter: ['style'] });
  gec(durum); yerles(false);
  return () => { kapandi = true; son.abort(); go.disconnect(); mo.disconnect(); kapatOda(); kapatSohbet(); kapatDuyuru(); };
}
