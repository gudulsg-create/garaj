import { katEki, coinKati, katYazi } from './onemli-gun.js';
import { oyunSimge } from './oyun-resim.js';
import { efekt } from './efekt.js';
import { sonucEfekti, masaEfekti } from './masa-efekt.js';
import { takdim } from './toren.js';
import { kapaliMasa } from './kapali-masa.js';
// Garaj — çok kişilik masa ekranı: oturma, dağıtma, oyun, süre ve sonuç (101, batak, poker, Antep Turu, İstif, Kapak Maçı, sudoku).
// Deste, dağıtan telefonda karıştırılıp gizli yere yazılır; herkes yalnız kendi kartını okuyabilir (firebase/database.rules.json).
import { kasaSesi, zarSesi, dagitimSesi } from './kasa-sesi.js';
import { onlineMumkun, yaz as yazB, sil as silB, oku as okuB, dinle as dinleB } from './bulut.js';
import { aktifUye as uyeA, uyeDinle as uyeD, avatarHtml, fotoAl } from './online.js';
import { coinDinle as coinD, coinVerisi as coinV, kullanilabilir as kullanK, simdi as simdiA, baglantiHatasi } from './coin.js';
import { sohbetKur } from './sohbet.js';
import { SURELER, SURELER_101, KENDI_GECER } from '../masa/masa-mantik.js';
import { atilacakTas } from '../masa/yuzbir.js';
import { hedefi } from '../masa/kapak.js';
import { sonucBekle } from './sonuc-bekle.js';
import { davetAlani } from './davet.js';
import { KMASA, KNEDEN, TOPLU, GEC, masaSuresi, sureliMi, sinir, yeterli, kmasaDurumu, kmasaOynat, oturanlar, karistir } from '../masa/kmasa-mantik.js';
import { EKRAN } from './kmasa-ekran.js';
import { gunluk } from './turnuva-mantik.js';
import { devamId, oturIste, oturIstendi, devamDugmesi } from './devam.js';
import { cikisSorusu } from './masa-cikis-mantik.js';
import { masaCikisi } from './masa-cikis.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n) => Math.round(n).toLocaleString('tr-TR'); const ZAMAN = { '.sv': 'timestamp' };
const kalanYaz = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)} sa ${Math.floor((s % 3600) / 60)} dk` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
/** Zarı hamlenin sunucu saatinden çıkan oyunlar: kendi hamlem onaylanana kadar telefonun tahmini saatiyle yanlış zar görünürdü, o yüzden beklenir. */
const SAATLI = ['zar', 'antep'];
export const ekAdi = (m) => KMASA[m.oyun]?.ek.find(([k]) => k === m.ek)?.[1] ?? (m.oyun === 'kapak' ? `${hedefi(m.ek)} gol` : '');
export const sureYaz = (m) => (!sureliMi(m) ? 'Süresiz' : TOPLU[m.oyun] ? `En çok ${Math.ceil(TOPLU[m.oyun] / 60)} dakika` : [...SURELER, ...SURELER_101].find((s) => s.sn === m.sure)?.ad ?? '');

/** ort verilirse (misafir masası) kimlik, kayıt yeri ve veriler oradan gelir; verilmezse üye ve coin defteri kullanılır. */
export function kmasaSayfasi(dis, id, ort = {}) {
  const { aktifUye = uyeA, uyeDinle = uyeD, coinDinle = coinD, coinVerisi = coinV, kullanilabilir = kullanK, simdi = simdiA, KOK = 'kmasa', HAMLE = 'khamle', KART = '', misafir = false, bot = false, imza = () => ({}), baglan = null } = ort; const { yaz, sil, oku, dinle } = ort.depo ?? { yaz: yazB, sil: silB, oku: okuB, dinle: dinleB }; const bahsi = (m) => (m.tur ? 0 : m.bahis); const suresiz = (m) => (bot && !TOPLU[m.oyun]) || !sureliMi(m); const gecen = (m) => kalanYaz((m.sonuc?.z ?? simdi()) - m.basla.z); const tekBasina = () => o.kim.length === 1;
  const kok = document.createElement('div'); const sohbetYeri = document.createElement('div'); sohbetYeri.className = 'ms-sohbet'; dis.append(kok, sohbetYeri);
  let kapandi = false; let o = null; let hata = ''; let mesgul = false; let yolda = 0; let gelen = null; let bekleniyor = false; let kapatSohbet = null; let hamleler = null; let acik = null; const deste = {}; const gizli = {}; const kapat = []; const dinlenen = new Set(); const isler = new Map(); let takdimKapat; let oncekiN = -1; let koltuk; let sonucGoruldu; const yerel = {};
  const masa = () => { const m = coinVerisi().kmasalar[id]; return kapaliMasa(m?.oyun) ? null : m; }; const ad = (u) => esc(coinVerisi().uyeler[u]?.ad ?? u ?? ''); const av = (u) => avatarHtml(u, coinVerisi().uyeler[u]?.ad ?? '?');
  const cerceve = (b, ic) => `<div class="on-sayfa ms-sayfa"><div class="oyunust"><a class="kucuk geri" href="${masa()?.tur ? '#turnuva' : '#oyunlar'}">← ${masa()?.tur ? 'Turnuva' : 'Oyunlar'}</a><h2>${b}</h2></div>${ic}</div>`;
  const ben = () => o?.no[aktifUye()?.id] ?? -1; const oyundayim = () => ben() >= 0 && o.s.aktif[ben()];

  async function izle(yol, al) { if (dinlenen.has(yol)) return; dinlenen.add(yol); try { const k = await dinle(yol, (v) => { al(v); ciz(); }, () => { dinlenen.delete(yol); }); if (kapandi) k(); else kapat.push(k); } catch { dinlenen.delete(yol); } }
  /** Aynı işi (dağıtma, açma, sonuç) her telefon dener; sırayla gecikirler, ilk yazan geçerli olur. */
  function planla(ad_, ms, is) { if (isler.has(ad_)) return; isler.set(ad_, setTimeout(async () => { if (kapandi) return; try { await is(); } catch { /* başkası yapmış */ } setTimeout(() => { isler.delete(ad_); ciz(); }, 2500); }, ms)); }

  /** Kartın değeri: açılmışsa herkese, değilse yalnız bendeyse. */
  const bak = (ref, el = o.s.el) => { const v = o.deger(el, ref); if (v !== null) return v; const [a, j] = ref.split('-'); return (a === 'p' ? gizli[el]?.p?.[j] : Number(a) === ben() ? gizli[el]?.e?.[j] : null) ?? null; };
  const acYol = (ref) => { const [a, j] = ref.split('-'); return `${KART}acik/${id}/${o.s.el}/${a === 'p' ? 'p' : `e/${o.kim[a].k}`}/${j}`; };
  const ac = (refler) => Promise.all(refler.filter((r) => o.deger(o.s.el, r) === null).map(async (r) => { const v = bak(r); if (v === null) throw new Error('Kart daha gelmedi'); await yaz(acYol(r), v); }));

  async function oyna(kod, refler = [], yarisli = false) {
    const saatli = SAATLI.includes(masa().oyun); if ((mesgul && !yarisli) || (saatli && yolda)) return false; if (saatli && kod === 'z') zarSesi(); const u = aktifUye().id; if (!yarisli) { mesgul = true; hata = ''; ciz(); } let tamam = false; yolda++; if (saatli) ciz();
    try { await ac(refler); let no_ = o.n; for (let d = 0; ; d++) { try { await yaz(`${HAMLE}/${id}/${no_}`, { h: kod, u, z: ZAMAN }); break; } catch (e) { if (!yarisli || d > 8) throw e; no_ = Math.max(no_ + 1, o.n); } } tamam = true; } catch (e) { if (!yarisli) hata = /permission/i.test(e.message) ? 'Hamle kaydedilmedi, tekrar dene.' : `Hamle kaydedilmedi: ${e.message}`; }
    yolda--; if (!yolda && gelen) hamleler = gelen; if (!yarisli) mesgul = false; ciz(); return tamam;
  }

  /** 101'de sürem doldu: çekmediysem taş çekilir, sonra en işe yaramaz taş atılır. */
  async function otoAt() {
    const { s } = o; const b = ben(); if (!yerel.oto || mesgul || s.bitti || s.faz !== 'oyna' || s.sira !== b) return;
    if (!s.cekti) { await oyna('c'); return; }
    if (s.alinan && !s.actiBu && s.tas[b].includes(s.alinan.ref)) { await oyna('z'); return; }
    const l = s.tas[b].map((ref) => ({ ref, t: bak(ref) })); if (l.some((x) => x.t === null)) return;
    const ref = atilacakTas(l, s.okey, s.acti[b]); if (await oyna(`t|${ref}`, [ref])) { yerel.otoBilgi = 'Süren doldu, taş kendiliğinden atıldı.'; ciz(); }
  }

  /** Kendiliğinden yürüyen işler. */
  function otomatik(m) {
    const { s } = o; const b = ben(); if (b < 0 || m.sonuc || bekleniyor || yolda) return; const n = o.kim.length;
    if (s.bitti) { planla('sonuc', sonucBekle(m.oyun, s) + b * 1500, async () => { const { s } = o; if (masa().sonuc || yolda || !s.bitti) return; const r = { pay: Object.fromEntries(o.kim.map((x, i) => [x.u, s.bitti.pay[i]])), neden: s.bitti.neden, yazan: aktifUye().id, z: ZAMAN }; try { await yaz(`${KOK}/${id}/sonuc`, KOK === 'kmasa' ? { ...r, kz: (s.bitti.kazanan ?? []).join('') } : r); } catch (e) { if (!masa().sonuc) await yaz(`${KOK}/${id}/sonuc`, r); else throw e; } }); /* kz: kazanan koltuklar; eski kurallar kabul etmezse onsuz yazılır */ return; }
    if (TOPLU[m.oyun]) { if (simdi() >= o.bitis) planla('sure', 1500 * b, () => oyna('x|0', [], true)); return; }
    if (GEC[m.oyun]) { if (simdi() >= o.bitis && o.bekleyen.length) { const sira = o.bekleyen.includes(b) ? b : o.bekleyen[0]; const k = o.n; planla(`gec${k}`, sira === b ? 200 : 2500 + b * 1500, async () => { if (o.n === k && simdi() >= o.bitis) await oyna(`o|${sira}`, [], true); }); } return; } // gizli bilgi yok: sırayı herkes tamamlayabilir
    if (o.dusur > o.bitis && simdi() >= o.dusur && o.bekleyen.length && !o.bekleyen.includes(b)) { const k = o.n; const [i] = o.bekleyen; planla(`dus${k}`, 1500, async () => { if (o.n === k && o.bekleyen.includes(i)) await oyna(`x|${i}`, [], true); }); } // turnuvada dönmeyen rakip kendiliğinden düşer
    if (EKRAN[m.oyun].oto && o.bekleyen.includes(b)) { const k = o.n; planla(`oto${k}`, Math.max(500, o.bitis - simdi() - 4000), async () => { if (o.n === k && o.bekleyen.includes(b)) EKRAN[m.oyun].oto(olay({})); }); } // süre biterken telefon açıksa onun yerine oynar
    if (KMASA[m.oyun].kartsiz) return;
    const el = s.el; izle(`${KART}kart/${id}/${el}/z`, (v) => { if (v) deste[el] = v; });
    if (s.faz === 'dagit' && !deste[el] && s.aktif[b]) planla(`dagit${el}`, (el > 1 ? (m.oyun === 'pisti' ? 1500 : 6000) : 300) + ((b + el) % n) * 2500, async () => { if (deste[el]) return; const d = KMASA[m.oyun].dagit(s, karistir); await yaz(`${KART}kart/${id}/${el}`, { d: aktifUye().id, z: ZAMAN, e: Object.fromEntries(Object.entries(d.e).map(([i, l]) => [o.kim[i].k, l])), ...(d.p ? { p: d.p } : {}) }); });
    if (deste[el]) izle(`${KART}kart/${id}/${el}/e/${o.kim[b].k}`, (v) => { (gizli[el] ??= {}).e = v ?? []; });
    for (const j of deste[el] ? o.acilacak : []) planla(`ac${el}-${j}`, 100 + b * 1200, async () => { await yaz(`${KART}kacek/${id}/${el}/${j}`, '*').catch(() => {}); const v = await oku(`${KART}kart/${id}/${el}/p/${j}`); if (v !== null && o.deger(el, `p-${j}`) === null) await yaz(`${KART}acik/${id}/${el}/p/${j}`, v); });
    if (m.oyun === 'yuzbir') for (const r of s.tas?.[b] ?? []) if (r[0] === 'p' && bak(r) === null) { const j = r.slice(2); planla(`cek${j}`, 0, async () => { await yaz(`${KART}kacek/${id}/${el}/${j}`, aktifUye().id).catch(() => {}); const v = await oku(`${KART}kart/${id}/${el}/p/${j}`); ((gizli[el] ??= {}).p ??= {})[j] = v; ciz(); }); }
    if (m.oyun === 'yuzbir' && s.faz === 'oyna' && s.sira >= 0) {
      if (s.sira !== b) yerel.oto = false; else if (simdi() >= o.bitis) yerel.oto = true;
      if (yerel.oto) planla(`oto${o.n}`, 150, otoAt);
      else if (simdi() >= o.bitis) { const { sira } = s; const k = o.n; planla(`gec${k}`, 8000 + b * 1500, async () => { if (o.n === k && simdi() >= o.bitis) await oyna(`o|${sira}`, [], true); }); } // sıradakinin telefonu kapalı
    }
    if ((s.faz === 'goster' || s.faz === 'say') && o.bekleyen.includes(b)) { const l = s.faz === 'say' ? s.tas[b] : [`${b}-0`, `${b}-1`]; if (l.every((r) => bak(r) !== null)) planla(`goster${el}`, 0, () => ac(l)); }
  }

  const gunMaci = (y) => !!y.tur && gunluk(Number(y.tur.split('-')[0]));
  function beklemeHtml(m, u) {
    const k = sinir(m); const l = oturanlar(m); const oturdum = l.some((x) => x.u === u.id); const dolu = l.length >= k.en; const yeter = kullanilabilir(u.id) >= bahsi(m); const kurucu = m.kurucu === u.id; const fakir = l.filter((x) => coinVerisi().defter.uye(x.u).bakiye < bahsi(m));
    const esli = m.oyun === 'yuzbir' && m.ek === 2; const izinli = !m.izin || Object.values(m.izin).includes(u.id);
    const koltuk = (n) => { const x = m.oyuncu?.[n]?.u; return x ? `<li>${av(x)}<span>${ad(x)}${x === u.id ? ' (sen)' : ''}</span></li>` : `<li class="bos"><span class="avatar"></span>${oturdum ? '<span>Boş</span>' : `<button class="kucuk ana" data-is="otur" data-k="${n}" ${yeter && !mesgul && izinli ? '' : 'disabled'}>Buraya otur</button>`}</li>`; };
    return `<section class="kart ms-bekle">${oyunSimge(m.oyun, 'buyuk')}<h3>${k.az === k.en ? `${l.length} / ${k.en} kişi` : `${l.length} kişi oturdu, en çok ${k.en}`}</h3>
      <p><b>${bahsi(m) ? `${sayi(bahsi(m))} coin` : m.tur ? 'Turnuva maçı' : misafir ? 'Misafir masası, coinsiz' : 'Coinsiz'}</b>, ${esc(ekAdi(m).toLocaleLowerCase('tr'))}<br>${sureYaz(m)}</p>
      ${esli ? `<div class="km-takim">${[[0, 2], [1, 3]].map((t, n) => `<div><b>Takım ${n + 1}</b><ul class="km-oturan">${t.map(koltuk).join('')}</ul></div>`).join('')}</div>` : `<ul class="km-oturan">${l.map((x) => `<li>${av(x.u)}<span>${ad(x.u)}</span></li>`).join('')}${k.az === k.en ? Array.from({ length: k.en - l.length }, () => '<li class="bos"><span class="avatar"></span><span>Boş</span></li>').join('') : ''}</ul>`}
      ${oturdum && k.az < k.en && kurucu ? `<button class="ana" data-is="baslat" ${yeterli(m, l.length) && !fakir.length && !mesgul ? '' : 'disabled'}>${yeterli(m, l.length) ? 'Oyunu başlat' : k.sayilar ? `${k.sayilar.join(' ya da ')} kişi gerekli` : 'En az 2 kişi gerekli'}</button>` : ''}
      ${!oturdum && esli ? `<p class="not">Eşini seçmek için bir takımdaki boş koltuğa otur. Aynı takımdakiler karşılıklı oturur.</p>${!yeter ? '<p class="not">Bu masa için coinin yetmiyor.</p>' : ''}` : !oturdum ? `<button class="ana" data-is="otur" ${!dolu && yeter && !mesgul && (!m.izin || Object.values(m.izin).includes(u.id)) ? '' : 'disabled'}>${m.izin && !Object.values(m.izin).includes(u.id) ? 'Bu maç iki rakibe ait' : dolu ? 'Masa dolu' : bahsi(m) ? `${sayi(bahsi(m))} coinle otur` : 'Otur'}</button>${!yeter ? '<p class="not">Bu masa için coinin yetmiyor.</p>' : ''}` : `${misafir || m.tur || dolu ? '' : davetAlani('oyun', id)}${gunMaci(m) ? '' : `<button class="${misafir || m.tur ? 'ana' : ''}" data-is="paylas">Linki gruba gönder</button>`}`}
      ${fakir.length ? `<p class="not">${fakir.map((x) => ad(x.u)).join(', ')} için coin yetmiyor, oyun başlayamaz.</p>` : ''}
      ${gunMaci(m) ? '<p><b>Rakibin bekleniyor.</b> Girince oyun kendiliğinden başlar. 5 dakika içinde girmezse tur senin.</p></section>' : `<p class="not">${oturdum ? (k.az === k.en ? 'Masa dolunca oyun kendiliğinden başlar.' : kurucu ? 'Herkes oturunca başlat.' : `Oyunu ${ad(m.kurucu)} başlatacak.`) : 'Coin, oyun başlayınca ortaya konur.'}</p>
      ${kurucu ? '<button class="kucuk" data-is="iptal">Masayı kapat</button>' : oturdum ? '<button class="kucuk" data-is="kalk">Kalk</button>' : ''}</section>`}`;
  }
  function sonucHtml(m) {
    const b = aktifUye()?.id; const g = coinVerisi().defter.masa[id]; const pay = m.sonuc.pay ?? {}; const { kazanan } = o.s.bitti ?? { kazanan: [] }; const kz = kazanan.map((i) => o.kim[i].u); const oynadim = o.no[b] !== undefined;
    if (!sonucGoruldu && oynadim) {
      sonucGoruldu = true;
      sonucEfekti(kz.includes(b), !kz.length, g !== false && (pay[b] ?? 0) > bahsi(m));
      kasaSesi(KOK + '/' + id, oynadim && kz.includes(b), simdi() - m.sonuc.z);
    }
    const tek = o.kim.length === 1; const baslik = tek ? (kz.length ? 'Çözdün!' : m.sonuc.neden === 'suredoldu' ? 'Süren doldu' : 'Bulmaca yarım kaldı') : !kz.length ? 'Berabere' : kz.includes(b) ? (kz.length > 1 ? 'Kazananlardansın!' : 'Kazandın!') : oynadim ? 'Bu sefer olmadı' : `${kz.map(ad).join(', ')} kazandı`;
    return `<section class="kart ms-sonuc ${kz.includes(b) ? 'kazandi' : ''}" role="status"><h3>${baslik}</h3><p>${tek ? `Geçen süre ${gecen(m)}` : KNEDEN[m.sonuc.neden] ?? ''}.${m.tur || tek ? '' : !bahsi(m) ? ' Coinsiz oyundu.' : g === false ? ' Coin yetmediği için coinsiz sayıldı.' : katEki(1, m.basla.z, m.sonuc.z) ? ` Özel gün: kazanç ${katYazi(coinKati(m.sonuc.z))} kat.` : ''}</p>
      <ol class="id-tablo">${o.kim.map((x, i) => ({ ...x, i, p: pay[x.u] ?? 0 })).sort((x, y) => y.p - x.p).map((x) => { const kar = x.p - bahsi(m); const f = kar + katEki(kar, m.basla.z, m.sonuc.z); return `<li>${av(x.u)}<span class="id-kim">${ad(x.u)}<small>${EKRAN[m.oyun].not?.(o, x.i) ?? ''}</small></span>${bahsi(m) && g !== false ? `<b class="${f > 0 ? 'arti' : f < 0 ? 'eksi' : ''}">${f > 0 ? '+' : ''}${sayi(f)}</b>` : ''}</li>`; }).join('')}</ol>${m.tur ? '<a class="dugme ana" href="#turnuva">Turnuvaya dön</a>' : misafir && !ort.devam ? '<a class="dugme ana" href="#oyunlar">Oyunlara dön</a>' : devamDugmesi('#oyunlar')}</section>`;
  }

  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); const m = masa(); const oyun = KMASA[m?.oyun]; const bekle = (t) => { kok.innerHTML = cerceve(oyun?.ad ?? 'Masa', `<section class="kart on-bekle"><span class="donen"></span><p>${t}</p></section>`); };
    if (!bot && !onlineMumkun()) { kok.innerHTML = cerceve('Masa', '<section class="kart"><p>Masalar yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('Masa', '<section class="kart"><p>Masaya oturmak için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; }
    if (d.hata || d.kasaHata) { kok.innerHTML = cerceve('Masa', baglantiHatasi('Masa açılamadı')); return; }
    if (!d.hazir || bekleniyor) { bekle('Masa hazırlanıyor…'); return; }
    const durum = m && kmasaDurumu(m);
    if (!oyun || durum === 'iptal') { kok.innerHTML = cerceve('Masa', `<section class="kart"><p>${m ? `${ad(m.kurucu)} bu masayı kapattı.` : 'Bu masa bulunamadı. Link eksik kopyalanmış olabilir.'}</p><a class="dugme ana" href="#oyunlar">Oyunlara dön</a></section>`); return; }
    if (!kapatSohbet && !misafir) kapatSohbet = sohbetKur(sohbetYeri, id, { baslik: 'Masa sohbeti', hazir: ['İyi oyun!', 'Hadi oyna', 'Bravo', 'Rövanş?'] });
    const oturan = oturanlar(m).length;
    if (oturan > koltuk) efekt('kumas');
    koltuk = oturan;
    if (sonucGoruldu === undefined) sonucGoruldu = !!m.sonuc;
    const uyari = hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : '';
    if (durum === 'acik') {
      kok.innerHTML = cerceve(oyun.ad, beklemeHtml(m, u) + uyari); if (!oturanlar(m).some((x) => x.u === u.id) && oturIstendi(id)) setTimeout(() => kok.querySelector('[data-is="otur"]:not([disabled])')?.click()); const l = oturanlar(m); const b = l.findIndex((x) => x.u === u.id); const sn = sinir(m);
      if (sn.az === sn.en && l.length === sn.en && b >= 0 && l.every((x) => d.defter.uye(x.u).bakiye >= bahsi(m))) planla('basla', (l.length - 1 - b) * 1500, baslat); return;
    }
    izle(`${HAMLE}/${id}`, (v) => { gelen = v ?? []; if (!yolda || !SAATLI.includes(m.oyun)) hamleler = gelen; }); if (!TOPLU[m.oyun] && !GEC[m.oyun] && !oyun.kartsiz) izle(`${KART}acik/${id}`, (v) => { acik = v ?? {}; }); else acik ??= {};
    if (!hamleler || !acik) { bekle('Masa hazırlanıyor…'); return; }
    const eskiEl = o?.s;
    o = kmasaOynat(id, { ...m, sure: masaSuresi(m) }, hamleler, acik, deste);
    if (m.tur && m.basla && ben() >= 0 && !takdimKapat && !o.s.bitti) {
      try { takdimKapat = takdim({ id, m, d, kim: o.kim, uye: u.id, yas: simdi() - m.basla.z, av, ad, oyun: oyun.ad }); }
      catch { /* Takdim oyunu engellemesin. */ }
    }
    if (takdimKapat && (ben() < 0 || o.s.bitti || m.sonuc)) takdimKapat();
    if (oncekiN >= 0 && o.n > oncekiN) masaEfekti(m.oyun, eskiEl, o.s, hamleler[o.n-1]?.h, ben());
    dagitimSesi(m.oyun, eskiEl, o.s, oncekiN >= 0 && o.n > oncekiN, hamleler[o.n - 1]?.h);
    if (o.n !== oncekiN) {
      const son = hamleler[o.n - 1];
      if (SAATLI.includes(m.oyun) && oncekiN >= 0 && o.n > oncekiN && son?.h === 'z' && son.u !== aktifUye()?.id) zarSesi();
      oncekiN = o.n; EKRAN[m.oyun].sifirla?.(yerel, o); }
    const b = ben(); const gec = simdi() >= o.dusur && !TOPLU[m.oyun] && !(KENDI_GECER.includes(m.oyun) && (GEC[m.oyun] || o.s.faz === 'oyna')) ? o.bekleyen.filter((i) => i !== b) : []; const e = { o, s: o.s, b, m, yerel, bak, mesgul: mesgul || (yolda > 0 && SAATLI.includes(m.oyun)), ad: (i) => ad(o.kim[i].u), av: (i) => av(o.kim[i].u), foto: (i) => fotoAl(o.kim[i].u), sirada: (i) => !o.s.bitti && o.bekleyen.includes(i), saat: !sureliMi(m) ? `<b class="ms-saat" data-gecen>${gecen(m)}</b>` : suresiz(m) ? '' : `<b class="ms-saat" data-saat>${kalanYaz(o.bitis - simdi())}</b>`, oynar: oyundayim() && !o.s.bitti && !mesgul && !(yolda && SAATLI.includes(m.oyun)), id, simdi };
    const dusen = o.uyari.at(-1);
    kok.innerHTML = cerceve(oyun.ad, `<p class="not ms-bahis">${bahsi(m) ? `Ortada ${sayi(bahsi(m) * o.kim.length)} coin var.` : (m.tur ? 'Turnuva maçı.' : tekBasina() ? 'Tek başına oynuyorsun.' : 'Coinsiz oyun.')}${d.defter.masa[id] === false ? ' Coin yetmediği için coinsiz sayılıyor.' : ''}${b < 0 ? ' İzliyorsun.' : ''}</p>${m.sonuc ? sonucHtml(m) : ''}${dusen && !m.sonuc ? `<p class="not">${e.ad(dusen.i)} ${dusen.k === 'gec' ? (m.oyun === 'zar' ? 'süresini kaçırdı, zarı onun yerine atıldı.' : 'süresini kaçırdı, sırası geçti.') : `${dusen.k === 'sure' ? 'süresi dolduğu için' : 'kural dışı hamle yüzünden'} oyundan düştü.`}</p>` : ''}
      ${yerel.otoBilgi && !m.sonuc ? `<p class="not" role="status">${yerel.otoBilgi}</p>` : ''}${suresiz(m) ? EKRAN[m.oyun].ciz(e).replace(/ ?Kalan süre (?=<)/, sureliMi(m) ? '' : 'Geçen süre ') : EKRAN[m.oyun].ciz(e)}${uyari}${!m.sonuc && b >= 0 && simdi() >= o.bitis && simdi() < o.dusur ? o.bekleyen.filter((i) => i !== b).map((i) => `<p class="ms-donus" role="status">${e.ad(i)} oyunda değil. Dönmesi için <b data-donus>${kalanYaz(o.dusur - simdi())}</b> kaldı.</p>`).join('') : ''}${!m.sonuc && b >= 0 && o.s.aktif[b] && m.oyun !== 'tombala' ? `<div class="ms-dugme">${gec.map((i) => `<button class="ana" data-is="dusur" data-i="${i}">${e.ad(i)} süresini doldurdu, düşür</button>`).join('')}${m.tur ? '<a class="dugme kucuk" href="#turnuva">Çık, sonra dön</a>' : '<button class="kucuk" data-is="ayril">Masadan kalk</button>'}</div>` : ''}`);
    EKRAN[m.oyun].sonra?.({ o, b, yerel, oyna, ciz, kalan: () => o.bitis - simdi(), id, simdi, m }); otomatik(m);
  }
  async function baslat() { if (masa().basla) return; bekleniyor = true; ciz(); try { await yaz(`${KOK}/${id}/basla`, { z: ZAMAN }); } catch (e) { if (!masa().basla) hata = 'Oyun başlatılamadı, tekrar dene.'; } bekleniyor = false; ciz(); }
  async function dene(is) { mesgul = true; hata = ''; ciz(); try { await is(); } catch { hata = 'Kaydedilmedi. Masa bu arada değişmiş olabilir.'; } mesgul = false; ciz(); }

  const olay = (e) => ({ o, s: o.s, b: ben(), m: masa(), yerel, bak, ciz, oyna, id, simdi, hata: (t) => { hata = t; ciz(); }, hedef: e.target });
  kok.addEventListener('input', (e) => { if (o) EKRAN[masa()?.oyun]?.girdi?.(olay(e)); });
  kok.addEventListener('click', (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', `#oyun/${id}`); return; }
    const b = e.target.closest('button,[data-bolge]'); if (!b || b.disabled) return; const u = aktifUye(); const m = masa(); const x = b.dataset;
    const is = {
      otur: () => dene(async () => { for (let k = 0; k < sinir(m).en; k++) { if (masa().oyuncu?.[k] || (x.k !== undefined && Number(x.k) !== k)) continue; try { await yaz(`${KOK}/${id}/oyuncu/${k}`, { u: u.id, z: ZAMAN, ...imza() }); return; } catch { /* koltuk kapıldı, sonrakini dene */ } } throw new Error('dolu'); }),
      devam: () => dene(async () => { const mm = masa(); if (ort.devam) { try { await ort.devam(mm); } catch (err) { hata = err.message; } return; } const yeni = devamId(id); try { await yaz(`${KOK}/${yeni}`, { oyun: mm.oyun, bahis: mm.bahis, sure: mm.sure, ek: mm.ek, kurucu: u.id, z: ZAMAN, oyuncu: { 0: { u: u.id, z: ZAMAN, ...imza() } } }); } catch { oturIste(yeni); } location.hash = `#oyun/${yeni}`; }),
      kalk: () => dene(() => sil(`${KOK}/${id}/oyuncu/${oturanlar(m).find((y) => y.u === u.id).k}`)), iptal: () => { if (confirm('Masa kapatılsın mı?')) dene(() => yaz(`${KOK}/${id}/iptal`, ZAMAN)); }, baslat,
      ayril: () => { if (confirm(m.oyun === 'poker' ? 'Kalkarsan bu eli bırakırsın, kalan fişin oyun sonunda coine döner. Kalkılsın mı?' : bahsi(m) ? `Kalkarsan ${sayi(bahsi(m))} coinin ortada kalır. Kalkılsın mı?` : 'Masadan kalkılsın mı?')) oyna('q', [], true); },
      dusur: () => oyna(`x|${x.i}`, [], true),
      paylas: async () => { const url = `${location.origin}${location.pathname}#${misafir ? 'misafir' : 'oyun'}/${id}`; const t = misafir ? `${KMASA[m.oyun].ad} oynayalım mı? Linke dokun, adını yaz, gel. Üyelik gerekmez.` : `Garaj'da ${KMASA[m.oyun].ad} masası kurdum (${bahsi(m) ? `${sayi(bahsi(m))} coin` : 'coinsiz'}), gelin!`; try { if (navigator.share) await navigator.share({ title: 'Garaj', text: t, url }); else window.open(`https://wa.me/?text=${encodeURIComponent(`${t} ${url}`)}`, '_blank', 'noopener'); } catch { /* vazgeçildi */ } },
    }[x.is]; if (is) { is(); return; } if (o && !masa().sonuc) { hata = ''; yerel.otoBilgi = ''; EKRAN[m.oyun].tikla(olay(e), x, b); }
  });
  let gecti = 0; const saat = setInterval(() => { const m = masa(); if (!o || !m || m.sonuc) return; const kalan = o.bitis - simdi(); kok.querySelectorAll('[data-saat]').forEach((k) => { k.textContent = kalanYaz(kalan); k.classList.toggle('az', kalan < 20000); }); kok.querySelectorAll('[data-gecen]').forEach((k) => { k.textContent = gecen(m); }); kok.querySelectorAll('[data-donus]').forEach((k) => { k.textContent = kalanYaz(o.dusur - simdi()); }); const asama = kalan > 0 ? 0 : simdi() < o.dusur ? 1 : 2; if (asama !== gecti) { gecti = asama; ciz(); } }, 500);
  kapat.push(coinDinle(ciz), uyeDinle(ciz));
  const kapatCikis = masaCikisi(() => { const m = masa(); return bot && !ort.kapat ? null : cikisSorusu({ m, u: aktifUye()?.id, durum: m && kmasaDurumu(m), bot, oyunda: m?.oyun !== 'tombala' && !!o && oyundayim() && !o.s.bitti, kisi: o?.s.aktif.filter(Boolean).length }); }, async (q) => {
    if (q.tip === 'bot') { ort.kapat(); return; } if (q.tip === 'iptal') { await yaz(`${KOK}/${id}/iptal`, ZAMAN); return; }
    if (!await oyna('q', [], true)) throw new Error('kalkılamadı'); for (let i = 0; i < 28 && !masa()?.sonuc && (o.s.bitti || i < 6); i++) await new Promise((r) => setTimeout(r, 250)); // oyun bittiyse sonucu bu telefon yazabilsin
  });
  return () => { kapandi = true; takdimKapat?.(); clearInterval(saat); isler.forEach((t) => clearTimeout(t)); kapat.forEach((k) => k()); kapatSohbet?.(); EKRAN[masa()?.oyun]?.kapat?.(yerel); kapatCikis(); };
}
