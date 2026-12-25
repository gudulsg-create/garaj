// Garaj Online — Kafa Topu. Maçı soldaki oyuncunun telefonu yürütür, özetini saniyede ~14 kez yazar; sağdaki tuşlarını yollar ve kendi hareketini beklemeden görür.
// Herkes yalnız kendi yerine yazar: oylar/{kod}/m{no}/{üye}.
import { dinle, yaz, guncelle, sil } from './bulut.js';
import { sonucKaydet } from './sonuc-kayit.js';
import { kafaTopuKaydi } from './siralama-mantik.js';
import { macKur, macAdim, kazanan, gucBul, yetenekBul, donanim, paketle, ac, ADIM, GUCLER, YETENEKLER } from '../oyunlar/kafatopu/kafatopu.js';
import { SURELER, HAZIRLIK, baglilar, sonrakiIkili, yeniMac, koptuMu, ilerlet } from '../oyunlar/kafatopu/mac.js';
import { sahaHtml, sahaKur } from '../oyunlar/kafatopu/ekran.js';
import { yonetenKim, galibiyet } from '../oyunlar/atari/kacak-yaris.js';
import { dongu, kafaKur } from '../oyunlar/atari/cizim.js';
import { efekt } from './efekt.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ZAMAN = { '.sv': 'timestamp' }; const OZET = 70; const NABIZ = 900;
const baslatMac = async (kod, oda, sure) => { const mac = yeniMac(oda, sure, ZAMAN); if (!mac) throw new Error('En az 2 kişi gerekli.'); await sil(`oylar/${kod}`).catch(() => {}); await guncelle(`odalar/${kod}`, { durum: 'oyun', ayar: { sure: mac.sure }, mac }); };

export function kafaLobiAyarlari(oda, kurucu) {
  const uygun = baglilar(oda).length >= 2; const sure = Number(oda.ayar?.sure ?? 90); if (!kurucu) return `<p class="not">Kurucu süreyi seçip maçı başlatacak.${uygun ? '' : ' En az 2 kişi gerekli.'}</p>`;
  return `<section class="kart"><h3>Maç süresi</h3><div class="kl-parkur" role="group" aria-label="Maç süresi">${SURELER.map((x) => `<button type="button" data-ktsure="${x}" aria-pressed="${x === sure}"><b>${x}</b><small>saniye</small></button>`).join('')}</div>
    <p class="not">Kazanan sahada kalır, sıradaki karşısına çıkar. Bekleyenler tribünden izler.</p><button id="kt-basla" class="ana"${uygun ? '' : ' disabled'}>${uygun ? 'Maçı başlat' : 'En az 2 kişi gerekli'}</button></section>`;
}
export function kafaLobiOlaylari(kok, kod, oda, uye, hataGoster) {
  kok.querySelectorAll('[data-ktsure]').forEach((b) => b.addEventListener('click', () => yaz(`odalar/${kod}/ayar`, { sure: Number(b.dataset.ktsure) }).catch((e) => hataGoster(e.message))));
  kok.querySelector('#kt-basla')?.addEventListener('click', async (e) => { e.currentTarget.disabled = true; try { await baslatMac(kod, oda, oda.ayar?.sure ?? 90); } catch (err) { hataGoster(err.message); } });
}

export function kafaOyunu(kok, kod, uye, avatar, foto = () => null) {
  let oda = null; let M = null; let kapandi = false; let fark = 0; let mesgul = false; let O = null; let kucuk = false; const birak = [];
  dinle('.info/serverTimeOffset', (v) => { fark = v ?? 0; }, () => {}).then((k) => (kapandi ? k() : birak.push(k))).catch(() => {});
  const simdi = () => Date.now() + fark; const odada = (id) => !!oda?.oyuncular?.[id]; const adi = (id) => M?.ad?.[id] ?? oda?.oyuncular?.[id]?.ad ?? '?'; const kafa = (id) => kafaKur(() => adi(id), () => foto(id));
  const galipYaz = (no, kim) => yaz(`odalar/${kod}/galip/g${no}`, kim);

  /** Tek maçın ekranı ve ağı. */
  const kur = () => {
    O?.kapat(); M = oda.mac; const no = M.no; const kim = [M.ikili.a, M.ikili.b]; const ben = kim.indexOf(uye.id); const yurutur = ben === 0; const yol = `oylar/${kod}/m${no}`; const sahip = () => M;
    kok.innerHTML = `<div class="at-sayfa kt-sayfa kt-macta ${kucuk ? 'kt-kucuk' : ''}"><button type="button" class="kt-boy" data-ktboy>${kucuk ? 'Tam ekran' : 'Küçült'}</button>${ben < 0 ? '<p class="not at-not">Tribündesin. Sıra sana gelince sahaya çıkarsın.</p>' : ''}${sahaHtml(ben >= 0)}<section class="kart kt-sonuc" hidden></section></div>`;
    const saha = sahaKur(kok, { kisi: kim.map((id) => ({ ad: adi(id).split(' ')[0], avatar: avatar(id, adi(id)) })), yuz: kim.map(kafa), seyirci: Object.keys(oda.oyuncular).filter((id) => !kim.includes(id)).slice(0, 8).map(kafa), ben });
    let s = macKur(kim.map(donanim), M.sure); let kayit = {}; let hazir = false; let kes = null; let bitti = false; let sonYaz = 0; let yolda = 0; let sonSay = ''; let n = 0; let sonG = -1; let islenen = 0; const gecmis = []; const kayma = { top: [0, 0], o: [[0, 0], [0, 0]] }; let sonuc = ''; let yazildi = false; let sesli = false; let ozetT = 0;
    const kaydir = (yeni) => { const f = (k, a, b) => { k[0] += a.x - b.x; k[1] += a.y - b.y; if (Math.hypot(...k) > 130) { k[0] = 0; k[1] = 0; } }; f(kayma.top, s.top, yeni.top); s.o.forEach((p, i) => f(kayma.o[i], p, yeni.o[i])); s = yeni; };
    dinle(yol, (v) => {
      if (bitti && kapandi) return; kayit = v ?? {}; const a = kayit[kim[0]]; const ilk = !hazir; hazir = true;
      if (yurutur) { if (ilk && a?.s) { const e = ac(a.s); if (e) s = e; } return; } // sayfasını yenileyen maçı kaldığı yerden yürütür
      if (ilk && ben === 1) { n = kayit[uye.id]?.n ?? 0; } if (!a?.s || a.t === ozetT) return; ozetT = a.t; islenen = a.n ?? 0; while (gecmis.length > 1 && gecmis[1].n <= islenen) gecmis.shift(); const yeni = ilerlet(a.s, a.t, simdi(), { gecmis, islenen, ben: ben === 1 ? 1 : -1 }); if (yeni) kaydir(yeni);
    }, () => {}).then((k) => { if (O !== bu) k(); else kes = k; }).catch(() => {});
    const gonder = (v) => { sonYaz = Date.now(); yolda++; yaz(`${yol}/${uye.id}`, v).catch(() => { sonSay = ''; sonG = -1; }).finally(() => { yolda--; }); };
    const ozetGonder = () => { const d = Date.now(); const olay = `${JSON.stringify(s.say)}${s.faz}`; if (d - sonYaz < (olay !== sonSay ? 30 : OZET) || yolda > 5) return; sonSay = olay; gonder({ s: paketle(s), n: kayit[kim[1]]?.n ?? 0, t: Math.round(simdi()) }); };
    const tusGonder = () => { const g = saha.tus(); const d = Date.now(); if (g === sonG && d - sonYaz < NABIZ) return; if (g !== sonG) { n++; gecmis.push({ n, t: simdi(), g }); if (gecmis.length > 60) gecmis.shift(); } sonG = g; gonder({ g, n, t: Math.round(simdi()) }); };
    const basladi = () => typeof sahip().z === 'number' && simdi() >= M.z + HAZIRLIK;
    const dur = dongu(ADIM, (dt) => {
      if (!hazir || !basladi() || oda.galip?.[`g${no}`]) return; if (yurutur) { macAdim(s, [saha.tus(), kayit[kim[1]]?.g ?? 0], dt); return; }
      if (!ozetT || simdi() - ozetT > 700) return; const tus = s.o.map((p) => p.once); if (ben === 1) tus[1] = saha.tus(); if (s.faz !== 'bitti') macAdim(s, tus, dt); // haber kesilirse bekle
    }, () => {
      const e = Math.exp(-0.2); for (const k of [kayma.top, ...kayma.o]) { k[0] *= e; k[1] *= e; } const goster = yurutur ? s : { ...s, top: { ...s.top, x: s.top.x + kayma.top[0], y: s.top.y + kayma.top[1] }, o: s.o.map((p, i) => ({ ...p, x: p.x + kayma.o[i][0], y: p.y + kayma.o[i][1] })) }; saha.ciz(goster);
      const g = oda.galip?.[`g${no}`]; if (hazir && basladi() && !g) {
        if (yurutur) ozetGonder(); else if (ben === 1) tusGonder();
        const karsi = kim[1 - ben]; if (!yazildi && ben >= 0) { const koptu = koptuMu(M, kayit[karsi]?.t, simdi(), odada(karsi)); if ((yurutur && s.bitti) || koptu) { yazildi = true; const k = kazanan(s); if (yurutur) gonder({ s: paketle(s), n: 0, t: Math.round(simdi()) }); galipYaz(no, koptu && !s.bitti ? uye.id : k < 0 ? 'berabere' : kim[k]).catch(() => { yazildi = false; }); } }
        else if (ben < 0 && !yazildi && yonetenKim(oda) === uye.id && kim.every((id) => koptuMu(M, kayit[id]?.t, simdi(), odada(id)))) { yazildi = true; galipYaz(no, 'berabere').catch(() => { yazildi = false; }); }
      }
      if (hazir && g && yonetenKim(oda) === uye.id) sonucKaydet(`${kod}-${M.z}`, () => kafaTopuKaydi(kim, g, (ac(kayit[kim[0]]?.s ?? '') ?? s).skor, uye.id));
      sonucCiz(g);
    });
    const sonucCiz = (g) => {
      const p = kok.querySelector('.at-perde'); const t = kok.querySelector('.kt-sonuc'); let h = ''; let tablo = '';
      if (!g && ozetT && !yurutur && simdi() - ozetT > 1500 && !s.bitti) h = '<h3>Bağlantı bekleniyor</h3><p>Birkaç saniye içinde dönmezse maç biter.</p>';
      if (g) {
        const son = ac(kayit[kim[0]]?.s ?? '') ?? s; const skor = `${son.skor[0]} – ${son.skor[1]}`; const ayrildi = kim.includes(g) && (!son.bitti || kim[kazanan(son)] !== g); const yon = yonetenKim(oda) === uye.id; const ikili = sonrakiIkili(oda);
        if (!sesli) { sesli = true; if (ben >= 0) efekt(g === uye.id ? 'kazan' : g === 'berabere' ? 'beraber' : 'kaybet'); }
        h = `<h3>${g === 'berabere' ? 'Berabere' : g === uye.id ? 'Kazandın!' : `${esc(adi(g))} kazandı`}</h3><p>${ayrildi ? 'Rakibi maçtan ayrıldı.' : skor}</p>${ikili ? `<p>Sıradaki maç: <b>${ikili.map((id) => esc(adi(id).split(' ')[0])).join(' – ')}</b></p>` : '<p>Rakip bekleniyor.</p>'}${yon ? `<button type="button" class="ana" data-kt="sonraki"${mesgul || !ikili ? ' disabled' : ''}>${ikili ? 'Sıradaki maç' : 'Rakip bekleniyor'}</button><button type="button" data-kt="lobi">Lobiye dön</button>` : '<p>Kurucu maçı başlatacak.</p>'}`;
        const l = Object.entries(oda.oyuncular).map(([id, x]) => ({ id, ad: x.ad, g: galibiyet(oda.galip, id) })).sort((a, b) => b.g - a.g); tablo = `<h3>Bu odada galibiyet</h3><ol class="id-tablo kt-sira">${l.map((x) => `<li${x.id === uye.id ? ' class="ben"' : ''}>${avatar(x.id, x.ad)}<span class="id-kim">${esc(x.ad)}<small class="not"> ${GUCLER[gucBul(x.id)].ad}, ${YETENEKLER[yetenekBul(x.id)].ad}</small></span><b>${x.g}</b></li>`).join('')}</ol>`;
      }
      if (h + tablo === sonuc) return; sonuc = h + tablo; p.hidden = !h; p.innerHTML = h ? `<div>${h}</div>` : ''; t.hidden = !tablo; t.innerHTML = tablo;
    };
    const bu = { kapat() { bitti = true; dur(); saha.kapat(); kes?.(); } }; O = bu;
  };
  const tikla = async (e) => { const boy = e.target.closest('[data-ktboy]'); if (boy) { kucuk = !kucuk; kok.querySelector('.kt-macta')?.classList.toggle('kt-kucuk', kucuk); boy.textContent = kucuk ? 'Tam ekran' : 'Küçült'; return; } const b = e.target.closest('[data-kt]'); if (!b || mesgul) return; mesgul = true; try { if (b.dataset.kt === 'sonraki') await baslatMac(kod, oda, M.sure); else await guncelle(`odalar/${kod}`, { durum: 'lobi' }); } catch { /* düğme yeniden açılır */ } mesgul = false; }; kok.addEventListener('click', tikla);
  return {
    guncelle(o) { oda = o; if (o.mac?.ikili && typeof o.mac.z === 'number') { if (o.mac.no !== M?.no) kur(); else M = o.mac; } },
    cikar: async () => {},
    kapat() { kapandi = true; O?.kapat(); O = null; birak.forEach((k) => k()); kok.removeEventListener('click', tikla); },
  };
}
