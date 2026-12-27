import { efekt } from '../../platform/efekt.js';
import { gorsel, yerinde } from '../../platform/efekt-gorsel.js';
// Garaj — Koliye Düşür ekranı.
import { W, H, CIZGI, BIRAKMA_Y, TEKER, tekerKur, tekerAdim, birakIste, sigdir, salla, degistir } from './teker.js';
import { cerceve, kutu, perde, tuval, dongu, daire, rekorAl, rekorYaz, sayi, ucanYazi } from './sahne.js';
import { siraKur } from './sira.js';
import { tekParmak } from './parmak.js';
import { tekerSahne } from './teker-uc.js';
import { modelResimleri } from '../../uc/resim.js';
import { YUVARLAK_MODEL } from '../../uc/garaj-esya.js';
import { yerlestir } from '../../uc/matris.js';

const RENK = ['#7fd0dc', '#ffc531', '#d99a50', '#fff6ec', '#b87038', '#d9643f', '#e07b2c', '#7a4f9e', '#f4b52a', '#2f7f86'];
/** 3B açılmayan telefonda düz çizim: iç içe halkalı daire. */
const esya = (g, k, x, y, a = 0) => { const { r } = TEKER[k]; daire(g, x, y, r, '#2a2320'); daire(g, x, y, r - 1.5, k === 5 ? '#23242b' : RENK[k]); daire(g, x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.2, k === 5 ? RENK[5] : 'rgba(255,255,255,.75)'); daire(g, x, y, r * 0.16, 'rgba(0,0,0,.35)'); };

export function baslat(kok) {
  let s = tekerKur(); let x = W / 2; let basti = false; let basladi = false; let sonSira = -1; let yon = 1; let sonVurus = 0; let sonDusen = 0; const gorulen = new WeakSet();
  kok.innerHTML = cerceve('Koliye Düşür', kutu('Puan', 'puan') + '<button type="button" class="kd-sirada" data-degis aria-label="Eldekini sıradakiyle değiştir"><i>Sıradaki</i><img alt="" hidden><b data-ad></b></button>' + kutu('Rekor', 'rekor'), '<div class="at-alan dik teker"><canvas aria-label="Koliye Düşür oyun alanı"></canvas><div class="kd-zincir" hidden><b></b><i><u></u></i></div><div class="at-perde"></div></div><div class="at-dugmeler"><button type="button" data-degis>Değiştir</button><button type="button" data-salla>Koliyi salla <b data-hak>2</b></button></div>', `Küçükten büyüğe: ${TEKER.map((t) => t.ad).join(', ')}. Art arda birleşmeler zincir olur, puanı katlar.`);
  const resim = modelResimleri(YUVARLAK_MODEL.map((f, i) => ({ f, m: yerlestir(0, 0, 0, i === 9 || i === 3 ? -0.25 : 0, i === 0 || i === 6 ? 0.4 : -0.2, 0, 0.45) })));
  const alan = kok.querySelector('.at-alan'); const sahne = tekerSahne(alan.querySelector('canvas')); const { c, g, nokta } = tuval(alan, W, H, !sahne); const yaz = (k, v) => { kok.querySelector(`b[data-${k}]`).textContent = sayi(v); }; yaz('rekor', rekorAl('teker'));
  const zin = kok.querySelector('.kd-zincir'); const sirada = kok.querySelector('.kd-sirada'); const [salDug] = kok.querySelectorAll('[data-salla]'); const degDug = kok.querySelector('.at-dugmeler [data-degis]');
  perde(kok, 'Koliyi doldur', 'Parmağını kaydırıp bırak. Aynı iki eşya değince bir büyüğü olur. Yığın çizgiyi aşmasın.', [['basla', 'Başla']]);
  const sira = siraKur(kok, 'teker', () => rekorAl('teker'), (p) => { rekorYaz('teker', p); yaz('rekor', rekorAl('teker')); });
  const oynuyor = () => basladi && !s.bitti; const at = () => { birakIste(s, x); };
  const degis = () => { if (oynuyor() && degistir(s)) efekt('kart'); }; const sars = () => { if (!oynuyor() || !salla(s, yon)) return; yon = -yon; efekt('davul'); efekt('tas'); };
  const dur = dongu(1 / 120, (dt) => {
    if (!basladi) return; const once = s.bitti; tekerAdim(s, dt); if (s.dusen !== sonDusen) { sonDusen = s.dusen; if (sonDusen) efekt('firlat'); }
    for (const p of s.pat) { if (gorulen.has(p)) continue; gorulen.add(p); efekt('birles', { perde: 1.35 * 0.89 ** p.k * (1 + Math.min(4, (p.kat ?? 1) - 1) * 0.12) }); yerinde('yildiz', c, p.x / W, p.y / H); ucanYazi(alan, `+${sayi(p.puan)}`, p.x / W, p.y / H, p.kat > 1 ? 'guclu' : ''); if (p.k >= 7) gorsel('sars'); }
    const v = Math.max(0, ...(s.vurus ?? []).map((q) => q.guc)); const n = performance.now(); if (v > 0 && n - sonVurus > 90) { sonVurus = n; efekt('kumas', { ses: Math.min(1, 0.35 + v / 400) }); }
    if (once || !s.bitti) return;
    efekt('davul'); gorsel('sars'); const yeni = rekorYaz('teker', s.puan); if (yeni) { efekt('rekor'); gorsel('konfeti'); } yaz('rekor', rekorAl('teker')); sira.bitti(s.puan); basti = false; perde(kok, yeni ? 'Yeni rekor!' : 'Koli doldu', `${sayi(s.puan)} puan. En büyük eşyan: ${TEKER[Math.max(...s.teker.map((t) => t.k))].ad}.`, [['basla', 'Tekrar oyna']]);
  }, () => {
    yaz('puan', s.puan); yaz('hak', s.sallama); salDug.disabled = !oynuyor() || !s.sallama; degDug.disabled = !oynuyor() || !!s.degisti; zin.hidden = !(s.zincir > 1); if (s.zincir > 1) { zin.firstChild.textContent = `Zincir ×${Math.min(5, s.zincir)}`; zin.querySelector('u').style.width = `${Math.min(100, (s.zincirSure / 0.9) * 100)}%`; }
    if (sonSira !== s.siradaki) { sonSira = s.siradaki; const im = sirada.querySelector('img'); im.hidden = !resim; if (resim) im.src = resim[sonSira]; sirada.querySelector('b').textContent = TEKER[sonSira].ad; }
    if (sahne) { sahne.ciz(s, x, oynuyor()); return; } // 3B açılmayan telefonda düz çizim
    g.fillStyle = '#c9955c'; g.fillRect(0, 0, W, H); g.fillStyle = '#5d8b88'; g.fillRect(0, 0, W, CIZGI + 14); g.fillStyle = '#e8cf9f'; g.fillRect(W / 2 - 17, CIZGI + 14, 34, H);
    const tehlike = s.tasma > 0.2; g.strokeStyle = tehlike ? '#c82c23' : '#f4b52a'; g.lineWidth = tehlike ? 4 : 2; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(0, CIZGI); g.lineTo(W, CIZGI); g.stroke(); g.setLineDash([]);
    if (oynuyor() && s.bekle <= 0) { const bx = sigdir(s, x); g.strokeStyle = 'rgba(60,45,20,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, BIRAKMA_Y); g.lineTo(bx, H); g.stroke(); esya(g, s.eldeki, bx, BIRAKMA_Y); }
    for (const t of s.teker) esya(g, t.k, t.x, t.y, t.aci);
    for (const p of s.pat) { g.strokeStyle = `rgba(255,210,63,${Math.max(0, 1 - p.t / 0.6)})`; g.lineWidth = 5; g.beginPath(); g.arc(p.x, p.y, p.r + p.t * 70, 0, Math.PI * 2); g.stroke(); }
  });
  tekParmak(c, { bas(e) { if (!oynuyor()) return false; e.preventDefault(); basti = true; x = nokta(e).x; return true; }, kay(e) { x = nokta(e).x; }, kalk(e) { if (!basti) return; basti = false; x = nokta(e).x; at(); }, iptal() { basti = false; } });
  c.addEventListener('pointermove', (e) => { if (!basti && e.pointerType === 'mouse') x = nokta(e).x; });
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-degis]')) degis(); else if (e.target.closest('[data-salla]')) sars(); else if (e.target.closest('[data-is]')) { s = tekerKur(); basladi = true; perde(kok); } });
  const tus = (e) => { if (!oynuyor() || e.target.closest?.('a,button')) return; if (e.key === 'ArrowLeft') x = Math.max(0, x - 14); else if (e.key === 'ArrowRight') x = Math.min(W, x + 14); else if (e.code === 'Space' || e.key === 'ArrowDown') at(); else if (e.key === 'ArrowUp' || e.key === 'd') degis(); else if (e.key === 's') sars(); else return; e.preventDefault(); };
  document.addEventListener('keydown', tus); return () => { dur(); sahne?.kapat(); sira.kapat(); document.removeEventListener('keydown', tus); };
}
