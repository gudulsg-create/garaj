// Garaj — sıralama sayfası: madalya tablosu, her oyunun ilk üçü ve bütün sıralaması, kişinin her oyundaki yeri. Üstte 3B kürsü durur.
import { onlineMumkun, dinle } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml, fotoAl } from './online.js';
import { coinDinle, coinVerisi, baglantiHatasi, simdi } from './coin.js';
import { siralamaBolumleri, madalyalar, kisiKarnesi, TEKLER, EN_AZ_OYUN } from './siralama-mantik.js';
import { sonuclariGonder } from './sonuc-kayit.js';
import { simge3, simgeCanlandir } from './simge-uc.js';
import { SIMGE } from '../masa/tahta.js';
import { K_SIMGE } from './kmasa-ekran.js';
import { sahneBagla } from '../parti/bagla.js';
import { KURSU } from '../parti/kursu-uc.js';
import { sureYazi } from '../oyunlar/atari/kacak-yaris.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); const say = (n) => n.toLocaleString('tr-TR');
/** Ölçütün değerini yazar. */
export const degerYaz = (v, bicim) => ({ yuzde: `%${v}`, seri: `${say(v)} üst üste`, oyun: `${say(v)} oyun`, ucus: `${say(v)} uçuş`, kupa: `${say(v)} kupa`, gun: `${say(v)} gün`, coin: `${say(v)} coin`, net: `${v > 0 ? '+' : v < 0 ? '−' : ''}${say(Math.abs(v))}`, carpan: `${v.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}x`, sure: bicim === 'sure' ? sureYazi(v) : '', puan: `${say(v)} puan`, gol: `${say(v)} gol`, raund: `${say(v)} raund` })[bicim] ?? say(v);
const TUR = [['oda', 'Birlikte, online'], ['salon', 'Salon oyunları'], ['ucus', 'Uçuşlar'], ['tek', 'Tek başına']]; const UC = { kacak: 'kacaklastik' };
const simge = (b) => (b.tur === 'salon' ? `<span class="sl-simge">${{ ...SIMGE, ...K_SIMGE }[b.id] ?? ''}</span>` : simge3(b.tur === 'genel' ? 'siralama' : UC[b.id] ?? b.id));
const madalyaYazi = (x) => [['altın', x.altin], ['gümüş', x.gumus], ['bronz', x.bronz]].filter(([, n]) => n).map(([a, n]) => `${n} ${a}`).join(', ');
const pul = (sira) => `<i class="sr-pul${sira <= 3 ? ` m${sira}` : ''}">${sira}</i>`;

/** p: boş (ana görünüm), oyun kimliği ya da "kisi-<üye>". */
export function siralamaSayfasi(kok, p) {
  let kapandi = false; let olcutId = null; const kapat = []; const ek = { skor: {}, tekil: {}, sonuc: {} }; const gelen = new Set(); let baglanan = null; let bolumler = []; let bekleyen = 0; let son = ''; let sonKursu = ''; let kapatSimge = null;
  const kisi = p?.startsWith('kisi-') ? decodeURIComponent(p.slice(5)) : null; const bolumId = p && !kisi ? p : null; const GEREKEN = TEKLER.length + 2;
  kok.innerHTML = `<div class="on-sayfa sr-sayfa"><div class="oyunust"><a class="kucuk geri" href="${p ? '#siralama' : '#'}">← ${p ? 'Sıralama' : 'Garaj'}</a><h2>Sıralama</h2></div><div class="sr-ic"></div></div>`;
  const ic = kok.querySelector('.sr-ic'); const baslik = kok.querySelector('h2'); const uc = sahneBagla(kok.firstElementChild, ic, KURSU, (id) => { if (!kisi) location.hash = `#siralama/kisi-${encodeURIComponent(id)}`; }, { foto: fotoAl }); const yer = kok.querySelector('.p3'); if (yer) yer.hidden = true;
  const ad = (u) => coinVerisi().uyeler[u]?.ad ?? u; const av = (u) => avatarHtml(u, ad(u)); const renk = (u) => Math.max(0, Object.keys(coinVerisi().uyeler).sort().indexOf(u));
  const yaz = (h) => { if (h === son) return; son = h; ic.innerHTML = h; kapatSimge?.(); kapatSimge = simgeCanlandir(ic); };
  const kursu = (l) => { if (!yer) return; yer.hidden = !l.length; if (!l.length) return; const ben = aktifUye()?.id; const k = JSON.stringify([l, ben]); if (k === sonKursu) return; sonKursu = k; uc.goster({ boy: 'kurulum', no: k, ben, kisi: l.slice(0, 3).map((x) => ({ id: x.u, i: renk(x.u), ad: ad(x.u), deger: x.y, sira: x.sira })) }); };
  const satir = (x, y, ben) => `<li${x.u === ben ? ' class="ben" aria-current="true"' : ''}>${pul(x.sira)}<a class="stt-kisi" href="#siralama/kisi-${encodeURIComponent(x.u)}">${av(x.u)}<span class="id-kim">${esc(ad(x.u))}${x.u === ben ? ' (sen)' : ''}</span></a>${y}</li>`;
  const ilkUc = (b) => { const o = b.olcutler[0]; return `<a class="sr-oyun" href="#siralama/${b.id}">${simge(b)}<div><b>${esc(b.ad)}</b><small>${esc(o.ad)}</small><ol>${o.liste.slice(0, 3).map((x) => `<li>${pul(x.sira)}<span>${esc(ad(x.u))}</span><em>${degerYaz(x.v, o.bicim)}</em></li>`).join('')}</ol></div></a>`; };

  function anaGorunum(ben) {
    const m = madalyalar(bolumler, bolumler.length ? Object.keys(coinVerisi().uyeler) : []); const genel = bolumler.find((b) => b.tur === 'genel'); kursu(m.filter((x) => x.sira <= 3 && madalyaYazi(x)).slice(0, 3).map((x) => ({ u: x.u, sira: x.sira, y: madalyaYazi(x) })));
    yaz(`${m.length ? `<h3 class="bolum">Madalya tablosu</h3><section class="kart"><ol class="id-tablo sr-tablo">${m.map((x) => satir(x, `<span class="sr-mad" aria-label="${madalyaYazi(x) || 'Madalya yok'}"><i class="m1">${x.altin}</i><i class="m2">${x.gumus}</i><i class="m3">${x.bronz}</i></span>`, ben)).join('')}</ol><p class="not">Her oyunun birincisi altın, ikincisi gümüş, üçüncüsü bronz alır. Önce altına bakılır; madalyalar eşitse galibiyeti, sonra oyunu çok olan öne geçer. Garaj Ligi'nde takım seçme sırası bu tablodan gelir.</p></section>` : '<section class="kart"><p>Henüz sıralanacak oyun yok. İlk biten oyunla tablo açılır.</p></section>'}
      ${genel ? `<h3 class="bolum">Bütün oyunlar birlikte</h3><div class="sr-oyunlar">${ilkUc(genel)}</div>` : ''}
      ${TUR.map(([t, y]) => { const l = bolumler.filter((b) => b.tur === t); return l.length ? `<h3 class="bolum">${y}</h3><div class="sr-oyunlar">${l.map(ilkUc).join('')}</div>` : ''; }).join('')}
      <p class="not">Bir oyuna dokun: bütün ölçütleri ve tam sıralaması açılır. Kimse kaydı silemez, tablo hep burada kalır.</p>`);
  }
  function oyunGorunumu(ben) {
    const b = bolumler.find((x) => x.id === bolumId); if (!b) { kursu([]); yaz('<section class="kart"><p>Bu oyunda henüz kayıt yok. İlk biten oyunla sıralama açılır.</p></section>'); return; }
    const o = b.olcutler.find((x) => x.id === olcutId) ?? b.olcutler[0]; baslik.textContent = b.ad; kursu(o.liste.slice(0, 3).map((x) => ({ u: x.u, sira: x.sira, y: degerYaz(x.v, o.bicim) }))); const not = o.id === 'yuzde' ? `En az ${b.tur === 'genel' ? 5 : EN_AZ_OYUN} sonuçlu oyunu olanlar sıralanır.` : o.id === 'ortalama' ? `En az ${EN_AZ_OYUN} oyunu olanlar sıralanır.` : '';
    yaz(`<div class="sr-olcut" role="group" aria-label="Neye göre sıralansın">${b.olcutler.map((x) => `<button type="button" data-olcut="${x.id}" aria-pressed="${x === o}">${esc(x.ad)}</button>`).join('')}</div>
      <section class="kart"><ol class="id-tablo sr-tablo">${o.liste.map((x) => satir(x, `<b>${degerYaz(x.v, o.bicim)}</b>`, ben)).join('')}</ol>${not ? `<p class="not">${not}</p>` : ''}</section>`);
    const s = ic.querySelector('.sr-olcut [aria-pressed="true"]'); if (s) s.parentElement.scrollLeft = s.offsetLeft - s.parentElement.clientWidth / 2 + s.offsetWidth / 2;
  }
  function kisiGorunumu(ben) {
    if (!coinVerisi().uyeler[kisi]) { kursu([]); yaz('<section class="kart"><p>Böyle bir üye yok.</p></section>'); return; }
    const l = kisiKarnesi(bolumler, kisi); const m = madalyalar(bolumler).find((x) => x.u === kisi && madalyaYazi(x)); baslik.textContent = ad(kisi); kursu(m ? [{ u: kisi, sira: m.sira, y: madalyaYazi(m) }] : []); const g = bolumler.find((b) => b.tur === 'genel');
    const genel = (g?.olcutler ?? []).flatMap((o) => { const x = o.liste.find((y) => y.u === kisi); return x ? [`<div>${pul(x.sira)}<span class="id-kim">${esc(o.ad)}</span><b>${degerYaz(x.v, o.bicim)}</b></div>`] : []; }).join('');
    yaz(`${m ? `<p class="sr-ozet">Madalya tablosunda <b>${m.sira}.</b> sırada: ${madalyaYazi(m)}.</p>` : `<p class="sr-ozet">${kisi === ben ? 'Henüz madalyan yok.' : 'Henüz madalyası yok.'}</p>`}
      ${l.length ? `<h3 class="bolum">Oyun oyun yeri</h3><section class="kart stt-oyun sr-karne">${l.map((x) => `<a href="#siralama/${x.id}">${pul(x.sira)}<span class="id-kim">${esc(x.ad)}<small>${esc(x.olcut)}, ${x.kisi} kişide ${x.sira}.</small></span><b>${degerYaz(x.v, x.bicim)}</b></a>`).join('')}</section>` : ''}${genel ? `<h3 class="bolum">Bütün oyunlar birlikte</h3><section class="kart stt-oyun sr-karne">${genel}</section>` : ''}`);
  }
  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); const kart = (h) => { if (yer) yer.hidden = true; sonKursu = ''; yaz(h); };
    if (!onlineMumkun()) { kart('<section class="kart"><p>Sıralama yalnızca Garaj sitesinde çalışır.</p></section>'); return; } if (!u) { kart('<section class="kart"><p>Sıralamayı görmek için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; }
    if (d.hata || d.salonHata || d.kasaHata) { kart(baglantiHatasi('Sıralama açılamadı')); return; } if (!d.hazir || gelen.size < GEREKEN) { if (!son) kart('<section class="kart on-bekle"><span class="donen"></span><p>Bütün oyunlar sayılıyor…</p></section>'); return; }
    bolumler = siralamaBolumleri({ ...d, ...ek, simdi: simdi() }); if (kisi) kisiGorunumu(u.id); else if (bolumId) oyunGorunumu(u.id); else anaGorunum(u.id);
  }
  // Peş peşe gelen kayıtlar tek çizimde toplanır
  const iste = () => { if (!bekleyen && !kapandi) bekleyen = setTimeout(() => { bekleyen = 0; ciz(); }, son ? 250 : 30); };
  function bagla() {
    const u = aktifUye()?.id ?? null; iste(); if (!u || !onlineMumkun() || baglanan === u) return; baglanan = u; sonuclariGonder();
    const al = (yol, koy) => { const tamam = () => { gelen.add(yol); iste(); }; dinle(yol, (v) => { koy(v ?? {}); tamam(); }, tamam).then((k) => { if (kapandi) k(); else kapat.push(k); }).catch(tamam); };
    for (const [, yol] of TEKLER) al(`skor/${yol}`, (v) => { ek.skor[yol] = v; }); al('tekil', (v) => { ek.tekil = v; }); al('oyunsonu', (v) => { ek.sonuc = v; });
  }
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', `#siralama${p ? `/${p}` : ''}`); return; } const b = e.target.closest('[data-olcut]'); if (b) { olcutId = b.dataset.olcut; ciz(); } });
  kapat.push(coinDinle(iste), uyeDinle(bagla)); bagla();
  return () => { kapandi = true; clearTimeout(bekleyen); kapatSimge?.(); uc?.kapat(); kapat.forEach((f) => f()); };
}
