// Garaj — Kafa Topu ekranı: üyelerden oyuncunu ve rakibini seç, bota karşı oyna.
import { macKur, macAdim, kazanan, gucBul, yetenekBul, donanim, GUCLER, YETENEKLER, ADIM } from './kafatopu.js';
import { botKur } from './bot.js';
import { sahaHtml, sahaKur } from './ekran.js';
import { kafaSahne } from './uc.js';
import { dongu, perde, kafaKur } from '../atari/cizim.js';
import { rekorAl, rekorYaz } from '../atari/sahne.js';
import { onlineMumkun, uyeleriGetir } from '../../platform/bulut.js';
import { aktifUye, uyeDinle, fotoAl, avatarHtml, lakaplariAl } from '../../platform/online.js';
import { efekt } from '../../platform/efekt.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const YEDEK = [['Çaycı', 17], ['DJ', 103], ['Mangalcı', 168], ['Kumandacı', 29], ['Geç Kalan', 115], ['Uykucu', 12], ['Şakacı', 59], ['Okeyci', 109], ['Foto', 24], ['Gurme', 89]].map(([ad, no]) => ({ id: `yedek-${no}`, ad })); // üye listesi açılmayan yerde; numaralar on gücün hepsini dağıtır
const ZOR = [['Kolay', 0.2], ['Orta', 0.55], ['Zor', 0.92]]; const SURE = 60; const AYAR = 'garaj-kafatopu';
const ayarAl = () => { try { return JSON.parse(localStorage.getItem(AYAR)) ?? {}; } catch { return {}; } };

export function baslat(kok) {
  let uyeler = null; let kapandi = false; let mac = null; let seri = 0; let vitrin = null; const ayar = { zor: 1, ...ayarAl() }; if (!ZOR[ayar.zor]) ayar.zor = 1;
  const adi = (id) => { const u = uyeler?.find((x) => x.id === id); return lakaplariAl()[id] || u?.ad || '?'; }; const kisa = (id) => adi(id).split(' ')[0]; const kafaAl = (id) => kafaKur(() => adi(id), () => fotoAl(id));
  const sakla = () => { try { localStorage.setItem(AYAR, JSON.stringify(ayar)); } catch { /* yok say */ } };
  const duzelt = () => { const var2 = (id) => uyeler.some((u) => u.id === id); if (!var2(ayar.ben)) ayar.ben = var2(aktifUye()?.id) ? aktifUye().id : uyeler[0].id; if (!var2(ayar.rakip) || ayar.rakip === ayar.ben) ayar.rakip = uyeler.find((u) => u.id !== ayar.ben).id; };
  const kartlar = (tur) => uyeler.map(({ id }) => `<button type="button" class="kt-uye" data-${tur}="${esc(id)}" aria-pressed="${ayar[tur] === id}"${tur === 'rakip' && id === ayar.ben ? ' disabled' : ''}>${avatarHtml(id, adi(id))}<b>${esc(kisa(id))}</b><small>${GUCLER[gucBul(id)].ad}</small></button>`).join('');
  /** Kadro ekranındaki canlı 3B önizleme: seçilen iki oyuncu sahada karşı karşıya. */
  const vitrinKur = () => {
    const yer = kok.querySelector('.kt-vitrin'); if (!yer || vitrin === false) { if (yer) yer.hidden = true; return; }
    if (!vitrin) { const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); const sahne = kafaSahne(c, ['ben', 'rakip'].map((t) => kafaKur(() => adi(ayar[t]), () => fotoAl(ayar[t]))), [], true); if (!sahne) { vitrin = false; yer.hidden = true; return; } vitrin = { c, sahne, s: null, dur: dongu(ADIM, () => {}, () => { if (vitrin.s && c.isConnected) sahne.ciz(vitrin.s); }) }; }
    vitrin.s = macKur([ayar.ben, ayar.rakip].map(donanim), SURE); yer.prepend(vitrin.c);
  };
  const vitrinKapat = () => { if (vitrin) { vitrin.dur(); vitrin.sahne.kapat(); } vitrin = null; };
  const secim = () => {
    mac?.kapat(); mac = null; const kaydi = [...kok.querySelectorAll('.kt-serit')].map((e) => e.scrollLeft); const ust = '<div class="oyunust"><a class="kucuk geri" href="#oyunlar">← Oyunlar</a><h2>Kafa Topu</h2></div>';
    if (!uyeler) { kok.innerHTML = `<div class="at-sayfa kt-sayfa">${ust}<p class="not">Üyeler geliyor…</p></div>`; return; } duzelt(); const ozel = (id) => { const g = GUCLER[gucBul(id)]; const y = YETENEKLER[yetenekBul(id)]; return `<p class="not kt-ozel"><span><b>Gücü, ${g.ad}:</b> ${g.ne}</span><span><b>Yeteneği, ${y.ad}:</b> ${y.ne}</span></p>`; }; const liste = (l) => `<ul>${Object.values(l).map((x) => `<li><b>${x.ad}:</b> ${x.ne}</li>`).join('')}</ul>`;
    kok.innerHTML = `<div class="at-sayfa kt-sayfa">${ust}
      <div class="kt-vitrin"><span class="t0">${esc(kisa(ayar.ben))}</span><b>VS</b><span class="t1">${esc(kisa(ayar.rakip))}</span></div><section class="kart kt-secim"><h3>Oyuncun</h3><div class="kt-serit" role="group" aria-label="Oyuncun">${kartlar('ben')}</div>${ozel(ayar.ben)}
      <h3>Rakibin</h3><div class="kt-serit" role="group" aria-label="Rakibin">${kartlar('rakip')}</div>${ozel(ayar.rakip)}
      <div class="kl-parkur" role="group" aria-label="Zorluk">${ZOR.map(([ad], i) => `<button type="button" data-zor="${i}" aria-pressed="${ayar.zor === i}"><b>${ad}</b></button>`).join('')}</div><button type="button" class="ana kt-basla" data-basla>Maça çık</button></section>
      ${onlineMumkun() ? '<button type="button" class="kl-birlikte" data-online-kur="kafatopu">Arkadaşınla karşılıklı oyna</button>' : ''}
      <details class="kart kt-guclar"><summary>Bütün güçler ve yetenekler</summary><h4>Güçler</h4><p class="not">Dolunca düğmesine basarsın.</p>${liste(GUCLER)}<h4>Yetenekler</h4><p class="not">Maç boyu kendiliğinden çalışır.</p>${liste(YETENEKLER)}</details>
      <p class="not at-not">Topu kafanla ya da ayağınla rakip kaleye sok. Gücün maç içinde dolar, dolunca düğmesi yanar. ${rekorAl('kafatopu') ? `En uzun galibiyet serin: ${rekorAl('kafatopu')}.` : ''}</p></div>`;
    vitrinKur(); kok.querySelectorAll('.kt-serit').forEach((e, i) => { if (kaydi[i] !== undefined) e.scrollLeft = kaydi[i]; else { const s = e.querySelector('[aria-pressed=true]'); if (s) e.scrollLeft = s.offsetLeft - e.offsetLeft - 60; } });
  };
  const oyna = () => {
    vitrinKapat(); mac?.kapat(); sakla(); const kim = [ayar.ben, ayar.rakip]; const s = macKur(kim.map(donanim), SURE); const bot = botKur(1, ZOR[ayar.zor][1]); let bitti = false;
    kok.innerHTML = `<div class="at-sayfa kt-sayfa kt-macta"><div class="oyunust"><button type="button" class="to-geri" data-kadro aria-label="Maçı bırak, kadroya dön"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button></div>${sahaHtml()}<p class="not at-not kt-klavye">Klavyede: oklar gider ve zıplar, boşluk vurur, Shift gücü açar.</p></div>`;
    const tribun = uyeler.filter((u) => !kim.includes(u.id)); const bas = Math.floor(Math.random() * tribun.length); const saha = sahaKur(kok, { kisi: kim.map((id) => ({ ad: kisa(id), avatar: avatarHtml(id, adi(id)) })), yuz: kim.map(kafaAl), seyirci: [...tribun.slice(bas), ...tribun.slice(0, bas)].slice(0, 8).map((u) => kafaAl(u.id)), ben: 0 });
    const dur = dongu(ADIM, (dt) => {
      macAdim(s, [saha.tus(), bot(s, dt)], dt); if (!s.bitti || bitti) return; bitti = true; const k = kazanan(s); const skor = `${s.skor[0]} – ${s.skor[1]}`; let rekor = false; if (k === 0) { seri++; rekor = rekorYaz('kafatopu', seri); } else if (k === 1) seri = 0;
      efekt(k === 0 ? 'kazan' : k === 1 ? 'kaybet' : 'beraber'); const metin = k === 0 ? `${skor}. ${seri > 1 ? `Üst üste ${seri}. galibiyetin${rekor ? ', yeni rekor' : ''}.` : `${esc(kisa(kim[1]))} garajın yolunu tuttu.`}` : k === 1 ? `${skor}. ${esc(kisa(kim[1]))} seni devirdi.` : `${skor}. Uzatmada da gol çıkmadı.`;
      perde(kok, k === 0 ? 'Kazandın!' : k === 1 ? 'Kaybettin' : 'Berabere', metin, k === 0 ? [['sonraki', 'Sıradaki rakip'], ['kadro', 'Kadroya dön']] : [['rovans', 'Rövanş'], ['kadro', 'Kadroya dön']]);
    }, () => saha.ciz(s));
    mac = { kapat() { dur(); saha.kapat(); } };
  };
  kok.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const v = b.dataset;
    if (v.ben) { ayar.ben = v.ben; seri = 0; sakla(); secim(); } else if (v.rakip) { ayar.rakip = v.rakip; sakla(); secim(); } else if (v.zor) { ayar.zor = Number(v.zor); seri = 0; sakla(); secim(); } else if (v.basla !== undefined || v.is === 'rovans') oyna(); else if (v.kadro !== undefined || v.is === 'kadro') secim();
    else if (v.is === 'sonraki') { const l = uyeler.filter((u) => u.id !== ayar.ben); ayar.rakip = l[(l.findIndex((u) => u.id === ayar.rakip) + 1) % l.length].id; oyna(); }
  });
  const geldi = (l) => { if (kapandi) return; uyeler = l?.length > 1 ? l : YEDEK; if (!mac) secim(); };
  secim(); if (onlineMumkun()) uyeleriGetir().then(geldi).catch(() => geldi(null)); else geldi(null);
  const birak = uyeDinle(() => { if (uyeler && !mac) secim(); }); // fotoğraf ve lakaplar sonradan gelebilir
  return () => { kapandi = true; vitrinKapat(); mac?.kapat(); birak(); };
}
