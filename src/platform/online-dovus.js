// Garaj Online — Garaj Dövüşü. İki telefon aynı kuralları yürütür, birbirine yalnız tuşları yollar (oyunlar/dovus/ag.js, dovus-bag.js).
// Soldaki, izleyenler için kesinleşen tuşları oylar/{kod}/i{no}/{üye} altına yazar.
import { dinle, oku, yaz, guncelle, sil } from './bulut.js';
import { OZELLER } from '../oyunlar/dovus/dovus.js';
import { agKur, izleyiciKur, SURUM, GECIKME } from '../oyunlar/dovus/ag.js';
import { ekranKur, secimHtml, ayarAl, ayarYaz, RENKLER } from '../oyunlar/dovus/ekran.js';
import { yuzAyari } from '../oyunlar/dovus/yuz.js';
import { YERLER, YER_AD } from '../oyunlar/dovus/yerler.js';
import { onHazirla } from '../oyunlar/dovus/varlik.js';
import { hatKur } from './dovus-bag.js';
import { HAZIRLIK, baglilar, sonrakiIkili, yeniMac } from '../oyunlar/kafatopu/mac.js';
import { yonetenKim, galibiyet } from '../oyunlar/atari/kacak-yaris.js';
import { dongu } from '../oyunlar/atari/cizim.js';
import { efekt } from './efekt.js';
import { sonucKaydet } from './sonuc-kayit.js';
import { dovusKaydi } from './siralama-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ZAMAN = { '.sv': 'timestamp' }; const KOPUK = 9000; const RAUND_BEKLE = 6000; const HAZIR_BEKLE = 6000;
const baslatMac = async (kod, oda) => { const mac = yeniMac(oda, 90, ZAMAN); if (!mac) throw new Error('En az 2 kişi gerekli.'); mac.yer = YERLER.includes(oda.ayar?.yer) ? oda.ayar.yer : 'bulusma'; await sil(`oylar/${kod}`).catch(() => {}); await guncelle(`odalar/${kod}`, { durum: 'oyun', mac }); };
/** Karşıdan gelen dövüşçü bilgisi; bozuksa güvenli değerler. */
const dovuscu = (h) => ({ tip: OZELLER.includes(h?.tip) ? h.tip : 'penalti', renk: RENKLER.includes(h?.renk) ? h.renk : RENKLER[1], yuz: yuzAyari(h?.yuz), v: h?.v });

export function dovusLobiAyarlari(oda, kurucu, uye) {
  const uygun = baglilar(oda).length >= 2; const yer = YERLER.includes(oda.ayar?.yer) ? oda.ayar.yer : YERLER[0]; const secim = `<section class="kart kt-secim" data-dovus-secim>${secimHtml(ayarAl(uye.id))}</section>`;
  if (!kurucu) return `${secim}<p class="not">Kurucu dövüşü başlatacak.${uygun ? '' : ' En az 2 kişi gerekli.'}</p>`;
  return `${secim}<section class="kart"><h3>Dövüş yeri</h3><div class="kl-parkur gd-iki" role="group" aria-label="Dövüş yeri">${Object.entries(YER_AD).map(([id, ad]) => `<button type="button" data-gdyer="${id}" aria-pressed="${id === yer}"><i style="background-image:url(dovus/yer-${id}.webp)"></i><b>${ad}</b></button>`).join('')}</div>
    <p class="not">İki raundu alan kazanır. Kazanan kalır, sıradaki karşısına çıkar, bekleyenler izler.</p><button id="gd-basla" class="ana"${uygun ? '' : ' disabled'}>${uygun ? 'Dövüşü başlat' : 'En az 2 kişi gerekli'}</button></section>`;
}
export function dovusLobiOlaylari(kok, kod, oda, uye, hataGoster) {
  onHazirla(oda.ayar?.yer); const kutu = kok.querySelector('[data-dovus-secim]'); kutu?.addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset; if (!v?.tip && !v?.renk) return; const a = ayarAl(uye.id); if (v.tip) a.tip = v.tip; else a.renk = Number(v.renk); ayarYaz(a); kutu.innerHTML = secimHtml(a); });
  kok.querySelectorAll('[data-gdyer]').forEach((b) => b.addEventListener('click', () => yaz(`odalar/${kod}/ayar`, { yer: b.dataset.gdyer }).catch((e) => hataGoster(e.message))));
  kok.querySelector('#gd-basla')?.addEventListener('click', async (e) => { e.currentTarget.disabled = true; try { await baslatMac(kod, oda); } catch (err) { hataGoster(err.message); } });
}

export function dovusOyunu(kok, kod, uye, avatar, foto = () => null) {
  let oda = null; let M = null; let kapandi = false; let fark = 0; let bagli = true; let mesgul = false; let O = null; let menu = false; const birak = [];
  for (const [yol, f] of [['.info/serverTimeOffset', (v) => { fark = v ?? 0; }], ['.info/connected', (v) => { bagli = v !== false; }]]) dinle(yol, f, () => {}).then((k) => (kapandi ? k() : birak.push(k))).catch(() => {});
  const simdi = () => Date.now() + fark; const adi = (id) => M?.ad?.[id] ?? oda?.oyuncular?.[id]?.ad ?? '?'; const kisa = (id) => adi(id).split(' ')[0];

  /** Tek maç: oynayan ya da izleyen. */
  const kur = () => {
    O?.kapat(); M = oda.mac; menu = false; const no = M.no; const kim = [M.ikili.a, M.ikili.b]; const ben = kim.indexOf(uye.id); const karsi = kim[1 - ben]; const yol = `oylar/${kod}/m${no}`; const izYol = `oylar/${kod}/i${no}`; const hazir = [null, null]; const oturum = Math.random().toString(36).slice(2, 10);
    let V = null; let A = null; let hat = null; let iz = null; let dur = null; let bitti = false; let son = null; let bekle = Date.now(); let iste = false; let yazildi = false; let sesli = false; let kesik = false; let kayitNo = 0; let kayitBitti = false; let artik = 0; let onar = 0; let surum = false; let galipZ = 0; let sirada = false; let hazirZ = 0; let kurulan = true; const keser = [];
    kok.innerHTML = `<p class="not">${ben < 0 ? `${esc(kisa(kim[0]))} ile ${esc(kisa(kim[1]))} dövüşüyor, bağlanılıyor…` : 'Rakibin bekleniyor…'}</p>`;
    const galipYaz = (k) => { if (yazildi || !bagli) return; yazildi = true; yaz(`odalar/${kod}/galip/g${no}`, k).catch(() => { yazildi = false; }); };
    const sahneAc = () => {
      if (V || bitti || !hazir[0] || !hazir[1]) return; V = ekranKur(kok, { kisi: kim.map((id, i) => ({ ad: kisa(id), foto: foto(id), renk: hazir[i].renk, yuz: hazir[i].yuz })), arena: M.yer, ben, is }); const tip = hazir.map((h) => h.tip);
      if (ben < 0) { iz = izleyiciKur(tip); dinle(`${izYol}/${kim[0]}`, (v) => { for (;;) { const r = v?.[`k${kayitNo}`]; if (!r) break; iz.ekle(r); kayitNo++; } }, () => {}).then((k) => (bitti ? k() : keser.push(k))).catch(() => {}); V.sifirla(iz.s); return; }
      A = agKur(tip, ben); if (hazir[1 - ben].v !== SURUM) surum = true; V.sifirla(A.s);
    };
    const is = (ad) => { if (ad === 'dur') menu = !menu; else if (ad === 'devam') menu = false; else if (ad === 'cik') location.hash = '#online'; else if (ad === 'sonraki' || ad === 'lobi') tikla(ad); };
    const paket = () => { if (!A) return { k: 0 }; const p = A.paket(); if (iste) p.iste = 1; if (son) { p.d = son; son = null; } return p; };
    const al = (p) => {
      if (!A) return; if (p.iste && !(iste && ben === 0)) { if (!iste) son = A.durum(); } else if (p.iste && iste) iste = false; // ikisi de yenilediyse baştan başlanır
      if (iste) { if (p.d && A.yukle(p.d)) { iste = false; V.sifirla(A.s); } else if (ben === 1 && !p.iste && !p.d && p.b === GECIKME) iste = false; else return; } A.al(p); if (A.ayristi && ben === 1 && onar < 5) { onar++; iste = true; }
    };
    if (ben >= 0) {
      const a = ayarAl(uye.id); const h = { tip: a.tip, renk: a.renk, yuz: yuzAyari(a.yuz[uye.id]), v: SURUM, o: oturum };
      oku(`${yol}/${uye.id}/h`).catch(() => null).then((eski) => {
        if (bitti) return; if (eski) { h.tip = dovuscu(eski).tip; h.renk = dovuscu(eski).renk; iste = true; } hazir[ben] = dovuscu(h);
        hat = hatKur({ yol, ben: uye.id, karsi, kuran: ben === 0, ilk: h, al, tanit: (x) => { if (!hazir[1 - ben]) hazir[1 - ben] = dovuscu(x); sahneAc(); } }); sahneAc();
      });
    } else dinle(yol, (v) => { kim.forEach((id, i) => { if (v?.[id]?.h && !hazir[i]) hazir[i] = dovuscu(v[id].h); }); sahneAc(); }, () => {}).then((k) => (bitti ? k() : keser.push(k))).catch(() => {});
    const gorunur = () => { if (!document.hidden) { bekle = Date.now(); hat?.sifirla(); } }; document.addEventListener('visibilitychange', gorunur);
    const basladi = () => simdi() >= M.z + HAZIRLIK; const galip = () => oda.galip?.[`g${no}`];

    dur = dongu(1 / 60, () => {
      if (ben < 0) { if (iz) { if (iz.kalan) V.olaylar(iz.ilerle(), iz.s); V.ilerle(iz.s, iz.s.faz === 'mac'); } return; }
      if (!A || !basladi() || surum) return; kesik = false;
      if (kurulan) { hazirZ ||= Date.now(); if (!V.hazir() && Date.now() - hazirZ < HAZIR_BEKLE) { hat.gonder(paket); return; } kurulan = false; } // modeller dövüşün ortasında yüklenip dondurmasın; paket gider, rakip bekler
      if (!iste && !A.beklesinMi()) { const t = menu || galip() ? 0 : V.tus(); if (A.ilerlet(t)) { V.olaylar(A.olaylar().filter((o) => o.ad !== 'macbitti'), A.s); V.ilerle(A.s, A.s.faz === 'mac'); } else kesik = true; }
      if (!galip() || artik++ < 300) hat.gonder(paket); // sonuçtan sonra 5 saniye daha: karşı taraf da son kareyi görsün
      for (const o of A.kesinler()) if (o.ad === 'macbitti' && ben === 0) galipYaz(kim[o.kazanan]); if (ben === 0 && !kayitBitti) { kayitBitti = A.onayli.s.faz === 'mac'; const k = A.kayitAl(kayitBitti ? 1 : 60); if (k) { yaz(`${izYol}/${uye.id}/k${kayitNo}`, k).catch(() => {}); kayitNo++; } }
    }, () => { V?.ciz(); denetle(); sonucCiz(); });

    /** Sonuç Sıralama'ya: iki dövüşçü de yazar, sunucuda ilki kalır. Son raund kesinleşene kadar kısa süre beklenir; ekrandan çıkarken (hemen) beklenmez. */
    const kaydet = (hemen = false) => {
      const g = galip(); if (sirada || !g || !A || surum || !A.onayli.s.k) return; galipZ ||= Date.now(); const s = A.onayli.s; if (s.faz !== 'mac' && !hemen && Date.now() - galipZ < RAUND_BEKLE) return;
      sirada = true; const x = dovusKaydi(kim, g, s.o.map((f) => f.galip), uye.id); if (x) sonucKaydet(`${kod}-${M.z}`, () => x);
    };
    const denetle = () => {
      if (galip()) { kaydet(); return; } const d = Date.now(); if (ben >= 0) {
        if (surum) { if (ben === 0) galipYaz('berabere'); return; } const s = A?.onayli.s; if (s?.faz === 'mac' && s.ft > 180) { galipYaz(kim[s.kazanan]); return; } // soldaki yazamadıysa
        const sustu = d - Math.max(hat?.haber ?? 0, bekle); if (basladi() && (sustu > KOPUK || (sustu > 1500 && !oda.oyuncular?.[karsi]))) galipYaz(uye.id);
      } else if (yonetenKim(oda) === uye.id && basladi() && d - bekle > KOPUK * 2 && kim.every((id) => !oda.oyuncular?.[id]?.cevrimici)) galipYaz('berabere');
    };
    const sonucCiz = () => {
      const g = galip(); if (!V) { if (g) { const h = sonucHtml(g); if (kok.dataset.gd !== h) { kok.dataset.gd = h; kok.innerHTML = `<section class="kart kt-secim">${h}</section>`; } } return; }
      const suren = ben < 0 ? iz?.s : A?.s; const oynuyor = suren && suren.faz !== 'mac' && (ben >= 0 ? false : iz.kalan > 0);
      if (g && !oynuyor) { if (!sesli) { sesli = true; if (ben >= 0) { efekt(g === uye.id ? 'kazan' : g === 'berabere' ? 'beraber' : 'kaybet'); V.cal(g === uye.id ? 'galip' : 'maglup'); } } V.haber(''); V.panel(sonucHtml(g), 'sonuc'); return; }
      V.panel(menu ? `<h2>Menü</h2><p>Dövüş durmuyor, rakibin bekliyor.</p><button type="button" class="ana" data-gd="devam">Dövüşe dön</button><button type="button" data-gd="cik">Dövüşten çık</button>` : '');
      const sus = ben >= 0 && basladi() ? Date.now() - Math.max(hat?.haber ?? 0, bekle) : 0; V.haber(ben < 0 ? (iz.gelen ? (iz.kalan ? 'İzliyorsun' : '') : 'Dövüş başlıyor') : !bagli ? 'İnternetin koptu, yeniden bağlanıyor' : iste ? 'Dövüşe geri dönüyorsun' : kurulan && hazirZ ? 'Dövüş yeri hazırlanıyor' : kesik && sus > 700 ? 'Rakibin bağlantısı bekleniyor' : '');
    };
    const sonucHtml = (g) => {
      const s = ben < 0 ? iz?.s : A?.onayli.s; const oynandi = s?.faz === 'mac'; const ikili = sonrakiIkili(oda); const yon = yonetenKim(oda) === uye.id; const l = Object.entries(oda.oyuncular).map(([id, x]) => ({ id, ad: x.ad, g: galibiyet(oda.galip, id) })).sort((a, b) => b.g - a.g);
      return `<h2>${g === 'berabere' ? 'Berabere' : g === uye.id ? 'Kazandın!' : `${esc(kisa(g))} kazandı`}</h2><p>${surum ? 'Telefonlardan birinde Garaj eski. İkiniz de sayfayı yenileyin.' : oynandi ? `Raund ${s.o[0].galip}–${s.o[1].galip}` : kim.includes(g) ? 'Rakibi dövüşten ayrıldı.' : ''}</p>
        <ol class="id-tablo kt-sira">${l.map((x) => `<li${x.id === uye.id ? ' class="ben"' : ''}>${avatar(x.id, x.ad)}<span class="id-kim">${esc(x.ad)}</span><b>${x.g}</b></li>`).join('')}</ol>
        ${yon ? `<button type="button" class="ana" data-gd="sonraki"${mesgul || !ikili ? ' disabled' : ''}>${ikili ? `Sıradaki: ${ikili.map((id) => esc(oda.oyuncular[id].ad.split(' ')[0])).join(' – ')}` : 'Rakip bekleniyor'}</button><button type="button" data-gd="lobi">Lobiye dön</button>` : '<p>Kurucu sıradaki dövüşü başlatacak.</p>'}<button type="button" data-gd="cik">Odadan ayrıl</button>`;
    };
    O = { kapat() { kaydet(true); bitti = true; dur?.(); document.removeEventListener('visibilitychange', gorunur); hat?.kapat(); keser.forEach((k) => k()); V?.kapat(); delete kok.dataset.gd; }, is, get ag() { return A; }, get hat() { return hat; } };
  };
  const tikla = async (ad) => { if (mesgul) return; mesgul = true; try { if (ad === 'sonraki') await baslatMac(kod, oda); else await guncelle(`odalar/${kod}`, { durum: 'lobi' }); } catch { /* düğme yeniden açılır */ } mesgul = false; };
  const dis = (e) => { const b = e.target.closest('[data-gd]'); if (b && !b.disabled && !b.closest('.gd')) O?.is(b.dataset.gd); }; kok.addEventListener('click', dis); // sahne açılmadan biten maçın düğmeleri
  return {
    guncelle(o) { oda = o; if (o.mac?.ikili && typeof o.mac.z === 'number') { if (o.mac.no !== M?.no) kur(); else M = o.mac; } }, get mac() { return O; },
    cikar: async () => {},
    kapat() { kapandi = true; O?.kapat(); O = null; birak.forEach((k) => k()); kok.removeEventListener('click', dis); },
  };
}
