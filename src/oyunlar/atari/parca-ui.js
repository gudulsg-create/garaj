import { efekt } from '../../platform/efekt.js';
import { gorsel, yerinde } from '../../platform/efekt-gorsel.js';
// Garaj — Parça Birleştir ekranı.
import { PARCALAR, HEDEF, parcaKur, parcaEkle, kaydir, parcaBitti } from './parca.js';
import { cerceve, kutu, perde, rekorAl, rekorYaz, sayi } from './sahne.js';
import { siraKur } from './sira.js';
import { parcaSahne } from './parca-uc.js';

const SEKIL = [
  '<path d="M9 5h14v6H9zM13 11v13l3 4 3-4V11M13 16l6-2m-6 7 6-2"/>',
  '<path d="M10 5h12l6 11-6 11H10L4 16z"/><circle cx="16" cy="16" r="5"/>',
  '<path d="M9 4h14M9 28h14M9 8l14 4L9 16l14 4-14 4"/>',
  '<path d="M13 3h6v8h-6zM10 11h12v6H10zM13 17v7h6v-7M16 24v4h5"/>',
  '<circle cx="16" cy="16" r="8"/><circle cx="16" cy="16" r="2.5"/><path d="M16 3v5m0 16v5M3 16h5m16 0h5M7 7l3 3m12 12 3 3M25 7l-3 3M10 22l-3 3"/>',
  '<path d="M8 4h16v12H8zM8 8h16M16 16v7"/><circle cx="16" cy="26" r="3"/>',
  '<circle cx="15" cy="16" r="11"/><circle cx="15" cy="16" r="4"/><path d="M27 9q4 7 0 14"/>',
  '<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="3.5"/><path d="M4.5 14h8m7 0h8M16 20v8"/>',
  '<path d="M8 11h14v14H8zM11 6h8v5M4 14v8m4-4H4m18-3h4l2 3v5h-6"/>',
  '<path d="M3 21v-5l5-2 3-6h9l5 6 4 2v5z"/><circle cx="10" cy="22" r="3"/><circle cx="23" cy="22" r="3"/>',
  '<path d="M4 28V12L16 4l12 8v16M9 28V16h14v12M9 20h14M9 24h14"/>',
].map((x) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x}</svg>`);
const YON = { ArrowLeft: 'sol', ArrowRight: 'sag', ArrowUp: 'yukari', ArrowDown: 'asagi' };

export function baslat(kok) {
  let s = parcaKur(); let ilk = null; let hedefte = false; let sayildi = false; let rekorDuyuldu = false; let saat = null; const el = new Map();
  kok.innerHTML = cerceve('Parça Birleştir', kutu('Puan', 'puan') + kutu('En iyi parça', 'en') + kutu('Rekor', 'rekor'), '<div class="at-alan kare"><div class="at-tezgah" role="group" aria-label="Tezgâh"></div><div class="at-perde" hidden></div></div><button type="button" class="kucuk" data-is="basla">Baştan başla</button>', `Parmağınla kaydır; aynı iki parça bir üst parça olur. Sıra: ${PARCALAR.join(', ')}.`);
  const tez = kok.querySelector('.at-tezgah'); tez.innerHTML = '<i></i>'.repeat(16); const tuval = document.createElement('canvas'); tuval.className = 'at-uc'; tuval.setAttribute('aria-hidden', 'true'); tez.after(tuval); const sahne = parcaSahne(tuval); if (sahne) tez.classList.add('gizli'); else tuval.remove(); const yaz = (k, v) => { kok.querySelector(`b[data-${k}]`).textContent = v; };
  const koy = (e, yer) => { e.style.transform = `translate(${(yer % 4) * 100}%, ${Math.floor(yer / 4) * 100}%)`; }; const sil = () => tez.querySelectorAll('[data-giden]').forEach((x) => x.remove());
  const ciz = (giden = [], yeni = []) => {
    clearTimeout(saat); sil(); sahne?.guncelle(s.taslar, giden, yeni); for (const t of giden) { const e = el.get(t.id); if (!e) continue; koy(e, t.yer); e.dataset.giden = ''; el.delete(t.id); }
    const kalan = new Set(s.taslar.map((t) => t.id)); for (const [id, e] of el) if (!kalan.has(id)) { e.remove(); el.delete(id); }
    for (const t of s.taslar) {
      let e = el.get(t.id); if (e) { koy(e, t.yer); continue; } const n = Math.min(t.k, HEDEF);
      e = document.createElement('div'); e.className = `at-parca p${n} ${yeni.includes(t.id) ? 'pat' : 'yeni'}`; e.innerHTML = `<div>${SEKIL[n - 1]}<b>${PARCALAR[n - 1]}</b></div>`; koy(e, t.yer); tez.append(e); el.set(t.id, e);
    }
    saat = setTimeout(sil, 130); yaz('puan', sayi(s.puan)); yaz('rekor', sayi(rekorAl('parca'))); yaz('en', PARCALAR[Math.min(HEDEF, Math.max(...s.taslar.map((t) => t.k))) - 1]);
  };
  const oyna = (yon) => {
    if (!kok.querySelector('.at-perde').hidden) return; const r = kaydir(s, yon); if (!r) return; parcaEkle(s); const rekor = rekorYaz('parca', s.puan); ciz(r.giden, r.yeni);
    if (r.yeni.length) {
      const yeni = s.taslar.filter(t => r.yeni.includes(t.id));
      const boy = Math.max(...yeni.map(t => t.k));
      efekt('birles', { perde: 1.35 * .89 ** boy }); for (const t of yeni) yerinde('yildiz', tez, (t.yer%4+.5)/4, (Math.floor(t.yer/4)+.5)/4);
    } else efekt('kumas');
    if (rekor && !rekorDuyuldu) { rekorDuyuldu = true; efekt('rekor'); gorsel('konfeti'); }
    if (!hedefte && s.taslar.some((t) => t.k >= HEDEF)) { hedefte = true; perde(kok, 'Garajı kurdun!', `${sayi(s.puan)} puan. Devam edip puanını büyütebilirsin.`, [['devam', 'Devam et'], ['basla', 'Baştan başla']]); } else if (parcaBitti(s)) { sayildi = true; sira.bitti(s.puan); perde(kok, rekor ? 'Yeni rekor!' : 'Tezgâh doldu', `${sayi(s.puan)} puan.`, [['basla', 'Tekrar oyna']]); }
  };
  ciz(); const sira = siraKur(kok, 'parca', () => rekorAl('parca'), (p) => { rekorYaz('parca', p); yaz('rekor', sayi(rekorAl('parca'))); });
  tez.addEventListener('pointerdown', (e) => { e.preventDefault(); ilk = { x: e.clientX, y: e.clientY }; tez.setPointerCapture(e.pointerId); });
  tez.addEventListener('pointermove', (e) => { if (!ilk) return; const x = e.clientX - ilk.x; const y = e.clientY - ilk.y; if (Math.max(Math.abs(x), Math.abs(y)) < 28) return; ilk = null; oyna(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'sag' : 'sol') : y > 0 ? 'asagi' : 'yukari'); });
  for (const o of ['pointerup', 'pointercancel']) tez.addEventListener(o, () => { ilk = null; });
  kok.addEventListener('click', (e) => { const b = e.target.closest('[data-is]'); if (!b) return; perde(kok); if (b.dataset.is === 'basla') { if (sayildi || !s.puan) sira.gonder(); else sira.bitti(s.puan); sayildi = false; s = parcaKur(); hedefte = false; rekorDuyuldu = false; ciz(); } });
  const tus = (e) => { if (!YON[e.key]) return; e.preventDefault(); oyna(YON[e.key]); }; document.addEventListener('keydown', tus);
  return () => { clearTimeout(saat); sahne?.kapat(); sira.kapat(); document.removeEventListener('keydown', tus); };
}
