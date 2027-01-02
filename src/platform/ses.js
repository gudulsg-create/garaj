// Garaj — sesli oda düğmesi: online odada ve masada kenarda durur, sayfa yeniden çizilse de ses sürer. Masadan çıkınca kapanır.
import { dinle, onlineMumkun, sesVarlik } from './bulut.js';
import { aktifUye, uyeDinle, avatarHtml, lakaplariAl } from './online.js';
import { coinDinle } from './coin.js';
import { mikrofonHatti } from './kasa-sesi.js';
import { simgeResmi } from './simge-uc.js';
import { sesYeri, oturanlariBul, sesEsleri, doluMu, konusmaTakip, durumYazi, sonGorulenler, micHatasi, SES_EN_COK } from './ses-mantik.js';
import { sesAgi } from './ses-bag.js';
import { sesOdasi } from './ses-duzen.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-3.5 0h7"/></svg>'; const MIKYOK = MIK.replace('</svg>', '<path d="M4 4l16 16"/></svg>');
const HOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>'; const HOPYOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 9.5l5 5m0-5l-5 5"/></svg>';
const MIK_AYAR = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } };
const YER_ANAHTARI = 'garaj-ses-yer';

export function sesKur() {
  if (!onlineMumkun()) return { goster() {} };
  const kok = document.createElement('div'); kok.id = 'ses'; kok.hidden = true; kok.innerHTML = '<button class="ses-tus" aria-expanded="false" aria-controls="ses-panel"></button><div class="ses-yuzler" aria-hidden="true"></div><section id="ses-panel" class="ses-panel" aria-label="Sesli oda" hidden></section>'; document.body.append(kok);
  const [tus, yuzler, panel] = kok.children;
  let yer = null; let oturan = []; let kisiler = null; let kisiKes = null; let odaKes = null; let coinSon = null; let acik = false; let hata = ''; let giriyor = false; let ic = null; let sonPanel = ''; let sonYuz = ''; let sonTus = ''; let nesil = 0; let yaziSaat = 0; let sonSay = 0; let devir = null;

  const gorunenAd = (id) => lakaplariAl()[id] || coinSon?.uyeler?.[id]?.ad || yer?.oda?.oyuncular?.[id]?.ad || id;
  const ben = () => aktifUye()?.id ?? null; const oturuyor = () => !!yer && !!ben() && oturan.includes(ben()); const seste = () => (kisiler ? sesEsleri(kisiler, oturan, ben()) : []);

  // ---------- Yerleşim: kenara yapışık, sürüklenir ----------
  let konum = { k: 'sag', y: 0.12 }; try { const v = JSON.parse(localStorage.getItem(YER_ANAHTARI)); if (v && ['sol', 'sag'].includes(v.k) && v.y >= 0 && v.y <= 1) konum = v; } catch { /* varsayılan */ }
  const yerlestir = () => { kok.classList.toggle('sag', konum.k === 'sag'); kok.style.top = `calc(${(konum.y * 100).toFixed(1)}% - 26px)`; kok.classList.toggle('yukari', konum.y > 0.5); }; yerlestir();
  let tut = null;
  tus.addEventListener('pointerdown', (e) => { if (e.button) return; tut = { x: e.clientX, y: e.clientY, sur: false }; tus.setPointerCapture(e.pointerId); });
  tus.addEventListener('pointermove', (e) => { if (!tut) return; if (!tut.sur && Math.hypot(e.clientX - tut.x, e.clientY - tut.y) < 8) return; tut.sur = true; konum = { k: e.clientX > innerWidth / 2 ? 'sag' : 'sol', y: Math.min(0.92, Math.max(0.08, e.clientY / innerHeight)) }; yerlestir(); });
  const birak = () => { if (tut?.sur) { try { localStorage.setItem(YER_ANAHTARI, JSON.stringify(konum)); } catch { /* yer dolu */ } setTimeout(() => { tut = null; }); } else tut = null; }; tus.addEventListener('pointerup', birak); tus.addEventListener('pointercancel', birak);

  // ---------- Çizim ----------
  let resimU = null; const resim = () => { resimU ??= simgeResmi('mikrofon'); return resimU ? `<img src="${resimU}" alt="" draggable="false">` : MIK; };
  function ciz() {
    const gor = !devir && oturuyor() && (yer.tur === 'oda' || oturan.length > 1 || !!ic); if (gor && kok.hidden) yaziGoster(); kok.hidden = !gor; if (!gor) { sonSay = 0; acik = false; panel.hidden = true; return; }
    const l = seste(); if (l.length > sonSay && !ic) yaziGoster(); sonSay = l.length; const n = l.length + (ic ? 1 : 0); kok.classList.toggle('icerde', !!ic); kok.classList.toggle('acik', acik);
    const yazi = ic ? (ic.kapali ? 'Mikrofonun kapalı' : 'Sestesin') : giriyor ? 'Bağlanıyor…' : l.length ? `Sese katıl, ${l.length} kişi konuşuyor` : 'Sese katıl';
    const t = `${resim()}<span>${ic ? '' : esc(yazi)}</span>${ic?.kapali ? `<i class="ses-yok">${MIKYOK}</i>` : n ? `<i class="ses-say">${n}</i>` : ''}`; if (t !== sonTus) { sonTus = t; tus.innerHTML = t; } tus.setAttribute('aria-label', `Sesli oda: ${yazi}`); tus.setAttribute('aria-expanded', String(acik));
    const y = ic ? l.slice(0, 7).map((x) => `<div data-kim="${esc(x.id)}" class="${ic.ag.durum(x.id) === 'bagli' ? '' : 'soluk'}">${avatarHtml(x.id, gorunenAd(x.id))}${ic.ag.durum(x.id) === 'olmadi' ? '<i class="ses-uyari">!</i>' : x.kapali ? `<i class="ses-yok">${MIKYOK}</i>` : ''}</div>`).join('') : ''; if (y !== sonYuz) { sonYuz = y; yuzler.innerHTML = y; }
    panel.hidden = !acik; if (!acik) return;
    const satir = (id, ad, not, dugme, sinif = '') => `<li data-kim="${esc(id)}" class="${sinif}">${avatarHtml(id, gorunenAd(id))}<div><b>${esc(ad)}</b>${not ? `<small>${not}</small>` : ''}</div>${dugme}</li>`;
    const h = `<header><h3>Sesli oda</h3><button class="ses-kapat" data-s="kapat" aria-label="Pencereyi kapat">×</button></header>${hata ? `<p class="hata" role="alert">${esc(hata)}</p>` : ''}
      ${ic ? `<button class="ses-mik ${ic.kapali ? 'kapali' : ''}" data-s="mik" aria-pressed="${ic.kapali}">${ic.kapali ? MIKYOK : MIK}<span>${ic.kapali ? 'Mikrofonu aç' : 'Mikrofonu kapat'}</span></button>` : `<p>${l.length ? 'Şu an konuşanlar:' : 'Masadakilerle sesli konuş. İlk giren sen ol.'}</p>`}
      <ul>${ic ? satir(ben(), 'Sen', ic.kapali ? 'Mikrofonun kapalı' : '', '') : ''}${l.map((x) => { const d = ic?.ag.durum(x.id); const s = ic?.ag.susukMu(x.id); return satir(x.id, gorunenAd(x.id), ic ? (s ? 'Sesini kapattın' : durumYazi(d, x.kapali)) : x.kapali ? 'Mikrofonu kapalı' : '', !ic ? '' : d === 'olmadi' ? `<button class="ses-yeni" data-yenile="${esc(x.id)}">Yeniden dene</button>` : `<button class="ses-hop" data-sustur="${esc(x.id)}" aria-pressed="${s}" aria-label="${esc(gorunenAd(x.id))}: ${s ? 'sesini aç' : 'sesini kapat'}">${s ? HOPYOK : HOP}</button>`, d === 'olmadi' ? 'olmadi' : ''); }).join('')}</ul>
      ${ic ? '<button class="ses-cik" data-s="cik">Sesten çık</button>' : `<button class="ses-gir" data-s="gir"${giriyor ? ' disabled' : ''}>${giriyor ? 'Bağlanıyor…' : 'Sese katıl'}</button><small class="ses-not">Ses kaydedilmez, telefondan telefona gider.</small>`}`;
    if (h !== sonPanel) { const od = panel.contains(document.activeElement) ? document.activeElement.dataset : null; sonPanel = h; panel.innerHTML = h; if (od) (od.sustur ? panel.querySelector(`[data-sustur="${CSS.escape(od.sustur)}"]`) : od.s ? panel.querySelector(`[data-s="${od.s}"]`) ?? panel.querySelector('[data-s]') : null)?.focus(); }
  }

  /** Yazı birkaç saniye görünür, sonra oyunu örtmesin diye düğme yuvarlağa küçülür. */
  function yaziGoster() { kok.classList.add('yazili'); clearTimeout(yaziSaat); yaziSaat = setTimeout(() => kok.classList.remove('yazili'), 6000); }

  // ---------- Masa takibi ----------
  function yenile() {
    if (yer) { const v = yer.tur === 'oda' ? yer.oda : (yer.tur === 'masa' ? coinSon?.masalar : coinSon?.kmasalar)?.[yer.id]; oturan = oturanlariBul(yer.tur, v); } else oturan = [];
    if (oturuyor()) kisiDinle(); else { kisiBirak(); if (ic) cik(); }
    if (ic) { const b = kisiler?.[ben()]; if (b?.o && b.o !== ic.oturum) { cik(); hata = 'Başka bir telefondan sese katıldın, buradaki kapandı.'; acik = true; } else ic.ag.esler(ic.tut(seste(), oturan, Date.now())); }
    ciz();
  }
  function kisiDinle() { if (kisiKes) return; const y = yer; let bitti = false; let k = null; kisiKes = () => { bitti = true; k?.(); }; dinle(`${y.yol}/kisi`, (v) => { if (bitti) return; kisiler = v; yenile(); }, () => { if (!bitti) kisiBirak(); }).then((f) => { if (bitti) f(); else k = f; }).catch(() => { if (!bitti) kisiBirak(); }); }
  function kisiBirak() { kisiKes?.(); kisiKes = null; kisiler = null; }

  // ---------- Giriş, çıkış ----------
  async function gir() {
    if (ic || giriyor || devir || !oturuyor()) return; hata = ''; const no = nesil; const y = yer; const b = ben(); giriyor = true; ciz(); let akis = null; let varlik = null; const birakHepsi = () => { akis?.getTracks().forEach((t) => t.stop()); varlik?.kapat(); };
    let olcum = null; try { olcum = new (window.AudioContext ?? window.webkitAudioContext)(); } catch { /* ışıksız */ } // dokunuş sürerken açılmalı
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === 'undefined') throw Object.assign(new Error('yok'), { mik: null });
      mikrofonHatti('oda', true); try { akis = await navigator.mediaDevices.getUserMedia(MIK_AYAR); } catch (e) { throw Object.assign(new Error('mik'), { mik: e }); }
      if (doluMu(kisiler, oturan, b)) { hata = `Ses odası dolu, en çok ${SES_EN_COK} kişi konuşabilir.`; throw new Error('dolu'); }
      const oturum = Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => x.toString(16).padStart(2, '0')).join(''); varlik = await sesVarlik(y.yol, b, oturum); await varlik.kapali(false);
      if (no !== nesil || !oturuyor()) throw new Error('gitti');
      ic = { oturum, akis, varlik, olcum, kapali: false, tut: sonGorulenler(), isik: konusmaTakip(), ag: sesAgi({ yol: y.yol, ben: b, oturum, akis, degisti: () => ciz() }), saat: 0, tur: 0 }; olcerKur(); izDinle(); ic.saat = setInterval(isiklar, 120);
    } catch (e) { birakHepsi(); mikrofonHatti('oda', false); olcum?.close?.().catch(() => {}); if (no === nesil && !hata) hata = 'mik' in e ? micHatasi(e.mik) : 'Ses odasına bağlanılamadı, yeniden dene.'; }
    giriyor = false; if (ic) acik = false; yenile();
  }
  function cik() { if (!ic) return; const x = ic; ic = null; clearInterval(x.saat); x.ag.kapat(); x.varlik.kapat(); x.akis.getTracks().forEach((t) => { t.onended = null; t.stop(); }); mikrofonHatti('oda', false); x.olcum?.close?.().catch(() => {}); ciz(); }
  function olcerKur() { const x = ic; if (!x.olcum) return; try { x.kaynak?.disconnect(); x.olcum.resume?.(); x.kaynak = x.olcum.createMediaStreamSource(x.akis); x.olcer ??= x.olcum.createAnalyser(); x.olcer.fftSize = 512; x.dizi ??= new Uint8Array(512); x.kaynak.connect(x.olcer); } catch { x.olcer = null; } }
  const benimSeviye = () => { if (!ic.olcer || ic.kapali) return 0; ic.olcer.getByteTimeDomainData(ic.dizi); let t = 0; for (const v of ic.dizi) t += ((v - 128) / 128) ** 2; return Math.sqrt(t / ic.dizi.length); };
  function isiklar() {
    if (!ic) return; const z = Date.now(); const yanan = new Set(); if (ic.isik(ben(), benimSeviye(), z)) yanan.add(ben()); for (const x of seste()) if (ic.isik(x.id, x.kapali || ic.ag.susukMu(x.id) ? 0 : ic.ag.seviye(x.id), z)) yanan.add(x.id);
    tus.classList.toggle('konusuyor', yanan.has(ben())); for (const e of kok.querySelectorAll('[data-kim]')) e.classList.toggle('konusuyor', yanan.has(e.dataset.kim)); if (++ic.tur % 25 === 0) ic.ag.esler(ic.tut(seste(), oturan, z)); // kaydı kaybolanlar süresi dolunca düşer
  }
  // Telefon arka plandan dönünce mikrofon bazen ölü kalır (iPhone): yenisi alınır.
  const izDinle = () => { for (const t of ic.akis.getAudioTracks()) { t.enabled = !ic.kapali; t.onended = mikYenile; } };
  async function mikYenile() { const x = ic; if (!x || x.yenileniyor || document.visibilityState !== 'visible') return; x.yenileniyor = true; try { const a = await navigator.mediaDevices.getUserMedia(MIK_AYAR); if (ic !== x) { a.getTracks().forEach((t) => t.stop()); return; } x.akis.getTracks().forEach((t) => { t.onended = null; t.stop(); }); x.akis = a; izDinle(); x.ag.mikrofon(a); olcerKur(); } catch (e) { hata = micHatasi(e); acik = true; ciz(); } finally { x.yenileniyor = false; } }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' || !ic) return; ic.olcum?.resume?.().catch?.(() => {}); setTimeout(() => { const t = ic?.akis.getAudioTracks()[0]; if (t && (t.readyState === 'ended' || t.muted)) mikYenile(); }, 1500); });
  window.addEventListener('pagehide', (e) => { if (!e.persisted) cik(); });

  // ---------- Dokunuşlar ----------
  tus.addEventListener('click', () => { if (tut?.sur) return; acik = !acik; if (!acik) hata = ''; ciz(); });
  document.addEventListener('pointerdown', (e) => { if (acik && !kok.contains(e.target)) { acik = false; hata = ''; ciz(); } }); kok.addEventListener('keydown', (e) => { if (e.key === 'Escape' && acik) { acik = false; ciz(); tus.focus(); } });
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const { s, sustur, yenile: y } = b.dataset;
    if (s === 'kapat') { acik = false; hata = ''; ciz(); tus.focus(); } else if (s === 'gir') gir(); else if (s === 'cik') { cik(); acik = false; ciz(); } else if (s === 'mik' && ic) { ic.kapali = !ic.kapali; for (const t of ic.akis.getAudioTracks()) t.enabled = !ic.kapali; ic.varlik.kapali(ic.kapali).catch(() => {}); ciz(); }
    else if (sustur && ic) ic.ag.sustur(sustur, !ic.ag.susukMu(sustur)); else if (y && ic) ic.ag.yenile(y);
  });

  // Oyun kendi sesli konuşmasını kullanırken burası susar; aynı odaya dönülünce üye isterse kaldığı yerden girer.
  sesOdasi({ devret() { const v = !!ic || giriyor; const kapali = !!ic?.kapali; devir = { yol: yer?.yol }; nesil++; cik(); ciz(); return v && !kapali; }, geriAl(seste) { const y = devir?.yol; devir = null; yenile(); if (seste && y && y === yer?.yol) gir(); } });
  uyeDinle(() => yenile()); coinDinle((d) => { coinSon = d; if (yer && yer.tur !== 'oda') yenile(); });
  return {
    /** Sayfa değişti: başka yere geçildiyse ses kapanır, yeni masa dinlenir. */
    goster(hash) {
      const y = sesYeri(hash); if (y?.yol === yer?.yol) return; nesil++; cik(); kisiBirak(); odaKes?.(); odaKes = null; yer = y; acik = false; hata = '';
      if (y?.tur === 'oda') { let bitti = false; let k = null; odaKes = () => { bitti = true; k?.(); }; const bagla = () => dinle(`odalar/${y.id}`, (v) => { if (bitti) return; y.oda = v; yenile(); }, () => {}).then((f) => { if (bitti) f(); else k = f; }).catch(() => {}); if (ben()) bagla(); else { const u = uyeDinle((x) => { if (x && !bitti && !k) bagla(); }); const once = odaKes; odaKes = () => { once(); u(); }; } }
      yenile();
    },
  };
}
