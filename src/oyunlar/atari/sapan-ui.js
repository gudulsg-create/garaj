import { efekt } from '../../platform/efekt.js';
import { gorsel, yerinde } from '../../platform/efekt-gorsel.js';
// Garaj — Yastık Sapanı ekranı.
import { W, H, YER, SAPAN, CEKME, TOP_R, BOLUMLER, sapanKur, sapanAdim, firlat, yetenek, yolIzle, YILDIZ } from './sapan.js';
import { cerceve, kutu, perde, tuval, dongu, kafa, daire, kutuCiz, rekorAl, rekorYaz, sayi, ucanYazi } from './sahne.js';
import { siraKur } from './sira.js';
import { sapanSahne, DIK } from './sapan-uc.js';

const toplam = () => BOLUMLER.reduce((t, _, b) => t + rekorAl(`sapan-p${b}`), 0); // bölümlerin en iyi puanları toplanır
const AD = { yastik: 'Yastık', basket: 'Basket topu', puf: 'Puf' }; const IS = { yastik: 'Uçarken dokun: kabarır.', basket: 'Uçarken dokun: aşağı smaç.', puf: 'Uçarken dokun: ileri atılır.' }; const TOP_RENK = { yastik: '#7a4f9e', basket: '#e07b2c', puf: '#d9643f' };
const yildizlar = (n) => '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);

export function baslat(kok) {
  const yolu = yolIzle();
  const yuz = kafa(); let acik = Math.min(BOLUMLER.length - 1, rekorAl('sapan')); let s = sapanKur(acik); let cek = null; let kaynak = null; let son = 'nisan';
  kok.innerHTML = cerceve('Yastık Sapanı', kutu('Bölüm', 'bolum') + kutu('Atış', 'atis') + kutu('Puan', 'puan'), '<div class="at-alan yatay"><canvas aria-label="Yastık Sapanı oyun alanı"></canvas><div class="ys-cins"></div><div class="at-perde"></div></div><div class="at-bolumler" role="group" aria-label="Bölüm seç"></div><button type="button" class="kucuk" data-is="tekrar">Bölümü baştan al</button>', 'Parmağını geriye çekip bırak; uçarken ekrana dokunursan atışın özel gücü çalışır. Bütün gazoz kutularını devir. Sıralamada her bölümdeki en iyi puanların toplanır.');
  const sahne = sapanSahne(kok.querySelector('canvas'), yuz); const { c, g, nokta } = tuval(kok, W, H, !sahne); const yaz = (k, v) => { kok.querySelector(`b[data-${k}]`).textContent = sayi(v); };
  const alan = kok.querySelector('.at-alan'); const cinsYazi = kok.querySelector('.ys-cins'); let sonCins = null; const gorulen = new WeakSet();
  const bolumler = () => { kok.querySelector('.at-bolumler').innerHTML = BOLUMLER.map((b, i) => `<button type="button" data-bolum="${i}" aria-label="Bölüm ${i + 1}: ${b.ad}" ${i > acik ? 'disabled' : ''} ${i === s.bolum ? 'aria-current="true"' : ''}>${i + 1}<small aria-hidden="true">${rekorAl(`sapan-y${i}`) ? '★'.repeat(rekorAl(`sapan-y${i}`)) : '·'}</small></button>`).join(''); };
  const ac = (b) => { s = sapanKur(b); son = 'nisan'; cek = null; perde(kok); bolumler(); }; ac(acik); const sira = siraKur(kok, 'sapan', toplam);

  // Dik ekranda 3B sahne yukarı ve aşağı uzar; eni değişmez.
  const dikMi = matchMedia('(orientation:portrait)'); let dik = false; const yon = () => { dik = !!sahne && dikMi.matches; alan.classList.toggle('uzun', dik); }; yon(); dikMi.addEventListener('change', yon);
  const oranY = (y) => (dik ? (y + DIK.ust) / (H + DIK.ust + DIK.alt) : y / H); const parmak = (e) => { const n = nokta(e); return dik ? { x: n.x, y: (n.y / H) * (H + DIK.ust + DIK.alt) - DIK.ust } : n; };

  const cisim = (o) => { // 3B açılmayan telefonda düz çizim
    g.save(); g.translate(o.x, o.y); g.rotate(o.aci ?? 0); const [w, h] = [o.w, o.h]; const x = -w / 2; const y = -h / 2;
    if (o.tur === 'demir') { kutuCiz(g, x, y, w, h, 4, '#8a4f24', '#5b3216'); kutuCiz(g, x + 5, y + 6, w - 10, h - 12, 3, '#b0713f'); }
    else if (o.tur === 'kasa') { kutuCiz(g, x + 1, y + 1, w - 2, h - 2, 3, '#c9955c', '#7a5023'); g.fillStyle = '#e8cf9f'; if (w > h) g.fillRect(x + 3, -2, w - 6, 4); else g.fillRect(-2, y + 3, 4, h - 6); }
    else { kutuCiz(g, x + 1, y + 1, w - 2, h - 2, 5, ['#2a9d9a', '#e8694a', '#7a4f9e'][o.id % 3], '#2a2320'); g.fillStyle = '#fff3d6'; g.fillRect(x + 2, -6, w - 4, 12); }
    g.restore();
  };
  const mermi = (cins, x, y, a, r) => { daire(g, x, y, r + 1, '#2a2320'); daire(g, x, y, r, TOP_RENK[cins]); g.save(); g.translate(x, y); g.rotate(a); yuz.ciz(g, r * 0.6); g.restore(); };
  const arka = () => { g.fillStyle = '#5d8b88'; g.fillRect(0, 0, W, H); g.fillStyle = '#b87a48'; g.fillRect(0, 270, W, 110); kutuCiz(g, 250, 60, 170, 96, 8, '#1f7a4a', '#17161c'); kutuCiz(g, 210, 250, 260, 100, 24, '#2f7f86'); g.fillStyle = '#a8683a'; g.fillRect(0, YER, W, H - YER); };
  const cizgi = (renk, kalin, ...l) => { g.strokeStyle = renk; g.lineWidth = kalin; g.beginPath(); l.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); };

  const dur = dongu(1 / 120, (dt) => {
    sapanAdim(s, dt);
    for (const p of s.pat) {
      if (gorulen.has(p)) continue; gorulen.add(p); const [x, y] = [p.x / W, oranY(p.y)];
      if (p.tur === 'teneke') { efekt('teneke'); yerinde('kivilcim', c, x, y); ucanYazi(alan, '+100', x, y, 'guclu'); }
      else if (p.tur === 'kasa') { efekt('kart'); yerinde('toz', c, x, y); }
      else if (p.tur === 'yetenek') { efekt('firlat', { perde: 0.7 }); yerinde('yildiz', c, x, y); }
      else efekt('tas', { ses: Math.min(1, 0.3 + (p.guc ?? 0) / 900) });
    }
    if (s.durum === son) return; son = s.durum;
    if (s.durum === 'kaybetti') sira.bitti(0);
    if (s.durum === 'kaybetti') perde(kok, 'Atış bitti', `${s.cisim.filter((x) => x.tur === 'teneke').length} kutu ayakta kaldı.`, [['tekrar', 'Tekrar dene']]);
    if (s.durum !== 'kazandi') return; if (rekorYaz(`sapan-p${s.bolum}`, s.puan)) { efekt('rekor'); gorsel('konfeti'); } rekorYaz(`sapan-y${s.bolum}`, YILDIZ(s)); sira.bitti(s.puan); const sonraki = s.bolum + 1; const var_ = sonraki < BOLUMLER.length; if (var_) { rekorYaz('sapan', sonraki); acik = Math.max(acik, sonraki); } bolumler();
    perde(kok, var_ ? 'Sehpa temiz!' : 'Bütün bölümler bitti!', `<span class="ys-yildiz">${yildizlar(YILDIZ(s))}</span><br>${sayi(s.puan)} puan, ${s.atis} atış arttı.`, var_ ? [['sonraki', 'Sonraki bölüm'], ['tekrar', 'Tekrar']] : [['tekrar', 'Tekrar oyna']]);
  }, () => {
    yaz('bolum', s.bolum + 1); yaz('atis', s.atis); yaz('puan', s.puan); const cins = s.top?.cins ?? s.sira[0] ?? null; if (cins !== sonCins) { sonCins = cins; cinsYazi.innerHTML = cins ? `<b>${AD[cins]}</b> ${IS[cins]}` : ''; } if (sahne) { sahne.ciz(s, cek, dik); return; } // 3B açılmayan telefonda düz çizim
    arka(); const { x: X, y: Y } = SAPAN; const bekliyor = s.durum === 'nisan'; const m = cek ? { x: X - cek.x, y: Y - cek.y } : { x: X, y: Y }; const uc = [m.x - (bekliyor ? 8 : 0), m.y];
    g.lineCap = 'round'; cizgi('#9a5a2a', 10, [X, YER], [X, Y + 34], [X + 20, Y - 6]); cizgi('#f07a35', 6, [X + 20, Y - 6], uc); if (bekliyor && s.sira[0]) mermi(s.sira[0], m.x, m.y, 0, TOP_R); cizgi('#f07a35', 6, [X - 20, Y - 6], uc); cizgi('#b0713f', 10, [X, Y + 34], [X - 20, Y - 6]);
    if (cek && Math.hypot(cek.x, cek.y) > 14) yolu(s, cek.x, cek.y, performance.now()).forEach((p, i) => daire(g, p.x, p.y, 4.5 - i * 0.25, '#fff6e0'));
    s.sira.slice(bekliyor ? 1 : 0).forEach((q, i) => daire(g, 16 + i * 19, YER + 21, 8, TOP_RENK[q]));
    s.cisim.forEach(cisim); if (s.top) mermi(s.top.cins, s.top.x, s.top.y, s.top.aci, s.top.r);
    for (const p of s.pat) { g.globalAlpha = Math.max(0, 1 - p.t * 2); g.fillStyle = p.tur === 'teneke' ? '#2a9d9a' : '#c9955c'; for (let i = 0; i < 7; i++) { const a = i * 0.9 + p.x; const u = p.t * 130; g.fillRect(p.x + Math.cos(a) * u - 4, p.y + Math.sin(a) * u + p.t * p.t * 200 - 4, 8, 8); } g.globalAlpha = 1; }
  });
  c.addEventListener('pointerdown', (e) => { if (s.durum === 'ucus') { e.preventDefault(); yetenek(s); return; } if (s.durum !== 'nisan') return; e.preventDefault(); kaynak = parmak(e); cek = { x: 0, y: 0 }; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', (e) => { if (!cek) return; const n = parmak(e); const x = kaynak.x - n.x; const y = kaynak.y - n.y; const o = Math.min(1, CEKME / (Math.hypot(x, y) || 1)); if (Math.hypot(cek.x,cek.y) <= 14 && Math.hypot(x,y) > 14) efekt('ger'); cek = { x: x * o, y: y * o }; });
  c.addEventListener('pointerup', () => { if (cek && Math.hypot(cek.x, cek.y) > 14 && firlat(s, cek.x, cek.y)) efekt('firlat'); cek = null; }); c.addEventListener('pointercancel', () => { cek = null; });
  kok.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.bolum) ac(Number(b.dataset.bolum)); else if (b.dataset.is) ac(b.dataset.is === 'sonraki' ? s.bolum + 1 : s.bolum); });
  const tus = (e) => { if (e.code !== 'Space' || s.durum !== 'ucus' || e.target.closest?.('a,button')) return; e.preventDefault(); yetenek(s); }; document.addEventListener('keydown', tus);
  return () => { dikMi.removeEventListener('change', yon); dur(); sahne?.kapat(); sira.kapat(); document.removeEventListener('keydown', tus); };
}
