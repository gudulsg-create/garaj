// Garaj — Kaçak Lastik ekranı.
import { SERIT, ENGEL, GUC, kacakKur, kacakAdim, kacakHareket, puani } from './kacak.js';
import { cerceve, kutu, perde, tuval, dongu, kafa, lastik, kutuCiz, daire, rekorAl, rekorYaz, sayi } from './sahne.js';
import { siraKur } from './sira.js';
import { kacakSahne, gokyuzu, ufukOrani } from './kacak-uc.js';

const W = 360; const H = 560; const ESIK = 22;
const TUS = { ArrowLeft: 'sol', a: 'sol', ArrowRight: 'sag', d: 'sag', ArrowUp: 'zipla', w: 'zipla', ' ': 'zipla', ArrowDown: 'yat', s: 'yat' };
const CARPTI = { koni: 'Konilere takıldın', varil: 'Varile çarptın', bariyer: 'Bariyere kafa attın', kamyonet: 'Kamyonete bindirdin', minibus: 'Minibüse bindirdin', lastikler: 'Akrabalara çarptın' };

export function baslat(kok) {
  const yuz = kafa(); let s = kacakKur(); let basladi = false; let ilk = null; let bekleyen = null;
  kok.innerHTML = cerceve('Kaçak Lastik', kutu('Metre', 'metre') + kutu('Somun', 'somun') + kutu('Rekor', 'rekor'), '<div class="at-alan dik kacak"><canvas aria-label="Kaçak Lastik oyun alanı"></canvas><div class="kl-guc" hidden><span></span><i><u></u></i></div><div class="at-perde alt"></div></div>', 'Sağa sola kaydır: şerit değiştir. Yukarı: zıpla. Aşağı: yan yat. Her metre 1, her somun 5 puan.');
  const alan = kok.querySelector('.at-alan'); const c = alan.querySelector('canvas'); const sahne = kacakSahne(c, yuz); const { g } = tuval(alan, W, H, !sahne); const yaz = (k, v) => { const e = kok.querySelector(`b[data-${k}]`); const y = sayi(v); if (e.textContent !== y) e.textContent = y; }; yaz('rekor', rekorAl('kacak'));
  if (sahne) { const o = gokyuzu(720, 1120, ufukOrani(W / H)); alan.style.backgroundImage = `url(${o.toDataURL('image/jpeg', 0.85)})`; }
  const giris = () => perde(kok, 'Lastik kaçtı!', 'Parmağını kaydır. Konilerin üstünden zıpla, bariyerin altından yan yat, arabalardan kaç.', [['basla', 'Kaç']]); giris();
  const sira = siraKur(kok, 'kacak', () => rekorAl('kacak'), (p) => { rekorYaz('kacak', p); yaz('rekor', rekorAl('kacak')); });
  const guc = kok.querySelector('.kl-guc'); let sonGuc = '';
  const dur = dongu(1 / 120, (dt) => {
    if (!basladi) return; const once = s.bitti; kacakAdim(s, dt); if (once || !s.bitti) return; const p = puani(s); const yeni = rekorYaz('kacak', p); yaz('rekor', rekorAl('kacak')); sira.gonder(); ilk = null; navigator.vibrate?.(60);
    const bu = s; bekleyen = setTimeout(() => { if (s === bu) perde(kok, yeni ? 'Yeni rekor!' : CARPTI[s.carpan], `${sayi(Math.floor(s.yol))} metre kaçtın, ${sayi(s.somun)} somun topladın. Puanın ${sayi(p)}.`, [['basla', 'Tekrar kaç']]); }, 850);
  }, () => {
    yaz('metre', Math.floor(s.yol)); yaz('somun', s.somun); const y = s.miknatis > 0 ? 'Mıknatıs' : s.kalkan ? 'Kalkan' : ''; if (y !== sonGuc) { sonGuc = y; guc.hidden = !y; guc.firstChild.textContent = y; } if (y) guc.querySelector('u').style.width = `${s.miknatis > 0 ? (s.miknatis / GUC.miknatis) * 100 : 100}%`;
    if (sahne) sahne.ciz(s, !basladi); else duzCiz(g, s, yuz);
  });
  const oyna = (h) => { if (basladi && !s.bitti) kacakHareket(s, h); };
  // Kaydırma parmak kalkmadan sayılır; aynı dokunuşta art arda hareket yapılabilir
  c.addEventListener('pointerdown', (e) => { e.preventDefault(); ilk = { x: e.clientX, y: e.clientY, n: 0 }; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', (e) => { if (!ilk) return; const x = e.clientX - ilk.x; const y = e.clientY - ilk.y; if (Math.max(Math.abs(x), Math.abs(y)) < ESIK * (ilk.n ? 1.7 : 1)) return; oyna(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'sag' : 'sol') : y > 0 ? 'yat' : 'zipla'); ilk = { x: e.clientX, y: e.clientY, n: ilk.n + 1 }; });
  c.addEventListener('pointerup', () => { if (ilk && !ilk.n) oyna('zipla'); ilk = null; }); c.addEventListener('pointercancel', () => { ilk = null; });
  const basla = () => { clearTimeout(bekleyen); s = kacakKur(); basladi = true; perde(kok); };
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-is]')) basla(); });
  const tus = (e) => { const h = TUS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!h || e.target.closest?.('a,button,input')) return; e.preventDefault(); if (!e.repeat) oyna(h); }; document.addEventListener('keydown', tus);
  return () => { clearTimeout(bekleyen); dur(); sahne?.kapat(); sira.kapat(); document.removeEventListener('keydown', tus); };
}
/** 3B açılmayan telefonda aynı oyun düz çizimle. */
function duzCiz(g, s, yuz) {
  const nok = (x, y, u) => { const k = 6 / (u + 6); return [W / 2 + (x - s.x * 0.6) * 62 * k, 210 + (3.6 - y) * 82 * k, k]; }; g.fillStyle = '#e79a72'; g.fillRect(0, 0, W, 210); g.fillStyle = '#b9a184'; g.fillRect(0, 210, W, H);
  const dort = (l, renk) => { g.fillStyle = renk; g.beginPath(); for (const p of l) g.lineTo(p[0], p[1]); g.fill(); }; const kenar = SERIT * 1.6; dort([nok(-kenar, 0, -3), nok(-kenar, 0, 90), nok(kenar, 0, 90), nok(kenar, 0, -3)], '#4a4650'); for (const x of [-SERIT / 2, SERIT / 2]) for (let d = -(s.yol % 4); d < 60; d += 4) if (d > -3) dort([nok(x - 0.06, 0, d), nok(x - 0.06, 0, d + 1.7), nok(x + 0.06, 0, d + 1.7), nok(x + 0.06, 0, d)], '#e9d9b8');
  const l = [...s.engel, ...s.esya].filter((e) => e.d - s.yol > -3).sort((a, b) => b.d - a.d); const renk = { koni: '#f0652f', varil: '#2f7f86', bariyer: '#d43d2a', kamyonet: '#d9583b', minibus: '#3f5f9a', lastikler: '#23262b' };
  for (const e of l) { const x = e.x ?? (e.serit - 1) * SERIT; if (!ENGEL[e.t]) { const [a, b, k] = nok(x, e.y, e.d - s.yol); daire(g, a, b, 18 * k, e.t === 'somun' ? '#ffd23f' : '#7fe6e6'); continue; } const boy = ENGEL[e.t].boy ?? 2; const [a, b, k] = nok(x, boy, e.d - s.yol); kutuCiz(g, a - 58 * k, b, 116 * k, (e.t === 'bariyer' ? 0.9 : boy) * 82 * k, 6 * k, renk[e.t]); }
  const [x, y] = nok(s.x, s.y + (s.yat > 0 ? 0.3 : 0.62), 0); lastik(g, x, y, 42, s.yol, '#ffd23f'); g.save(); g.translate(x, y); if (s.yat > 0) g.scale(1, 0.6); yuz.ciz(g, 17); g.restore();
}
