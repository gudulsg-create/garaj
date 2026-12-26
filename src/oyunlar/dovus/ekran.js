// Garaj Dövüşü — dövüş ekranı: 3B sahne, can çubukları, tuşlar, duyurular. Tek kişilik ve online maç bunu kullanır.
import { TUS, CAN, GEREKEN, GUC, OZELLER } from './dovus.js';
import { sahneKur } from './sahne.js';
import { YERLER } from './yerler.js';
import { yuzYap } from './yuz.js';
import { sesAc, cal } from './ses.js';
import { parmakKur } from './parmak.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const OZEL_AD = { penalti: 'Penaltı', koz: 'Koz', kapis: 'Kapış', duses: 'Düşeş' };
export const OZEL_NE = { penalti: 'Uzaktan top şutlar. Üstünden atlanabilir.', koz: 'Alttan yukarı yumruk. Havadakini de düşürür.', kapis: 'Omuzla dalış. Aradaki mesafeyi bir anda kapatır.', duses: 'Peş peşe beş tekme. En uzun seri.' };
export const RENKLER = [0xc82c23, 0x2459b8, 0xf0b51e, 0x1f8a5b, 0x7a3fa0, 0xe8e4da, 0x2a2a2c]; const TENLER = [0xe0ac86, 0xc98f68];
const topla = (id) => [...String(id)].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);
/** Üyenin seçim yapılmadan da değişmeyen gücü ve rengi. */
export const varsayilan = (id) => ({ tip: OZELLER[topla(id) % 4], renk: RENKLER[(topla(id) >>> 4) % RENKLER.length] });

const kisiHtml = (i) => `<div class="gd-kisi${i ? ' sag' : ''}"><div class="gd-foto" data-g="foto${i}"></div><div class="gd-bilgi"><div class="gd-bar"><i class="iz" data-g="iz${i}"></i><i data-g="can${i}"></i></div><div class="gd-guc"><i data-g="guc${i}"></i></div><div class="gd-ad" data-g="ad${i}"></div><div class="gd-galip" data-g="galip${i}" role="img"></div></div></div>`;
const html = (oynar) => `<div class="gd${oynar ? '' : ' izler'}" data-ekran="dovus"><div class="gd-sahne"><canvas aria-label="Arkadaşların önünde iki dövüşçü"></canvas><div class="gd-ust">${kisiHtml(0)}<div class="gd-orta"><div class="gd-saat" data-g="saat">60</div><button type="button" class="gd-dur" data-gd="dur" aria-label="Menü"></button></div>${kisiHtml(1)}</div>
<p class="gd-haber" data-g="haber" role="status" hidden></p><div class="gd-ders" data-g="ders" role="status" hidden></div><div class="gd-seri" data-g="seri0"></div><div class="gd-seri sag" data-g="seri1"></div><div class="gd-duyuru" data-g="duyuru" role="status"></div></div>
<div class="gd-alt">${oynar ? `<div class="gd-kumanda" data-g="kumanda"><div class="gd-kol" data-g="kol" aria-label="Yön kolu"><div class="gd-yuva" data-g="yuva"><div class="gd-topuz" data-g="topuz"></div></div></div><div class="gd-vur"><button type="button" data-tus="${TUS.YUMRUK}">Yumruk</button><button type="button" data-tus="${TUS.TEKME}" class="tekme">Tekme</button><button type="button" data-tus="${TUS.OZEL}" class="ozel" data-g="ozel">Güç</button></div><p class="gd-ipucu">Ok tuşları: hareket · J: yumruk · K: tekme · L: güç · Esc: menü</p></div>` : ''}<section class="gd-panel" data-g="panel" hidden></section></div></div>`;
const KLAVYE = { ArrowLeft: TUS.SOL, KeyA: TUS.SOL, ArrowRight: TUS.SAG, KeyD: TUS.SAG, ArrowUp: TUS.YUKARI, KeyW: TUS.YUKARI, ArrowDown: TUS.ASAGI, KeyS: TUS.ASAGI, KeyJ: TUS.YUMRUK, KeyZ: TUS.YUMRUK, KeyK: TUS.TEKME, KeyX: TUS.TEKME, KeyL: TUS.OZEL, KeyC: TUS.OZEL, Space: TUS.OZEL };
const SERTLIK = { yumruk: 0.2, capraz: 0.5, tekme: 0.9, aparkat: 1.2, celme: 0.7, havayum: 0.5, havatek: 0.9, penalti: 1.5, koz: 1.5, kapis: 1.5, duses: 0.7, tut: 1 };

/** kisi: [{ ad, foto, renk, yuz }] sol ve sağ dövüşçü; ben: 0, 1 ya da -1 (izleyici); is(ad): düğmeler. */
export function ekranKur(kok, { kisi, arena = 'bulusma', ben = 0, is }) {
  kok.innerHTML = html(ben >= 0); const kutu = kok.querySelector('.gd'); const E = {}; kutu.querySelectorAll('[data-g]').forEach((e) => { E[e.dataset.g] = e; }); const birak = []; const dinle = (e, ad, f, a) => { e.addEventListener(ad, f, a); birak.push(() => e.removeEventListener(ad, f, a)); };
  kutu.dataset.arena = arena; document.documentElement.classList.add('gd-acik'); let kapandi = false;
  const gor = kisi.map((k, i) => ({ ten: TENLER[i], sac: k.yuz?.sac ?? 0x17120f, forma: k.renk, pantolon: i ? 0x25303f : 0x2e2b28, eldiven: 0xffffff, yuz: null })); if (kisi[0].renk === kisi[1].renk) gor[1].forma = RENKLER[(RENKLER.indexOf(kisi[1].renk) + 1) % RENKLER.length];
  let sahne;
  try { sahne = sahneKur(kutu.querySelector('canvas'), gor); sahne?.arena(arena); } catch { sahne?.kapat(); sahne = null; }
  const goster = (ad, ...veri) => {
    if (kapandi || !sahne) return;
    try { sahne[ad](...veri); } catch { E.haber.hidden = false; E.haber.textContent = '3B görüntü yenilenemedi.'; }
  };
  kisi.forEach((k, i) => { E[`ad${i}`].textContent = k.ad; const f = E[`foto${i}`]; if (k.foto) f.style.backgroundImage = `url("${k.foto}")`; else f.textContent = (k.ad || 'G')[0].toLocaleUpperCase('tr'); yuzYap(k.foto, k.yuz).then((y) => { if (!y || kapandi) return; gor[i].yuz = y.tuval; gor[i].ten = y.ten; goster('yuzle', i); }); });

  // Tuşlar
  const tuslar = new Set(); let kol = 0; let bekleyen = 0; const topuz = (x, y) => { if (E.topuz) E.topuz.style.transform = `translate(${x}px,${y}px)`; }; let basili = 0; const birakHepsi = () => { tuslar.clear(); kol = 0; basili = 0; bekleyen = 0; topuz(0, 0); kutu.querySelectorAll('.basili').forEach((b) => b.classList.remove('basili')); }; // parmak hâlâ ekrandaysa ilk kıpırtıda yeniden okunur
  if (ben >= 0) {
    dinle(window, 'keydown', (e) => { if (e.code === 'Escape' || e.code === 'KeyP') { is('dur'); return; } const t = KLAVYE[e.code]; if (t && kutu.dataset.ekran === 'dovus') { e.preventDefault(); if (!e.repeat) { tuslar.add(`${t}:${e.code}`); bekleyen |= t; sesAc(); } } }); dinle(window, 'keyup', (e) => { const t = KLAVYE[e.code]; if (t) tuslar.delete(`${t}:${e.code}`); }); dinle(window, 'blur', birakHepsi);
    let m = null; const R = 46; const yonler = [TUS.SAG, TUS.SAG | TUS.ASAGI, TUS.ASAGI, TUS.SOL | TUS.ASAGI, TUS.SOL, TUS.SOL | TUS.YUKARI, TUS.YUKARI, TUS.SAG | TUS.YUKARI];
    const oku = (e) => { let x = e.x - m.x; let y = e.y - m.y; const u = Math.hypot(x, y); if (u > R) { m.x += x * (1 - R / u); m.y += y * (1 - R / u); x *= R / u; y *= R / u; } topuz(x, y); if (u < 13) { kol = 0; return; } const yeni = yonler[(Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8]; if (yeni & TUS.YUKARI && !(kol & TUS.YUKARI)) bekleyen |= yeni; kol = yeni; };
    const merkez = (e) => { const r = E.yuva.getBoundingClientRect(); const o = { id: e.id, x: r.left + r.width / 2, y: r.top + r.height / 2 }; return Math.hypot(e.x - o.x, e.y - o.y) < r.width * 0.75 ? o : { ...e }; };
    const P = parmakKur(); const isaretci = new Map(); let dokunan = []; const dugmeler = [...kutu.querySelectorAll('[data-tus]')];
    const isle = () => { if (kutu.dataset.ekran !== 'dovus') return; const s = P.esle([...dokunan, ...isaretci.values()]); basili = s.tus; bekleyen |= s.basildi; for (const b of dugmeler) b.classList.toggle('basili', !!(s.tus & Number(b.dataset.tus))); if (s.kol) { if (m?.id !== s.kol.id) m = merkez(s.kol); oku(s.kol); } else { m = null; kol = 0; topuz(0, 0); } };
    const yeri = (h) => { const b = h.closest?.('[data-tus]'); return b ? Number(b.dataset.tus) : E.kol.contains(h) ? 'kol' : null; };
    for (const a of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) dinle(E.kumanda, a, (e) => { if (e.cancelable) e.preventDefault(); dokunan = [...e.touches].map((d) => ({ id: `d${d.identifier}`, yer: yeri(d.target), x: d.clientX, y: d.clientY })).filter((d) => d.yer !== null); isle(); }, { passive: false });
    const dokunmatik = 'ontouchstart' in window; const benim = (e) => !dokunmatik || e.pointerType === 'mouse'; // dokunuşlar yukarıda; burası fare ve dokunma olayı vermeyen tarayıcılar için
    dinle(E.kumanda, 'pointerdown', (e) => { const yer = yeri(e.target); if (!benim(e) || yer === null) return; e.preventDefault(); try { e.target.setPointerCapture(e.pointerId); } catch { /* çoktan kalktı */ } isaretci.set(e.pointerId, { id: `i${e.pointerId}`, yer, x: e.clientX, y: e.clientY }); isle(); });
    dinle(E.kumanda, 'pointermove', (e) => { const q = isaretci.get(e.pointerId); if (!q) return; if (!e.buttons) isaretci.delete(e.pointerId); else { q.x = e.clientX; q.y = e.clientY; } isle(); }); for (const a of ['pointerup', 'pointercancel', 'lostpointercapture']) dinle(E.kumanda, a, (e) => { if (isaretci.delete(e.pointerId)) isle(); });
  }
  dinle(kutu, 'pointerdown', sesAc); dinle(kutu, 'contextmenu', (e) => e.preventDefault()); dinle(kutu, 'click', (e) => { const b = e.target.closest('[data-gd]'); if (b && !b.disabled) is(b.dataset.gd); });

  // Göstergeler
  let duyuruNo = 0; const duyur = (metin, tur = '', sure = 1100) => { const d = E.duyuru; d.textContent = metin; d.className = 'gd-duyuru'; void d.offsetWidth; d.className = `gd-duyuru acik ${tur}`; clearTimeout(duyuruNo); duyuruNo = setTimeout(() => { d.className = 'gd-duyuru'; }, sure); };
  const iz = [CAN, CAN]; const sonCan = [-1, -1]; const sonGuc = [-1, -1]; const seriNo = [0, 0]; let sonSaat = ''; let sonPanel = null; let sonHaber = null; let sonDers = '';
  let sonKare = 0;
  const canlar = (s, hemen) => {
    const dt = Math.max(0, s.k - sonKare); sonKare = s.k;
    s.o.forEach((f, i) => {
      if (hemen || iz[i] < f.can) iz[i] = f.can; else if (iz[i] > f.can && f.d !== 'sersem' && f.d !== 'dus') iz[i] = Math.max(f.can, iz[i] - 14 * dt);
      const an = f.can * 10000 + iz[i]; if (an !== sonCan[i]) { sonCan[i] = an; E[`can${i}`].style.transform = `scaleX(${f.can / CAN})`; E[`iz${i}`].style.transform = `scaleX(${iz[i] / CAN})`; E[`can${i}`].classList.toggle('az', f.can < 250); }
      if (f.guc !== sonGuc[i]) { const d = f.guc >= GUC; if (d && sonGuc[i] < GUC && !hemen && i === ben) cal('dolu'); sonGuc[i] = f.guc; E[`guc${i}`].style.transform = `scaleX(${f.guc / GUC})`; E[`guc${i}`].classList.toggle('dolu', d); if (i === ben) { E.ozel.style.setProperty('--d', `${(f.guc / GUC) * 360}deg`); E.ozel.classList.toggle('hazir', d); } }
      const g = E[`galip${i}`]; if (g.dataset.n !== String(f.galip)) { g.dataset.n = f.galip; g.innerHTML = Array.from({ length: GEREKEN }, (_, k) => `<i${k < f.galip ? ' class="dolu"' : ''}></i>`).join(''); g.setAttribute('aria-label', `${f.galip} raund`); }
    });
    const t = String(Math.ceil(s.sure / 60)); if (t !== sonSaat) { sonSaat = t; E.saat.textContent = t; E.saat.classList.toggle('az', s.sure < 600); }
  };
  const olaylar = (l, s) => {
    for (const o of l) {
      goster('olay', o, s); const guc = SERTLIK[o.h] ?? 1;
      if (o.ad === 'vurdu') { cal('vurdu', o.son ? 1.6 : guc); const r = E[`foto${1 - o.i}`]; r.classList.remove('vuruldu'); void r.offsetWidth; r.classList.add('vuruldu'); if (o.seri > 1 || o.karsi) { const q = E[`seri${o.i}`]; q.textContent = o.seri > 1 ? `${o.seri} vuruş` : 'Karşılık!'; q.classList.add('acik'); clearTimeout(seriNo[o.i]); seriNo[o.i] = setTimeout(() => q.classList.remove('acik'), 900); } }
      else if (o.ad === 'ozel') { cal('ozel'); duyur(`${OZEL_AD[o.h]}!`, 'ozel', 850); } else if (['firlatti', 'carpisti', 'savundu', 'savurdu', 'indi', 'yereDustu'].includes(o.ad)) cal(o.ad, guc); else if (o.ad === 'basla') { duyur('Dövüş!', 'dovus', 700); cal('basla'); }
      else if (o.ad === 'raundbitti') { cal(o.neden === 'nakavt' ? 'nakavt' : 'basla'); duyur(o.kazanan < 0 ? 'Berabere' : o.neden === 'nakavt' ? 'Nakavt!' : 'Süre bitti', 'nakavt', 2000); }
    }
  };
  const panel = (h, ad = h ? 'panel' : 'dovus') => { if (h === sonPanel) return; sonPanel = h; E.panel.hidden = !h; E.panel.innerHTML = h || ''; if (kutu.dataset.ekran !== ad) birakHepsi(); kutu.dataset.ekran = ad; };
  let sonRaund = 0;
  return {
    var: !!sahne, sahne, hazir: () => !sahne || sahne.hazir(), duyur, canlar, olaylar, panel, cal,
    tus() { let g = kol | basili | bekleyen; bekleyen = 0; for (const t of tuslar) g |= Number(t.split(':')[0]); return (g & 3) === 3 ? g & ~3 : g; },
    haber(m) { if (m === sonHaber) return; sonHaber = m; E.haber.hidden = !m; E.haber.textContent = m || ''; },
    ders(h, tamam) { const x = `${h}${tamam}`; if (x === sonDers) return; sonDers = x; E.ders.hidden = !h; E.ders.innerHTML = h || ''; E.ders.classList.toggle('tamam', !!tamam); },
    /** Kurallar karesinden sonra: kamera, duruş, çubuklar, raund yazısı. */
    ilerle(s, son = false, ders = false) { if (s.raund !== sonRaund && s.faz === 'giris') { sonRaund = s.raund; if (!ders) duyur(`Raund ${s.raund}`, 'giris'); } goster('ilerle', s, son && s.kazanan >= 0 ? s.kazanan : s.flas > 4 ? s.ozelci : s.faz === 'nakavt' && s.ft > 75 ? s.kazanan : -1, ders); canlar(s); },
    ciz(n = performance.now()) { goster('ciz', n); },
    sifirla(s) { sonRaund = 0; goster('sifirla'); canlar(s, true); },
    kapat() { kapandi = true; clearTimeout(duyuruNo); seriNo.forEach(clearTimeout); birak.forEach((f) => f()); document.documentElement.classList.remove('gd-acik'); sahne?.kapat(); },
  };
}
export const secimHtml = (ayar) => `<h3>Gücün</h3><div class="kl-parkur gd-guclar" role="group" aria-label="Gücün">${OZELLER.map((o) => `<button type="button" data-tip="${o}" aria-pressed="${ayar.tip === o}"><b>${OZEL_AD[o]}</b></button>`).join('')}</div><p class="not">${esc(OZEL_NE[ayar.tip])}</p>
  <h3>Forman</h3><div class="gd-renkler" role="group" aria-label="Forma rengin">${RENKLER.map((r, i) => `<button type="button" data-renk="${r}" aria-pressed="${ayar.renk === r}" aria-label="Forma rengi ${i + 1}" style="--r:#${r.toString(16).padStart(6, '0')}"></button>`).join('')}</div>`;

const ANAHTAR = 'garaj-dovus';
/** Bu telefondaki seçimler: güç, forma, dövüş yeri, zorluk ve yüz ayarları. */
export function ayarAl(id) { let k = {}; try { k = JSON.parse(localStorage.getItem(ANAHTAR)) ?? {}; } catch { /* kayıt yok */ } const v = varsayilan(id ?? ''); return { ...k, tip: OZELLER.includes(k.tip) ? k.tip : v.tip, renk: RENKLER.includes(k.renk) ? k.renk : v.renk, arena: YERLER.includes(k.arena) ? k.arena : 'bulusma', zor: ['kolay', 'orta', 'zor'].includes(k.zor) ? k.zor : 'kolay', yuz: k.yuz && typeof k.yuz === 'object' ? k.yuz : {} }; }
export function ayarYaz(a) { try { localStorage.setItem(ANAHTAR, JSON.stringify(a)); } catch { /* yer yok */ } }
