import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
// Garaj Online — Kapış! oda içi oynanış. Herkes artırmayı canlı izler; sırası gelen kendi telefonundan teklif verir.
// Durum herkese açıktır (odalar/{kod}/kapis); hamleler atomik işlemle (islem) sırayla uygulanır.
import { sayi } from './hesap.js';
import { sonucKaydet } from './sonuc-kayit.js';
import { kapisKaydi } from './siralama-mantik.js';
import { dinle, yaz, guncelle, sil, islem } from './bulut.js';
import { kapisKur, kapisKategori, kapisHamle, kapisSonraki, kapisCikar } from './online-kapis-mantik.js';
import { teklifTavani, gerekenSecenek } from '../oyunlar/kapis/oyun.js';
import { PAKETLER } from '../oyunlar/kapis/paketler.js';
import { sahneBagla } from '../parti/bagla.js';
import { KAPIS } from '../parti/kapis-uc.js';
import { onlineKapisDurumu } from '../parti/gosteri.js';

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
      await guncelle(`odalar/${kod}`, { durum: 'oyun', ayar: a, kapis: JSON.stringify(K) });
    } catch (e) { hataGoster(e.message); }
  });
}

export function kapisOyunu(kok, kod, uye, avatar, foto = () => null) {
  const alan = document.createElement('div'); kok.replaceChildren(alan); const uc = sahneBagla(kok, alan, KAPIS, () => {}, { foto });
  let oda = null;
  let hata = ''; let kapandi = false; let mesgul = false;
  const K = () => json(oda?.kapis);
  const kurucu = () => oda?.kurucu === uye.id;

  async function hamle(f) {
    if (mesgul) return; mesgul = true; hata = '';
    try { await islem(`odalar/${kod}/kapis`, (s) => JSON.stringify(f(JSON.parse(s)))); } catch (e) { hata = e.message; }
    mesgul = false; ciz();
  }

  const takimKartlari = (k) => {
    const t = k.oyun.tur;
    return `<div class="oyuncular">${k.oyun.oyuncular.map((p, i) => {
      const id = k.ids[i]; const boy = k.oyun.ayar.takimBoyu;
      const lider = t?.teklif?.oyuncu === p.ad; const sirada = k.ekran === 'artirma' && t?.siradaki === p.ad;
      const bos = Array.from({ length: Math.max(0, boy - p.takim.length) }, () => '<span class="bos">boş</span>').join('');
      return `<section class="kart oy${lider ? ' lider' : ''}${sirada ? ' sirada' : ''}${id === uye.id ? ' ben' : ''}">
        <div class="bas"><h3>${esc(p.ad)}${id === uye.id ? ' <small class="not">(sen)</small>' : ''}</h3><span class="para">${sayi(p.butce)} TL</span></div>
        <div class="takim">${p.takim.map((x) => `<span>${esc(x.secenek)} · ${sayi(x.fiyat)}</span>`).join('')}${bos}</div>
        <div class="not">Toplam puan: ${sayi(p.toplamPuan)}</div>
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
        ${PAKETLER.map((p) => `<button class="paket" data-paket="${p.id}"><b>${esc(p.ad)}</b>${p.haftalik ? `<span class="rozet taze">${esc(p.guncellik)}</span>` : ''}<span class="not">${p.secenekler.length} seçenek${p.secenekler.length < gerek ? ' · bazı takımlar eksik kalabilir' : ''}</span></button>`).join('')}
      </div></section>`;
    }
    if (k.ekran === 'artirma') {
      const t = o.tur;
      const lot = t.secenekler[t.sira];
      const benimAd = o.oyuncular[k.ids.indexOf(uye.id)]?.ad;
      const benSiradayim = t.siradaki === benimAd;
      const mevcut = sayi(t.teklif?.miktar);
      const tavan = benimAd ? sayi(teklifTavani(o, benimAd)) : 0;
      const onceki = t.sira > 0 ? (() => { const sec = t.secenekler[t.sira - 1]; const alan = o.oyuncular.find((p) => p.takim.some((x) => x.secenek === sec)); return `<p class="not">Önceki: ${esc(sec)} → ${alan ? `${esc(alan.ad)} (${sayi(alan.takim.find((x) => x.secenek === sec).fiyat)} TL)` : 'satılmadı'}</p>`; })() : '';
      const btn = (n) => `<button data-artir="${n}"${mevcut + n <= tavan && !mesgul ? '' : ' disabled'}>+${n} (${mevcut + n} TL)</button>`;
      const panel = benSiradayim
        ? `<div class="sirapanel"><div class="kimde"><b>Sıra sende!</b> <span class="not">· en fazla ${tavan} TL</span></div>
            <div class="satir">${btn(1)}${btn(2)}${btn(5)}<button data-artir="tumu"${tavan > mevcut && !mesgul ? '' : ' disabled'}>Tümü (${tavan})</button></div>
            <div class="ara"></div><button id="kp-pas" class="ana"${mesgul ? ' disabled' : ''}>Pas geç</button></div>`
        : `<div class="sirapanel"><div class="kimde">Sıra: <b>${esc(t.siradaki ?? '-')}</b></div><p class="not">Kalanlar: ${(t.aktif ?? []).map(esc).join(', ')}</p></div>`;
      return `<section class="kart lot"><div class="sira">${esc(t.kategori)} · ${sayi(t.sira) + 1} / ${sayi(t.secenekler?.length)}</div>
          <div class="dev">${esc(lot)}</div>
          <div class="teklif">${t.teklif ? `En yüksek teklif: <em>${esc(t.teklif.oyuncu)} — ${sayi(t.teklif.miktar)} TL</em>` : 'Henüz teklif yok'}</div>
          ${onceki}<div class="ara"></div>${panel}
          ${kurucu() ? '<div class="eylem"><button id="kp-atla" class="kucuk">Seçeneği atla</button></div>' : ''}</section>
        ${takimKartlari(k)}`;
    }
    // skor: gizli değerler açılır
    const ad = (id) => o.oyuncular[k.ids.indexOf(id)]?.ad ?? '?';
    const sonuc = [...(k.sonuc ?? [])].sort((a, b) => b.toplam - a.toplam);
    const sirali = o.oyuncular.map((p, i) => ({ ...p, id: k.ids[i] })).sort((a, b) => b.toplamPuan - a.toplamPuan);
    return `<section class="kart kazanan"><div>${esc(k.kategori)} kategorisinin kazananı</div><div class="dev">${(k.kazananlar ?? []).map((id) => esc(ad(id))).join(', ') || 'Kimse'}</div></section>
      <div class="oyuncular">${sonuc.map((x) => `<section class="kart oy${(k.kazananlar ?? []).includes(x.id) ? ' lider' : ''}">
        <div class="bas"><h3>${esc(ad(x.id))}</h3><span class="para">${sayi(x.toplam)}</span></div>
        <ul class="deger-liste">${x.kalemler.map((m) => `<li><span>${esc(m.secenek)}</span><small>${sayi(m.fiyat)} TL</small><b>${sayi(m.deger)}</b></li>`).join('') || '<li class="not">Takım boş</li>'}</ul>
      </section>`).join('')}</div>
      <section class="kart"><h3>Genel puan</h3><table class="tablo">${sirali.map((p) => `<tr><td>${esc(p.ad)}</td><td>${sayi(p.toplamPuan)}</td></tr>`).join('')}</table>
        <p class="not">Her seçeneğin bir değeri var (1–100); haftanın 11’lerinde bu, oyuncunun maç puanıdır (9,1 → 91). Takımdaki değerlerin toplamı kategori puanıdır; boş yer 0 sayılır.</p></section>
      ${kurucu() ? '<div class="eylem"><button id="kp-sonraki" class="ana">Sonraki kategori</button><button id="kp-bitis" class="kucuk">Oyunu bitir</button></div>' : '<p class="not">Kurucu sonraki kategoriyi seçecek.</p>'}`;
  }

  let eskiTur;
  function ciz() {
    if (kapandi || !oda) return;
    alan.innerHTML = `${hata ? `<p class="hata">${esc(hata)}</p>` : ''}${govde()}`;
    const k = K();
    const tur = k?.oyun?.tur;
    if (eskiTur && k) {
      if (k.ekran === 'skor' && eskiTur.ekran !== 'skor') { efekt('kazan'); gorsel('konfeti'); }
      if (tur?.sira > eskiTur.sira) { efekt('tokmak'); gorsel('kivilcim'); }
      else if (tur?.teklif?.miktar > eskiTur.fiyat) efekt('para');
    }
    eskiTur = { ekran:k?.ekran, sira:tur?.sira, fiyat:tur?.teklif?.miktar ?? 0 };
    if (kurucu() && k?.no && k.ekran === 'skor' && k.sonuc?.length > 1) sonucKaydet(`${kod}-${k.no}`, () => kapisKaydi(k, uye.id));
    if (uc && k) uc.goster(onlineKapisDurumu(k));
  }

  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    try {
      if (b.dataset.paket) { const p = PAKETLER.find((x) => x.id === b.dataset.paket); await hamle((k) => (k.ekran === 'kategori' ? { ...kapisKategori(k, p), no: Date.now() } : k)); return; }
      if (b.dataset.artir) {
        await hamle((k) => {
          const ad = k.oyun.oyuncular[k.ids.indexOf(uye.id)].ad;
          const miktar = b.dataset.artir === 'tumu' ? teklifTavani(k.oyun, ad) : (k.oyun.tur.teklif?.miktar ?? 0) + Number(b.dataset.artir);
          return kapisHamle(k, uye.id, { tur: 'teklif', miktar });
        });
        return;
      }
      switch (b.id) {
        case 'kp-pas': await hamle((k) => kapisHamle(k, uye.id, { tur: 'pas' })); break;
        case 'kp-atla': await hamle((k) => kapisHamle(k, uye.id, { tur: 'atla' }, oda.kurucu)); break;
        case 'kp-sonraki': await hamle((k) => (k.ekran === 'skor' ? kapisSonraki(k) : k)); break;
        case 'kp-bitis':
          if (!confirm('Oyun bitsin, odaya dönülsün mü?')) break;
          await guncelle(`odalar/${kod}`, { durum: 'lobi', kapis: null });
          break;
        default: break;
      }
    } catch (err) { hata = err.message; ciz(); }
  });

  return {
    /** Kurucu birini çıkarınca oyunu onsuz sürdürür; tek kişi kalırsa odaya dönülür. */
    async cikar(id) {
      let bitti = false;
      await islem(`odalar/${kod}/kapis`, (s) => { const r = kapisCikar(JSON.parse(s), id); bitti = r === 'bitti'; return r && !bitti ? JSON.stringify(r) : s; });
      if (bitti) await guncelle(`odalar/${kod}`, { durum: 'lobi', kapis: null });
    },
    guncelle(yeniOda) { oda = yeniOda; ciz(); },
    kapat() { kapandi = true; uc?.kapat(); },
  };
}
