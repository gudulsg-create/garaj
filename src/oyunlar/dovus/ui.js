// Garaj Dövüşü — seçim ekranı, bota karşı dövüş ve alıştırma. Yüzler üyelerin profil fotoğraflarından gelir.
import { macKur, adim } from './dovus.js';
import { botKur, botTus } from './bot.js';
import { agirMi, yarimKare } from './agir.js';
import { DERS, dersKur, dersAdim, dersRakip } from './ders.js';
import { ekranKur, secimHtml, varsayilan, ayarAl, ayarYaz, OZEL_AD } from './ekran.js';
import { yuzSec, YUZ_PENCERE } from './yuz.js';
import { YER_AD } from './yerler.js';
import { onHazirla } from './varlik.js';
import { sesAc, cal } from './ses.js';
import { dongu } from '../atari/cizim.js';
import { efekt } from '../../platform/efekt.js';
import { onlineMumkun, uyeleriGetir } from '../../platform/bulut.js';
import { aktifUye, uyeDinle, fotoAl, avatarHtml, lakaplariAl } from '../../platform/online.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const YEDEK = ['Kaptan', 'Kanat', 'Stoper', 'Golcü'].map((ad, i) => ({ id: `yedek-${i}`, ad })); // üye listesi açılmayan yerde
const HAZIR_BEKLE = 6000; const ZOR = [['kolay', 'Kolay'], ['orta', 'Orta'], ['zor', 'Zor']]; const YER = Object.entries(YER_AD); const MOLA = '<h2>Mola</h2><p>Geri çekersen savunursun. Hep savunan rakibi yumruk ve tekmeye birlikte basıp fırlat. Aşağı ile yumruk aparkat, aşağı ile tekme çelme olur. Güç çubuğu vurdukça ve vuruş yedikçe dolar.</p><button type="button" class="ana" data-gd="devam">Devam et</button><button type="button" data-gd="kadro">Dövüşü bitir</button>';

export function baslat(kok) {
  let uyeler = null; let kapandi = false; let mac = null; let ayar = ayarAl(aktifUye()?.id); let pencere = false;
  const adi = (id) => lakaplariAl()[id] || uyeler?.find((x) => x.id === id)?.ad || '?'; const kisa = (id) => adi(id).split(' ')[0]; const sakla = () => ayarYaz(ayar);
  const duzelt = () => { const var2 = (id) => uyeler.some((u) => u.id === id); if (!var2(ayar.ben)) { ayar.ben = var2(aktifUye()?.id) ? aktifUye().id : uyeler[0].id; } if (!var2(ayar.rakip) || ayar.rakip === ayar.ben) ayar.rakip = uyeler.find((u) => u.id !== ayar.ben).id; };
  const kartlar = (tur) => uyeler.map(({ id }) => `<button type="button" class="kt-uye" data-${tur}="${esc(id)}" aria-pressed="${ayar[tur] === id}"${tur === 'rakip' && id === ayar.ben ? ' disabled' : ''}>${avatarHtml(id, adi(id))}<b>${esc(kisa(id))}</b>${tur === 'rakip' ? `<small>${OZEL_AD[varsayilan(id).tip]}</small>` : ''}</button>`).join('');
  const secim = () => {
    mac?.kapat(); mac = null; if (pencere) return; onHazirla(ayar.arena); const kaydi = [...kok.querySelectorAll('.kt-serit')].map((e) => e.scrollLeft); const ust = '<div class="oyunust"><a class="kucuk geri" href="#oyunlar">← Oyunlar</a><h2>Garaj Dövüşü</h2></div>';
    if (!uyeler) { kok.innerHTML = `<div class="at-sayfa kt-sayfa">${ust}<p class="not">Üyeler geliyor…</p></div>`; return; } duzelt(); const yuzDugme = (id, ad) => (fotoAl(id) ? `<button type="button" class="kucuk" data-yuz="${esc(id)}">${ad}</button>` : '');
    kok.innerHTML = `<div class="at-sayfa kt-sayfa">${ust}
      ${onlineMumkun() ? '<button type="button" class="kl-birlikte ana" data-online-kur="dovus">Arkadaşınla karşılıklı dövüş</button>' : ''}
      <section class="kart kt-secim"><h3>Dövüşçün</h3><div class="kt-serit" role="group" aria-label="Dövüşçün">${kartlar('ben')}</div>
      ${secimHtml(ayar)}
      <h3>Rakibin</h3><div class="kt-serit" role="group" aria-label="Rakibin">${kartlar('rakip')}</div>
      <div class="eylem">${yuzDugme(ayar.ben, 'Yüzünü ayarla')}${yuzDugme(ayar.rakip, 'Rakibin yüzünü ayarla')}</div>
      <h3>Dövüş yeri</h3><div class="kl-parkur gd-iki" role="group" aria-label="Dövüş yeri">${YER.map(([id, ad]) => `<button type="button" data-yer="${id}" aria-pressed="${ayar.arena === id}"><i style="background-image:url(dovus/yer-${id}.webp)"></i><b>${ad}</b></button>`).join('')}</div>
      <h3>Botun gücü</h3><div class="kl-parkur" role="group" aria-label="Botun gücü">${ZOR.map(([id, ad]) => `<button type="button" data-zor="${id}" aria-pressed="${ayar.zor === id}"><b>${ad}</b></button>`).join('')}</div>
      <button type="button" class="ana kt-basla" data-basla>Bota karşı dövüş</button><button type="button" data-ders>Nasıl oynanır? Alıştırma</button></section>
      <p class="not at-not">Yüzler profil fotoğraflarından gelir. İki raundu alan kazanır; üçüncü raund da berabereyse maç berabere biter. Karakter modelleri: <a href="dovus/LISANS.txt" target="_blank" rel="noopener">Microsoft Rocketbox (MIT)</a>.</p>${YUZ_PENCERE}</div>`;
    kok.querySelectorAll('.kt-serit').forEach((e, i) => { if (kaydi[i] !== undefined) e.scrollLeft = kaydi[i]; else { const s = e.querySelector('[aria-pressed=true]'); if (s) e.scrollLeft = s.offsetLeft - e.offsetLeft - 60; } });
  };
  const oyna = (dersli) => {
    mac?.kapat(); sakla(); sesAc(); const kim = [ayar.ben, ayar.rakip]; const r = varsayilan(ayar.rakip); const tip = [ayar.tip, r.tip]; const kisi = kim.map((id, i) => ({ ad: kisa(id), foto: fotoAl(id), renk: i ? r.renk : ayar.renk, yuz: ayar.yuz[id] }));
    let s; let bot; let ders; let durdu; let bitti; let ozet; let yarim = false; let bekle = performance.now() + HAZIR_BEKLE;
    const kur = (d) => { s = macKur(tip); bot = botKur(ayar.zor, Date.now()); ders = d ? dersKur() : null; if (d) s.ft = 90; durdu = false; bitti = false; ozet = [0, 0]; V.panel(''); V.ders(''); V.sifirla(s); if (d) dersYaz(); };
    const dersYaz = (tamam) => V.ders(ders ? `<button type="button" data-gd="dersgec">Geç</button><b>${tamam ? 'Tamam!' : `${ders.no + 1} / ${DERS.length}`}</b><span>${esc(DERS[ders.no].yazi)}</span>` : '', tamam);
    const V = ekranKur(kok, { kisi, arena: ayar.arena, ben: 0, is: (ad) => {
      if (ad === 'dur') { if (bitti) return; durdu = !durdu; V.panel(durdu ? MOLA : ''); } else if (ad === 'devam') { durdu = false; V.panel(''); } else if (ad === 'kadro') secim(); else if (ad === 'rovans' || ad === 'dersgec') kur(false);
      else if (ad === 'sonraki') { const l = uyeler.filter((u) => u.id !== ayar.ben); ayar.rakip = l[(l.findIndex((u) => u.id === ayar.rakip) + 1) % l.length].id; oyna(false); }
    } });
    if (!V.var) { V.kapat(); mac = null; kok.innerHTML = '<div class="at-sayfa kt-sayfa"><p>Bu telefon 3B çizimi açamadı.</p><a class="dugme" href="#oyunlar">← Oyunlar</a></div>'; return; }
    kur(dersli);
    const dur = dongu(1 / 60, () => {
      if (durdu) return; if (bitti) { s.k++; s.o.forEach((f) => { f.t++; }); V.ilerle(s, true); return; }
      if (bekle) { if (!V.hazir() && performance.now() < bekle) { V.haber('Dövüş yeri hazırlanıyor'); return; } bekle = 0; V.haber(''); } // modeller dövüşün ortasında yüklenip takılmasın
      if (!ders && agirMi(s) && (yarim = !yarim)) { V.ilerle(yarimKare(s)); return; } // nakavt ağır çekim
      adim(s, V.tus(), ders ? dersRakip(ders, s) : botTus(bot, s, 1)); V.olaylar(s.olay, s); for (const o of s.olay) if (o.ad === 'vurdu') ozet[o.i]++;
      if (ders && s.faz === 'dovus') { const d = dersAdim(ders, s); if (d === 'tamam') { cal('dolu'); dersYaz(true); } else if (d === 'gecti') dersYaz(); else if (d === 'bitti') { ders = null; durdu = true; V.ders(''); V.panel('<h2>Hazırsın!</h2><p>Temel hareketlerin hepsini yaptın.</p><button type="button" class="ana" data-gd="rovans">Dövüşe çık</button><button type="button" data-gd="kadro">Seçime dön</button>'); return; } }
      const m = s.olay.find((o) => o.ad === 'macbitti'); if (m) { bitti = true; if (m.kazanan < 0) efekt('beraber'); else cal(m.kazanan ? 'maglup' : 'galip'); V.panel(`<h2>${m.kazanan < 0 ? 'Berabere' : m.kazanan ? `${esc(kisi[1].ad)} kazandı` : 'Kazandın!'}</h2><p>Raund ${s.o[0].galip}–${s.o[1].galip}, vuruş ${ozet[0]}–${ozet[1]}</p>${m.kazanan ? '<button type="button" class="ana" data-gd="rovans">Rövanş</button>' : '<button type="button" class="ana" data-gd="sonraki">Sıradaki rakip</button><button type="button" data-gd="rovans">Rövanş</button>'}<button type="button" data-gd="kadro">Seçime dön</button>`, 'sonuc'); }
      V.ilerle(s, bitti, !!ders);
    }, () => V.ciz());
    const gizli = () => { if (document.hidden && !bitti && !durdu) { durdu = true; V.panel(MOLA); } }; document.addEventListener('visibilitychange', gizli);
    mac = { kapat() { dur(); document.removeEventListener('visibilitychange', gizli); V.kapat(); } };
  };
  const tikla = async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled || mac) return; const v = b.dataset;
    if (v.yuz) { const f = fotoAl(v.yuz); if (!f) return; pencere = true; const y = await yuzSec(f, ayar.yuz[v.yuz]); pencere = false; if (y) { ayar.yuz = { ...ayar.yuz, [v.yuz]: y }; sakla(); } if (!kapandi) secim(); return; }
    if (v.basla !== undefined) { oyna(false); return; } if (v.ders !== undefined) { oyna(true); return; }
    if (v.ben) ayar.ben = v.ben; else if (v.rakip) ayar.rakip = v.rakip; else if (v.zor) ayar.zor = v.zor; else if (v.yer) ayar.arena = v.yer; else if (v.tip) ayar.tip = v.tip; else if (v.renk) ayar.renk = Number(v.renk); else return; sakla(); secim();
  };
  kok.addEventListener('click', tikla);
  const geldi = (l) => { if (kapandi) return; uyeler = l?.length > 1 ? l : YEDEK; if (!mac) secim(); };
  secim(); if (onlineMumkun()) uyeleriGetir().then(geldi).catch(() => geldi(null)); else geldi(null);
  const birak = uyeDinle(() => { if (uyeler && !mac) secim(); }); // fotoğraf ve lakaplar sonradan gelebilir
  return () => { kapandi = true; mac?.kapat(); birak(); kok.removeEventListener('click', tikla); };
}
