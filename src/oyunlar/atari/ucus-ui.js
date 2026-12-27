import { efekt } from '../../platform/efekt.js';
import { gorsel, yerinde } from '../../platform/efekt-gorsel.js';
// Garaj — Uçan Kafa ekranı.
import { W, H, ZEMIN, KAFA_X, KAFA_R, ENGEL_W, ucusKur, ucusAdim, zipla, tut } from './ucus.js';
import { cerceve, kutu, perde, tuval, dongu, kafa, daire, kutuCiz, rekorAl, rekorYaz, sayi, ucanYazi } from './sahne.js';
import { siraKur } from './sira.js';
import { tumParmaklar } from './parmak.js';
import { ucusSahne } from './ucus-uc.js';

export function baslat(kok) {
  const yuz = kafa(); let s = ucusKur(); let kapandi = 0; const gorulen = new WeakSet();
  kok.innerHTML = cerceve('Uçan Kafa', kutu('Puan', 'puan') + kutu('Kapak', 'somun') + kutu('Rekor', 'rekor'), '<div class="at-alan dik"><canvas aria-label="Uçan Kafa oyun alanı"></canvas><div class="kl-guc uk-nefes" hidden><span>Süzül</span><i><u></u></i></div><div class="at-perde"></div></div>', 'Uçan senin profil fotoğrafın. Dokun: kanat çırp. Basılı tut: süzül. Minderin üstüne inersen seni havaya fırlatır. Her gazoz kapağı 2 puan, kıl payı geçiş 1 puan.');
  const sahne = ucusSahne(kok.querySelector('canvas'), yuz); const { c, g } = tuval(kok, W, H, !sahne); const yaz = (k, v) => { kok.querySelector(`[data-${k}]`).textContent = sayi(v); }; yaz('rekor', rekorAl('ucus'));
  perde(kok, 'Uçmaya hazır mısın?', 'Dokun, kanat çırp; basılı tut, süzül. Lambalara, minderlerin yanına ve yere çarpma.', [['basla', 'Başla']]);
  const sira = siraKur(kok, 'ucus', () => rekorAl('ucus'), (p) => { rekorYaz('ucus', p); yaz('rekor', rekorAl('ucus')); });
  const basla = () => { s = ucusKur(); perde(kok); zipla(s); efekt('zipla'); };

  const arka = () => {
    g.fillStyle = '#5d8b88'; g.fillRect(0, 0, W, H); g.fillStyle = '#b87a48'; g.fillRect(0, 400, W, H); const k = (s.yol * 0.4) % 260;
    for (let i = -1; i < 3; i++) { const x = i * 260 - k; kutuCiz(g, x + 20, 170, 120, 76, 6, '#1f7a4a', '#17161c'); kutuCiz(g, x + 10, 410, 150, 80, 18, '#2f7f86'); kutuCiz(g, x + 20, 392, 62, 60, 12, '#3b969c'); kutuCiz(g, x + 88, 392, 62, 60, 12, '#3b969c'); kutuCiz(g, x + 190, 420, 60, 70, 16, '#e9a044'); }
  };
  const engel = (e) => {
    const x = e.x - ENGEL_W / 2; const q = e.lamba; const say = Math.max(1, Math.round((ZEMIN - e.alt.y) / 28)); const h = (ZEMIN - e.alt.y) / say; for (let i = 0; i < say; i++) kutuCiz(g, x, ZEMIN - (i + 1) * h + (i === say - 1 ? e.alt.ez * 10 : 0), ENGEL_W, h, 11, ['#d9643f', '#2f8f96', '#f4b52a', '#7a4f9e', '#4f9a68'][(i + e.id) % 5], '#fff3d6');
    g.strokeStyle = '#2a2f38'; g.lineWidth = 3; g.beginPath(); g.moveTo(e.x, 0); g.lineTo(q.x - Math.sin(q.aci) * 38, q.y - 38); g.stroke(); g.save(); g.translate(q.x, q.y); g.rotate(-q.aci); g.fillStyle = '#f0a848'; g.beginPath(); g.moveTo(-ENGEL_W / 2, 0); g.lineTo(-14, -38); g.lineTo(14, -38); g.lineTo(ENGEL_W / 2, 0); g.fill(); g.restore();
    if (e.somun === null || e.somunAl) return; daire(g, e.x, e.somun, 13, '#ffc531'); daire(g, e.x, e.somun, 8, '#fffaf0'); daire(g, e.x, e.somun, 4, '#d8302f');
  };
  const alan = kok.querySelector('.at-alan'); const nef = kok.querySelector('.uk-nefes'); let basili = false; const SES = { kapak: ['metal', 'kivilcim'], yay: ['ger', 'toz'], kil: ['gecis', 'yildiz'], kalkan: ['zil', 'yildiz'], kirildi: ['teneke', 'kivilcim'] };
  const dur = dongu(1 / 60, (dt) => {
    const once = s.bitti; const gecis = s.gecilen; const nefes = s.nefes;
    ucusAdim(s, dt); s.suzuluyor = basili && s.nefes < nefes;
    if (s.gecilen > gecis) efekt('gecis');
    for (const p of s.pat ?? []) {
      if (gorulen.has(p)) continue; gorulen.add(p); const [x, y] = [p.x / W, p.y / H]; const [ses, gr] = SES[p.tur] ?? []; if (ses) efekt(ses, p.tur === 'kapak' ? { perde: 1 + Math.min(6, s.seri ?? 0) * 0.06 } : {}); if (gr) yerinde(gr, c, x, y);
      if (p.puan) ucanYazi(alan, p.tur === 'kil' ? `Kıl payı +${p.puan}` : p.tur === 'yay' ? `Hoop +${p.puan}` : `+${p.puan}`, x, y - 0.05, p.puan > 2 ? 'guclu' : ''); else if (p.tur === 'kirildi') ucanYazi(alan, 'Kalkan gitti', x, y - 0.05);
    }
    if (once || !s.bitti) return;
    efekt('patlama'); gorsel('sars'); yerinde('toz', c, KAFA_X/W, s.y/H);
    kapandi = performance.now(); const yeni = rekorYaz('ucus', s.puan); if (yeni) { efekt('rekor'); gorsel('konfeti'); } yaz('rekor', rekorAl('ucus')); sira.bitti(s.puan); perde(kok, yeni ? 'Yeni rekor!' : 'Çarptın', `${sayi(s.gecilen)} engel geçtin, ${sayi(s.puan)} puan.`, [['basla', 'Tekrar uç']]);
  }, () => {
    yaz('puan', s.puan); yaz('somun', s.somun); nef.hidden = !s.basladi || s.bitti || s.nefes > 0.98; nef.querySelector('u').style.width = `${(s.nefes ?? 1) * 100}%`; if (sahne) { sahne.ciz(s); return; } // 3B açılmayan telefonda düz çizim
    arka(); s.engel.forEach(engel); g.fillStyle = '#9a8a78'; g.fillRect(0, ZEMIN, W, H - ZEMIN); g.fillStyle = '#b5482f'; for (let i = -1; i < 4; i++) g.fillRect(i * 160 - (s.yol % 160), ZEMIN + 6, 100, 8);
    g.save(); g.translate(KAFA_X, s.y); g.rotate(s.aci ?? 0);
    g.fillStyle = '#d0523c'; g.beginPath(); g.moveTo(-10, 2); g.lineTo(-42, s.vy < 0 ? -16 : 4); g.lineTo(-32, 14); g.closePath(); g.fill(); daire(g, 0, 0, KAFA_R + 3, '#f4f1e8'); yuz.ciz(g, KAFA_R); g.restore();
  });
  const dokun = () => { if (s.basladi && !s.bitti) { zipla(s); tut(s, true); basili = true; efekt('zipla'); } }; const birak = () => { basili = false; tut(s, false); };
  tumParmaklar(c, (e) => { e.preventDefault(); dokun(); }, birak); const basabilir = () => !s.bitti || performance.now() - kapandi > 500; // çarparken süren dokunuşlar yeni uçuşu başlatmasın
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-is]') && basabilir()) basla(); });
  const tus = (e) => { if ((e.code !== 'Space' && e.code !== 'ArrowUp') || e.target.closest?.('a,button')) return; e.preventDefault(); if (e.repeat) return; if (!s.basladi || (s.bitti && basabilir())) basla(); else dokun(); };
  const kalk = (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') birak(); };
  document.addEventListener('keydown', tus); document.addEventListener('keyup', kalk); return () => { document.removeEventListener('keyup', kalk); dur(); sahne?.kapat(); sira.kapat(); document.removeEventListener('keydown', tus); };
}
