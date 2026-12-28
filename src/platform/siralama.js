import { oyunSimge } from './oyun-resim.js';
import { siraSekmeleri } from './coin-sira.js';
// Garaj — sıralama sayfası: takım seçme sırası, her oyunun ilk üçü ve bütün sıralaması, kişinin her oyundaki yeri ve puanı. Üstte 3B kürsü durur.
import { onlineMumkun, dinle } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml, fotoAl } from './online.js';
import { coinDinle, coinVerisi, baglantiHatasi, simdi } from './coin.js';
import { siraOyunAdi, kursuAyir, siralamaBolumleri, ligSirasi, sayilirMi, kisiKarnesi, TEKLER, EN_AZ_OYUN, EN_AZ_KISI, LIG_PUAN } from './siralama-mantik.js';
import { sonuclariGonder } from './sonuc-kayit.js';
import { haftaNo, haftaBolumleri, altinlar, haftaOdulu, kalanYazi, HAFTA_ODUL, ILK_HAFTA } from './hafta-mantik.js';
import { simge3, simgeCanlandir } from './simge-uc.js';
import { sahneBagla } from '../parti/bagla.js';
import { KURSU } from '../parti/kursu-uc.js';
import { sureYazi } from '../oyunlar/atari/kacak-yaris.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); const say = (n) => n.toLocaleString('tr-TR');
/** Ölçütün değerini yazar. */
export const degerYaz = (v, bicim) => ({ yuzde: `%${v}`, seri: `${say(v)} üst üste`, oyun: `${say(v)} oyun`, ucus: `${say(v)} uçuş`, kupa: `${say(v)} kupa`, gun: `${say(v)} gün`, coin: `${say(v)} coin`, net: `${v > 0 ? '+' : v < 0 ? '−' : ''}${say(Math.abs(v))}`, carpan: `${v.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}x`, sure: bicim === 'sure' ? sureYazi(v) : '', puan: `${say(v)} puan`, gol: `${say(v)} gol`, raund: `${say(v)} raund` })[bicim] ?? say(v);
const TUR = [['oda', 'Birlikte, online'], ['salon', 'Masa oyunları'], ['ucus', 'Uçuşlar'], ['tek', 'Tek başına']]; const UC = { kacak: 'kacaklastik' };
const simge = (b) => (b.tur === 'salon' ? oyunSimge(b.id) : simge3(b.tur === 'genel' ? 'siralama' : UC[b.id] ?? b.id));
const madalyaYazi = (x) => [['altın', x.altin], ['gümüş', x.gumus], ['bronz', x.bronz]].filter(([, n]) => n).map(([a, n]) => `${n} ${a}`).join(', ');
const pul = (sira) => `<i class="sr-pul${sira <= 3 ? ` m${sira}` : ''}">${sira}</i>`;

let donem = 'hafta'; // 'hafta' ya da 'hepsi'; sayfalar arasında gezerken seçim kalır
/** p: boş (ana görünüm), oyun kimliği ya da "kisi-<üye>". */
export function siralamaSayfasi(kok, p) {
  let kapandi = false; let olcutId = null; let tumu = false; const kapat = []; const ek = { skor: {}, tekil: {}, sonuc: {}, haftalik: {} }; const haftalar = new Set(); const gelen = new Set(); let baglanan = null; let bolumler = []; let bekleyen = 0; let son = ''; let sonKursu = ''; let kapatSimge = null;
  const kisi = p?.startsWith('kisi-') ? decodeURIComponent(p.slice(5)) : null; const bolumId = p && !kisi ? p : null; const GEREKEN = TEKLER.length + 2;
  kok.innerHTML = `<div class="on-sayfa sr-sayfa"><div class="oyunust"><a class="kucuk geri" href="${p ? '#siralama' : '#grup'}">← ${p ? 'Sıralama' : 'Grup'}</a><h2>Sıralama</h2></div>${p ? '' : siraSekmeleri('')}<div class="sr-donem" role="group" aria-label="Dönem"><button type="button" data-donem="hafta">Bu hafta</button><button type="button" data-donem="hepsi">Tüm zamanlar</button></div><div class="sr-ic"></div></div>`;
  const ic = kok.querySelector('.sr-ic'); const baslik = kok.querySelector('h2'); const uc = sahneBagla(kok.firstElementChild, ic, KURSU, (id) => { if (!kisi) location.hash = `#siralama/kisi-${encodeURIComponent(id)}`; }, { foto: fotoAl }); const yer = kok.querySelector('.p3'); if (yer) yer.hidden = true; const kursuAd = document.createElement('h3'); kursuAd.className = 'bolum'; kursuAd.textContent = 'Oyun puanı'; kursuAd.hidden = true; if (!p) (yer ?? ic).before(kursuAd);
  const ad = (u) => coinVerisi().uyeler[u]?.ad ?? u; const av = (u) => avatarHtml(u, ad(u)); const renk = (u) => Math.max(0, Object.keys(coinVerisi().uyeler).sort().indexOf(u));
  const yaz = (h) => { if (h === son) return; son = h; ic.innerHTML = h; kapatSimge?.(); kapatSimge = simgeCanlandir(ic); };
  const kursu = (l) => { if (!yer) return; yer.hidden = !l.length; if (!l.length) return; const ben = aktifUye()?.id; const k = JSON.stringify([l, ben]); if (k === sonKursu) return; sonKursu = k; uc.goster({ boy: 'kurulum', no: k, ben, kisi: l.slice(0, 3).map((x) => ({ id: x.u, i: renk(x.u), ad: ad(x.u), deger: x.y, sira: x.sira })) }); };
  const satir = (x, y, ben, alt = '') => `<li${x.u === ben ? ' class="ben" aria-current="true"' : ''}>${pul(x.sira)}<a class="stt-kisi" href="#siralama/kisi-${encodeURIComponent(x.u)}">${av(x.u)}<span class="id-kim">${esc(ad(x.u))}${x.u === ben ? ' (sen)' : ''}${alt ? `<small>${alt}</small>` : ''}</span></a>${y}</li>`;
  const ilkUc = (b) => { const o = b.olcutler[0]; const enCok = b.tur === 'genel' && o.id === 'galibiyet'; return `<a class="sr-oyun" href="#siralama/${b.id}">${simge(b)}<div><b>${enCok ? 'En çok galibiyet' : esc(b.ad)}</b><small>${enCok ? 'Kazanılan maç sayısı' : esc(o.ad)}</small><ol>${o.liste.slice(0, 3).map((x) => `<li>${pul(x.sira)}<span>${esc(ad(x.u))}</span><em>${degerYaz(x.v, o.bicim)}</em></li>`).join('')}</ol></div></a>`; };

  const bas = () => donem === 'hafta'; const coinYazi = (n) => `${say(n * HAFTA_ODUL)} coin`;
  /** Biten haftanın altınları: coini yatanlar hediye kaydından, yatmadıysa hesaptan. */
  function gecenHafta(ben) {
    const d = coinVerisi(); const h = haftaNo(simdi()) - 1; if (h < ILK_HAFTA) return ''; const odenen = Object.entries(d.hediye).map(([id, x]) => ({ ...haftaOdulu(id), u: x.u })).filter((x) => x.h === h); const l = odenen.length ? odenen : altinlar(haftaBolumleri({ ...d, ...ek }, h)); if (!l.length) return '';
    const kim = {}; for (const x of l) (kim[x.u] ??= []).push(siraOyunAdi(x.oyun)); const sirali = Object.entries(kim).filter(([u]) => d.uyeler[u]).sort((a, b) => b[1].length - a[1].length || ad(a[0]).localeCompare(ad(b[0]), 'tr'));
    return `<h3 class="bolum">Geçen haftanın altınları</h3><section class="kart"><ol class="id-tablo sr-tablo">${sirali.map(([u, o]) => satir({ u, sira: 1 }, `<b>+${coinYazi(o.length)}</b>`, ben, esc(o.join(', '))).replace('m1">1<', `m1">${o.length}<`)).join('')}</ol>${odenen.length ? '' : '<p class="not">Coinler yönetici Garaj’ı açınca hesaplara geçer.</p>'}</section>`;
  }
  function anaGorunum(ben) {
    const m = ligSirasi(bolumler, bolumler.length ? Object.keys(coinVerisi().uyeler) : []); const genel = bolumler.find((b) => b.tur === 'genel'); const { kursu: ust, liste, puansiz } = kursuAyir(m, !!yer); kursu(ust.map((x) => ({ u: x.u, sira: x.sira, y: degerYaz(x.puan, 'puan') })));
    kursuAd.hidden = !m.length; const alt = [...liste, ...(tumu ? puansiz : [])]; const kural = `<details class="sr-kural"><summary>Nasıl hesaplanır?</summary><p>${bas() ? `Yalnız bu haftanın oyunları sayılır; pazartesi 00.00’da sıralama sıfırlanır. Oyunun birincisi altın alır, birincilik paylaşılırsa hepsi alır. ` : ''}Her oyunun ilk ${LIG_PUAN.length} kişisi puan alır: ${LIG_PUAN.join(', ')}. En az ${EN_AZ_KISI} kişinin oynadığı oyunlar sayılır. Uçuşlar ve botlara karşı oyunlar sayılmaz. Puan eşitse birinciliği, sonra galibiyeti, en son oyunu çok olan öne geçer.${bas() ? '' : ' Garaj Ligi’nde takımlar da bu sırayla seçilir.'}</p></details>`;
    const altYazi = (x) => `${madalyaYazi(x)}${bas() && x.altin ? ` · ${coinYazi(x.altin)}` : ''}`;
    yaz(`${bas() ? `<section class="sr-odul">${simge3('siralama')}<div><b>Her altın ${say(HAFTA_ODUL)} coin</b><p>Haftanın sonunda birinci olduğun her oyun için coin kazanırsın. Sıfırlanmasına ${kalanYazi(simdi())} var.</p></div></section>` : ''}${m.length ? `<section class="kart sr-genel">${alt.length ? `<ol class="id-tablo sr-tablo">${alt.map((x) => satir(x, `<b>${degerYaz(x.puan, 'puan')}</b>`, ben, altYazi(x))).join('')}</ol>` : ''}${puansiz.length && !tumu ? `<button type="button" class="kucuk oy-hepsi" data-tumu>Puanı olmayan ${puansiz.length} kişiyi göster</button>` : ''}${kural}</section>` : `<section class="kart"><p>${bas() ? 'Bu hafta henüz oyun bitmedi. İlk altını sen kap.' : 'Henüz sıralanacak oyun yok. İlk biten oyunla tablo açılır.'}</p></section>`}${bas() ? gecenHafta(ben) : ''}
      ${genel ? `<h3 class="bolum">Bütün oyunlar birlikte</h3><div class="sr-oyunlar">${ilkUc(genel)}</div>` : ''}
      ${TUR.map(([t, y]) => { const l = bolumler.filter((b) => b.tur === t); return l.length ? `<h3 class="bolum">${y}</h3><div class="sr-oyunlar">${l.map(ilkUc).join('')}</div>` : ''; }).join('')}
`);
  }
  function oyunGorunumu(ben) {
    const b = bolumler.find((x) => x.id === bolumId); if (!b) { kursu([]); yaz(`<section class="kart"><p>${bas() ? 'Bu oyun bu hafta henüz oynanmadı.' : 'Bu oyunda henüz kayıt yok. İlk biten oyunla sıralama açılır.'}</p></section>`); return; }
    const o = b.olcutler.find((x) => x.id === olcutId) ?? b.olcutler[0]; baslik.textContent = b.ad; kursu(o.liste.slice(0, 3).map((x) => ({ u: x.u, sira: x.sira, y: degerYaz(x.v, o.bicim) }))); const not = o.id === 'yuzde' ? `En az ${b.tur === 'genel' ? 5 : EN_AZ_OYUN} sonuçlu oyunu olanlar sıralanır.` : o.id === 'ortalama' ? `En az ${EN_AZ_OYUN} oyunu olanlar sıralanır.` : '';
    const lig = b.tur === 'genel' ? '' : bas() ? (b.tur === 'ucus' ? 'Altın ödülü yok: uçuşlar şansa dayanır.' : o !== b.olcutler[0] ? `Altın “${b.olcutler[0].ad}” sırasından verilir.` : sayilirMi(b) ? `Hafta sonunda birinci olan ${say(HAFTA_ODUL)} coin alır.` : `Altın için bu hafta en az ${EN_AZ_KISI} kişinin oynaması ve bir kazananın olması gerekir.`) : b.tur === 'ucus' ? 'Takım seçme puanına sayılmaz: uçuşlar şansa dayanır.' : o !== b.olcutler[0] ? `Takım seçme puanı “${b.olcutler[0].ad}” sırasından gelir.` : sayilirMi(b) ? 'İlk 10 kişi bu sıradan takım seçme puanı alır.' : `Takım seçme puanı için en az ${EN_AZ_KISI} kişinin oynaması ve bir kazananın olması gerekir.`;
    yaz(`<div class="sr-olcut" role="group" aria-label="Neye göre sıralansın">${b.olcutler.map((x) => `<button type="button" data-olcut="${x.id}" aria-pressed="${x === o}">${esc(x.ad)}</button>`).join('')}</div>
      <section class="kart"><ol class="id-tablo sr-tablo">${o.liste.slice(yer && o.liste.length > 3 ? 3 : 0).map((x) => satir(x, `<b>${degerYaz(x.v, o.bicim)}</b>`, ben)).join('')}</ol>${not || lig ? `<p class="not">${[not, lig].filter(Boolean).join(' ')}</p>` : ''}</section>`);
    const s = ic.querySelector('.sr-olcut [aria-pressed="true"]'); if (s) s.parentElement.scrollLeft = s.offsetLeft - s.parentElement.clientWidth / 2 + s.offsetWidth / 2;
  }
  function kisiGorunumu(ben) {
    if (!coinVerisi().uyeler[kisi]) { kursu([]); yaz('<section class="kart"><p>Böyle bir üye yok.</p></section>'); return; }
    const l = kisiKarnesi(bolumler, kisi); const m = ligSirasi(bolumler, Object.keys(coinVerisi().uyeler)).find((x) => x.u === kisi && x.puan); baslik.textContent = ad(kisi); kursu(m ? [{ u: kisi, sira: m.sira, y: degerYaz(m.puan, 'puan') }] : []); const g = bolumler.find((b) => b.tur === 'genel');
    const genel = (g?.olcutler ?? []).flatMap((o) => { const x = o.liste.find((y) => y.u === kisi); return x ? [`<div>${pul(x.sira)}<span class="id-kim">${esc(o.ad)}</span><b>${degerYaz(x.v, o.bicim)}</b></div>`] : []; }).join('');
    yaz(`${m ? `<p class="sr-ozet">${bas() ? 'Bu hafta' : 'Takım seçerken'} <b>${m.sira}.</b> sırada: ${degerYaz(m.puan, 'puan')}${madalyaYazi(m) ? `, ${madalyaYazi(m)}` : ''}.</p>` : `<p class="sr-ozet">${bas() ? 'Bu hafta henüz puan yok.' : kisi === ben ? 'Henüz takım seçme puanın yok.' : 'Henüz takım seçme puanı yok.'}</p>`}
      ${l.length ? `<h3 class="bolum">Oyun oyun yeri</h3><section class="kart stt-oyun sr-karne">${l.map((x) => `<a href="#siralama/${x.id}">${pul(x.sira)}<span class="id-kim">${esc(x.ad)}<small>${esc(x.olcut)}, ${x.kisi} kişide ${x.sira}.${x.puan ? `, ${bas() ? '' : 'takım seçmede '}${x.puan} puan` : ''}</small></span><b>${degerYaz(x.v, x.bicim)}</b></a>`).join('')}</section>` : ''}${genel ? `<h3 class="bolum">Bütün oyunlar birlikte</h3><section class="kart stt-oyun sr-karne">${genel}</section>` : ''}`);
  }
  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); const kart = (h) => { if (yer) yer.hidden = true; sonKursu = ''; yaz(h); };
    if (!onlineMumkun()) { kart('<section class="kart"><p>Sıralama yalnızca Garaj sitesinde çalışır.</p></section>'); return; } if (!u) { kart('<section class="kart"><p>Sıralamayı görmek için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; }
    if (d.hata || d.salonHata || d.kasaHata) { kart(baglantiHatasi('Sıralama açılamadı')); return; } if (!d.hazir || gelen.size < GEREKEN) { if (!son) kart('<section class="kart on-bekle"><span class="donen"></span><p>Bütün oyunlar sayılıyor…</p></section>'); return; }
    const h = haftaNo(simdi()); haftaBagla(h); for (const x of kok.querySelectorAll('[data-donem]')) x.setAttribute('aria-pressed', String(x.dataset.donem === donem)); bolumler = bas() ? haftaBolumleri({ ...d, ...ek, simdi: simdi() }, h) : siralamaBolumleri({ ...d, ...ek, simdi: simdi() }); if (kisi) kisiGorunumu(u.id); else if (bolumId) oyunGorunumu(u.id); else anaGorunum(u.id);
  }
  // Peş peşe gelen kayıtlar tek çizimde toplanır
  const iste = () => { if (!bekleyen && !kapandi) bekleyen = setTimeout(() => { bekleyen = 0; ciz(); }, son ? 250 : 30); };
  const al = (yol, koy) => { const tamam = () => { gelen.add(yol); iste(); }; dinle(yol, (v) => { koy(v ?? {}); tamam(); }, tamam).then((k) => { if (kapandi) k(); else kapat.push(k); }).catch(tamam); };
  /** Bu haftanın ve geçen haftanın tek kişilik puanları; sayfa açıkken hafta değişirse yenisi de dinlenir. */
  function haftaBagla(h) { for (const x of [h, h - 1]) if (x >= ILK_HAFTA && !haftalar.has(x)) { haftalar.add(x); al(`haftalik/${x}`, (v) => { ek.haftalik = { ...ek.haftalik, [x]: v }; }); } }
  function bagla() {
    const u = aktifUye()?.id ?? null; iste(); if (!u || !onlineMumkun() || baglanan === u) return; baglanan = u; sonuclariGonder();
    for (const [, yol] of TEKLER) al(`skor/${yol}`, (v) => { ek.skor[yol] = v; }); al('tekil', (v) => { ek.tekil = v; }); al('oyunsonu', (v) => { ek.sonuc = v; });
  }
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', `#siralama${p ? `/${p}` : ''}`); return; } const dn = e.target.closest('[data-donem]'); if (dn) { donem = dn.dataset.donem; olcutId = null; ciz(); return; } if (e.target.closest('[data-tumu]')) { tumu = true; ciz(); return; } const b = e.target.closest('[data-olcut]'); if (b) { olcutId = b.dataset.olcut; ciz(); } });
  kapat.push(coinDinle(iste), uyeDinle(bagla)); bagla();
  return () => { kapandi = true; clearTimeout(bekleyen); kapatSimge?.(); uc?.kapat(); kapat.forEach((f) => f()); };
}
