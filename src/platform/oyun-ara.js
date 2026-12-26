// Garaj — ana ekrandaki oyun arama: düğme tam ekran bir pencere açar, yazdıkça oyunlar süzülür.
import { OYUNLAR, TEK_OYUNLAR } from './oyunlar.js';
import { SIMGE } from '../masa/tahta.js';
import { K_SIMGE } from './kmasa-ekran.js';
import { KMASA } from '../masa/kmasa-mantik.js';
import { MASA_OYUNLARI } from '../masa/masa-mantik.js';
import { simge3, simgeCanlandir } from './simge-uc.js';
import { ara, SALON_OYUNLARI } from './oyun-ara-mantik.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const BUYUTEC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg>';
export const araDugmesi = () => `<button type="button" class="ara-ac" data-ara aria-haspopup="dialog">${BUYUTEC}<span>Oyun ara</span></button>`;
const liste = () => [
  ...SALON_OYUNLARI.map((id) => ({ id, ad: (KMASA[id] ?? MASA_OYUNLARI[id]).ad, href: `#salon/${id}`, alt: 'Salon', resim: { ...SIMGE, ...K_SIMGE }[id] })),
  ...OYUNLAR.map((o) => ({ id: o.id, ad: o.ad, href: `#${o.id}`, alt: ['gece', 'irtifa'].includes(o.id) ? 'Ortak uçuş' : 'Yan yana', resim: o.resim })), ...TEK_OYUNLAR.map((o) => ({ id: o.id, ad: o.ad, href: `#${o.id}`, alt: ['dovus', 'kafatopu'].includes(o.id) ? 'Karşılıklı' : 'Tek başına', resim: o.resim })),
  { id: 'lig', ad: 'Garaj Ligi', href: '#lig', alt: 'Lig', resim: '' }];
/** kok içindeki düğmeyi çalıştırır; dönen işlev açık pencereyi kapatır. */
export function aramaKur(kok) {
  let p = null; let simge = null; const kapat = () => { const x = p; p = null; simge?.(); simge = null; x?.close(); x?.remove(); };
  const ac = () => {
    if (p) return; const l = liste(); p = document.createElement('dialog'); p.className = 'ara'; p.setAttribute('aria-label', 'Oyun ara');
    p.innerHTML = `<div class="ara-ust"><label class="ara-kutu">${BUYUTEC}<input type="search" aria-label="Oyun adı" placeholder="Oyun adı yaz" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></label><button type="button" class="kucuk" data-kapat>Kapat</button></div><p class="ara-yok" role="status"></p><div class="ara-liste">${l.map((o) => `<a class="parti-kart" data-id="${o.id}" href="${o.href}">${simge3(o.id, o.resim)}<b>${esc(o.ad)}</b><small>${o.alt}</small></a>`).join('')}</div>`;
    document.body.append(p); p.showModal(); const g = p.querySelector('input'); const kart = new Map([...p.querySelectorAll('[data-id]')].map((e) => [e.dataset.id, e])); let sonuc = l.map((o) => o.id); g.focus(); simge = simgeCanlandir(p);
    g.addEventListener('input', () => { sonuc = ara(l, g.value); kart.forEach((e, id) => { const i = sonuc.indexOf(id); e.hidden = i < 0; e.style.order = i; }); p.querySelector('.ara-yok').textContent = sonuc.length ? '' : 'Bu adda oyun yok.'; });
    g.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || !g.value.trim() || !sonuc.length) return; e.preventDefault(); kart.get(sonuc[0]).click(); });
    p.addEventListener('click', (e) => { if (e.target.closest('[data-kapat], a')) setTimeout(kapat); }); p.addEventListener('close', kapat);
  };
  const tik = (e) => { if (e.target.closest('[data-ara]')) ac(); }; kok.addEventListener('click', tik); return () => { kok.removeEventListener('click', tik); kapat(); };
}
