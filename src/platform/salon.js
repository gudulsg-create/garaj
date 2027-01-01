// Garaj — bir masa oyununun kurulum sayfası (#salon/<oyun>): kiminle, kaç coin, ne kadar süre. Üye olmayan misafir kurulumunu görür.
import { oyunSimge } from './oyun-resim.js';
import { kapaliMasa } from './kapali-masa.js';
import { onlineMumkun, yaz } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { coinDinle, coinVerisi, kullanilabilir, simdi, baglantiHatasi } from './coin.js';
import { coinKati, katHaberi } from './onemli-gun.js';
import { MASA_OYUNLARI, KENDI_GECER, sureleri } from '../masa/masa-mantik.js';
import { misafirKurulumu, misafirMasaAc } from './misafir.js';
import { botBaslat, botOdemeleri } from './bot.js';
import { botSayilari } from '../masa/bot-masa.js';
import { kuralVar } from './nasil.js';
import { KMASA, SUDOKU_SURE, SURESIZ, SURESIZ_OLUR, TOPLU } from '../masa/kmasa-mantik.js';
import { SALON_OYUNLARI } from './oyun-ara-mantik.js';
import { cagrilanlar, cagriAd, meydandakiler, meydanGonder, meydanKur } from './davet.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n) => Math.round(n).toLocaleString('tr-TR'); const oyunAdi = (k) => (KMASA[k] ?? MASA_OYUNLARI[k])?.ad ?? k;
const secim = { oyun: 'yuzbir', bahis: 100, sure: 120, ek: 1, kim: 'arkadas', bot: 3, suresiz: null };
/** Tek başına oynama yalnız sudokuda var; süresi seçilmediyse tek başına süresiz, masada 30 dakikadır. */
const kimle = () => (secim.kim === 'tek' && secim.oyun !== 'sudoku' ? 'arkadas' : secim.kim); const suresizMi = () => SURESIZ_OLUR.includes(secim.oyun) && (secim.suresiz ?? kimle() === 'tek'); const topluSure = () => (suresizMi() ? SURESIZ : TOPLU[secim.oyun]);
function oyunSec(k) { secim.oyun = k; if (!sureleri(k).some((s) => s.sn === secim.sure)) secim.sure = 120; const ek = KMASA[k]?.ek; if (ek && !ek.some(([x]) => x === secim.ek)) secim.ek = ek[0][0]; }
const KURAL = 'Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.'; const hataYazi = (bas, err) => (/permission/i.test(err.message) ? `${bas}. ${KURAL}` : `${bas}: ${err.message}`);

export function salonSayfasi(dis, oyun) {
  if (!SALON_OYUNLARI.includes(oyun) || kapaliMasa(oyun)) { location.replace('#oyunlar'); return () => {}; }
  oyunSec(oyun); if (meydandakiler(oyun).length) secim.kim = 'arkadas'; const kok = document.createElement('div'); dis.append(kok); let kapandi = false; let hata = ''; let mesgul = false; let misafir = null;
  const cerceve = (ic) => `<div class="on-sayfa sl-sayfa"><div class="oyunust"><a class="kucuk geri" href="#oyunlar">← Oyunlar</a><h2>${esc(oyunAdi(oyun))}</h2></div>${ic}</div>`; const ad = (id) => esc(coinVerisi().uyeler[id]?.ad ?? id);
  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye();
    if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Masa oyunları yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { if (!misafir) { kok.innerHTML = ''; const y = document.createElement('div'); kok.append(y); misafir = misafirKurulumu(y, oyun); } return; } misafir?.(); misafir = null;
    if (d.hata || d.salonHata) { kok.innerHTML = cerceve(baglantiHatasi('Oyun açılamadı')); return; } if (!d.hazir) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Coinler sayılıyor…</p></section>'); return; }
    const elde = kullanilabilir(u.id); const kim = kimle(); const tek = kim === 'tek'; const link = kim === 'link'; const botlu = kim !== 'arkadas'; const bs = botSayilari(oyun); if (!bs.includes(secim.bot)) secim.bot = bs.at(-1) > 3 ? 3 : bs.at(-1); const tutar = botlu ? 0 : secim.bahis;
    kok.innerHTML = cerceve(`<section class="kart sl-ac"><div class="sl-secili">${oyunSimge(secim.oyun)}<h3>${oyunAdi(secim.oyun)}</h3>${kuralVar(secim.oyun) ? `<a href="#nasil/${secim.oyun}">Nasıl oynanır?</a>` : ''}</div>${kim === 'arkadas' && meydandakiler(secim.oyun).length ? `<div class="cagri" role="status"><span>Masa açılınca <b>${esc(cagriAd(meydandakiler(secim.oyun)))}</b> çağrılacak</span><button type="button" class="kucuk" data-vazgec>Vazgeç</button></div>` : ''}
        <div class="id-sekmeler sl-kim" role="group" aria-label="Kiminle oynayacaksın?">${[['arkadas', 'Üyelerle'], ['link', 'Linkle davet'], ['bot', 'Botlarla'], ...(secim.oyun === 'sudoku' ? [['tek', 'Tek başına']] : [])].map(([k, l]) => `<button data-kim="${k}" aria-pressed="${kim === k}" class="${kim === k ? 'secili' : ''}">${l}</button>`).join('')}</div>
        ${tek ? '<p class="not">Rakip yok, coin yok. Bulmacayı kendi hızında çöz.</p>' : link ? '<p class="not">Üye olmayan arkadaşın da oynar: masa açılınca linki gönder, adını yazıp otursun. Coin kullanılmaz.</p>' : botlu ? '<p class="not">Botlara karşı coin kazanılmaz, kaybedilmez. İstediğin kadar oyna.</p>' : `<div><b id="sl-b">Ortaya kaç coin?</b><div class="sl-secenek bes" role="group" aria-labelledby="sl-b">${[0, 50, 100, 250, 500].map((n) => `<button class="kucuk ${tutar === n ? 'secili' : ''}" aria-pressed="${tutar === n}" data-bahis="${n}" ${n > elde ? 'disabled' : ''}>${n || 'Coinsiz'}</button>`).join('')}</div>${katHaberi(simdi()) ? `<p class="gun-kat"><b>${coinKati(simdi())} kat coin</b> ${katHaberi(simdi())}</p>` : ''}</div>`}
        ${kim === 'bot' && bs.length > 1 ? `<div><b id="sl-k">Kaç bot?</b><div class="sl-secenek" role="group" aria-labelledby="sl-k">${bs.map((n) => `<button class="kucuk ${secim.bot === n ? 'secili' : ''}" aria-pressed="${secim.bot === n}" data-bot="${n}">${n}</button>`).join('')}</div></div>` : ''}
        ${KMASA[secim.oyun]?.ek.length > 1 ? `<div><b id="sl-e">${{ sudoku: 'Zorluk', lingo: 'Kaç harf?', kelimeislem: 'Kaç tur?', kapak: 'Kaç gol?', bilardo: 'Hangi oyun?', penalti: 'Kaç atış?', pisti: 'Kaça kadar?', tombala: 'Kişi başı kaç kart?' }[secim.oyun] ?? 'Kaç el?'}</b><div class="sl-secenek" role="group" aria-labelledby="sl-e">${KMASA[secim.oyun].ek.map(([k, l]) => `<button class="kucuk ${secim.ek === k ? 'secili' : ''}" aria-pressed="${secim.ek === k}" data-ek="${k}">${l}</button>`).join('')}</div></div>` : ''}
        ${SURESIZ_OLUR.includes(secim.oyun) ? `<div><b id="sl-z">Süre</b><div class="sl-secenek" role="group" aria-labelledby="sl-z">${[['0', `${TOPLU[secim.oyun] / 60} dakika`], ['1', 'Süresiz']].map(([k, l]) => `<button class="kucuk ${suresizMi() === (k === '1') ? 'secili' : ''}" aria-pressed="${suresizMi() === (k === '1')}" data-suresiz="${k}">${l}</button>`).join('')}</div>${suresizMi() && !tek ? '<p class="not">Biri çözene kadar sürer. 7 günde kimse çözemezse coinler iade edilir.</p>' : ''}</div>` : ''}
        ${TOPLU[secim.oyun] || (botlu && !link) ? '' : `<div><b id="sl-s">Süre</b><div class="sl-secenek" role="group" aria-labelledby="sl-s">${sureleri(secim.oyun).map((s) => `<button class="kucuk ${secim.sure === s.sn ? 'secili' : ''}" aria-pressed="${secim.sure === s.sn}" data-sure="${s.sn}">${s.ad.replace('Hamle başına ', '')}</button>`).join('')}</div><p class="not">Hamle başına verilen süre. ${KENDI_GECER.includes(secim.oyun) ? (secim.oyun === 'yuzbir' ? 'Süre dolunca taş kendiliğinden atılır.' : ['kapak', 'bilardo'].includes(secim.oyun) ? 'Süre dolunca sıra karşıya geçer.' : 'Süre dolunca zar kendiliğinden atılır.') : 'Süresi dolan kaybeder.'}</p></div>`}
        ${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}
        <button class="ana id-yatir" data-is="${link ? 'link' : botlu ? 'bot' : 'ac'}" ${mesgul || tutar > elde ? 'disabled' : ''}>${tek ? 'Tek başına başla' : link ? 'Masa aç, linki al' : botlu ? 'Botlarla başla' : secim.bahis ? `${sayi(secim.bahis)} coine masa aç` : 'Coinsiz masa aç'}</button>
        <p class="not">${{ yuzbir: '4 kişi, tek el, tekli ya da eşli. Eşlide karşılıklı oturanlar takım olur. ', batak: '4 kişi, ihaleli, herkes tek. ', pisti: '2 kişi ya da 4 kişi eşli. ', tombala: botlu ? '2–10 kişi. ' : `2–10 kişi. Ortadaki coinin yüzde 20’si ilk, yüzde 30’u ikinci çinkoya, yüzde 50’si tombalaya gider. `, penalti: '2 kişi. Sırayla vur, sırayla kurtar. ', bilardo: '2 kişi. 8 topta grubunu bitirip 8’i sok, 3 topta iki topa da değ. ', kapak: '2 kişi. Gazoz kapaklarını fiskele, misketi kaleye sok. ', sudoku: tek ? '' : `2–6 kişi aynı bulmacayı çözer, ${suresizMi() ? 'süre yok' : `${SUDOKU_SURE / 60} dakika`}. `, lingo: `2–6 kişi aynı 5 kelimeyi arar, en çok ${TOPLU.lingo / 60} dakika, en çok puan kazanır. `, kelimeislem: `2–6 kişi. Her turda bir kelime ve bir işlem sorusu gelir, en çok ${TOPLU.kelimeislem / 60} dakika, en çok puan kazanır. ` }[secim.oyun] ?? '2 kişi. '}${link ? '' : botlu ? 'Yarım bıraktığın oyunu bu telefondan sürdürebilirsin.' : `Herkes aynı coini koyar${['tombala'].includes(secim.oyun) ? '' : ', kazanan hepsini alır'}. Gerçek para yoktur, coin paraya çevrilmez.`}</p>
</section>`);
  }
  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled || misafir) return; const x = b.dataset;
    if ('vazgec' in x) meydanKur(null); else if (x.kim) secim.kim = x.kim; else if (x.suresiz) secim.suresiz = x.suresiz === '1'; else if (x.bot) secim.bot = Number(x.bot); else if (x.ek) secim.ek = Number(x.ek); else if (x.bahis) secim.bahis = Number(x.bahis); else if (x.sure) secim.sure = Number(x.sure);
    if (x.is) {
      mesgul = true; hata = ''; ciz(); const u = aktifUye(); const id = `${Math.floor(simdi() / 1000).toString(36)}${Math.random().toString(36).slice(2, 6)}`; const Z = { '.sv': 'timestamp' };
      try {
        if (x.is === 'bot') { try { await botBaslat({ oyun, ek: secim.ek, bot: kimle() === 'tek' ? 0 : secim.bot, sure: topluSure() }); } catch (err) { hata = /permission/i.test(err.message) ? `Oyun açılamadı. ${KURAL}` : err.message; } }
        else if (x.is === 'link') await misafirMasaAc({ oyun, ek: secim.ek, sure: topluSure() ?? secim.sure });
        else if (KMASA[oyun]) { await yaz(`kmasa/${id}`, { oyun, bahis: secim.bahis, sure: topluSure() ?? secim.sure, ek: secim.ek, kurucu: u.id, z: Z, oyuncu: { 0: { u: u.id, z: Z } } }); meydanGonder(oyun, 'oyun', id); location.hash = `#oyun/${id}`; }
        else { await yaz(`masalar/${id}`, { oyun, bahis: secim.bahis, sure: secim.sure, kurucu: u.id, olusturma: Z }); meydanGonder(oyun, 'masa', id); location.hash = `#masa/${id}`; }
      } catch (err) { hata = hataYazi('Masa açılamadı', err); }
      mesgul = false; if (hata) ciz(); return;
    }
    const sec = Object.entries(x).map(([k, v]) => `[data-${k}="${v}"]`).join(''); ciz(); if (sec) kok.querySelector(sec)?.focus({ preventScroll: true });
  });
  botOdemeleri(); const k1 = coinDinle(ciz); const k2 = uyeDinle(ciz); return () => { kapandi = true; if (!cagrilanlar().length || location.hash !== '#oyunlar') meydanKur(null); misafir?.(); k1(); k2(); };
}
