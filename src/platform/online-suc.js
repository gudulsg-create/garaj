import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
// Garaj Online — Suç Ortağı oda içi oynanış. Herkes rolünü kendi telefonunda görür (kötüler ortaklarını da), oylar gizli.
// Gece aşaması yok: kötüler birbirini kartında görür. Oyunu kurucunun telefonu ilerletir.
import { sayi } from './hesap.js';
import { sonucKaydet } from './sonuc-kayit.js';
import { sucKaydi } from './siralama-mantik.js';
import { dinle, yaz, guncelle, sil } from './bulut.js';
import { sucKur, sucTurBaslat, sucOylamayiKapat, sucCikar } from './online-suc-mantik.js';
import { oySay } from './online-mantik.js';
import { SURELER, ROL_ADI, kotuMu, ayarHatasi } from '../oyunlar/sucortagi/oyun.js';
import { CEZALAR } from '../oyunlar/sucortagi/cezalar.js';
import { sahneBagla, tikla } from '../parti/bagla.js';
import { MASA } from '../parti/masa-uc.js';
import { onlineDurum } from '../parti/durum.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const ROL_ACIKLAMA = {
  hirsiz: 'Kötüsün. Ortaklarınla birlikte masumları oylamada ele, yakalanma.',
  azmettirici: 'Kötüsün. Hırsızı koru, masumları birbirine düşür, yakalanma.',
  hakim: 'Masumsun ve gizli hakimsin. Masumlar kazanırsa kaybedenlerin cezasına sen karar verirsin.',
  cellat: 'Masumsun ve gizli cellatsın. Masumlar kazanırsa cezayı sen uygularsın.',
  koylu: 'Masumsun. Hırsızı ve azmettiriciyi bulup oylamayla ele.',
};
const mmss = (sn) => `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`;

export function sucLobiAyarlari(oda, kurucu) {
  const a = oda.ayar ?? { hirsiz: 1, azmettirici: 1, sure: 3 };
  const n = Object.keys(oda.oyuncular ?? {}).length;
  const hata = ayarHatasi({ adlar: Object.values(oda.oyuncular ?? {}).map((p) => p.ad), hirsiz: a.hirsiz, azmettirici: a.azmettirici });
  if (!kurucu) return `<p class="not">Kurucu ayarları seçip oyunu başlatacak. ${hata ? esc(hata) : ''}</p>`;
  const sec = (id, v, ops) => `<select id="${id}">${ops.map(([d, l]) => `<option value="${d}"${String(d) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const sayi = (min, max) => Array.from({ length: max - min + 1 }, (_, i) => [min + i, String(min + i)]);
  return `<section class="kart"><h3>Ayarlar</h3><div class="satir">
      <div style="flex:1"><label for="os-h">Hırsız</label>${sec('os-h', a.hirsiz, sayi(1, 5))}</div>
      <div style="flex:1"><label for="os-a">Azmettirici</label>${sec('os-a', a.azmettirici, sayi(0, 5))}</div>
      <div style="flex:1"><label for="os-s">Tur süresi</label>${sec('os-s', a.sure, SURELER.map((x) => [x, `${x} dk`]))}</div>
    </div><div class="ara"></div>
    ${hata ? `<p class="not">${esc(hata)} (şu an ${n} kişi)</p>` : ''}
    <button id="os-basla" class="ana"${hata ? ' disabled' : ''}>Rolleri dağıt</button></section>`;
}

export function sucLobiOlaylari(kok, kod, oda, uye, hataGoster) {
  const ayar = () => ({ hirsiz: Number(kok.querySelector('#os-h')?.value ?? 1), azmettirici: Number(kok.querySelector('#os-a')?.value ?? 1), sure: Number(kok.querySelector('#os-s')?.value ?? 3) });
  kok.querySelectorAll('#os-h,#os-a,#os-s').forEach((el) => el.addEventListener('change', () => yaz(`odalar/${kod}/ayar`, ayar()).catch((e) => hataGoster(e.message))));
  kok.querySelector('#os-basla')?.addEventListener('click', async () => {
    try {
      const a = ayar();
      const oyuncular = Object.entries(oda.oyuncular ?? {}).sort((x, y) => x[1].katilma - y[1].katilma).map(([id, p]) => ({ id, ad: p.ad }));
      const k = sucKur({ oyuncular, ...a });
      const gizli = { ...k.gizli };
      gizli[uye.id] = { ...gizli[uye.id], tam: JSON.stringify({ tam: k.tam, ids: k.ids }) };
      await sil(`oylar/${kod}`).catch(() => {});
      await yaz(`gizli/${kod}`, gizli);
      await guncelle(`odalar/${kod}`, { durum: 'oyun', ayar: a, acik: JSON.stringify({ ...k.acik, no: Date.now() }), hazir: null, ceza: null });
    } catch (e) { hataGoster(e.message); }
  });
}

export function sucOyunu(kok, kod, uye, avatar, foto = () => null) {
  const alan = document.createElement('div'); kok.replaceChildren(alan);
  const uc = sahneBagla(kok, alan, MASA, (id) => tikla(kok, id === 'kart' || id === uye.id ? '#os-kart' : `[data-oy="${id}"]`), { foto });
  let oda = null; let kart = null; let oylar = {}; let oylarNo = null; let kapatOy = null;
  let acikKart = false; let hata = ''; let kapandi = false; let saat = null; let kapaniyor = false;
  let oneriler = [...CEZALAR].sort(() => Math.random() - 0.5).slice(0, 6);
  const kapatKart = dinle(`gizli/${kod}/${uye.id}`, (v) => { kart = v; ciz(); });
  const A = () => json(oda?.acik);
  const kurucu = () => oda?.kurucu === uye.id;
  const ad = (id) => oda?.oyuncular?.[id]?.ad ?? oda?.atilan?.[id]?.ad ?? '?';

  async function ilerle(fn) {
    try {
      const t = json(kart?.tam); if (!t) throw new Error('Oyun durumu bu telefonda yok.');
      const r = fn(t.tam, t.ids, A()); if (!r) return;
      await yaz(`gizli/${kod}/${uye.id}/tam`, JSON.stringify({ tam: r.tam, ids: t.ids }));
      await yaz(`odalar/${kod}/acik`, JSON.stringify(r.acik));
    } catch (e) { hata = e.message; ciz(); }
  }

  function oylariDinle() {
    const a = A(); const no = a?.faz === 'oylama' ? a.oylamaNo : null;
    if (no === oylarNo) return;
    kapatOy?.then((f) => f?.()); kapatOy = null; oylar = {}; oylarNo = no;
    if (no != null) kapatOy = dinle(`oylar/${kod}/${no}`, (v) => { oylar = v ?? {}; ciz(); otomatikKapat(); });
  }

  function otomatikKapat() {
    const a = A();
    if (!kurucu() || a?.faz !== 'oylama' || kapaniyor) return;
    const canli = Object.keys(a.canli).filter((id) => a.canli[id]);
    const { verilen } = oySay(oylar, canli, a.adaylar);
    if (verilen >= canli.length || (a.bitis && Date.now() >= a.bitis && verilen > 0)) oylamayiBitir();
  }
  async function oylamayiBitir() {
    if (kapaniyor) return; kapaniyor = true;
    const o = oylar;
    await ilerle((tam, ids, a) => sucOylamayiKapat(tam, ids, a, o, Date.now()));
    kapaniyor = false;
  }

  function arkaIcerik() {
    const kotu = kotuMu(kart.rol);
    return `<small>Rolün</small><b>${esc(ROL_ADI[kart.rol])}</b>${kotu ? `<small class="kf-ipucu">${kart.ortaklar?.length ? `Ortakların: <b>${kart.ortaklar.map(esc).join(', ')}</b>` : 'Tek kötü sensin'}</small>` : ''}<small>kapatmak için dokun</small>`;
  }
  const kartYazisi = () => ({ ust: uye.ad.split(' ')[0], buyuk: ROL_ADI[kart.rol], alt: kotuMu(kart.rol) ? (kart.ortaklar?.length ? `Ortakların: ${kart.ortaklar.join(', ')}` : 'Tek kötü sensin') : ROL_ACIKLAMA[kart.rol] });
  function ucGoster(sus) {
    const a = A(); if (!uc || !a) return; const k = a.faz === 'oylama' && a.bitis ? Math.max(0, Math.ceil((a.bitis - Date.now()) / 1000)) : null;
    uc.goster(onlineDurum({ a, oda, ben: uye.id, ad, oylar, kart: acikKart && kart ? kartYazisi() : null, kartVar: uye.id in a.canli, k, suc: true }), sus);
  }
  function kartHtml() {
    if (!kart) return '<p class="not">Rolün yükleniyor…</p>';
    if (uc) return `<button class="ok-kartim${A()?.faz === 'kart' && !oda.hazir?.[uye.id] ? ' ana' : ''}" id="os-kart" aria-expanded="${acikKart}">${acikKart ? 'Kartı kapat' : 'Rolüme bak'}</button>`;
    return `<button class="kf-kart ok-kart${acikKart ? ' acik' : ''}" id="os-kart" aria-label="Rol kartım">
      <span class="ic"><span class="on"><b>${esc(uye.ad.split(' ')[0])}</b><small>rolüne bakmak için dokun</small></span>
      <span class="arka">${acikKart ? arkaIcerik() : ''}</span></span></button>`;
  }

  function govde() {
    const a = A();
    if (!a) return '<p class="not">Oyun yükleniyor…</p>';
    const canli = Object.keys(a.canli).filter((id) => a.canli[id]);
    const kartBolum = `<section class="ok-kartalan">${kartHtml()}</section>`;
    const olenler = Object.keys(a.canli).filter((id) => !a.canli[id]);
    const olenHtml = olenler.length ? `<p class="not">Ölenler (rolleri gizli): ${olenler.map((id) => `<s>${esc(ad(id))}</s>${a.cikan?.[id] ? ' (çıkarıldı)' : ''}`).join(', ')}</p>` : '';
    const sonHtml = a.son ? `<section class="kart kf-merkez"><div class="dev">${esc(ad(a.son.id))} öldü</div><p class="not">Rolü oyun sonuna kadar gizli.</p></section>` : '';

    if (a.faz === 'kart') {
      const hazir = oda.hazir ?? {}; const n = canli.filter((id) => hazir[id]).length;
      return `${kartBolum}<section class="kart kf-merkez"><p>Rolüne gizlice bak. ${ROL_ACIKLAMA[kart?.rol] ? `<br><span class="not">Kartı kapatınca kimse göremez.</span>` : ''}</p>
        <p class="not">${n} / ${canli.length} kişi baktı</p>
        <div class="eylem">${hazir[uye.id] ? '' : '<button id="os-hazir" class="ana">Baktım</button>'}${kurucu() ? `<button id="os-gun"${n ? '' : ' disabled'}>${n >= canli.length ? 'Herkes baktı, gündüz başlasın' : 'Yine de başlat'}</button>` : ''}</div></section>
        ${kart?.rol && !uc ? `<p class="not kf-merkez">${esc(ROL_ACIKLAMA[kart.rol])}</p>` : ''}${olenHtml}`;
    }
    if (a.faz === 'gunduz' || a.faz === 'sonuc') {
      return `${sonHtml}<section class="kart kf-merkez"><div class="not">${sayi(a.tur)}. tur</div><p>Kalan ${canli.length} kişi.</p>
        ${kurucu() ? `<div class="eylem"><button id="os-gun" class="ana">${sayi(a.tur)}. turu başlat</button></div>` : '<p class="not">Kurucu turu başlatacak.</p>'}</section>${kartBolum}${olenHtml}`;
    }
    if (a.faz === 'oylama') {
      const { verilen } = oySay(oylar, canli, a.adaylar);
      const benim = oylar[uye.id];
      const secenek = canli.filter((id) => id !== uye.id && (!a.adaylar || a.adaylar.includes(id)));
      const k = a.bitis ? Math.max(0, Math.ceil((a.bitis - Date.now()) / 1000)) : null;
      return `<section class="kart kf-merkez kf-saat ${k != null && k <= 15 ? 'acil' : ''}"><div class="not">${sayi(a.tur)}. tur${a.adaylar ? ' · tekrar oylama' : ''}</div>
          ${k != null ? `<b class="kf-sayac" id="os-sayac">${mmss(k)}</b>` : ''}
          <p>${a.adaylar ? `Berabere kaldılar: ${a.adaylar.map((id) => esc(ad(id))).join(', ')}` : 'Tartışın; kim ölsün? Oyunu telefonundan ver.'}</p><p class="not">${verilen} / ${canli.length} kişi oy verdi</p></section>
        ${a.canli[uye.id] ? `<p class="not">${benim ? `Oyun: <b>${esc(ad(benim))}</b> · değiştirebilirsin` : uc ? 'Oy vereceğin kişiye sahnede dokun.' : 'Oyunu ver:'}</p>
        <div class="kf-oyuncular">${secenek.map((id) => `<button data-oy="${id}" class="${benim === id ? 'secili' : ''}">${esc(ad(id))}</button>`).join('')}</div>` : '<p class="not">Öldün; oy veremezsin ama tartışmayı izleyebilirsin.</p>'}
        ${kurucu() ? `<div class="eylem"><button id="os-bitir"${verilen ? '' : ' disabled'}>Oylamayı şimdi bitir</button></div>` : ''}${kartBolum}${olenHtml}`;
    }
    // bitti + ceza
    const s = a.sonuc ?? { roller: {}, ceza: { karar: [], uygulayan: [] } };
    const masum = a.kazanan === 'masum';
    const odadaki = (l) => { const x = l.filter((id) => oda.oyuncular?.[id]); return x.length ? x : [oda.kurucu]; }; const karar = odadaki(s.ceza.karar); const uygulayan = odadaki(s.ceza.uygulayan); // odadan çıkanın yerine kurucu
    const kararVeren = karar.includes(uye.id);
    const ceza = oda.ceza;
    return `${sonHtml}<section class="kart kazanan ${masum ? '' : 'so-kotu'}"><div>Oyun bitti</div><div class="dev">${masum ? 'Masumlar kazandı!' : 'Kötüler kazandı!'}</div></section>
      <section class="kart"><h3>Roller</h3><table class="tablo">${Object.entries(s.roller).map(([id, r]) => `<tr><td>${a.canli[id] ? esc(r.ad) : `<s>${esc(r.ad)}</s>`}</td><td class="${kotuMu(r.rol) ? 'so-kirmizi' : ''}">${ROL_ADI[r.rol]}</td></tr>`).join('')}</table></section>
      <section class="kart kf-merkez"><h3>Ceza</h3>
        <p>Cezaya <b>${karar.map((id) => esc(ad(id))).join(' ve ')}</b> karar veriyor, <b>${uygulayan.map((id) => esc(ad(id))).join(' ve ')}</b> uyguluyor.</p>
        ${ceza ? `<div class="so-ceza">${esc(ceza)}</div>` : '<p class="not">Ceza henüz seçilmedi.</p>'}
        ${kararVeren ? `<div class="ara"></div><div class="so-oneriler">${oneriler.map((x, i) => `<button data-ceza="${i}" class="${x === ceza ? 'secili' : ''}">${esc(x)}</button>`).join('')}</div>
          <div class="ara"></div><div class="satir"><button id="os-baska" class="kucuk">Başka öner</button></div>
          <div class="oyuncu" style="margin-top:10px"><input id="os-ozel" maxlength="120" placeholder="Kendi cezanı yaz"><button id="os-ozelsec" class="kucuk">Seç</button></div>` : ''}
      </section>
      ${kurucu() ? '<div class="eylem"><button id="os-yeni" class="ana">Yeni oyun (aynı oda)</button></div>' : ''}`;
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
    alan.innerHTML = `${hata ? `<p class="hata">${esc(hata)}</p>` : ''}${govde()}`;
    ucGoster(); saatKur();
    const a = A(); if (kurucu() && a?.no && a.kazanan && a.sonuc) sonucKaydet(`${kod}-${a.no}`, () => sucKaydi(a, 'sucortagi', uye.id));
  }
  function saatKur() {
    const a = A();
    if (!(a?.faz === 'oylama' && a.bitis)) { clearInterval(saat); saat = null; return; }
    if (saat) return;
    saat = setInterval(() => {
      const b = A(); if (!b?.bitis) return;
      const k = Math.max(0, Math.ceil((b.bitis - Date.now()) / 1000));
      const $s = kok.querySelector('#os-sayac'); if ($s) $s.textContent = mmss(k);
      kok.querySelector('.kf-saat')?.classList.toggle('acil', k <= 15);
      ucGoster(true); if (k === 0) otomatikKapat();
    }, 500);
  }

  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    hata = '';
    try {
      if (b.id === 'os-kart') {
        acikKart = !acikKart; efekt('kart');
        if (uc) { b.textContent = acikKart ? 'Kartı kapat' : 'Rolüme bak'; b.setAttribute('aria-expanded', String(acikKart)); ucGoster(); if (!acikKart && A()?.faz === 'kart' && !oda.hazir?.[uye.id]) setTimeout(() => yaz(`odalar/${kod}/hazir/${uye.id}`, true).catch(() => {}), 480); return; }
        const arka = b.querySelector('.arka');
        if (acikKart) { arka.innerHTML = arkaIcerik(); requestAnimationFrame(() => b.classList.add('acik')); } else { b.classList.remove('acik'); setTimeout(() => { if (!acikKart) arka.innerHTML = ''; }, 460); }
        return;
      }
      if (b.dataset.oy) { const oncekiOy = oylar[uye.id]; await yaz(`oylar/${kod}/${A().oylamaNo}/${uye.id}`, b.dataset.oy); if (oncekiOy !== b.dataset.oy) efekt('tak'); return; }
      if (b.dataset.ceza != null) { await yaz(`odalar/${kod}/ceza`, oneriler[Number(b.dataset.ceza)]); return; }
      switch (b.id) {
        case 'os-hazir': await yaz(`odalar/${kod}/hazir/${uye.id}`, true); break;
        case 'os-gun': await ilerle((tam, ids, a) => sucTurBaslat(tam, ids, a, Date.now())); break;
        case 'os-bitir': await oylamayiBitir(); break;
        case 'os-baska': oneriler = CEZALAR.filter((x) => !oneriler.includes(x)).sort(() => Math.random() - 0.5).slice(0, 6); ciz(); break;
        case 'os-ozelsec': { const v = kok.querySelector('#os-ozel')?.value.trim(); if (v) await yaz(`odalar/${kod}/ceza`, v); break; }
        case 'os-yeni':
          await sil(`gizli/${kod}`); await sil(`oylar/${kod}`);
          await guncelle(`odalar/${kod}`, { durum: 'lobi', acik: null, hazir: null, ceza: null });
          break;
        default: break;
      }
    } catch (err) { hata = err.message; ciz(); }
  });

  return {
    /** Kurucu birini çıkarınca oyunu onsuz sürdürür. */
    async cikar(id) { await ilerle((tam, ids, a) => sucCikar(tam, ids, a, id, Date.now())); },
    guncelle(yeniOda) {
      const once = A()?.faz; oda = yeniOda;
      if (A()?.faz !== once) acikKart = false;
      oylariDinle(); ciz(); otomatikKapat();
    },
    kapat() { kapandi = true; uc?.kapat(); clearInterval(saat); kapatKart.then((f) => f?.()); kapatOy?.then((f) => f?.()); },
  };
}

