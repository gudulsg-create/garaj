// Garaj Ligi — antrenman röportajının ekranı: 3B stüdyoda spiker sorar, arkasındaki ekranda menajerin fotoğrafı durur; menajer üç yanıttan birini seçer.
import { OTURUM, SON_SORU, SOZ_EN, oturumAcik } from './roportaj.js';

const OT_NOT = { on: '3 soru', son: '3 soru', top: '5 soru ve senin son sözün' };
/** Maç sekmesindeki basın kartı. o: bugün yapılanlar {on, son, top}; null ise kart çıkmaz. */
export function basinKarti(s, o) {
  const l = o ? Object.keys(OTURUM).filter((t) => t in o && oturumAcik(s, t)) : []; if (!l.length) return '';
  return `<div class="gercek basin-k"><h3>Basın</h3><ul>${l.map((t) => `<li><span><b>${OTURUM[t].ad}</b><small>${o[t] ? 'Yapıldı, Garaj Haber’de yayında' : OT_NOT[t]}</small></span>${o[t] ? '' : `<button data-rop="${t}" id="rop-${t}">Başla</button>`}</li>`).join('')}</ul></div>`;
}
/** r: {n: antrenman ya da oturum, l: sorular, y: verilen yanıtlar, soz: yazılan son söz}. x: {esc, uc, ad, kulup, bitis, oto: yönetici mi, sesVar, sesli} */
export function roportajEkrani(r, { esc, uc, ad, kulup, bitis, oto, sesVar, sesli }) {
  const o = OTURUM[r.n]; const i = r.y.length; const q = r.l[i]; const top = r.l.length + (o?.soz ? 1 : 0); const nokta = Array.from({ length: top }, (_, n) => `<i${n === i ? ' class="on"' : n < i ? ' class="var"' : ''}></i>`).join('');
  return `<section class="bulten rop" aria-label="Basın röportajı"><div class="b-ekran">${uc ? '<div class="uc-yer" data-uc="studyo"></div>' : '<div class="b-duz"></div>'}
    <div class="b-marka" aria-hidden="true"><b>Garaj</b><span>Haber</span></div><div class="b-ilk" aria-hidden="true">${nokta}</div>
    <div class="b-bant"><div class="b-bas"><em>${o ? o.ad : `${r.n}. antrenman`}</em><b>${esc(ad)}</b></div><p id="rop-soru" role="status"><small>${esc(kulup)}, soru ${i + 1} / ${top}</small>${esc(q ? q.s : SON_SORU)}</p></div></div>
    ${q ? `<div class="rop-y" role="group" aria-labelledby="rop-soru">${q.c.map((c, n) => `<button data-yanit="${n}" id="yanit-${n}">${esc(c)}</button>`).join('')}</div>` : `<div class="rop-son"><label for="rop-soz">Son sözünü kendin yaz</label><textarea id="rop-soz" rows="3" maxlength="${SOZ_EN}" placeholder="Haberde aynen yayınlanır">${esc(r.soz ?? '')}</textarea><p id="rop-uyari" role="status"></p><button class="ana" data-is="ropbitir" id="ropbitir">Toplantıyı bitir</button></div>`}
    <div class="b-dug">${i ? '<button data-is="ropgeri" id="ropgeri">Önceki soru</button>' : ''}${oto && q ? '<button data-is="ropoto" id="ropoto">Oto yanıtla</button>' : ''}${sesVar ? `<button data-is="ropses" id="ropses" aria-pressed="${sesli}">Sesli sor</button>` : ''}<button data-is="ropkapat" id="ropkapat">Vazgeç</button></div>
    <p class="aciklama">${o ? '' : `Beş soruyu yanıtlayınca antrenmana katılmış sayılırsın. Antrenman ${esc(bitis)}. `}Yanıtların Garaj Haber’de yayınlanır.</p></section>`;
}
