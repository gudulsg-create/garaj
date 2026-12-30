// Garaj — coin dökümü: coin nereden geldi, masa sonuçları hamlelerle uyuşuyor mu? Üye kendininkini, yönetici herkesinkini açar.
import { haftaOdulu } from './hafta-mantik.js';
import { geriHedefi } from './gezinti.js';
import { onlineMumkun, oku } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, simdi, baglantiHatasi } from './coin.js';
import { defter, BASLANGIC, ligOdulu } from './coin-mantik.js';
import { TUR, oyunAdi, kaynaklar, enBuyukler, masaKontrol, kmasaKontrol, kmasaKazananlar, botKontrol, kuponKontrol, rakipler, uyeMasalari } from './denetim-mantik.js';
import { oturanlar, KMASA } from '../masa/kmasa-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n) => n.toLocaleString('tr-TR'); const isaretli = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${sayi(Math.abs(n))}`;
const zaman = (z) => new Date(z).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
const EN_COK_MASA = 80;

async function masayiDenetle({ id, m, iki }, olmasi) {
  if (iki) return masaKontrol(id, m, await oku(`hamleler/${id}`)); const [h, acik] = await Promise.all([oku(`khamle/${id}`), KMASA[m.oyun].kartsiz ? null : oku(`acik/${id}`)]); const deste = {};
  if (!KMASA[m.oyun].kartsiz) for (let el = 1; el < 200; el++) { const z = await oku(`kart/${id}/${el}/z`); if (!z) break; deste[el] = z; } // her dağıtımın saati; biri eksik kalırsa hamleler yanlışlıkla kural dışı görünür
  const r = kmasaKontrol(id, m, h, acik, deste); if (r === 'farkli') olmasi[id] = kmasaKazananlar(id, m, h, acik, deste); return r;
}

export function dokumSayfasi(kok, param) {
  let kapandi = false; let hepsi = false; const masa = {}; const olmasi = {}; let suruyor = false; let bitti = false;
  const cerceve = (ic) => `<div class="on-sayfa dk-sayfa"><div class="oyunust"><a class="kucuk geri" href="${geriHedefi('#gunluk')}">← Geri</a><h2>Sevap Coin dökümü</h2></div>${ic}</div>`;
  const kimin = () => { const u = aktifUye(); const d = coinVerisi(); return param && param !== u?.id && d.uyeler[u?.id]?.yonetici && d.uyeler[param] ? param : u?.id; };
  async function denetle(l) {
    if (suruyor || bitti) return; suruyor = true; for (const x of l.slice(0, EN_COK_MASA)) { if (kapandi) return; if (masa[x.id]) continue; try { masa[x.id] = await masayiDenetle(x, olmasi); } catch { masa[x.id] = 'eksik'; } } suruyor = false; bitti = true; ciz();
  }
  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Sevap Coin dökümü yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('<section class="kart"><p>Dökümünü görmek için giriş yap.</p><a class="dugme ana" href="#giris">Giriş yap</a></section>'); return; } if (d.hata || d.salonHata || d.kasaHata) { kok.innerHTML = cerceve(baglantiHatasi('Döküm açılamadı')); return; } if (!d.hazir) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Hareketler toplanıyor…</p></section>'); return; }
    const k = kimin(); const D = defter({ ...d, simdi: simdi(), dokum: k }); const ad = (x) => esc(d.uyeler[x]?.ad ?? x); const kisa = (x) => ad(x).split(' ')[0]; const c = D.uye(k); const kay = kaynaklar(D.satir); const l = uyeMasalari(k, d.masalar, d.kmasalar, D.masa); denetle(l); const net = kay.reduce((t, x) => t + x.net, 0);
    const kimle = ({ m, iki }) => (iki ? [m.kurucu, m.katilim.uye] : oturanlar(m).map((x) => x.u)).filter((x) => x !== k).map(kisa).join(', ');
    const masasi = (id) => (d.masalar[id] ? { m: d.masalar[id], iki: true } : d.kmasalar[id] ? { m: d.kmasalar[id], iki: false } : null);
    const anlat = (x) => (x.t === 'masa' && masasi(x.id) ? `${oyunAdi(masasi(x.id).m.oyun)}, ${kimle(masasi(x.id))} karşısında` : x.t === 'hediye' ? `${kisa(d.hediye[x.id]?.v)} verdi` : x.t === 'lig' && ligOdulu(x.id) ? (ligOdulu(x.id) === 'mac' ? 'Garaj Ligi maç ödülü' : 'Garaj Ligi sezon ödülü') : x.t === 'bot' ? `${oyunAdi(d.bot?.[k]?.[x.id]?.o)}, botlara karşı` : x.t === 'iddaa' ? 'İddaa kuponu' : x.t === 'borc' && d.borc[x.id] ? `Borç, ${kisa(d.borc[x.id].a === k ? d.borc[x.id].v : d.borc[x.id].a)}` : TUR[x.t]);
    const kupon = Object.values(D.kupon).flatMap((h) => h[k] ?? []); const bk = botKontrol(d.bot?.[k]); const kk = kuponKontrol(kupon); const rk = rakipler(k, d.masalar, d.kmasalar, D.masa); const farkli = l.filter((x) => masa[x.id] === 'farkli'); const eksik = l.filter((x) => masa[x.id] === 'eksik').length; const tamam = l.filter((x) => masa[x.id] === 'tamam').length; const gec = kupon.filter((x) => x.durum === 'gecersiz').length; const suphe = rk.filter((x) => x.hizli >= 3 || (x.oyun >= 6 && x.kazandi / x.oyun >= 0.9)); const kasa = kay.filter((x) => ['slot', 'rulet', 'bj', 'irtifa', 'ucus'].includes(x.t)); const kz = kasa.reduce((t, x) => t + x.net, 0);
    const sonuc = [];
    sonuc.push(!l.length ? ['iyi', 'Coinli masa yok', 'Arkadaşlarla biten coinli oyunu bulunmuyor.'] : !bitti ? ['bekle', 'Masalar baştan oynatılıyor', `${Object.keys(masa).length} / ${Math.min(l.length, EN_COK_MASA)} masa`] : farkli.length ? ['kotu', `${farkli.length} masanın sonucu hamlelerle uyuşmuyor`, farkli.slice(0, 6).map((x) => `${zaman(x.z)}, ${oyunAdi(x.m.oyun)}, ${kimle(x)} ile, ${sayi(x.m.bahis)} coin, sonucu ${kisa(x.m.sonuc.yazan)} telefonu yazmış${olmasi[x.id]?.length ? `, hamlelere göre kazanan ${olmasi[x.id].map(kisa).join(', ')} olmalıydı` : ''}`).join('. ') + '. Zar ve Antep Turu masalarında bu, 4.6.0 öncesindeki bir telefon hatasından da olabilir; tek başına hile demek değildir.'] : ['iyi', 'Masa sonuçları hamlelerle uyuşuyor', `${tamam} masa baştan oynatıldı.${eksik ? ` ${eksik} masanın kartları eksik olduğu için kontrol edilemedi.` : ''}`]);
    if (suphe.length) sonuc.push(['bak', 'Hep aynı kişiden kazanılmış', suphe.map((x) => `${kisa(x.r)}: ${x.oyun} oyunun ${x.kazandi} tanesi, ${isaretli(x.net)} coin${x.hizli ? `, ${x.hizli} tanesi bir dakika dolmadan bitmiş` : ''}`).join('. ') + '. Bilerek yenilme olabilir, iyi oyunculuk da olabilir.']);
    if (bk.oyun) sonuc.push(bk.kisa.length || bk.tuhaf.length ? ['bak', 'Botlu oyunlarda incelenecek kayıt var', `${bk.kisa.length ? `${bk.kisa.length} oyun olağandan çok kısa sürede kazanılmış (${bk.kisa.slice(0, 4).map((x) => `${oyunAdi(x.o)} ${Math.round((x.s.z - x.z) / 1000)} saniye`).join(', ')}). ` : ''}${bk.tuhaf.length ? `${bk.tuhaf.length} oyunun ödemesi kurala uymuyor.` : ''}`] : ['iyi', 'Botlu oyunlarda göze çarpan bir şey yok', `${bk.oyun} oyunun ${bk.kazandi} tanesini kazanmış, şansa kalsa yaklaşık ${Math.round(bk.beklenen)} olurdu. Bu sonucu telefon yazdığı için kesin kanıt yoktur.`]);
    if (kupon.length) sonuc.push(kk.length ? ['bak', `${kk.length} kuponun oranı şu anki orandan yüksek`, 'Oran kupondan sonra düşmüş olabilir. En çok dörtte bir fazlası kabul edilir.'] : ['iyi', 'Kuponlar kurala uygun', `${kupon.length} kupon. ${gec ? `${gec} tanesi geçersiz sayıldı, coin kazandırmadı. ` : ''}Maç başladıktan sonra yapılan kupon zaten sayılmaz.`]);
    if (kasa.length) sonuc.push(['iyi', 'Geçmiş kasa hareketleri', `Sonuçlar sunucu saatinden hesaplanır. Bu oyunlardan toplam ${isaretli(kz)} coin.`]);
    const hd = kay.find((x) => x.t === 'hediye'); if (hd) sonuc.push(['iyi', 'Yönetici coin vermiş', `${Object.entries(d.hediye).filter(([id, h]) => h.u === k && !ligOdulu(id) && !haftaOdulu(id)).map(([, h]) => h).sort((a, b) => b.z - a.z).map((h) => `${zaman(h.z)}, ${kisa(h.v)} ${sayi(h.n)} coin verdi`).join('. ')}.`]);
    const hareket = [...D.satir].reverse(); const kotu = sonuc.some((x) => x[0] === 'kotu'); const bak = sonuc.some((x) => x[0] === 'bak');
    kok.innerHTML = cerceve(`<section class="stt-ozet">${avatarHtml(k, d.uyeler[k]?.ad ?? '?')}<div><b>${ad(k)}</b><span>${sayi(BASLANGIC)} coinle başladı, ${isaretli(net)}</span></div><strong>${sayi(c.bakiye)}<small>coin</small></strong></section>
      <p class="dk-karar ${kotu ? 'dk-kotu' : bak ? 'dk-bak' : bitti || !l.length ? 'dk-iyi' : ''}" role="status">${!bitti && l.length ? 'Kontrol sürüyor…' : kotu ? 'Uyuşmayan kayıt var, aşağıda yazıyor.' : bak ? 'Kesin bir hile izi yok, ama bakılacak yer var.' : 'Kayıtlarda hile izi bulunmadı.'}</p>
      <h3 class="bolum">Sevap Coin nereden geldi?</h3><section class="kart"><table class="dk-tablo"><thead><tr><th scope="col">Kaynak</th><th scope="col">Gelen</th><th scope="col">Giden</th><th scope="col">Kalan</th></tr></thead><tbody>${kay.map((x) => `<tr><th scope="row">${TUR[x.t]}<small>${sayi(x.adet)} ${x.t === 'gunluk' ? 'gün' : x.t === 'iddaa' ? 'kupon' : x.t === 'hediye' || x.t === 'hafta' || x.t === 'cark' || x.t === 'gece' || x.t === 'yilbasi' || x.t === 'duzeltme' || x.t === 'borc' || x.t === 'odul' ? 'kez' : x.t === 'turnuva' ? 'kayıt' : 'oyun'}</small></th><td>${sayi(x.gir)}</td><td>${sayi(x.cik)}</td><td class="${x.net > 0 ? 'arti' : x.net < 0 ? 'eksi' : ''}">${isaretli(x.net)}</td></tr>`).join('')}</tbody></table></section>
      <h3 class="bolum">Kontroller</h3><section class="kart dk-kontrol">${sonuc.map(([t, b, m]) => `<div class="dk-${t}"><b>${b}</b><p>${m}</p></div>`).join('')}</section>
      ${enBuyukler(D.satir).length ? `<h3 class="bolum">En çok kazandıranlar</h3><section class="kart dk-liste">${enBuyukler(D.satir).map((x) => `<div><span>${anlat(x)}<small>${zaman(x.z)}</small></span><b>+${sayi(x.net)}</b></div>`).join('')}</section>` : ''}
      ${hareket.length ? `<h3 class="bolum">Son hareketler</h3><section class="kart dk-liste">${hareket.slice(0, hepsi ? 300 : 15).map((x) => `<div><span>${anlat(x)}<small>${zaman(x.z)}, sonra ${sayi(x.b)} coin</small></span><b class="${x.n < 0 ? 'eksi' : ''}">${isaretli(x.n)}</b></div>`).join('')}${!hepsi && hareket.length > 15 ? '<button data-hepsi>Daha fazlasını göster</button>' : ''}</section>` : ''}
      <p class="not">Bu dökümü yalnız ${k === u.id ? 'sen ve yönetici' : `${kisa(k)} ve yönetici`} görür. Kontroller kayıtlara bakar; iki arkadaşın bilerek yenilip yenilmediğini kesin söyleyemez.</p>`);
  }
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-hepsi]')) { hepsi = true; ciz(); } });
  const k = [coinDinle(() => { if (bitti) { const d = coinVerisi(); const l = uyeMasalari(kimin(), d.masalar, d.kmasalar, d.defter.masa); if (l.slice(0, EN_COK_MASA).some((x) => !masa[x.id])) bitti = false; } ciz(); }), uyeDinle(ciz)]; return () => { kapandi = true; k.forEach((f) => f()); };
}
