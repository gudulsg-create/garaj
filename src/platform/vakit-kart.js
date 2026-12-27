// Garaj — Grup sekmesinde "Garajda geçen vakit": en çok vakit geçiren taçlı, karta dokununca altından oyun oyun süreler açılır.
import { dinle } from './bulut.js';
import { aktifUye, avatarHtml } from './online.js';
import { coinDinle, coinVerisi } from './coin.js';
import { oyunAdlari } from './garajda.js';
import { vakitSirasi, sureYazi, yerAdi } from './vakit-mantik.js';
import { vakitGonder } from './vakit.js';
import { simge3, simgeCanlandir } from './simge-uc.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SIMGE = { garaj: 'sohbet', tv: 'garaj', lig: 'lig', gezinti: 'nasil' }; const ILK = 5; const sakin = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Yazıyı sıfırdan süreye kadar saydırır. */
function saydir(e, s) { if (sakin()) { e.textContent = sureYazi(s); return; } const t0 = performance.now(); const adim = (n) => { const u = Math.min(1, (n - t0) / 700); e.textContent = sureYazi(s * (1 - (1 - u) ** 3)); if (u < 1 && e.isConnected) requestAnimationFrame(adim); else e.textContent = sureYazi(s); }; requestAnimationFrame(adim); }

/** Bölümü kurar; dönen işlev kapatır. Kayıt okunamıyorsa bölüm görünmez. */
export function vakitKartlari(kok) {
  kok.className = 'vakit'; kok.hidden = true; kok.setAttribute('aria-label', 'Garajda geçen vakit');
  kok.innerHTML = '<h3>Garajda geçen vakit</h3><p class="vk-bos" hidden>Süre bugünden itibaren birikiyor. İlk dakikalar dolunca kartlar burada görünür.</p><ol class="vk-liste"></ol><button type="button" class="vk-hepsi" hidden></button>';
  const liste = kok.querySelector('ol'); const bos = kok.querySelector('.vk-bos'); const daha = kok.querySelector('.vk-hepsi'); let kayit = null; let geldi = false; let hepsi = false; let acik = null; let kapandi = false; let kapat = null; const kart = new Map(); let sira = []; let tacKapat = null;
  const satir = (x) => `<li>${simge3(SIMGE[x.id] ?? x.id)}<span><b>${esc(yerAdi(x.id, oyunAdlari()))}</b><i style="--p:${Math.max(0.03, x.pay)}"></i></span><em data-s="${x.s}">${sureYazi(x.s)}</em></li>`;
  function icerik(k, x) { k.ic.innerHTML = `<ul>${x.yer.map(satir).join('')}</ul>`; [...k.ic.querySelectorAll('li')].forEach((e, i, l) => { e.style.setProperty('--i', Math.min(i, 9)); e.style.setProperty('--g', Math.max(0, Math.min(l.length, 6) - i)); }); }
  function ac(id) {
    const eski = acik; acik = eski === id ? null : id;
    for (const i of [eski, acik]) { const k = kart.get(i); if (!k) continue; const a = i === acik; k.dugme.setAttribute('aria-expanded', String(a)); k.el.classList.toggle('acik', a); k.pen.inert = !a; clearTimeout(k.saat);
      if (a) { icerik(k, sira.find((x) => x.id === i)); k.simge?.(); k.simge = simgeCanlandir(k.ic); k.ic.querySelectorAll('em').forEach((e) => saydir(e, Number(e.dataset.s))); k.saat = setTimeout(() => k.el.scrollIntoView({ block: 'nearest', behavior: sakin() ? 'auto' : 'smooth' }), 430); }
      else k.saat = setTimeout(() => { k.simge?.(); k.simge = null; }, 420); }
  }
  function yeniKart(id) {
    const el = document.createElement('li'); el.className = 'vk'; el.innerHTML = `<button type="button" aria-expanded="false" aria-controls="vk-${esc(id)}"><span class="vk-yuz"></span><span class="vk-ad"><b></b><small></small><i></i></span><span class="vk-sure"></span><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="vk-pen" id="vk-${esc(id)}"><div class="vk-ic"></div></div>`;
    const k = { el, dugme: el.querySelector('button'), yuz: el.querySelector('.vk-yuz'), ad: el.querySelector('b'), alt: el.querySelector('small'), cubuk: el.querySelector('i'), sure: el.querySelector('.vk-sure'), pen: el.querySelector('.vk-pen'), ic: el.querySelector('.vk-ic'), simge: null, saat: 0 }; k.pen.inert = true; k.dugme.onclick = () => ac(id); kart.set(id, k); return k;
  }
  function ciz() {
    if (kapandi || !geldi) return; kok.hidden = false; const once = new Map([...kart].map(([id, k]) => [id, k.el.offsetParent ? k.el.getBoundingClientRect().top : null])); const birinci = sira[0]?.id; sira = vakitSirasi(kayit, coinVerisi().uyeler); bos.hidden = !!sira.length; const adlar = oyunAdlari(); const ben = aktifUye()?.id;
    for (const [id, k] of kart) if (!sira.some((x) => x.id === id)) { k.simge?.(); k.el.remove(); kart.delete(id); if (acik === id) acik = null; }
    sira.forEach((x, i) => {
      const k = kart.get(x.id) ?? yeniKart(x.id); if (liste.children[i] !== k.el) liste.insertBefore(k.el, liste.children[i] ?? null); k.el.style.setProperty('--n', Math.min(i, 8)); k.el.style.setProperty('--p', x.pay); k.el.classList.toggle('birinci', !i); k.el.classList.toggle('ben', x.id === ben); k.el.hidden = !hepsi && i >= ILK && x.id !== ben;
      const yuz = `${i ? `<em>${i + 1}</em>` : `<span class="vk-tac">${simge3('tac', '', 'surekli')}</span>`}${avatarHtml(x.id, x.ad)}`; if (k.yuzYazi !== yuz) { k.yuzYazi = yuz; k.yuz.innerHTML = yuz; if (!i) k.tacsiz = true; }
      k.ad.textContent = x.ad; k.alt.textContent = `En çok: ${yerAdi(x.yer[0].id, adlar)}`; const s = sureYazi(x.toplam); if (k.sure.textContent !== s) k.sure.textContent = s; k.dugme.setAttribute('aria-label', `${i + 1}. ${x.ad}, ${s}. Oyunlara göre dökümü ${acik === x.id ? 'kapat' : 'aç'}`);
      const imza = JSON.stringify(x.yer); if (acik === x.id && k.imza !== imza) { icerik(k, x); k.simge?.(); k.simge = simgeCanlandir(k.ic); } k.imza = imza;
      const y = once.get(x.id); if (y !== undefined && y !== null && !k.el.hidden && !sakin()) { const d = y - k.el.getBoundingClientRect().top; if (Math.abs(d) > 1) k.el.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.22,1.2,.36,1)' }); }
    });
    if (sira.length && (birinci !== sira[0].id || kart.get(sira[0].id).tacsiz)) { kart.get(sira[0].id).tacsiz = false; tacKapat?.(); tacKapat = simgeCanlandir(kart.get(sira[0].id).yuz); }
    daha.hidden = hepsi || sira.length <= ILK; daha.textContent = `Hepsini göster (${sira.length})`;
  }
  daha.onclick = () => { hepsi = true; ciz(); };
  vakitGonder(1); dinle('vakit', (v) => { kayit = v; geldi = true; ciz(); }, () => { if (!geldi) kok.hidden = true; }).then((f) => { if (kapandi) f(); else kapat = f; }).catch(() => {}); const birak = coinDinle(ciz);
  return () => { kapandi = true; birak(); kapat?.(); tacKapat?.(); for (const k of kart.values()) { clearTimeout(k.saat); k.simge?.(); } };
}
