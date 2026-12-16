// Garaj — çok kişilik masa ekranı: oturma, dağıtma, oyun, süre ve sonuç (101, batak, poker, Antep Turu, İstif, Kapak Maçı, sudoku).
// Deste, dağıtan telefonda karıştırılıp gizli yere yazılır; herkes yalnız kendi kartını okuyabilir (firebase/database.rules.json).
import { onlineMumkun, yaz, sil, oku, dinle } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, kullanilabilir, simdi, baglantiHatasi } from './coin.js';
import { sohbetKur } from './sohbet.js';
import { SURELER, SURELER_101, KENDI_GECER } from '../masa/masa-mantik.js';
import { atilacakTas } from '../masa/yuzbir.js';
import { KMASA, KNEDEN, TOPLU, GEC, kmasaDurumu, kmasaOynat, oturanlar, karistir } from '../masa/kmasa-mantik.js';
import { EKRAN, K_SIMGE } from './kmasa-ekran.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n) => Math.round(n).toLocaleString('tr-TR'); const ZAMAN = { '.sv': 'timestamp' };
const kalanYaz = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)} sa ${Math.floor((s % 3600) / 60)} dk` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const ekAdi = (m) => KMASA[m.oyun]?.ek.find(([k]) => k === m.ek)?.[1] ?? '';
export const sureYaz = (m) => (TOPLU[m.oyun] ? `Toplam ${TOPLU[m.oyun] / 60} dakika` : [...SURELER, ...SURELER_101].find((s) => s.sn === m.sure)?.ad ?? '');

export function kmasaSayfasi(dis, id) {
  const kok = document.createElement('div'); const sohbetYeri = document.createElement('div'); sohbetYeri.className = 'ms-sohbet'; dis.append(kok, sohbetYeri);
  let kapandi = false; let o = null; let hata = ''; let mesgul = false; let bekleniyor = false; let kapatSohbet = null; let hamleler = null; let acik = null; const deste = {}; const gizli = {}; const kapat = []; const dinlenen = new Set(); const isler = new Map(); let oncekiN = -1; const yerel = {};
  const masa = () => coinVerisi().kmasalar[id]; const ad = (u) => esc(coinVerisi().uyeler[u]?.ad ?? u ?? ''); const av = (u) => avatarHtml(u, coinVerisi().uyeler[u]?.ad ?? '?');
  const cerceve = (b, ic) => `<div class="on-sayfa ms-sayfa"><div class="oyunust"><a class="kucuk geri" href="#salon">← Salon</a><h2>${b}</h2></div>${ic}</div>`;
  const ben = () => o?.no[aktifUye()?.id] ?? -1; const oyundayim = () => ben() >= 0 && o.s.aktif[ben()];

  async function izle(yol, al) { if (dinlenen.has(yol)) return; dinlenen.add(yol); try { const k = await dinle(yol, (v) => { al(v); ciz(); }, () => { dinlenen.delete(yol); }); if (kapandi) k(); else kapat.push(k); } catch { dinlenen.delete(yol); } }
  /** Aynı işi (dağıtma, açma, sonuç) her telefon dener; sırayla gecikirler, ilk yazan geçerli olur. */
  function planla(ad_, ms, is) { if (isler.has(ad_)) return; isler.set(ad_, setTimeout(async () => { if (kapandi) return; try { await is(); } catch { /* başkası yapmış */ } setTimeout(() => { isler.delete(ad_); ciz(); }, 2500); }, ms)); }

  /** Kartın değeri: açılmışsa herkese, değilse yalnız bendeyse. */
  const bak = (ref, el = o.s.el) => { const v = o.deger(el, ref); if (v !== null) return v; const [a, j] = ref.split('-'); return (a === 'p' ? gizli[el]?.p?.[j] : Number(a) === ben() ? gizli[el]?.e?.[j] : null) ?? null; };
  const acYol = (ref) => { const [a, j] = ref.split('-'); return `acik/${id}/${o.s.el}/${a === 'p' ? 'p' : `e/${o.kim[a].k}`}/${j}`; };
  const ac = (refler) => Promise.all(refler.filter((r) => o.deger(o.s.el, r) === null).map(async (r) => { const v = bak(r); if (v === null) throw new Error('Kart daha gelmedi'); await yaz(acYol(r), v); }));

  async function oyna(kod, refler = [], yarisli = false) {
    if (mesgul && !yarisli) return false; const u = aktifUye().id; if (!yarisli) { mesgul = true; hata = ''; ciz(); } let tamam = false;
    try { await ac(refler); for (let d = 0; ; d++) { try { await yaz(`khamle/${id}/${o.n + (yarisli ? d : 0)}`, { h: kod, u, z: ZAMAN }); break; } catch (e) { if (!yarisli || d > 6) throw e; } } tamam = true; } catch (e) { if (!yarisli) hata = /permission/i.test(e.message) ? 'Hamle kaydedilmedi, tekrar dene.' : `Hamle kaydedilmedi: ${e.message}`; }
    if (!yarisli) mesgul = false; ciz(); return tamam;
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
    const { s } = o; const b = ben(); if (b < 0 || m.sonuc || bekleniyor) return; const n = o.kim.length;
    if (s.bitti) { planla('sonuc', (m.oyun === 'kapak' ? 3800 : 300) + b * 1500, async () => { if (!masa().sonuc) await yaz(`kmasa/${id}/sonuc`, { pay: Object.fromEntries(o.kim.map((x, i) => [x.u, s.bitti.pay[i]])), neden: s.bitti.neden, yazan: aktifUye().id, z: ZAMAN }); }); return; }
    if (TOPLU[m.oyun]) { if (simdi() >= o.bitis) planla('sure', 1500 * b, () => oyna('x|0', [], true)); return; }
    if (GEC[m.oyun]) { if (simdi() >= o.bitis && s.sira >= 0) { const { sira } = s; const k = o.n; planla(`gec${k}`, sira === b ? 200 : 2500 + b * 1500, async () => { if (o.n === k && simdi() >= o.bitis) await oyna(`o|${sira}`, [], true); }); } return; } // gizli bilgi yok: sırayı herkes tamamlayabilir
    const el = s.el; izle(`kart/${id}/${el}/z`, (v) => { if (v) deste[el] = v; });
    if (s.faz === 'dagit' && !deste[el] && s.aktif[b]) planla(`dagit${el}`, (el > 1 ? 6000 : 300) + ((b + el) % n) * 2500, async () => { if (deste[el]) return; const d = KMASA[m.oyun].dagit(s, karistir); await yaz(`kart/${id}/${el}`, { d: aktifUye().id, z: ZAMAN, e: Object.fromEntries(Object.entries(d.e).map(([i, l]) => [o.kim[i].k, l])), ...(d.p ? { p: d.p } : {}) }); });
    if (deste[el]) izle(`kart/${id}/${el}/e/${o.kim[b].k}`, (v) => { (gizli[el] ??= {}).e = v ?? []; });
    for (const j of deste[el] ? o.acilacak : []) planla(`ac${el}-${j}`, 100 + b * 1200, async () => { await yaz(`kacek/${id}/${el}/${j}`, '*').catch(() => {}); const v = await oku(`kart/${id}/${el}/p/${j}`); if (v !== null && o.deger(el, `p-${j}`) === null) await yaz(`acik/${id}/${el}/p/${j}`, v); });
    if (m.oyun === 'yuzbir') for (const r of s.tas?.[b] ?? []) if (r[0] === 'p' && bak(r) === null) { const j = r.slice(2); planla(`cek${j}`, 0, async () => { await yaz(`kacek/${id}/${el}/${j}`, aktifUye().id).catch(() => {}); const v = await oku(`kart/${id}/${el}/p/${j}`); ((gizli[el] ??= {}).p ??= {})[j] = v; ciz(); }); }
    if (m.oyun === 'yuzbir' && s.faz === 'oyna' && s.sira >= 0) {
      if (s.sira !== b) yerel.oto = false; else if (simdi() >= o.bitis) yerel.oto = true;
      if (yerel.oto) planla(`oto${o.n}`, 150, otoAt);
      else if (simdi() >= o.bitis) { const { sira } = s; const k = o.n; planla(`gec${k}`, 8000 + b * 1500, async () => { if (o.n === k && simdi() >= o.bitis) await oyna(`o|${sira}`, [], true); }); } // sıradakinin telefonu kapalı
    }
    if ((s.faz === 'goster' || s.faz === 'say') && o.bekleyen.includes(b)) { const l = s.faz === 'say' ? s.tas[b] : [`${b}-0`, `${b}-1`]; if (l.every((r) => bak(r) !== null)) planla(`goster${el}`, 0, () => ac(l)); }
  }

  function beklemeHtml(m, u) {
    const k = KMASA[m.oyun]; const l = oturanlar(m); const oturdum = l.some((x) => x.u === u.id); const dolu = l.length >= k.en; const yeter = kullanilabilir(u.id) >= m.bahis; const kurucu = m.kurucu === u.id; const fakir = l.filter((x) => coinVerisi().defter.uye(x.u).bakiye < m.bahis);
    return `<section class="kart ms-bekle"><span class="sl-simge buyuk">${K_SIMGE[m.oyun]}</span><h3>${k.az === k.en ? `${l.length} / ${k.en} kişi` : `${l.length} kişi oturdu, en çok ${k.en}`}</h3>
      <p><b>${m.bahis ? `${sayi(m.bahis)} coin` : 'Coinsiz'}</b>, ${esc(ekAdi(m).toLocaleLowerCase('tr'))}<br>${sureYaz(m)}</p>
      <ul class="km-oturan">${l.map((x) => `<li>${av(x.u)}<span>${ad(x.u)}</span></li>`).join('')}${k.az === k.en ? Array.from({ length: k.en - l.length }, () => '<li class="bos"><span class="avatar"></span><span>Boş</span></li>').join('') : ''}</ul>
      ${oturdum && k.az < k.en && kurucu ? `<button class="ana" data-is="baslat" ${l.length >= k.az && !fakir.length && !mesgul ? '' : 'disabled'}>${l.length >= k.az ? 'Oyunu başlat' : 'En az 2 kişi gerekli'}</button>` : ''}
      ${!oturdum ? `<button class="ana" data-is="otur" ${!dolu && yeter && !mesgul ? '' : 'disabled'}>${dolu ? 'Masa dolu' : m.bahis ? `${sayi(m.bahis)} coinle otur` : 'Otur'}</button>${!yeter ? '<p class="not">Bu masa için coinin yetmiyor.</p>' : ''}` : `<button class="${k.az < k.en && kurucu && l.length >= k.az ? '' : 'ana'}" data-is="paylas">Linki gruba gönder</button>`}
      ${fakir.length ? `<p class="not">${fakir.map((x) => ad(x.u)).join(', ')} için coin yetmiyor, oyun başlayamaz.</p>` : ''}
      <p class="not">${oturdum ? (k.az === k.en ? 'Masa dolunca oyun kendiliğinden başlar.' : kurucu ? 'Herkes oturunca başlat.' : `Oyunu ${ad(m.kurucu)} başlatacak.`) : 'Coin, oyun başlayınca ortaya konur.'}</p>
      ${kurucu ? '<button class="kucuk" data-is="iptal">Masayı kapat</button>' : oturdum ? '<button class="kucuk" data-is="kalk">Kalk</button>' : ''}</section>`;
  }
  function sonucHtml(m) {
    const b = aktifUye()?.id; const g = coinVerisi().defter.masa[id]; const pay = m.sonuc.pay ?? {}; const { kazanan } = o.s.bitti ?? { kazanan: [] }; const kz = kazanan.map((i) => o.kim[i].u); const oynadim = o.no[b] !== undefined;
    const baslik = !kz.length ? 'Berabere' : kz.includes(b) ? (kz.length > 1 ? 'Kazananlardansın!' : 'Kazandın!') : oynadim ? 'Bu sefer olmadı' : `${kz.map(ad).join(', ')} kazandı`;
    return `<section class="kart ms-sonuc ${kz.includes(b) ? 'kazandi' : ''}" role="status"><h3>${baslik}</h3><p>${KNEDEN[m.sonuc.neden] ?? ''}.${!m.bahis ? ' Coinsiz oyundu.' : g === false ? ' Coin yetmediği için coinsiz sayıldı.' : ''}</p>
      <ol class="id-tablo">${o.kim.map((x, i) => ({ ...x, i, p: pay[x.u] ?? 0 })).sort((x, y) => y.p - x.p).map((x) => { const f = x.p - m.bahis; return `<li>${av(x.u)}<span class="id-kim">${ad(x.u)}<small>${EKRAN[m.oyun].not?.(o, x.i) ?? ''}</small></span>${m.bahis && g !== false ? `<b class="${f > 0 ? 'arti' : f < 0 ? 'eksi' : ''}">${f > 0 ? '+' : ''}${sayi(f)}</b>` : ''}</li>`; }).join('')}</ol><a class="dugme ana" href="#salon">Yeni oyun</a></section>`;
  }

  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); const m = masa(); const oyun = KMASA[m?.oyun]; const bekle = (t) => { kok.innerHTML = cerceve(oyun?.ad ?? 'Masa', `<section class="kart on-bekle"><span class="donen"></span><p>${t}</p></section>`); };
    if (!onlineMumkun()) { kok.innerHTML = cerceve('Masa', '<section class="kart"><p>Masalar yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('Masa', '<section class="kart"><p>Masaya oturmak için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; }
    if (d.hata || d.kasaHata) { kok.innerHTML = cerceve('Masa', baglantiHatasi('Masa açılamadı')); return; }
    if (!d.hazir || bekleniyor) { bekle('Masa hazırlanıyor…'); return; }
    const durum = m && kmasaDurumu(m);
    if (!oyun || durum === 'iptal') { kok.innerHTML = cerceve('Masa', `<section class="kart"><p>${m ? `${ad(m.kurucu)} bu masayı kapattı.` : 'Bu masa bulunamadı. Link eksik kopyalanmış olabilir.'}</p><a class="dugme ana" href="#salon">Salona dön</a></section>`); return; }
    if (!kapatSohbet) kapatSohbet = sohbetKur(sohbetYeri, id, { baslik: 'Masa sohbeti', hazir: ['İyi oyun!', 'Hadi oyna', 'Bravo', 'Rövanş?'] });
    const uyari = hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : '';
    if (durum === 'acik') {
      kok.innerHTML = cerceve(oyun.ad, beklemeHtml(m, u) + uyari); const l = oturanlar(m); const b = l.findIndex((x) => x.u === u.id);
      if (oyun.az === oyun.en && l.length === oyun.en && b >= 0 && l.every((x) => d.defter.uye(x.u).bakiye >= m.bahis)) planla('basla', (l.length - 1 - b) * 1500, baslat); return;
    }
    izle(`khamle/${id}`, (v) => { hamleler = v ?? []; }); if (!TOPLU[m.oyun] && !GEC[m.oyun]) izle(`acik/${id}`, (v) => { acik = v ?? {}; }); else acik ??= {};
    if (!hamleler || !acik) { bekle('Masa hazırlanıyor…'); return; }
    o = kmasaOynat(id, { ...m, sure: TOPLU[m.oyun] ?? m.sure }, hamleler, acik, deste); if (o.n !== oncekiN) { oncekiN = o.n; EKRAN[m.oyun].sifirla?.(yerel, o); }
    const b = ben(); const gec = simdi() >= o.bitis && !TOPLU[m.oyun] && !(KENDI_GECER.includes(m.oyun) && (GEC[m.oyun] || o.s.faz === 'oyna')) ? o.bekleyen.filter((i) => i !== b) : []; const e = { o, s: o.s, b, m, yerel, bak, mesgul, ad: (i) => ad(o.kim[i].u), av: (i) => av(o.kim[i].u), sirada: (i) => !o.s.bitti && o.bekleyen.includes(i), saat: `<b class="ms-saat" data-saat>${kalanYaz(o.bitis - simdi())}</b>`, oynar: oyundayim() && !o.s.bitti && !mesgul, id };
    const dusen = o.uyari.at(-1);
    kok.innerHTML = cerceve(oyun.ad, `<p class="not ms-bahis">${m.bahis ? `Ortada ${sayi(m.bahis * o.kim.length)} coin var.` : 'Coinsiz oyun.'}${d.defter.masa[id] === false ? ' Coin yetmediği için coinsiz sayılıyor.' : ''}${b < 0 ? ' İzliyorsun.' : ''}</p>${m.sonuc ? sonucHtml(m) : ''}${dusen && !m.sonuc ? `<p class="not">${e.ad(dusen.i)} ${dusen.k === 'gec' ? 'süresini kaçırdı, sırası geçti.' : `${dusen.k === 'sure' ? 'süresi dolduğu için' : 'kural dışı hamle yüzünden'} oyundan düştü.`}</p>` : ''}
      ${yerel.otoBilgi && !m.sonuc ? `<p class="not" role="status">${yerel.otoBilgi}</p>` : ''}${EKRAN[m.oyun].ciz(e)}${uyari}${!m.sonuc && b >= 0 && o.s.aktif[b] ? `<div class="ms-dugme">${gec.map((i) => `<button class="ana" data-is="dusur" data-i="${i}">${e.ad(i)} süresini doldurdu, düşür</button>`).join('')}<button class="kucuk" data-is="ayril">Masadan kalk</button></div>` : ''}`);
    EKRAN[m.oyun].sonra?.({ o, b, yerel, oyna, ciz, kalan: () => o.bitis - simdi() }); otomatik(m);
  }
  async function baslat() { if (masa().basla) return; bekleniyor = true; ciz(); try { await yaz(`kmasa/${id}/basla`, { z: ZAMAN }); } catch (e) { if (!masa().basla) hata = 'Oyun başlatılamadı, tekrar dene.'; } bekleniyor = false; ciz(); }
  async function dene(is) { mesgul = true; hata = ''; ciz(); try { await is(); } catch { hata = 'Kaydedilmedi. Masa bu arada değişmiş olabilir.'; } mesgul = false; ciz(); }

  const olay = (e) => ({ o, s: o.s, b: ben(), m: masa(), yerel, bak, ciz, oyna, id, hata: (t) => { hata = t; ciz(); }, hedef: e.target });
  kok.addEventListener('input', (e) => { if (o) EKRAN[masa()?.oyun]?.girdi?.(olay(e)); });
  kok.addEventListener('click', (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', `#oyun/${id}`); return; }
    const b = e.target.closest('button'); if (!b || b.disabled) return; const u = aktifUye(); const m = masa(); const x = b.dataset;
    const is = {
      otur: () => dene(async () => { for (let k = 0; k < KMASA[m.oyun].en; k++) { if (masa().oyuncu?.[k]) continue; try { await yaz(`kmasa/${id}/oyuncu/${k}`, { u: u.id, z: ZAMAN }); return; } catch { /* koltuk kapıldı, sonrakini dene */ } } throw new Error('dolu'); }),
      kalk: () => dene(() => sil(`kmasa/${id}/oyuncu/${oturanlar(m).find((y) => y.u === u.id).k}`)), iptal: () => { if (confirm('Masa kapatılsın mı?')) dene(() => yaz(`kmasa/${id}/iptal`, ZAMAN)); }, baslat,
      ayril: () => { if (confirm(m.oyun === 'poker' ? 'Kalkarsan bu eli bırakırsın, kalan fişin oyun sonunda coine döner. Kalkılsın mı?' : m.bahis ? `Kalkarsan ${sayi(m.bahis)} coinin ortada kalır. Kalkılsın mı?` : 'Masadan kalkılsın mı?')) oyna('q', [], true); },
      dusur: () => oyna(`x|${x.i}`, [], true),
      paylas: async () => { const url = `${location.origin}${location.pathname}#oyun/${id}`; const t = `Garaj'da ${KMASA[m.oyun].ad} masası kurdum (${m.bahis ? `${sayi(m.bahis)} coin` : 'coinsiz'}), gelin!`; try { if (navigator.share) await navigator.share({ title: 'Garaj', text: t, url }); else window.open(`https://wa.me/?text=${encodeURIComponent(`${t} ${url}`)}`, '_blank', 'noopener'); } catch { /* vazgeçildi */ } },
    }[x.is]; if (is) { is(); return; } if (o && !masa().sonuc) { hata = ''; yerel.otoBilgi = ''; EKRAN[m.oyun].tikla(olay(e), x, b); }
  });
  let gecti = false; const saat = setInterval(() => { const m = masa(); if (!o || !m || m.sonuc) return; const kalan = o.bitis - simdi(); kok.querySelectorAll('[data-saat]').forEach((k) => { k.textContent = kalanYaz(kalan); k.classList.toggle('az', kalan < 20000); }); if ((kalan <= 0) !== gecti) { gecti = kalan <= 0; ciz(); } }, 500);
  kapat.push(coinDinle(ciz), uyeDinle(ciz));
  return () => { kapandi = true; clearInterval(saat); isler.forEach((t) => clearTimeout(t)); kapat.forEach((k) => k()); kapatSohbet?.(); EKRAN[masa()?.oyun]?.kapat?.(yerel); };
}
