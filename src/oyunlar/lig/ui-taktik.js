// Garaj Ligi — taktik ekranının parçaları (yalnız HTML üretir; düğmeleri ve sürüklemeyi ui.js dinler).
import { DIZILIS, TARZ, CIZGI, MARKAJ, SERTLIK } from './motor.js';
import { yerlesim } from './uc/kurgu.js';
import { otoDug, otoNot } from './ui-oto.js';

const KSAHA = '<rect x="1" y="1" width="32" height="42" rx="3"/><path d="M1 22h32M11 1v5h12V1M11 43v-5h12v5"/>';
const ksaha = (ic) => `<svg viewBox="0 0 34 44" aria-hidden="true"><g class="cz">${KSAHA}</g>${ic}</svg>`;
/** Diziliş şeridi: her düğmede dizilişin 11 noktalı küçük sahası. */
export const dizilisSec = (secili) => `<div class="dz-serit" role="group" aria-label="Diziliş">${Object.keys(DIZILIS).map((d) => `<button data-dizilis="${d}" id="dz-${d}" aria-pressed="${d === secili}">${ksaha(yerlesim(d).map(([x, y]) => `<circle cx="${(17 + y * 0.48).toFixed(1)}" cy="${(38 - ((x + 47.5) / 62.5) * 32).toFixed(1)}" r="2.1"/>`).join(''))}<b>${d}</b></button>`).join('')}</div>`;

const TP = [['kadro', 'Yedekler', 'k'], ['tarz', 'Oyun tarzı', 't'], ['tempo', 'Tempo', 'b'], ['savunma', 'Savunma', 's']];
export const taktikSekme = (s, tp) => `<div class="tp-sec" role="tablist" aria-label="Oyun planı">${TP.map(([k, ad, h]) => `<button role="tab" data-tp="${k}" id="tp-${k}" aria-selected="${k === tp}">${ad}${s.oto.includes(h) && !s.elle.includes(h) ? '<small class="oto-n">Oto</small>' : ''}</button>`).join('')}</div>`;

const OK = (d) => `<path class="ok" d="${d}"/>`; const nk = (...l) => l.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2"/>`).join('');
const RESIM = {
  tarz: { pas: nk([9, 32], [24, 28], [11, 19], [23, 12]) + OK('M11 31l10-2.500M22 26l-9-5M13 18l8-4.500'), kontra: nk([17, 36]) + OK('M17 33V10m-5 5 5-5 5 5'), kanat: nk([6, 30], [28, 30]) + OK('M6 27V12l8-3M28 27V12l-8-3'), uzun: nk([17, 38], [17, 9]) + OK('M15 36Q3 22 14 11m-4.500 0.500 4.500-.500.500 4.500'), sut: nk([17, 25]) + OK('M17 22V5m-3.500 3.500L17 5l3.500 3.500') },
  cizgi: { geri: OK('M4 35h26') + nk([8, 35], [17, 35], [26, 35]), orta: OK('M4 28h26') + nk([8, 28], [17, 28], [26, 28]), on: OK('M4 21h26') + nk([8, 21], [17, 21], [26, 21]) },
  markaj: { alan: '<rect class="ok" x="5" y="24" width="11" height="12" rx="2"/><rect class="ok" x="18" y="24" width="11" height="12" rx="2"/>' + nk([10.5, 30], [23.5, 30]), adam: nk([10, 30], [24, 26]) + '<circle class="ok" cx="10" cy="24" r="2.600"/><circle class="ok" cx="24" cy="20" r="2.600"/>' },
};
const kartlar = (alan, l, s) => `<div class="tk-kart n${Object.keys(l).length}">${Object.entries(l).map(([k, v]) => `<button data-t="${alan}" data-v="${k}" id="t-${alan}-${k}" aria-pressed="${s.taktik[alan] === k}">${RESIM[alan] ? ksaha(RESIM[alan][k]) : ''}<b>${v.ad ?? v}</b></button>`).join('')}</div>`;
const NEDIR = { cizgi: { geri: 'Daha az pozisyon verirsin, daha az gol bulursun. Uzaktan şuta açıksın.', orta: 'Dengeli savunma.', on: 'Rakibi ofsayta düşürür, ama kontraya açıksın.' }, markaj: { alan: 'Dengeli; oyuncular bölgesini korur.', adam: 'Pas oyununu ve uzaktan şutu bozar, kanatlara yer açar. Kart biraz artar.' }, sertlik: { yumusak: 'Az kart, ama rakip daha rahat oynar.', normal: 'Dengeli mücadele.', sert: 'Rakibi bozar; senin kartların ve rakibin sakatlıkları artar.' } };
const tpBas = (s, ad, h) => `<div class="tp-bas"><h3>${ad}</h3>${otoDug(s, h)}</div>${otoNot(s, h)}`;
export const tarzSec = (s) => `${tpBas(s, 'Oyun tarzı', 't')}${kartlar('tarz', TARZ, s)}<p class="tk-not">${TARZ[s.taktik.tarz].not}</p>`;
export const savunmaSec = (s) => `${tpBas(s, 'Savunma', 's')}${[['cizgi', 'Savunma çizgisi', CIZGI], ['markaj', 'Markaj', MARKAJ], ['sertlik', 'Mücadele', SERTLIK]].map(([a, ad, l]) => `<h4>${ad}</h4>${kartlar(a, l, s)}<p class="tk-not">${NEDIR[a][s.taktik[a]]}</p>`).join('')}`;
const kaydir = (s, alan, ad, az, cok) => `<div class="surgu"><label for="${alan}">${ad}</label><input type="range" id="${alan}" min="0" max="100" step="5" value="${s.taktik[alan]}"><div><span>${az}</span><b id="${alan}-d">${s.taktik[alan]}</b><span>${cok}</span></div></div>`;
export const tempoSec = (s) => `${tpBas(s, 'Baskı ve tempo', 'b')}${kaydir(s, 'baski', 'Baskı', 'Bekle', 'Sürekli bas')}${kaydir(s, 'tempo', 'Tempo', 'Sakin', 'Hızlı')}<p class="tk-not">Yüksek baskı ve tempo oyuncuları daha çok yorar, iki takıma da daha çok pozisyon getirir.</p>`;
/** l: [{i, no, ad, mevki, guc, kond, neden, kotu}] ad ve neden güvenli HTML'dir. */
export const yedekSerit = (l, secili) => (l.length ? `<div class="yedekler">${l.map((x) => `<button class="yedek${x.dis ? ' dis' : ''}" data-oyuncu="${x.i}" id="o-${x.i}" ${x.neden ? 'disabled' : ''} aria-pressed="${secili === x.i}"><span class="${x.kotu ? 'kotu' : ''}">${x.guc}</span><i>${x.no}</i><b>${x.ad}</b><small>${x.neden || [x.mevki, x.dis].filter(Boolean).join(' · ')}</small><u class="${x.kond < 70 ? 'az' : x.kond < 84 ? 'orta' : ''}"><s style="width:${x.kond}%"></s></u></button>`).join('')}</div>` : '<p class="tk-not">Yedek oyuncun yok.</p>');
