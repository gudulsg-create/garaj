// Garaj Online — Kapış! oda içi oynanış. Herkes artırmayı canlı izler; sırası gelen kendi telefonundan teklif verir.
// Durum herkese açıktır (odalar/{kod}/kapis); hamleler atomik işlemle (islem) sırayla uygulanır.
import { dinle, yaz, guncelle, sil, islem } from './bulut.js';
import { kapisKur, kapisKategori, kapisHamle, kapisOylamaKapat, kapisSonraki } from './online-kapis-mantik.js';
import { oySay } from './online-mantik.js';
import { teklifTavani, gerekenSecenek } from '../oyunlar/kapis/oyun.js';
import { PAKETLER } from '../oyunlar/kapis/paketler.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const BUTCE = [10, 15, 20, 25, 30, 50];
const BOY = [3, 4, 5, 6];

export function kapisLobiAyarlari(oda, kurucu) {
  const a = oda.ayar ?? { butce: 20, takimBoyu: 5 };
  const n = Object.keys(oda.oyuncular ?? {}).length;
  const uygun = n >= 2 && n <= 8;
  if (!kurucu) return `<p class="not">Kurucu ayarları seçip oyunu başlatacak. ${uygun ? '' : '2–8 kişi gerekli.'}</p>`;
  const sec = (id, v, ops, ek) => `<select id="${id}">${ops.map((d) => `<option value="${d}"${d === v ? ' selected' : ''}>${d}${ek}</option>`).join('')}</select>`;
  return `<section class="kart"><h3>Ayarlar</h3><div class="satir">
      <div style="flex:1"><label for="kp-b">Bütçe</label>${sec('kp-b', a.butce, BUTCE, ' TL')}</div>
      <div style="flex:1"><label for="kp-t">Takım boyu</label>${sec('kp-t', a.takimBoyu, BOY, ' kişi')}</div>
    </div><div class="ara"></div>
    <button id="kp-basla" class="ana"${uygun ? '' : ' disabled'}>${uygun ? 'Oyunu başlat' : `2–8 kişi gerekli (şu an ${n})`}</button></section>`;
}

export function kapisLobiOlaylari(kok, kod, oda, uye, hataGoster) {
  const ayar = () => ({ butce: Number(kok.querySelector('#kp-b')?.value ?? 20), takimBoyu: Number(kok.querySelector('#kp-t')?.value ?? 5) });
  kok.querySelectorAll('#kp-b,#kp-t').forEach((el) => el.addEventListener('change', () => yaz(`odalar/${kod}/ayar`, ayar()).catch((e) => hataGoster(e.message))));
  kok.querySelector('#kp-basla')?.addEventListener('click', async () => {
    try {
      const a = ayar();
      const oyuncular = Object.entries(oda.oyuncular ?? {}).sort((x, y) => x[1].katilma - y[1].katilma).map(([id, p]) => ({ id, ad: p.ad }));
      const K = kapisKur({ oyuncular, ...a });
      await sil(`oylar/${kod}`).catch(() => {});
      await guncelle(`odalar/${kod}`, { durum: 'oyun', ayar: a, kapis: JSON.stringify(K) });
    } catch (e) { hataGoster(e.message); }
  });
}

export function kapisOyunu(kok, kod, uye) {
  let oda = null; let oylar = {}; let oylarNo = null; let kapatOy = null;
  let hata = ''; let kapandi = false; let mesgul = false; let kapaniyor = false;
  const K = () => json(oda?.kapis);
  const kurucu = () => oda?.kurucu === uye.id;

  async function hamle(f) {
    if (mesgul) return; mesgul = true; hata = '';
    try { await islem(`odalar/${kod}/kapis`, (s) => JSON.stringify(f(JSON.parse(s)))); } catch (e) { hata = e.message; }
    mesgul = false; ciz();
  }

  function oylariDinle() {
    const k = K(); const no = k?.ekran === 'oylama' ? k.oylamaNo : null;
    if (no === oylarNo) return;
    kapatOy?.then((f) => f?.()); kapatOy = null; oylar = {}; oylarNo = no;
    if (no != null) kapatOy = dinle(`oylar/${kod}/k${no}`, (v) => { oylar = v ?? {}; ciz(); otomatikKapat(); });
  }
  function otomatikKapat() {
    const k = K();
    if (!kurucu() || k?.ekran !== 'oylama' || kapaniyor) return;
    if (Object.keys(oylar).filter((id) => k.ids.includes(id)).length >= k.ids.length) oylamayiBitir();
  }
  async function oylamayiBitir() {
    if (kapaniyor) return; kapaniyor = true;
    const o = oylar; const no = K()?.oylamaNo;
    await hamle((k) => (k.ekran === 'oylama' && k.oylamaNo === no ? kapisOylamaKapat(k, o) : k));
    kapaniyor = false;
  }

  const takimKartlari = (k, oyButonu = false) => {
    const t = k.oyun.tur;
    return `<div class="oyuncular">${k.oyun.oyuncular.map((p, i) => {
      const id = k.ids[i]; const boy = k.oyun.ayar.takimBoyu;
      const lider = t?.teklif?.oyuncu === p.ad; const sirada = k.ekran === 'artirma' && t?.siradaki === p.ad;
      const bos = Array.from({ length: Math.max(0, boy - p.takim.length) }, () => '<span class="bos">boş</span>').join('');
      return `<section class="kart oy${lider ? ' lider' : ''}${sirada ? ' sirada' : ''}${id === uye.id ? ' ben' : ''}">
        <div class="bas"><h3>${esc(p.ad)}${id === uye.id ? ' <small class="not">(sen)</small>' : ''}</h3><span class="para">${p.butce} TL</span></div>
        <div class="takim">${p.takim.map((x) => `<span>${esc(x.secenek)} · ${x.fiyat}</span>`).join('')}${bos}</div>
        <div class="not">Toplam puan: ${p.toplamPuan}</div>
        ${oyButonu && id !== uye.id ? `<button data-oyla="${id}" class="${oylar[uye.id] === id ? 'secili ana' : ''}">${oylar[uye.id] === id ? 'Oyun bu takımda' : 'En iyi takım bu'}</button>` : ''}
      </section>`;
    }).join('')}</div>`;
  };

  function govde() {
    const k = K();
    if (!k) return '<p class="not">Oyun yükleniyor…</p>';
    const o = k.oyun;
    if (k.ekran === 'kategori') {
      if (!kurucu()) return `<section class="kart kf-merkez"><div class="dev">Kategori seçiliyor</div><p class="not">Kurucu bir kategori seçince artırma başlayacak.</p></section>${takimKartlari(k)}`;
      const gerek = gerekenSecenek(o);
      return `<section class="kart"><h3>Kategori seç</h3><p class="not">Herkesin takımı için ${gerek} seçenek gerekir.</p><div class="izgara">
        ${PAKETLER.map((p) => `<button class="paket" data-paket="${p.id}"><b>${esc(p.ad)}</b><span class="not">${p.secenekler.length} seçenek${p.secenekler.length < gerek ? ' · bazı takımlar eksik kalabilir' : ''}</span></button>`).join('')}
      </div></section>`;
    }
    if (k.ekran === 'artirma') {
      const t = o.tur;
      const lot = t.secenekler[t.sira];
      const benimAd = o.oyuncular[k.ids.indexOf(uye.id)]?.ad;
      const benSiradayim = t.siradaki === benimAd;
      const mevcut = t.teklif?.miktar ?? 0;
      const tavan = benimAd ? teklifTavani(o, benimAd) : 0;
      const onceki = t.sira > 0 ? (() => { const sec = t.secenekler[t.sira - 1]; const alan = o.oyuncular.find((p) => p.takim.some((x) => x.secenek === sec)); return `<p class="not">Önceki: ${esc(sec)} → ${alan ? `${esc(alan.ad)} (${alan.takim.find((x) => x.secenek === sec).fiyat} TL)` : 'satılmadı'}</p>`; })() : '';
      const btn = (n) => `<button data-artir="${n}"${mevcut + n <= tavan && !mesgul ? '' : ' disabled'}>+${n} (${mevcut + n} TL)</button>`;
      const panel = benSiradayim
        ? `<div class="sirapanel"><div class="kimde"><b>Sıra sende!</b> <span class="not">· en fazla ${tavan} TL</span></div>
            <div class="satir">${btn(1)}${btn(2)}${btn(5)}<button data-artir="tumu"${tavan > mevcut && !mesgul ? '' : ' disabled'}>Tümü (${tavan})</button></div>
            <div class="ara"></div><button id="kp-pas" class="ana"${mesgul ? ' disabled' : ''}>Pas geç</button></div>`
        : `<div class="sirapanel"><div class="kimde">Sıra: <b>${esc(t.siradaki ?? '-')}</b></div><p class="not">Kalanlar: ${(t.aktif ?? []).map(esc).join(', ')}</p></div>`;
      return `<section class="kart lot"><div class="sira">${esc(t.kategori)} · ${t.sira + 1} / ${t.secenekler.length}</div>
          <div class="dev">${esc(lot)}</div>
          <div class="teklif">${t.teklif ? `En yüksek teklif: <em>${esc(t.teklif.oyuncu)} — ${t.teklif.miktar} TL</em>` : 'Henüz teklif yok'}</div>
          ${onceki}<div class="ara"></div>${panel}
          ${kurucu() ? '<div class="eylem"><button id="kp-atla" class="kucuk">Seçeneği atla</button></div>' : ''}</section>
        ${takimKartlari(k)}`;
    }
    if (k.ekran === 'oylama') {
      const verilen = Object.keys(oylar).filter((id) => k.ids.includes(id)).length;
      return `<section class="kart kf-merkez"><div class="dev">En iyi takım hangisi?</div><p>Kendi takımın dışında birine oy ver. En çok oyu alan 100 puan kazanır.</p>
          <p class="not">${verilen} / ${k.ids.length} kişi oy verdi</p>
          ${kurucu() ? `<div class="eylem"><button id="kp-bitir"${verilen ? '' : ' disabled'}>Oylamayı şimdi bitir</button></div>` : ''}</section>
        ${takimKartlari(k, true)}`;
    }
    // skor
    const sirali = o.oyuncular.map((p, i) => ({ ...p, id: k.ids[i] })).sort((a, b) => b.toplamPuan - a.toplamPuan);
    return `<section class="kart kazanan"><div>${esc(k.kategori)} turunun kazananı</div><div class="dev">${(k.kazananlar ?? []).map((id) => esc(o.oyuncular[k.ids.indexOf(id)].ad)).join(', ') || 'Kimse'}</div></section>
      <section class="kart"><h3>Genel puan</h3><table class="tablo">${sirali.map((p) => `<tr><td>${esc(p.ad)}</td><td>${p.toplamPuan}</td></tr>`).join('')}</table></section>
      ${kurucu() ? '<div class="eylem"><button id="kp-sonraki" class="ana">Sonraki kategori</button><button id="kp-bitis" class="kucuk">Oyunu bitir</button></div>' : '<p class="not">Kurucu sonraki kategoriyi seçecek.</p>'}`;
  }

  function ciz() {
    if (kapandi || !oda) return;
    kok.innerHTML = `${hata ? `<p class="hata">${esc(hata)}</p>` : ''}${govde()}`;
  }

  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    try {
      if (b.dataset.paket) { const p = PAKETLER.find((x) => x.id === b.dataset.paket); await hamle((k) => (k.ekran === 'kategori' ? kapisKategori(k, p) : k)); return; }
      if (b.dataset.artir) {
        await hamle((k) => {
          const ad = k.oyun.oyuncular[k.ids.indexOf(uye.id)].ad;
          const miktar = b.dataset.artir === 'tumu' ? teklifTavani(k.oyun, ad) : (k.oyun.tur.teklif?.miktar ?? 0) + Number(b.dataset.artir);
          return kapisHamle(k, uye.id, { tur: 'teklif', miktar });
        });
        return;
      }
      if (b.dataset.oyla) { await yaz(`oylar/${kod}/k${K().oylamaNo}/${uye.id}`, b.dataset.oyla); return; }
      switch (b.id) {
        case 'kp-pas': await hamle((k) => kapisHamle(k, uye.id, { tur: 'pas' })); break;
        case 'kp-atla': await hamle((k) => kapisHamle(k, uye.id, { tur: 'atla' }, oda.kurucu)); break;
        case 'kp-bitir': await oylamayiBitir(); break;
        case 'kp-sonraki': await hamle((k) => (k.ekran === 'skor' ? kapisSonraki(k) : k)); break;
        case 'kp-bitis':
          if (!confirm('Oyun bitsin, odaya dönülsün mü?')) break;
          await sil(`oylar/${kod}`); await guncelle(`odalar/${kod}`, { durum: 'lobi', kapis: null });
          break;
        default: break;
      }
    } catch (err) { hata = err.message; ciz(); }
  });

  return {
    guncelle(yeniOda) { oda = yeniOda; oylariDinle(); ciz(); otomatikKapat(); },
    kapat() { kapandi = true; kapatOy?.then((f) => f?.()); },
  };
}
