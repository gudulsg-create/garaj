// Garaj — Haftanın 11'i: 4-4-2 sahası üzerinde oy verme, sonuçlar, yönetici kadro düzenlemesi.
import { onlineMumkun, yaz, sil, dinle } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, simdi } from './coin.js';
import { TAKIM, oyuncuId } from './kadro.js';
import { oyuncuDetay } from './oyuncu-detay.js';
import { sahaResmi } from './oyuncu-uc.js';
import { kisaAd } from './mac.js';
import { haftaIstatistigi, kartPuani, kartTuru, sezonIstatistigi } from './oyuncu-kart.js';
import { HATLAR, YUVALAR, kadroKur, oylamalar, oylamaDurumu, oyGecerli, onbirSonucu, kimKime } from './onbir-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zaman = (t) => new Date(t).toLocaleString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
const kalan = (ms) => { const d = Math.max(0, Math.ceil(ms / 60000)); return d >= 2880 ? `${Math.floor(d / 1440)} gün ${Math.floor((d % 1440) / 60)} saat` : d >= 60 ? `${Math.floor(d / 60)} saat ${d % 60} dakika` : `${d} dakika`; };
const KISA_HAT = { K: 'KL', D: 'DF', O: 'OS', F: 'FV' };
const SEZON = (() => { const d = new Date(); const y = d.getFullYear() - (d.getMonth() < 6 ? 1 : 0); return `${y}–${String(y + 1).slice(2)}`; })();
const baslik = (x) => String(x ?? '').replace(/\s+(A\.Ş\.|FK|SK)$/, '').toLocaleLowerCase('tr').replace(/(^|[\s.])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase('tr'));
const kartRengi = (s) => (s.kir ? '<i class="oc-krm" role="img" aria-label="Kırmızı kart"></i>' : s.sari ? '<i class="oc-sri" role="img" aria-label="Sarı kart"></i>' : '0');
/** Oyuncu kartı. s: haftanın istatistiği (null: oynamadı, undefined: veri yok); hat: sahadaki yeri; buyuk: istatistikli seçim kartı. */
function kartHtml(o, s, hat, buyuk, alt = '') {
  const p = s?.sezon ? s.puan : kartPuani(s, o.m); const ust = `<span class="oc-ust"><b>${p ?? '–'}</b><small>${KISA_HAT[hat]}</small></span><span class="ob-forma">${o.no || ''}</span><strong class="ob-ad">${buyuk && kisa(o.ad) !== o.ad ? `<small>${esc(o.ad.replace(kisa(o.ad), '').trim())}</small>` : ''}${esc(kisa(o.ad))}</strong>`;
  if (!buyuk) return `<span class="oc oc-${kartTuru(p)} t-${o.t}">${ust}<small class="oc-not">${alt || (s?.sezon ? (s.gol ? `${s.gol} gol` : `${s.mac} maç`) : s ? (s.gol ? `${s.gol} gol` : `${s.dk} dk`) : s === null ? 'oynamadı' : '&nbsp;')}</small></span>`;
  if (s?.sezon) return `<span class="oc oc-buyuk oc-${kartTuru(p)} t-${o.t}">${ust}<span class="oc-ist">${[['Maç', s.mac], ['Dakika', s.dk], ['Gol', s.gol], ['Asist', s.as ?? '–'], ['Sarı', s.sari], ['Kırmızı', s.kir]].map(([a, b]) => `<span><small>${a}</small><b>${b}</b></span>`).join('')}</span><small class="oc-not">${s.ilk} maçta ilk 11${s.kk ? `, ${s.kk} kendi kalesine` : ''}. Puan sezon ortalaması.</small></span>`;
  const ist = s ? [['Süre', `${s.dk} dk`], ['Gol', s.gol], ['Kart', kartRengi(s)], ['Yenen', s.ye], ['Kadro', s.ilk ? 'İlk 11' : 'Yedek'], ['Skor', `${s.at}-${s.ye}`]] : null;
  return `<span class="oc oc-buyuk oc-${kartTuru(p)} t-${o.t}">${ust}${ist ? `<span class="oc-ist">${ist.map(([a, b]) => `<span><small>${a}</small><b>${b}</b></span>`).join('')}</span><small class="oc-not">${s.kk ? 'Kendi kalesine gol. ' : ''}${esc(baslik(s.rakip))} ${s.evMi ? 'evde' : 'deplasmanda'}</small>` : `<small class="oc-not oc-bos">${s === null ? 'Bu hafta ligde oynamadı' : 'Maç istatistiği daha gelmedi'}</small>`}</span>`;
}
const hatAdi = { K: 'Kaleci', D: 'Defans', O: 'Orta saha', F: 'Forvet' }; const MEVKI = [['K', 'Kaleci'], ['D', 'Defans'], ['O', 'Orta saha'], ['OF', 'Kanat'], ['F', 'Forvet']];
/** Sahada gösterilecek kısa ad: soyadı (tek adlılarda kendisi). */
const kisa = (ad) => (/^(Oh Hyeon)/.test(ad) ? 'Oh' : /^Barış Alper/.test(ad) ? 'Barış Alper' : ad.split(' ').at(-1));

/** Ana sayfadaki kısa durum yazısı. */
export function onbirDurumu() { const l = oylamalar(coinVerisi().maclar); const t = simdi(); const a = l.find((o) => oylamaDurumu(o, t) === 'acik'); if (a) return `${a.ad} oylaması açık, ${kalan(a.bit - t)} kaldı.`; const b = l.find((o) => oylamaDurumu(o, t) === 'bekliyor'); return b ? `${b.ad} oylaması ${zaman(b.bas)} açılacak.` : 'Beşiktaş, Fenerbahçe ve Galatasaray’dan haftanın en iyileri.'; }

export function onbirSayfasi(kok) {
  let kapandi = false; let oylar = null; let ek = {}; let hata = ''; let bilgi = ''; let sec = Array(11).fill(null); let yuva = null; let takim = 'hepsi'; let secHafta = null; let hazirlanan = null; let mesgul = false; let degistir = false; const kapat = []; let bagli = false; let haftalar = {}; let basaDon = false; let kapatDetay = null; let aktifIst = null; const istH = (o) => (o.devre ? null : o.hafta);
  const ist = (o, hafta) => (hafta ? haftaIstatistigi(o, haftalar[hafta]) : sezonIstatistigi(o, haftalar)); const puan = (o, hafta) => { const s = ist(o, hafta); return s?.sezon ? s.puan : kartPuani(s, o.m); };
  const istGetir = async () => { try { const r = await fetch(`data/oyuncular.json?v=${Math.floor(Date.now() / 60000)}`); if (!r.ok) return; haftalar = (await r.json()).haftalar ?? {}; ciz(); } catch { /* istatistiksiz de oy verilir */ } };
  let tema = false; const cerceve = (ic) => `<div class="on-sayfa ob-sayfa ${tema ? 'ob-tsl' : ''}"><div class="oyunust"><a class="kucuk geri" href="#turnuvalar">← Turnuvalar</a><h2>${tema ? 'İlk yarının 11’i' : 'Haftanın 11’i'}</h2></div>${ic}</div>`;
  const yer = (o, i, alt, dugme, hafta) => `<${dugme ? `button data-yuva="${i}"` : o ? `button data-bak="${o.id}" data-bi="${i}" data-bh="${hafta}" data-alt="${esc(alt ?? '')}"` : 'div'} class="ob-oyuncu ${yuva === i ? 'secili' : ''}" aria-label="${hatAdi[YUVALAR[i]]}: ${o ? `${esc(o.ad)}${puan(o, hafta) ? `, puanı ${puan(o, hafta)}` : ''}` : 'seçilmedi'}">${o ? kartHtml(o, ist(o, hafta), YUVALAR[i], false, alt) : `<span class="oc oc-secilmedi"><b>+</b><small>${hatAdi[YUVALAR[i]]}</small></span>`}</${dugme || o ? 'button' : 'div'}>`;
  const saha = (l, dugme, hafta) => { let i = 0; return `<div class="ob-saha">${HATLAR.map(([, n]) => `<div class="ob-hat">${Array.from({ length: n }, () => { const x = l[i]; const h = yer(x?.o, i, x?.alt, dugme, hafta); i++; return h; }).join('')}</div>`).reverse().join('')}</div>`; };
  const takimYazi = '<p class="ob-takimlar"><span class="t-gs">Galatasaray</span><span class="t-fb">Fenerbahçe</span><span class="t-bjk">Beşiktaş</span></p>';

  function bagla() {
    if (bagli || !onlineMumkun() || !aktifUye()) return; bagli = true; const ac = (y, al) => dinle(y, (v) => { al(v); ciz(); }, () => { hata = 'Oylama açılamadı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.'; ciz(); }).then((k) => { if (kapandi) k(); else kapat.push(k); }).catch(() => { hata = 'Bağlanılamadı.'; ciz(); });
    ac('onbir/oy', (v) => { oylar = v ?? {}; }); ac('onbir/kadro', (v) => { ek = v ?? {}; });
  }
  function listeHtml(kadro, hafta) {
    const h = YUVALAR[yuva]; const l = [...kadro.values()].filter((o) => !o.gizli && o.m.includes(h) && (takim === 'hepsi' || o.t === takim)).sort((a, b) => (puan(b, hafta) ?? -1) - (puan(a, hafta) ?? -1) || Object.keys(TAKIM).indexOf(a.t) - Object.keys(TAKIM).indexOf(b.t) || a.no - b.no);
    return `<section class="kart ob-liste"><h3>${hatAdi[h]} seç</h3><div class="sl-secenek ob-suz" role="group" aria-label="Takım">${[['hepsi', 'Hepsi'], ['gs', 'GS'], ['fb', 'FB'], ['bjk', 'BJK']].map(([k, a]) => `<button class="kucuk ${takim === k ? 'secili' : ''}" data-takim="${k}" aria-pressed="${takim === k}">${a}</button>`).join('')}</div>
      <div class="ob-adaylar">${l.map((o) => { const j = sec.indexOf(o.id); const p = puan(o, hafta); return `<button data-oyuncu="${o.id}" class="${j >= 0 ? 'var' : ''} ${ist(o, hafta) === null ? 'oynamadi' : ''}" ${j >= 0 && j !== yuva ? 'disabled' : ''} aria-label="${esc(o.ad)}, ${TAKIM[o.t]}${p ? `, puanı ${p}` : ''}${j >= 0 ? ', seçildi' : ''}">${kartHtml(o, ist(o, hafta), h, true)}${j >= 0 ? '<em>Seçildi</em>' : ''}</button>`; }).join('')}</div></section>`;
  }
  function sonucHtml(o, kadro) {
    const s = onbirSonucu(oylar[o.anahtar], o, kadro); if (!s.katilan) return `<section class="kart"><p>${o.ad} oylamasında oy kullanan olmadı.</p></section>`;
    const l = HATLAR.flatMap(([h, n]) => Array.from({ length: n }, (_, i) => { const x = s.hatlar[h][i]; return x ? { o: kadro.get(x.id), alt: `${x.oy} oy` } : null; })); const y = s.yildiz && kadro.get(s.yildiz.id);
    return `${saha(l, false, istH(o))}${takimYazi}<section class="kart"><p><b>${s.katilan} kişi</b> oy verdi. ${o.devre ? 'Devrenin' : 'Haftanın'} yıldızı: <b>${esc(y?.ad)}</b> (${s.yildiz.oy} oy).</p><button class="kucuk" data-is="paylas">Sonucu paylaş</button></section>${kimKimeHtml(o, kadro, false)}`;
  }
  function kimKimeHtml(o, kadro, acik_) {
    const l = kimKime(oylar[o.anahtar], o, kadro); if (!l.length) return ''; const uy = coinVerisi().uyeler; const ben = aktifUye()?.id;
    const satir = (x) => `<li>${avatarHtml(x.uye, uy[x.uye]?.ad ?? '?')}<div><b>${esc(uy[x.uye]?.ad ?? x.uye)}${x.uye === ben ? ' (sen)' : ''}</b>${HATLAR.map(([h, n], k) => { const bas = HATLAR.slice(0, k).reduce((t, [, m]) => t + m, 0); return `<p><small>${hatAdi[h]}</small> ${x.ids.slice(bas, bas + n).map((id) => esc(kisa(kadro.get(id)?.ad ?? '?'))).join(', ')}</p>`; }).join('')}</div></li>`;
    return `<details class="kart ob-kimkime" ${acik_ ? 'open' : ''}><summary>Kim kime oy verdi? <small>${l.length} kişi</small></summary><ul>${l.map(satir).join('')}</ul></details>`;
  }
  function yonetimHtml(kadro) { return `<details class="kart ob-yonetim"><summary>Yönetici: kadroyu düzenle</summary><form class="ob-ekle"><label>Oyuncu adı<input name="ad" maxlength="40" autocomplete="off"></label><label>Forma no<input name="no" inputmode="numeric" maxlength="2"></label><label>Takım<select name="t">${Object.entries(TAKIM).map(([k, a]) => `<option value="${k}">${a}</option>`).join('')}</select></label><label>Mevki<select name="m">${MEVKI.map(([k, a]) => `<option value="${k}">${a}</option>`).join('')}</select></label><button class="ana">Ekle</button></form>
      <ul>${[...kadro.values()].sort((a, b) => a.t.localeCompare(b.t) || a.no - b.no).map((o) => `<li><span>${esc(o.ad)} <small>${TAKIM[o.t]}, ${o.no || '-'}</small></span><button class="kucuk" data-gizle="${o.id}">${o.gizli ? 'Geri al' : 'Çıkar'}</button></li>`).join('')}</ul></details>`; }

  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); bagla(); const acikDetay = kok.querySelector('.ob-yonetim')?.open; const kkAcik = kok.querySelector('.ob-kimkime')?.open; const kaydir = kok.querySelector('.ob-adaylar')?.scrollTop ?? 0;
    if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Oylama yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('<section class="kart"><p>Oy vermek için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; }
    if (hata && !oylar) { kok.innerHTML = cerceve(`<p class="hata">${esc(hata)}</p>`); return; }
    if (!d.maclarHam || !oylar) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Oylama yükleniyor…</p></section>'); return; }
    const kadro = kadroKur(ek); const t = simdi(); const l = oylamalar(d.maclar); const acik = l.find((o) => oylamaDurumu(o, t) === 'acik'); const gelecek = l.find((o) => oylamaDurumu(o, t) === 'bekliyor'); const biten = l.filter((o) => oylamaDurumu(o, t) === 'bitti').reverse();
    let govde = ''; tema = !!acik?.devre;
    if (acik) {
      aktifIst = istH(acik); const benim = oylar[acik.anahtar]?.[u.id]; if (hazirlanan !== acik.anahtar) { hazirlanan = acik.anahtar; const k = benim?.k?.split(',') ?? []; sec = oyGecerli(k, kadro) ? k : Array(11).fill(null); degistir = !benim; }
      const n = sec.filter(Boolean).length; const katilan = Object.values(oylar[acik.anahtar] ?? {}).length;
      govde += `<section class="id-cuzdan"><div><span>${acik.devre ? `Trendyol Süper Lig ${SEZON}, ilk yarı` : `${acik.ad} oylaması`}</span><b class="ob-kalan">${kalan(acik.bit - t)}</b></div><p>${acik.devre ? `Ligin ilk yarısının en iyilerini seç. Kartlarda oyuncunun bu sezon ligde oynadığı bütün maçlar sayılır. Lig yeniden başlayınca, ${zaman(acik.bit)} kapanır.` : `${zaman(acik.bit)} kapanır.`} Şu ana kadar ${katilan} kişi oy verdi. Kimin kimi seçtiği aşağıda, toplu sonuç kapanınca açıklanır.</p></section>${bilgi ? `<p class="iyi" role="status">${bilgi}</p>` : ''}
        ${saha(sec.map((id) => (id ? { o: kadro.get(id) } : null)), degistir, aktifIst)}${takimYazi}${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}
        ${degistir ? `${yuva !== null ? listeHtml(kadro, aktifIst) : `<p class="ms-durum">${n === 11 ? 'Kadron hazır.' : `Sahada boş yere dokunup oyuncu seç (${n}/11). Seçtiğine dokununca maç istatistikleri açılır.`}</p>`}<button class="ana id-yatir" data-is="oyla" ${n === 11 && !mesgul ? '' : 'disabled'}>${mesgul ? 'Gönderiliyor…' : benim ? 'Oyumu güncelle' : 'Oyumu ver'}</button>` : '<button data-is="degistir">Oyumu değiştir</button>'}${kimKimeHtml(acik, kadro, !degistir)}`;
    } else if (gelecek) govde += `<section class="id-cuzdan"><div><span>Sıradaki oylama</span><b class="ob-kalan">${gelecek.ad}</b></div><p>${gelecek.devre ? `${zaman(gelecek.bas)} açılır, lig yeniden başlayınca ${zaman(gelecek.bit)} kapanır.` : `Son maçtan sonra, ${zaman(gelecek.bas)} açılır ve 24 saat sürer.`}</p></section>`;
    else govde += '<section class="kart"><p>Yeni haftanın maç saatleri açıklanınca oylama zamanı burada yazacak.</p></section>';
    if (biten.length) { const o = biten.find((x) => x.anahtar === secHafta) ?? biten[0]; govde += `<h3 class="bolum">${o.ad}nın 11’i</h3>${biten.length > 1 ? `<div class="id-haftalar">${biten.map((x) => `<button class="kucuk ${x === o ? 'secili' : ''}" aria-pressed="${x === o}" data-hafta="${x.anahtar}">${x.ad}</button>`).join('')}</div>` : ''}${sonucHtml(o, kadro)}`; }
    govde += `<p class="not">Dizilim 4-4-2: 1 kaleci, 4 defans, 4 orta saha, 2 forvet. Her hatta en çok oy alanlar girer, eşitlikte kura çekilir. Kanat oyuncuları hem orta sahada hem forvette seçilebilir.</p><p class="not">Karttaki puanı Garaj, TFF’nin lig maçı verisinden hesaplar: oynadığı süre, gol, kart, maç sonucu, kaleci ve defansta yenen gol. Asist verisi yok.</p>${u.yonetici ? yonetimHtml(kadro) : ''}`;
    kok.innerHTML = cerceve(govde); const y = kok.querySelector('.ob-yonetim'); if (y && acikDetay) y.open = true; const kk = kok.querySelector('.ob-kimkime'); if (kk && kkAcik !== undefined) kk.open = kkAcik; const l2 = kok.querySelector('.ob-adaylar'); if (l2 && !basaDon) l2.scrollTop = kaydir; basaDon = false;
  }
  const yenile = () => { if (kok.contains(document.activeElement) && document.activeElement.matches('input, select')) return; ciz(); };
  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', '#onbir'); return; }
    const b = e.target.closest('button'); if (!b || b.disabled) return; const x = b.dataset; const u = aktifUye(); hata = ''; bilgi = '';
    const bak = (id, i, hafta, alt, islem) => { const o = kadroKur(ek).get(id); if (!o) return; const s = ist(o, hafta); kapatDetay = oyuncuDetay({ o, kisa: kisa(o.ad), hatAdi: hatAdi[YUVALAR[i]], s, puan: puan(o, hafta), hafta, etiket: hafta ? '' : `${SEZON} sezonu`, alt, rakipAd: s && !s.sezon ? kisaAd({ id: '', ad: s.rakip }) : '', islem }); };
    if (x.bak) { bak(x.bak, Number(x.bi), Number(x.bh), x.alt); return; }
    if (x.yuva && sec[x.yuva]) { const i = Number(x.yuva); bak(sec[i], i, aktifIst, '', { degistir: () => { yuva = i; basaDon = true; ciz(); kok.querySelector('.ob-liste')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, cikar: () => { sec[i] = null; yuva = null; ciz(); } }); return; }
    if (x.yuva) { yuva = Number(x.yuva); basaDon = true; ciz(); kok.querySelector('.ob-liste')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else if (x.takim) { takim = x.takim; basaDon = true; ciz(); } else if (x.hafta) { secHafta = x.hafta; ciz(); }
    else if (x.oyuncu) { sec[yuva] = sec[yuva] === x.oyuncu ? null : x.oyuncu; const s = sec.findIndex((v, i) => !v && YUVALAR[i] === YUVALAR[yuva]); const g = s >= 0 ? s : sec.findIndex((v) => !v); if (sec[yuva]) yuva = g >= 0 ? g : null; basaDon = true; ciz(); }
    else if (x.gizle) { try { if (ek[x.gizle] && !ek[x.gizle].gizli) await sil(`onbir/kadro/${x.gizle}`); else if (ek[x.gizle]?.gizli) await sil(`onbir/kadro/${x.gizle}`); else await yaz(`onbir/kadro/${x.gizle}`, { gizli: true }); } catch { hata = 'Kadro değiştirilemedi.'; ciz(); } }
    else if (x.is === 'degistir') { degistir = true; ciz(); } else if (x.is === 'paylas') { const h = kok.querySelector('h3.bolum').textContent; const m = `Garaj ${h}\n${[...[...kok.querySelectorAll('.ob-saha')].at(-1).querySelectorAll('.ob-ad')].map((n) => n.textContent).reverse().join(', ')}`; const url = `${location.origin}${location.pathname}#onbir`; try { if (navigator.share) await navigator.share({ title: 'Garaj', text: m, url }); else window.open(`https://wa.me/?text=${encodeURIComponent(`${m} ${url}`)}`, '_blank', 'noopener'); } catch { /* vazgeçildi */ } }
    else if (x.is === 'oyla') { const o = oylamalar(coinVerisi().maclar).find((v) => oylamaDurumu(v, simdi()) === 'acik'); if (!o || !oyGecerli(sec, kadroKur(ek))) { hata = o ? 'Seçtiğin bir oyuncu artık kadroda değil, yerine başkasını seç.' : 'Oylama kapandı.'; ciz(); return; } mesgul = true; ciz(); try { await yaz(`onbir/oy/${o.anahtar}/${u.id}`, { k: sec.join(','), z: { '.sv': 'timestamp' } }); bilgi = 'Oyun kaydedildi. Oylama kapanana kadar değiştirebilirsin.'; degistir = false; yuva = null; } catch { hata = 'Oyun kaydedilemedi, tekrar dene.'; } mesgul = false; ciz(); window.scrollTo(0, 0); }
  });
  kok.addEventListener('submit', async (e) => { e.preventDefault(); const f = new FormData(e.target); const ad = String(f.get('ad')).trim(); const no = Number(f.get('no')) || 0; if (ad.length < 2) return; document.activeElement?.blur(); try { await yaz(`onbir/kadro/${oyuncuId(f.get('t'), ad)}`, { ad, no, t: f.get('t'), m: f.get('m') }); } catch { hata = 'Oyuncu eklenemedi.'; } ciz(); });
  sahaResmi().then((u) => { if (u && !kapandi) kok.style.setProperty('--ob-resim', `url(${u})`); });
  istGetir(); const saat = setInterval(yenile, 60_000); const istSaat = setInterval(istGetir, 5 * 60_000); kapat.push(coinDinle(yenile), uyeDinle(yenile));
  return () => { kapandi = true; kapatDetay?.(); kok.style.removeProperty('--ob-resim'); clearInterval(saat); clearInterval(istSaat); kapat.forEach((k) => k()); };
}
