// Garaj — buluşma oylaması sayfası: gün öner, herkes işaretlesin, en uygun günü seç.
import { onlineMumkun, yaz } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { coinDinle, coinVerisi, simdi, baglantiHatasi } from './coin.js';
import { OY, aktifBulusma, bulusmaOzeti, gunAdi, gunKodu, secilebilir } from './bulusma-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ZAMAN = { '.sv': 'timestamp' };
/** Ana sayfadaki kısa durum. */
export function bulusmaDurumu() {
  const d = coinVerisi(); const u = aktifUye(); const b = aktifBulusma(d.bulusma, simdi()); if (!b) return { yazi: 'Gün öner, herkes uygun olduğu günü işaretlesin.', bekler: false }; if (b.karar) return { yazi: `${gunAdi(b.karar)} buluşuyoruz.${b.n ? ` ${b.n}` : ''}`, bekler: false };
  const o = bulusmaOzeti(b, d.uyeler); const ver = u && !o.veren.includes(u.id); return { yazi: ver ? 'Hangi gün gelebilirsin? Henüz işaretlemedin.' : `${o.veren.length} kişi işaretledi.${o.eniyi.length ? ` Önde: ${gunAdi(o.eniyi[0], { month: undefined, day: undefined })}.` : ''}`, bekler: !!ver };
}
export function bulusmaSayfasi(kok) {
  let kapandi = false; let hata = ''; let mesgul = false; let sec = []; let not = ''; let oyum = null; let oyId = null; let yeni = false; let kopya = '';
  const cerceve = (ic) => `<div class="on-sayfa bu-sayfa"><div class="oyunust"><a class="kucuk geri" href="#">← Garaj</a><h2>Buluşma</h2></div>${ic}</div>`;
  const ad = (u) => esc((coinVerisi().uyeler[u]?.ad ?? u).split(' ')[0]); const adlar = (l) => l.map(ad).join(', ');
  const kur = (t) => `<section class="kart bu-kur"><h3>Hangi günler olabilir?</h3><p class="not">En az 2, en çok 7 gün seç. Grup bunların içinden işaretler.</p>
    <div class="bu-takvim">${secilebilir(t).map((g) => `<button data-gun="${g}" aria-pressed="${sec.includes(g)}" class="${sec.includes(g) ? 'secili' : ''}" aria-label="${gunAdi(g)}"><small>${gunAdi(g, { weekday: 'short', day: undefined, month: undefined })}</small><b>${Number(g.slice(8))}</b><small>${gunAdi(g, { weekday: undefined, day: undefined, month: 'short' })}</small></button>`).join('')}</div>
    <label for="bu-not">Yer ve saat (istersen)</label><input id="bu-not" maxlength="80" autocomplete="off" placeholder="21.00, bizim garaj" value="${esc(not)}">${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}
    <button class="ana id-yatir" data-is="ac" ${sec.length >= 2 && !mesgul ? '' : 'disabled'}>${sec.length >= 2 ? `${sec.length} günü gruba sor` : 'En az 2 gün seç'}</button></section>`;
  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Buluşma oylaması yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('<section class="kart"><p>Oylamaya katılmak için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; } if (d.hata) { kok.innerHTML = cerceve(baglantiHatasi('Oylama açılamadı')); return; } if (!d.hazir) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Oylama yükleniyor…</p></section>'); return; }
    const t = simdi(); const b = aktifBulusma(d.bulusma, t); if (document.activeElement?.id === 'bu-not' && !b) return; if (!b || yeni) { kok.innerHTML = cerceve(kur(t) + (b ? '<button data-is="vazgec">Vazgeç</button>' : '')); return; }
    const o = bulusmaOzeti(b, d.uyeler); const benim = b.oy?.[u.id]?.c?.split(','); if (oyId !== b.id) { oyId = b.id; oyum = null; } const isaret = oyum ?? benim ?? []; const yetkili = b.k === u.id || u.yonetici; const tamam = o.gunler.every((_, i) => isaret[i]); const degisti = oyum && oyum.join() !== (benim ?? []).join(); const say = Object.keys(d.uyeler).length;
    if (b.karar) { const s = o.gunler.find((x) => x.gun === b.karar) ?? { e: [], b: [], h: [] }; kok.innerHTML = cerceve(`<section class="bu-karar"><span>Buluşuyoruz</span><b>${gunAdi(b.karar)}</b>${b.n ? `<p>${esc(b.n)}</p>` : ''}</section><section class="kart bu-kim">${s.e.length ? `<p><b>Geliyor (${s.e.length}):</b> ${adlar(s.e)}</p>` : ''}${s.b.length ? `<p><b>Belki (${s.b.length}):</b> ${adlar(s.b)}</p>` : ''}${s.h.length ? `<p><b>Gelemiyor (${s.h.length}):</b> ${adlar(s.h)}</p>` : ''}${o.vermeyen.length ? `<p class="not">İşaretlemeyen: ${adlar(o.vermeyen)}</p>` : ''}</section><button data-is="paylas">${kopya || 'Gruba gönder'}</button>${yetkili ? '<button data-is="yeni">Yeni buluşma sor</button>' : ''}`); return; }
    kok.innerHTML = cerceve(`<p class="bu-soru"><b>${ad(b.k)}</b> soruyor: hangi gün gelebilirsin?${b.n ? ` <span>${esc(b.n)}</span>` : ''}</p>
      <section class="kart bu-gunler">${o.gunler.map((s, i) => { const gecti = s.gun < gunKodu(t); return `<div class="bu-gun ${o.eniyi.includes(s.gun) ? 'onde' : ''}"><div class="bu-bas"><b>${gunAdi(s.gun)}</b><span>${gecti ? 'Geçti' : o.eniyi.includes(s.gun) ? `Önde, ${s.e.length} kişi gelir` : `${s.e.length} kişi gelir`}</span></div><i class="bu-cubuk" aria-hidden="true"><u style="width:${(s.e.length / say) * 100}%"></u><u class="belki" style="width:${(s.b.length / say) * 100}%"></u></i>
        <div class="bu-oy" role="group" aria-label="${gunAdi(s.gun)}">${Object.entries(OY).map(([k, l]) => `<button class="kucuk ${k} ${isaret[i] === k ? 'secili' : ''}" aria-pressed="${isaret[i] === k}" data-i="${i}" data-oy="${k}" ${gecti ? 'disabled' : ''}>${l}</button>`).join('')}</div>${s.e.length || s.b.length ? `<p class="not">${[s.e.length ? `Gelir: ${adlar(s.e)}` : '', s.b.length ? `Belki: ${adlar(s.b)}` : ''].filter(Boolean).join('. ')}.</p>` : ''}${yetkili && !gecti ? `<button class="kucuk bu-kesin" data-karar="${s.gun}">Bu günü seç</button>` : ''}</div>`; }).join('')}</section>
      ${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}<button class="ana id-yatir" data-is="gonder" ${tamam && (degisti || !benim) && !mesgul ? '' : 'disabled'}>${benim && !degisti ? 'İşaretlerin kaydedildi' : tamam ? 'Kaydet' : 'Her gün için birini seç'}</button>
      <section class="kart bu-kim"><p><b>${o.veren.length} kişi işaretledi.</b>${o.vermeyen.length ? ` Beklenenler: ${adlar(o.vermeyen)}.` : ' Herkes tamam.'}</p></section><button data-is="paylas">${kopya || 'Gruba hatırlat'}</button>${yetkili ? '<button class="bu-iptal" data-is="iptal">Oylamayı iptal et</button>' : ''}`);
  }
  const dene = async (f) => { mesgul = true; hata = ''; ciz(); try { await f(); } catch (e) { hata = /permission/i.test(e.message) ? 'Kaydedilmedi. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : `Kaydedilmedi: ${e.message}`; } mesgul = false; ciz(); };
  kok.addEventListener('input', (e) => { if (e.target.id === 'bu-not') not = e.target.value; });
  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', '#bulusma'); return; } const x = e.target.closest('button'); if (!x || x.disabled) return; const { gun, is, i, oy, karar } = x.dataset; const u = aktifUye(); const b = aktifBulusma(coinVerisi().bulusma, simdi()); document.activeElement?.blur?.();
    if (gun) { sec = sec.includes(gun) ? sec.filter((g) => g !== gun) : sec.length < 7 ? [...sec, gun].sort() : sec; ciz(); kok.querySelector(`[data-gun="${gun}"]`)?.focus({ preventScroll: true }); return; }
    if (oy) { const n = b.g.split(',').length; const eski = oyum ?? b.oy?.[u.id]?.c?.split(',') ?? []; oyum = Array.from({ length: n }, (_, k) => (k === Number(i) ? oy : eski[k] ?? '')); b.g.split(',').forEach((g, k) => { if (g < gunKodu(simdi()) && !oyum[k]) oyum[k] = 'h'; }); ciz(); kok.querySelector(`[data-i="${i}"][data-oy="${oy}"]`)?.focus({ preventScroll: true }); return; }
    if (is === 'ac') await dene(async () => { await yaz(`bulusma/${Math.floor(simdi() / 1000).toString(36)}${Math.random().toString(36).slice(2, 5)}`, { k: u.id, g: sec.join(','), z: ZAMAN, ...(not.trim() ? { n: not.trim() } : {}) }); yeni = false; sec = []; not = ''; });
    if (is === 'gonder') { const c = oyum.join(','); await dene(async () => { await yaz(`bulusma/${b.id}/oy/${u.id}`, { c, z: ZAMAN }); oyum = null; }); }
    if (karar && confirm(`${gunAdi(karar)} günü kesinleşsin mi? Herkes bunu görecek.`)) await dene(() => yaz(`bulusma/${b.id}/karar`, karar));
    if (is === 'iptal' && confirm('Oylama iptal edilsin mi? İşaretler silinir.')) await dene(() => yaz(`bulusma/${b.id}/iptal`, ZAMAN));
    if (is === 'yeni') { yeni = true; ciz(); } if (is === 'vazgec') { yeni = false; ciz(); }
    if (is === 'paylas') { const url = `${location.origin}${location.pathname}#bulusma`; const metin = b.karar ? `${gunAdi(b.karar)} buluşuyoruz!${b.n ? ` ${b.n}` : ''}` : 'Hangi gün buluşalım? Uygun olduğun günleri işaretle.'; try { if (navigator.share) await navigator.share({ text: metin, url }); else { await navigator.clipboard.writeText(`${metin} ${url}`); kopya = 'Link kopyalandı'; ciz(); } } catch { /* vazgeçti */ } }
  });
  const k = [coinDinle(ciz), uyeDinle(ciz)]; return () => { kapandi = true; k.forEach((f) => f()); };
}
