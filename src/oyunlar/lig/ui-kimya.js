// Garaj Ligi — taktik ekranındaki takım kimyası kartı: puan, nedenleri, yaş dengesi ve dünya yıldızı.
import { KULUPLER } from './kadro.js';
import { kadroEtkisi, yasOrtalamasi, yeniDenge, yildizKaybi, ALISMA, YAS_ES, GENC, TECRUBE, YILDIZ_GUC } from './kimya.js';

import { duzenKurali } from './kis-kural.js';
import { yerPuani, yerAdi, yanDuzen } from './dizi.js';

const arti = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} güç`;
/** Yaş ortalaması, tek ondalıkla; bilinmiyorsa çizgi. */
export const yasYaz = (l) => { const o = yasOrtalamasi(l); return o === null ? '–' : o.toLocaleString('tr-TR', { maximumFractionDigits: 1 }); };
export const YILDIZ_SIMGE = '<svg class="yz" viewBox="0 0 24 24" role="img" aria-label="Dünya yıldızı"><path d="m12 2 3 6.500 7 .9-5.100 4.900 1.300 7L12 17.900 5.800 21.300l1.300-7L2 9.400l7-.9Z"/></svg>';
export const yildizi = (o) => (o.guc >= YILDIZ_GUC ? YILDIZ_SIMGE : '');
export function kimyaKarti(s, { esc }) {
  const e = kadroEtkisi(s, s.kulup, s.on, s.taktik.dizilis); const p = Math.round(e.kimya); const renk = p >= 78 ? 'iyi' : p >= 62 ? 'orta' : 'az'; const satir = (ad, n) => `<li><span>${ad}</span><i><s style="width:${Math.round(n * 100)}%"></s></i><b>${Math.round(n * 100)}</b></li>`;
  const eksik = [YAS_ES - e.genc > 0 ? `${YAS_ES - e.genc} genç (${GENC} yaş ve altı)` : '', YAS_ES - e.tecrube > 0 ? `${YAS_ES - e.tecrube} tecrübeli (${TECRUBE} yaş ve üstü)` : ''].filter(Boolean).join(' ve ');
  const P = KULUPLER[s.kulup].oyuncular; const d = s.taktik.dizilis; const yeni = duzenKurali(s); const yanlis = yeni ? s.on.flatMap((i, n) => (i !== null && yerPuani(P[i], d, n) < 1 ? [`${esc(P[i].ad)} (${yerAdi(d, n).toLocaleLowerCase('tr')})`] : [])) : []; const duzelir = yanlis.length && yanDuzen(KULUPLER[s.kulup], s.on, d).some((i, n) => i !== s.on[n]);
  const alisan = yeni ? s.on.filter((i) => i !== null && s.durum[s.kulup][i].uyum < ALISMA).map((i) => `${esc(P[i].ad)} (${ALISMA - s.durum[s.kulup][i].uyum} maç kaldı)`) : [];
  const ek = `${yanlis.length ? `<p class="km-uyari">Yerinde oynamayan: ${yanlis.join(', ')}.${duzelir ? ' <button data-is="yandiz">Yerlerine diz</button>' : ''}</p>` : ''}${alisan.length ? `<p class="km-uyari">Takıma alışıyor: ${alisan.join(', ')}. Yeni transfer ${ALISMA} maçta alışır.</p>` : ''}`;
  return `<section class="kimya ${renk}" aria-label="Takım kimyası"><div class="km-bas"><h3>Takım kimyası</h3><strong>${p}</strong><em>${arti(e.kimyaGuc)}</em></div><div class="km-cubuk"><s style="width:${p}%"></s></div>
    <ul class="km-neden">${satir('Birlikte oynama', e.birlik)}${satir('Doğru mevki', e.yer)}${satir('Moral', e.moral)}</ul>${e.cok ? `<p class="km-uyari">Soyunma odası kalabalık: dörtten fazla yıldız kimyayı ${yildizKaybi(s, e.cok)} düşürüyor. Yedekteki yıldızlar sayılmaz.</p>` : ''}${ek}
    <dl><div class="${e.karma ? 'var' : ''}"><dt>Yaş dengesi</dt><dd>${e.karma ? `${e.genc} genç, ${e.tecrube} tecrübeli: ${arti(1)}` : `${eksik} daha oynatırsan ${arti(1)}`}<br>İlk 11’in yaş ortalaması ${yasYaz(s.on.map((i) => KULUPLER[s.kulup].oyuncular[i]))}</dd></div>
    <div class="${e.yildiz ? 'var' : ''}"><dt>Dünya yıldızı</dt><dd>${e.yildiz ? `${esc(KULUPLER[s.kulup].oyuncular[e.yildiz.i].ad)}: ${arti(e.yildiz.n)}` : `${YILDIZ_GUC} güç ve üstü bir oyuncu bütün takımı yükseltir`}</dd></div>
    <div class="${e.dis ? 'var' : ''}"><dt>Tecrübe</dt><dd>${e.dis ? `${e.tecrube} tecrübeli oyuncu deplasmanda ${arti(e.dis)} getirir` : `${TECRUBE} yaş ve üstü oyuncular deplasmanda takımı güçlendirir`}</dd></div></dl>${yeniDenge(s) ? '' : '<p class="km-uyari">Etkisi bu akşamki maçtan sonra başlar.</p>'}</section>`;
}
