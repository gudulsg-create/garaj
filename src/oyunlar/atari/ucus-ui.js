import { efekt } from '../../platform/efekt.js';
import { gorsel, yerinde } from '../../platform/efekt-gorsel.js';
// Garaj — Uçan Kafa ekranı.
import { W, H, ZEMIN, KAFA_X, KAFA_R, ENGEL_W, ucusKur, ucusAdim, zipla } from './ucus.js';
import { cerceve, kutu, perde, tuval, dongu, kafa, daire, kutuCiz, rekorAl, rekorYaz, sayi } from './sahne.js';
import { siraKur } from './sira.js';
import { ucusSahne } from './ucus-uc.js';

export function baslat(kok) {
  const yuz = kafa(); let s = ucusKur(); let kapandi = 0;
  kok.innerHTML = cerceve('Uçan Kafa', kutu('Puan', 'puan') + kutu('Somun', 'somun') + kutu('Rekor', 'rekor'), '<div class="at-alan dik"><canvas aria-label="Uçan Kafa oyun alanı"></canvas><div class="at-perde"></div></div>', 'Uçan senin profil fotoğrafın; yoksa adının baş harfi. Her somun 2 puan.');
  const sahne = ucusSahne(kok.querySelector('canvas'), yuz); const { c, g } = tuval(kok, W, H, !sahne); const yaz = (k, v) => { kok.querySelector(`[data-${k}]`).textContent = sayi(v); }; yaz('rekor', rekorAl('ucus'));
  perde(kok, 'Uçmaya hazır mısın?', 'Ekrana dokun, zıpla. Lastiklere, motorlara ve yere çarpma.', [['basla', 'Başla']]);
  const sira = siraKur(kok, 'ucus', () => rekorAl('ucus'), (p) => { rekorYaz('ucus', p); yaz('rekor', rekorAl('ucus')); });
  const basla = () => { s = ucusKur(); perde(kok); zipla(s); efekt('zipla'); };

  const arka = () => {
    g.fillStyle = '#254a54'; g.fillRect(0, 0, W, H); const k = (s.yol * 0.35) % 180;
    for (let i = -1; i < 4; i++) {
      const x = i * 180 - k; kutuCiz(g, x + 20, 110, 90, 64, 6, '#f3c77a'); g.fillStyle = '#254a54'; g.fillRect(x + 63, 110, 4, 64); g.fillRect(x + 20, 140, 90, 4);
      g.fillStyle = '#1c3a43'; g.fillRect(x + 8, 330, 130, 8); for (let j = 0; j < 4; j++) kutuCiz(g, x + 16 + j * 31, 300 + (j % 2) * 8, 22, 30 - (j % 2) * 8, 3, ['#c9583f', '#d9a441', '#6f9a8d', '#8d6a9a'][j]);
    }
  };
  const engel = (e) => {
    const x = e.x - ENGEL_W / 2; const ust = e.orta - e.a / 2; const alt = e.orta + e.a / 2;
    g.strokeStyle = '#aab4b8'; g.lineWidth = 4; g.setLineDash([9, 5]); for (const d of [16, ENGEL_W - 16]) { g.beginPath(); g.moveTo(x + d, 0); g.lineTo(x + d, ust - 44); g.stroke(); } g.setLineDash([]);
    kutuCiz(g, x + 8, ust - 52, ENGEL_W - 16, 14, 4, '#8b979c'); kutuCiz(g, x, ust - 40, ENGEL_W, 40, 8, '#d0523c', '#7d2b1e'); for (let i = 0; i < 3; i++) kutuCiz(g, x + 9 + i * 16, ust - 31, 11, 22, 3, '#8f3325');
    for (let y = ZEMIN; y > alt + 1; y -= 22) { const h = Math.min(22, y - alt); kutuCiz(g, x, y - h, ENGEL_W, h, Math.min(9, h / 2), '#23272c', '#11151a'); g.fillStyle = '#4b545d'; for (let i = 0; i < 5; i++) g.fillRect(x + 9 + i * 10, y - h / 2 - 2, 5, 4); }
    if (e.somun === null) return;
    g.save(); g.translate(e.x, e.somun); g.rotate(s.yol / 60); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos((i * Math.PI) / 3) * 13, Math.sin((i * Math.PI) / 3) * 13); g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); daire(g, 0, 0, 5.5, '#254a54'); g.restore();
  };
  const dur = dongu(1 / 60, (dt) => {
    const once = s.bitti; const gecis = s.gecilen; const somun = s.somun;
    ucusAdim(s, dt);
    if (s.gecilen > gecis) efekt('gecis');
    if (s.somun > somun) { efekt('metal'); yerinde('kivilcim', c, KAFA_X/W, s.y/H); }
    if (once || !s.bitti) return;
    efekt('patlama'); gorsel('sars'); yerinde('toz', c, KAFA_X/W, s.y/H);
    kapandi = performance.now(); const yeni = rekorYaz('ucus', s.puan); if (yeni) { efekt('rekor'); gorsel('konfeti'); } yaz('rekor', rekorAl('ucus')); sira.bitti(s.puan); perde(kok, yeni ? 'Yeni rekor!' : 'Çarptın', `${sayi(s.gecilen)} engel geçtin, ${sayi(s.puan)} puan.`, [['basla', 'Tekrar uç']]);
  }, () => {
    yaz('puan', s.puan); yaz('somun', s.somun); if (sahne) { sahne.ciz(s); return; } // 3B açılmayan telefonda düz çizim
    arka(); s.engel.forEach(engel); g.fillStyle = '#5c5048'; g.fillRect(0, ZEMIN, W, H - ZEMIN); g.fillStyle = '#ffd23f'; for (let i = -1; i < 10; i++) g.fillRect(i * 44 - (s.yol % 44), ZEMIN + 6, 24, 6);
    g.save(); g.translate(KAFA_X, s.y); g.rotate(Math.max(-0.35, Math.min(0.9, s.vy / 700)));
    g.fillStyle = '#d0523c'; g.beginPath(); g.moveTo(-10, 2); g.lineTo(-42, s.vy < 0 ? -16 : 4); g.lineTo(-32, 14); g.closePath(); g.fill(); daire(g, 0, 0, KAFA_R + 3, '#f4f1e8'); yuz.ciz(g, KAFA_R); g.restore();
  });
  const dokun = () => { if (s.basladi && !s.bitti) { zipla(s); efekt('zipla'); } };
  c.addEventListener('pointerdown', (e) => { e.preventDefault(); dokun(); });
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-is]')) basla(); });
  const tus = (e) => { if ((e.code !== 'Space' && e.code !== 'ArrowUp') || e.target.closest?.('a,button')) return; e.preventDefault(); if (e.repeat) return; if (!s.basladi || (s.bitti && performance.now() - kapandi > 500)) basla(); else dokun(); };
  document.addEventListener('keydown', tus); return () => { dur(); sahne?.kapat(); sira.kapat(); document.removeEventListener('keydown', tus); };
}
