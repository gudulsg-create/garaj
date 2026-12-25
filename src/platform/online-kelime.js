import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
// Garaj Online — Ajan Sensin / Kim Farklı? oda içi oynanış. Her oyuncu kendi telefonunda kendi kartını görür ve oy verir.
// Oyunu ilerleten kurucunun telefonudur (tam durum yalnız onda); diğerleri açık durumu dinler.
import { sayi } from './hesap.js';
import { sonucKaydet } from './sonuc-kayit.js';
import { kelimeKaydi } from './siralama-mantik.js';
import { dinle, yaz, guncelle, sil } from './bulut.js';
import { oyunuKur, oylamaBaslat, oylamayiKapat, sonrakiTur, oySay, siradaki, soyledikleri, turAnahtari, oyundanCikar } from './online-mantik.js';
import { CIFTLER, KATEGORILER } from '../oyunlar/kimfarkli/deste.js';
import { ipuclari } from '../oyunlar/ajansensin/ipuclari.js';
import { IMPOSTER_SECENEK, SURELER, SON_MASUM } from '../oyunlar/kimfarkli/oyun.js';
import { sahneBagla, tikla } from '../parti/bagla.js';
import { MASA } from '../parti/masa-uc.js';
import { onlineDurum } from '../parti/durum.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const enAz = (imp) => Math.max(imp * 2 + 1, imp + SON_MASUM + 1);
export const KELIME_OYUNLARI = { ajansensin: 'ajan', kimfarkli: 'farkli' };
const json = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };

/** Lobide kurucunun ayarları ve başlat düğmesi (HTML). */
export function lobiAyarlari(oda, kurucu) {
  const a = oda.ayar ?? { imposter: 2, kategori: 'karisik', sure: 2 };
  const n = Object.keys(oda.oyuncular ?? {}).length;
  const gerek = enAz(a.imposter);
  if (!kurucu) return `<p class="not">Kurucu ayarları seçip oyunu başlatacak. ${n < gerek ? `En az ${gerek} kişi gerekli (şu an ${n}).` : ''}</p>`;
  const sec = (id, v, ops) => `<select id="${id}">${ops.map(([d, l]) => `<option value="${esc(d)}"${String(d) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  return `<section class="kart"><h3>Ayarlar</h3><div class="satir">
      <div style="flex:1"><label for="ok-imp">${oda.oyun === 'ajansensin' ? 'Ajan' : 'İmposter'}</label>${sec('ok-imp', a.imposter, IMPOSTER_SECENEK.map((x) => [x, `${x} kişi`]))}</div>
      <div style="flex:1"><label for="ok-sure">Oylama süresi</label>${sec('ok-sure', a.sure, SURELER.map((x) => [x, x ? `${x} dk` : 'Süresiz']))}</div>
      <div style="flex:1 1 100%"><label for="ok-kat">Kelimeler</label>${sec('ok-kat', a.kategori, [['karisik', 'Karışık'], ...KATEGORILER.map((k) => [k, k])])}</div>
    </div><div class="ara"></div>
    <button id="ok-basla" class="ana"${n < gerek ? ' disabled' : ''}>${n < gerek ? `En az ${gerek} kişi gerekli (${n}/${gerek})` : 'Oyunu başlat'}</button></section>`;
}

/** Lobi ayar olaylarını bağlar (kurucu). */
export function lobiOlaylari(kok, kod, oda, uye, hataGoster) {
  const ayar = () => ({ imposter: Number(kok.querySelector('#ok-imp')?.value ?? 2), sure: Number(kok.querySelector('#ok-sure')?.value ?? 2), kategori: kok.querySelector('#ok-kat')?.value ?? 'karisik' });
  kok.querySelectorAll('#ok-imp,#ok-sure,#ok-kat').forEach((el) => el.addEventListener('change', () => yaz(`odalar/${kod}/ayar`, ayar()).catch((e) => hataGoster(e.message))));
  kok.querySelector('#ok-basla')?.addEventListener('click', async () => {
    try { await oyunuBaslat(kod, oda, uye, ayar()); } catch (e) { hataGoster(e.message); }
  });
}

/** Bu telefonda son oynanan kelimeleri tekrar seçmez. */
function yeniKelime(havuz) {
  const AD = 'garaj-son-kelimeler'; const son = (() => { try { return JSON.parse(localStorage.getItem(AD)) ?? []; } catch { return []; } })(); const taze = havuz.filter((c) => !son.includes(c.cift.join('|'))); const l = taze.length ? taze : havuz;
  const { cift } = l[Math.floor(Math.random() * l.length)]; try { localStorage.setItem(AD, JSON.stringify([cift.join('|'), ...son].slice(0, 80))); } catch { /* yok say */ } return cift;
}

async function oyunuBaslat(kod, oda, uye, ayar) {
  const oyuncular = Object.entries(oda.oyuncular ?? {}).sort((a, b) => a[1].katilma - b[1].katilma).map(([id, p]) => ({ id, ad: p.ad }));
  const uyan = CIFTLER.filter((c) => c.kategori === ayar.kategori); const havuz = uyan.length ? uyan : CIFTLER; // eski kategoriyle kurulmuş oda karışık oynar
  const sec = yeniKelime(havuz);
  const mod = KELIME_OYUNLARI[oda.oyun];
  const k = oyunuKur({ oyuncular, cift: sec, mod, imposter: ayar.imposter, sure: ayar.sure, ipucu: mod === 'ajan' ? ipuclari(sec) : null });
  const gizli = { ...k.gizli };
  gizli[uye.id] = { ...gizli[uye.id], tam: JSON.stringify({ tam: k.tam, ids: k.ids }) };
  await sil(`oylar/${kod}`).catch(() => {});
  await yaz(`gizli/${kod}`, gizli);
  await guncelle(`odalar/${kod}`, { durum: 'oyun', ayar, acik: JSON.stringify({ ...k.acik, no: Date.now() }), hazir: null, soz: null });
}

/** Oyun ekranı. oda değiştikçe odaSayfasi çağırır; kendi kartını ve oyları kendisi dinler. */
export function kelimeOyunu(kok, kod, uye, avatar = () => '', foto = () => null) {
  const alan = document.createElement('div'); kok.replaceChildren(alan);
  const uc = sahneBagla(kok, alan, MASA, (id) => tikla(kok, id === 'kart' || id === uye.id ? '#ok-kart' : `[data-oy="${id}"]`), { foto });
  let oda = null; let kart = null; let oylar = {}; let oylarNo = null; let kapatOy = null;
  let acikKart = false; let hata = ''; let kapandi = false; let saat = null; let kapaniyor = false; let otoSaat = null; let otoIs = ''; let siraBende;
  const kapatKart = dinle(`gizli/${kod}/${uye.id}`, (v) => { kart = v; ciz(); if (oda) otomatikIlerle(); });

  const A = () => json(oda?.acik);
  const kurucu = () => oda?.kurucu === uye.id;
  const ad = (id) => oda?.oyuncular?.[id]?.ad ?? oda?.atilan?.[id]?.ad ?? '?';
  const tamDurum = () => json(kart?.tam);
  const odada = (id) => !!oda?.oyuncular?.[id];
  const sirada = () => siradaki(A(), oda.soz, odada);

  async function ilerle(fn) {
    try {
      const t = tamDurum(); if (!t) throw new Error('Oyun durumu bu telefonda yok.');
      const r = fn(t.tam, t.ids, A()); if (!r) return;
      await yaz(`gizli/${kod}/${uye.id}/tam`, JSON.stringify({ tam: r.tam, ids: t.ids }));
      await yaz(`odalar/${kod}/acik`, JSON.stringify(r.acik));
    } catch (e) { hata = e.message; ciz(); }
  }

  function oylariDinle() {
    const a = A();
    const no = a?.faz === 'oylama' ? a.oylamaNo : null;
    if (no === oylarNo) return;
    kapatOy?.then((f) => f?.()); kapatOy = null; oylar = {}; oylarNo = no;
    if (no != null) kapatOy = dinle(`oylar/${kod}/${no}`, (v) => { oylar = v ?? {}; ciz(); otomatikKapat(); });
  }

  function otomatikKapat() {
    const a = A();
    if (!kurucu() || a?.faz !== 'oylama' || kapaniyor) return;
    const canli = Object.keys(a.canli).filter((id) => a.canli[id]);
    const { verilen } = oySay(oylar, canli, a.adaylar);
    const sureBitti = a.bitis != null && Date.now() >= a.bitis;
    if ((verilen && canli.filter(odada).every((id) => oylar[id])) || (sureBitti && verilen > 0)) oylamayiBitir();
  }

  /** Herkes hazır olunca ya da kelimesini söyleyince kurucunun telefonu bir sonraki adıma geçer. */
  function otomatikIlerle() {
    const a = A(); const bekle = (is, fn) => { if (otoIs === is) return; clearTimeout(otoSaat); otoIs = is; otoSaat = setTimeout(() => { otoIs = ''; if (!kapandi) fn(); }, 1100); };
    if (kurucu() && a && tamDurum()) {
      if (a.faz === 'kart' && a.ipucuSira.every((id) => oda.hazir?.[id] || !odada(id))) { bekle('kart', () => ilerle((tam, ids, x) => sonrakiTur(tam, ids, x))); return; }
      if (a.faz === 'ipucu' && !sirada()) { bekle(`ipucu${a.tur}`, () => ilerle((tam, ids, x) => oylamaBaslat(tam, ids, x, Date.now()))); return; }
    }
    clearTimeout(otoSaat); otoIs = '';
  }

  async function oylamayiBitir() {
    if (kapaniyor) return; kapaniyor = true;
    const o = oylar;
    await ilerle((tam, ids, a) => oylamayiKapat(tam, ids, a, o, Date.now()));
    kapaniyor = false;
  }

  function arkaIcerik() {
    const ust = kart.ajan ? `<b>Ajan sensin</b>${kart.ipucu ? `<small class="kf-ipucu">İpucun: <b>${esc(kart.ipucu)}</b></small>` : ''}` : `<b>${esc(kart.kelime)}</b>`;
    return `${ust}<small>kapatmak için dokun</small>`;
  }

  // Ajanın ve masumun kartı aynı biçimde: yandan bakan farkı görmesin.
  const kartYazisi = () => ({ ust: uye.ad.split(' ')[0], buyuk: kart.ajan ? 'Ajan sensin' : kart.kelime, alt: kart.ajan ? (kart.ipucu ? `İpucun: ${kart.ipucu}` : 'Kelimeyi bilmiyorsun, uyum sağla') : A()?.mod === 'ajan' ? 'Ortak kelime bu, çok açık verme' : '' });
  function ucGoster(sus) {
    const a = A(); if (!uc || !a) return; const k = a.faz === 'oylama' && a.bitis ? Math.max(0, Math.ceil((a.bitis - Date.now()) / 1000)) : null;
    uc.goster(onlineDurum({ a, oda, ben: uye.id, ad, oylar, kart: acikKart && kart ? kartYazisi() : null, kartVar: uye.id in a.canli, k, sirada: a.faz === 'ipucu' ? sirada() : null, son: (id) => soyledikleri(oda.soz, id).at(-1) ?? '' }), sus);
  }
  function kartHtml() {
    if (!kart) return '<p class="not">Kartın yükleniyor…</p>';
    if (uc) return `<button class="ok-kartim${A()?.faz === 'kart' && !oda.hazir?.[uye.id] ? ' ana' : ''}" id="ok-kart" aria-expanded="${acikKart}">${acikKart ? 'Kartı kapat' : 'Kartıma bak'}</button>`;
    return `<button class="kf-kart ok-kart${acikKart ? ' acik' : ''}" id="ok-kart" aria-label="Kartım">
      <span class="ic"><span class="on"><b>${esc(uye.ad.split(' ')[0])}</b><small>kartına bakmak için dokun</small></span>
      <span class="arka">${acikKart ? arkaIcerik() : ''}</span></span></button>`;
  }

  const kisi = (id, sag = '', sinif = '') => `<li class="${sinif}${id === uye.id ? ' ben' : ''}">${avatar(id, ad(id))}<span class="ok-ad">${esc(ad(id))}${id === uye.id ? ' <small>(sen)</small>' : ''}</span>${sag}</li>`;

  function sonucKutusu(a) {
    if (!a.son) return '';
    const etiket = a.mod === 'ajan' ? ['Ajandı!', 'Ajan değildi.'] : ['İmposter\'dı!', 'Masumdu.']; const oy = Object.entries(a.sonOy ?? {}); const alan = [...new Set(oy.map(([, k]) => k))].map((k) => [k, oy.filter(([, x]) => x === k).map(([v]) => v)]).sort((x, y) => y[1].length - x[1].length);
    return `<section class="kart kf-merkez kf-sonuc ${a.son.imposter ? 'kf-imp' : ''}"><div class="dev">${esc(ad(a.son.id))} elendi</div><p><b>${a.son.imposter ? etiket[0] : etiket[1]}</b></p></section>
      ${alan.length ? `<section class="kart"><h3>Kim kime oy verdi?</h3><ul class="ok-liste">${alan.map(([k, l]) => kisi(k, `<span class="ok-oylar"><b>${l.length} oy</b><small>${l.map((v) => esc(ad(v))).join(', ')}</small></span>`)).join('')}</ul></section>` : ''}`;
  }
  /** Söylenen kelimeler: yazılanlar herkese açıktır. */
  const sozler = (id) => { const l = soyledikleri(oda.soz, id); return l.length ? `<span class="ok-soz">${l.map((x) => `<i>${esc(x)}</i>`).join('')}</span>` : ''; };

  function govde() {
    const a = A();
    if (!a) return '<p class="not">Oyun yükleniyor…</p>';
    const canli = Object.keys(a.canli).filter((id) => a.canli[id]);
    const oyunda = uye.id in a.canli; const benCanli = !!a.canli[uye.id];
    const kimler = a.mod === 'ajan' ? 'ajan' : 'imposter';
    const kartBolum = oyunda ? `<section class="ok-kartalan">${kartHtml()}</section>` : '<p class="not ok-izle">Bu oyun sen gelmeden başladı, şimdilik izliyorsun. Sonraki oyunda kart alırsın.</p>';
    const elenenler = Object.keys(a.canli).filter((id) => !a.canli[id]);
    const elenenHtml = elenenler.length ? `<p class="not">Elenenler: ${elenenler.map((id) => `<s>${esc(ad(id))}</s>${a.cikan && id in a.cikan ? ` (çıkarıldı, ${a.cikan[id] ? kimler : 'masum'})` : ''}`).join(', ')}</p>` : '';
    const kopuk = !kurucu() && a.faz !== 'bitti' && !oda.oyuncular?.[oda.kurucu]?.cevrimici ? `<p class="hata">${esc(ad(oda.kurucu))} adlı kurucunun telefonu bağlı değil. Oyunun ilerlemesi için Garaj'ı açık tutması gerekiyor.</p>` : '';

    if (a.faz === 'kart') {
      const hazir = oda.hazir ?? {}; const l = a.ipucuSira.filter(odada); const n = l.filter((id) => hazir[id]).length;
      return `${kopuk}<section class="kf-merkez"><div class="dev">${oyunda ? (hazir[uye.id] ? 'Kartını gördün' : 'Kartına bak') : 'Kartlar dağıtıldı'}</div><p class="not">${oyunda && !hazir[uye.id] ? 'Kimse görmesin. Dokun bak, tekrar dokun kapat.' : 'Herkes bakınca oyun kendiliğinden başlar.'}</p></section>${kartBolum}
        <section class="kart"><h3>${n} / ${l.length} kişi baktı</h3><ul class="ok-liste ok-sik">${l.map((id) => kisi(id, `<em>${hazir[id] ? '✓' : '…'}</em>`, hazir[id] ? 'tamam' : '')).join('')}</ul>
        ${kurucu() && n < l.length ? `<div class="eylem"><button id="ok-ipucu" class="kucuk"${n ? '' : ' disabled'}>Beklemeden başlat</button></div>` : ''}</section>${elenenHtml}`;
    }
    if (a.faz === 'ipucu') {
      const sr = sirada(); const bende = sr === uye.id; const buTur = oda.soz?.[turAnahtari(a.tur)] ?? {};
      return `${kopuk}${sonucKutusu(a)}<section class="kart kf-merkez ok-sira ${bende ? 'bende' : ''}"><div class="not">${sayi(a.tur)}. tur · sırayla tek kelime</div><div class="dev">${bende ? 'Sıra sende!' : sr ? `Sıra: ${esc(ad(sr))}` : 'Herkes söyledi'}</div>
        ${bende ? `<form id="ok-soz-f" class="ok-sozf"><input id="ok-soz" maxlength="24" autocomplete="off" placeholder="Kelimeni yaz (istersen)" aria-label="Söylediğin kelime"><button class="ana">Söyledim</button></form><p class="not">Sesli söyle. Yazarsan herkesin ekranında kalır.</p>` : sr ? '' : '<p class="not">Oylama açılıyor…</p>'}</section>
        ${kartBolum}<section class="kart"><h3>Söylenenler</h3><ul class="ok-liste">${a.ipucuSira.map((id) => kisi(id, sozler(id) || (odada(id) ? '' : '<small>çıktı</small>'), id === sr ? 'sirada' : buTur[id] ? 'tamam' : '')).join('')}</ul>
        ${kurucu() ? `<div class="eylem">${sr && !bende ? `<button id="ok-atla" class="kucuk">${esc(ad(sr))} söyledi, geç</button>` : ''}<button id="ok-oylama" class="kucuk">Oylamaya geç</button></div>` : ''}</section>${elenenHtml}`;
    }
    if (a.faz === 'oylama') {
      const { verilen } = oySay(oylar, canli, a.adaylar);
      const benim = oylar[uye.id];
      const secenek = canli.filter((id) => id !== uye.id && (!a.adaylar || a.adaylar.includes(id)));
      const kalan = a.bitis ? Math.max(0, Math.ceil((a.bitis - Date.now()) / 1000)) : null; const bekleyen = canli.filter((id) => odada(id) && !oylar[id]);
      return `${kopuk}<section class="kart kf-merkez kf-saat ${kalan != null && kalan <= 15 ? 'acil' : ''}"><div class="not">${sayi(a.tur)}. tur · oylama${a.adaylar ? ' · tekrar' : ''}</div>
          ${kalan != null ? `<b class="kf-sayac" id="ok-sayac">${Math.floor(kalan / 60)}:${String(kalan % 60).padStart(2, '0')}</b>` : ''}
          <div class="dev">Kim ${kimler}?</div>${a.adaylar ? `<p>Berabere kaldılar: ${a.adaylar.map((id) => esc(ad(id))).join(', ')}</p>` : ''}<p class="not">${verilen} / ${canli.length} kişi oy verdi${bekleyen.length && bekleyen.length <= 4 ? ` · beklenen: ${bekleyen.map((id) => esc(ad(id))).join(', ')}` : ''}</p></section>
        ${benCanli ? `<div class="ok-secenek" role="group" aria-label="Oyunu ver">${secenek.map((id) => `<button data-oy="${id}" aria-pressed="${benim === id}">${avatar(id, ad(id))}<span class="ok-ad">${esc(ad(id))}</span>${sozler(id)}</button>`).join('')}</div><p class="not">${benim ? `Oyun: <b>${esc(ad(benim))}</b>. Oylama bitene kadar değiştirebilirsin.` : 'Şüphelendiğin kişiye dokun.'}</p>` : `<p class="not">${oyunda ? 'Elendin, oy veremezsin.' : ''}</p>`}
        ${kurucu() ? `<div class="eylem"><button id="ok-bitir" class="kucuk"${verilen ? '' : ' disabled'}>Oylamayı şimdi bitir</button></div>` : ''}${kartBolum}${elenenHtml}`;
    }
    if (a.faz === 'sonuc') {
      return `${kopuk}${sonucKutusu(a)}${kurucu() ? '<div class="eylem"><button id="ok-tur" class="ana">Sonraki tur</button></div>' : '<p class="not">Kurucu sonraki turu başlatacak.</p>'}${elenenHtml}`;
    }
    // bitti
    const s = a.sonuc ?? { roller: {} }; const masum = a.kazanan === 'masum'; const ben = s.roller[uye.id]; const kazandim = ben && ben.imposter !== masum;
    return `<section class="kart kazanan ${masum ? '' : 'kf-imp'}"><div>${ben ? (kazandim ? 'Kazandın!' : 'Kaybettin') : 'Oyun bitti'}</div><div class="dev">${masum ? 'Masumlar kazandı' : (a.mod === 'ajan' ? 'Ajanlar kazandı' : 'İmposter\'lar kazandı')}</div>
        <p>Kelime: <b>${esc(s.masumKelime)}</b>${a.mod === 'farkli' ? ` · imposter kelimesi: <b>${esc(s.impKelime)}</b>` : ''}</p></section>
      ${kurucu() ? '<div class="eylem"><button id="ok-hemen" class="ana">Yeni oyun</button><button id="ok-yeni">Ayarlara dön</button></div>' : '<p class="not">Kurucu yeni oyunu başlatabilir.</p>'}
      <section class="kart"><h3>Kim neydi?</h3><ul class="ok-liste">${Object.entries(s.roller).sort((x, y) => y[1].imposter - x[1].imposter).map(([id, x]) => `<li class="${id === uye.id ? 'ben' : ''}">${avatar(id, x.ad)}<span class="ok-ad">${a.canli[id] ? esc(x.ad) : `<s>${esc(x.ad)}</s>`}</span>${sozler(id)}<b class="${x.imposter ? 'kf-kirmizi' : 'ok-masum'}">${x.imposter ? (a.mod === 'ajan' ? 'Ajan' : 'İmposter') : 'Masum'}</b></li>`).join('')}</ul></section>${sonucKutusu(a)}`;
  }

  let sonFaz;
  function ciz() {
    if (kapandi || !oda) return;
    const faz = A()?.faz;
    if (sonFaz && sonFaz !== faz) {
      if (faz === 'oylama') efekt('davul');
      if (faz === 'sonuc' || A()?.kazanan) { efekt('perde'); gorsel('yildiz'); }
    }
    sonFaz = faz;
    const g = kok.querySelector('#ok-soz'); const yazi = g ? { v: g.value, odak: document.activeElement === g, bas: g.selectionStart } : null; // yazarken gelen güncelleme kelimeyi silmesin
    alan.innerHTML = `${hata ? `<p class="hata">${esc(hata)}</p>` : ''}${govde()}`;
    const y = kok.querySelector('#ok-soz'); if (y && yazi) { y.value = yazi.v; if (yazi.odak) { y.focus({ preventScroll: true }); y.setSelectionRange(yazi.bas, yazi.bas); } }
    ucGoster();
    const a = A(); const bende = a?.faz === 'ipucu' && sirada() === uye.id; if (bende && siraBende === false) efekt('sira'); siraBende = bende;
    if (kurucu() && a?.no && a.kazanan && a.sonuc) sonucKaydet(`${kod}-${a.no}`, () => kelimeKaydi(a, oda.oyun, uye.id));
    saatKur();
  }

  function saatKur() {
    const a = A();
    const gerek = a?.faz === 'oylama' && a.bitis;
    if (!gerek) { clearInterval(saat); saat = null; return; }
    if (saat) return;
    saat = setInterval(() => {
      const b = A(); if (!b?.bitis) return;
      const k = Math.max(0, Math.ceil((b.bitis - Date.now()) / 1000));
      const $s = kok.querySelector('#ok-sayac'); if ($s) $s.textContent = `${Math.floor(k / 60)}:${String(k % 60).padStart(2, '0')}`;
      kok.querySelector('.kf-saat')?.classList.toggle('acil', k <= 15);
      ucGoster(true); if (k === 0) otomatikKapat();
    }, 500);
  }

  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    hata = '';
    try {
      if (b.id === 'ok-kart') {
        // Ekranı yeniden çizmeden döndür ki animasyon görünsün.
        acikKart = !acikKart; efekt('kart');
        if (uc) { b.textContent = acikKart ? 'Kartı kapat' : 'Kartıma bak'; b.setAttribute('aria-expanded', String(acikKart)); ucGoster(); if (!acikKart && A()?.faz === 'kart' && !oda.hazir?.[uye.id]) setTimeout(() => yaz(`odalar/${kod}/hazir/${uye.id}`, true).catch(() => {}), 480); return; }
        const arka = b.querySelector('.arka');
        if (acikKart) { arka.innerHTML = arkaIcerik(); requestAnimationFrame(() => b.classList.add('acik')); } else { b.classList.remove('acik'); setTimeout(() => { if (!acikKart) arka.innerHTML = ''; }, 460); if (A()?.faz === 'kart' && !oda.hazir?.[uye.id]) setTimeout(() => yaz(`odalar/${kod}/hazir/${uye.id}`, true).catch(() => {}), 480); }
        return;
      }
      if (b.dataset.oy) { const oncekiOy = oylar[uye.id]; await yaz(`oylar/${kod}/${A().oylamaNo}/${uye.id}`, b.dataset.oy); if (oncekiOy !== b.dataset.oy) efekt('tak'); return; }
      switch (b.id) {
        case 'ok-atla': { const id = sirada(); if (id) await yaz(`odalar/${kod}/soz/${turAnahtari(A().tur)}/${id}`, { m: '' }); break; }
        case 'ok-hemen': b.disabled = true; await oyunuBaslat(kod, oda, uye, oda.ayar ?? { imposter: 2, kategori: 'karisik', sure: 2 }); break;
        case 'ok-ipucu': await ilerle((tam, ids, a) => sonrakiTur(tam, ids, a)); break;
        case 'ok-oylama': await ilerle((tam, ids, a) => oylamaBaslat(tam, ids, a, Date.now())); break;
        case 'ok-bitir': await oylamayiBitir(); break;
        case 'ok-tur': await ilerle((tam, ids, a) => sonrakiTur(tam, ids, { ...a, son: null })); break;
        case 'ok-yeni':
          await sil(`gizli/${kod}`); await sil(`oylar/${kod}`);
          await guncelle(`odalar/${kod}`, { durum: 'lobi', acik: null, hazir: null, soz: null });
          break;
        default: break;
      }
    } catch (err) { hata = err.message; ciz(); }
  });

  kok.addEventListener('submit', async (e) => {
    if (e.target.id !== 'ok-soz-f') return; e.preventDefault(); if (sirada() !== uye.id) return; const m = kok.querySelector('#ok-soz').value.replace(/\s+/g, ' ').trim().slice(0, 24);
    try { await yaz(`odalar/${kod}/soz/${turAnahtari(A().tur)}/${uye.id}`, { m }); } catch (err) { hata = err.message; ciz(); }
  });

  return {
    /** Kurucu birini çıkarınca oyunu onsuz sürdürür. */
    async cikar(id) { await ilerle((tam, ids, a) => oyundanCikar(tam, ids, a, id, Date.now())); },
    guncelle(yeniOda) {
      const once = A()?.faz; oda = yeniOda;
      if (A()?.faz !== once) { acikKart = false; hata = ''; if (once) window.scrollTo({ top: 0 }); } // faz değişince kart kapanır
      oylariDinle(); ciz(); otomatikKapat(); otomatikIlerle();
    },
    kapat() { kapandi = true; uc?.kapat(); clearInterval(saat); clearTimeout(otoSaat); kapatKart.then((f) => f?.()); kapatOy?.then((f) => f?.()); },
  };
}

