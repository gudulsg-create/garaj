import { kapaliMasa } from './kapali-masa.js';
// Garaj — Oyun Salonu: coin hesabı, masa aç / katıl, süren oyunlar, coin sıralaması.
import { onlineMumkun, yaz, dinle } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, kullanilabilir, ayrilanCoin, simdi, COIN_SVG, baglantiHatasi } from './coin.js';
import { MASA_OYUNLARI, SURELER, KENDI_GECER, sureleri, NEDEN, masaDurumu, masaOynat } from '../masa/masa-mantik.js';
import { SIMGE } from '../masa/tahta.js';
import { turnuvaKutusu } from './turnuva.js';
import { misafirMasalariDinle, misafirSatiri } from './misafir.js';
import { botBaslat, surenBotlar, botRakipleri, botOdemeleri } from './bot.js';
import { botSayilari } from '../masa/bot-masa.js';
import { sonGiris, ligOdulu } from './coin-mantik.js';
import { kuralVar } from './nasil.js';
import { sohbetKur, okunmayan } from './sohbet.js';
import { OYUN_EMOJI } from './tehlike.js';
import { KMASA, KNEDEN, SUDOKU_SURE, SURESIZ, SURESIZ_OLUR, sureliMi, TOPLU, kmasaDurumu, oturanlar } from '../masa/kmasa-mantik.js';
import { K_SIMGE } from './kmasa-ekran.js';
import { ekAdi } from './kmasa.js';
import { meydandakiler, meydanGonder, meydanKur } from './davet.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n) => Math.round(n).toLocaleString('tr-TR');
const bahisYaz = (n) => (n ? `${sayi(n)} coin` : 'Coinsiz');
const sureAdi = (sn) => SURELER.find((s) => s.sn === sn)?.ad ?? `Hamle başına ${sn} sn`;
let secim = { oyun: 'yuzbir', bahis: 100, sure: 120, ek: 1, kim: 'arkadas', bot: 3, suresiz: null };
/** Tek başına oynama yalnız sudokuda var; süresi seçilmediyse tek başına süresiz, masada 30 dakikadır. */
const kimle = () => (secim.kim === 'tek' && secim.oyun !== 'sudoku' ? 'arkadas' : secim.kim); const suresizMi = () => SURESIZ_OLUR.includes(secim.oyun) && (secim.suresiz ?? kimle() === 'tek'); const topluSure = () => (suresizMi() ? SURESIZ : TOPLU[secim.oyun]);
const GRUPLAR = [['Kart', ['yuzbir', 'batak', 'pisti']], ['Masa', ['tavla', 'tombala', 'satranc', 'dama', 'sudoku']], ['Hızlı', ['penalti', 'kapak']], ['Kelime', ['lingo', 'kelimeislem']]]; const SIM = { ...SIMGE, ...K_SIMGE }; const oyunAdi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k])?.ad ?? k; let sekme = 'oyna'; let ayar = false; // ayar: oyun seçildi, masa ayarları açık

function oyunSec(k) { secim.oyun = k; if (!sureleri(k).some((s) => s.sn === secim.sure)) secim.sure = 120; const ek = KMASA[k]?.ek; if (ek && !ek.some(([x]) => x === secim.ek)) secim.ek = ek[0][0]; }

export function salonSayfasi(dis, param) {
  if (['sohbet', 'sira'].includes(param)) sekme = param; else if (param && GRUPLAR.some(([, l]) => l.includes(param))) { sekme = 'oyna'; ayar = true; oyunSec(param); if (meydandakiler(param).length) secim.kim = 'arkadas'; } else ayar = false;
  const kok = document.createElement('div'); const sohbetYeri = document.createElement('div'); sohbetYeri.className = 'sl-sohbet'; sohbetYeri.hidden = true; dis.append(kok, sohbetYeri); let kapatSohbet = null;
  let kapandi = false; let hata = ''; let mesgul = false; let misafirler = []; const hamle = {}; const izlenen = new Map();
  const cerceve = (ic) => `<div class="on-sayfa sl-sayfa"><div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>Oyun Salonu</h2></div>${ic}</div>`;
  const ad = (id) => esc(coinVerisi().uyeler[id]?.ad ?? id); const av = (id) => avatarHtml(id, coinVerisi().uyeler[id]?.ad ?? '?');

  /** Süren masalarımda sıra bende mi diye hamleleri izler. */
  function izle(ids) {
    for (const [id, k] of izlenen) if (!ids.includes(id)) { k.then((f) => f?.()); izlenen.delete(id); }
    for (const id of ids) if (!izlenen.has(id)) izlenen.set(id, dinle(`hamleler/${id}`, (v) => { hamle[id] = v ?? []; ciz(); }, () => {}).catch(() => null));
  }

  function ciz() {
    if (kapandi) return;
    const d = coinVerisi(); const u = aktifUye();
    if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Oyun Salonu yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('<section class="kart"><p>Coinlerin ve masaların profiline bağlı.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; }
    if (d.hata || d.salonHata) { kok.innerHTML = cerceve(baglantiHatasi('Salon açılamadı')); return; }
    if (!d.hazir) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Coinler sayılıyor…</p></section>'); return; }
    const c = d.defter.uye(u.id); const elde = kullanilabilir(u.id); const m = Object.entries(d.masalar).filter(([, x]) => !x.tur || (masaDurumu(x) === 'oyun' && [x.kurucu, x.katilim?.uye].includes(u.id))).sort((a, b) => b[1].olusturma - a[1].olusturma);
    const acik = m.filter(([, x]) => masaDurumu(x) === 'acik'); const suren = m.filter(([, x]) => masaDurumu(x) === 'oyun'); const benim = suren.filter(([, x]) => x.kurucu === u.id || x.katilim.uye === u.id);
    const biten = m.filter(([, x]) => x.sonuc).sort((a, b) => b[1].sonuc.zaman - a[1].sonuc.zaman).slice(0, 8); izle(benim.map(([id]) => id));
    const siraBende = (id, x) => { const o = masaOynat(id, x, hamle[id]); return o.kim[o.s.sira] === u.id; };
    const satir = (id, x, sag, alt) => `<a class="sl-masa" href="#masa/${id}"><span class="sl-simge">${SIMGE[x.oyun] ?? ''}</span><span class="id-kim">${esc(MASA_OYUNLARI[x.oyun]?.ad ?? x.oyun)}<small>${alt}</small></span>${sag}</a>`;
    const sirali = Object.keys(d.uyeler).map((id) => { const x = d.defter.uye(id); return { id, top: x.bakiye + x.oyunda }; }).sort((a, b) => b.top - a.top || ad(a.id).localeCompare(ad(b.id), 'tr'));
    const km = Object.entries(d.kmasalar).filter(([, x]) => !kapaliMasa(x.oyun)).filter(([, x]) => !x.tur || (kmasaDurumu(x) === 'oyun' && oturanlar(x).some((y) => y.u === u.id))).sort((a, b) => b[1].z - a[1].z); const kacik = km.filter(([, x]) => KMASA[x.oyun] && kmasaDurumu(x) === 'acik' && oturanlar(x).length); const ksuren = km.filter(([, x]) => kmasaDurumu(x) === 'oyun' && oturanlar(x).some((y) => y.u === u.id)); const kbiten = km.filter(([, x]) => x.sonuc);
    const ksatir = (id, x, sag, alt) => `<a class="sl-masa" href="#oyun/${id}"><span class="sl-simge">${SIM[x.oyun] ?? ''}</span><span class="id-kim">${esc(oyunAdi(x.oyun))}<small>${alt}</small></span>${sag}</a>`; const otur = (x) => oturanlar(x).some((y) => y.u === u.id);
    const kacikHtml = kacik.map(([id, x]) => ksatir(id, x, otur(x) ? '<em class="id-durum">Oturdun</em>' : oturanlar(x).length >= KMASA[x.oyun].en ? '<em class="id-durum">Dolu</em>' : '<em class="id-durum sira">Otur</em>', `${oturanlar(x).length}/${KMASA[x.oyun].en} kişi, ${bahisYaz(x.bahis)}, ${esc(ekAdi(x).toLocaleLowerCase('tr'))}${sureliMi(x) ? '' : ', süresiz'}`)).join('');
    const ksurenHtml = ksuren.map(([id, x]) => ksatir(id, x, '<em class="id-durum sira">Devam et</em>', `${oturanlar(x).filter((y) => y.u !== u.id).map((y) => ad(y.u).split(' ')[0]).join(', ')} ile, ${x.tur ? 'turnuva' : bahisYaz(x.bahis)}`)).join('');
    const kbitenHtml = kbiten.sort((a, b) => b[1].sonuc.z - a[1].sonuc.z).slice(0, 8).map(([id, x]) => { const p = Object.entries(x.sonuc.pay ?? {}).sort((a, b) => b[1] - a[1]); const f = p.length ? p[0][1] - x.bahis : 0; return { z: x.sonuc.z, h: ksatir(id, x, `<b>${x.bahis && d.defter.masa[id] && f > 0 ? `+${sayi(f)}` : ''}</b>`, f > 0 || !x.bahis ? `${f > 0 ? `${ad(p[0][0])} kazandı. ` : ''}${KNEDEN[x.sonuc.neden] ?? ''}` : 'Coinler iade edildi') }; });
    const rakipId = (x) => (x.kurucu === u.id ? x.katilim.uye : x.kurucu);
    const sb = surenBotlar(); const botHtml = sb.map(([id, a]) => { const x = a.masa[id]; return `<a class="sl-masa" href="#bot/${id}"><span class="sl-simge">${SIM[x.oyun] ?? ''}</span><span class="id-kim">${esc(oyunAdi(x.oyun))}<small>${botRakipleri(a, id).length ? `${botRakipleri(a, id).map((y) => y.split(' ')[0]).join(', ')} (bot) ile, ${bahisYaz(x.bahis)}` : `Tek başına, ${esc(ekAdi(x).toLocaleLowerCase('tr'))}`}</small></span><em class="id-durum sira">Devam et</em></a>`; }).join(''); const kim = kimle(); const tek = kim === 'tek'; const botlu = kim !== 'arkadas'; const bs = botSayilari(secim.oyun); if (!bs.includes(secim.bot)) secim.bot = bs.at(-1) > 3 ? 3 : bs.at(-1); const tutar = botlu ? 0 : secim.bahis;
    const ayarHtml = () => `<section class="kart sl-ac"><div class="sl-secili"><span class="sl-simge">${SIM[secim.oyun]}</span><h3>${oyunAdi(secim.oyun)}</h3>${kuralVar(secim.oyun) ? `<a href="#nasil/${secim.oyun}">Nasıl oynanır?</a>` : ''}</div>${kim === 'arkadas' && meydandakiler(secim.oyun).length ? `<p class="sl-meydan" role="status">Masayı açınca davet gidecek: <b>${meydandakiler(secim.oyun).map(ad).join(', ')}</b></p>` : ''}
        <div class="id-sekmeler sl-kim" role="group" aria-label="Kiminle oynayacaksın?">${[['arkadas', 'Arkadaşlarla'], ['bot', 'Botlarla'], ...(secim.oyun === 'sudoku' ? [['tek', 'Tek başına']] : [])].map(([k, l]) => `<button data-kim="${k}" aria-pressed="${kim === k}" class="${kim === k ? 'secili' : ''}">${l}</button>`).join('')}</div>
        ${tek ? '<p class="not">Rakip yok, coin yok. Bulmacayı kendi hızında çöz.</p>' : botlu ? '<p class="not">Botlara karşı coin kazanılmaz, kaybedilmez. İstediğin kadar oyna.</p>' : `<div><b id="sl-b">Ortaya kaç coin?</b><div class="sl-secenek bes" role="group" aria-labelledby="sl-b">${[0, 50, 100, 250, 500].map((n) => `<button class="kucuk ${tutar === n ? 'secili' : ''}" aria-pressed="${tutar === n}" data-bahis="${n}" ${n > elde ? 'disabled' : ''}>${n || 'Coinsiz'}</button>`).join('')}</div></div>`}
        ${kim === 'bot' && bs.length > 1 ? `<div><b id="sl-k">Kaç bot?</b><div class="sl-secenek" role="group" aria-labelledby="sl-k">${bs.map((n) => `<button class="kucuk ${secim.bot === n ? 'secili' : ''}" aria-pressed="${secim.bot === n}" data-bot="${n}">${n}</button>`).join('')}</div></div>` : ''}
        ${KMASA[secim.oyun]?.ek.length > 1 ? `<div><b id="sl-e">${{ sudoku: 'Zorluk', lingo: 'Kaç harf?', kelimeislem: 'Kaç tur?', kapak: 'Kaç gol?', penalti: 'Kaç atış?', pisti: 'Kaça kadar?', tombala: 'Kişi başı kaç kart?' }[secim.oyun] ?? 'Kaç el?'}</b><div class="sl-secenek" role="group" aria-labelledby="sl-e">${KMASA[secim.oyun].ek.map(([k, l]) => `<button class="kucuk ${secim.ek === k ? 'secili' : ''}" aria-pressed="${secim.ek === k}" data-ek="${k}">${l}</button>`).join('')}</div></div>` : ''}
        ${SURESIZ_OLUR.includes(secim.oyun) ? `<div><b id="sl-z">Süre</b><div class="sl-secenek" role="group" aria-labelledby="sl-z">${[['0', `${TOPLU[secim.oyun] / 60} dakika`], ['1', 'Süresiz']].map(([k, l]) => `<button class="kucuk ${suresizMi() === (k === '1') ? 'secili' : ''}" aria-pressed="${suresizMi() === (k === '1')}" data-suresiz="${k}">${l}</button>`).join('')}</div>${suresizMi() && !tek ? '<p class="not">Biri çözene kadar sürer. 7 günde kimse çözemezse coinler iade edilir.</p>' : ''}</div>` : ''}
        ${TOPLU[secim.oyun] || botlu ? '' : `<div><b id="sl-s">Süre</b><div class="sl-secenek" role="group" aria-labelledby="sl-s">${sureleri(secim.oyun).map((s) => `<button class="kucuk ${secim.sure === s.sn ? 'secili' : ''}" aria-pressed="${secim.sure === s.sn}" data-sure="${s.sn}">${s.ad.replace('Hamle başına ', '')}</button>`).join('')}</div><p class="not">Hamle başına verilen süre. ${KENDI_GECER.includes(secim.oyun) ? (secim.oyun === 'yuzbir' ? 'Süre dolunca taş kendiliğinden atılır.' : secim.oyun === 'kapak' ? 'Süre dolunca sıra karşıya geçer.' : 'Süre dolunca zar kendiliğinden atılır.') : 'Süresi dolan kaybeder.'}</p></div>`}
        ${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}
        <button class="ana id-yatir" data-is="${botlu ? 'bot' : 'ac'}" ${mesgul || tutar > elde ? 'disabled' : ''}>${tek ? 'Tek başına başla' : botlu ? 'Botlarla başla' : secim.bahis ? `${sayi(secim.bahis)} coine masa aç` : 'Coinsiz masa aç'}</button>
        <p class="not">${{ yuzbir: '4 kişi, tek el, tekli ya da eşli. Eşlide karşılıklı oturanlar takım olur. ', batak: '4 kişi, ihaleli, herkes tek. ', pisti: '2 kişi ya da 4 kişi eşli. ', tombala: botlu ? '2–10 kişi. ' : `2–10 kişi. Ortadaki coinin yüzde 20’si ilk, yüzde 30’u ikinci çinkoya, yüzde 50’si tombalaya gider. `, penalti: '2 kişi. Sırayla vur, sırayla kurtar. ', kapak: '2 kişi. Gazoz kapaklarını fiskele, misketi kaleye sok. ', sudoku: tek ? '' : `2–6 kişi aynı bulmacayı çözer, ${suresizMi() ? 'süre yok' : `${SUDOKU_SURE / 60} dakika`}. `, lingo: `2–6 kişi aynı 5 kelimeyi arar, en çok ${TOPLU.lingo / 60} dakika, en çok puan kazanır. `, kelimeislem: `2–6 kişi. Her turda bir kelime ve bir işlem sorusu gelir, en çok ${TOPLU.kelimeislem / 60} dakika, en çok puan kazanır. ` }[secim.oyun] ?? '2 kişi. '}${botlu ? 'Yarım bıraktığın oyunu bu telefondan sürdürebilirsin.' : `Herkes aynı coini koyar${['tombala'].includes(secim.oyun) ? '' : ', kazanan hepsini alır'}. Gerçek para yoktur, coin paraya çevrilmez.`}</p>
        <button data-is="geri">Başka oyun seç</button></section>`;
    const listeHtml = () => `<h3 class="bolum">Oyun seç</h3>
      <section class="kart sl-ac">${GRUPLAR.map(([g, l]) => `<div class="sl-grup"><b>${g}</b><div class="sl-oyunlar" role="group" aria-label="${g} oyunları">${l.map((k) => `<button data-oyun="${k}">${SIM[k]}<span>${oyunAdi(k)}</span><small class="mini-emoji" aria-hidden="true">${OYUN_EMOJI[k] ?? ''}</small></button>`).join('')}</div></div>`).join('')}</section>
      <a class="misafir-kart" href="#misafir"><b>Üye olmayan biriyle oyna</b><span>Bütün oyunlar açık: masayı aç, linki gönder. Coin kullanılmaz.</span></a>`;
    const oyna = () => (ayar ? ayarHtml() : `${turnuvaKutusu(u.id, simdi())}
      ${benim.length || ksuren.length || sb.length ? `<h3 class="bolum">Süren oyunların</h3><section class="kart sl-liste">${botHtml}${ksurenHtml}${benim.map(([id, x]) => satir(id, x, siraBende(id, x) ? '<em class="id-durum sira">Sıra sende</em>' : '<em class="id-durum">Rakipte</em>', `${ad(rakipId(x))} ile, ${x.tur ? 'turnuva' : bahisYaz(x.bahis)}`)).join('')}</section>` : ''}
      ${acik.length || kacik.length || misafirler.length ? `<h3 class="bolum">Bekleyen masalar</h3>
      <section class="kart sl-liste">${kacikHtml + misafirler.map(misafirSatiri).join('') + acik.map(([id, x]) => satir(id, x, x.kurucu === u.id ? '<em class="id-durum">Senin masan</em>' : '<em class="id-durum sira">Otur</em>', `${ad(x.kurucu)}, ${bahisYaz(x.bahis)}, ${sureAdi(x.sure).toLocaleLowerCase('tr')}`)).join('')}</section>` : ''}
      ${listeHtml()}`);
    const yonetici = !!d.uyeler[u.id]?.yonetici; const hediyeler = Object.entries(d.hediye).filter(([id]) => ligOdulu(id) !== 'mac').map(([, h]) => h).filter((h) => yonetici || h.u === u.id).sort((a, b) => b.z - a.z).slice(0, 10); // verilen coini yalnız yönetici ve alan kişi görür
    const siralama = () => `
      <h3 class="bolum">Sevap Coin sıralaması</h3><a class="misafir-kart" href="#istatistik"><b>Kim kimi yeniyor?</b><span>Galibiyetler ve rakiplerine karşı durumun istatistik sayfasında.</span></a>
      <section class="kart"><ol class="id-tablo">${sirali.map((s, i) => `<li><span class="id-sira">${i + 1}</span>${av(s.id)}<span class="id-kim">${ad(s.id)}<small>${s.id === u.id ? 'Sen, ' : ''}${s.id === u.id ? 'bugün girdin' : sonGiris(d.gunluk[s.id], simdi())}${s.id === u.id || yonetici ? `. <a href="#dokum/${s.id}">Döküm</a>` : ''}</small></span><b>${sayi(s.top)}</b></li>`).join('')}</ol><p class="not">Son giriş günlerini bütün üyeler görür.</p></section>
      ${hediyeler.length ? `<h3 class="bolum">${yonetici ? 'Verilen coinler' : 'Sana verilen coinler'}</h3><section class="kart"><ol class="id-tablo">${hediyeler.map((h) => `<li>${av(h.u)}<span class="id-kim">${ad(h.u)}<small>${new Date(h.z).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' })}, veren ${ad(h.v)}</small></span><b>+${sayi(h.n)}</b></li>`).join('')}</ol></section>` : ''}
      ${biten.length || kbiten.length ? `<h3 class="bolum">Son oyunlar</h3><section class="kart sl-liste">${[...kbitenHtml, ...biten.map(([id, x]) => satir(id, x, `<b>${x.bahis && d.defter.masa[id] ? (x.sonuc.kazanan === 'berabere' ? 'İade' : `+${sayi(x.bahis)}`) : ''}</b>`, x.sonuc.kazanan === 'berabere' ? `${ad(x.kurucu)} ve ${ad(x.katilim.uye)} berabere` : `${ad(x.sonuc.kazanan)}, ${ad(x.sonuc.kazanan === x.kurucu ? x.katilim.uye : x.kurucu)} karşısında kazandı. ${esc(NEDEN[x.sonuc.neden] ?? '')}`)).map((h, i) => ({ z: biten[i][1].sonuc.zaman, h }))].sort((a, b) => b.z - a.z).slice(0, 10).map((x) => x.h).join('')}</section>` : ''}`;
    const okunmamis = sekme === 'sohbet' ? 0 : okunmayan('salon');
    sohbetYeri.hidden = sekme !== 'sohbet'; if (!kapatSohbet) kapatSohbet = sohbetKur(sohbetYeri, 'salon', { baslik: 'Salon sohbeti', hazir: ['101’e kim var?', 'Batağa kim var?', 'Tavlaya kim var?'], gorunur: () => sekme === 'sohbet', yeni: ciz });
    kok.innerHTML = cerceve(`
      <section class="id-cuzdan"><div><span>Sevap Coin'in</span><b>${sayi(c.bakiye)}</b></div><p>${c.oyunda ? `Ayrıca ${sayi(c.oyunda)} coin oyunda. ` : ''}${ayrilanCoin(u.id) ? `${sayi(ayrilanCoin(u.id))} coin açık masanda ayrılı, masa kapanınca ya da 3 saat dolunca serbest kalır. ` : ''}<a href="#gunluk">Günlük ödül ve şans çarkı</a></p></section>
      <nav class="id-sekmeler">${[['oyna', 'Oyna'], ['sohbet', `Sohbet${okunmamis ? ` <em class="sl-yeni">${okunmamis}</em>` : ''}`], ['sira', 'Sıralama']].map(([k, l]) => `<button data-sekme="${k}" class="${sekme === k ? 'secili' : ''}" ${sekme === k ? 'aria-current="page"' : ''}>${l}</button>`).join('')}</nav>
      ${sekme === 'oyna' ? oyna() : sekme === 'sira' ? siralama() : ''}`);
  }

  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', '#salon'); return; }
    const b = e.target.closest('button'); if (!b || b.disabled) return; const x = b.dataset;
    if (x.sekme) { sekme = x.sekme; ciz(); if (sekme === 'sohbet') sohbetYeri.dispatchEvent(new Event('goster')); return; }
    if (x.is === 'geri') { ayar = false; hata = ''; ciz(); kok.querySelector(`[data-oyun="${secim.oyun}"]`)?.focus({ preventScroll: true }); return; }
    if (x.oyun) { if (kapaliMasa(x.oyun)) return; oyunSec(x.oyun); ayar = true; hata = ''; ciz(); const y = kok.querySelector('.sl-ac'); y.scrollIntoView({ block: 'start' }); kok.querySelector('[data-is="geri"]')?.focus({ preventScroll: true }); return; } else if (x.kim) secim.kim = x.kim; else if (x.suresiz) secim.suresiz = x.suresiz === '1'; else if (x.bot) secim.bot = Number(x.bot); else if (x.ek) secim.ek = Number(x.ek); else if (x.bahis) secim.bahis = Number(x.bahis); else if (x.sure) secim.sure = Number(x.sure);
    if (x.is === 'bot') { mesgul = true; hata = ''; ciz(); try { await botBaslat({ oyun: secim.oyun, ek: secim.ek, bot: kimle() === 'tek' ? 0 : secim.bot, sure: topluSure() }); mesgul = false; return; } catch (err) { hata = /permission/i.test(err.message) ? 'Oyun açılamadı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : err.message; mesgul = false; ciz(); return; } }
    if (x.is === 'ac') {
      mesgul = true; hata = ''; ciz(); const id = `${Math.floor(simdi() / 1000).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      if (KMASA[secim.oyun]) { try { await yaz(`kmasa/${id}`, { oyun: secim.oyun, bahis: secim.bahis, sure: topluSure() ?? secim.sure, ek: secim.ek, kurucu: aktifUye().id, z: { '.sv': 'timestamp' }, oyuncu: { 0: { u: aktifUye().id, z: { '.sv': 'timestamp' } } } }); meydanGonder(secim.oyun, 'oyun', id); mesgul = false; location.hash = `#oyun/${id}`; return; } catch (err) { hata = /permission/i.test(err.message) ? 'Masa açılamadı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : `Masa açılamadı: ${err.message}`; mesgul = false; ciz(); return; } }
      try { await yaz(`masalar/${id}`, { oyun: secim.oyun, bahis: secim.bahis, sure: secim.sure, kurucu: aktifUye().id, olusturma: { '.sv': 'timestamp' } }); meydanGonder(secim.oyun, 'masa', id); mesgul = false; location.hash = `#masa/${id}`; return; } catch (err) { hata = /permission/i.test(err.message) ? 'Masa açılamadı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : `Masa açılamadı: ${err.message}`; mesgul = false; }
    }
    const sec = Object.entries(x).map(([k, v]) => `[data-${k}="${v}"]`).join(''); ciz(); kok.querySelector(sec)?.focus({ preventScroll: true });
  });
  botOdemeleri(); const k1 = coinDinle(ciz); const k2 = uyeDinle(ciz); const k3 = onlineMumkun() ? misafirMasalariDinle((l) => { if (!l.length && !misafirler.length) return; misafirler = l; ciz(); }) : () => {};
  return () => { kapandi = true; meydanKur(null); k1(); k2(); k3(); izle([]); kapatSohbet?.(); };
}
