// Garaj Ligi — takım sayfası: başka bir kulübün bilgileri, son maçları ve mevkilerine ayrılmış kadrosu (yalnız HTML üretir; düğmeleri ui.js dinler).
// Yalnız herkesin bilebileceği bilgiler yazılır: arkadaşın taktiği, ilk 11'i ve kasası burada görünmez.
import { gencEtiketi } from './ui-altyapi.js';
import { cezaYaz } from './kis-kural.js';
import { yasOrtalamasi } from './kimya.js';
import { yasYaz } from './ui-kimya.js';
import { KULUPLER, LIG_N } from './kadro.js';
import { KULUP_BILGI, puanDurumu, hedefYazi } from './sezon.js';
import { KUPA, KUPALAR, kupasi, ligTablo } from './kupa.js';
import { takvim } from './takvim.js';
import { tesisi } from './tesis.js';
import { GERCEK } from './gercek.js';
import { mevkiYaz, mevkiKod, mevkiGruplari } from './mevki.js';
import { noYaz } from './gorev.js';
import { kaptani } from './ui-gorev.js';

/** Takım adı: dokununca o kulübün sayfası açılır. */
export const takimAc = (k, ic) => `<button class="takim-ac" data-takim="${k}">${ic}</button>`;
/** Sayfada 3B duran oyuncu: seçilen, yoksa sahadaki en güçlü isim. */
export const takimYuzu = (k, oy) => { const l = KULUPLER[k].oyuncular.filter((o) => !o.gitti); return l.find((o) => o.i === oy) ?? l.filter((o) => o.mv !== 'K').sort((a, b) => b.guc - a.guc)[0]; };
/** "Sakat, 2 maç" ya da "Cezalı: ligde 1 maç"; oynayabiliyorsa boş. */
export const durum = (d) => (!d ? '' : d.sakat ? `Sakat, ${d.sakat} maç` : cezaYaz(d) ? `Cezalı: ${cezaYaz(d)}` : '');

export function takimEkrani(s, k, { arma, esc, menAd, tarih, uc, oy = null }) {
  const K = KULUPLER[k]; const ligde = k < LIG_N; const l = K.oyuncular.filter((o) => !o.gitti); const D = s.durum[k]; const T = tesisi(K); const o = takimYuzu(k, oy); const d = D?.[o.i]; const kp = kaptani(s, k);
  const t = puanDurumu(s.sonuc); const yer = t.findIndex((x) => x.k === k); const c = kupasi(s.kupa, k); const men = ligde ? menAd(k) : ''; const ger = GERCEK.puan[K.id];
  const dl = (x) => x.filter(([, v]) => v !== '' && v !== null && v !== undefined).map(([a, v]) => `<div><dt>${a}</dt><dd>${v}</dd></div>`).join('');
  const kart = `<div class="tm-oyuncu"><span class="no">${noYaz(o)}</span><div><b>${esc(o.ad)}</b><small>${mevkiYaz(o)}${o.yas ? `, ${o.yas} yaş` : ''}</small>${durum(d) ? `<em class="kirmizi">${durum(d)}</em>` : ''}</div><strong>${o.guc}<small>güç</small></strong>${d ? `<dl>${dl([['Maç', d.mac], ['Gol', d.gol], ['Asist', d.asist], ['Sarı kart', d.sari]])}</dl>` : '<dl></dl>'}</div>`;
  const fx = takvim(s, k); const maclar = [...fx.filter((x) => x.skor).slice(-3), ...fx.filter((x) => !x.skor).slice(0, 1)];
  const mac = (x) => { const r = x.e === k ? x.d : x.e; const f = x.skor && Math.sign((x.skor[0] - x.skor[1]) * (x.e === k ? 1 : -1)); const h = { 1: 'G', 0: 'B', '-1': 'M' }[f]; return `<li class="tm-mac${x.skor ? '' : ' sira'}">${arma(r, 'orta')}<div><b>${esc(KULUPLER[r].ad)}</b><small>${[x.skor ? '' : 'Sıradaki maç', x.kupa ? KUPALAR[x.kupa].ad : `${x.hafta + 1}. hafta`, x.e === k ? 'iç saha' : 'deplasman', tarih(x.gun)].filter(Boolean).join(', ')}</small></div>${x.skor ? `<strong class="frmler">${x.skor[0]}-${x.skor[1]}<i class="${h}">${h}</i></strong>` : ''}</li>`; };
  const satir = (x) => { const y = D?.[x.i]; const ek = [mevkiKod(x), x.yas ? `${x.yas} yaş` : '', x.art ? `▲ ${x.art} gelişti` : '', y?.gol ? `${y.gol} gol` : '', y?.asist ? `${y.asist} asist` : ''].filter(Boolean).join(', '); return `<button class="oyuncu" data-toy="${x.i}" id="toy-${x.i}" aria-pressed="${x.i === o.i}"><span class="no">${noYaz(x)}</span><span class="ad"><b>${esc(x.ad)}${x.i === kp ? '<i class="kpt">Kaptan</i>' : ''}${gencEtiketi(x)}</b><small>${ek}</small>${durum(y) ? `<em class="kirmizi">${durum(y)}</em>` : ''}</span><span class="gc">${x.guc}</span></button>`; };
  const ust = ligde ? [['Sıra', s.sonuc.length ? `${yer + 1}.` : '–'], ['Puan', t[yer].p], ['Güç', KULUP_BILGI[k].guc]] : [['Kupa', c ? KUPA[c].ad : '–'], ['Sıra', c ? `${ligTablo(s.kupa[c]).findIndex((x) => x.k === k) + 1}.` : '–'], ['Kadro', l.length]];
  return `<section class="takim"><button class="tm-geri" data-is="takimkapa" id="takimkapa"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Geri</button>
    <div class="tm-iki"><div class="tm-sol"><div class="vitrin">${uc ? `<div class="uc-yer" data-uc="vitrin" data-k="${k}" data-no="${noYaz(o)}" data-kap="${o.i === kp ? 1 : 0}"${o.mv === 'K' ? ' data-kal="1"' : ''}></div>` : ''}<div class="vit-ad">${arma(k, 'orta')}<h2>${esc(K.ad)}</h2>${men ? `<span>Menajer ${esc(men)}</span>` : ''}</div></div>${kart}</div>
    <div><div class="ozet">${ust.map(([a, v]) => `<div><small>${a}</small><b>${v}</b></div>`).join('')}</div>
      <dl class="tm-bilgi">${dl([['Stat', esc(T.stat)], ['Kapasite', TESISLI(T) ? `${T.kap.toLocaleString('tr-TR')} kişi` : ''], ['Şehir', T.sehir], ['Antrenman', TESISLI(T) ? esc(T.tesis) : ''], ['Hedef', ligde ? hedefYazi(KULUP_BILGI[k].hedef) : ''], ['Kadro', `${l.length} oyuncu${yasOrtalamasi(l) === null ? '' : `, yaş ortalaması ${yasYaz(l)}`}`], ['Gerçek ligde', ger ? `${ger[0]}. sıra, ${ger[2]} puan` : '']])}</dl>
      <h3>Maçları</h3>${fx.some((x) => x.skor) ? '' : '<p class="aciklama">Henüz maç oynamadı.</p>'}${maclar.length ? `<ul class="tm-maclar">${maclar.map(mac).join('')}</ul>` : ''}
      <h3>Kadro</h3><div class="liste">${mevkiGruplari(l).map((x) => `<h4>${x.ad}</h4>${x.l.map(satir).join('')}`).join('')}</div></div></div></section>`;
}
/** Avrupa kulüplerinin yalnız stat adı gerçektir; kapasite ve tesis bilinmediğinden yazılmaz. */
const TESISLI = (T) => !!T.sehir;
