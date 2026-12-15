// Garaj — Haftanın 11'i: 4-4-2 sahası üzerinde oy verme, sonuçlar, yönetici kadro düzenlemesi.
import { onlineMumkun, yaz, sil, dinle } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { coinDinle, coinVerisi, simdi } from './coin.js';
import { TAKIM, oyuncuId } from './kadro.js';
import { HATLAR, YUVALAR, kadroKur, oylamalar, oylamaDurumu, oyGecerli, onbirSonucu } from './onbir-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zaman = (t) => new Date(t).toLocaleString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
const kalan = (ms) => { const d = Math.max(0, Math.ceil(ms / 60000)); return d >= 60 ? `${Math.floor(d / 60)} saat ${d % 60} dakika` : `${d} dakika`; };
const hatAdi = { K: 'Kaleci', D: 'Defans', O: 'Orta saha', F: 'Forvet' }; const MEVKI = [['K', 'Kaleci'], ['D', 'Defans'], ['O', 'Orta saha'], ['OF', 'Kanat'], ['F', 'Forvet']];
/** Sahada gösterilecek kısa ad: soyadı (tek adlılarda kendisi). */
const kisa = (ad) => (/^(Oh Hyeon)/.test(ad) ? 'Oh' : /^Barış Alper/.test(ad) ? 'Barış Alper' : ad.split(' ').at(-1));

/** Ana sayfadaki kısa durum yazısı. */
export function onbirDurumu() { const l = oylamalar(coinVerisi().maclar); const t = simdi(); const a = l.find((o) => oylamaDurumu(o, t) === 'acik'); if (a) return `${a.hafta}. hafta oylaması açık, ${kalan(a.bit - t)} kaldı.`; const b = l.find((o) => oylamaDurumu(o, t) === 'bekliyor'); return b ? `${b.hafta}. hafta oylaması ${zaman(b.bas)} açılacak.` : 'Beşiktaş, Fenerbahçe ve Galatasaray’dan haftanın en iyileri.'; }

export function onbirSayfasi(kok) {
  let kapandi = false; let oylar = null; let ek = {}; let hata = ''; let bilgi = ''; let sec = Array(11).fill(null); let yuva = null; let takim = 'hepsi'; let secHafta = null; let hazirlanan = null; let mesgul = false; let degistir = false; const kapat = []; let bagli = false;
  const cerceve = (ic) => `<div class="on-sayfa ob-sayfa"><div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>Haftanın 11’i</h2></div>${ic}</div>`;
  const forma = (o, i, alt, dugme) => `<${dugme ? `button data-yuva="${i}"` : 'div'} class="ob-oyuncu ${o ? `t-${o.t}` : 'bos'} ${yuva === i ? 'secili' : ''}" aria-label="${hatAdi[YUVALAR[i]]}: ${o ? esc(o.ad) : 'seçilmedi'}"><span class="ob-forma">${o ? o.no || '' : '+'}</span><b>${o ? esc(kisa(o.ad)) : hatAdi[YUVALAR[i]]}</b>${alt ? `<small>${alt}</small>` : ''}</${dugme ? 'button' : 'div'}>`;
  const saha = (l, dugme) => { let i = 0; return `<div class="ob-saha">${HATLAR.map(([, n]) => `<div class="ob-hat">${Array.from({ length: n }, () => { const x = l[i]; const h = forma(x?.o, i, x?.alt, dugme); i++; return h; }).join('')}</div>`).reverse().join('')}</div>`; };
  const takimYazi = '<p class="ob-takimlar"><span class="t-gs">Galatasaray</span><span class="t-fb">Fenerbahçe</span><span class="t-bjk">Beşiktaş</span></p>';

  function bagla() {
    if (bagli || !onlineMumkun() || !aktifUye()) return; bagli = true; const ac = (y, al) => dinle(y, (v) => { al(v); ciz(); }, () => { hata = 'Oylama açılamadı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.'; ciz(); }).then((k) => { if (kapandi) k(); else kapat.push(k); }).catch(() => { hata = 'Bağlanılamadı.'; ciz(); });
    ac('onbir/oy', (v) => { oylar = v ?? {}; }); ac('onbir/kadro', (v) => { ek = v ?? {}; });
  }
  function listeHtml(kadro) {
    const h = YUVALAR[yuva]; const l = [...kadro.values()].filter((o) => !o.gizli && o.m.includes(h) && (takim === 'hepsi' || o.t === takim)).sort((a, b) => Object.keys(TAKIM).indexOf(a.t) - Object.keys(TAKIM).indexOf(b.t) || a.no - b.no);
    return `<section class="kart ob-liste"><h3>${hatAdi[h]} seç</h3><div class="sl-secenek ob-suz" role="group" aria-label="Takım">${[['hepsi', 'Hepsi'], ['gs', 'GS'], ['fb', 'FB'], ['bjk', 'BJK']].map(([k, a]) => `<button class="kucuk ${takim === k ? 'secili' : ''}" data-takim="${k}" aria-pressed="${takim === k}">${a}</button>`).join('')}</div>
      <div class="ob-adaylar">${l.map((o) => { const j = sec.indexOf(o.id); return `<button data-oyuncu="${o.id}" class="t-${o.t} ${j >= 0 ? 'var' : ''}" ${j >= 0 && j !== yuva ? 'disabled' : ''}><span class="ob-forma">${o.no || ''}</span><span>${esc(o.ad)}<small>${TAKIM[o.t]}${j >= 0 ? ', seçildi' : ''}</small></span></button>`; }).join('')}</div></section>`;
  }
  function sonucHtml(o, kadro) {
    const s = onbirSonucu(oylar[`h${o.hafta}`], o, kadro); if (!s.katilan) return `<section class="kart"><p>${o.hafta}. haftada oy kullanan olmadı.</p></section>`;
    const l = HATLAR.flatMap(([h, n]) => Array.from({ length: n }, (_, i) => { const x = s.hatlar[h][i]; return x ? { o: kadro.get(x.id), alt: `${x.oy} oy` } : null; })); const y = s.yildiz && kadro.get(s.yildiz.id);
    return `${saha(l, false)}${takimYazi}<section class="kart"><p><b>${s.katilan} kişi</b> oy verdi. Haftanın yıldızı: <b>${esc(y?.ad)}</b> (${s.yildiz.oy} oy).</p><button class="kucuk" data-is="paylas">Sonucu paylaş</button></section>`;
  }
  function yonetimHtml(kadro) { return `<details class="kart ob-yonetim"><summary>Yönetici: kadroyu düzenle</summary><form class="ob-ekle"><label>Oyuncu adı<input name="ad" maxlength="40" autocomplete="off"></label><label>Forma no<input name="no" inputmode="numeric" maxlength="2"></label><label>Takım<select name="t">${Object.entries(TAKIM).map(([k, a]) => `<option value="${k}">${a}</option>`).join('')}</select></label><label>Mevki<select name="m">${MEVKI.map(([k, a]) => `<option value="${k}">${a}</option>`).join('')}</select></label><button class="ana">Ekle</button></form>
      <ul>${[...kadro.values()].sort((a, b) => a.t.localeCompare(b.t) || a.no - b.no).map((o) => `<li><span>${esc(o.ad)} <small>${TAKIM[o.t]}, ${o.no || '-'}</small></span><button class="kucuk" data-gizle="${o.id}">${o.gizli ? 'Geri al' : 'Çıkar'}</button></li>`).join('')}</ul></details>`; }

  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); bagla(); const acikDetay = kok.querySelector('.ob-yonetim')?.open;
    if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Oylama yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('<section class="kart"><p>Oy vermek için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; }
    if (hata && !oylar) { kok.innerHTML = cerceve(`<p class="hata">${esc(hata)}</p>`); return; }
    if (!d.maclarHam || !oylar) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Oylama yükleniyor…</p></section>'); return; }
    const kadro = kadroKur(ek); const t = simdi(); const l = oylamalar(d.maclar); const acik = l.find((o) => oylamaDurumu(o, t) === 'acik'); const gelecek = l.find((o) => oylamaDurumu(o, t) === 'bekliyor'); const biten = l.filter((o) => oylamaDurumu(o, t) === 'bitti').reverse();
    let govde = '';
    if (acik) {
      const benim = oylar[`h${acik.hafta}`]?.[u.id]; if (hazirlanan !== acik.hafta) { hazirlanan = acik.hafta; const k = benim?.k?.split(',') ?? []; sec = oyGecerli(k, kadro) ? k : Array(11).fill(null); degistir = !benim; }
      const n = sec.filter(Boolean).length; const katilan = Object.values(oylar[`h${acik.hafta}`] ?? {}).length;
      govde += `<section class="id-cuzdan"><div><span>${acik.hafta}. hafta oylaması</span><b class="ob-kalan">${kalan(acik.bit - t)}</b></div><p>${zaman(acik.bit)} kapanır. Şu ana kadar ${katilan} kişi oy verdi, sonuç kapanınca açıklanır.</p></section>${bilgi ? `<p class="iyi" role="status">${bilgi}</p>` : ''}
        ${saha(sec.map((id) => (id ? { o: kadro.get(id) } : null)), degistir)}${takimYazi}${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}
        ${degistir ? `${yuva !== null ? listeHtml(kadro) : `<p class="ms-durum">${n === 11 ? 'Kadron hazır.' : `Sahada bir yere dokunup oyuncu seç (${n}/11).`}</p>`}<button class="ana id-yatir" data-is="oyla" ${n === 11 && !mesgul ? '' : 'disabled'}>${mesgul ? 'Gönderiliyor…' : benim ? 'Oyumu güncelle' : 'Oyumu ver'}</button>` : '<button data-is="degistir">Oyumu değiştir</button>'}`;
    } else if (gelecek) govde += `<section class="id-cuzdan"><div><span>Sıradaki oylama</span><b class="ob-kalan">${gelecek.hafta}. hafta</b></div><p>Son maçtan sonra, ${zaman(gelecek.bas)} açılır ve 24 saat sürer.</p></section>`;
    else govde += '<section class="kart"><p>Yeni haftanın maç saatleri açıklanınca oylama zamanı burada yazacak.</p></section>';
    if (biten.length) { const o = biten.find((x) => x.hafta === secHafta) ?? biten[0]; govde += `<h3 class="bolum">${o.hafta}. haftanın 11’i</h3>${biten.length > 1 ? `<div class="id-haftalar">${biten.map((x) => `<button class="kucuk ${x === o ? 'secili' : ''}" aria-pressed="${x === o}" data-hafta="${x.hafta}">${x.hafta}. hafta</button>`).join('')}</div>` : ''}${sonucHtml(o, kadro)}`; }
    govde += `<p class="not">Dizilim 4-4-2: 1 kaleci, 4 defans, 4 orta saha, 2 forvet. Her hatta en çok oy alanlar girer, eşitlikte kura çekilir. Kanat oyuncuları hem orta sahada hem forvette seçilebilir.</p>${u.yonetici ? yonetimHtml(kadro) : ''}`;
    kok.innerHTML = cerceve(govde); const y = kok.querySelector('.ob-yonetim'); if (y && acikDetay) y.open = true;
  }
  const yenile = () => { if (kok.contains(document.activeElement) && document.activeElement.matches('input, select')) return; ciz(); };
  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', '#onbir'); return; }
    const b = e.target.closest('button'); if (!b || b.disabled) return; const x = b.dataset; const u = aktifUye(); hata = ''; bilgi = '';
    if (x.yuva) { yuva = Number(x.yuva); ciz(); kok.querySelector('.ob-liste')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else if (x.takim) { takim = x.takim; ciz(); } else if (x.hafta) { secHafta = Number(x.hafta); ciz(); }
    else if (x.oyuncu) { sec[yuva] = sec[yuva] === x.oyuncu ? null : x.oyuncu; const s = sec.findIndex((v, i) => !v && YUVALAR[i] === YUVALAR[yuva]); const g = s >= 0 ? s : sec.findIndex((v) => !v); if (sec[yuva]) yuva = g >= 0 ? g : null; ciz(); }
    else if (x.gizle) { try { if (ek[x.gizle] && !ek[x.gizle].gizli) await sil(`onbir/kadro/${x.gizle}`); else if (ek[x.gizle]?.gizli) await sil(`onbir/kadro/${x.gizle}`); else await yaz(`onbir/kadro/${x.gizle}`, { gizli: true }); } catch { hata = 'Kadro değiştirilemedi.'; ciz(); } }
    else if (x.is === 'degistir') { degistir = true; ciz(); } else if (x.is === 'paylas') { const h = kok.querySelector('h3.bolum').textContent; const m = `Garaj ${h}\n${[...kok.querySelectorAll('.ob-saha')].at(-1).innerText.split('\n').filter((s) => s && !/^\d+$/.test(s) && !/ oy$/.test(s)).reverse().join(', ')}`; const url = `${location.origin}${location.pathname}#onbir`; try { if (navigator.share) await navigator.share({ title: 'Garaj', text: m, url }); else window.open(`https://wa.me/?text=${encodeURIComponent(`${m} ${url}`)}`, '_blank', 'noopener'); } catch { /* vazgeçildi */ } }
    else if (x.is === 'oyla') { const o = oylamalar(coinVerisi().maclar).find((v) => oylamaDurumu(v, simdi()) === 'acik'); if (!o || !oyGecerli(sec, kadroKur(ek))) { hata = o ? 'Seçtiğin bir oyuncu artık kadroda değil, yerine başkasını seç.' : 'Oylama kapandı.'; ciz(); return; } mesgul = true; ciz(); try { await yaz(`onbir/oy/h${o.hafta}/${u.id}`, { k: sec.join(','), z: { '.sv': 'timestamp' } }); bilgi = 'Oyun kaydedildi. Oylama kapanana kadar değiştirebilirsin.'; degistir = false; yuva = null; } catch { hata = 'Oyun kaydedilemedi, tekrar dene.'; } mesgul = false; ciz(); window.scrollTo(0, 0); }
  });
  kok.addEventListener('submit', async (e) => { e.preventDefault(); const f = new FormData(e.target); const ad = String(f.get('ad')).trim(); const no = Number(f.get('no')) || 0; if (ad.length < 2) return; document.activeElement?.blur(); try { await yaz(`onbir/kadro/${oyuncuId(f.get('t'), ad)}`, { ad, no, t: f.get('t'), m: f.get('m') }); } catch { hata = 'Oyuncu eklenemedi.'; } ciz(); });
  const saat = setInterval(yenile, 60_000); kapat.push(coinDinle(yenile), uyeDinle(yenile));
  return () => { kapandi = true; clearInterval(saat); kapat.forEach((k) => k()); };
}
