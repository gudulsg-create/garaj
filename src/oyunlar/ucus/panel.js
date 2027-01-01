import { sesDinle } from '../../platform/kasa-sesi.js';
// Garaj — ortak uçuş paneli: iki giriş kartı, geri sayım, canlı yolcu listesi. Görüntüyü oyun verir (Yüksek İrtifa: çizim, Gece Postası: 3B).
import { GIRIS, KOSU, AZAMI, TUTAR_COK, YUVALAR, asama, sonNo, turAdi, girisAdi, gecmis, yolcular, anKat, hedefOku, tutarOku, yarimPot, uyeOrani } from './tur.js';
import { sesKur } from './ses.js';
import { etkiKur, sonucYazisi } from './etki.js';
import { turSansi } from '../../masa/kasa-mantik.js';
import { aktifUye, uyeDinle, avatarHtml } from '../../platform/online.js';
import { dinle, yaz, sil, birKez, onlineMumkun } from '../../platform/bulut.js';
import { coinKati, ucusEki, ucusSiniri } from '../../platform/onemli-gun.js';
import { coinDinle, coinVerisi, kullanilabilir, simdi, onayBekle, onayla, COIN_SVG } from '../../platform/coin.js';

const SIMDI = { '.sv': 'timestamp' }; const SONUC = 2800; // biten uçuşun ekranda kalma süresi
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n) => n.toLocaleString('tr-TR');
export const katYaz = (k) => `${(k / 100).toFixed(2).replace('.', ',')}×`;
const TUTARLAR = [10, 50, 100, 250, 500, 1000]; const HEDEFLER = [120, 150, 200, 300, 500, 1000, 2000, 5000]; const kisa = (h) => String(h / 100).replace('.', ',');

const kartHtml = (y) => `<div class="uc-kart" data-yuva="${y}"${y > 1 ? ' hidden' : ''}><button type="button" class="uc-is" disabled>…</button><button type="button" class="uc-iptal" hidden>Girişi iptal et</button>
  <div class="uc-ayar"><label>Giriş<span><input class="uc-tutar" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="${y}. giriş tutarı"><i>coin</i></span></label>
  <div class="uc-secim" role="group" aria-label="Hazır tutarlar"><button type="button" data-yarim>Yarım pot</button>${TUTARLAR.map((t) => `<button type="button" data-tutar="${t}">${sayi(t)}</button>`).join('')}</div>
  <label>Oto al<span><input class="uc-hedef" inputmode="decimal" maxlength="5" autocomplete="off" placeholder="Kapalı" aria-label="${y}. giriş için otomatik alma çarpanı"><i>×</i></span></label>
  <div class="uc-secim" role="group" aria-label="Hazır çarpanlar"><button type="button" data-hedef="0">Kapalı</button>${HEDEFLER.map((h) => `<button type="button" data-hedef="${h}">${kisa(h)}×</button>`).join('')}</div></div></div>`;

/** gorsel(alan, ses) → { kare(durum), yolcu(binenler), alindi(giriş, ben), kapat() } */
export function ucusPaneli(kok, { o, ad, anaSayfa, gorsel, not }) {
  kok.innerHTML = `<section class="uc uc-${o}"><div class="oyunust"><button type="button" class="kucuk geri">← Oyunlar</button><h2>${ad}</h2></div>
    <div class="uc-govde"><div class="uc-sahne"><div class="uc-gorsel"></div><strong class="uc-kat">1,00×</strong><div class="uc-gecmis" aria-label="Son uçuşlar"></div><div class="uc-sayac" hidden><b></b><span>saniye sonra kalkış</span></div><button type="button" class="uc-ses" aria-label="Ses"></button></div>
    <div class="uc-yan"><p class="uc-durum" role="status">Bağlanıyor…</p><p class="uc-kati" hidden><b></b><span></span></p><a class="dugme ana uc-gir" href="#giris" hidden>Giriş yap</a><div class="uc-kartlar">${YUVALAR.map(kartHtml).join('')}</div><button type="button" class="uc-ikinci" aria-expanded="false">+ 2. girişi ekle</button>
    <section class="uc-liste"><h3><span>Uçaktakiler</span><small></small></h3><div></div></section></div></div>
    <p class="not">${not}</p><p class="not">Uçak biri binince ${GIRIS / 1000} saniye bekler, sonra kalkar. Kalkışa kadar girişini değiştirebilir ya da iptal edebilirsin. Aynı uçuşa iki ayrı girişle binebilirsin. Uçak kaybolmadan alırsan giriş × çarpan kadar coin gelir, kaçırırsan giriş gider. Üst sınır ${AZAMI / 100}×, girişler en çok ${sayi(TUTAR_COK)} coin. Elle almada sunucuya ulaşma anı geçerlidir. Sevap Coin gerçek para değildir, paraya çevrilemez.</p></section>`;
  const $ = (s) => kok.querySelector(s); const E = { durum: $('.uc-durum'), kati: $('.uc-kati'), kat: $('.uc-kat'), sayac: $('.uc-sayac'), gecmis: $('.uc-gecmis'), liste: $('.uc-liste div'), baslik: $('.uc-liste h3 span'), kisi: $('.uc-liste small'), ikinci: $('.uc-ikinci'), sahne: $('.uc-sahne') };
  const kayit = `garaj-ucus-${o}`; let ayar = {}; try { ayar = JSON.parse(localStorage.getItem(kayit)) ?? {}; } catch { /* yok say */ }
  const kartlar = YUVALAR.map((yuva, i) => { const k = $(`[data-yuva="${yuva}"]`); const a = ayar.k?.[i] ?? {}; const q = { yuva, el: k, is: k.querySelector('.uc-is'), iptal: k.querySelector('.uc-iptal'), tutar: k.querySelector('.uc-tutar'), hedef: k.querySelector('.uc-hedef'), mesgul: '', sirada: false }; q.tutar.value = a.tutar ?? '50'; q.hedef.value = a.hedef ?? ''; return q; });
  let ikili = !!ayar.ikili; const sakla = () => { try { localStorage.setItem(kayit, JSON.stringify({ ikili, k: kartlar.map((q) => ({ tutar: q.tutar.value, hedef: q.hedef.value })) })); } catch { /* yok say */ } };
  let kapali = false; let bagli = false; let turlar = {}; let kes = null; let hata = ''; let hataZaman = 0; let sonListe = ''; let sonGecmis = ''; let no = 0; const gorulen = new Set(); let ilkListe = true; const ses = sesKur(); const G = gorsel($('.uc-gorsel'), ses); const etki = etkiKur(E.sahne, ses); const sonuclanan = new Set(); let sonKare = performance.now();
  const sesDugme = $('.uc-ses'); const sesYaz = () => { sesDugme.setAttribute('aria-pressed', String(ses.acik())); sesDugme.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM${ses.acik() ? '16.500 9q2 3 0 6m3-9q4 6 0 12' : '17 9l5 6m0-6l-5 6'}"/></svg>`; }; sesYaz(); const sesKes = sesDinle(sesYaz); const ilkDokunus = () => ses.baslat(); document.addEventListener('click', ilkDokunus); // ses istekten sonra açılır; telefonda açılması uzun sürebiliyor
  /** Kendi girişlerin sonuçlandıkça yalnız sana gösterilir. Sayfa açılmadan bitenler gösterilmez. */
  const sonucBak = (l, u) => { const ben = l.filter((x) => x.uye === u?.id); const yeni = ben.filter((x) => x.bitti && !x.iade && !sonuclanan.has(`${x.t}-${x.yuva}`)); if (!yeni.length) return; for (const x of yeni) sonuclanan.add(`${x.t}-${x.yuva}`); if (ilkListe) return; etki.goster(sonucYazisi(u.ad, yeni, ben, Number(ben[0].t.slice(1)))); for (const x of yeni) { const k = kartlar[x.yuva - 1].el; k.classList.remove('kazandi', 'kaybetti'); void k.offsetWidth; k.classList.add(x.odeme ? 'kazandi' : 'kaybetti'); } };
  const uyar = (m) => { hata = m; hataZaman = performance.now(); };

  /** Yalnız bu kanalın son turlarını tutar; her karede bütün geçmiş taranmasın. */
  const topla = () => { const h = coinVerisi().turlar ?? {}; const n = sonNo(h, o); turlar = {}; for (let i = n; i > n - 24 && i > 0; i--) { const id = turAdi(o, i); if (h[id]) turlar[id] = h[id]; } };
  const simdiki = () => { const an = simdi(); const A = asama(turlar, o, an, turSansi); const bitti = A.once && an - A.once.inis < SONUC && A.ad === 'acik'; return { an, A, bitti }; };
  const benim = (id, yuva) => { const u = aktifUye(); return u && id ? coinVerisi().defter.kasa[u.id]?.[girisAdi(id, yuva)] : null; };
  const hazirMi = () => { const d = coinVerisi(); return !!aktifUye() && d.hazir && !d.hata && !d.kasaHata && !d.salonHata && !d.turHata; };
  /** geri: değiştirilen girişin geri gelecek coini */
  const engel = (q, geri = 0) => { const t = tutarOku(q.tutar.value); if (t === null) return `Giriş 10 ile ${sayi(TUTAR_COK)} arasında olmalı.`; if (hedefOku(q.hedef.value) === null) return `Otomatik al 1,01 ile ${AZAMI / 100} arasında olmalı, örneğin 2,5.`; const u = aktifUye(); return kullanilabilir(u.id) + geri < t ? 'Coinin bu girişe yetmiyor.' : ''; };

  async function bin(q) {
    const e = engel(q); if (e) { uyar(e); return; } const u = aktifUye(); const { A } = simdiki(); if (A.ad !== 'acik' && A.ad !== 'giris') return; q.mesgul = 'Biniliyor…'; const yol = girisAdi(A.id ?? turAdi(o, A.n), q.yuva); const id = A.id ?? turAdi(o, A.n);
    onayBekle(yol); panel();
    try {
      if (A.ad === 'acik') await birKez(`turlar/${id}`, { n: A.n, a: SIMDI }).catch(() => {}); // başkası aynı anda açtıysa onun turuna binilir
      await yaz(`kasa/${u.id}/${yol}`, { o, t: id, b: tutarOku(q.tutar.value), hedef: hedefOku(q.hedef.value), z: SIMDI });
    } catch { uyar('Bu uçuşa yetişemedin. Sonrakine binebilirsin.'); } finally { onayla(yol); await new Promise((r) => setTimeout(r, 150)); q.mesgul = ''; panel(); }
  }
  /** Kalkışa kadar girişi değiştirir (yeni) ya da iptal eder (null). */
  async function duzelt(q, id, g, iptal) {
    if (!iptal) { const e = engel(q, g.bahis); if (e) { uyar(e); return; } } const u = aktifUye(); const yol = girisAdi(id, q.yuva); q.mesgul = iptal ? 'İptal ediliyor…' : 'Değiştiriliyor…'; onayBekle(yol); panel();
    try { if (iptal) await sil(`kasa/${u.id}/${yol}`); else await yaz(`kasa/${u.id}/${yol}`, { o, t: id, b: tutarOku(q.tutar.value), hedef: hedefOku(q.hedef.value), z: SIMDI }); } catch { uyar('Süre doldu, girişin olduğu gibi kaldı.'); } finally { onayla(yol); await new Promise((r) => setTimeout(r, 150)); q.mesgul = ''; panel(); }
  }
  async function al(q, id) { const u = aktifUye(); const yol = `${girisAdi(id, q.yuva)}/al`; q.mesgul = 'Alınıyor…'; onayBekle(yol); const istek = yaz(`kasa/${u.id}/${yol}`, SIMDI); panel(); try { await istek; } catch { uyar('Alma isteği sunucuya geç ulaştı.'); } finally { onayla(yol); await new Promise((r) => setTimeout(r, 150)); q.mesgul = ''; panel(); } }

  /** Özel günde bu kazanca şu an eklenecek coin. */
  const ekKalan = (kazanc) => { const an = simdi(); return ucusEki(kazanc, an, coinVerisi().defter.ucusEk(aktifUye()?.id, an), ucusSiniri(coinVerisi().uyeler[aktifUye()?.id])); };
  const yazi = (e, v) => { if (e.textContent !== v) e.textContent = v; };
  function kartCiz(q, A, kat, hazir) {
    const g = A.ad === 'acik' ? null : benim(A.id, q.yuva); const b = q.is; let m = ''; let is = ''; let sinif = ''; const t = tutarOku(q.tutar.value); const tutar = t === null ? '' : ` · ${sayi(t)} coin`; const acik = A.ad === 'acik' || A.ad === 'giris'; const duzenle = !!g && A.ad === 'giris' && !q.mesgul;
    if (!hazir) m = 'Bekle…'; else if (q.mesgul) m = q.mesgul; else if (g?.bitti) { m = g.iade ? 'İade edildi' : g.odeme ? `${katYaz(g.kat)} aldın · ${sayi(g.odeme + (g.ek ?? 0))}` : 'Kaçırdın'; sinif = g.odeme ? 'aldi' : 'kacti'; } else if (g && A.ad === 'havada') { const pay = Math.floor(g.bahis * kat / 100); m = `Al · ${sayi(pay + ekKalan(pay - g.bahis))} coin`; is = 'al'; sinif = 'havada'; } else if (g && duzenle && t !== null && hedefOku(q.hedef.value) !== null && (t !== g.bahis || hedefOku(q.hedef.value) !== g.hedef)) { m = `Değiştir${tutar}`; is = 'degis'; } else if (g) { m = `Bindin · ${sayi(g.bahis)} coin`; sinif = 'bindi'; } else if (acik) { m = `Uçağa bin${tutar}`; is = 'bin'; } else if (q.sirada) { m = 'Sıradasın · vazgeç'; is = 'sira'; sinif = 'bindi'; } else { m = `Sonraki uçuşa bin${tutar}`; is = 'sira'; sinif = 'sonra'; }
    yazi(b, m); b.disabled = !is; b.dataset.is = is; if (b.dataset.hal !== sinif) { b.dataset.hal = sinif; } const kilit = (!!g && !g.bitti && !duzenle) || !!q.mesgul; q.iptal.hidden = !(duzenle && hazir); for (const e of [q.tutar, q.hedef]) e.disabled = kilit; q.el.classList.toggle('kilitli', kilit);
    const h = hedefOku(q.hedef.value); q.tutar.setAttribute('aria-invalid', String(t === null)); q.hedef.setAttribute('aria-invalid', String(h === null)); for (const d of q.el.querySelectorAll('.uc-secim button')) { d.disabled = kilit; const s = d.dataset.tutar ? Number(d.dataset.tutar) === t : d.dataset.hedef ? Number(d.dataset.hedef) === h : false; d.setAttribute('aria-pressed', String(s)); }
    if (q.sirada && acik && hazir && !q.mesgul && !g) { q.sirada = false; bin(q); }
  }
  function panel() {
    if (kapali) return; const d = coinVerisi(); const u = aktifUye(); const hazir = hazirMi() && bagli; const { an, A, bitti } = simdiki(); const kat = A.ad === 'havada' ? A.kat : 100; $('.uc-gir').hidden = !!u; $('.uc-kartlar').hidden = E.ikinci.hidden = !u;
    kartlar[1].el.hidden = !ikili; yazi(E.ikinci, ikili ? '− 2. girişi kaldır' : '+ 2. girişi ekle'); E.ikinci.setAttribute('aria-expanded', String(ikili)); E.ikinci.disabled = ikili && A.ad !== 'acik' && !!benim(A.id, 2) && !benim(A.id, 2).bitti; if (u) for (const q of kartlar) if (q.yuva === 1 || ikili) kartCiz(q, A, kat, hazir);
    const sn = Math.ceil((A.kalan ?? 0) / 1000); const S = { acik: bitti ? 'Yeni uçuş hazır.' : 'Uçak hazır. İlk binen geri sayımı başlatır.', giris: `Kalkışa ${sn} saniye`, bekle: 'Kapılar kapandı', kos: 'Kalkıyor…', havada: 'Uçuş sürüyor' }[A.ad]; const son = bitti ? `Uçak ${katYaz(Math.min(AZAMI, A.once.son))} katında kayboldu. ` : '';
    if (performance.now() - hataZaman > 4500) hata = ''; yazi(E.durum, !onlineMumkun() ? 'Bu oyun yalnız Garaj sitesinde oynanır.' : !u ? 'Sevap Coin ile oynamak için giriş yap.' : d.turHata ? 'Uçuşlar şu an kapalı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : !bagli ? 'Sunucuya bağlanılıyor…' : !hazir ? 'Bakiye bekleniyor…' : hata || son + S);
    E.kati.hidden = !hazir || !ucusEki(1, an, 0); if (!E.kati.hidden) { const kalan = ucusSiniri(d.uyeler[u.id]) - d.defter.ucusEk(u.id, an); yazi(E.kati.firstElementChild, `${coinKati(an)} kat kazanç`); yazi(E.kati.lastElementChild, kalan === Infinity ? 'Ek coin sınırın yok' : kalan > 0 ? `Bugünkü ek coin hakkın ${sayi(kalan)}` : 'Bugünkü ek coin hakkın doldu, normal kazançla sürüyor'); }
    // liste: tur açılana kadar son uçuşu gösterir
    const gosterilen = A.ad === 'acik' ? A.once?.id : A.id; const l = d.hazir && gosterilen ? yolcular(d.defter.kasa, d.uyeler, gosterilen) : []; const kisi = [...new Set(l.map((x) => x.uye))]; yazi(E.baslik, A.ad === 'acik' && l.length ? 'Son uçuş' : 'Uçaktakiler'); yazi(E.kisi, kisi.length ? `${kisi.length} kişi` : '');
    const html = kisi.length ? kisi.map((k) => { const n = l.filter((x) => x.uye === k); const r = uyeOrani(d.defter.kasa[k], o); return `<article class="uc-yolcu${k === u?.id ? ' ben' : ''}">${avatarHtml(k, n[0].ad)}<div class="uc-kim"><b>${esc(n[0].ad)}</b><span title="Toplam coin">${COIN_SVG}${sayi(d.defter.uye(k).bakiye)}</span><span class="uc-oran" title="${r.n} girişin ${r.kazanc} tanesini aldı"><i style="--o:${r.yuzde}%"></i>%${r.yuzde} kazanma</span></div><div class="uc-girisler">${n.map((x) => `<span class="${!x.bitti ? 'hava' : x.iade ? '' : x.odeme ? 'aldi' : 'kacti'}"><em>${sayi(x.bahis)}</em>${!x.bitti ? (x.hedef ? `oto ${kisa(x.hedef)}×` : 'uçuyor') : x.iade ? 'iade' : x.odeme ? `${katYaz(x.kat)} <b>+${sayi(x.odeme + (x.ek ?? 0))}</b>` : 'kaçırdı'}</span>`).join('')}</div></article>`; }).join('') : '<p class="not">Uçakta kimse yok. İlk sen bin!</p>'; if (html !== sonListe) { sonListe = html; E.liste.innerHTML = html; }
    G.yolcu?.(A.ad === 'acik' ? [] : kisi.map((k) => { const n = l.filter((x) => x.uye === k); return { uye: k, ad: n[0].ad, ben: k === u?.id, indi: n.every((x) => x.bitti) && n.some((x) => x.odeme && !x.iade) }; }));
    if (d.hazir) sonucBak(l, u);
    for (const x of l) if (x.bitti && x.odeme && !x.iade) { const a = `${x.uye}/${girisAdi(gosterilen, x.yuva)}`; if (!gorulen.has(a)) { gorulen.add(a); if (!ilkListe && A.ad === 'havada') G.alindi?.(x, x.uye === u?.id); } } if (d.hazir) ilkListe = false;
    const gh = gecmis(turlar, o, an - (bitti ? 0 : 0), turSansi, 12).map((x) => `<span class="${x.kat >= 1000 ? 'cok' : x.kat >= 200 ? 'iyi' : ''}">${katYaz(x.kat)}</span>`).join(''); if (gh !== sonGecmis) { sonGecmis = gh; E.gecmis.innerHTML = gh; }
  }
  function kare() {
    if (kapali) return; no = requestAnimationFrame(kare); const simdiKare = performance.now(); etki.kare(simdiKare - sonKare); sonKare = simdiKare; const { an, A, bitti } = simdiki(); let q;
    if (bitti) q = { ad: 'bitti', n: A.once.n, ms: A.once.inis - A.once.basla, gecen: an - A.once.inis, kat: Math.min(AZAMI, A.once.son) }; else if (A.ad === 'kos' || A.ad === 'havada') q = { ad: A.ad, n: A.n, ms: an - A.basla, kat: A.ad === 'havada' ? anKat(an - A.basla) : 100 }; else q = { ad: A.ad === 'giris' ? 'giris' : 'acik', n: A.n, ms: -KOSU, kat: 100, kalan: A.kalan };
    yazi(E.kat, katYaz(q.kat)); if (E.sahne.dataset.ad !== q.ad) E.sahne.dataset.ad = q.ad; E.sayac.hidden = q.ad !== 'giris'; if (q.ad === 'giris') yazi(E.sayac.firstElementChild, String(Math.ceil(q.kalan / 1000))); G.kare(q);
  }
  // iPhone, yazısı sürekli değişen düğmede "click" olayını geciktirebiliyor. "Al" parmak değdiği anda gider; ardından gelen click yok sayılır.
  let dokundu = null;
  kok.addEventListener('pointerdown', (e) => {
    dokundu = null; const b = e.target.closest?.('.uc-is'); if (!b || b.disabled || b.dataset.is !== 'al' || !e.isPrimary || e.button > 0) return; const q = kartlar.find((x) => x.is === b); const { A } = simdiki(); if (!q || q.mesgul || A.ad !== 'havada') return; dokundu = b; al(q, A.id);
  });
  kok.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (b && b === dokundu) { dokundu = null; return; } if (!b || b.disabled) return; if (b.classList.contains('geri')) { anaSayfa(); return; } if (b === sesDugme) { ses.degistir(); sesYaz(); return; } if (b === E.ikinci) { ikili = !ikili; kartlar[1].sirada = false; sakla(); panel(); return; } const q = kartlar.find((x) => x.el.contains(b)); if (!q) return; hata = '';
    if (b === q.iptal) { const { A } = simdiki(); const g = A.ad === 'giris' ? benim(A.id, q.yuva) : null; if (g && !q.mesgul) duzelt(q, A.id, g, true); return; }
    if (b === q.is) { if (q.mesgul) return; const { A } = simdiki(); if (b.dataset.is === 'degis') { const g = A.ad === 'giris' ? benim(A.id, q.yuva) : null; if (g) duzelt(q, A.id, g, false); return; } if (b.dataset.is === 'al' && A.ad === 'havada') al(q, A.id); else if (b.dataset.is === 'bin') bin(q); else if (b.dataset.is === 'sira') { const m = q.sirada ? '' : engel(q); if (m) uyar(m); else q.sirada = !q.sirada; } panel(); return; }
    if (b.dataset.tutar) q.tutar.value = b.dataset.tutar; else if (b.dataset.hedef) q.hedef.value = b.dataset.hedef === '0' ? '' : kisa(Number(b.dataset.hedef)); else if ('yarim' in b.dataset) { const y = aktifUye() ? yarimPot(kullanilabilir(aktifUye().id)) : 0; if (y) q.tutar.value = String(y); else uyar('Yarım pot için en az 20 coinin olmalı.'); } sakla(); panel();
  });
  kok.addEventListener('input', () => { hata = ''; sakla(); panel(); }); const k1 = coinDinle(() => { topla(); panel(); }); const k2 = uyeDinle(() => panel()); const saat = setInterval(panel, 100);
  if (onlineMumkun()) dinle('.info/connected', (v) => { bagli = v === true; panel(); }).then((f) => { if (kapali) f(); else kes = f; }).catch(() => {});
  no = requestAnimationFrame(kare); return () => { kapali = true; clearInterval(saat); cancelAnimationFrame(no); k1(); k2(); kes?.(); document.removeEventListener('click', ilkDokunus); etki.kapat(); G.kapat?.(); sesKes(); ses.kapat(); };
}
