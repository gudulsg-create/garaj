// Garaj — masa listeleri: süren oyunların, oturulabilecek açık masalar, son biten oyunlar.
import { oyunSimge } from './oyun-resim.js';
import { kapaliMasa } from './kapali-masa.js';
import { aktifUye } from './online.js';
import { coinVerisi } from './coin.js';
import { MASA_OYUNLARI, SURELER, NEDEN, masaDurumu, masaOynat } from '../masa/masa-mantik.js';
import { KMASA, KNEDEN, sureliMi, kmasaDurumu, oturanlar } from '../masa/kmasa-mantik.js';
import { ekAdi } from './kmasa.js';
import { surenBotlar, botRakipleri } from './bot.js';
import { surenSirasi } from './masalar-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n) => Math.round(n).toLocaleString('tr-TR'); const oyunAdi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k])?.ad ?? k;
const ad = (id) => esc(coinVerisi().uyeler[id]?.ad ?? id); const kisa = (id) => ad(id).split(' ')[0]; const bahisYaz = (n) => (n ? `${sayi(n)} coin` : 'Coinsiz');
const satir = (href, oyun, alt, sag) => `<a class="sl-masa" href="${href}">${oyunSimge(oyun)}<span class="id-kim">${esc(oyunAdi(oyun))}<small>${alt}</small></span>${sag}</a>`; const em = (y, sira) => `<em class="id-durum${sira ? ' sira' : ''}">${y}</em>`;
const ikili = () => Object.entries(coinVerisi().masalar).filter(([, m]) => MASA_OYUNLARI[m.oyun]).sort((a, b) => b[1].olusturma - a[1].olusturma);
const cokluHepsi = () => Object.entries(coinVerisi().kmasalar).filter(([, m]) => KMASA[m.oyun] && !kapaliMasa(m.oyun)).sort((a, b) => b[1].z - a[1].z);

/** Oynadığım iki kişilik masaların kimlikleri; sıra kimde diye hamleleri izlenir. */
export const surenIkili = (u) => ikili().filter(([, m]) => masaDurumu(m) === 'oyun' && [m.kurucu, m.katilim?.uye].includes(u)).map(([id]) => id);
const surenCoklu = (u) => cokluHepsi().filter(([, m]) => kmasaDurumu(m) === 'oyun' && oturanlar(m).some((x) => x.u === u));
/** Süren oyun sayısı: alt menüdeki rozet. */
export const surenSayisi = () => { const u = aktifUye()?.id; const d = coinVerisi(); return u && d.hazir ? surenIkili(u).length + surenCoklu(u).length : 0; };
/** Bu telefonda yarım kalan bot oyunları; üyelik gerekmez. */
export const surenBotMasalari = () => surenBotlar().map(([id, a]) => { const m = a.masa[id]; const r = botRakipleri(a, id); return satir(`#bot/${id}`, m.oyun, r.length ? `${r.map((x) => x.split(' ')[0]).join(', ')} (bot) ile` : `Tek başına, ${esc(ekAdi(m).toLocaleLowerCase('tr'))}`, em('Devam et', true)); });
/** Süren oyunlarım (bot oyunları dahil). hamle: {masa: hamleler} */
export function surenMasalar(u, hamle) {
  const d = coinVerisi(); const sira = (id, m) => { const o = masaOynat(id, m, hamle[id]); return o.kim[o.s.sira] === u; };
  return [...surenSirasi([...surenIkili(u).map((id) => { const m = d.masalar[id]; const benim = sira(id, m); return { sira: benim, z: m.olusturma, h: satir(`#masa/${id}`, m.oyun, `${ad(m.kurucu === u ? m.katilim.uye : m.kurucu)} ile, ${m.tur ? 'turnuva' : bahisYaz(m.bahis)}`, em(benim ? 'Sıra sende' : 'Rakipte', benim)) }; }),
    ...surenCoklu(u).map(([id, m]) => ({ sira: true, z: m.z, h: satir(`#oyun/${id}`, m.oyun, `${oturanlar(m).filter((x) => x.u !== u).map((x) => kisa(x.u)).join(', ')} ile, ${m.tur ? 'turnuva' : bahisYaz(m.bahis)}`, em('Devam et', true)) }))]).map((x) => x.h), ...surenBotMasalari()];
}
/** Kurulmuş, oyuncu bekleyen masalar; kendi masam da görünür. */
export function acikMasalar(u) {
  return [...cokluHepsi().filter(([, m]) => !m.tur && kmasaDurumu(m) === 'acik' && oturanlar(m).length).map(([id, m]) => { const l = oturanlar(m); const benim = l.some((x) => x.u === u); const dolu = l.length >= KMASA[m.oyun].en; return satir(`#oyun/${id}`, m.oyun, `${kisa(l[0].u)}${l.length > 1 ? ` ve ${l.length - 1} kişi` : ''}, ${bahisYaz(m.bahis)}, ${esc(ekAdi(m).toLocaleLowerCase('tr'))}${sureliMi(m) ? '' : ', süresiz'}`, em(benim ? 'Oturdun' : dolu ? 'Dolu' : 'Otur', !benim && !dolu)); }),
    ...ikili().filter(([, m]) => !m.tur && masaDurumu(m) === 'acik').map(([id, m]) => satir(`#masa/${id}`, m.oyun, `${ad(m.kurucu)}, ${bahisYaz(m.bahis)}, ${(SURELER.find((s) => s.sn === m.sure)?.ad ?? `Hamle başına ${m.sure} sn`).toLocaleLowerCase('tr')}`, em(m.kurucu === u ? 'Senin masan' : 'Otur', m.kurucu !== u)))];
}
/** Grubun son biten masaları, coin sonucuyla. */
export function bitenMasalar(kac = 10) {
  const { defter } = coinVerisi(); const l = [];
  for (const [id, m] of ikili()) if (m.sonuc && !m.tur) { const k = m.sonuc.kazanan; const b = k === 'berabere'; l.push({ z: m.sonuc.zaman, h: satir(`#masa/${id}`, m.oyun, b ? `${ad(m.kurucu)} ve ${ad(m.katilim.uye)} berabere` : `${ad(k)}, ${ad(k === m.kurucu ? m.katilim.uye : m.kurucu)} karşısında kazandı. ${esc(NEDEN[m.sonuc.neden] ?? '')}`, `<b>${m.bahis && defter.masa[id] ? (b ? 'İade' : `+${sayi(m.bahis)}`) : ''}</b>`) }); }
  for (const [id, m] of cokluHepsi()) if (m.sonuc && !m.tur) { const p = Object.entries(m.sonuc.pay ?? {}).sort((a, b) => b[1] - a[1]); const f = p.length ? p[0][1] - m.bahis : 0; l.push({ z: m.sonuc.z, h: satir(`#oyun/${id}`, m.oyun, f > 0 || !m.bahis ? `${f > 0 ? `${ad(p[0][0])} kazandı. ` : ''}${KNEDEN[m.sonuc.neden] ?? ''}` : 'Coinler iade edildi', `<b>${m.bahis && defter.masa[id] && f > 0 ? `+${sayi(f)}` : ''}</b>`) }); }
  return l.sort((a, b) => b.z - a.z).slice(0, kac).map((x) => x.h);
}
