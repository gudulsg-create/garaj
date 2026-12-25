import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';
// Garaj — İstif ekranı: kamyon kasası, inen yük, dokunma ve klavye. Masada yarış, tek başına antrenman.
import { EN, BOY, ESIK, MAL, VINC, UZUNLUK, ISTIF_SURE, yuk, kutular, genislik, yukseklik, konma, kodla, istifBasla, istifKoy } from '../masa/istif.js';
import { istifSahne, yukResimleri } from './istif-uc.js';

const sayi = (n) => Math.round(n).toLocaleString('tr-TR'); const H = 40; const UST = 2; // kasanın üstündeki bekleme payı (kutu)
const ZEMIN = ['#3b4a57', '#2f6db5', '#c9332a', '#d99a35', '#ffd23f'];
/** Tek kutuluk yük resmi (40 × 40). Her malın rengi de biçimi de ayrıdır. */
let resim; const resimler = () => (resim === undefined ? (resim = yukResimleri()) : resim); // 3B yük resimleri, bir kez çekilir
function kutuCiz(c, m, x, y, b = H) {
  if (resimler()) { c.drawImage(resim, m * 120, 0, 120, 120, x, y, b, b); return; }
  c.save(); c.translate(x, y); c.scale(b / 40, b / 40); c.lineWidth = 2.5; c.strokeStyle = '#141210'; c.lineJoin = 'round'; c.lineCap = 'round';
  const daire = (a, d, r, f) => { c.beginPath(); c.arc(a, d, r, 0, 7); c.fillStyle = f; c.fill(); }; const dik = (a, d, g, h, f) => { c.fillStyle = f; c.fillRect(a, d, g, h); };
  dik(0, 0, 40, 40, ZEMIN[m]);
  if (m === 0) { daire(20, 20, 17, '#141210'); daire(20, 20, 10, '#d8d2c0'); daire(20, 20, 3.5, '#141210'); for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; daire(20 + 6.7 * Math.cos(a), 20 + 6.7 * Math.sin(a), 1.4, '#141210'); } }
  if (m === 1) { dik(8, 6, 7, 6, '#141210'); dik(25, 6, 7, 6, '#141210'); dik(5, 11, 30, 24, '#cfe3f5'); dik(5, 11, 30, 6, '#8db8e0'); c.beginPath(); c.moveTo(22, 18); c.lineTo(15, 27); c.lineTo(21, 27); c.lineTo(18, 34); c.lineTo(26, 24); c.lineTo(20, 24); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 1.6; c.stroke(); }
  if (m === 2) { c.beginPath(); c.moveTo(8, 35); c.lineTo(8, 14); c.lineTo(15, 8); c.lineTo(32, 8); c.lineTo(32, 35); c.closePath(); c.fillStyle = '#f2786c'; c.fill(); dik(17, 11, 11, 4, '#8d1a14'); c.beginPath(); c.moveTo(12, 18); c.lineTo(28, 31); c.moveTo(28, 18); c.lineTo(12, 31); c.strokeStyle = '#8d1a14'; c.lineWidth = 3; c.stroke(); dik(5, 9, 8, 5, '#141210'); }
  if (m === 3) { dik(4, 4, 32, 32, '#eec27a'); dik(16, 4, 8, 32, '#fff3d2'); c.beginPath(); c.moveTo(4, 15); c.lineTo(36, 15); c.strokeStyle = '#a3691a'; c.lineWidth = 2; c.stroke(); dik(26, 27, 7, 5, '#a3691a'); }
  if (m === VINC) { c.beginPath(); c.moveTo(20, 2); c.lineTo(20, 12); c.lineWidth = 5; c.stroke(); daire(20, 13, 5, '#141210'); c.beginPath(); c.arc(20, 24, 9, -0.6, 3.2); c.lineWidth = 5.5; c.stroke(); }
  c.restore();
}
function yukCiz(c, y, l, sx, sy, b = H) {
  for (const [a, d] of l) kutuCiz(c, y.m, sx + a * b, sy + d * b, b); if (resim) return;
  c.strokeStyle = '#141210'; c.lineWidth = b / 13; c.lineCap = 'square'; const var_ = (a, d) => l.some(([p, q]) => p === a && q === d); c.beginPath();
  for (const [a, d] of l) { const X = sx + a * b; const Y = sy + d * b; if (!var_(a, d - 1)) { c.moveTo(X, Y); c.lineTo(X + b, Y); } if (!var_(a, d + 1)) { c.moveTo(X, Y + b); c.lineTo(X + b, Y + b); } if (!var_(a - 1, d)) { c.moveTo(X, Y); c.lineTo(X, Y + b); } if (!var_(a + 1, d)) { c.moveTo(X + b, Y); c.lineTo(X + b, Y + b); } } c.stroke();
}
const malResmi = (m) => { const t = document.createElement('canvas'); t.width = t.height = 60; kutuCiz(t.getContext('2d'), m, 0, 0, 60); return t.toDataURL(); };

/**
 * Oyun kutusu. Sayfa yeniden çizilse de aynı öğe yerine takılır, oyun kesilmez.
 * bildir(): yeni yerleştirme oldu. Dönen nesnede log, durum (kasa, n, puan, bitti), el ve kapat vardır.
 */
export function istifOyunu({ tohum, adet, log = '', bildir = () => {} }) {
  const el = document.createElement('div'); el.className = 'is-oyun'; const n = { log: '', durum: istifBasla(), el };
  for (const c of log) { if (n.durum.bitti) break; try { istifKoy(n.durum, tohum, adet, c); n.log += c; } catch { break; } }
  el.innerHTML = `<div class="is-kamyon"><canvas width="${EN * H * 2}" height="${(BOY + UST) * H * 2}" role="img" aria-label="Kamyon kasası"></canvas><b class="is-arti" aria-hidden="true"></b><i></i><i></i></div>
    <div class="is-yan"><p>Puan<b data-p></b></p><p>Kalan yük<b data-n></b></p><div><span>Sıradaki</span><canvas class="is-sonra" width="200" height="280" aria-hidden="true"></canvas></div></div>
    <div class="is-tus"><button data-t="sol" aria-label="Sola"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button data-t="don" aria-label="Döndür"><svg viewBox="0 0 24 24"><path d="M19 8a8 8 0 1 0 1 6M20 3v6h-6"/></svg></button><button data-t="sag" aria-label="Sağa"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><button class="ana" data-t="in">Bırak</button></div><p class="is-duyuru" aria-live="polite"></p>`;
  const tuval = el.querySelector('canvas'); const uc = istifSahne(tuval, H, UST); const c = uc ? null : tuval.getContext('2d'); c?.scale(2, 2); const arti = el.querySelector('.is-arti'); const sc = el.querySelector('.is-sonra').getContext('2d'); const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let p = null; let son = 0; let kosuyor = false; let gosteri = null; let kapandi = false; let yazi = null;
  const hiz = () => Math.max(170, 780 - n.durum.n * 9); const boyu = () => yukseklik(p.l);
  const kat = (l, x) => BOY - konma(n.durum.kasa, l, x) - yukseklik(l); // yükün duracağı satır (üstten)
  const yaz = () => { el.querySelector('[data-p]').textContent = sayi(n.durum.puan); el.querySelector('[data-n]').textContent = adet - n.durum.n; sc.clearRect(0, 0, 200, 280); [1, 2].forEach((k, i) => { if (n.durum.n + k >= adet) return; const y = yuk(tohum, n.durum.n + k); const l = kutular(y.b, 0); const b = i ? 36 : 50; yukCiz(sc, y, l, (200 - genislik(l) * b) / 2, (i ? 180 : 20) + (100 - yukseklik(l) * b) / 2, b); }); };
  function yeni() { if (n.durum.bitti) { p = null; el.classList.add('bitti'); return; } const y = yuk(tohum, n.durum.n); const l = kutular(y.b, 0); p = { y, d: 0, l, x: Math.floor((EN - genislik(l)) / 2), s: -yukseklik(l), t: performance.now() }; }
  /** Yana kaydırma ve döndürme ancak o yere yukarıdan da varılabiliyorsa olur: oyunun kaydı yalnız sütun ve yönden oluşur. */
  const olur = (l, x) => x >= 0 && x + genislik(l) <= EN && p.s <= Math.max(kat(l, x), -yukseklik(l));
  function kaydir(k) { if (p && !gosteri && olur(p.l, p.x + k)) { p.x += k; return true; } return false; }
  function dondur() { if (!p || gosteri) return; const l = kutular(p.y.b, p.d + 1); for (const k of [0, -1, 1, -2, 2]) if (olur(l, p.x + k)) { efekt('tak'); p.d = (p.d + 1) % 4; p.l = l; p.x += k; return; } }
  function birak() {
    if (!p || gosteri) return; const harf = kodla(p.x, p.d); const r = istifKoy(n.durum, tohum, adet, harf); n.log += harf;
    efekt('tas');
    if (r.tasti) { efekt('hata'); gorsel('sars'); }
    else if (r.adim.length > 1) { efekt('rekor'); gorsel('konfeti'); }
    else if (r.adim.length) { efekt('zil'); gorsel('yildiz'); }
    const top = r.adim.reduce((a, y) => a + y.puan, 0);
    if (top) { const kk = r.adim.length; el.querySelector('.is-duyuru').textContent = `${kk > 1 ? `${kk} kat zincir! ` : ''}${r.adim.reduce((a, y) => a + y.giden.length, 0)} kutu ${r.adim[0].vinc ? 'kaldırıldı' : 'sevk edildi'}, +${sayi(top)}`; }
    if (r.tasti) el.querySelector('.is-duyuru').textContent = 'Kasa taştı.'; gosteri = r.adim.length ? { adim: r.adim, t: performance.now() } : null; p = null; if (!gosteri) yeni(); yaz(); bildir();
  }
  function ciz3(t) {
    const g = gosteri; const sure = sakin ? 120 : 420; const a = g?.adim[Math.floor((t - g.t) / sure)]; if (g && !a) { gosteri = null; yeni(); } const oran = a ? ((t - g.t) % sure) / sure : 0; const h = p ? kat(p.l, p.x) : null;
    uc.ciz({ kasa: a ? a.kasa : n.durum.kasa, gider: new Set(a?.giden.map(([x, y]) => x * 99 + y)), oran, p, h: p && h + boyu() > 0 ? h : null, t }); arti.hidden = !a; if (!a) return;
    const [ox, oy] = a.giden.reduce(([q, w], [x, y]) => [q + x / a.giden.length, w + y / a.giden.length], [0, 0]); arti.textContent = `+${a.puan}`; arti.style.left = `${Math.min(82, Math.max(18, ((ox + 0.5) / EN) * 100))}%`; arti.style.top = `${((UST + BOY - oy) / (UST + BOY)) * 100 - oran * 6}%`;
  }
  function ciz(t) {
    if (uc) { ciz3(t); return; }
    c.clearRect(0, 0, EN * H, (BOY + UST) * H); c.save(); c.translate(0, UST * H); c.fillStyle = '#4a4436'; c.fillRect(0, 0, EN * H, BOY * H); c.fillStyle = '#423c2f'; for (let x = 0; x < EN; x += 2) c.fillRect(x * H, 0, H, BOY * H);
    const g = gosteri; const sure = sakin ? 120 : 420; const i = g ? Math.floor((t - g.t) / sure) : 0; const a = g?.adim[i]; const kasa = a ? a.kasa : n.durum.kasa; if (g && !a) { gosteri = null; yeni(); }
    const gider = new Set(a?.giden.map(([x, y]) => x * 99 + y)); const oran = a ? ((t - g.t) % sure) / sure : 0;
    kasa.forEach((s, x) => s.forEach((m, y) => { if (m == null) return; const X = x * H; const Y = (BOY - 1 - y) * H; if (!gider.has(x * 99 + y)) { kutuCiz(c, m, X, Y); return; } c.save(); if (oran > 0.35) { c.globalAlpha = 1 - (oran - 0.35) / 0.65; c.translate((oran - 0.35) * H * 3, 0); } kutuCiz(c, m, X, Y); c.strokeStyle = '#fffaf0'; c.lineWidth = 4; c.strokeRect(X + 2, Y + 2, H - 4, H - 4); c.restore(); }));
    c.strokeStyle = '#141210'; c.lineWidth = 3; c.beginPath(); kasa.forEach((s, x) => s.forEach((m, y) => { if (m == null) return; const X = x * H; const Y = (BOY - 1 - y) * H; if (kasa[x + 1]?.[y] !== m && x + 1 < EN) { c.moveTo(X + H, Y); c.lineTo(X + H, Y + H); } if (x && kasa[x - 1][y] !== m) { c.moveTo(X, Y); c.lineTo(X, Y + H); } if (s[y + 1] !== m) { c.moveTo(X, Y); c.lineTo(X + H, Y); } })); c.stroke();
    if (a) { c.font = '400 30px "Archivo Black",sans-serif'; c.textAlign = 'center'; const [ox, oy] = a.giden.reduce(([q, w], [x, y]) => [q + x / a.giden.length, w + y / a.giden.length], [0, 0]); const X = Math.min(EN * H - 55, Math.max(55, (ox + 0.5) * H)); const Y = (BOY - oy) * H - oran * 26; c.lineWidth = 7; c.strokeText(`+${a.puan}`, X, Y); c.fillStyle = '#ffd23f'; c.fillText(`+${a.puan}`, X, Y); }
    if (p) { const h = kat(p.l, p.x); if (h + boyu() > 0) { c.globalAlpha = 0.9; c.setLineDash([7, 6]); c.lineWidth = 3; c.strokeStyle = '#ffd23f'; for (const [q, w] of p.l) c.strokeRect((p.x + q) * H + 3, (h + w) * H + 3, H - 6, H - 6); c.setLineDash([]); c.globalAlpha = 1; } yukCiz(c, p.y, p.l, p.x * H, p.s * H); }
    c.restore(); for (let x = -1; x < EN * 2; x++) { c.fillStyle = x % 2 ? '#141210' : '#ffd23f'; c.beginPath(); const X = x * 20; const Y = UST * H; c.moveTo(X, Y); c.lineTo(X + 20, Y); c.lineTo(X + 26, Y - 6); c.lineTo(X + 6, Y - 6); c.fill(); }
  }
  function dongu(t) {
    if (kapandi || !el.isConnected) { kosuyor = false; return; } const ara = Math.min(t - son, 120); son = t;
    if (p && !gosteri) { p.s += ara / hiz(); const h = kat(p.l, p.x); if (p.s >= h) { p.s = h; p.bek = (p.bek ?? 0) + ara; if (p.bek > 380) birak(); } else p.bek = 0; } ciz(t); requestAnimationFrame(dongu);
  }
  n.surdur = () => { if (!kosuyor && !kapandi) { kosuyor = true; son = performance.now(); requestAnimationFrame(dongu); } };
  const is = { sol: () => kaydir(-1), sag: () => kaydir(1), don: dondur, in: birak };
  let tekrar = null; const dur = () => { clearInterval(tekrar); tekrar = null; };
  el.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('[data-t]')?.dataset.t; if (t) { e.preventDefault(); dur(); is[t](); if (t === 'sol' || t === 'sag') { const b = performance.now(); tekrar = setInterval(() => { if (performance.now() - b > 220) is[t](); }, 60); } return; }
    if (e.target === tuval && p) { const k = tuval.getBoundingClientRect().width / EN; yazi = { x: e.clientX, y: e.clientY, k, bx: p.x, t: performance.now(), kay: false, yuk: n.durum.n }; tuval.setPointerCapture?.(e.pointerId); }
  });
  el.addEventListener('pointermove', (e) => { if (!yazi || !p || yazi.yuk !== n.durum.n) return; const h = Math.round((e.clientX - yazi.x) / yazi.k); if (h) yazi.kay = true; while (p.x !== yazi.bx + h && kaydir(Math.sign(yazi.bx + h - p.x))); });
  const kalk = (e) => { dur(); const y = yazi; yazi = null; if (!y || !p || y.yuk !== n.durum.n || e.type === 'pointercancel') return; const dy = e.clientY - y.y; const dx = Math.abs(e.clientX - y.x); if (dy > 46 && dy > dx * 1.2 && performance.now() - y.t < 600) birak(); else if (!y.kay && dy < 20) dondur(); };
  el.addEventListener('pointerup', kalk); el.addEventListener('pointercancel', kalk); window.addEventListener('pointerup', dur); el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('click', (e) => { const t = e.target.closest('[data-t]')?.dataset.t; if (t && e.detail === 0) is[t](); }); // klavyeyle basılan düğme
  const tus = (e) => { if (!el.isConnected || e.target.closest?.('input,textarea,button')) return; const t = { ArrowLeft: 'sol', ArrowRight: 'sag', ArrowUp: 'don', ArrowDown: 'in', ' ': 'in' }[e.key]; if (t) { e.preventDefault(); is[t](); } }; document.addEventListener('keydown', tus);
  n.kapat = () => { kapandi = true; uc?.kapat(); dur(); document.removeEventListener('keydown', tus); window.removeEventListener('pointerup', dur); }; yeni(); yaz(); return n;
}
const YARDIM = `<p class="not">Parmağınla sağa sola sürükle, dokununca döner, hızla aşağı çekince iner. Aynı maldan en az ${ESIK} kutu yan yana gelince sevk edilir; büyük sevkiyat ve zincir daha çok puandır. Vinç, üstüne konduğu malın hepsini kaldırır.</p>`;
let malHtml = null; const mallar = () => (malHtml ??= `<p class="is-mallar">${MAL.map((a, m) => `<span><img src="${malResmi(m)}" alt="" width="24" height="24">${a}</span>`).join('')}</p>`);

const kayitAdi = (id) => `garaj-istif-${id}`; const oku = (k) => { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } }; const sakla = (k, v) => { try { localStorage.setItem(k, v); } catch { /* yok say */ } };
/** Masadaki yarış: herkes aynı yükleri aynı sırayla dizer. */
export const istif = {
  not: (o, i) => `${sayi(o.s.oyuncu[i].puan)} puan`,
  ciz(e) {
    const { s, b, yerel, id } = e; const oynar = b >= 0 && s.aktif[b] && !s.bitti; const benim = b >= 0 ? s.oyuncu[b] : null;
    if (oynar && !yerel.istif) { const k = oku(kayitAdi(id)); yerel.istif = istifOyunu({ tohum: s.tohum, adet: s.adet, log: k, bildir: () => { sakla(kayitAdi(id), yerel.istif.log); yerel.gonder?.(); if (yerel.istif.durum.bitti) yerel.ciz?.(); } }); }
    if (!oynar && yerel.istif) { yerel.istif.kapat(); yerel.istif = null; } const y = yerel.istif; const bitti = y?.durum.bitti;
    if (y && !bitti) queueMicrotask(() => { const yer = document.querySelector('[data-istif]'); if (yer && y.el.parentNode !== yer) yer.append(y.el); y.surdur(); if (!yerel.kaydi) { yerel.kaydi = true; setTimeout(() => document.querySelector('.is-tablo')?.scrollIntoView({ block: 'start' }), 80); } });
    const sira = s.oyuncu.map((x, i) => ({ i, p: i === b && y ? y.durum.puan : x.puan, n: i === b && y ? y.durum.n : x.n, d: x.bitti })).sort((x, z) => z.p - x.p);
    return `<p class="km-sure">Kalan süre ${e.saat}</p><ol class="is-tablo ${[2, 4].includes(sira.length) ? 'iki' : ''}">${sira.map((x) => `<li class="${x.i === b ? 'ben' : ''} ${s.aktif[x.i] ? '' : 'yok'}">${e.av(x.i)}<span>${x.i === b ? 'Sen' : e.ad(x.i).split(' ')[0]}</span><b>${sayi(x.p)} <small>${!s.aktif[x.i] ? 'kalktı' : x.d ? 'bitirdi' : `${x.n}/${s.adet}`}</small></b></li>`).join('')}</ol>
      ${y && !bitti ? `<div data-istif></div>${mallar()}` : oynar ? `<p class="ms-durum" role="status">${benim.n >= s.adet || y?.durum.n >= s.adet ? 'Bütün yükleri dizdin.' : 'Kasan taştı.'} Diğerleri bekleniyor.</p>` : ''}${s.bitti ? '' : YARDIM}`;
  },
  /** Yerleştirmeleri beşer beşer, oyun ya da süre biterken hemen gönderir. */
  sonra({ o, b, yerel, oyna, ciz, kalan }) {
    const y = yerel.istif; yerel.ciz = ciz; if (!y) return; yerel.son = { o, b };
    yerel.gonder = async (hemen = false) => { const n = yerel.son.o.s.oyuncu[b].n; const l = y.log.slice(n); if (!l || yerel.gidiyor || !(hemen || l.length >= 5 || y.durum.bitti || kalan() < 20000)) return; yerel.gidiyor = true; await oyna(`y|${n}|${l.slice(0, 120)}`, [], true); yerel.gidiyor = false; if (y.durum.bitti && yerel.son.o.s.oyuncu[b].n < y.log.length) setTimeout(() => yerel.gonder(true), 800); };
    if (y.durum.bitti) yerel.gonder(true);
  },
  tikla() {},
  kapat: (yerel) => yerel.istif?.kapat(),
};

/** Tek başına antrenman: coinsiz, en iyi puan bu telefonda saklanır. */
export function istifSayfasi(kok) {
  let oyun = null; let uzun = 2; let kapandi = false; const rekor = () => Number(oku(`garaj-istif-rekor-${uzun}`)) || 0;
  const cerceve = (ic) => { kok.innerHTML = `<div class="on-sayfa ms-sayfa"><div class="oyunust"><a class="kucuk geri" href="#salon">← Salon</a><h2>İstif</h2></div>${ic}</div>`; };
  const bas = () => { oyun?.kapat(); oyun = istifOyunu({ tohum: `tek${Math.random()}`, adet: UZUNLUK[uzun][1], bildir: () => { if (oyun.durum.bitti) setTimeout(() => { if (!kapandi && oyun?.durum.bitti) bitti(); }, 900); } }); cerceve(`<div data-istif></div>${mallar()}${YARDIM}`); kok.querySelector('[data-istif]').append(oyun.el); oyun.surdur(); };
  const giris = (ust) => cerceve(`${ust}<section class="kart sl-ac"><div><b id="is-u">Kaç yük?</b><div class="sl-secenek" role="group" aria-labelledby="is-u">${Object.entries(UZUNLUK).map(([k, [a]]) => `<button class="kucuk ${uzun === Number(k) ? 'secili' : ''}" aria-pressed="${uzun === Number(k)}" data-uzun="${k}">${a}</button>`).join('')}</div></div><p>En iyi puanın: <b>${sayi(rekor())}</b></p><button class="ana id-yatir" data-bas>${ust ? 'Yeniden oyna' : 'Başla'}</button><p class="not">Antrenman coinsizdir, en iyi puanın bu telefonda saklanır. Coinle yarışmak için salondan İstif masası aç.</p></section>${mallar()}${YARDIM}`);
  const bitti = () => { const p = oyun.durum.puan; const eski = rekor(); if (p > eski) { efekt('kazan'); gorsel('konfeti'); } if (p > eski) sakla(`garaj-istif-rekor-${uzun}`, String(p)); const tam = oyun.durum.n >= UZUNLUK[uzun][1]; oyun.kapat(); oyun = null; giris(`<section class="kart ms-sonuc ${p > eski ? 'kazandi' : ''}" role="status"><h3>${sayi(p)} puan</h3><p>${p > eski ? 'Yeni rekorun bu. ' : ''}${tam ? 'Bütün yükleri dizdin.' : 'Kasa taştı.'}</p></section>`); };
  kok.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.uzun) { uzun = Number(b.dataset.uzun); giris(''); } if ('bas' in b.dataset) bas(); });
  giris(''); return () => { kapandi = true; oyun?.kapat(); };
}
export const ISTIF_SIMGE = '<svg class="tas" viewBox="0 0 45 45" aria-hidden="true"><g stroke="#141210" stroke-width="2.4" stroke-linejoin="round"><path d="M3 14h25v21H3z" fill="#4a4436"/><path d="M5 25h10v10H5zM5 15h10v10H5z" fill="#d99a35"/><path d="M15 25h10v10H15z" fill="#c9332a"/><path d="M28 20h8l6 8v7H28z" fill="#ffd23f"/><path d="M14 2h10v10H14z" fill="#2f6db5"/></g><circle cx="11" cy="37" r="5" fill="#141210"/><circle cx="34" cy="37" r="5" fill="#141210"/><circle cx="11" cy="37" r="1.800" fill="#fffaf0"/><circle cx="34" cy="37" r="1.800" fill="#fffaf0"/></svg>';
