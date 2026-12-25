// Garaj — Haftanın 11'inde bir oyuncuya dokununca açılan maç karnesi: üstte dönen 3B forma, altta skor tabelası ve istatistikler.
import { armaHtml } from './arma.js';
import { oyuncuSahnesi } from './oyuncu-uc.js';
import { TAKIM } from './kadro.js';
import { kartTuru } from './oyuncu-kart.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KULUP = { gs: '3604', fb: '3592', bjk: '3590' };
/** Karnedeki kutular: [ad, değer, vurgu]. */
const rakipKisa = (x) => String(x ?? '').replace(/\s+(A\.Ş\.|FUTBOL KULÜBÜ A\.Ş\.|FK|SK|A\.Ş)$/, '').replace(/^(CORENDON|ÇAYKUR|TÜMOSAN|ZECORNER|İKAS|ARCA|ATAKAŞ|RAMS) /, '').toLocaleLowerCase('tr').replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase('tr'));
export function karne(s, kaleci = false) {
  const kart = [['Sarı kart', s.sari, s.sari ? 'sari' : ''], ['Kırmızı kart', s.kir, s.kir ? 'kotu' : '']]; const yenen = ['Yenen gol', s.ye, s.ye ? '' : 'iyi']; const sure = ['Süre', `${s.dk}’`, s.dk >= 90 ? 'iyi' : '']; const gol = ['Gol', s.gol, s.gol ? 'iyi' : ''];
  if (s.as === undefined) return [sure, gol, ['Kadro', s.ilk ? 'İlk 11' : 'Yedek', ''], ...kart, yenen];
  // Kaynağın vermediği sayı kutu olmaz (0 ile karışmasın)
  const k = (ad, v, esik = 1, bas = v) => (v === undefined ? [] : [[ad, bas, v >= esik ? 'iyi' : '']]); const ond = (v) => v?.toFixed(2).replace('.', ',');
  const kurtaris = [...k('Kurtarış', s.kur, 3), yenen]; const hucum = [...k('Şut', s.sut, 3), ...k('İsabetli şut', s.isb)];
  return [sure, ...(kaleci ? kurtaris : []), gol, ...k('Asist', s.as), ...k('xG', s.xg, 0.5, ond(s.xg)), ...k('xA', s.xa, 0.3, ond(s.xa)), ...(kaleci ? [] : hucum), ...k('Kilit pas', s.kp, 2), ...k('Top çalma', s.tc, 2), ...k('Araya girme', s.ak, 2), ...(kaleci ? [] : k('Çalım', s.cal, 2)), ...k('Kazanılan ikili', s.ik, 5), ['Faul', s.faul ?? 0, ''], ...kart.filter((x) => x[1])];
}
/** islem: {degistir, cikar} verilirse düğmeleri çıkar. */
export function oyuncuDetay({ o, kisa, hatAdi, s, puan, hafta, etiket = '', alt = '', rakipAd = '', islem = null }) {
  document.querySelector('.od')?.remove(); const tur = kartTuru(puan); const d = document.createElement('dialog'); d.className = `od od-${tur}`; d.setAttribute('aria-label', `${o.ad}, ${etiket || `${hafta}. hafta`} istatistikleri`); const biz = { arma: armaHtml({ id: KULUP[o.t], ad: TAKIM[o.t] }, TAKIM[o.t]), ad: TAKIM[o.t] };
  let tabela = ''; if (s && !s.sezon) { const onlar = { arma: armaHtml({ id: '', ad: s.rakip }, rakipAd), ad: rakipAd }; const [ev, dep] = s.evMi ? [biz, onlar] : [onlar, biz]; const [a, b] = s.evMi ? [s.at, s.ye] : [s.ye, s.at]; tabela = `<div class="od-tabela"><span>${ev.arma}<b>${esc(ev.ad)}</b></span><strong>${a}<i>-</i>${b}</strong><span>${dep.arma}<b>${esc(dep.ad)}</b></span></div>`; }
  d.innerHTML = `<button class="od-kapat" data-od="kapat" aria-label="Kapat">×</button><div class="od-sahne"><canvas></canvas><div class="od-puan"><b>${puan ?? '–'}</b><small>${esc(hatAdi)}</small></div><div class="od-kulup">${biz.arma}</div></div>
    <h3>${esc(o.ad)}</h3><p class="od-alt">${etiket || `${hafta}. hafta`}${s && !s.sezon && !s.ilk ? ' · yedekten girdi' : ''}${alt ? ` · ${esc(alt)}` : ''}</p>${tabela}
    ${s?.sezon ? `<div class="od-ist">${[['Maç', s.mac], ['İlk 11', s.ilk], ['Dakika', s.dk], ['Gol', s.gol], ['Asist', s.as ?? '–'], ['Sarı', s.sari], ['Kırmızı', s.kir], ['Ort. puan', s.puan]].map(([a, b]) => `<span><b>${b}</b><small>${a}</small></span>`).join('')}</div>
      <table class="od-maclar"><caption>Bu sezon ligde oynadığı maçlar</caption><thead><tr><th scope="col">Hf</th><th scope="col">Rakip</th><th scope="col">Skor</th><th scope="col">Dk</th><th scope="col">Gol</th><th scope="col">Puan</th></tr></thead><tbody>${s.maclar.map((x) => `<tr><td>${x.hafta}</td><td>${esc(rakipKisa(x.rakip))} <small>${x.evMi ? 'ev' : 'dep.'}</small></td><td>${x.at}-${x.ye}</td><td>${x.dk}${x.ilk ? '' : '*'}</td><td>${x.gol || ''}${x.as ? ` <small>+${x.as}a</small>` : ''}${x.kir ? ' 🟥' : x.sari ? ' 🟨' : ''}</td><td><b>${x.puan}</b></td></tr>`).join('')}</tbody></table><p class="od-alt">* yedekten girdi. Skor kendi takımı önce yazılır.</p>`
    : s ? `<div class="od-ist">${karne(s, hatAdi === 'Kaleci').map(([a, b, v]) => `<span class="${v}"><b>${b}</b><small>${a}</small></span>`).join('')}</div>${s.kk ? '<p class="od-alt">Kendi kalesine gol attı.</p>' : ''}` : `<p class="od-yok">${etiket ? (s === null ? 'Bu sezon ligde süre almadı.' : 'Maç istatistiği daha gelmedi.') : s === null ? 'Bu hafta ligde oynamadı.' : 'Maç istatistiği daha gelmedi.'}</p>`}
    <div class="od-is">${islem ? '<button class="ana" data-od="degistir">Başkasını seç</button><button data-od="cikar">Kadrodan çıkar</button>' : '<button class="ana" data-od="kapat">Tamam</button>'}</div>`;
  let sahne = null; const sayac = { no: 0 }; const bit = () => { cancelAnimationFrame(sayac.no); sahne?.kapat(); sahne = null; d.remove(); window.removeEventListener('hashchange', bit); };
  d.addEventListener('close', bit); window.addEventListener('hashchange', bit); d.addEventListener('click', (e) => { if (e.target === d) { bit(); return; } const x = e.target.closest('[data-od]')?.dataset.od; if (!x) return; bit(); islem?.[x]?.(); });
  document.body.append(d); d.showModal(); const tuval = d.querySelector('canvas'); sahne = oyuncuSahnesi(tuval, { o: { t: o.t, no: o.no, kisa, kaleci: hatAdi === 'Kaleci' }, s, tur }); if (!sahne) d.classList.add('od-duz');
  if (puan && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const e = d.querySelector('.od-puan b'); const bas = performance.now(); const say = (n) => { const u = Math.min(1, (n - bas) / 1200); e.textContent = Math.round(puan * (1 - (1 - u) ** 3)); if (u < 1 && d.isConnected) sayac.no = requestAnimationFrame(say); }; sayac.no = requestAnimationFrame(say); }
  return bit;
}
