// Garaj — buluşma anketleri: gün ya da kendi sorunu sor, herkes şıkka dokunarak oy versin.
import { onlineMumkun, yaz, sil } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml } from './online.js';
import { coinDinle, coinVerisi, simdi, baglantiHatasi } from './coin.js';
import { EN_COK_SIK, anketler, gunAdi, oyDegistir, oyKaydi, secilebilir, sikTemizle } from './bulusma-mantik.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ZAMAN = { '.sv': 'timestamp' }; const ORNEK = ['Nerede buluşalım?', 'Ne oynayalım?', 'Ne yiyelim?'];
const liste = () => { const d = coinVerisi(); return anketler(d.bulusma, d.anket, d.uyeler, simdi()); };
/** Ana sayfadaki kısa durum. bekler: oyumu vermediğim açık anketin sorusu. */
export function bulusmaDurumu() {
  const u = aktifUye(); const l = liste(); const acik = l.filter((a) => !a.bitti); const ver = u && acik.find((a) => !a.veren.includes(u.id)); if (ver) return { yazi: `${ver.soru} Oyunu bekliyor.`, bekler: ver.soru };
  const karar = l.find((a) => a.karar); if (karar) return { yazi: `${gunAdi(karar.karar)} buluşuyoruz.${karar.not ? ` ${karar.not}` : ''}`, bekler: '' }; const a = acik[0]; if (a) return { yazi: `${a.soru} ${a.veren.length} kişi oy verdi.${a.onde.length === 1 ? ` Önde: ${a.sec[a.onde[0]].ad}.` : ''}`, bekler: '' };
  return { yazi: 'Anket aç, grup oy versin.', bekler: '' };
}
export function bulusmaSayfasi(kok) {
  let kapandi = false; let hata = ''; let mesgul = false; let yeni = false; let tur = 'gun'; let gunler = []; let not = ''; let soru = ''; let siklar = ['', '', '']; let coklu = true; let kopya = ''; let secilen = ''; const acik = new Set();
  const cerceve = (ic) => `<div class="on-sayfa bu-sayfa"><div class="oyunust"><a class="kucuk geri" href="#grup">← Grup</a><h2>Buluşma</h2></div>${ic}</div>`;
  const ad = (u) => esc((coinVerisi().uyeler[u]?.ad ?? u).split(' ')[0]); const adlar = (l) => l.map(ad).join(', '); const hazirMi = () => (tur === 'gun' ? gunler.length >= 2 : soru.trim() && sikTemizle(siklar).length >= 2);
  const dugmeYazi = () => (hazirMi() ? 'Anketi gruba aç' : tur === 'gun' ? 'En az 2 gün seç' : 'Soruyu ve en az 2 şıkkı yaz');
  const gunAlani = (t) => `<div class="bu-takvim">${secilebilir(t).map((g) => `<button data-gun="${g}" aria-pressed="${gunler.includes(g)}" class="${gunler.includes(g) ? 'secili' : ''}" aria-label="${gunAdi(g)}"><small>${gunAdi(g, { weekday: 'short', day: undefined, month: undefined })}</small><b>${Number(g.slice(8))}</b><small>${gunAdi(g, { weekday: undefined, day: undefined, month: 'short' })}</small></button>`).join('')}</div>
    <label for="bu-not">Yer ve saat (istersen)</label><input id="bu-not" maxlength="80" autocomplete="off" placeholder="21.00, bizim garaj" value="${esc(not)}">`;
  const serbestAlani = () => `<label for="bu-soru">Sorun</label><input id="bu-soru" maxlength="100" autocomplete="off" placeholder="Nerede buluşalım?" value="${esc(soru)}"><div class="bu-ornek">${ORNEK.map((o) => `<button class="kucuk" data-ornek="${o}">${o}</button>`).join('')}</div>
    <b>Şıklar</b>${siklar.map((s, i) => `<input data-sik="${i}" maxlength="50" autocomplete="off" aria-label="${i + 1}. şık" placeholder="${i + 1}. şık" value="${esc(s)}">`).join('')}${siklar.length < EN_COK_SIK ? '<button class="kucuk bu-ekle" data-is="ekle">+ Şık ekle</button>' : ''}
    <label class="bu-coklu"><input type="checkbox" id="bu-coklu" ${coklu ? 'checked' : ''}> Birden fazla şık seçilebilsin</label>`;
  const kur = (t, vazgec) => `<section class="kart bu-kur"><h3>Yeni anket</h3><div class="bu-tur" role="group" aria-label="Anket türü"><button data-tur="gun" aria-pressed="${tur === 'gun'}" class="${tur === 'gun' ? 'secili' : ''}">Hangi gün?</button><button data-tur="serbest" aria-pressed="${tur !== 'gun'}" class="${tur !== 'gun' ? 'secili' : ''}">Kendi sorum</button></div>
    ${tur === 'gun' ? gunAlani(t) : serbestAlani()}${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}<button class="ana id-yatir" data-is="ac" ${hazirMi() && !mesgul ? '' : 'disabled'}>${dugmeYazi()}</button>${vazgec ? '<button data-is="vazgec">Vazgeç</button>' : ''}</section>`;
  const yuzler = (l) => `<span class="bu-yuzler" aria-hidden="true">${l.slice(0, 5).map((u) => avatarHtml(u, coinVerisi().uyeler[u]?.ad ?? '?')).join('')}${l.length > 5 ? `<i>+${l.length - 5}</i>` : ''}</span>`;
  function anketHtml(a, u) {
    const en = Math.max(1, a.veren.length); const benim = a.veren.includes(u.id); const yetkili = a.k === u.id || u.yonetici; const anahtar = `${a.yol}/${a.id}`;
    const satir = (i, yazi, oy, { gecti = false, kazandi = false, secili = false } = {}) => `<button class="bu-sik ${secili ? 'secili' : ''} ${kazandi ? 'onde' : ''}" data-anket="${anahtar}" data-oy="${i}" aria-pressed="${secili}" ${a.bitti || gecti ? 'disabled' : ''}><i class="bu-kutu ${a.coklu ? '' : 'tek'}" aria-hidden="true">${secili ? '✓' : ''}</i><span class="bu-ad">${esc(yazi)}${gecti ? ' (geçti)' : ''}</span>${yuzler(oy)}<b>${oy.length}</b><i class="bu-cubuk" aria-hidden="true"><u style="width:${(oy.length / en) * 100}%"></u></i></button>`;
    const bas = a.karar ? `<div class="bu-karar"><span>Buluşuyoruz</span><b>${gunAdi(a.karar)}</b>${a.not ? `<p>${esc(a.not)}</p>` : ''}</div>` : `<h3>${esc(a.soru)}</h3>${a.not ? `<p class="bu-not">${esc(a.not)}</p>` : ''}`;
    return `<section class="kart bu-anket">${bas}<p class="not">${ad(a.k)} sordu. ${a.bitti ? 'Anket bitti.' : a.coklu ? 'Birden fazla seçebilirsin.' : 'Tek şık seç.'}</p>
      <div class="bu-siklar">${a.sec.map((s, i) => satir(i, s.ad, s.oy, { gecti: s.gecti, kazandi: a.karar ? s.gun === a.karar : a.onde.includes(i), secili: s.oy.includes(u.id) })).join('')}${a.gun && (!a.bitti || a.hic.length) ? satir(-1, 'Hiçbirine gelemem', a.hic, { secili: a.hic.includes(u.id) }) : ''}</div>
      <p class="not" role="status">${benim ? 'Oyun kaydedildi. ' : a.bitti ? '' : '<b>Henüz oy vermedin.</b> '}${a.veren.length} kişi oy verdi.</p>
      ${acik.has(anahtar) ? `<div class="bu-kim">${a.sec.map((s) => `<p><b>${esc(s.ad)}:</b> ${s.oy.length ? adlar(s.oy) : 'kimse'}${s.belki.length ? ` (belki ${adlar(s.belki)})` : ''}</p>`).join('')}${a.hic.length ? `<p><b>Hiçbiri:</b> ${adlar(a.hic)}</p>` : ''}${a.vermeyen.length ? `<p><b>Oy vermeyen:</b> ${adlar(a.vermeyen)}</p>` : ''}</div>` : ''}
      ${secilen === anahtar ? `<div class="bu-sec"><b>Hangi gün buluşuyoruz?</b>${a.sec.filter((s) => !s.gecti).map((s) => `<button data-anket="${anahtar}" data-karar="${s.gun}">${s.ad}, ${s.oy.length} oy</button>`).join('')}</div>` : ''}
      <div class="bu-alt"><button class="kucuk" data-anket="${anahtar}" data-is="kim" aria-expanded="${acik.has(anahtar)}">${acik.has(anahtar) ? 'Oyları gizle' : 'Oyları gör'}</button><button class="kucuk" data-anket="${anahtar}" data-is="paylas">${kopya === anahtar ? 'Kopyalandı' : 'Gruba gönder'}</button>${yetkili && !a.bitti ? `<button class="kucuk" data-anket="${anahtar}" data-is="bitir">${a.gun ? (secilen === anahtar ? 'Vazgeç' : 'Günü seç') : 'Anketi bitir'}</button>` : ''}${yetkili ? `<button class="kucuk" data-anket="${anahtar}" data-is="iptal">Sil</button>` : ''}</div></section>`;
  }
  function ciz() {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye(); if (!onlineMumkun()) { kok.innerHTML = cerceve('<section class="kart"><p>Anketler yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kok.innerHTML = cerceve('<section class="kart"><p>Oy vermek için giriş yap.</p><a class="dugme ana" href="#giris" data-giris>Giriş yap</a></section>'); return; } if (d.hata) { kok.innerHTML = cerceve(baglantiHatasi('Anketler açılamadı')); return; } if (!d.hazir) { kok.innerHTML = cerceve('<section class="kart on-bekle"><span class="donen"></span><p>Anketler yükleniyor…</p></section>'); return; }
    if (kok.contains(document.activeElement) && document.activeElement.matches('input:not([type=checkbox])')) return; const l = liste();
    if (yeni || !l.length) { kok.innerHTML = cerceve(kur(simdi(), l.length > 0)); return; }
    kok.innerHTML = cerceve(`${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}${l.map((a) => anketHtml(a, u)).join('')}<button class="ana" data-is="yeni">Yeni anket</button>`);
  }
  const dene = async (f) => { mesgul = true; hata = ''; ciz(); try { await f(); } catch (e) { hata = /permission/i.test(e.message) ? 'Kaydedilmedi. Anket kapanmış olabilir ya da yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : `Kaydedilmedi: ${e.message}`; } mesgul = false; ciz(); };
  kok.addEventListener('input', (e) => { const x = e.target; if (x.id === 'bu-not') not = x.value; if (x.id === 'bu-soru') soru = x.value; if (x.dataset.sik) siklar[x.dataset.sik] = x.value; if (x.id === 'bu-coklu') coklu = x.checked; const b = kok.querySelector('[data-is="ac"]'); if (b) { b.disabled = !hazirMi() || mesgul; b.textContent = dugmeYazi(); } });
  kok.addEventListener('click', async (e) => {
    if (e.target.closest('[data-giris]')) { sessionStorage.setItem('garaj-sonra', '#bulusma'); return; } const x = e.target.closest('button'); if (!x || x.disabled) return; const { gun, is, oy, karar, ornek, anket } = x.dataset; const u = aktifUye(); document.activeElement?.blur?.(); const a = anket && liste().find((y) => `${y.yol}/${y.id}` === anket); if (anket && !a) { ciz(); return; }
    const odak = (s) => kok.querySelector(s)?.focus({ preventScroll: true });
    if (x.dataset.tur) { tur = x.dataset.tur; hata = ''; ciz(); odak(`[data-tur="${tur}"]`); return; } if (ornek) { soru = ornek; ciz(); odak('[data-sik="0"]'); return; }
    if (gun) { gunler = gunler.includes(gun) ? gunler.filter((g) => g !== gun) : gunler.length < 7 ? [...gunler, gun].sort() : gunler; ciz(); odak(`[data-gun="${gun}"]`); return; }
    if (oy !== undefined) { const c = oyKaydi(a, oyDegistir(a, u.id, Number(oy))); const yol = `${anket}/oy/${u.id}`; const is_ = dene(() => (c === null ? sil(yol) : yaz(yol, { c, z: ZAMAN }))); odak(`[data-anket="${anket}"][data-oy="${oy}"]`); await is_; return; }
    if (is === 'ekle') { siklar.push(''); ciz(); odak(`[data-sik="${siklar.length - 1}"]`); return; } if (is === 'yeni') { yeni = true; hata = ''; ciz(); window.scrollTo(0, 0); return; } if (is === 'vazgec') { yeni = false; hata = ''; ciz(); return; }
    if (is === 'ac') { const id = `${Math.floor(simdi() / 1000).toString(36)}${Math.random().toString(36).slice(2, 5)}`; const kayit = tur === 'gun' ? [`bulusma/${id}`, { k: u.id, g: gunler.join(','), z: ZAMAN, ...(not.trim() ? { n: not.trim() } : {}) }] : [`anket/${id}`, { k: u.id, s: soru.trim(), c: sikTemizle(siklar).join('\n'), z: ZAMAN, ...(coklu ? { m: true } : {}) }]; const taslak = [gunler, not, soru, siklar, coklu];
      yeni = false; gunler = []; not = ''; soru = ''; siklar = ['', '', '']; coklu = true; await dene(async () => { try { await yaz(...kayit); } catch (h) { [gunler, not, soru, siklar, coklu] = taslak; yeni = true; throw h; } }); return; }
    if (is === 'kim') { if (!acik.delete(anket)) acik.add(anket); ciz(); odak(`[data-anket="${anket}"][data-is="kim"]`); return; }
    if (karar) { if (confirm(`${gunAdi(karar)} günü kesinleşsin mi? Anket biter, herkes bunu görür.`)) { secilen = ''; await dene(() => yaz(`${anket}/karar`, karar)); } return; }
    if (is === 'bitir') { if (a.gun) { secilen = secilen === anket ? '' : anket; ciz(); } else if (confirm('Anket bitsin mi? Artık oy verilemez.')) await dene(() => yaz(`${anket}/bit`, ZAMAN)); return; }
    if (is === 'iptal') { if (confirm('Anket silinsin mi? Oylar da kaybolur.')) await dene(() => yaz(`${anket}/iptal`, ZAMAN)); return; }
    if (is === 'paylas') { const url = `${location.origin}${location.pathname}#bulusma`; const metin = a.karar ? `${gunAdi(a.karar)} buluşuyoruz!${a.not ? ` ${a.not}` : ''}` : a.bitti ? `${a.soru} ${a.onde.length ? `Sonuç: ${a.onde.map((i) => a.sec[i].ad).join(', ')}` : 'Anket bitti.'}` : `${a.soru} Oyunu ver.`; try { if (navigator.share) await navigator.share({ text: metin, url }); else { await navigator.clipboard.writeText(`${metin} ${url}`); kopya = anket; ciz(); } } catch { /* vazgeçti */ } }
  });
  const k = [coinDinle(ciz), uyeDinle(ciz)]; return () => { kapandi = true; k.forEach((f) => f()); };
}
