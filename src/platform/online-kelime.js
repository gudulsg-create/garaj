// Garaj Online — Ajan Sensin / Kim Farklı? oda içi oynanış. Her oyuncu kendi telefonunda kendi kartını görür ve oy verir.
// Oyunu ilerleten kurucunun telefonudur (tam durum yalnız onda); diğerleri açık durumu dinler.
import { sayi } from './hesap.js';
import { dinle, yaz, guncelle, sil } from './bulut.js';
import { oyunuKur, oylamaBaslat, oylamayiKapat, sonrakiTur, oySay } from './online-mantik.js';
import { CIFTLER, KATEGORILER } from '../oyunlar/kimfarkli/deste.js';
import { ipuclari } from '../oyunlar/ajansensin/ipuclari.js';
import { IMPOSTER_SECENEK, SURELER, SON_MASUM } from '../oyunlar/kimfarkli/oyun.js';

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

async function oyunuBaslat(kod, oda, uye, ayar) {
  const oyuncular = Object.entries(oda.oyuncular ?? {}).sort((a, b) => a[1].katilma - b[1].katilma).map(([id, p]) => ({ id, ad: p.ad }));
  const havuz = CIFTLER.filter((c) => ayar.kategori === 'karisik' || c.kategori === ayar.kategori);
  const sec = havuz[Math.floor(Math.random() * havuz.length)].cift;
  const mod = KELIME_OYUNLARI[oda.oyun];
  const k = oyunuKur({ oyuncular, cift: sec, mod, imposter: ayar.imposter, sure: ayar.sure, ipucu: mod === 'ajan' ? ipuclari(sec) : null });
  const gizli = { ...k.gizli };
  gizli[uye.id] = { ...gizli[uye.id], tam: JSON.stringify({ tam: k.tam, ids: k.ids }) };
  await sil(`oylar/${kod}`).catch(() => {});
  await yaz(`gizli/${kod}`, gizli);
  await guncelle(`odalar/${kod}`, { durum: 'oyun', ayar, acik: JSON.stringify(k.acik), hazir: null });
}

/** Oyun ekranı. oda değiştikçe odaSayfasi çağırır; kendi kartını ve oyları kendisi dinler. */
export function kelimeOyunu(kok, kod, uye) {
  let oda = null; let kart = null; let oylar = {}; let oylarNo = null; let kapatOy = null;
  let acikKart = false; let hata = ''; let kapandi = false; let saat = null; let kapaniyor = false;
  const kapatKart = dinle(`gizli/${kod}/${uye.id}`, (v) => { kart = v; ciz(); });

  const A = () => json(oda?.acik);
  const kurucu = () => oda?.kurucu === uye.id;
  const ad = (id) => oda?.oyuncular?.[id]?.ad ?? '?';
  const tamDurum = () => json(kart?.tam);

  async function ilerle(fn) {
    try {
      const t = tamDurum(); if (!t) throw new Error('Oyun durumu bu telefonda yok.');
      const r = fn(t.tam, t.ids, A());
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
    if (verilen >= canli.length || (sureBitti && verilen > 0)) oylamayiBitir();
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

  function kartHtml() {
    if (!kart) return '<p class="not">Kartın yükleniyor…</p>';
    return `<button class="kf-kart ok-kart${acikKart ? ' acik' : ''}" id="ok-kart" aria-label="Kartım">
      <span class="ic"><span class="on"><b>${esc(uye.ad.split(' ')[0])}</b><small>kartına bakmak için dokun</small></span>
      <span class="arka">${acikKart ? arkaIcerik() : ''}</span></span></button>`;
  }

  function sonucKutusu(a) {
    if (!a.son) return '';
    const etiket = a.mod === 'ajan' ? ['Ajandı!', 'Ajan değildi.'] : ['İmposter\'dı!', 'Masumdu.'];
    return `<section class="kart kf-merkez kf-sonuc ${a.son.imposter ? 'kf-imp' : ''}"><div class="dev">${esc(ad(a.son.id))} elendi</div><p><b>${a.son.imposter ? etiket[0] : etiket[1]}</b></p></section>`;
  }

  function govde() {
    const a = A();
    if (!a) return '<p class="not">Oyun yükleniyor…</p>';
    const canli = Object.keys(a.canli).filter((id) => a.canli[id]);
    const benCanli = !!a.canli[uye.id];
    const kimler = a.mod === 'ajan' ? 'ajan' : 'imposter';
    const kartBolum = `<section class="ok-kartalan">${kartHtml()}</section>`;
    const elenenler = Object.keys(a.canli).filter((id) => !a.canli[id]);
    const elenenHtml = elenenler.length ? `<p class="not">Elenenler: ${elenenler.map((id) => `<s>${esc(ad(id))}</s>`).join(', ')}</p>` : '';

    if (a.faz === 'kart') {
      const hazir = oda.hazir ?? {};
      const n = Object.keys(hazir).length;
      return `${kartBolum}<section class="kart kf-merkez"><p>Kartına dokun, ${a.mod === 'ajan' ? 'kelimene ya da ajan olduğuna' : 'kelimene'} bak, kapat.</p>
        <p class="not">${n} / ${a.ipucuSira.length} kişi baktı</p>
        <div class="eylem">${hazir[uye.id] ? '' : '<button id="ok-hazir" class="ana">Baktım</button>'}${kurucu() ? `<button id="ok-ipucu"${n ? '' : ' disabled'}>${n >= a.ipucuSira.length ? 'Herkes baktı, başlayalım' : 'Yine de başlat'}</button>` : ''}</div></section>`;
    }
    if (a.faz === 'ipucu') {
      return `${sonucKutusu(a)}<section class="kart kf-merkez"><div class="not">${sayi(a.tur)}. tur</div><div class="dev">Sırayla tek kelime</div>
        <ol class="kf-sira">${a.ipucuSira.map((id, i) => `<li${i === 0 ? ' class="ilk"' : ''}>${esc(ad(id))}${id === uye.id ? ' (sen)' : ''}</li>`).join('')}</ol>
        ${kurucu() ? '<div class="eylem"><button id="ok-oylama" class="ana">Herkes söyledi, oylamaya geç</button></div>' : '<p class="not">Herkes söyleyince kurucu oylamayı açacak.</p>'}</section>${kartBolum}${elenenHtml}`;
    }
    if (a.faz === 'oylama') {
      const { verilen } = oySay(oylar, canli, a.adaylar);
      const benim = oylar[uye.id];
      const secenek = canli.filter((id) => id !== uye.id && (!a.adaylar || a.adaylar.includes(id)));
      const kalan = a.bitis ? Math.max(0, Math.ceil((a.bitis - Date.now()) / 1000)) : null;
      return `<section class="kart kf-merkez kf-saat ${kalan != null && kalan <= 15 ? 'acil' : ''}"><div class="not">${sayi(a.tur)}. tur · oylama${a.adaylar ? ' · tekrar' : ''}</div>
          ${kalan != null ? `<b class="kf-sayac" id="ok-sayac">${Math.floor(kalan / 60)}:${String(kalan % 60).padStart(2, '0')}</b>` : ''}
          <p>${a.adaylar ? `Berabere kaldılar: ${a.adaylar.map((id) => esc(ad(id))).join(', ')}` : `Kim ${kimler}?`}</p><p class="not">${verilen} / ${canli.length} kişi oy verdi</p></section>
        ${benCanli ? `<p class="not">${benim ? `Oyun: <b>${esc(ad(benim))}</b> · değiştirebilirsin` : 'Oyunu ver:'}</p>
        <div class="kf-oyuncular">${secenek.map((id) => `<button data-oy="${id}" class="${benim === id ? 'secili' : ''}">${esc(ad(id))}</button>`).join('')}</div>` : '<p class="not">Elendin; oy veremezsin.</p>'}
        ${kurucu() ? `<div class="eylem"><button id="ok-bitir"${verilen ? '' : ' disabled'}>Oylamayı şimdi bitir</button></div>` : ''}${kartBolum}`;
    }
    if (a.faz === 'sonuc') {
      return `${sonucKutusu(a)}${kurucu() ? '<div class="eylem"><button id="ok-tur" class="ana">Sonraki tur</button></div>' : '<p class="not">Kurucu sonraki turu başlatacak.</p>'}${kartBolum}${elenenHtml}`;
    }
    // bitti
    const s = a.sonuc ?? { roller: {} };
    const masum = a.kazanan === 'masum';
    return `${sonucKutusu(a)}<section class="kart kazanan ${masum ? '' : 'kf-imp'}"><div>Oyun bitti</div><div class="dev">${masum ? 'Masumlar kazandı!' : (a.mod === 'ajan' ? 'Ajanlar kazandı!' : 'İmposter\'lar kazandı!')}</div>
        <p>Kelime: <b>${esc(s.masumKelime)}</b>${a.mod === 'farkli' ? ` · imposter kelimesi: <b>${esc(s.impKelime)}</b>` : ''}</p></section>
      <section class="kart"><h3>Kim neydi?</h3><table class="tablo">${Object.entries(s.roller).map(([id, r]) => `<tr><td>${a.canli[id] ? esc(r.ad) : `<s>${esc(r.ad)}</s>`}</td><td class="${r.imposter ? 'kf-kirmizi' : ''}">${r.imposter ? (a.mod === 'ajan' ? 'Ajan' : `İmposter · ${esc(r.kelime)}`) : 'Masum'}</td></tr>`).join('')}</table></section>
      ${kurucu() ? '<div class="eylem"><button id="ok-yeni" class="ana">Yeni oyun (aynı oda)</button></div>' : '<p class="not">Kurucu yeni oyun başlatabilir.</p>'}`;
  }

  function ciz() {
    if (kapandi || !oda) return;
    kok.innerHTML = `${hata ? `<p class="hata">${esc(hata)}</p>` : ''}${govde()}`;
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
      if (k === 0) otomatikKapat();
    }, 500);
  }

  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    hata = '';
    try {
      if (b.id === 'ok-kart') {
        // Ekranı yeniden çizmeden döndür ki animasyon görünsün.
        acikKart = !acikKart;
        const arka = b.querySelector('.arka');
        if (acikKart) { arka.innerHTML = arkaIcerik(); requestAnimationFrame(() => b.classList.add('acik')); } else { b.classList.remove('acik'); setTimeout(() => { if (!acikKart) arka.innerHTML = ''; }, 460); }
        return;
      }
      if (b.dataset.oy) { await yaz(`oylar/${kod}/${A().oylamaNo}/${uye.id}`, b.dataset.oy); return; }
      switch (b.id) {
        case 'ok-hazir': await yaz(`odalar/${kod}/hazir/${uye.id}`, true); break;
        case 'ok-ipucu': await ilerle((tam, ids, a) => sonrakiTur(tam, ids, a)); break;
        case 'ok-oylama': await ilerle((tam, ids, a) => oylamaBaslat(tam, ids, a, Date.now())); break;
        case 'ok-bitir': await oylamayiBitir(); break;
        case 'ok-tur': await ilerle((tam, ids, a) => sonrakiTur(tam, ids, { ...a, son: null })); break;
        case 'ok-yeni':
          await sil(`gizli/${kod}`); await sil(`oylar/${kod}`);
          await guncelle(`odalar/${kod}`, { durum: 'lobi', acik: null, hazir: null });
          break;
        default: break;
      }
    } catch (err) { hata = err.message; ciz(); }
  });

  return {
    guncelle(yeniOda) {
      const once = A()?.faz; oda = yeniOda;
      if (A()?.faz !== once) acikKart = false; // faz değişince kart kapanır
      oylariDinle(); ciz(); otomatikKapat();
    },
    kapat() { kapandi = true; clearInterval(saat); kapatKart.then((f) => f?.()); kapatOy?.then((f) => f?.()); },
  };
}

