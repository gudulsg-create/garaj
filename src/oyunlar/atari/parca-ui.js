import { efekt } from '../../platform/efekt.js';
import { gorsel, yerinde } from '../../platform/efekt-gorsel.js';
// Garaj — Garajı Döşe ekranı.
import { PARCALAR, HEDEF, parcaKur, hamle, geriAl, parcaBitti } from './parca.js';
import { cerceve, kutu, perde, rekorAl, rekorYaz, sayi, ucanYazi } from './sahne.js';
import { siraKur } from './sira.js';
import { parcaSahne } from './parca-uc.js';

// 3B açılmayan telefondaki düz simgeler: şeker, çay, çekirdek, deste, tavla, hoparlör, abajur, puf, berjer, kanepe, garaj
const SEKIL = [
  '<path d="M5 17h11v10H5zM17 17h10v10H17zM11 6h10v10H11z"/>',
  '<path d="M11 5h10l-2 8 2 8q0 4-5 4t-5-4l2-8zM7 28h18"/>',
  '<path d="M4 14h24q-2 12-12 12T4 14zM10 11l3-3m4 3 2-4m4 5 2-3"/>',
  '<path d="M6 8h13v18H6zM22 7l6 2-5 17M12.500 14l3 3-3 3-3-3z"/>',
  '<path d="M4 6h24v20H4zM16 6v20M7 6l2 8 2-8m10 0 2 8 2-8M7 26l2-8 2 8m10 0 2-8 2 8"/>',
  '<path d="M8 3h16v26H8z"/><circle cx="16" cy="20" r="5"/><circle cx="16" cy="9" r="2.500"/>',
  '<path d="M11 4h10l5 12H6zM16 16v11M10 28h12"/>',
  '<path d="M4 17q0-7 12-7t12 7-12 8-12-8zM16 10v15M9 11q-3 6 1 13m13-13q3 6-1 13"/>',
  '<path d="M9 16V8q0-3 7-3t7 3v8M5 14q4 0 4 5h14q0-5 4-5v11H5zM8 25v3m16-3v3"/>',
  '<path d="M6 14V9h20v5M3 14q3 0 3 5h20q0-5 3-5v10H3zM16 9v10M6 24v3m20-3v3"/>',
  '<path d="M4 28V12L16 4l12 8v16M9 28V16h14v12M12 28v-5h8v5"/>',
].map((x) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x}</svg>`);
const YON = { ArrowLeft: 'sol', ArrowRight: 'sag', ArrowUp: 'yukari', ArrowDown: 'asagi' };

export function baslat(kok) {
  let s = parcaKur(); let ilk = null; let hedefte = false; let sayildi = false; let rekorDuyuldu = false; let saat = null; const el = new Map();
  kok.innerHTML = cerceve('Garajı Döşe', kutu('Puan', 'puan') + kutu('En iyi eşya', 'en') + kutu('Rekor', 'rekor'), '<div class="at-alan doseme"><div class="at-tezgah" role="group" aria-label="Oyun tahtası"></div><div class="at-perde"></div></div><div class="at-dugmeler"><button type="button" data-geri>Geri al <b data-hak>3</b></button><button type="button" data-is="basla">Baştan başla</button></div>', `Parmağınla kaydır; aynı iki eşya bir üst eşya olur, garaj döşenir. Sıra: ${PARCALAR.join(', ')}.`);
  const alan = kok.querySelector('.at-alan'); const tez = kok.querySelector('.at-tezgah'); tez.innerHTML = '<i></i>'.repeat(16); const tuval = document.createElement('canvas'); tuval.className = 'at-uc'; tuval.setAttribute('aria-hidden', 'true'); tez.after(tuval); const sahne = parcaSahne(tuval); if (sahne) alan.classList.add('uclu'); else tuval.remove(); const yaz = (k, v) => { kok.querySelector(`b[data-${k}]`).textContent = v; };
  const koy = (e, yer) => { e.style.transform = `translate(${(yer % 4) * 100}%, ${Math.floor(yer / 4) * 100}%)`; }; const sil = () => tez.querySelectorAll('[data-giden]').forEach((x) => x.remove());
  const ciz = (giden = [], yeni = []) => {
    clearTimeout(saat); sil(); sahne?.guncelle(s.taslar, giden, yeni, s.enUst); for (const t of giden) { const e = el.get(t.id); if (!e) continue; koy(e, t.yer); e.dataset.giden = ''; el.delete(t.id); }
    const kalan = new Set(s.taslar.map((t) => t.id)); for (const [id, e] of el) if (!kalan.has(id)) { e.remove(); el.delete(id); }
    for (const t of s.taslar) {
      let e = el.get(t.id); if (e) { koy(e, t.yer); continue; } const n = Math.min(t.k, HEDEF);
      e = document.createElement('div'); e.className = `at-parca p${n} ${yeni.includes(t.id) ? 'pat' : 'yeni'}`; e.innerHTML = `<div>${SEKIL[n - 1]}<b>${PARCALAR[n - 1]}</b></div>`; koy(e, t.yer); tez.append(e); el.set(t.id, e);
    }
    saat = setTimeout(sil, 140); yaz('puan', sayi(s.puan)); yaz('rekor', sayi(rekorAl('parca'))); yaz('en', PARCALAR[Math.min(HEDEF, Math.max(...s.taslar.map((t) => t.k))) - 1]); yaz('hak', s.geri); kok.querySelector('[data-geri]').disabled = !s.geri || !s.gecmis;
  };
  const yeri = (t) => [((t.yer % 4) + 0.5) / 4, sahne ? 0.36 + ((Math.floor(t.yer / 4) + 0.5) / 4) * 0.6 : (Math.floor(t.yer / 4) + 0.5) / 4];
  const oyna = (yon) => {
    if (!kok.querySelector('.at-perde').hidden) return; const once = s.enUst; const r = hamle(s, yon); if (!r) return; const rekor = rekorYaz('parca', s.puan); ciz(r.giden, r.yeni);
    if (r.yeni.length) {
      const yeni = s.taslar.filter((t) => r.yeni.includes(t.id)); const boy = Math.max(...yeni.map((t) => t.k));
      efekt('birles', { perde: 1.35 * 0.89 ** boy }); for (const t of yeni) yerinde('yildiz', alan, ...yeri(t)); const b = yeni.find((t) => t.k === boy); ucanYazi(alan, `+${sayi(r.kazanc)}`, ...yeri(b), r.seri > 2 ? 'guclu' : ''); if (r.seri > 2) ucanYazi(alan, `Seri ×${r.seri}`, 0.5, 0.36, 'guclu');
      if (s.enUst > once && s.enUst > 4 && s.enUst < HEDEF) { efekt('dogru'); ucanYazi(alan, `${PARCALAR[s.enUst - 1]} geldi!`, 0.5, 0.2, 'baslik'); }
    } else efekt('kumas');
    if (rekor && !rekorDuyuldu) { rekorDuyuldu = true; efekt('rekor'); gorsel('konfeti'); }
    if (!hedefte && s.taslar.some((t) => t.k >= HEDEF)) { hedefte = true; perde(kok, 'Garaj hazır!', `${sayi(s.puan)} puan. Herkes gelsin. Devam edip puanını büyütebilirsin.`, [['devam', 'Devam et'], ['basla', 'Baştan başla']]); } else if (parcaBitti(s)) { sayildi = true; sira.bitti(s.puan); const geri = s.geri > 0 && s.gecmis; perde(kok, rekor ? 'Yeni rekor!' : 'Yer kalmadı', `${sayi(s.puan)} puan.`, [...(geri ? [['geri', 'Geri al']] : []), ['basla', 'Tekrar oyna']]); }
  };
  const geri = () => { if (!geriAl(s)) return; sayildi = false; el.forEach((e) => e.remove()); el.clear(); efekt('sayfa'); ciz(); };
  ciz(); perde(kok, 'Garajı döşe', 'Parmağını kaydır, aynı iki eşyayı birleştir. Şekerden başla, kanepeye ulaş, garajı hazırla.', [['devam', 'Başla']]); const sira = siraKur(kok, 'parca', () => rekorAl('parca'), (p) => { rekorYaz('parca', p); yaz('rekor', sayi(rekorAl('parca'))); });
  alan.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; e.preventDefault(); ilk = { x: e.clientX, y: e.clientY }; alan.setPointerCapture(e.pointerId); });
  alan.addEventListener('pointermove', (e) => { if (!ilk) return; const x = e.clientX - ilk.x; const y = e.clientY - ilk.y; if (Math.max(Math.abs(x), Math.abs(y)) < 24) return; ilk = null; oyna(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'sag' : 'sol') : y > 0 ? 'asagi' : 'yukari'); });
  for (const o of ['pointerup', 'pointercancel']) alan.addEventListener(o, () => { ilk = null; });
  kok.addEventListener('click', (e) => {
    if (e.target.closest('[data-geri]')) { if (kok.querySelector('.at-perde').hidden) geri(); return; } const b = e.target.closest('[data-is]'); if (!b) return; perde(kok); if (b.dataset.is === 'geri') geri();
    if (b.dataset.is === 'basla') { if (sayildi || !s.puan) sira.gonder(); else sira.bitti(s.puan); sayildi = false; s = parcaKur(); hedefte = false; rekorDuyuldu = false; ciz(); }
  });
  const tus = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); if (kok.querySelector('.at-perde').hidden) geri(); return; } if (!YON[e.key]) return; e.preventDefault(); oyna(YON[e.key]); }; document.addEventListener('keydown', tus);
  return () => { clearTimeout(saat); sahne?.kapat(); sira.kapat(); document.removeEventListener('keydown', tus); };
}
