import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
// Garaj — Lingo Türkiye ve Bir Kelime Bir İşlem ekranları.
import { HAK, KELIME_SAYISI, PUAN, isaretle, tahminHatasi } from '../masa/lingo.js';
import { SURE, turu, kelimePuani, adimlariCoz, enYakin, islemPuani, islemYap } from '../masa/kelimeislem.js';
import { buyuk, kucuk, HARFLER } from '../masa/kelime-ortak.js';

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

// ---------- Lingo ----------
const TUSLAR = ['ertyuıopğü', 'asdfghjklşi', '<zcvbnmöç>'];
const ADIM = ['yok', 'yanlış yerde', 'doğru yerde'];
const tahta = (cevap, tahmin, { yaz = null, yeni = -1 } = {}) => {
  const n = cevap.length; const bilinen = Array.from({ length: n }, (_, i) => (i === 0 || tahmin.some((t) => t[i] === cevap[i]) ? cevap[i] : ''));
  return `<div class="lg-tahta" style="--n:${n}">${Array.from({ length: HAK }, (_, r) => {
    const t = tahmin[r]; if (t) { const m = isaretle(t, cevap); return `<div class="lg-satir ${r === yeni ? 'yeni' : ''}">${[...t].map((h, i) => `<span class="lg-h m${m[i]}" style="--i:${i}" aria-label="${buyuk(h)}, ${ADIM[m[i]]}"><b>${buyuk(h)}</b></span>`).join('')}</div>`; }
    const sirada = r === tahmin.length && yaz !== null; return `<div class="lg-satir ${sirada ? 'sirada' : ''}">${Array.from({ length: n }, (_, i) => { const h = sirada ? yaz[i] ?? '' : ''; return `<span class="lg-h ${h ? '' : 'ipucu'} ${sirada && i === yaz.length ? 'imlec' : ''}"><b>${buyuk(h || (sirada ? bilinen[i] : ''))}</b></span>`; }).join('')}</div>`;
  }).join('')}</div>`;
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
    const anahtar = `${k}|${l.length}`; const yeni = yerel.son !== undefined && yerel.son !== anahtar && l.length ? l.length - 1 : -1; yerel.son = anahtar; if (yeni >= 0) { const bildi = l.at(-1) === cevap; efekt(bildi ? 'dogru' : biten ? 'hata' : 'tak'); if (bildi) gorsel('yildiz'); }
    const renk = {}; for (const t of l) isaretle(t, cevap).forEach((m, i) => { renk[t[i]] = Math.max(renk[t[i]] ?? 0, m); }); const bildi = l.at(-1) === cevap;
    const mesaj = yerel.gidiyor ? 'Gönderiliyor…' : yerel.mesaj || (l.length ? '' : `${buyuk(cevap[0])} ile başlayan ${cevap.length} harfli kelimeyi bul.`);
    return `${ust}<div class="lg-oyun"><p class="lg-ust"><b>${k + 1}. kelime</b><span>${biten ? '' : `Şimdi bilirsen ${PUAN[l.length]} puan`}</span></p>${tahta(cevap, l, { yaz: biten ? null : yerel.yaz, yeni })}
      ${biten ? `<div class="lg-biten ${bildi ? 'bildi' : ''}" role="status"><p>${bildi ? `Bildin, ${PUAN[l.length - 1]} puan!` : `Cevap <b>${buyuk(cevap)}</b> idi.`}</p><button class="ana" data-ileri>${o.bitti ? 'Bitir' : 'Sonraki kelime'}</button></div>`
    : `<p class="kl-mesaj" aria-live="polite">${mesaj}</p><div class="lg-klavye">${TUSLAR.map((r) => `<div>${[...r].map((h) => (h === '<' ? '<button class="kucuk genis" data-sil aria-label="Sil">⌫</button>' : h === '>' ? '<button class="kucuk ana genis" data-gir aria-label="Tahmini gönder">Gir</button>' : `<button class="kucuk ${renk[h] === undefined ? '' : `m${renk[h]}`}" data-harf="${h}">${buyuk(h)}</button>`)).join('')}</div>`).join('')}</div>`}
      <p class="not lg-anlam"><span class="lg-h m2"><b>A</b></span><span>doğru yerde</span><span class="lg-h m1"><b>A</b></span><span>kelimede var, yeri başka</span></p></div>`;
  },
  sonra({ o, b, yerel, oyna, ciz }) {
    const { s } = o; if (b < 0 || !s.aktif[b] || s.bitti) { yerel.tusIs = null; return; }
    klavye(yerel, (t) => { if (t.length === 1 && !HARFLER.includes(t)) return false; lingo.bas({ s, b, yerel, oyna, ciz }, t); return true; });
  },
  /** t: harf, 'Backspace' ya da 'Enter'. */
  async bas({ s, b, yerel, oyna, ciz }, t) {
    const o = s.oyuncu[b]; if (yerel.gor < o.k) { if (t === 'Enter') { yerel.gor = o.k; yerel.son = undefined; yerel.mesaj = ''; ciz(); } return; } if (o.bitti || yerel.gidiyor) return; const cevap = s.kelime[o.k]; yerel.mesaj = '';
    if (t === 'Backspace') { if (yerel.yaz.length > 1) yerel.yaz = yerel.yaz.slice(0, -1); ciz(); return; }
    if (t !== 'Enter') { if (yerel.yaz.length === 1 && t === cevap[0] && !yerel.ilk) yerel.ilk = true; else if (yerel.yaz.length < cevap.length) { yerel.yaz += t; efekt('tik'); } ciz(); return; } // açık olan ilk harfi yeniden yazanın ilk basışı yutulur
    const w = yerel.yaz; const h = tahminHatasi(w, cevap) || (o.tahmin[o.k].includes(w) ? 'Bu kelimeyi denedin.' : ''); if (h) { yerel.mesaj = h; efekt('hata'); ciz(); return; }
    yerel.gidiyor = true; yerel.ilk = false; ciz(); const tamam = await oyna(`t|${o.k}|${o.tahmin[o.k].length}|${w}`, [], true); yerel.gidiyor = false; if (tamam) yerel.yaz = cevap[0]; else yerel.mesaj = 'Gönderilemedi, bağlantını kontrol edip yeniden dene.'; ciz();
  },
  tikla(c, x) { const t = x.harf ?? ('sil' in x ? 'Backspace' : 'gir' in x || 'ileri' in x ? 'Enter' : ''); if (t && c.b >= 0) lingo.bas(c, t); },
  kapat: klavyeKapat,
};

// ---------- Bir Kelime Bir İşlem ----------
const oku = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }; const sakla = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok say */ } };
const kayitAdi = (id) => `garaj-ki-${id}`; const saatYaz = (ms) => { const n = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
const adimYaz = (l) => l.map((x) => `${x.a} ${ISARET[x.o]} ${x.b} = ${x.v}`).join('<br>');
const turAdi = (q) => `${Math.floor(q / 2) + 1}. tur, ${turu(q) === 'kelime' ? 'kelime' : 'işlem'}`;
const harfTasi = (h, ek = '') => `<span class="ki-harf ${h === '*' ? 'joker' : ''}" ${ek}>${h === '*' ? '★' : buyuk(h)}</span>`;
const cevapYaz = (y, q) => (y.gec ? 'Süre dolmuştu, 0 puan' : turu(q) === 'kelime' ? (y.c ? `${y.p ? buyuk(y.c) : `${buyuk(y.c)} geçersiz`}, ${y.p} puan` : 'Boş, 0 puan') : y.v === null ? 'Boş, 0 puan' : `${y.v}, ${y.p} puan`);
const cozumYaz = (soru, q) => (turu(q) === 'kelime' ? `<p class="ki-tas">${[...soru.harf, '*'].map((h) => harfTasi(h)).join('')}</p><p>En iyi kelime: <b class="kl-cevap">${buyuk(soru.iyi)}</b></p>` : `<p>Hedef <b class="kl-cevap">${soru.hedef}</b>, sayılar ${soru.sayi.join(', ')}</p><p>Bir çözüm:<br>${adimYaz(adimlariCoz(soru.sayi, soru.cozum))}</p>`);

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
    if (!o.ac) {
      const son = o.cevap.at(-1); const sonHtml = son ? `<section class="kart ki-son ${son.p ? 'iyi' : ''}" role="status"><h3>${cevapYaz(son, q - 1)}</h3>${cozumYaz(s.soru[q - 1], q - 1)}</section>` : ''; if (o.bitti) return `${ust}${sonHtml}${durum('Bütün soruları bitirdin. Diğerleri bekleniyor.')}`;
      return `${ust}${sonHtml}<section class="kart ki-basla"><h3>${turAdi(q)}</h3><p>${turu(q) === 'kelime' ? `8 harf ve bir jokerle en uzun kelimeyi yaz. ${SURE.kelime} saniyen var.` : `6 sayıyla hedefe ulaş. ${SURE.islem} saniyen var.`}</p><button class="ana" data-ac ${yerel.gidiyor ? 'disabled' : ''}>${q ? 'Sıradaki soru' : 'Başla'}</button><p class="kl-mesaj" aria-live="polite">${yerel.mesaj ?? ''}</p></section>`;
    }
    const soru = s.soru[q]; const t = taslak(yerel, id, q); const kalan = o.ac + SURE[turu(q)] * 1000 - simdi(); const bas = `<p class="ki-ust"><b>${turAdi(q)}</b><b class="ms-saat" data-soru>${saatYaz(kalan)}</b></p>`; const kapali = yerel.gidiyor ? 'disabled' : ''; const mesaj = `<p class="kl-mesaj" aria-live="polite">${yerel.gidiyor ? 'Gönderiliyor…' : yerel.mesaj ?? ''}</p>`;
    if (turu(q) === 'kelime') {
      const kul = new Set(t.sec.map((x) => x.i));
      return `${ust}<div class="ki-oyun">${bas}<div class="ki-yazi" aria-label="Yazdığın kelime">${t.sec.length ? t.sec.map((x) => `<span class="ki-harf ${x.i === 8 ? 'joker' : ''}">${buyuk(x.h)}</span>`).join('') : '<small>Harflere dokunarak yaz</small>'}</div>
        <div class="ki-tas">${[...soru.harf, '*'].map((h, i) => `<button class="kucuk ki-harf ${h === '*' ? 'joker' : ''}" data-tas="${i}" ${kul.has(i) || yerel.gidiyor ? 'disabled' : ''} aria-label="${h === '*' ? 'Joker' : buyuk(h)}">${h === '*' ? '★' : buyuk(h)}</button>`).join('')}</div>
        ${yerel.joker ? `<div class="ki-joker"><p>Joker hangi harf olsun?</p>${[...HARFLER].map((h) => `<button class="kucuk" data-joker="${h}">${buyuk(h)}</button>`).join('')}</div>` : ''}${mesaj}
        <div class="ki-tus"><button data-sil ${kapali}>Sil</button><button data-temizle ${kapali}>Temizle</button><button class="ana" data-dene ${kapali}>Dene</button></div>
        <p class="ki-iyi">${t.iyi ? `En iyi kelimen <b>${buyuk(t.iyi)}</b>, ${kelimePuani(t.iyi, soru.harf)} puan` : 'Daha geçerli bir kelimen yok.'}</p><button data-bitir ${kapali}>${t.iyi ? 'Bu kelimeyi ver' : 'Boş geç'}</button></div>`;
    }
    const l = taslar(soru, t.adim); const v = enYakin(adimlariCoz(soru.sayi, t.adim.join(',')), soru.hedef);
    return `${ust}<div class="ki-oyun">${bas}<p class="ki-hedef"><small>Hedef</small><b>${soru.hedef}</b></p><div class="ki-tas sayi">${l.map((x, i) => (x === null ? (i < 6 ? '<span class="ki-bos"></span>' : '') : `<button class="kucuk ki-sayi ${i > 5 ? 'ara-sonuc' : ''} ${t.a === i ? 'secili' : ''}" aria-pressed="${t.a === i}" data-sayi="${i}" ${kapali}>${x}</button>`)).join('')}</div>
      <div class="ki-islem">${Object.entries(ISARET).map(([k, x]) => `<button class="kucuk ${t.o === k ? 'secili' : ''}" aria-pressed="${t.o === k}" data-islem="${k}" aria-label="${{ '+': 'topla', '-': 'çıkar', '*': 'çarp', '/': 'böl' }[k]}" ${t.a === null || yerel.gidiyor ? 'disabled' : ''}>${x}</button>`).join('')}</div>${mesaj}
      <p class="ki-adim">${adimYaz(adimlariCoz(soru.sayi, t.adim.join(','))) || 'Bir sayıya, sonra işleme, sonra ikinci sayıya dokun.'}</p><div class="ki-tus"><button data-sil ${t.adim.length && !yerel.gidiyor ? '' : 'disabled'}>Geri al</button><button data-temizle ${t.adim.length && !yerel.gidiyor ? '' : 'disabled'}>Baştan</button></div>
      <p class="ki-iyi">${v === null ? 'Daha bir sonucun yok.' : `En yakın sonucun <b>${v}</b>, ${islemPuani(v, soru.hedef)} puan`}</p><button class="${v === soru.hedef ? 'ana' : ''}" data-bitir ${kapali}>${v === null ? 'Boş geç' : 'Bu sonucu ver'}</button></div>`;
  },
  sonra({ o, b, yerel, oyna, ciz, id, simdi }) {
    clearInterval(yerel.saat); const { s } = o; if (b < 0 || !s.aktif[b] || s.bitti) { yerel.tusIs = null; return; } const y = s.oyuncu[b]; const c = { s, b, yerel, oyna, ciz, id };
    klavye(yerel, (t) => { if (!y.ac) { if (t !== 'Enter' || y.bitti) return false; kelimeislem.is(c, 'ac'); return true; } if (t === 'Backspace') { kelimeislem.is(c, 'sil'); return true; } if (turu(y.q) !== 'kelime') return false; if (t === 'Enter') { kelimeislem.is(c, 'dene'); return true; } if (t.length !== 1 || !HARFLER.includes(t)) return false; kelimeislem.harfle(c, t); return true; });
    if (!y.ac) return; const son = y.ac + SURE[turu(y.q)] * 1000;
    const bak = () => { const k = son - simdi(); const el = document.querySelector('[data-soru]'); if (el) { el.textContent = saatYaz(k); el.classList.toggle('az', k < 10000); } if (k <= 0 && !yerel.gidiyor) { clearInterval(yerel.saat); kelimeislem.is(c, 'bitir'); } }; yerel.saat = setInterval(bak, 250); bak();
  },
  /** Klavyeden harf: o harften boş taş varsa onu, yoksa jokeri kullanır. */
  harfle({ s, b, yerel, ciz, id }, h) { const { q } = s.oyuncu[b]; const t = taslak(yerel, id, q); if (yerel.gidiyor) return; const bos = (i) => !t.sec.some((x) => x.i === i); const { harf } = s.soru[q]; let i = harf.findIndex((x, n) => x === h && bos(n)); if (i < 0 && bos(8)) i = 8; if (i < 0) return; t.sec.push({ i, h }); yerel.joker = false; yerel.mesaj = ''; efekt('tik'); ciz(); },
  async is({ s, b, yerel, oyna, ciz, id }, k, v) {
    const y = s.oyuncu[b]; if (yerel.gidiyor || y.bitti) return; const gonder = async (h) => { yerel.gidiyor = true; ciz(); const tamam = await oyna(h, [], true); yerel.gidiyor = false; yerel.mesaj = tamam ? '' : 'Gönderilemedi, bağlantını kontrol edip yeniden dene.'; if (tamam) ciz(); else setTimeout(ciz, 1500); };
    if (k === 'ac') { if (!y.ac) await gonder(`s|${y.q}`); return; } if (!y.ac) return; const soru = s.soru[y.q]; const t = taslak(yerel, id, y.q); yerel.mesaj = '';
    if (turu(y.q) === 'kelime') {
      if (k === 'tas') { if (v === 8) yerel.joker = !yerel.joker; else if (!t.sec.some((x) => x.i === v)) { t.sec.push({ i: v, h: soru.harf[v] }); yerel.joker = false; efekt('tik'); } }
      if (k === 'joker') { if (!t.sec.some((x) => x.i === 8)) t.sec.push({ i: 8, h: v }); yerel.joker = false; efekt('tik'); }
      if (k === 'sil') t.sec.pop(); if (k === 'temizle') t.sec = [];
      const w = kelimesi(t); const p = kelimePuani(w, soru.harf);
      if (k === 'dene') { if (!p) { yerel.mesaj = w.length < 3 ? 'En az 3 harfli bir kelime yaz.' : `${buyuk(w)} sözlükte yok.`; efekt('hata'); } else { const eski = kelimePuani(t.iyi, soru.harf); yerel.mesaj = p > eski ? `${buyuk(w)} geçerli, ${p} puan.` : `${buyuk(w)} geçerli ama daha iyisini buldun.`; if (p > eski) t.iyi = w; efekt('dogru'); t.sec = []; } }
      if (k === 'bitir') { if (p > kelimePuani(t.iyi, soru.harf)) t.iyi = w; await gonder(`c|${y.q}|${t.iyi}`); return; } // yazılı duran geçerli kelime de sayılır
    } else {
      const l = taslar(soru, t.adim);
      if (k === 'sayi') {
        if (t.a === null || t.a === v || !t.o) { t.a = t.a === v ? null : v; t.o = null; } else {
          const x = islemYap(l[t.a], t.o, l[v]); if (x === null) { yerel.mesaj = t.o === '/' ? `${l[t.a]}, ${l[v]} sayısına tam bölünmüyor.` : t.o === '-' ? 'Sonuç sıfırdan büyük olmalı.' : 'Sonuç çok büyük.'; efekt('hata'); } else { t.adim.push(`${t.a}${t.o}${v}`); efekt(x === soru.hedef ? 'dogru' : 'tak'); if (x === soru.hedef) { gorsel('yildiz'); yerel.mesaj = 'Tam isabet!'; } t.a = t.adim.length < 5 && x !== soru.hedef ? 5 + t.adim.length : null; } t.o = null;
        }
      }
      if (k === 'islem' && t.a !== null) t.o = v; if (k === 'sil') { t.adim.pop(); t.a = null; t.o = null; } if (k === 'temizle') { t.adim = []; t.a = null; t.o = null; }
      if (k === 'bitir') { await gonder(`c|${y.q}|${t.adim.join(',')}`); return; }
    }
    sakla(kayitAdi(id), { q: t.q, iyi: t.iyi, adim: t.adim }); ciz();
  },
  tikla(c, x) { if (c.b < 0) return; const [k] = ['ac', 'dene', 'bitir', 'sil', 'temizle', 'tas', 'sayi', 'islem', 'joker'].filter((a) => a in x); if (k) kelimeislem.is(c, k, ['tas', 'sayi'].includes(k) ? Number(x[k]) : x[k]); },
  kapat(yerel) { clearInterval(yerel.saat); klavyeKapat(yerel); },
};

const HARF = 'font-family="Archivo Black,sans-serif" text-anchor="middle" stroke="none"';
export const KELIME_SIMGE = {
  lingo: `<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><g stroke="#141210" stroke-width="2.4"><rect x="3" y="13" width="19" height="19" rx="3" fill="#c9281f"/><rect x="23" y="13" width="19" height="19" rx="3" fill="#2f6db5"/><circle cx="32.500" cy="22.500" r="8" fill="#ffd23f" stroke="none"/></g><g ${HARF} font-size="13"><text x="12.500" y="27.300" fill="#fffaf0">L</text><text x="32.500" y="27.300" fill="#141210">N</text></g></svg>`,
  kelimeislem: `<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><g stroke="#141210" stroke-width="2.4"><rect x="4" y="4" width="22" height="22" rx="4" fill="#fffaf0"/><rect x="19" y="19" width="22" height="22" rx="4" fill="#ffd23f"/></g><g ${HARF} fill="#141210"><text x="15" y="20.500" font-size="15">A</text><text x="30" y="35.500" font-size="15">+</text></g></svg>`,
};
