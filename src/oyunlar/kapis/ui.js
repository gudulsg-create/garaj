import { efekt } from '../../platform/efekt.js';
import { onlineSecim } from '../../platform/online-secim.js';
import { gorsel } from '../../platform/efekt-gorsel.js';
import { yeniOyun, gerekenSecenek, turBaslat, teklifTavani, teklifVer, pas, pasGec, turBittiMi, puanEkle, serialize, deserialize } from './oyun.js';
import { hakemIstemi, hakemCevabiniCoz, secenekIstemi, ekSecenekIstemi, secenekCevabiniCoz } from './hakem.js';
import { PAKETLER } from './paketler.js';
import { degerKarari } from './degerler.js';
import { sahneBagla, tikla } from '../../parti/bagla.js';
import { KAPIS } from '../../parti/kapis-uc.js';
import { kapisDurumu } from '../../parti/gosteri.js';

export function baslat(kok, ortam) {
  const KAYIT = 'kapis-v1';
  kok.innerHTML = `<div class="kapis"><div class="oyunust"><button class="kucuk" data-garaj>← Oyunlar</button><h2>Kapış!</h2><p class="durum"></p></div><div class="kapis-icerik"></div></div>`;
  kok.querySelector('[data-garaj]').addEventListener('click', () => ortam.anaSayfa());
  const $app = kok.querySelector('.kapis-icerik');
  const $durum = kok.querySelector('.durum');
  const uc = sahneBagla(kok.firstElementChild, $app, KAPIS, (id) => { if (!S.oyun) kok.querySelector(`#oy-${id}`)?.focus(); else tikla(kok, `[data-oy="${id}"]`); });
  const ucGoster = () => uc?.goster(kapisDurumu(S, mesgul && S.ekran === 'hakem'));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const karistir = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // Uygulama durumu (düz JSON: kaydedilebilir)
  let S = { ekran: 'kurulum', oyun: null, gecmis: [], karar: null, hata: '', taslak: { oyuncular: ['', ''], butce: 20, takimBoyu: 5 }, devamSor: false };
  let sample = null;
  let kapandi = false;
  let mesgul = false;
  let iptal = null;

  const kaydet = () => { try { localStorage.setItem(KAYIT, JSON.stringify({ ...S, devamSor: false })); } catch { /* yok say */ } };
  const kayitOku = () => { try { const s = localStorage.getItem(KAYIT); if (!s) return null; const d = JSON.parse(s); if (d.oyun) d.oyun = deserialize(serialize(d.oyun)); return d; } catch { return null; } };

  function git(ekran, ek = {}) { S = { ...S, ...ek, ekran }; kaydet(); ciz(); }
  function oyunuDegistir(yeni) {
    if (yeni.tur.sira > S.oyun.tur.sira) { efekt('tokmak'); gorsel('kivilcim'); }
    else if (yeni.tur.teklif?.miktar > (S.oyun.tur.teklif?.miktar ?? 0)) efekt('para');
    S.gecmis = [...S.gecmis.slice(-40), S.oyun]; S.oyun = yeni; S.hata = ''; kaydet(); ciz(); }

  // ---------- ekranlar ----------
  function kurulumEkrani() {
    const t = S.taslak;
    const sec = (id, deger, ops) => `<select id="${id}">${ops.map((o) => `<option value="${o}"${o === deger ? ' selected' : ''}>${o}</option>`).join('')}</select>`;
    return `${onlineSecim('kapis')}<div class="kurulum">
      <section class="kart">
        <h2>Oyuncular</h2><div class="ara"></div>
        <div id="oyuncuListe">${t.oyuncular.map((ad, i) => `<div class="oyuncu"><input id="oy-${i}" data-i="${i}" placeholder="${i + 1}. oyuncunun adı" value="${esc(ad)}" maxlength="20" autocomplete="off">${t.oyuncular.length > 2 ? `<button class="kucuk" data-sil="${i}" aria-label="Oyuncuyu çıkar">Çıkar</button>` : ''}</div>`).join('')}</div>
        <button id="oyEkle" class="kucuk"${t.oyuncular.length >= 8 ? ' disabled' : ''}>+ Oyuncu ekle</button>
        <div class="ara"></div>
        <div class="satir">
          <div style="flex:1"><label for="butce">Bütçe (TL)</label>${sec('butce', t.butce, [10, 15, 20, 25, 30, 50, 100])}</div>
          <div style="flex:1"><label for="boy">Takım boyu</label>${sec('boy', t.takimBoyu, [3, 4, 5, 6, 7, 8])}</div>
        </div>
        <div class="ara"></div>
        ${S.hata ? `<p class="hata">${esc(S.hata)}</p>` : ''}
        <button id="basla" class="ana">Oyunu başlat</button>
      </section>
      <section class="kart">
        <h3>Nasıl oynanır?</h3>
        <ul class="kural">
          <li>Herkesin bütçesi eşit. Her turda bir kategori açılır.</li>
          <li>Seçenekler tek tek artırmaya çıkar. Teklif <b>sırayla</b> verilir: sırası gelen artırır ya da pas geçer. Pas geçen o seçenekten çıkar, tek kişi kalınca seçenek ona satılır. İlk sözü her seçenekte bir sonraki oyuncu alır.</li>
          <li>Kalan her boş yer için en az 1 TL ayırmak zorundasın; fazlasını teklif edemezsin.</li>
          <li>Takımlar dolunca puanlama: Claude varsa <b>Claude hakem</b> olur; yoksa her seçeneğin önceden biçilmiş <b>gizli değeri</b> toplanır.</li>
          <li>Harcanan para puanı etkilemez; sadece takımın gücü önemli.</li>
        </ul>
      </section>
    </div>`;
  }

  function puanTablosu() {
    const sirali = [...S.oyun.oyuncular].sort((a, b) => b.toplamPuan - a.toplamPuan);
    return `<section class="kart"><h3>Puan durumu</h3><table class="tablo"><tbody>${sirali.map((p, i) => `<tr><td>${i + 1}. ${esc(p.ad)}</td><td>${p.toplamPuan}</td></tr>`).join('')}</tbody></table>
      <div class="ara"></div><button id="bitir" class="kucuk">Yeni oyun kur</button></section>`;
  }

  function kategoriEkrani() {
    const sampleVar = !!sample;
    const gerek = gerekenSecenek(S.oyun);
    const kapali = mesgul ? ' disabled' : '';
    return `<div class="ust2">
      <div>
        <h2>${S.oyun.turNo + 1}. tur: kategori seç</h2><div class="ara"></div>
        <div class="izgara">
          ${mesgul ? '<p class="hata">Claude seçenekleri hazırlıyor…</p>' : ''}
          <button class="paket ana" id="rastgele"${kapali}><b>Rastgele paket</b><span>Şansına ne çıkarsa</span></button>
          ${PAKETLER.map((p) => `<button class="paket" data-paket="${p.id}"${kapali}><b>${esc(p.ad)}</b><span class="rozet${p.guncellik === 'zamansız' ? '' : ' taze'}">${p.guncellik === 'zamansız' ? 'Zamansız' : 'Güncel · ' + esc(p.guncellik)}</span><span class="not">${p.secenekler.length} seçenek${p.secenekler.length < gerek ? (sampleVar ? ` · ${gerek} yer için Claude tamamlar` : ` · ${gerek} yer için az`) : ''}</span></button>`).join('')}
        </div>
        <div class="ara"></div>
        <section class="kart">
          <h3>Kendi kategorin</h3><div class="ara"></div>
          <label for="ozelKat">Kategori</label>
          <input id="ozelKat" placeholder="Örn. Premier Lig forvetleri, Türk rapçiler, fast food zincirleri" maxlength="80">
          <div class="ara"></div>
          <div class="satir"><button id="uret" class="ana"${sampleVar && !mesgul ? '' : ' disabled'}>${mesgul ? 'Claude düşünüyor…' : 'Seçenekleri Claude üretsin'}</button>
          <span class="not">${sampleVar ? "Claude'un bilgisi yaklaşık 2026 ortasına kadardır; çok yeni transferleri bilmeyebilir." : 'Claude bu görünümde kullanılamıyor; seçenekleri aşağıya kendin yaz.'}</span></div>
          <div class="ara"></div>
          <label for="elle">…ya da seçenekleri kendin yaz (her satıra bir, en az 8; herkesin takımı için ${gerek} gerekir)</label>
          <textarea id="elle" placeholder="Aslan&#10;Kaplan&#10;Kurt&#10;…"></textarea>
          <div class="ara"></div>
          <button id="elleBasla"${kapali}>Bu listeyle başla</button>
          ${S.hata ? `<div class="ara"></div><p class="hata">${esc(S.hata)}</p>` : ''}
        </section>
      </div>
      ${puanTablosu()}
    </div>`;
  }

  function artirmaEkrani() {
    const o = S.oyun; const t = o.tur;
    const bitti = turBittiMi(o);
    const lot = bitti ? null : t.secenekler[t.sira];
    const boy = o.ayar.takimBoyu;
    const kalan = t.secenekler.length - t.sira;
    const bosToplam = o.oyuncular.reduce((s, p) => s + (boy - p.takim.length), 0);
    const mevcut = t.teklif?.miktar ?? 0;
    const ust = bitti
      ? `<section class="kart lot"><div class="sira">${esc(t.kategori)}</div><div class="dev">Tur bitti!</div>
          <p>${bosToplam > 0 ? `Seçenekler tükendi; ${bosToplam} boş yer kaldı. Eksik takımlar puan kaybeder.` : 'Bütün takımlar doldu.'}</p>
          <div class="eylem"><button id="hakeme" class="ana">${sample ? 'Hakeme gönder' : 'Sonuçları aç'}</button><button id="geri"${S.gecmis.length ? '' : ' disabled'}>Geri al</button></div></section>`
      : `<section class="kart lot"><div class="sira">${esc(t.kategori)} · ${t.sira + 1} / ${t.secenekler.length} · ${kalan - 1} seçenek daha var</div>
          <div class="dev">${esc(lot)}</div>
          <div class="teklif">${t.teklif ? `En yüksek teklif: <em>${esc(t.teklif.oyuncu)} — ${t.teklif.miktar} TL</em>` : 'Henüz teklif yok'}</div>
          ${onceki()}
          <div class="cubuk"><i style="width:${Math.round((t.sira / t.secenekler.length) * 100)}%"></i></div>
          <div class="ara"></div>
          ${siraPaneli()}
          <div class="eylem"><button id="atla" class="kucuk">Seçeneği atla</button><button id="geri" class="kucuk"${S.gecmis.length ? '' : ' disabled'}>Geri al</button></div></section>`;
    function onceki() {
      if (t.sira === 0) return '';
      const sec = t.secenekler[t.sira - 1];
      const alan = o.oyuncular.find((p) => p.takim.some((x) => x.secenek === sec));
      const fiyat = alan?.takim.find((x) => x.secenek === sec)?.fiyat;
      return `<p class="not">Önceki: ${esc(sec)} → ${alan ? `${esc(alan.ad)} (${fiyat} TL)` : 'satılmadı'}</p>`;
    }
    function siraPaneli() {
      const ad = t.siradaki; if (!ad) return '';
      const tavan = teklifTavani(o, ad);
      const btn = (n) => { const m = mevcut + n; return `<button data-artir="${n}"${m <= tavan ? '' : ' disabled'}>+${n} (${m} TL)</button>`; };
      return `<div class="sirapanel"><div class="kimde">Sıra: <b>${esc(ad)}</b> <span class="not">· en fazla ${tavan} TL</span></div>
        <div class="satir">${btn(1)}${btn(2)}${btn(5)}<button data-artir="tumu"${tavan > mevcut ? '' : ' disabled'}>Tümü (${tavan})</button></div>
        <div class="ara"></div><button id="pasgec" class="ana">${esc(ad)} pas geçiyor</button>
        <p class="not">Kalanlar: ${t.aktif.map((x) => (x === t.teklif?.oyuncu ? `<b>${esc(x)}</b>` : esc(x))).join(', ')}</p></div>`;
    }
    const kartlar = o.oyuncular.map((p, i) => {
      const tavan = teklifTavani(o, p.ad);
      const dolu = p.takim.length >= boy;
      const lider = t.teklif?.oyuncu === p.ad;
      const sirada = !bitti && t.siradaki === p.ad;
      const cikti = !bitti && !dolu && !t.aktif.includes(p.ad);
      const bos = Array.from({ length: boy - p.takim.length }, () => '<span class="bos">boş</span>').join('');
      return `<section class="kart oy${lider ? ' lider' : ''}${dolu ? ' dolu' : ''}${sirada ? ' sirada' : ''}${cikti ? ' cikti' : ''}">
        <div class="bas"><h3>${esc(p.ad)}</h3><span class="para">${p.butce} TL</span></div>
        <div class="takim">${p.takim.map((x) => `<span title="${x.fiyat} TL">${esc(x.secenek)} · ${x.fiyat}</span>`).join('')}${bos}</div>
        <div class="not">${dolu ? 'Takım tamam' : lider ? 'En yüksek teklif onda' : sirada ? 'Sıra onda' : cikti ? 'Bu seçenekte pas geçti' : `En fazla ${tavan} TL verebilir`}</div>
      </section>`;
    }).join('');
    return `<div class="sahne">${ust}${S.hata ? `<p class="hata">${esc(S.hata)}</p>` : ''}<div class="oyuncular">${kartlar}</div></div>`;
  }

  function hakemEkrani() {
    const o = S.oyun;
    if (mesgul) return `<section class="kart bekle"><h2>Hakem düşünüyor…</h2><p class="not" id="akis">Takımlar inceleniyor.</p><button id="vazgec" class="kucuk">Vazgeç</button></section>`;
    if (S.karar) {
      const k = S.karar;
      const takim = (ad) => o.oyuncular.find((p) => p.ad === ad)?.takim ?? [];
      const sirali = [...k.teams].sort((a, b) => b.score - a.score);
      return `<div class="sahne">
        <section class="kart kazanan"><div>${esc(o.tur.kategori)} turunun kazananı</div><div class="dev">${esc(k.winner)}</div><p>${esc(k.summary)}</p></section>
        <div class="oyuncular">${sirali.map((t) => `<section class="kart"><h3>${esc(t.player)}</h3>
          <div class="puan"><div class="bar"><i style="width:${t.score}%"></i></div><b>${t.score}</b></div>
          <ul class="yorum">${(t.comments.length ? t.comments : takim(t.player).map((x) => ({ pick: x.secenek, note: '' }))).map((c) => `<li><b>${esc(c.pick)}</b>${c.note ? ' — ' + esc(c.note) : ''}</li>`).join('')}</ul></section>`).join('')}</div>
        <div class="eylem"><button id="sonraki" class="ana">Puanları ekle, sonraki tur</button><button id="tekrarHakem">Hakem bir daha baksın</button></div>
      </div>`;
    }
    // oylama (Claude yoksa veya hata sonrası)
    return `<div class="sahne">
      ${S.hata ? `<p class="hata">${esc(S.hata)}</p><div class="eylem">${sample ? '<button id="tekrarHakem" class="ana">Tekrar dene</button>' : ''}</div>` : ''}
      <section class="kart"><h2>Kazananı siz seçin</h2><p class="not">Kazanan 100, diğerleri 0 puan alır.</p>
      <div class="oyuncular">${o.oyuncular.map((p, i) => `<div class="kart"><h3>${esc(p.ad)}</h3><div class="takim">${p.takim.map((x) => `<span>${esc(x.secenek)}</span>`).join('')}</div><div class="ara"></div><button data-oy="${i}">Kazanan bu</button></div>`).join('')}</div></section>
    </div>`;
  }

  function ciz() {
    const o = S.oyun;
    $durum.textContent = o ? `${o.oyuncular.length} oyuncu · ${o.ayar.butce} TL · ${o.ayar.takimBoyu} kişilik takım${o.tur && S.ekran !== 'kategori' ? ' · ' + o.tur.kategori : ''}` : 'Arkadaşlarla açık artırma';
    ucGoster();
    if (S.devamSor) {
      $app.innerHTML = `<section class="kart bekle"><h2>Kaldığın yerden devam?</h2><p>Yarım kalmış bir oyun bulundu.</p><div class="eylem"><button id="devam" class="ana">Devam et</button><button id="sifirla">Yeni oyun</button></div></section>`;
      return;
    }
    const ekranlar = { kurulum: kurulumEkrani, kategori: kategoriEkrani, artirma: artirmaEkrani, hakem: hakemEkrani };
    $app.innerHTML = (ekranlar[S.ekran] ?? kurulumEkrani)();
  }

  // ---------- eylemler ----------
  function turuBaslat(kategori, secenekler, uyari = '') {
    try {
      const yeni = turBaslat(S.oyun, { kategori, secenekler: karistir(secenekler) });
      const gerek = gerekenSecenek(yeni);
      S.gecmis = []; S.karar = null;
      S.hata = uyari || (yeni.tur.secenekler.length < gerek ? `Bu kategoride ${yeni.tur.secenekler.length} seçenek var, herkesin takımı için ${gerek} gerekir; bazı takımlar eksik kalabilir.` : '');
      S.oyun = yeni; git('artirma');
    } catch (e) { S.hata = e.message; ciz(); }
  }

  async function secenekUret() {
    const kat = document.getElementById('ozelKat').value.trim();
    if (!kat) { S.hata = 'Önce bir kategori yaz.'; ciz(); return; }
    if (!sample || mesgul) return;
    const ref = S.oyun;
    const gerek = gerekenSecenek(ref);
    const adet = Math.min(70, Math.max(15, gerek + 4));
    mesgul = true; S.hata = ''; ciz();
    try {
      const r = await sample(secenekIstemi(kat, adet), { modelTier: 'default', cache: false });
      const liste = secenekCevabiniCoz(r.text, Math.min(gerek, adet));
      mesgul = false;
      if (kapandi || S.ekran !== 'kategori' || S.oyun !== ref) return;
      turuBaslat(kat, liste);
    } catch (e) {
      mesgul = false;
      if (kapandi || S.ekran !== 'kategori' || S.oyun !== ref) return;
      S.hata = e?.code === 'rate_limited' ? 'Claude şu an çok yoğun; biraz sonra tekrar dene.' : e?.code === 'not_granted' ? 'Claude kullanımına izin verilmedi. Seçenekleri kendin yazabilirsin.' : `Seçenekler üretilemedi: ${e?.message || 'bilinmeyen hata'}`;
      ciz();
    }
  }

  async function paketBaslat(p) {
    const gerek = gerekenSecenek(S.oyun);
    const eksik = gerek - p.secenekler.length;
    if (eksik <= 0 || !sample || mesgul) { turuBaslat(p.ad, p.secenekler); return; }
    const ref = S.oyun;
    mesgul = true; S.hata = ''; ciz();
    let liste = p.secenekler; let uyari = '';
    try {
      const r = await sample(ekSecenekIstemi(p.ad, p.secenekler, eksik + 4), { modelTier: 'default', cache: false });
      liste = [...p.secenekler, ...secenekCevabiniCoz(r.text, eksik)];
    } catch (e) {
      uyari = `Claude paketi tamamlayamadı (${e?.message || 'hata'}); bazı takımlar eksik kalabilir.`;
    }
    mesgul = false;
    if (kapandi || S.ekran !== 'kategori' || S.oyun !== ref) return;
    turuBaslat(p.ad, liste, uyari);
  }

  async function hakemeGonder() {
    // Claude yoksa (GitHub sitesi) gizli değerlerle puanlanır.
    if (!sample) { S.karar = degerKarari(S.oyun); efekt('kazan'); gorsel('konfeti'); S.hata = ''; git('hakem'); return; }
    if (mesgul) return;
    mesgul = true; S.karar = null; S.hata = ''; git('hakem');
    iptal = new AbortController();
    try {
      const r = await sample(hakemIstemi(S.oyun), {
        modelTier: 'default', cache: false, signal: iptal.signal,
        onText: (x) => { try { const text = String(x?.text ?? x ?? ''); const a = document.getElementById('akis'); if (a) a.textContent = text.includes('"teams"') ? 'Puanlar yazılıyor…' : 'Takımlar inceleniyor…'; } catch { /* yok say */ } },
      });
      S.karar = hakemCevabiniCoz(r.text, S.oyun.oyuncular.map((p) => p.ad)); efekt('kazan'); gorsel('konfeti');
    } catch (e) {
      S.karar = null;
      S.hata = e?.name === 'AbortError' ? 'Hakem durduruldu.' : e?.code === 'rate_limited' ? 'Claude şu an çok yoğun; biraz sonra tekrar dene.' : e?.code === 'not_granted' ? 'Claude kullanımına izin verilmedi; kazananı siz seçin.' : `${e?.message || 'Hakem cevap veremedi'}. Tekrar deneyebilir veya kazananı siz seçebilirsiniz.`;
    }
    mesgul = false; iptal = null; if (kapandi) return; kaydet(); ciz();
  }

  $app.addEventListener('input', (e) => {
    const i = e.target.dataset?.i;
    if (i != null) { S.taslak.oyuncular[Number(i)] = e.target.value; kaydet(); ucGoster(); }
  });
  $app.addEventListener('change', (e) => {
    if (e.target.id === 'butce') S.taslak.butce = Number(e.target.value);
    if (e.target.id === 'boy') S.taslak.takimBoyu = Number(e.target.value);
    kaydet();
  });
  $app.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'ozelKat') { e.preventDefault(); secenekUret(); }
    if (e.key === 'Enter' && e.target.dataset?.i != null) { e.preventDefault(); document.getElementById('basla')?.click(); }
  });

  $app.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const d = b.dataset; const id = b.id;
    try {
      if (id === 'devam') { S.devamSor = false; ciz(); return; }
      if (id === 'sifirla' || id === 'bitir') {
        const adlar = S.oyun ? S.oyun.oyuncular.map((p) => p.ad) : S.taslak.oyuncular;
        S = { ekran: 'kurulum', oyun: null, gecmis: [], karar: null, hata: '', taslak: { ...S.taslak, oyuncular: adlar }, devamSor: false };
        kaydet(); ciz(); return;
      }
      if (id === 'oyEkle') { S.taslak.oyuncular.push(''); kaydet(); ciz(); document.getElementById(`oy-${S.taslak.oyuncular.length - 1}`)?.focus(); return; }
      if (d.sil != null) { S.taslak.oyuncular.splice(Number(d.sil), 1); kaydet(); ciz(); return; }
      if (id === 'basla') {
        try { S.oyun = yeniOyun({ oyuncular: S.taslak.oyuncular, butce: S.taslak.butce, takimBoyu: S.taslak.takimBoyu }); S.hata = ''; git('kategori'); }
        catch (err) { S.hata = err.message; ciz(); }
        return;
      }
      if (id === 'rastgele') { paketBaslat(PAKETLER[Math.floor(Math.random() * PAKETLER.length)]); return; }
      if (d.paket) { paketBaslat(PAKETLER.find((x) => x.id === d.paket)); return; }
      if (id === 'uret') { secenekUret(); return; }
      if (id === 'elleBasla') {
        const liste = document.getElementById('elle').value.split('\n').map((s) => s.trim()).filter(Boolean);
        const kat = document.getElementById('ozelKat').value.trim() || 'Özel kategori';
        if (new Set(liste.map((s) => s.toLocaleLowerCase('tr'))).size < 8) { S.hata = 'En az 8 farklı seçenek yaz.'; ciz(); return; }
        turuBaslat(kat, liste); return;
      }
      if (d.artir != null) {
        const ad = S.oyun.tur.siradaki;
        const m = d.artir === 'tumu' ? teklifTavani(S.oyun, ad) : (S.oyun.tur.teklif?.miktar ?? 0) + Number(d.artir);
        oyunuDegistir(teklifVer(S.oyun, ad, m)); return;
      }
      if (id === 'pasgec') { oyunuDegistir(pasGec(S.oyun)); return; }
      if (id === 'atla') { oyunuDegistir(pas(S.oyun)); return; }
      if (id === 'geri') { if (S.gecmis.length) { S.oyun = S.gecmis.at(-1); S.gecmis = S.gecmis.slice(0, -1); S.hata = ''; kaydet(); ciz(); } return; }
      if (id === 'hakeme' || id === 'tekrarHakem') { hakemeGonder(); return; }
      if (id === 'vazgec') { iptal?.abort(); return; }
      if (id === 'sonraki') { const puan = Object.fromEntries(S.karar.teams.map((t) => [t.player, t.score])); S.oyun = puanEkle(S.oyun, puan); S.karar = null; S.hata = ''; git('kategori'); return; }
      if (d.oy != null) { efekt('kazan'); gorsel('konfeti'); const kaz = S.oyun.oyuncular[Number(d.oy)].ad; S.oyun = puanEkle(S.oyun, { [kaz]: 100 }); S.karar = null; S.hata = ''; git('kategori'); return; }
    } catch (err) { S.hata = err.message; ciz(); }
  });

  // ---------- açılış ----------
  function basla(sicak) {
    const kayit = sicak && sicak.ekran ? sicak : kayitOku();
    if (kayit && kayit.oyun) { S = { ...S, ...kayit, devamSor: !(sicak && sicak.ekran) }; if (S.ekran === 'hakem' && !S.karar) { S.ekran = 'artirma'; S.hata = ''; } }
    else if (kayit && kayit.taslak) S.taslak = kayit.taslak;
    ciz();
  }
  basla(null);

  // Claude yeteneği sonradan gelir; gelince ekranı yenile.
  Promise.resolve(ortam.sample).then((s) => { sample = s || null; if (!kapandi && !mesgul && (S.ekran === 'kategori' || S.ekran === 'artirma' || (S.ekran === 'hakem' && !S.karar))) ciz(); }).catch(() => { sample = null; });
  return () => { kapandi = true; uc?.kapat(); iptal?.abort(); };
}
