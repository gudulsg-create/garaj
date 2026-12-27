import { katEki } from './onemli-gun.js';
import { oyunSimge } from './oyun-resim.js';
import { efekt } from './efekt.js';
import { sonucEfekti, tahtaEfekti } from './masa-efekt.js';
// Garaj — tek masa ekranı: bekleme, oturma, oyun, süre, çekilme / beraberlik ve sonuç (satranç, dama, tavla).
import { kasaSesi, zarSesi, masaSesi } from './kasa-sesi.js';
import { davetAlani } from './davet.js';
import { onlineMumkun, yaz as yazB, dinle as dinleB } from './bulut.js';
import { aktifUye as uyeA, uyeDinle as uyeD, avatarHtml } from './online.js';
import { coinDinle as coinD, coinVerisi as coinV, kullanilabilir as kullanK, simdi as simdiA, baglantiHatasi } from './coin.js';
import { MASA_OYUNLARI, SURELER, NEDEN, masaDurumu, masaOynat } from '../masa/masa-mantik.js';
import { satrancAdimlari, sahta } from '../masa/satranc.js';
import { damaAdimlari, damaAdimla } from '../masa/dama.js';
import { tavlaAra } from '../masa/tavla.js';
import { kareTahta, tavlaTahta } from '../masa/tahta.js';
import { tahtaSahnesi } from './tahta-uc.js';
import { sohbetKur } from './sohbet.js';
import { devamId, oturIste, oturIstendi, devamDugmesi } from './devam.js';
import { cikisSorusu } from './masa-cikis-mantik.js';
import { masaCikisi } from './masa-cikis.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n) => Math.round(n).toLocaleString('tr-TR');
const bahisYaz = (n) => (n ? `${sayi(n)} coin` : 'Coinsiz');
const ZAMAN = { '.sv': 'timestamp' };
const kalanYaz = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)} sa ${Math.floor((s % 3600) / 60)} dk` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** ort: misafir masasında kimlik, kayıt yeri ve veriler oradan gelir (kmasa.js ile aynı). */
export function masaSayfasi(dis, id, ort = {}) {
  const { aktifUye = uyeA, uyeDinle = uyeD, coinDinle = coinD, coinVerisi = coinV, kullanilabilir = kullanK, simdi = simdiA, KOK = 'masalar', HAMLE = 'hamleler', misafir = false, bot = false, imza = () => ({}) } = ort; const { yaz, dinle } = ort.depo ?? { yaz: yazB, dinle: dinleB };
  const kok = document.createElement('div'); const sohbetYeri = document.createElement('div'); sohbetYeri.className = 'ms-sohbet'; dis.append(kok, sohbetYeri); let kapatSohbet = null;
  let kapandi = false; let hamleler = null; let hata = ''; let bilgi = ''; let mesgul = false; let oturuyor = false; let yol = []; let terfi = null; let gonderilen = -1; let sonucYazildi = false; let kapatHamle = null; let o = null; let seciliHane = null; let sahne = null; let sahneVeri = null; let oncekiN = -1; let koltuk; let sonucGoruldu; let sonZarTuru = null;
  const masa = () => coinVerisi().masalar[id]; const adi = (u) => esc(coinVerisi().uyeler[u]?.ad ?? u ?? ''); const av = (u) => avatarHtml(u, coinVerisi().uyeler[u]?.ad ?? '?');
  const cerceve = (baslik, ic) => `<div class="on-sayfa ms-sayfa"><div class="oyunust"><a class="kucuk geri" href="${masa()?.tur ? '#turnuva' : '#oyunlar'}">← ${masa()?.tur ? 'Turnuva' : 'Oyunlar'}</a><h2>${baslik}</h2></div>${ic}</div>`;

  async function dene(is) { mesgul = true; hata = ''; ciz(); try { await is(); } catch (e) { hata = /permission/i.test(e.message) ? 'Kaydedilmedi. Masa bu arada değişmiş olabilir.' : `Kaydedilmedi: ${e.message}`; } mesgul = false; ciz(); }
  async function sonucYaz(kazanan, neden) { await yaz(`${KOK}/${id}/sonuc`, { kazanan, neden, yazan: aktifUye().id, zaman: ZAMAN }); }
  async function oyna(kod) {
    const n = o.n; if (gonderilen === n) return; gonderilen = n; yol = []; terfi = null; seciliHane = null;
    await dene(async () => { try { await yaz(`${HAMLE}/${id}/${n}`, { h: kod, u: aktifUye().id, z: ZAMAN }); } catch (e) { gonderilen = -1; throw e; } });
  }
  const benTaraf = () => (o ? o.kim.indexOf(aktifUye()?.id) : -1);
  const siram = () => o && !masa().sonuc && !o.s.bitti && gonderilen !== o.n && o.kim[o.s.sira] === aktifUye()?.id && simdi() < o.bitis;

  function adimlar() { // dokunulabilir kareler ve seçili karenin hedefleri
    if (!siram()) return { oynar: new Set(), hedef: new Set(), liste: [] };
    const tur = masa().oyun;
    if (tur === 'tavla') { const l = tavlaAra(o.s, yol).adim; return { oynar: new Set(l.map((x) => x.a)), hedef: new Set(l.filter((x) => x.a === seciliHane).map((x) => x.b)), liste: l }; }
    const l = tur === 'dama' ? damaAdimlari(o.s, yol) : satrancAdimlari(o.s, []);
    const bas = yol.at(-1); return { oynar: new Set(yol.length > 1 ? [] : l.map((x) => x.a).concat(tur === 'dama' && yol.length ? damaAdimlari(o.s, []).map((x) => x.a) : [])), hedef: new Set(l.filter((x) => x.a === bas).map((x) => x.b)), liste: l };
  }

  function tahtaHtml() {
    const m = masa(); const b = benTaraf(); const alt = b === 1 ? 1 : 0; const a = adimlar();
    if (m.oyun !== 'tavla') {
      const dama = m.oyun === 'dama'; let t = o.s.t;
      if (dama && yol.length > 1) t = damaAdimla(t, yol[0], yol.slice(1), true);
      sahneVeri = { t, ters: alt === 1, secili: yol.at(-1), hedef: a.hedef, oynar: a.oynar, son: yol.length > 1 ? yol : o.s.son, sah: !dama && sahta(o.s) ? t.indexOf(o.s.sira === 0 ? 'K' : 'k') : -1 };
      return kareTahta({ dama, t, ters: alt === 1, secili: yol.at(-1), hedef: a.hedef, son: yol.length > 1 ? yol : o.s.son, oynar: a.oynar, s: o.s });
    }
    let p = o.s.p; let zarlar; const s = o.s; const liste = (z) => (z[0] === z[1] ? [z[0], z[0], z[0], z[0]] : z);
    if (siram()) { const ara = tavlaAra(s, yol); p = alt === 0 ? [ara.ben, ara.rakip] : [ara.rakip, ara.ben]; const kalan = [...ara.kalan]; zarlar = liste(s.zar).map((n) => { const i = kalan.indexOf(n); if (i >= 0) kalan.splice(i, 1); return { n, soluk: i < 0 }; }); } else zarlar = liste(s.bitti ? s.son.zar : s.zar).map((n) => ({ n, soluk: false }));
    if (mesgul) zarlar = []; // rakibin zarı, hamle sunucuya ulaşınca belli olur
    const son = s.son && !yol.length ? s.son.yol.flatMap((k) => { const [x, z] = k.split(':').map(Number); return [x, x - z]; }).filter((h) => h > 0 && h < 25).map((h) => (s.son.kim === alt ? h : 25 - h)) : [];
    sahneVeri = { ben: p[alt], rakip: p[1 - alt], altBeyaz: alt === 0, secili: seciliHane, hedef: a.hedef, oynar: a.oynar, zarlar, zarSagda: s.sira === alt, son, zarNo: s.bitti ? s.n - 1 : s.n };
    return tavlaTahta(sahneVeri);
  }

  const oyuncuHtml = (t, m) => { const u = o.kim[t]; const sirada = !m.sonuc && !o.s.bitti && o.s.sira === t; return `<div class="ms-oyuncu ${sirada ? 'sirada' : ''}">${av(u)}<span class="id-kim">${adi(u)}<small>${MASA_OYUNLARI[m.oyun].renk[t]}</small></span>${sirada && !bot ? `<b class="ms-saat" data-saat>${kalanYaz(o.bitis - simdi())}</b>` : ''}</div>`; };

  function sonucHtml(m) {
    const r = m.sonuc; const b = aktifUye()?.id; const gecerli = coinVerisi().defter.masa[id]; const oynadim = o.kim.includes(b);
    if (!sonucGoruldu && oynadim) {
      sonucGoruldu = true;
      sonucEfekti(r.kazanan === b, r.kazanan === 'berabere', gecerli && m.bahis && r.kazanan === b);
      kasaSesi(KOK + '/' + id, oynadim && r.kazanan === b, simdi() - r.zaman);
    }
    const baslik = r.kazanan === 'berabere' ? 'Berabere' : r.kazanan === b ? 'Kazandın!' : oynadim ? 'Kaybettin' : `${adi(r.kazanan)} kazandı`;
    const kaybeden = r.kazanan !== 'berabere' && r.kazanan !== b && oynadim; const neden = { cekildi: kaybeden ? 'Sen çekildin' : null, sure: kaybeden ? 'Süren doldu' : null, hamlesiz: kaybeden ? 'Oynayacak hamlen kalmadı' : null, tastukendi: kaybeden ? 'Taşın kalmadı' : null, topladi: kaybeden ? 'Rakibin bütün taşları topladı' : null, gecersiz: kaybeden ? 'Kural dışı hamle gönderildi' : null }[r.neden] ?? NEDEN[r.neden] ?? '';
    const ek = katEki(m.bahis, m.katilim.zaman, r.zaman); const coin = m.tur ? (r.kazanan === 'berabere' ? 'Turnuvada yeni maç gerekiyor.' : '') : !m.bahis ? 'Coinsiz oyundu.' : !gecerli ? 'Coin yetmediği için bu masa coinsiz sayıldı.' : r.kazanan === 'berabere' ? `${sayi(m.bahis)} coin iade edildi.` : r.kazanan === b ? `${sayi(m.bahis * 2)} coin hesabına geçti (+${sayi(m.bahis)}).${ek ? ` Özel gün: üstüne ${sayi(ek)} coin daha.` : ''}` : oynadim ? `${sayi(m.bahis)} coin gitti.` : `${sayi(m.bahis)} coin kazandı.`;
    return `<section class="kart ms-sonuc ${r.kazanan === b ? 'kazandi' : ''}" role="status"><h3>${baslik}</h3><p>${esc(neden)}${neden && !/[.!]$/.test(neden) ? '.' : ''} ${coin}</p>${m.tur ? '<a class="dugme ana" href="#turnuva">Turnuvaya dön</a>' : misafir && !ort.devam ? '<a class="dugme ana" href="#oyunlar">Oyunlara dön</a>' : devamDugmesi('#oyunlar')}</section>`;
  }

  function oyunHtml(m) {
    const b = benTaraf(); const alt = b === 1 ? 1 : 0; const sure = simdi() >= o.bitis; const ara = m.oyun === 'tavla' && siram() ? tavlaAra(o.s, yol) : null; const teklif = m.teklif ?? {}; const rakip = o.kim[1 - b]; const gelen = b >= 0 && teklif[rakip] === o.n; const giden = b >= 0 && teklif[o.kim[b]] === o.n;
    let durum = '';
    if (!m.sonuc) {
      if (o.s.bitti) durum = 'Oyun bitti, sonuç yazılıyor…'; else if (b < 0) durum = `Sıra: ${adi(o.kim[o.s.sira])}`; else if (o.s.sira !== b) durum = sure ? 'Rakibinin süresi doldu.' : 'Rakibin düşünüyor.'; else if (sure) durum = 'Süren doldu.'; else if (gonderilen === o.n) durum = 'Gönderiliyor…'; else if (ara && !ara.hedef) durum = 'Oynayacak taşın yok, sıra geçiyor.'; else if (ara?.tamam) durum = 'Hamleni onayla ya da geri al.'; else if (m.oyun === 'dama' && yol.length > 1) durum = 'Almaya devam et.'; else if (m.oyun === 'dama' && adimlar().liste[0]?.alma) durum = 'Sıra sende. Taş almak zorundasın.'; else durum = 'Sıra sende.';
    }
    const dugme = [];
    if (!m.sonuc && b >= 0 && !o.s.bitti) {
      if (ara && ara.hedef) { dugme.push(`<button class="ana" data-is="onay" ${ara.tamam && !mesgul ? '' : 'disabled'}>Oyna</button>`, `<button data-is="geri" ${yol.length ? '' : 'disabled'}>Geri al</button>`); }
      if (o.s.sira !== b && sure) dugme.push('<button class="ana" data-is="sure">Kazandığını al</button>');
      if (m.oyun !== 'tavla') dugme.push(gelen ? '<button class="ana" data-is="kabul">Beraberliği kabul et</button>' : `<button class="kucuk" data-is="teklif" ${giden ? 'disabled' : ''}>${giden ? 'Beraberlik teklif edildi' : 'Beraberlik teklif et'}</button>`);
      dugme.push('<button class="kucuk" data-is="cekil">Çekil</button>');
    }
    return `<p class="not ms-bahis">${m.bahis ? `Ortada ${sayi(m.bahis * 2)} coin var.` : (m.tur ? 'Turnuva maçı.' : 'Coinsiz oyun.')}${coinVerisi().defter.masa[id] === false ? ' Coin yetmediği için coinsiz sayılıyor.' : ''}${b < 0 ? ' İzliyorsun.' : ''}</p>
      ${m.sonuc ? sonucHtml(m) : ''}${oyuncuHtml(1 - alt, m)}<div class="ms-tahta">${tahtaHtml()}${terfi ? `<div class="ms-terfi" role="dialog" aria-label="Piyon ne olsun?"><b>Piyon ne olsun?</b><div>${terfi.map((h) => `<button data-terfi="${h.kod}" aria-label="${{ q: 'Vezir', r: 'Kale', b: 'Fil', n: 'At' }[h.terfi]}">${{ q: 'Vezir', r: 'Kale', b: 'Fil', n: 'At' }[h.terfi]}</button>`).join('')}</div></div>` : ''}</div>${oyuncuHtml(alt, m)}
      ${durum ? `<p class="ms-durum ${siram() ? 'benim' : ''}" aria-live="polite">${durum}${gelen ? ` ${adi(rakip)} beraberlik teklif etti.` : ''}</p>` : ''}${dugme.length ? `<div class="ms-dugme">${dugme.join('')}</div>` : ''}`;
  }

  function ciz() {
    if (kapandi) return;
    const d = coinVerisi(); const u = aktifUye(); const m = masa();
    if (!bot && !onlineMumkun()) { kok.innerHTML = cerceve('Masa', '<section class="kart"><p>Masalar yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('Masa', '<section class="kart"><p>Masaya oturmak için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; }
    if (d.hata || d.salonHata) { kok.innerHTML = cerceve('Masa', baglantiHatasi('Masa açılamadı')); return; }
    if (!d.hazir || oturuyor || (m?.katilim && !hamleler)) { kok.innerHTML = cerceve('Masa', '<section class="kart on-bekle"><span class="donen"></span><p>Masa hazırlanıyor…</p></section>'); if (d.hazir && m?.katilim) hamleDinle(); return; }
    const oyun = MASA_OYUNLARI[m?.oyun]; const durum = m && masaDurumu(m);
    if (!oyun || durum === 'iptal') { kok.innerHTML = cerceve('Masa', `<section class="kart"><p>${m ? `${adi(m.kurucu)} bu masayı kapattı.` : 'Bu masa bulunamadı. Link eksik kopyalanmış olabilir.'}</p><a class="dugme ana" href="#oyunlar">Oyunlara dön</a></section>`); return; }
    const oturan = m.katilim ? 2 : 1;
    if (oturan > koltuk) efekt('kumas');
    koltuk = oturan;
    if (sonucGoruldu === undefined) sonucGoruldu = !!m.sonuc;
    const uyari = hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : '';
    if (durum === 'acik') {
      const benim = m.kurucu === u.id; const yeter = kullanilabilir(u.id) >= m.bahis; const onun = d.defter.uye(m.kurucu).bakiye >= m.bahis; const sure = SURELER.find((s) => s.sn === m.sure)?.ad ?? '';
      kok.innerHTML = cerceve(oyun.ad, `<section class="kart ms-bekle">${oyunSimge(m.oyun, 'buyuk')}
        <h3>${benim ? 'Rakip bekleniyor' : `${adi(m.kurucu)} rakip arıyor`}</h3><p><b>${m.tur ? 'Turnuva maçı' : misafir ? 'Misafir masası, coinsiz' : bahisYaz(m.bahis)}</b>${m.bahis ? `, kazanan ${sayi(m.bahis * 2)} coin alır` : ''}<br>${sure}</p>
        ${benim ? `${misafir || m.tur ? '' : davetAlani('masa', id)}<button class="${misafir || m.tur ? 'ana' : ''}" data-is="paylas">Linki arkadaşına gönder</button><button class="kucuk" data-is="iptal" ${mesgul ? 'disabled' : ''}>Masayı kapat</button><p class="not">Bu sayfadan çıksan da masa salonda durur.</p>`
    : `<button class="ana" data-is="otur" ${yeter && onun && !mesgul && (!m.izin || Object.values(m.izin).includes(u.id)) ? '' : 'disabled'}>${m.izin && !Object.values(m.izin).includes(u.id) ? 'Bu maç iki rakibe ait' : m.bahis ? `${sayi(m.bahis)} coinle otur` : 'Otur'}</button>${!yeter ? '<p class="not">Bu masa için coinin yetmiyor.</p>' : !onun ? '<p class="not">Masayı açanın coini artık yetmiyor.</p>' : '<p class="not">Oturunca oyun hemen başlar. Kimin başlayacağı kurayla belli olur.</p>'}`}</section>${uyari}`);
      if (!benim && oturIstendi(id)) setTimeout(() => kok.querySelector('[data-is="otur"]:not([disabled])')?.click()); return;
    }
    if (!kapatSohbet && !misafir) kapatSohbet = sohbetKur(sohbetYeri, id, { baslik: 'Masa sohbeti', hazir: ['İyi oyun!', 'Hadi oyna', 'Bravo', 'Rövanş?'] });
    const eskiTahta = o?.s;
    o = masaOynat(id, m, hamleler);
    if (m.oyun === 'tavla' && !mesgul && !o.s.bitti) {
      if (sonZarTuru !== null && o.s.n > sonZarTuru) zarSesi();
      sonZarTuru = o.s.n;
    }
    if (oncekiN >= 0 && o.n > oncekiN && o.s.son) {
      tahtaEfekti(m.oyun, eskiTahta, o.s, benTaraf());
      if (m.oyun === 'tavla') {
        if (o.s.son.kim !== benTaraf()) masaSesi('tas', o.s.son.yol.length);
      } else if (['dama', 'satranc'].includes(m.oyun)) masaSesi('tas');
    }
    if (o.n !== oncekiN) { oncekiN = o.n; yol = []; terfi = null; seciliHane = null; if (gonderilen < o.n) gonderilen = -1; }
    kok.innerHTML = cerceve(oyun.ad, `${oyunHtml(m)}${uyari}`); sahneyiKoy(m); otomatik(m, u);
  }

  /** 3B tahtayı yeniden çizilen sayfaya takar; altındaki düğmeler ekran okuyucu ve klavye için kalır. */
  function sahneyiKoy(m) {
    if (sahne === null) sahne = tahtaSahnesi(m.oyun, (i) => { if (!mesgul) (m.oyun === 'tavla' ? haneSec : kareSec)(i); }) ?? false; const yer = kok.querySelector('.ms-tahta'); if (!sahne || !yer) return; yer.classList.add('uc'); yer.prepend(sahne.el); sahne.guncelle(sahneVeri);
  }

  /** Biten oyunun sonucunu yazar; oynanacak taşı yoksa sırayı geçer. */
  function otomatik(m, u) {
    if (m.sonuc || !o.kim.includes(u.id)) return;
    if (o.s.bitti && !sonucYazildi && !mesgul) { sonucYazildi = true; sonucYaz(o.s.bitti.kazanan === null ? 'berabere' : o.kim[o.s.bitti.kazanan], o.s.bitti.neden).catch(() => setTimeout(() => { if (!masa()?.sonuc) { sonucYazildi = false; ciz(); } }, 4000)); }
    if (m.oyun === 'tavla' && siram() && !tavlaAra(o.s, []).hedef) { const n = o.n; setTimeout(() => { if (!kapandi && o.n === n && siram()) oyna('-'); }, 2200); }
  }
  async function hamleDinle() { if (kapatHamle) return; kapatHamle = () => {}; try { const k = await dinle(`${HAMLE}/${id}`, (v) => { hamleler = v ?? []; ciz(); }, () => { hata = 'Hamleler okunamadı.'; hamleler = []; ciz(); }); if (kapandi) k(); else kapatHamle = k; } catch { hamleler = []; ciz(); } }

  function kareSec(i) {
    const a = adimlar(); if (!siram()) return; terfi = null;
    const secenek = a.liste.filter((x) => x.a === yol.at(-1) && x.b === i);
    if (yol.length && secenek.length) {
      if (secenek.length > 1) { terfi = secenek; ciz(); return; }
      if (secenek[0].kod) { oyna(secenek[0].kod); return; }
      yol = secenek[0].yol; ciz(); return;
    }
    if (yol.length > 1) { yol = []; ciz(); return; }
    yol = a.oynar.has(i) && yol[0] !== i ? [i] : []; ciz();
  }
  function haneSec(h) {
    if (!siram()) return; const a = adimlar(); const x = a.liste.filter((y) => y.a === seciliHane && y.b === h).sort((p, q) => p.zar - q.zar)[0];
    if (x) { masaSesi('tas'); yol = [...yol, x.kod]; const kalan = tavlaAra(o.s, yol).adim; seciliHane = kalan.some((y) => y.a === h) && h > 0 ? h : null; } else { seciliHane = a.oynar.has(h) && seciliHane !== h ? h : null; const tek = a.liste.filter((y) => y.a === seciliHane); if (seciliHane !== null && h === 25 && tek.length === 1) { yol = [...yol, tek[0].kod]; seciliHane = null; } }
    ciz();
  }

  const odakla = (e) => { if (!sahne) return; const x = e.type === 'focusin' && e.target.matches?.(':focus-visible') ? e.target.dataset : {}; const i = x.kare ?? x.hane; sahne.odak(i == null ? null : Number(i)); }; kok.addEventListener('focusin', odakla); kok.addEventListener('focusout', odakla);
  kok.addEventListener('keydown', (e) => { const h = e.target.dataset?.hane; if (h != null && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); haneSec(Number(h)); kok.querySelector(`[data-hane="${h}"]`)?.focus(); } });
  kok.addEventListener('click', (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', `#masa/${id}`); return; }
    const h = e.target.closest('[data-hane]'); if (h) { haneSec(Number(h.dataset.hane)); return; }
    const b = e.target.closest('button'); if (!b || b.disabled || mesgul) return; const x = b.dataset; const m = masa(); const u = aktifUye();
    if (x.kare) { kareSec(Number(x.kare)); kok.querySelector(`[data-kare="${x.kare}"]`)?.focus({ preventScroll: true }); return; }
    if (x.terfi) { oyna(x.terfi); return; }
    const is = {
      otur: async () => { oturuyor = true; await dene(() => yaz(`${KOK}/${id}/katilim`, { uye: u.id, zaman: ZAMAN, ...imza() })); oturuyor = false; ciz(); },
      iptal: () => { if (confirm('Masa kapatılsın mı?')) dene(() => yaz(`${KOK}/${id}/iptal`, ZAMAN)); },
      devam: () => dene(async () => { const mm = masa(); if (ort.devam) { try { await ort.devam(mm); } catch (err) { hata = err.message; } return; } const yeni = devamId(id); try { await yaz(`${KOK}/${yeni}`, { oyun: mm.oyun, bahis: mm.bahis, sure: mm.sure, kurucu: u.id, olusturma: ZAMAN }); } catch { oturIste(yeni); } location.hash = `#masa/${yeni}`; }),
      onay: () => oyna(yol.join(',')), geri: () => { if (yol.length) masaSesi('tas'); yol = yol.slice(0, -1); seciliHane = null; ciz(); },
      cekil: () => { if (confirm(m.bahis ? `Çekilirsen ${sayi(m.bahis)} coini rakibin alır. Çekilelim mi?` : 'Oyundan çekilmek istiyor musun?')) dene(() => sonucYaz(o.kim[1 - benTaraf()], 'cekildi')); },
      sure: () => dene(() => sonucYaz(u.id, 'sure')), teklif: () => dene(() => yaz(`${KOK}/${id}/teklif/${u.id}`, o.n)), kabul: () => dene(() => sonucYaz('berabere', 'anlasma')),
      paylas: async () => { const url = `${location.origin}${location.pathname}#${misafir ? 'misafir' : 'masa'}/${id}`; const metin = misafir ? `${MASA_OYUNLARI[m.oyun].ad} oynayalım mı? Linke dokun, adını yaz, gel. Üyelik gerekmez.` : `Garaj'da ${MASA_OYUNLARI[m.oyun].ad} masası açtım (${bahisYaz(m.bahis)}), gel!`; try { if (navigator.share) await navigator.share({ title: 'Garaj', text: metin, url }); else window.open(`https://wa.me/?text=${encodeURIComponent(`${metin} ${url}`)}`, '_blank', 'noopener'); } catch { /* vazgeçildi */ } },
    }[x.is]; is?.();
  });
  let bitti = false;
  const saat = setInterval(() => { if (!o || !masa() || masa().sonuc) return; const k = kok.querySelector('[data-saat]'); const kalan = o.bitis - simdi(); if (k) { k.textContent = kalanYaz(kalan); k.classList.toggle('az', kalan < 20000); } if ((kalan <= 0) !== bitti) { bitti = kalan <= 0; ciz(); } }, 500);
  const k1 = coinDinle(ciz); const k2 = uyeDinle(ciz);
  const kapatCikis = masaCikisi(() => { const m = masa(); return bot && !ort.kapat ? null : cikisSorusu({ m, u: aktifUye()?.id, durum: m && masaDurumu(m), bot, oyunda: benTaraf() >= 0 && !o.s.bitti }); },
    (q) => (q.tip === 'bot' ? ort.kapat() : q.tip === 'iptal' ? yaz(`${KOK}/${id}/iptal`, ZAMAN) : sonucYaz(o.kim[1 - benTaraf()], 'cekildi')));
  return () => { kapandi = true; sahne?.kapat?.(); clearInterval(saat); k1(); k2(); kapatHamle?.(); kapatSohbet?.(); kapatCikis(); };
}
