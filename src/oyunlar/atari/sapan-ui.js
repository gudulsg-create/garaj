import { efekt } from '../../platform/efekt.js';
import { gorsel, yerinde } from '../../platform/efekt-gorsel.js';
// Garaj — Lastik Sapanı ekranı.
import { W, H, YER, SAPAN, CEKME, TOP_R, BOLUMLER, sapanKur, sapanAdim, firlat, atisHizi } from './sapan.js';
import { cerceve, kutu, perde, tuval, dongu, kafa, lastik, daire, kutuCiz, rekorAl, rekorYaz, sayi } from './sahne.js';
import { siraKur } from './sira.js';
import { sapanSahne } from './sapan-uc.js';

const toplam = () => BOLUMLER.reduce((t, _, b) => t + rekorAl(`sapan-p${b}`), 0); // bölümlerin en iyi puanları toplanır

export function baslat(kok) {
  const yuz = kafa(); let acik = Math.min(BOLUMLER.length - 1, rekorAl('sapan')); let s = sapanKur(acik); let cek = null; let kaynak = null; let son = 'nisan';
  kok.innerHTML = cerceve('Lastik Sapanı', kutu('Bölüm', 'bolum') + kutu('Atış', 'atis') + kutu('Puan', 'puan'), '<div class="at-alan yatay"><canvas aria-label="Lastik Sapanı oyun alanı"></canvas><div class="at-perde"></div></div><div class="at-bolumler" role="group" aria-label="Bölüm seç"></div><button type="button" class="kucuk" data-is="tekrar">Bölümü baştan al</button>', 'Parmağını geriye çekip bırak. Bütün paslı tenekeleri devirince bölüm biter. Telefonu yan çevirirsen alan büyür. Sıralamada her bölümdeki en iyi puanların toplanır.');
  const sahne = sapanSahne(kok.querySelector('canvas'), yuz); const { c, g, nokta } = tuval(kok, W, H, !sahne); const yaz = (k, v) => { kok.querySelector(`b[data-${k}]`).textContent = sayi(v); };
  const bolumler = () => { kok.querySelector('.at-bolumler').innerHTML = BOLUMLER.map((b, i) => `<button type="button" data-bolum="${i}" aria-label="Bölüm ${i + 1}: ${b.ad}" ${i > acik ? 'disabled' : ''} ${i === s.bolum ? 'aria-current="true"' : ''}>${i + 1}</button>`).join(''); };
  const ac = (b) => { s = sapanKur(b); son = 'nisan'; cek = null; perde(kok); bolumler(); }; ac(acik); const sira = siraKur(kok, 'sapan', toplam);

  const cisim = (o) => {
    const x = o.x - o.w / 2; const y = o.y - o.h / 2;
    if (o.tur === 'demir') { kutuCiz(g, x, y, o.w, o.h, 4, '#5d6f7a', '#3a4852'); for (const a of [7, o.w - 7]) for (const b of [7, o.h - 7]) daire(g, x + a, y + b, 2.4, '#8fa3ae'); return; }
    if (o.tur === 'kasa') {
      kutuCiz(g, x + 1, y + 1, o.w - 2, o.h - 2, 3, '#c98f4e', '#7a5023'); g.strokeStyle = '#a36f35'; g.lineWidth = 2; g.beginPath();
      if (o.w > o.h * 1.5) for (let i = 1; i < 4; i++) { g.moveTo(x + (o.w * i) / 4, y + 3); g.lineTo(x + (o.w * i) / 4, y + o.h - 3); } else for (let i = 1; i < 3; i++) { g.moveTo(x + 3, y + (o.h * i) / 3); g.lineTo(x + o.w - 3, y + (o.h * i) / 3); }
      g.stroke(); return;
    }
    kutuCiz(g, x + 1, y + 1, o.w - 2, o.h - 1, 5, '#b5482e', '#6b2413'); g.fillStyle = '#d98a3d'; g.fillRect(x + 2, y + 11, o.w - 4, 11); g.fillStyle = '#e9c9a2'; g.fillRect(x + 5, y + 3, o.w - 10, 3);
    g.fillStyle = '#6b2413'; g.beginPath(); g.moveTo(o.x, y + 12); g.lineTo(o.x + 3.5, y + 17); g.arc(o.x, y + 17, 3.5, 0, Math.PI); g.closePath(); g.fill();
  };
  const mermi = (x, y, a) => { daire(g, x, y, TOP_R + 2, '#f4f1e8'); lastik(g, x, y, TOP_R + 1, a, '#ffd23f', 4); g.save(); g.translate(x, y); g.rotate(a); yuz.ciz(g, TOP_R * 0.7); g.restore(); };
  const arka = () => {
    g.fillStyle = '#f2d6a8'; g.fillRect(0, 0, W, H); g.fillStyle = '#e6c38c'; g.fillRect(0, 210, W, 170); g.fillStyle = '#d7b077'; for (let i = 0; i < 9; i++) g.fillRect(i * 80, 210, 3, 170);
    kutuCiz(g, 180, 40, 150, 90, 8, '#8fc1bd', '#5f7f7c'); g.fillStyle = '#5f7f7c'; g.fillRect(253, 40, 4, 90); g.fillStyle = '#6b5d52'; g.fillRect(0, YER, W, H - YER); g.fillStyle = '#58493f'; g.fillRect(0, YER, W, 5);
  };
  const cizgi = (renk, kalin, ...l) => { g.strokeStyle = renk; g.lineWidth = kalin; g.beginPath(); l.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); };

  const dur = dongu(1 / 120, (dt) => {
    sapanAdim(s, dt);
    for (const p of s.pat) {
      if (p.t !== 0) continue;
      if (p.tur === 'teneke') { efekt('teneke'); yerinde('kivilcim', c, p.x/W, p.y/H); }
      else { efekt('tas'); yerinde('toz', c, p.x/W, p.y/H); }
    }
    if (s.durum === son) return; son = s.durum;
    if (s.durum === 'kaybetti') sira.bitti(0);
    if (s.durum === 'kaybetti') perde(kok, 'Lastik bitti', `${s.cisim.filter((x) => x.tur === 'teneke').length} teneke ayakta kaldı.`, [['tekrar', 'Tekrar dene']]);
    if (s.durum !== 'kazandi') return; if (rekorYaz(`sapan-p${s.bolum}`, s.puan)) { efekt('rekor'); gorsel('konfeti'); } sira.bitti(s.puan); const sonraki = s.bolum + 1; const var_ = sonraki < BOLUMLER.length; if (var_) { rekorYaz('sapan', sonraki); acik = Math.max(acik, sonraki); } bolumler();
    perde(kok, var_ ? 'Tezgâh temiz!' : 'Garajın ustası sensin!', `${sayi(s.puan)} puan, ${s.atis} atış arttı.`, var_ ? [['sonraki', 'Sonraki bölüm'], ['tekrar', 'Tekrar']] : [['tekrar', 'Tekrar oyna']]);
  }, () => {
    yaz('bolum', s.bolum + 1); yaz('atis', s.atis); yaz('puan', s.puan); if (sahne) { sahne.ciz(s, cek); return; } // 3B açılmayan telefonda düz çizim
    arka(); const { x: X, y: Y } = SAPAN; const bekliyor = s.durum === 'nisan'; const m = cek ? { x: X - cek.x, y: Y - cek.y } : { x: X, y: Y }; const uc = [m.x - (bekliyor ? 8 : 0), m.y];
    g.lineCap = 'round'; cizgi('#3a4852', 10, [X, YER], [X, Y + 34], [X + 20, Y - 6]); cizgi('#c82c23', 6, [X + 20, Y - 6], uc); if (bekliyor) mermi(m.x, m.y, 0); cizgi('#c82c23', 6, [X - 20, Y - 6], uc); cizgi('#5d6f7a', 10, [X, Y + 34], [X - 20, Y - 6]);
    if (cek) { const v = atisHizi(cek.x, cek.y); for (let i = 1; i < 10; i++) { const z = i * 0.07; daire(g, X + v.vx * z, Y + v.vy * z + 310 * z * z, 4 - i * 0.25, '#58493f'); } }
    for (let i = 0; i < s.atis - (bekliyor ? 1 : 0); i++) lastik(g, 16 + i * 17, YER + 21, 8, 0, '#ffd23f', 4);
    s.cisim.forEach(cisim); if (s.top) mermi(s.top.x, s.top.y, s.top.aci);
    for (const p of s.pat) { g.globalAlpha = Math.max(0, 1 - p.t * 2); g.fillStyle = p.tur === 'teneke' ? '#b5482e' : '#c98f4e'; for (let i = 0; i < 7; i++) { const a = i * 0.9 + p.x; const u = p.t * 130; g.fillRect(p.x + Math.cos(a) * u - 4, p.y + Math.sin(a) * u + p.t * p.t * 200 - 4, 8, 8); } g.globalAlpha = 1; }
  });
  c.addEventListener('pointerdown', (e) => { if (s.durum !== 'nisan') return; e.preventDefault(); kaynak = nokta(e); cek = { x: 0, y: 0 }; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', (e) => { if (!cek) return; const n = nokta(e); const x = kaynak.x - n.x; const y = kaynak.y - n.y; const o = Math.min(1, CEKME / (Math.hypot(x, y) || 1)); if (Math.hypot(cek.x,cek.y) <= 14 && Math.hypot(x,y) > 14) efekt('ger'); cek = { x: x * o, y: y * o }; });
  c.addEventListener('pointerup', () => { if (cek && Math.hypot(cek.x, cek.y) > 14 && firlat(s, cek.x, cek.y)) efekt('firlat'); cek = null; }); c.addEventListener('pointercancel', () => { cek = null; });
  kok.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.bolum) ac(Number(b.dataset.bolum)); else if (b.dataset.is) ac(b.dataset.is === 'sonraki' ? s.bolum + 1 : s.bolum); });
  return () => { dur(); sahne?.kapat(); sira.kapat(); };
}
