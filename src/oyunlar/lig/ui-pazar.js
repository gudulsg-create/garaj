// Garaj Ligi — Transfer ekranı ve Avrupa kupası tabloları (yalnız HTML üretir; düğmeleri ui.js dinler).
import { KULUPLER, LIG_N, SERBEST } from './kadro.js';
import { donem, DONEM, pazar, istenen, engel, teklif, reddedildi, satEngel, kadrosu, ekKalan, bagli, deger, pazarlikHak, PAZARLIK_HAK, COIN_M, EK_SINIR, kadroSinir } from './transfer.js';
import { yeniKural } from './gorev.js';
import { gencEtiketi } from './ui-altyapi.js';
import { enAz } from './firsat.js';
import { araEkrani, araSonuc } from './ui-ara.js';
import { otoDug } from './ui-oto.js';
import { mevkiYaz } from './mevki.js';
import { takimAc } from './ui-takim.js';
import { tkEkrani } from './ui-turkiye.js';
import { KUPA, KUPALAR, KUPA_HAFTA, GECE_SAYISI, LIG_GECE, geceAdi, ligTablo, geceMaclari, kupaKulupleri, kupaMaci, kupaYeri, kupasi, kupaSampiyonu } from './kupa.js';

export const para = (x) => `${x.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} Mn €`;

/** Günün iki fırsatı: oyuncu, en yüksek teklif, son teklifler. */
function firsatlar(s, { esc, arma, grup }) {
  const k = s.kulup; const kim = (b) => (b === k ? 'Sen' : grup && s.menajer?.[b] ? `${esc(grup.ad(s.menajer[b].u))} (${KULUPLER[b].ad})` : KULUPLER[b].ad); const { l } = s.firsat;
  const turlu = !!grup?.firsatTurlu?.(); const biter = grup?.kilit ? `${new Date(grup.firsatBiter?.() ?? grup.kilit()).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}’da kapanır` : grup ? 'günü ilerletince kapanır' : 'sıradaki maç başlayınca kapanır';
  const kart = l.map((x) => { const o = KULUPLER[x.k].oyuncular[x.i]; const son = x.k === SERBEST ? o.son : KULUPLER[x.k].ad; const onde = x.alici === k; const gec = !onde && x.teklif.some(([b]) => b === k);
    return `<article class="firsat ${onde ? 'onde' : ''}"><div class="fbas"><div><b>${esc(o.ad)}</b><small>${mevkiYaz(o)}${o.yas ? `, ${o.yas} yaş` : ''}${son ? ` · son kulübü ${esc(son)}` : ''}</small></div><span class="gc">${o.guc}</span></div>
      <div class="fen">${x.alici === null ? `<span><small>Henüz teklif yok</small><b>${para(enAz(x))}</b></span>` : `${arma(x.alici, 'orta')}<span><small>En yüksek teklif: ${kim(x.alici)}</small><b>${para(x.p)}</b></span>`}${onde ? '<em class="iyi">Öndesin</em>' : `<button class="ana" data-firsat="${x.k}|${x.i}" id="fr-${x.k}-${x.i}">${gec ? 'Yükselt' : 'Teklif ver'}</button>`}</div>
      ${gec ? '<p class="gecildi">Teklifin geçildi.</p>' : ''}${x.teklif.some(([b]) => b === k) ? `<button class="cek" data-cek="${x.k}|${x.i}" id="ck-${x.k}-${x.i}">Teklifimi geri çek</button>` : ''}${x.teklif.length > 1 ? `<ol>${[...x.teklif].reverse().slice(0, 4).map(([b, p]) => `<li><span>${kim(b)}</span><b>${para(p)}</b></li>`).join('')}</ol>` : ''}</article>`; }).join('');
  const dun = ((turlu && s.firsatSon) || s.firsatDun || []).map((x) => `<li class="${x.alici === k ? 'ben' : ''}">${x.alici === null ? '<i class="armasiz" aria-hidden="true"></i>' : arma(x.alici, 'mini')}<span><b>${esc(KULUPLER[x.k].oyuncular[x.i].ad)}</b><small>${x.alici === null ? 'Teklif gelmedi' : x.alici === k ? 'Sen aldın' : `${kim(x.alici)} aldı`}</small></span><strong>${x.alici === null ? '' : para(x.p)}</strong></li>`).join('');
  return `<h3>Günün fırsatları</h3><p class="aciklama">İki oyuncu, en yüksek teklifi verenin olur. Artırma ${biter}${turlu ? ' ve hemen iki yeni oyuncu gelir; fırsatlar 2 saatte bir yenilenir' : ''}.</p>${kart || '<p class="aciklama">Sezonun artırmaları bitti.</p>'}${dun ? `<h3>${turlu && s.firsatSon ? 'Biten artırmalar' : 'Dünkü artırma'}</h3><ul class="haberler">${dun}</ul>` : ''}`;
}
/** Oyuncu satırı, alım düğmesi ve arama sonucu satırı. */
function satirlar(s, { esc, arma, grup }) {
  const k = s.kulup;
  const oy = (kk, o, sag, not = '', dg = false) => `<div class="oyuncu tr"><span class="no">${arma(kk, 'mini')}</span><span class="ad"><b>${esc(o.ad)}${gencEtiketi(o)}</b><small>${mevkiYaz(o)}${o.yas ? `, ${o.yas} yaş` : ''} ${kk === k ? '' : ` · ${KULUPLER[kk].ad}`}</small>${dg ? `<small>Piyasa değeri ${para(deger(o))}</small>` : ''}${not}</span><span class="gc">${o.guc}</span>${sag}</div>`;
  const alDug = (kk, o) => { if (s.insan?.includes(kk)) return [`<button data-teklif="${kk}|${o.i}" id="tk-${kk}-${o.i}">Teklif ver</button>`, s.teklif.some((t) => t.alici === k && t.k === kk && t.i === o.i) ? '<em class="iyi">Teklifin bekliyor</em>' : '']; const u = istenen(s, kk, o.i); const e = engel(s, k, kk, o.i, u); const hak = pazarlikHak(s, k, kk, o.i); const t = engel(s, k, kk, o.i, 0.1) || hak < 1;
    if (!yeniKural(s)) return [`<button data-al="${kk}|${o.i}" id="al-${kk}-${o.i}" ${e ? 'disabled' : ''}>Al · ${para(u)}</button>`, e ? `<em>${e}</em>` : ''];
    return [`<span class="cevap"><button data-al="${kk}|${o.i}" id="al-${kk}-${o.i}" ${e ? 'disabled' : ''}>Al · ${para(u)}</button><button class="ret" data-teklif="${kk}|${o.i}" id="tk-${kk}-${o.i}" ${t ? 'disabled' : ''} aria-label="${esc(o.ad)} için teklif ver">Teklif ver</button></span>`, e ? `<em>${e}</em>` : hak < 1 ? '<em>Bugün başka teklif dinlemiyor</em>' : hak < PAZARLIK_HAK ? `<em>${hak} teklif hakkın kaldı</em>` : '']; };
  const araSatir = (kk, o) => { const [b, n] = donem(s) < 0 ? ['', ''] : alDug(kk, o); return oy(kk, o, b, n, true); };
  return { oy, alDug, araSatir };
}
/** Oyuncu aramanın sonuç bölümü tek başına: süzgeç değişince yalnız o yenilenir. */
export const araListe = (s, x, f, n) => araSonuc(s, f, n, { esc: x.esc, satir: satirlar(s, x).araSatir });
export function transferEkrani(s, { esc, arma, coin, tr1: istek, ara, soru, mesaj, grup }) {
  const k = s.kulup; const d = donem(s); const acik = d >= 0; const tr1 = acik || istek === 'ara' ? istek : 'firsat'; const ayri = bagli(s, k).p; const kasa = s.kasa[k];
  const ust = `<div class="ozet"><div><small>Kasa</small><b>${para(kasa)}</b>${ayri ? `<small>${para(ayri)} teklifte</small>` : ''}</div><div><small>Kadro</small><b>${kadrosu(k).length} / ${kadroSinir()}</b></div><div><small>${grup && !grup.prova ? 'Sevap Coin' : 'Deneme coini'}</small><b>${coin.toLocaleString('tr-TR')}</b></div></div>`;
  const bas = acik ? `<p>${DONEM[d].ad} açık, ${DONEM[d].b + 1}. haftanın maçına kadar sürer. Liste her maç gününden sonra değişir.</p>` : `<p>Transfer dönemi kapalı, yalnız günün fırsatlarına teklif verebilirsin. ${s.hafta < DONEM[1].a ? `Ara transfer ${DONEM[1].a}. haftadan sonra açılır.` : 'Yeni dönem gelecek sezonun başında.'}</p>`;
  const { oy, alDug, araSatir } = satirlar(s, { esc, arma, grup });
  const onay = soru ? `<div class="onay" role="alertdialog" aria-label="Onay"><p>${soru.yazi}</p>${soru.p !== undefined ? `<label for="teklif-p">Teklifin (milyon €)</label><input id="teklif-p" type="number" inputmode="decimal" min="0.1" step="0.1" value="${soru.p}">` : ''}<div><button class="ana" data-is="onayla" id="onayla">${soru.evet}</button><button data-is="vazgec">Vazgeç</button></div></div>` : '';
  const gelen = s.teklif?.filter((t) => t.k === k).length ?? 0; const satirOto = (h, ad, not) => `<div class="oto-bas"><b>${ad}</b>${otoDug(s, h)}</div><p class="aciklama">${not}</p>`;
  const oto = tr1 === 'firsat' ? satirOto('f', 'Açık artırmaya oto katıl', 'Açıkken, kadronu güçlendirecek oyuncuya kasanın yarısını geçmeden, oyuncunun değeri kadar teklif verir. Bugünkü maçtan sonra başlar.') : tr1 === 'coin' || tr1 === 'ara' ? '' : `${satirOto('p', 'Transfer ve satışı oto yap', 'Açıkken her gün en çok bir oyuncu alır ve kadro kalabalıksa bir yedeği satar. İlk 11’ini satmaz, coin harcamaz. Bugünkü maçtan sonra başlar.')}${tr1 === 'sat' && grup ? satirOto('y', 'Arkadaş tekliflerini oto cevapla', 'Senin cevaplamadıklarını maç saatinde cevaplar: yedekler değerinin 1,3, ilk 11 iki katından aza gitmez.') : ''}`;
  let ic = '';
  if (tr1 === 'firsat') ic = firsatlar(s, { esc, arma, grup });
  else if (tr1 === 'ara') ic = araEkrani(s, ara.f, ara.n, { esc, satir: araSatir });
  else if (tr1 === 'al' && acik) {
    const l = pazar(s); ic = `<h3>Günün listesi</h3>${l.map(({ k: kk, i }) => { const o = KULUPLER[kk].oyuncular[i]; const [b, n] = alDug(kk, o); return oy(kk, o, b, n); }).join('') || '<p class="aciklama">Bugünün listesi boşaldı.</p>'}
      <p class="aciklama">Listede olmayan oyuncuyu Ara bölümünden iste: daha pahalıdır, as oyuncular en pahalısı.${yeniKural(s) ? ` Fiyat yüksek gelirse Teklif ver’e dokunup istediğin tutarı yaz; kulüp bir oyuncu için günde ${PAZARLIK_HAK} düşük teklif dinler.` : ''}</p>`;
  } else if (tr1 === 'sat' && acik) ic = `${s.teklif?.some((t) => t.k === k) ? `<h3>Arkadaşlarından gelenler</h3>${s.teklif.filter((t) => t.k === k).map((t) => `<div class="onay"><p>${esc(grup.ad(s.menajer[t.alici].u))} (${KULUPLER[t.alici].ad}), ${esc(KULUPLER[k].oyuncular[t.i].ad)} için ${para(t.p)} veriyor.</p><div><button class="ana" data-kabul="${t.id}">Kabul et</button><button data-ret="${t.id}">Reddet</button></div></div>`).join('')}` : ''}<h3>Oyuncuna gelen teklifler</h3><p class="aciklama">Reddettiğin oyuncu o gün satılmaz. Teklifler her maç gününden sonra yenilenir.</p>${[...kadrosu(k)].sort((a, b) => b.guc - a.guc).map((o) => { const t = teklif(s, k, o.i); const e = t && satEngel(k, o.i); return oy(k, o, t ? `<span class="cevap"><button data-sat="${o.i}" id="sat-${o.i}" ${e ? 'disabled' : ''}>Sat · ${para(t.ucret)}</button><button class="ret" data-tret="${o.i}" id="tret-${o.i}" aria-label="${esc(o.ad)} teklifini reddet">Reddet</button></span>` : `<span class="yok">${reddedildi(s, k, o.i) ? 'Reddettin' : 'Teklif yok'}</span>`, t ? `<em class="${e ? '' : 'iyi'}">${e ?? `${KULUPLER[t.k].ad} istiyor${t.kral ? ', krallık yarışında' : ''}`}</em>` : ''); }).join('')}`;
  else if (acik && tr1 === 'coin') { const kal = ekKalan(s, k); ic = `<h3>Kasana coin ekle</h3><p>${COIN_M} coin, kasana 1 Mn € ekler. Bu dönemde en çok ${EK_SINIR.toLocaleString('tr-TR')} coin (${EK_SINIR / COIN_M} Mn €) ekleyebilirsin; ${kal.toLocaleString('tr-TR')} coin hakkın kaldı.</p><div class="sec">${[100, 250, 500, 1000].map((c) => `<button data-coin="${c}" id="coin-${c}" ${c > kal || c > coin ? 'disabled' : ''}>${c.toLocaleString('tr-TR')}</button>`).join('')}</div>${grup && !grup.prova ? '' : '<p class="aciklama">Bu coin yalnız deneme içindir. Garaj’daki Sevap Coin bakiyene dokunmaz.</p>'}`; }
  const son = [...s.tr].reverse().slice(0, 12); const haber = `<h3>Biten transferler</h3>${son.length ? `<ul class="haberler">${son.map(([a, i, b, , h, u]) => `<li class="${a === k || b === k ? 'ben' : ''}">${arma(b, 'mini')}<span><b>${esc(KULUPLER[a].oyuncular[i].ad)}</b><small>${a === SERBEST ? 'Boştaydı, açık artırmayla' : `${KULUPLER[a].ad} kulübünden`} ${KULUPLER[b].ad} kulübüne, ${h ? `${h}. haftadan sonra` : 'sezon başında'}</small></span><strong>${para(u)}</strong></li>`).join('')}</ul>` : '<p class="aciklama">Henüz transfer yok.</p>'}`;
  return `<section class="transfer"><h2>Transfer</h2>${bas}${ust}${mesaj ? `<p class="bilgi" role="status">${mesaj}</p>` : ''}${onay}${`<div class="sec dortlu">${[['firsat', 'Fırsat'], ...(acik ? [['al', 'Al']] : []), ['ara', 'Ara'], ...(acik ? [['sat', 'Sat'], ['coin', 'Coin']] : [])].map(([v, ad]) => `<button data-tr1="${v}" id="tr1-${v}" aria-pressed="${tr1 === v}">${ad}${v === 'sat' && gelen ? ` (${gelen})` : ''}</button>`).join('')}</div>`}${oto}${ic}${haber}</section>`;
}

const satir = (m, ben, arma) => { const [e, d, x, y, p, q] = m; return `<li class="${e === ben || d === ben ? 'ben' : ''}"><span>${KULUPLER[e].ad}${arma(e, 'mini')}</span><b>${x === undefined ? '–' : `${x} - ${y}`}${p === undefined ? '' : `<small>pen. ${p}-${q}</small>`}</b><span>${arma(d, 'mini')}${KULUPLER[d].ad}</span></li>`; };
export function kupaEkrani(s, c, arma, y = null) {
  const sec = `<div class="sec">${Object.entries(KUPALAR).filter(([v]) => v !== 'tk' || (s.tk && y)).map(([v, x]) => `<button data-kp="${v}" id="kp-${v}" aria-pressed="${c === v}">${x.ad}</button>`).join('')}</div>`; if (c === 'tk' && s.tk && y) return sec + tkEkrani(s, y); if (c === 'tk') return kupaEkrani(s, 'sl', arma, y);
  const K = s.kupa[c]; const w = kupaSampiyonu(K); const bizim = kupaKulupleri(K).filter((k) => k < LIG_N); const gece = K.m.length; const liste = (g) => `<ul class="skorlar kp">${(K.m[g] ?? geceMaclari(K, g).map(({ e, d }) => [e, d])).slice().sort((a, b) => (b[0] < LIG_N || b[1] < LIG_N) - (a[0] < LIG_N || a[1] < LIG_N)).map((m) => satir(m, s.kulup, arma)).join('')}</ul>`;
  const el = Array.from({ length: GECE_SAYISI - LIG_GECE }, (_, i) => GECE_SAYISI - 1 - i).filter((g) => g <= gece).map((g) => `<h3>${geceAdi(c, g)}</h3>${liste(g)}`).join('');
  const dolu = Array.from({ length: LIG_GECE }, (_, g) => g).filter((g) => geceMaclari(K, g).length); const acik = dolu.find((g) => g >= gece) ?? -1; const sonraki = gece < LIG_GECE ? acik : gece < GECE_SAYISI ? gece : -1;
  return `${sec}
    ${w !== null ? `<div class="yildiz">${arma(w, 'iri')}<div><small>${KUPA[c].ad} şampiyonu</small><b>${KULUPLER[w].ad}</b></div></div>` : `<p>Süper Lig’den ${bizim.map((k) => KULUPLER[k].ad).join(' ve ')}. ${sonraki >= 0 ? `Sırada ${geceAdi(c, sonraki).toLocaleLowerCase('tr')}, ligde ${KUPA_HAFTA[sonraki]}. haftadan sonra.` : ''}</p>`}${el}
    <div class="kupa-iki"><div><h3>Lig aşaması</h3><table class="asama"><thead><tr><th></th><th class="sol">Kulüp</th><th>O</th><th>Av</th><th>P</th></tr></thead><tbody>${ligTablo(K).map((x, i) => `<tr class="${x.k === s.kulup ? 'ben' : i < 8 ? 'cikar' : i < 24 ? 'baraj' : ''}"><td>${i + 1}</td><td class="sol">${takimAc(x.k, `${arma(x.k, 'mini')}<span class="kad">${x.k < LIG_N ? `<b>${KULUPLER[x.k].ad}</b>` : KULUPLER[x.k].ad}</span>`)}</td><td>${x.o}</td><td>${x.av > 0 ? '+' : ''}${x.av}</td><td><b>${x.p}</b></td></tr>`).join('')}</tbody></table><p class="aciklama"><i class="nokta cikar"></i>İlk 8 son 16’ya kalır. <i class="nokta baraj"></i>9-24 arası play-off oynar. Kalanlar elenir.</p></div>
    <div><h3>Lig aşaması maçları</h3>${dolu.map((g) => `<details class="gece" ${g === acik || (acik < 0 && el === '' && g === dolu.at(-1)) ? 'open' : ''}><summary>${geceAdi(c, g)}<small>${g < gece ? 'Oynandı' : `Ligde ${KUPA_HAFTA[g]}. haftadan sonra`}</small></summary>${liste(g)}</details>`).join('')}</div></div>`;
}
/** Kulübün kupadaki durumu, tek cümle. */
export function kupaDurumu(s, k) {
  const c = kupasi(s.kupa, k); if (!c) return null; const K = s.kupa[c]; const n = K.m.length; const ad = KUPA[c].ad; if (kupaSampiyonu(K) === k) return `${ad} şampiyonusun!`; const y = kupaYeri(K, k);
  if (!ligTablo(K).find((x) => x.k === k).o) { const g = Array.from({ length: LIG_GECE }, (_, i) => i).find((i) => kupaMaci(s.kupa, k, i)); return `${ad}’ndesin. İlk maçın ligde ${KUPA_HAFTA[g]}. haftadan sonra.`; }
  if (!y.bitti) return `${ad}: 36 takım içinde ${y.sira}. sıradasın.`; if (y.kayip >= 0) return `${ad} yolculuğun ${['play-off turunda', 'son 16 turunda', 'çeyrek finalde', 'yarı finalde', 'finalde'][y.kayip]} bitti.`;
  if (y.elendi) return `${ad}: lig aşamasını ${y.sira}. bitirdin, elendin.`; return `${ad}: ${geceAdi(c, Math.max(n, y.sira <= 8 ? LIG_GECE + 1 : LIG_GECE)).toLocaleLowerCase('tr')} seni bekliyor.`;
}
