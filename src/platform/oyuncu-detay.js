// Garaj — Haftanın 11'inde bir oyuncuya dokununca açılan maç karnesi: üstte dönen 3B forma, altta skor tabelası ve istatistikler.
import { armaHtml } from './arma.js';
import { oyuncuSahnesi } from './oyuncu-uc.js';
import { TAKIM } from './kadro.js';
import { kartTuru } from './oyuncu-kart.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KULUP = { gs: '3604', fb: '3592', bjk: '3590' };
/** Karnedeki kutular: [ad, değer, vurgu]. */
export function karne(s) { return [['Süre', `${s.dk}’`, s.dk >= 90 ? 'iyi' : ''], ['Gol', s.gol, s.gol ? 'iyi' : ''], ['Kadro', s.ilk ? 'İlk 11' : 'Yedek', ''], ['Sarı kart', s.sari, s.sari ? 'sari' : ''], ['Kırmızı kart', s.kir, s.kir ? 'kotu' : ''], ['Yenen gol', s.ye, s.ye ? '' : 'iyi']]; }
/** islem: {degistir, cikar} verilirse düğmeleri çıkar. */
export function oyuncuDetay({ o, kisa, hatAdi, s, puan, hafta, alt = '', rakipAd = '', islem = null }) {
  document.querySelector('.od')?.remove(); const tur = kartTuru(puan); const d = document.createElement('dialog'); d.className = `od od-${tur}`; d.setAttribute('aria-label', `${o.ad}, ${hafta}. hafta istatistikleri`); const biz = { arma: armaHtml({ id: KULUP[o.t], ad: TAKIM[o.t] }, TAKIM[o.t]), ad: TAKIM[o.t] };
  let tabela = ''; if (s) { const onlar = { arma: armaHtml({ id: '', ad: s.rakip }, rakipAd), ad: rakipAd }; const [ev, dep] = s.evMi ? [biz, onlar] : [onlar, biz]; const [a, b] = s.evMi ? [s.at, s.ye] : [s.ye, s.at]; tabela = `<div class="od-tabela"><span>${ev.arma}<b>${esc(ev.ad)}</b></span><strong>${a}<i>-</i>${b}</strong><span>${dep.arma}<b>${esc(dep.ad)}</b></span></div>`; }
  d.innerHTML = `<button class="od-kapat" data-od="kapat" aria-label="Kapat">×</button><div class="od-sahne"><canvas></canvas><div class="od-puan"><b>${puan ?? '–'}</b><small>${esc(hatAdi)}</small></div><div class="od-kulup">${biz.arma}</div></div>
    <h3>${esc(o.ad)}</h3><p class="od-alt">${hafta}. hafta${alt ? ` · ${esc(alt)}` : ''}</p>${tabela}
    ${s ? `<div class="od-ist">${karne(s).map(([a, b, v]) => `<span class="${v}"><b>${b}</b><small>${a}</small></span>`).join('')}</div>${s.kk ? '<p class="od-alt">Kendi kalesine gol attı.</p>' : ''}` : `<p class="od-yok">${s === null ? 'Bu hafta ligde oynamadı.' : 'Maç istatistiği daha gelmedi.'}</p>`}
    <div class="od-is">${islem ? '<button class="ana" data-od="degistir">Başkasını seç</button><button data-od="cikar">Kadrodan çıkar</button>' : '<button class="ana" data-od="kapat">Tamam</button>'}</div>`;
  let sahne = null; const sayac = { no: 0 }; const bit = () => { cancelAnimationFrame(sayac.no); sahne?.kapat(); sahne = null; d.remove(); window.removeEventListener('hashchange', bit); };
  d.addEventListener('close', bit); window.addEventListener('hashchange', bit); d.addEventListener('click', (e) => { if (e.target === d) { bit(); return; } const x = e.target.closest('[data-od]')?.dataset.od; if (!x) return; bit(); islem?.[x]?.(); });
  document.body.append(d); d.showModal(); const tuval = d.querySelector('canvas'); sahne = oyuncuSahnesi(tuval, { o: { t: o.t, no: o.no, kisa, kaleci: hatAdi === 'Kaleci' }, s, tur }); if (!sahne) d.classList.add('od-duz');
  if (puan && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const e = d.querySelector('.od-puan b'); const bas = performance.now(); const say = (n) => { const u = Math.min(1, (n - bas) / 1200); e.textContent = Math.round(puan * (1 - (1 - u) ** 3)); if (u < 1 && d.isConnected) sayac.no = requestAnimationFrame(say); }; sayac.no = requestAnimationFrame(say); }
  return bit;
}
