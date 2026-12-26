import { efekt } from './efekt.js';

// Garaj — Lingo Türkiye ve Bir Kelime Bir İşlem ekranları.
import { HAK, KELIME_SAYISI, PUAN, isaretle, tahminHatasi } from '../masa/lingo.js';
import { SURE, turu, kelimePuani, adimlariCoz, enYakin, islemPuani, islemYap } from '../masa/kelimeislem.js';
import { buyuk, kucuk, HARFLER } from '../masa/kelime-ortak.js';
import { tasSahnesi, tasKlavye, tasUst } from '../parti/tas-uc.js';

const kisa = (e, i) => (i === e.b ? 'Sen' : e.ad(i).split(' ')[0]);
const ISARET = { '+': '+', '-': '−', '*': '×', '/': '÷' };
/** Üstteki puan tablosu: en yüksek puan başta. */
const tablo = (e, durum) => { const l = e.s.oyuncu.map((x, i) => ({ i, p: x.puan })).sort((a, b) => b.p - a.p); return `<p class="km-sure">Kalan süre ${e.saat}</p><ol class="is-tablo ${[2, 4].includes(l.length) ? 'iki' : ''}">${l.map(({ i, p }) => `<li class="${i === e.b ? 'ben' : ''} ${e.s.aktif[i] ? '' : 'yok'}">${e.av(i)}<span>${kisa(e, i)}</span><b>${p} <small>${e.s.aktif[i] ? (e.s.oyuncu[i].bitti ? 'bitirdi' : durum(e.s.oyuncu[i])) : 'kalktı'}</small></b></li>`).join('')}</ol>`; };
const durum = (t) => (t ? `<p class="ms-durum" aria-live="polite">${t}</p>` : '');
/** Bilgisayar klavyesi: sayfa açık kaldıkça tek dinleyici durur, son çizimdeki işi çağırır. */
function klavye(yerel, is) {
  yerel.tusIs = is; if (yerel.tus) return;
  yerel.tus = (e) => { if (!yerel.tusIs || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select') || (e.key === 'Enter' && e.target.closest?.('button,a,summary'))) return; if (yerel.tusIs(e.key === 'Enter' || e.key === 'Backspace' ? e.key : kucuk(e.key))) e.preventDefault(); };
  document.addEventListener('keydown', yerel.tus);
}
const klavyeKapat = (yerel) => { if (yerel.tus) document.removeEventListener('keydown', yerel.tus); yerel.tus = null; };

/** Tam ekran oyun kabuğu: üst çubuk, oyuncular ve oyun alanı. Küçültülünce masa sayfasının içinde durur. */
const BOY = (kucuk) => `<button class="to-dugme" data-boy aria-label="${kucuk ? 'Tam ekran' : 'Tam ekrandan çık'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${kucuk ? 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5' : 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5'}"/></svg></button>`;
const kabuk = (e, { ad, alt, sag = '', durum: d, sinif }, ic) => { const l = e.s.oyuncu; return `<div data-soru-no="${e.s.oyuncu[e.b].q ?? ''}" data-tepki="${e.yerel.tepki ?? ''}" class="to-tam ${sinif} ${e.yerel.kucuk ? 'to-kucuk' : ''}">${tasUst({ geri: e.m.tur ? '#turnuva' : '#oyunlar', geriAd: 'Masadan çıkmadan geri dön', ad, alt, sag: `${sag}${BOY(e.yerel.kucuk)}` })}<ol class="to-kisi ${l.length > 4 ? 'cok' : ''}">${l.map((x, i) => `<li class="${i === e.b ? 'ben' : ''} ${e.s.aktif[i] ? '' : 'yok'}">${e.av(i)}<div><span>${kisa(e, i)}</span><b>${x.puan}</b> <small>${e.s.aktif[i] ? (x.bitti ? 'bitti' : d(x)) : 'kalktı'}</small></div></li>`).join('')}</ol><div class="to-govde">${ic}</div></div>`; };
/** Son çizilen sayfayı 3B sahneye bağlar; tam ekran kalmadıysa sahneyi kapatır. */
const sahnele = (yerel) => { const kok = document.querySelector('.ms-sayfa .to-tam'); if (kok) { yerel.uc ??= tasSahnesi(); yerel.uc.bagla(kok); } else { yerel.uc?.kapat(); yerel.uc = null; } };
const sahneKapat = (yerel) => { yerel.uc?.kapat(); yerel.uc = null; };

// ---------- Lingo ----------
const TUR_ADI = ['yok', 'yer', 'dogru'];
const ADIM = ['yok', 'yanlış yerde', 'doğru yerde'];
const tepki = (yerel, ad) => { yerel.siraNo = (yerel.siraNo ?? 0) + 1; yerel.tepki = `${ad}-${yerel.siraNo}`; };
const tahta = (k, cevap, tahmin, yaz, ret) => {
  const n = cevap.length; const bilinen = Array.from({ length: n }, (_, i) => (i === 0 || tahmin.some((t) => t[i] === cevap[i]) ? cevap[i] : ''));
  return `<div class="lg-kap"><div class="lg-tahta" style="--n:${n}" data-t3="pano" data-yazisiz data-k="pano" data-sabit data-z="-6">${Array.from({ length: HAK }, (_, r) => {
    const t = tahmin[r]; const m = t ? isaretle(t, cevap) : null; const sirada = !t && r === tahmin.length && yaz !== null;
    return Array.from({ length: n }, (_, i) => { const yazili = sirada ? yaz[i] ?? '' : ''; const h = t ? t[i] : yazili || (sirada ? bilinen[i] : ''); const imlec = sirada && i === yaz.length; const red = sirada && ret;
      const ad = t ? (t === cevap ? 'bildi' : 'ac') : yazili && i ? 'ucus' : 'domino';
      const g = t ? i * 96 : ad === 'domino' ? (r + i) * 32 : 0;
      return `<span class="lg-h" data-t3="${m ? TUR_ADI[m[i]] : !sirada ? 'bos' : yazili ? 'sirada' : 'ipucu'}" data-k="l${r}-${i}" data-hareket="${ad}" data-dalga="${(n - 1 - i) * 96 + i * 56}" data-tur="${k}" data-ret="${red || ''}" data-olay="${k}-${ad}-${yazili || ''}" ${ad === 'ucus' ? `data-kaynak="k${h}"` : ''} data-z="${imlec ? 16 : 10}" data-g="${g}" ${imlec ? 'data-canli' : ''} ${t ? `aria-label="${buyuk(h)}, ${ADIM[m[i]]}"` : ''}>${buyuk(h)}</span>`; }).join('');
  }).join('')}</div></div>`;
};
const lingoSonuc = (s, i, k) => { const t = s.oyuncu[i].tahmin[k]; return t.at(-1) === s.kelime[k] ? `${t.length}. tahmin, ${PUAN[t.length - 1]} puan` : t.length >= HAK ? 'Bilemedi' : 'Bitiremedi'; };

export const lingo = {
  not: (o, i) => `${o.s.oyuncu[i].puan} puan, ${o.s.oyuncu[i].tahmin.filter((t, k) => t.at(-1) === o.s.kelime[k]).length} kelime`,
  ciz(e) {
    const { s, b, yerel } = e; const ust = tablo(e, (x) => `${x.k + 1}/${KELIME_SAYISI}`);
    if (s.bitti) return `${ust}<section class="kart kl-ozet"><h3>Kelimeler</h3>${s.kelime.map((w, k) => `<div><b class="kl-cevap">${buyuk(w)}</b><ul>${s.oyuncu.map((_, i) => `<li><span>${kisa(e, i)}</span>${lingoSonuc(s, i, k)}</li>`).join('')}</ul></div>`).join('')}</section>`;
    if (b < 0) return `${ust}${durum('Oyun sürüyor. Kelimeler oyun bitince görünür.')}`; if (!s.aktif[b]) return ust;
    const o = s.oyuncu[b]; yerel.gor ??= o.k; const biten = yerel.gor < o.k; const k = biten ? yerel.gor : o.k; // biten kelime, devam denene kadar ekranda kalır
    if (!biten && o.bitti) return `${ust}${durum('Bütün kelimeleri bitirdin. Diğerleri bekleniyor.')}`;
    const cevap = s.kelime[k]; const l = o.tahmin[k]; if (!biten && (!yerel.yaz || yerel.yazK !== k)) { yerel.yaz = cevap[0]; yerel.yazK = k; yerel.ilk = false; }
    const anahtar = `${k}|${l.length}`; const yeni = yerel.son !== undefined && yerel.son !== anahtar && l.length; yerel.son = anahtar; const bildi = l.at(-1) === cevap; if (yeni) { efekt(bildi ? 'dogru' : biten ? 'hata' : 'tak'); tepki(yerel, bildi ? 'dogru' : 'yanlis'); }
    const renk = {}; for (const t of l) isaretle(t, cevap).forEach((m, i) => { renk[t[i]] = Math.max(renk[t[i]] ?? 0, m); });
    const mesaj = yerel.gidiyor ? 'Gönderiliyor…' : yerel.mesaj || (l.length ? '' : `${buyuk(cevap[0])} ile başlayan ${cevap.length} harfli kelimeyi bul.`);
    return kabuk(e, { ad: 'Lingo Türkiye', alt: `${k + 1}. kelime, toplam ${KELIME_SAYISI}`, sag: e.saat, durum: (x) => `${x.k + 1}/${KELIME_SAYISI}`, sinif: 'lg-tam' }, `${tahta(k, cevap, l, biten ? null : yerel.yaz, yerel.ret)}
      ${biten ? `<div class="lg-biten" role="status"><p class="to-yazi ${bildi ? 'iyi' : ''}">${bildi ? `Bildin, ${PUAN[l.length - 1]} puan!` : `Cevap <b>${buyuk(cevap)}</b> idi.`}</p><button data-t3="vurgu" data-k="ileri" data-ileri>${o.bitti ? 'Bitir' : 'Sonraki kelime'}</button></div>`
    : `<div class="lg-alt"><p class="to-yazi kl-mesaj" aria-live="polite">${mesaj || `Şimdi bilirsen ${PUAN[l.length]} puan`}</p>${tasKlavye((h) => (renk[h] === undefined ? 'tus' : ['soluk', 'yer', 'dogru'][renk[h]]))}<p class="lg-anlam"><i class="yesil"></i>doğru yerde <i class="turuncu"></i>kelimede var, yeri başka</p></div>`}`);
  },
  sonra({ o, b, yerel, oyna, ciz }) {
    sahnele(yerel); const { s } = o; if (b < 0 || !s.aktif[b] || s.bitti) { yerel.tusIs = null; return; }
    klavye(yerel, (t) => { if (t.length === 1 && !HARFLER.includes(t)) return false; lingo.bas({ s, b, yerel, oyna, ciz }, t); return true; });
  },
  /** t: harf, 'Backspace' ya da 'Enter'. */
  async bas({ s, b, yerel, oyna, ciz }, t) {
    const o = s.oyuncu[b]; if (yerel.gor < o.k) { if (t === 'Enter') { yerel.gor = o.k; yerel.son = undefined; yerel.mesaj = ''; ciz(); } return; } if (o.bitti || yerel.gidiyor) return; const cevap = s.kelime[o.k]; yerel.mesaj = ''; yerel.ret = null;
    if (t === 'Backspace') { if (yerel.yaz.length > 1) yerel.yaz = yerel.yaz.slice(0, -1); ciz(); return; }
    if (t !== 'Enter') { if (yerel.yaz.length === 1 && t === cevap[0] && !yerel.ilk) yerel.ilk = true; else if (yerel.yaz.length < cevap.length) { yerel.yaz += t; efekt('tik'); } ciz(); return; } // açık olan ilk harfi yeniden yazanın ilk basışı yutulur
    const w = yerel.yaz; const h = tahminHatasi(w, cevap) || (o.tahmin[o.k].includes(w) ? 'Bu kelimeyi denedin.' : ''); if (h) { tepki(yerel, 'yanlis'); yerel.ret = yerel.siraNo; yerel.mesaj = h; efekt('hata'); ciz(); return; }
    yerel.gidiyor = true; yerel.ilk = false; ciz(); const tamam = await oyna(`t|${o.k}|${o.tahmin[o.k].length}|${w}`, [], true); yerel.gidiyor = false; if (tamam) yerel.yaz = cevap[0]; else yerel.mesaj = 'Gönderilemedi, bağlantını kontrol edip yeniden dene.'; ciz();
  },
  tikla(c, x) { if ('boy' in x) { c.yerel.kucuk = !c.yerel.kucuk; c.ciz(); return; } const t = x.harf ?? ('sil' in x ? 'Backspace' : 'gir' in x || 'ileri' in x ? 'Enter' : ''); if (t && c.b >= 0) lingo.bas(c, t); },
  kapat(yerel) { klavyeKapat(yerel); sahneKapat(yerel); },
};

// ---------- Bir Kelime Bir İşlem ----------
const oku = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }; const sakla = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok say */ } };
const kayitAdi = (id) => `garaj-ki-${id}`; const saatYaz = (ms) => { const n = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
const adimYaz = (l) => l.map((x) => `${x.a} ${ISARET[x.o]} ${x.b} = ${x.v}`).join('<br>');
const turAdi = (q) => `${Math.floor(q / 2) + 1}. tur, ${turu(q) === 'kelime' ? 'kelime' : 'işlem'}`;
const harfTasi = (h, ek = '') => `<span class="ki-harf ${h === '*' ? 'joker' : ''}" ${ek}>${h === '*' ? '★' : buyuk(h)}</span>`;
const cevapYaz = (y, q) => (y.gec ? 'Süre dolmuştu, 0 puan' : turu(q) === 'kelime' ? (y.c ? `${y.p ? buyuk(y.c) : `${buyuk(y.c)} geçersiz`}, ${y.p} puan` : 'Boş, 0 puan') : y.v === null ? 'Boş, 0 puan' : `${y.v}, ${y.p} puan`);
const acilan = (i) => `style="--gec:${i * 72}ms"`;
const cozumYaz = (soru, q) => (turu(q) === 'kelime' ? `<p class="ki-tas">${[...soru.harf, '*'].map((h, i) => harfTasi(h, acilan(i))).join('')}</p><p>En iyi kelime: <b class="kl-cevap">${buyuk(soru.iyi)}</b></p>` : `<p>Hedef <b class="kl-cevap">${soru.hedef}</b>, sayılar ${soru.sayi.map((x, i) => `<span class="ki-harf ki-rakam" ${acilan(i)}>${x}</span>`).join(" ")}</p><p>Bir çözüm:<br>${adimYaz(adimlariCoz(soru.sayi, soru.cozum))}</p>`);

/** Yazılmakta olan cevap; sayfa yenilenirse geri gelir. sec: seçilen harf taşları [{i, h}], iyi: denenmiş en iyi kelime, adim: işlemler. */
const taslak = (yerel, id, q) => { if (yerel.t?.q !== q) { const k = oku(kayitAdi(id)); yerel.t = k?.q === q ? { ...k, sec: [], a: null, o: null } : { q, sec: [], iyi: '', adim: [], a: null, o: null }; yerel.mesaj = ''; yerel.joker = false; } return yerel.t; };
const kelimesi = (t) => t.sec.map((x) => x.h).join('');
/** Kalan taşlar: kullanılan yerler null, sonuçlar sona eklenir. */
const taslar = (soru, adim) => { const t = [...soru.sayi]; for (const x of adim) { const [, a, o, b] = /^(\d+)(\D)(\d+)$/.exec(x); const v = islemYap(t[a], o, t[b]); t[a] = null; t[b] = null; t.push(v); } return t; };

export const kelimeislem = {
  not: (o, i) => `${o.s.oyuncu[i].puan} puan`,
  ciz(e) {
    const { s, b, yerel, id, simdi } = e; const ust = tablo(e, (x) => `${x.q + 1}/${s.soru.length}`);
    if (s.bitti) return `${ust}<section class="kart kl-ozet"><h3>Sorular</h3>${s.soru.map((x, q) => `<div>${cozumYaz(x, q)}<ul>${s.oyuncu.map((y, i) => `<li><span>${kisa(e, i)}</span>${y.cevap[q] ? cevapYaz(y.cevap[q], q) : 'Cevap yok'}</li>`).join('')}</ul></div>`).join('')}</section>`;
    if (b < 0) return `${ust}${durum('Oyun sürüyor. Sorular oyun bitince görünür.')}`; if (!s.aktif[b]) return ust;
    const o = s.oyuncu[b]; const { q } = o;
    if (!o.ac && o.bitti) { const son = o.cevap.at(-1); return `${ust}${son ? `<section class="kart ki-son ${son.p ? 'iyi' : ''}" role="status"><h3>${cevapYaz(son, q - 1)}</h3>${cozumYaz(s.soru[q - 1], q - 1)}</section>` : ''}${durum('Bütün soruları bitirdin. Diğerleri bekleniyor.')}`; }
    const tam = (sag, ic) => kabuk(e, { ad: 'Bir Kelime Bir İşlem', alt: turAdi(q), sag, durum: (x) => `${Math.min(x.q + 1, s.soru.length)}/${s.soru.length}`, sinif: 'ki-tam' }, ic);
    if (!o.ac) {
      const son = o.cevap.at(-1); const kelimeMi = turu(q) === 'kelime';
      return tam('', `${son ? `<section class="to-kart ki-son" role="status" data-t3="yazitahta" data-yazisiz data-k="son" data-sabit data-z="-8"><h3 class="${son.p ? 'iyi' : ''}">${cevapYaz(son, q - 1)}</h3>${cozumYaz(s.soru[q - 1], q - 1)}</section>` : ''}<section class="to-kart ki-basla" data-t3="yazitahta" data-yazisiz data-k="kart" data-sabit data-z="-8"><h3>${turAdi(q)}</h3><div class="ki-ornek" aria-hidden="true">${(kelimeMi ? ['K', 'E', 'L', 'İ', 'M', 'E'] : ['7', '×', '5', '+', '2']).map((h, i) => `<span data-t3="${kelimeMi ? (i === 3 ? 'vurgu' : 'ahsap') : i % 2 ? 'kirmizi' : 'ahsap'}" data-k="o${q}${i}" data-hareket="dus" data-e="${[-5, 3, -2, 4, -3, 5][i]}" data-g="${i * 70}" data-z="8">${h}</span>`).join('')}</div>
        <p>${kelimeMi ? `8 harf ve bir jokerle en uzun kelimeyi yaz. ${SURE.kelime} saniyen var.` : `6 sayıyla hedefe ulaş. ${SURE.islem} saniyen var.`}</p><button data-t3="vurgu" data-k="ac" data-ac ${yerel.gidiyor ? 'disabled' : ''}>${q ? 'Sıradaki soru' : 'Başla'}</button><p class="kl-mesaj" aria-live="polite">${yerel.mesaj ?? ''}</p></section>`);
    }
    const soru = s.soru[q]; const t = taslak(yerel, id, q); const kalan = o.ac + SURE[turu(q)] * 1000 - simdi(); const sag = `<b class="ms-saat to-saat" data-soru>${saatYaz(kalan)}</b>`; const kapali = yerel.gidiyor ? 'disabled' : ''; const mesaj = `<p class="to-yazi kl-mesaj" aria-live="polite">${yerel.gidiyor ? 'Gönderiliyor…' : yerel.mesaj ?? ''}</p>`; const dugme = (v, ad, tur, acik = true) => `<button data-t3="${acik && !yerel.gidiyor ? tur : 'soluk'}" data-k="d-${v}" data-sabit data-${v} ${acik && !yerel.gidiyor ? '' : 'disabled'}>${ad}</button>`;
    if (turu(q) === 'kelime') {
      const kul = new Set(t.sec.map((x) => x.i));
      return tam(sag, `<div class="ki-istaka" data-t3="istaka" data-yazisiz data-k="istaka" data-sabit aria-label="Yazdığın kelime">${t.sec.length ? t.sec.map((x) => `<span class="ki-harf" data-t3="${x.i === 8 ? 'vurgu' : 'ahsap'}" data-k="h${q}-${x.i}" data-yer="cevap${t.sec.length}" data-cikis="dagil" data-z="22">${buyuk(x.h)}</span>`).join('') : '<small>Harflere dokunarak yaz</small>'}</div>${mesaj}
        ${yerel.joker ? `<div class="ki-joker"><p class="to-yazi">Joker hangi harf olsun?</p>${[...HARFLER].map((h) => `<button data-t3="vurgu" data-k="j${h}" data-joker="${h}">${buyuk(h)}</button>`).join('')}</div>`
    : `<div class="ki-havuz">${[...soru.harf, '*'].map((h, i) => (kul.has(i) ? `<span class="ki-harf" data-t3="bos" data-k="y${q}-${i}" data-sabit></span>` : `<button class="ki-harf" data-t3="${h === '*' ? 'vurgu' : 'ahsap'}" data-k="h${q}-${i}" data-yer="masa" data-cikis="dagil" data-hareket="dagit" data-g="${i * 45}" data-z="8" data-e="${[-2, 1.5, -1, 2, -1.5, 1, -2, 2, -1][i]}" data-tas="${i}" ${kapali} aria-label="${h === '*' ? 'Joker' : buyuk(h)}">${h === '*' ? '★' : buyuk(h)}</button>`)).join('')}</div>`}
        <div class="to-dugmeler">${dugme('sil', 'Sil', 'mavi', !!t.sec.length)}${dugme('temizle', 'Temizle', 'mavi', !!t.sec.length)}${dugme('dene', 'Dene', 'vurgu', !!t.sec.length)}</div>
        <div class="to-son"><p class="to-yazi">${t.iyi ? `En iyi kelimen <b>${buyuk(t.iyi)}</b>, ${kelimePuani(t.iyi, soru.harf)} puan` : 'Daha geçerli bir kelimen yok.'}</p>${dugme('bitir', t.iyi ? 'Bu kelimeyi ver' : 'Boş geç', 'kirmizi')}</div>`);
    }
    const l = taslar(soru, t.adim); const v = enYakin(adimlariCoz(soru.sayi, t.adim.join(',')), soru.hedef); const adimlar = adimlariCoz(soru.sayi, t.adim.join(','));
    const tas = (x, i) => (x === null ? `<span class="ki-sayi" data-t3="bos" data-k="y${q}-${i}" data-sabit></span>` : `<button class="ki-sayi" data-t3="${t.a === i ? 'vurgu' : i > 5 ? 'mavi' : 'ahsap'}" data-k="n${q}-${i}" data-cikis="dagil" data-hareket="${i < 6 ? 'dagit' : 'dog'}" ${i < 6 ? '' : `data-birles="${t.adim[i - 6].split(/\D/).map((a) => `n${q}-${a}`).join(',')}"`} data-g="${i < 6 ? i * 55 : 0}" data-z="${t.a === i ? 24 : 8}" aria-pressed="${t.a === i}" data-sayi="${i}" ${kapali}>${x}</button>`);
    return tam(sag, `<p class="ki-hedef" data-t3="yazitahta" data-k="hedef${q}" data-hareket="makara" data-z="4" aria-label="Hedef ${soru.hedef}">${soru.hedef}</p>
      <div class="ki-sayilar">${l.slice(0, 6).map(tas).join('')}</div><div class="ki-sayilar ara">${l.slice(6).map((x, i) => (x === null ? '' : tas(x, i + 6))).join('')}</div>
      <div class="ki-islem">${Object.entries(ISARET).map(([k, x]) => `<button data-t3="${t.a === null || yerel.gidiyor ? 'soluk' : t.o === k ? 'vurgu' : 'kirmizi'}" data-k="i${k}" data-sabit data-z="${t.o === k ? 18 : 0}" aria-pressed="${t.o === k}" data-islem="${k}" aria-label="${{ '+': 'topla', '-': 'çıkar', '*': 'çarp', '/': 'böl' }[k]}" ${t.a === null || yerel.gidiyor ? 'disabled' : ''}>${x}</button>`).join('')}</div>${mesaj}
      <p class="to-yazi ki-adim">${adimlar.length ? adimlar.map((x) => `<span>${adimYaz([x])}</span>`).join('') : 'Bir sayıya, sonra işleme, sonra ikinci sayıya dokun.'}</p>
      <div class="to-dugmeler">${dugme('sil', 'Geri al', 'mavi', !!t.adim.length)}${dugme('temizle', 'Baştan', 'mavi', !!t.adim.length)}${dugme('bitir', v === null ? 'Boş geç' : 'Sonucu ver', v === soru.hedef ? 'vurgu' : 'kirmizi')}</div>
      <p class="to-yazi">${v === null ? 'Daha bir sonucun yok.' : `En yakın sonucun <b>${v}</b>, ${islemPuani(v, soru.hedef)} puan`}</p>`);
  },
  sonra({ o, b, yerel, oyna, ciz, id, simdi }) {
    clearInterval(yerel.saat); sahnele(yerel); const { s } = o;
    const sonuc = s.oyuncu[b]?.cevap?.length;
    if (yerel.sonuc !== undefined && sonuc > yerel.sonuc) yerel.acilis = performance.now();
    if (yerel.acilis && performance.now() - yerel.acilis < 1100) {
      const kart = document.querySelector('.ms-sayfa .ki-son');
      kart?.style.setProperty('--yas', `${performance.now() - yerel.acilis}ms`); kart?.classList.add('ki-ac');
    }
    yerel.sonuc = sonuc;
    if (b < 0 || !s.aktif[b] || s.bitti) { yerel.tusIs = null; return; } const y = s.oyuncu[b]; const c = { s, b, yerel, oyna, ciz, id };
    klavye(yerel, (t) => { if (!y.ac) { if (t !== 'Enter' || y.bitti) return false; kelimeislem.is(c, 'ac'); return true; } if (t === 'Backspace') { kelimeislem.is(c, 'sil'); return true; } if (turu(y.q) !== 'kelime') return false; if (t === 'Enter') { kelimeislem.is(c, 'dene'); return true; } if (t.length !== 1 || !HARFLER.includes(t)) return false; kelimeislem.harfle(c, t); return true; });
    if (!y.ac) return; const son = y.ac + SURE[turu(y.q)] * 1000;
    const bak = () => { const k = son - simdi(); const el = document.querySelector('[data-soru]'); if (el) { el.textContent = saatYaz(k); el.classList.toggle('az', k < 10000); } if (k <= 0 && !yerel.gidiyor) { clearInterval(yerel.saat); yerel.uc?.tepkiVer('sure'); kelimeislem.is(c, 'bitir'); } }; yerel.saat = setInterval(bak, 250); bak();
  },
  /** Klavyeden harf: o harften boş taş varsa onu, yoksa jokeri kullanır. */
  harfle({ s, b, yerel, ciz, id }, h) { const { q } = s.oyuncu[b]; const t = taslak(yerel, id, q); if (yerel.gidiyor) return; const bos = (i) => !t.sec.some((x) => x.i === i); const { harf } = s.soru[q]; let i = harf.findIndex((x, n) => x === h && bos(n)); if (i < 0 && bos(8)) i = 8; if (i < 0) return; t.sec.push({ i, h }); yerel.joker = false; yerel.mesaj = ''; efekt('tik'); ciz(); },
  async is({ s, b, yerel, oyna, ciz, id }, k, v) {
    const y = s.oyuncu[b]; if (yerel.gidiyor || y.bitti) return; const gonder = async (h) => { yerel.gidiyor = true; ciz(); const tamam = await oyna(h, [], true); yerel.gidiyor = false; yerel.mesaj = tamam ? '' : 'Gönderilemedi, bağlantını kontrol edip yeniden dene.'; if (tamam) ciz(); else yerel.yenile = setTimeout(ciz, 1500); };
    if (k === 'ac') { if (!y.ac) await gonder(`s|${y.q}`); return; } if (!y.ac) return; const soru = s.soru[y.q]; const t = taslak(yerel, id, y.q); yerel.mesaj = '';
    if (turu(y.q) === 'kelime') {
      if (k === 'tas') { if (v === 8) yerel.joker = !yerel.joker; else if (!t.sec.some((x) => x.i === v)) { t.sec.push({ i: v, h: soru.harf[v] }); yerel.joker = false; efekt('tik'); } }
      if (k === 'joker') { if (!t.sec.some((x) => x.i === 8)) t.sec.push({ i: 8, h: v }); yerel.joker = false; efekt('tik'); }
      if (k === 'sil') t.sec.pop(); if (k === 'temizle') t.sec = [];
      const w = kelimesi(t); const p = kelimePuani(w, soru.harf);
      if (k === 'dene') { tepki(yerel, p ? 'dogru' : 'yanlis'); if (!p) { yerel.mesaj = w.length < 3 ? 'En az 3 harfli bir kelime yaz.' : `${buyuk(w)} sözlükte yok.`; efekt('hata'); } else { const eski = kelimePuani(t.iyi, soru.harf); yerel.mesaj = p > eski ? `${buyuk(w)} geçerli, ${p} puan.` : `${buyuk(w)} geçerli ama daha iyisini buldun.`; if (p > eski) t.iyi = w; efekt('dogru'); t.sec = []; } }
      if (k === 'bitir') { if (p > kelimePuani(t.iyi, soru.harf)) t.iyi = w; await gonder(`c|${y.q}|${t.iyi}`); return; } // yazılı duran geçerli kelime de sayılır
    } else {
      const l = taslar(soru, t.adim);
      if (k === 'sayi') {
        if (t.a === null || t.a === v || !t.o) { t.a = t.a === v ? null : v; t.o = null; } else {
          const x = islemYap(l[t.a], t.o, l[v]); if (x === null) { tepki(yerel, 'yanlis'); yerel.mesaj = t.o === '/' ? `${l[t.a]}, ${l[v]} sayısına tam bölünmüyor.` : t.o === '-' ? 'Sonuç sıfırdan büyük olmalı.' : 'Sonuç çok büyük.'; efekt('hata'); } else { t.adim.push(`${t.a}${t.o}${v}`); efekt(x === soru.hedef ? 'dogru' : 'tak'); if (x === soru.hedef) { tepki(yerel, 'dogru'); yerel.mesaj = 'Tam isabet!'; } t.a = t.adim.length < 5 && x !== soru.hedef ? 5 + t.adim.length : null; } t.o = null;
        }
      }
      if (k === 'islem' && t.a !== null) t.o = v; if (k === 'sil') { t.adim.pop(); t.a = null; t.o = null; } if (k === 'temizle') { t.adim = []; t.a = null; t.o = null; }
      if (k === 'bitir') { await gonder(`c|${y.q}|${t.adim.join(',')}`); return; }
    }
    sakla(kayitAdi(id), { q: t.q, iyi: t.iyi, adim: t.adim }); ciz();
  },
  tikla(c, x) { if ('boy' in x) { c.yerel.kucuk = !c.yerel.kucuk; c.ciz(); return; } if (c.b < 0) return; const [k] = ['ac', 'dene', 'bitir', 'sil', 'temizle', 'tas', 'sayi', 'islem', 'joker'].filter((a) => a in x); if (k) kelimeislem.is(c, k, ['tas', 'sayi'].includes(k) ? Number(x[k]) : x[k]); },
  kapat(yerel) { clearTimeout(yerel.yenile); clearInterval(yerel.saat); klavyeKapat(yerel); sahneKapat(yerel); },
};

const HARF = 'font-family="Archivo Black,sans-serif" text-anchor="middle" stroke="none"';
export const KELIME_SIMGE = {
  lingo: `<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><g stroke="#141210" stroke-width="2.4"><rect x="3" y="13" width="19" height="19" rx="3" fill="#c9281f"/><rect x="23" y="13" width="19" height="19" rx="3" fill="#2f6db5"/><circle cx="32.500" cy="22.500" r="8" fill="#ffd23f" stroke="none"/></g><g ${HARF} font-size="13"><text x="12.500" y="27.300" fill="#fffaf0">L</text><text x="32.500" y="27.300" fill="#141210">N</text></g></svg>`,
  kelimeislem: `<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><g stroke="#141210" stroke-width="2.4"><rect x="4" y="4" width="22" height="22" rx="4" fill="#fffaf0"/><rect x="19" y="19" width="22" height="22" rx="4" fill="#ffd23f"/></g><g ${HARF} fill="#141210"><text x="15" y="20.500" font-size="15">A</text><text x="30" y="35.500" font-size="15">+</text></g></svg>`,
};
