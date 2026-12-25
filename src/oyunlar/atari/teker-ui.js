import { efekt } from '../../platform/efekt.js';
import { gorsel, yerinde } from '../../platform/efekt-gorsel.js';
// Garaj — Teker Düşür ekranı.
import { W, H, CIZGI, BIRAKMA_Y, TEKER, tekerKur, tekerAdim, birak, sigdir } from './teker.js';
import { cerceve, kutu, perde, tuval, dongu, lastik, daire, rekorAl, rekorYaz, sayi } from './sahne.js';
import { siraKur } from './sira.js';
import { tekerSahne } from './teker-uc.js';

const RENK = ['#c9d2d6', '#e8785a', '#58b09c', '#f0b93a', '#6c9bd2', '#d4574a', '#a7b4bb', '#8fa35a', '#e08a3c', '#ffd23f'];
const teker = (g, k, x, y, a = 0) => { if (k) lastik(g, x, y, TEKER[k].r, a, RENK[k], 3 + (k % 5)); else { daire(g, x, y, TEKER[0].r, '#7f8c93'); daire(g, x - 4, y - 4, 4, '#fff'); } };

export function baslat(kok) {
  let s = tekerKur(); let x = W / 2; let basti = false; let basladi = false; let sonSira = -1;
  kok.innerHTML = cerceve('Teker Düşür', kutu('Puan', 'puan') + '<span>Sıradaki<canvas width="88" height="88" data-sirada></canvas></span>' + kutu('Rekor', 'rekor'), '<div class="at-alan dik teker"><canvas aria-label="Teker Düşür oyun alanı"></canvas><div class="at-perde"></div></div>', `Küçükten büyüğe: ${TEKER.map((t) => t.ad).join(', ')}.`);
  const sahne = tekerSahne(kok.querySelector('.at-alan canvas'), RENK); const { c, g, nokta } = tuval(kok.querySelector('.at-alan'), W, H, !sahne); const yaz = (k, v) => { kok.querySelector(`b[data-${k}]`).textContent = sayi(v); }; yaz('rekor', rekorAl('teker'));
  const sg = kok.querySelector('[data-sirada]').getContext('2d');
  perde(kok, 'Tekerleri büyüt', 'Parmağını kaydırıp bırak. Aynı iki teker değince bir büyüğü olur. Yığın çizgiyi aşmasın.', [['basla', 'Başla']]);
  const sira = siraKur(kok, 'teker', () => rekorAl('teker'), (p) => { rekorYaz('teker', p); yaz('rekor', rekorAl('teker')); });
  function at() { if (birak(s, x)) efekt('firlat'); }
  const dur = dongu(1 / 120, (dt) => {
    if (!basladi) return; const once = s.bitti; const puan = s.puan;
    tekerAdim(s, dt);
    if (s.puan > puan) {
      const boy = (Math.sqrt(1 + 8*(s.puan-puan))-1)/2;
      efekt('birles', { perde: 1.35 * .89 ** boy }); const p = s.pat.at(-1); if (p) yerinde('yildiz', c, p.x/W, p.y/H);
    }
    if (once || !s.bitti) return;
    efekt('davul'); gorsel('sars'); const yeni = rekorYaz('teker', s.puan); if (yeni) { efekt('rekor'); gorsel('konfeti'); } yaz('rekor', rekorAl('teker')); sira.bitti(s.puan); basti = false; perde(kok, yeni ? 'Yeni rekor!' : 'Depo doldu', `${sayi(s.puan)} puan. En büyük tekerin: ${TEKER[Math.max(...s.teker.map((t) => t.k))].ad}.`, [['basla', 'Tekrar oyna']]);
  }, () => {
    yaz('puan', s.puan); if (sonSira !== s.siradaki) { sonSira = s.siradaki; sg.clearRect(0, 0, 88, 88); teker(sg, sonSira, 44, 44); }
    if (sahne) { sahne.ciz(s, x, basladi && !s.bitti); return; } // 3B açılmayan telefonda düz çizim
    g.fillStyle = '#f1e6d0'; g.fillRect(0, 0, W, H); g.fillStyle = '#e5d6b8'; for (let y = CIZGI + 50; y < H; y += 68) g.fillRect(0, y, W, 5);
    const tehlike = s.tasma > 0.2; g.strokeStyle = tehlike ? '#c82c23' : '#b49a6a'; g.lineWidth = tehlike ? 4 : 2; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(0, CIZGI); g.lineTo(W, CIZGI); g.stroke(); g.setLineDash([]);
    if (basladi && !s.bitti && s.bekle <= 0) { const bx = sigdir(s, x); g.strokeStyle = 'rgba(60,45,20,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, BIRAKMA_Y); g.lineTo(bx, H); g.stroke(); teker(g, s.eldeki, bx, BIRAKMA_Y); }
    for (const t of s.teker) teker(g, t.k, t.x, t.y, t.aci);
    for (const p of s.pat) { g.strokeStyle = `rgba(255,150,30,${1 - p.t / 0.35})`; g.lineWidth = 5; g.beginPath(); g.arc(p.x, p.y, p.r + p.t * 110, 0, Math.PI * 2); g.stroke(); }
  });
  c.addEventListener('pointerdown', (e) => { if (!basladi || s.bitti) return; e.preventDefault(); basti = true; x = nokta(e).x; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', (e) => { if (basti || e.pointerType === 'mouse') x = nokta(e).x; });
  c.addEventListener('pointerup', (e) => { if (!basti) return; basti = false; x = nokta(e).x; at(); }); c.addEventListener('pointercancel', () => { basti = false; });
  kok.addEventListener('click', (e) => { if (!e.target.closest('[data-is]')) return; s = tekerKur(); basladi = true; perde(kok); });
  const tus = (e) => { if (!basladi || s.bitti || e.target.closest?.('a,button')) return; if (e.key === 'ArrowLeft') x = Math.max(0, x - 14); else if (e.key === 'ArrowRight') x = Math.min(W, x + 14); else if (e.code === 'Space' || e.key === 'ArrowDown') at(); else return; e.preventDefault(); };
  document.addEventListener('keydown', tus); return () => { dur(); sahne?.kapat(); sira.kapat(); document.removeEventListener('keydown', tus); };
}
