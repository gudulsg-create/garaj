// Garaj — kasaya karşı oyun ekranları: slot, rulet, blackjack.
import { kasaSesi, masaSesi } from './kasa-sesi.js';
import { onlineMumkun, yaz } from './bulut.js';
import { aktifUye, uyeDinle } from './online.js';
import { coinDinle, coinVerisi, kullanilabilir, simdi, onayBekle, onayla, baglantiHatasi } from './coin.js';
import { gunNo } from './coin-mantik.js';
import { tehlikeMesaji, tehlikeHtml } from './tehlike.js';
import { SEMBOLLER, IKILI, CARK, KIRMIZI, RULET_ADI, KASA_BAHIS, GUNLUK_OYUN, kartAdi, kartRenk, elDegeri, ayrilir, kasaSonucu } from '../masa/kasa-mantik.js';

const sayi = (n) => Math.round(n).toLocaleString('tr-TR'); const ZAMAN = { '.sv': 'timestamp' };
const bekle = (ms) => new Promise((r) => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? Math.min(ms, 150) : ms));
const kayitlar = (u) => coinVerisi().defter.kasa[u] ?? {};
export const kalanOyun = (u) => { const g = gunNo(simdi()); return Math.max(0, GUNLUK_OYUN - Object.values(kayitlar(u)).filter((k) => gunNo(k.z) === g).length); };

const S = { // slot simgeleri
  lastik: '<circle cx="32" cy="32" r="25" fill="#141210"/><circle cx="32" cy="32" r="13" fill="#d8d2c0"/><circle cx="32" cy="32" r="4.5" fill="#141210"/><path d="M32 7v8M32 49v8M7 32h8M49 32h8M14 14l6 6M44 44l6 6M50 14l-6 6M20 44l-6 6" stroke="#6b6250" stroke-width="3.5"/>',
  anahtar: '<path d="M45 8a14 14 0 0 0-17 18L9 45a7 7 0 0 0 10 10l19-19A14 14 0 0 0 56 19l-9 8-8-2-2-8z" fill="#4c83b6" stroke="#141210" stroke-width="3.5" stroke-linejoin="round"/>',
  buji: '<path d="M27 5h10v9H27z" fill="#d8d2c0"/><path d="M24 14h16v18H24z" fill="#fffaf0"/><path d="M19 32h26v9H19z" fill="#c98a12"/><path d="M25 41h14v13H25z" fill="#a9a290"/><path d="M32 54v5h8" fill="none"/>',
  direksiyon: '<circle cx="32" cy="32" r="22" fill="none" stroke="#141210" stroke-width="10"/><circle cx="32" cy="32" r="22" fill="none" stroke="#e5352b" stroke-width="4.5"/><circle cx="32" cy="32" r="7" fill="#e5352b"/><path d="M11 29h15M38 29h15M32 39v14" stroke-width="6"/>',
  kupa: '<path d="M18 9h28v14c0 10-6 17-14 17s-14-7-14-17z" fill="#ffd23f"/><path d="M18 14H8c0 10 4 15 12 16M46 14h10c0 10-4 15-12 16" fill="none"/><path d="M28 40h8v8h-8z" fill="#ffd23f"/><path d="M20 48h24v8H20z" fill="#141210"/>',
};
const ad = { lastik: 'Lastik', anahtar: 'Anahtar', buji: 'Buji', direksiyon: 'Direksiyon', kupa: 'Kupa' };
const sembol = (k) => `<svg class="ks-sembol" viewBox="0 0 64 64" role="img" aria-label="${ad[k]}"><g stroke="#141210" stroke-width="3" stroke-linejoin="round">${S[k]}</g></svg>`;
const RENK = ['♠', '♥', '♦', '♣'];
const kartHtml = (k) => `<span class="ks-kart ${[1, 2].includes(kartRenk(k)) ? 'kirmizi' : ''}" role="img" aria-label="${['maça', 'kupa', 'karo', 'sinek'][kartRenk(k)]} ${kartAdi(k)}"><b>${kartAdi(k)}</b><i>${RENK[kartRenk(k)]}︎</i></span>`;
export const KASA_SIMGE = {
  irtifa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffc54f" stroke="#232742" stroke-linejoin="round" d="M22 2Q23 3 20 7L16 11L19 20L17 22L12 14L7 18L7 21L5 22L3 18L1 16L2 14L5 15L9 10L2 5L4 3L13 6L17 3Q20 1 22 2Z"/></svg>',
  slot: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#141210" stroke-width="3" stroke-linejoin="round">${S.kupa}</g></svg>`,
  rulet: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#141210"/><circle cx="32" cy="32" r="20" fill="none" stroke="#e5352b" stroke-width="9" stroke-dasharray="7.85 7.85"/><circle cx="32" cy="32" r="11" fill="#ffd23f" stroke="#141210" stroke-width="3"/><circle cx="46" cy="18" r="4" fill="#fffaf0"/></svg>',
  blackjack: '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#141210" stroke-width="3"><rect x="10" y="14" width="28" height="40" rx="5" fill="#fffaf0" transform="rotate(-10 24 34)"/><rect x="26" y="10" width="28" height="40" rx="5" fill="#fffaf0" transform="rotate(8 40 30)"/></g><path d="M41 20c5 6 9 8 9 13a5 5 0 0 1-8 3l2 6h-6l2-6a5 5 0 0 1-8-3c0-5 4-7 9-13z" fill="#e5352b"/></svg>',
};

/** Ortak iskelet: sayfa bir kez kurulur, parçalar güncellenir. */
function iskelet(kok, baslik, govde, guncelle) {
  let kapandi = false; let kuruldu = false;
  const ust = `<div class="oyunust"><a class="kucuk geri" href="#salon">← Salon</a><h2>${baslik}</h2></div>`; const kutu = (ic) => { kuruldu = false; kok.innerHTML = `<div class="on-sayfa ks-sayfa">${ust}${ic}</div>`; };
  const ciz = () => {
    if (kapandi) return; const d = coinVerisi(); const u = aktifUye();
    if (!onlineMumkun()) { kutu('<section class="kart"><p>Bu oyun yalnızca Garaj sitesinde çalışır.</p></section>'); return; }
    if (!u) { kutu('<section class="kart"><p>Coinlerin profiline bağlı.</p><a class="dugme ana" href="#giris">Giriş yap</a></section>'); return; }
    if (d.hata || d.kasaHata) { kutu(baglantiHatasi('Oyun açılamadı')); return; }
    if (!d.hazir) { kutu('<section class="kart on-bekle"><span class="donen"></span><p>Coinler sayılıyor…</p></section>'); return; }
    if (!kuruldu) { kutu(`<div data-tehlike></div>${govde}<p class="not" data-hak></p>`); kuruldu = true; }
    const hak = kalanOyun(u.id); kok.querySelector('[data-hak]').textContent = `Bugün ${hak} oyun hakkın kaldı (günde ${GUNLUK_OYUN}). Sonucu sunucu saati belirler, kimse önceden bilemez. Gerçek para yoktur, coin paraya çevrilmez.`;
    const th = tehlikeHtml(tehlikeMesaji({ hak, elde: kullanilabilir(u.id), enAz: KASA_BAHIS[0] })); const $t = kok.querySelector('[data-tehlike]'); if ($t.dataset.son !== th) { $t.innerHTML = th; $t.dataset.son = th; }
    guncelle(u, { elde: kullanilabilir(u.id), hak });
  };
  const k1 = coinDinle(ciz); const k2 = uyeDinle(ciz);
  return { ciz, $: (s) => kok.querySelector(s), kapat: () => { kapandi = true; k1(); k2(); } };
}
const yeniId = () => `${Math.floor(simdi()).toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const bahisHtml = (secili, elde, kilit) => KASA_BAHIS.map((n) => `<button class="kucuk ${secili === n ? 'secili' : ''}" data-bahis="${n}" aria-pressed="${secili === n}" ${n > elde || kilit ? 'disabled' : ''}>${n}</button>`).join('');
const hataMetni = (e) => (/permission/i.test(e.message) ? 'Oynanamadı. Yöneticinin veritabanı kurallarını güncellemesi gerekiyor.' : 'Oynanamadı, bağlantını kontrol et.');
const yazdir = (el, html, sinif = '') => { el.innerHTML = html; el.className = `ks-sonuc ${sinif}`; };
let bahis = 50;

// ---------- Slot ----------
export function slotSayfasi(kok) {
  let donuyor = false; let makara = ['kupa', 'kupa', 'kupa'];
  const sayfa = iskelet(kok, 'Slot', `<section class="ks-makine"><div class="ks-makaralar" data-m></div><p class="ks-sonuc" data-s aria-live="polite">Bahsini seç, çevir.</p></section>
    <div class="sl-secenek bes5" data-b role="group" aria-label="Bahis"></div><button class="ana id-yatir" data-is="cevir">Çevir</button>
    <details class="kart ks-odeme"><summary>Ne kaç kat kazandırır?</summary><ul>${[...SEMBOLLER].reverse().map(([k, , o]) => `<li><span>${sembol(k).repeat(3)}</span><b>${o} kat</b></li>`).join('')}${Object.entries(IKILI).reverse().map(([k, o]) => `<li><span>${sembol(k).repeat(2)}</span><b>${o === 1 ? 'Bahsin geri gelir' : `${o} kat`}</b></li>`).join('')}</ul></details>`, (u, { elde, hak }) => {
    sayfa_('[data-b]').innerHTML = bahisHtml(bahis, elde, donuyor); const b = sayfa_('[data-is]'); b.disabled = donuyor || bahis > elde || !hak; b.textContent = !hak ? 'Bugünlük hakkın bitti' : bahis > elde ? 'Coinin yetmiyor' : `${bahis} coinle çevir`;
    if (!sayfa_('[data-m]').children.length) makaraCiz();
  });
  function sayfa_(s) { return kok.querySelector(s); }
  function makaraCiz(donen = -1) { sayfa_('[data-m]').innerHTML = makara.map((k, i) => `<div class="ks-makara ${donen >= 0 && i >= donen ? 'doner' : ''}">${donen >= 0 && i >= donen ? SEMBOLLER.map(([x]) => sembol(x)).join('') + sembol('lastik') : sembol(k)}</div>`).join(''); }
  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled || donuyor) return;
    if (b.dataset.bahis) { bahis = Number(b.dataset.bahis); sayfa.ciz(); return; }
    if (b.dataset.is !== 'cevir') return;
    const u = aktifUye(); const id = yeniId(); donuyor = true; onayBekle(id); sayfa.ciz(); makaraCiz(0); yazdir(sayfa_('[data-s]'), 'Dönüyor…');
    try {
      await Promise.all([yaz(`kasa/${u.id}/${id}`, { o: 'slot', b: bahis, z: ZAMAN }), bekle(700)]);
      const m = await sonuc(u.id, id);
      for (let i = 1; i <= 3; i++) { makara = [...m.makara.slice(0, i), ...makara.slice(i)]; if (kok.isConnected && sayfa_('[data-m]')) makaraCiz(i === 3 ? -1 : i); await bekle(i === 3 ? 0 : 450); }
      onayla(id); kasaSesi('slot/' + id, m.odeme > m.bahis); if (sayfa_('[data-s]')) yazdir(sayfa_('[data-s]'), m.odeme > m.bahis ? `<b>+${sayi(m.odeme)}</b> coin kazandın!` : m.odeme ? 'Bahsin geri geldi.' : 'Bu sefer olmadı.', m.odeme > m.bahis ? 'kazandi' : '');
    } catch (err) { onayla(id); if (sayfa_('[data-m]')) { makaraCiz(); yazdir(sayfa_('[data-s]'), hataMetni(err), 'kotu'); } }
    donuyor = false; sayfa.ciz();
  });
  return sayfa.kapat;
}
/** Sunucunun onayladığı kaydı okuyup sonucunu hesaplar (bakiye ancak gösterim bitince güncellenir). */
async function sonuc(u, id) {
  for (let i = 0; i < 60; i++) { const k = coinVerisi().kasa[u]?.[id]; if (k) return kasaSonucu(u, id, k); await new Promise((r) => setTimeout(r, 50)); }
  throw new Error('kayıt gelmedi');
}

// ---------- Rulet ----------
const renk = (n) => (n === 0 ? 'yesil' : KIRMIZI.has(n) ? 'kirmizi' : 'siyah');
const DIL = 360 / 37;
const carkSvg = () => { const p = (r, a) => [100 + r * Math.sin(a * Math.PI / 180), 100 - r * Math.cos(a * Math.PI / 180)].map((x) => x.toFixed(2)).join(' ');
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><g data-cark><circle cx="100" cy="100" r="98" fill="#6b4a1c"/>${CARK.map((n, i) => { const a = i * DIL; return `<path class="d-${renk(n)}" d="M${p(92, a - DIL / 2)}A92 92 0 0 1 ${p(92, a + DIL / 2)}L${p(58, a + DIL / 2)}A58 58 0 0 0 ${p(58, a - DIL / 2)}z"/><text x="100" y="20" transform="rotate(${a.toFixed(2)} 100 100)">${n}</text>`; }).join('')}<circle cx="100" cy="100" r="58" fill="#b9802c"/><circle cx="100" cy="100" r="20" fill="#ffd23f" stroke="#141210" stroke-width="4"/><path d="M100 58v84M58 100h84" stroke="#141210" stroke-width="4"/></g><path d="M100 2l9-2h-18z M91 0h18l-9 16z" fill="#fffaf0" stroke="#141210" stroke-width="1.5"/></svg>`; };
export function ruletSayfasi(kok) {
  let donuyor = false; let pul = 10; let s = {}; let aci = 0; let gecen = null; const $ = (x) => kok.querySelector(x);
  const toplam = () => Object.values(s).reduce((a, b) => a + b, 0);
  const alan = (k, l, sinif = '') => `<button data-sec="${k}" class="${sinif}">${l}<em hidden></em></button>`;
  const sayfa = iskelet(kok, 'Rulet', `<div class="ks-cark">${carkSvg()}</div><p class="ks-sonuc" data-s aria-live="polite">Çipini seç, masaya dokun.</p>
    <div class="ks-son" data-son></div>
    <div class="sl-secenek bes5" data-b role="group" aria-label="Çip değeri"></div>
    <div class="ks-masa"><div class="sifir">${alan('n0', '0', 'yesil')}</div><div class="sayilar">${Array.from({ length: 36 }, (_, i) => alan(`n${i + 1}`, i + 1, renk(i + 1))).join('')}</div>
      <div class="uclu">${['d1', 'd2', 'd3'].map((k) => alan(k, RULET_ADI[k])).join('')}</div><div class="uclu">${alan('kir', 'Kırmızı', 'kirmizi')}${alan('tek', 'Tek')}${alan('alt', '1–18')}${alan('siy', 'Siyah', 'siyah')}${alan('cif', 'Çift')}${alan('ust', '19–36')}</div></div>
    <div class="ms-dugme"><button class="ana id-yatir" data-is="cevir">Çevir</button><button data-is="temizle">Temizle</button><button data-is="tekrar">Aynısını koy</button></div>
    <p class="not">Tek sayı 36 kat, 12'li grup 3 kat, kırmızı/siyah, tek/çift ve yarılar 2 kat öder (bahsin dahil). 0 gelirse yalnız 0'a konan kazanır.</p>`, (u, { elde, hak }) => {
    const t = toplam(); $('[data-b]').innerHTML = bahisHtml(pul, elde - t, donuyor);
    kok.querySelectorAll('[data-sec]').forEach((b) => { const v = s[b.dataset.sec]; const e = b.querySelector('em'); e.hidden = !v; e.textContent = v ?? ''; b.disabled = donuyor; });
    const c = $('[data-is=cevir]'); c.disabled = donuyor || !t || t > elde || !hak; c.textContent = !hak ? 'Bugünlük hakkın bitti' : t ? `${sayi(t)} coinle çevir` : 'Çevir'; $('[data-is=temizle]').disabled = donuyor || !t; $('[data-is=tekrar]').disabled = donuyor || !gecen || !!t || Object.values(gecen).reduce((a, b) => a + b, 0) > elde;
    $('[data-son]').innerHTML = Object.values(kayitlar(u.id)).filter((k) => k.o === 'rulet').sort((a, b) => b.z - a.z).slice(0, 10).map((k) => `<span class="${renk(k.sayi)}">${k.sayi}</span>`).join('');
  });
  kok.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled || donuyor) return; const u = aktifUye(); const x = b.dataset;
    if (x.bahis) { pul = Number(x.bahis); sayfa.ciz(); return; }
    if (x.sec) { const v = (s[x.sec] ?? 0) + pul; if (toplam() + pul > kullanilabilir(u.id)) yazdir($('[data-s]'), 'Coinin yetmiyor.', 'kotu'); else if (v > 500) yazdir($('[data-s]'), 'Bir yere en çok 500 coin konur.', 'kotu'); else { s[x.sec] = v; yazdir($('[data-s]'), `${x.sec[0] === 'n' ? x.sec.slice(1) : RULET_ADI[x.sec]}: ${sayi(v)} coin`); } sayfa.ciz(); return; }
    if (x.is === 'temizle') { s = {}; sayfa.ciz(); return; } if (x.is === 'tekrar') { s = { ...gecen }; sayfa.ciz(); return; }
    if (x.is !== 'cevir') return;
    const id = yeniId(); donuyor = true; onayBekle(id); sayfa.ciz(); yazdir($('[data-s]'), 'Çark dönüyor…'); $('.ks-cark').scrollIntoView({ block: 'center', behavior: 'smooth' });
    try {
      await yaz(`kasa/${u.id}/${id}`, { o: 'rulet', s, z: ZAMAN }); const r = await sonuc(u.id, id);
      const hedef = -CARK.indexOf(r.sayi) * DIL; aci = hedef - 360 * 5 + Math.floor(aci / 360) * 360; const c = $('[data-cark]'); if (c) c.style.transform = `rotate(${aci}deg)`; await bekle(4200);
      gecen = s; s = {}; onayla(id); kasaSesi('rulet/' + id, r.odeme > r.bahis); const a = { yesil: 'yeşil', kirmizi: 'kırmızı', siyah: 'siyah' }[renk(r.sayi)]; if ($('[data-s]')) yazdir($('[data-s]'), `<b>${r.sayi}</b> ${a}. ${r.odeme > r.bahis ? `+${sayi(r.odeme)} coin aldın!` : r.odeme ? `${sayi(r.odeme)} coin geri geldi.` : 'Bu sefer olmadı.'}`, r.odeme > r.bahis ? 'kazandi' : '');
    } catch (err) { onayla(id); if ($('[data-s]')) yazdir($('[data-s]'), hataMetni(err), 'kotu'); }
    donuyor = false; sayfa.ciz();
  });
  return sayfa.kapat;
}

// ---------- Blackjack ----------
const BJ = { blackjack: 'Blackjack!', kazandin: 'Kazandın!', kasapatladi: 'Kasa 21’i geçti, kazandın!', berabere: 'Berabere, bahsin geri geldi.', kasa: 'Kasa kazandı.', patladin: '21’i geçtin.' };
const elSonucu = (kat, el) => (elDegeri(el) > 21 ? '21’i geçti' : kat === 2 ? 'Kazandı' : kat === 1 ? 'Berabere' : 'Kaybetti');
const ayriOzet = (k) => (k.odeme > k.bahis ? 'Kazandın!' : k.odeme === k.bahis ? 'Başa baş, bahsin geri geldi.' : k.odeme ? `Bir elden ${sayi(k.odeme)} coin geri geldi.` : 'Kasa kazandı.');
export function bjSayfasi(kok) {
  let mesgul = false; let hata = ''; let gosterilen = null; const $ = (x) => kok.querySelector(x);
  const sayfa = iskelet(kok, 'Blackjack', '<section class="ks-bj"><p>Kasa <b data-kt></b></p><div class="ks-el" data-k></div><p class="ks-sonuc" data-s aria-live="polite"></p><div class="ks-el" data-e></div><p>Sen <b data-et></b></p></section><div data-alt></div><p class="not">21’e en yakın el kazanır. Kazanan bahsinin 2 katını, ilk iki kartta 21 yapan 2,5 katını alır. Kasa 17’de durur. İlk iki kartın aynıysa (10, J, Q, K aynı sayılır) elini ikiye ayırabilirsin.</p>', (u, { elde, hak }) => {
    const l = Object.entries(kayitlar(u.id)).filter(([, k]) => k.o === 'bj').sort((a, b) => b[1].z - a[1].z); const acik = l.find(([, k]) => !k.bitti); const [id, k] = acik ?? (gosterilen ? l.find(([i]) => i === gosterilen) ?? [] : []);
    const el = k?.el; const bos = '<span class="ks-kart bos"></span>';
    $('[data-k]').innerHTML = el ? el.kasa.map(kartHtml).join('') + (el.kasa.length === 1 ? bos : '') : bos + bos; $('[data-e]').classList.toggle('ayri', !!el?.ayri); $('[data-e]').innerHTML = el?.ayri ? el.eller.map((e, i) => `<div class="ks-yari ${el.aktif === i ? 'sirada' : ''}"><p>${i + 1}. el <b>${elDegeri(e)}</b>${k.bitti ? ` <span>${elSonucu(el.katlar[i], e)}</span>` : ''}</p><div class="ks-el">${e.map(kartHtml).join('')}</div></div>`).join('') : el ? el.ben.map(kartHtml).join('') : bos + bos;
    $('[data-kt]').textContent = el ? elDegeri(el.kasa) : ''; $('[data-et]').textContent = el && !el.ayri ? elDegeri(el.ben) : '';
    const kazandi = k?.bitti && k.odeme > k.bahis; kasaSesi('bj/' + id, kazandi && !mesgul && !hata && gosterilen === id); yazdir($('[data-s]'), hata || (!el ? 'Bahsini seç, kartlar dağılsın.' : mesgul ? 'Kart geliyor…' : !k.bitti ? `${sayi(k.bahis)} coin masada. ${el.ayri ? `Sıra ${el.aktif + 1}. elde.` : 'Sıra sende.'}` : el.ayri ? `<b>${ayriOzet(k)}</b>${k.odeme > k.bahis ? ` +${sayi(k.odeme)} coin` : k.odeme ? '' : ` ${sayi(k.bahis)} coin gitti.`}` : `<b>${BJ[el.neden]}</b> ${k.odeme > k.bahis ? `+${sayi(k.odeme)} coin` : k.odeme ? '' : `${sayi(k.bahis)} coin gitti.`}`), hata ? 'kotu' : kazandi ? 'kazandi' : '');
    $('[data-alt]').innerHTML = acik ? `<div class="ms-dugme"><button class="ana" data-h="c" ${mesgul ? 'disabled' : ''}>Kart çek</button><button class="ana id-yatir" data-h="k" ${mesgul ? 'disabled' : ''}>Kal</button>${el.n === 0 && !el.ayri ? `<button data-h="d" ${mesgul || elde < k.bahis ? 'disabled' : ''}>İkiye katla</button>${ayrilir(el.ben) ? `<button data-h="a" ${mesgul || elde < k.bahis ? 'disabled' : ''}>Ayır</button>` : ''}` : ''}</div>${el.n === 0 && !el.ayri && ayrilir(el.ben) ? `<p class="not">${elde < k.bahis ? `Ayırmak için ${sayi(k.bahis)} coin daha gerekli.` : `Ayırırsan ikinci el için ${sayi(k.bahis)} coin daha konur.`}</p>` : ''}`
      : `<div class="sl-secenek bes5" role="group" aria-label="Bahis">${bahisHtml(bahis, elde, mesgul)}</div><button class="ana id-yatir" data-is="dagit" ${mesgul || bahis > elde || !hak ? 'disabled' : ''}>${!hak ? 'Bugünlük hakkın bitti' : bahis > elde ? 'Coinin yetmiyor' : `${bahis} coinle dağıt`}</button>`;
    kok.dataset.el = id ?? '';
  });
  async function gonder(anahtar, yol, v) { mesgul = true; hata = ''; onayBekle(anahtar); sayfa.ciz(); try { await Promise.all([yaz(yol, v), bekle(350)]); } catch (e) { hata = hataMetni(e); } mesgul = false; onayla(anahtar); sayfa.ciz(); }
  kok.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled || mesgul) return; const u = aktifUye();
    if (b.dataset.bahis) { bahis = Number(b.dataset.bahis); sayfa.ciz(); return; }
    if (b.dataset.is === 'dagit') { const id = yeniId(); gosterilen = id; masaSesi('kart', 4); gonder(id, `kasa/${u.id}/${id}`, { o: 'bj', b: bahis, z: ZAMAN }); return; }
    if (b.dataset.h) { if (b.dataset.h !== 'k') masaSesi('kart', b.dataset.h === 'a' ? 2 : 1); const id = kok.dataset.el; const a = b.dataset.h === 'a'; const n = a ? 'a' : kayitlar(u.id)[id].el.n; gosterilen = id; gonder(`${id}/${n}`, `kasa/${u.id}/${id}/h/${n}`, { k: a ? 'c' : b.dataset.h, z: ZAMAN }); /* ayırma "a" anahtarıyla durur */ }
  });
  return sayfa.kapat;
}
