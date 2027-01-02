// Garaj Ligi — altyapı ekranları: kulübün gençleri (Kulübüm) ve ligdeki Garaj üyeleri (Lig).
import { KULUPLER, LIG_N } from './kadro.js';
import { kadrosu, gencPrimi } from './transfer.js';
import { ALTYAPI_PRIM, altyapiGelenler } from './altyapi.js';
import { mevkiYaz } from './mevki.js';
import { GENC_YAS, GENC_GUN, GENC_ARA, GENC_EN } from './genc-gelisim.js';

/** Listelerde adın yanındaki etiket. */
export const gencEtiketi = (o) => (o.alt ? `<i class="gnc${o.uyeMi ? ' uye' : ''}">${o.uyeMi ? 'Garaj üyesi' : 'Altyapı'}</i>` : o.bot ? '<i class="gnc">Bot</i>' : '');
/** Gencin sezon içinde kazandığı güç: "▲ 2". */
const gelisim = (o) => (o.art ? `<em class="gn-art" aria-label="geldiğinden beri ${o.art} güç gelişti">▲ ${o.art}</em>` : '');
const satir = (o, sol, alt, esc, ben = false) => `<li class="${ben ? 'ben' : ''}">${sol}<span><b>${esc(o.ad)}</b><small>${alt}</small></span>${gelisim(o)}<strong>${o.guc}</strong></li>`;

/** Kulübün altyapı oyuncuları ve ilk 11 primi. */
export function altyapiKarti(s, { esc }) {
  if (!s.alt || s.kulup < 0) return ''; const l = kadrosu(s.kulup).filter((o) => o.alt).sort((a, b) => b.guc - a.guc || a.i - b.i); const var11 = gencPrimi(s, s.kulup, s.on) > 0; const n = s.gencPrim?.[s.kulup] ?? 0;
  return `<section class="genclik" aria-label="Altyapı oyuncuları"><div class="gn-bas"><h3>Altyapı</h3><strong class="${var11 ? 'iyi' : ''}">${var11 ? `Bu maçta +${ALTYAPI_PRIM} Mn €` : `+${ALTYAPI_PRIM} Mn € seni bekliyor`}</strong></div>
    <p class="aciklama">${var11 ? 'İlk 11’inde altyapı oyuncusu var; maça böyle çıkarsan para kasana girer.' : `İlk 11’inde en az bir altyapı oyuncusuyla çıktığın her maçta kasana ${ALTYAPI_PRIM} Mn € girer.`}${n ? ` Şimdiye kadar ${n} maçtan ${(n * ALTYAPI_PRIM).toLocaleString('tr-TR')} Mn € kazandın.` : ''}</p>
    <p class="aciklama">${GENC_YAS} yaşından küçük bütün oyuncular her ${GENC_ARA} maç gününde +1 güç kazanır, sezonda en çok ${GENC_EN}.${s.no === 1 && s.gun < GENC_GUN + GENC_ARA ? ' İlk artış 14 Ocak maçında.' : ''}</p>
    ${l.length ? `<ul>${l.map((o) => satir(o, `<i class="gn-no">${o.no}</i>`, `${mevkiYaz(o)}, ${o.yas} yaş${o.uyeMi ? ' · Garaj üyesi' : ''}${s.on.includes(o.i) ? ' · ilk 11’de' : ''}`, esc)).join('')}</ul>` : '<p class="aciklama">Kadronda altyapı oyuncusu kalmadı.</p>'}</section>`;
}
/** Ligdeki Garaj üyeleri, güçlüden zayıfa: hangi kulüpte oynuyorlar, ne kadar geliştiler. */
export function garajGencleri(s, { esc, arma }) {
  if (!s.alt) return ''; const l = KULUPLER.flatMap((k, n) => (n < LIG_N ? kadrosu(n) : k.oyuncular.filter((o) => o.alt && !o.gitti)).filter((o) => o.uyeMi).map((o) => ({ k: n, o }))).sort((a, b) => b.o.guc - a.o.guc || a.k - b.k);
  return `<h3>Garaj’ın gençleri</h3><p class="aciklama">Altyapıdan çıkan Garaj üyeleri. Sezon sonuna kadar gelişirler.</p><ul class="gn-lig">${l.map(({ k, o }) => { const d = s.durum[k]?.[o.i]; return satir(o, arma(k, 'mini'), `${esc(KULUPLER[k].ad)} · ${mevkiYaz(o)}${d?.gol ? ` · ${d.gol} gol` : ''}${d?.asist ? ` · ${d.asist} asist` : ''}`, esc, k === s.kulup); }).join('')}</ul>`;
}
/** Bütün kulüplerin gençleri, geldikleri günkü güçleriyle: kime kim geldi. ad(u): menajerin adı. */
export function altyapiDagilimi(s, { esc, arma, ad }) {
  if (!s.alt) return ''; const kim = Object.fromEntries(Object.entries(s.sahip ?? {}).map(([u, k]) => [k, u]));
  return `<h3>Kime kim geldi?</h3><p class="aciklama">Altyapıdan gelen 54 genç ve geldikleri günkü güçleri.</p><div class="gn-tum">${altyapiGelenler(s.alt).map((l, k) => `<section${k === s.kulup ? ' class="ben"' : ''}><h4>${arma(k, 'mini')}<span>${esc(KULUPLER[k].ad)}<small>${kim[k] ? esc(ad(kim[k]) ?? '') : 'Menajeri yok'}</small></span></h4><ul>${[...l].sort((a, b) => b.guc - a.guc).map((o) => `<li><span><b>${esc(o.ad)}</b><small>${mevkiYaz(o)}${o.uyeMi ? ' · Garaj üyesi' : ''}</small></span><strong>${o.guc}</strong></li>`).join('')}</ul></section>`).join('')}</div>`;
}
