import { kacakEfekti } from './kacak-efekt.js';
import { efekt } from '../../platform/efekt.js';
import { gorsel } from '../../platform/efekt-gorsel.js';
// Garaj — Kaçak Lastik ekranı.
import { GUC, kacakKur, kacakAdim, kacakHareket, puani } from './kacak.js';
import { cerceve, kutu, perde, tuval, dongu, kafa, rekorAl, rekorYaz, sayi } from './sahne.js';
import { siraKur } from './sira.js';
import { duzCiz } from './kacak-duz.js';
import { onlineMumkun } from '../../platform/bulut.js';
import { TUS, kaydirma } from './kacak-kumanda.js';
import { kacakSahne, gokyuzu, ufukOrani } from './kacak-uc.js';

const W = 360; const H = 560;
const CARPTI = { koni: 'Konilere takıldın', varil: 'Varile çarptın', bariyer: 'Bariyere kafa attın', kamyonet: 'Kamyonete bindirdin', minibus: 'Minibüse bindirdin', lastikler: 'Akrabalara çarptın' };

export function baslat(kok) {
  const yuz = kafa(); let s = kacakKur(); let basladi = false; let bekleyen = null;
  kok.innerHTML = cerceve('Kaçak Lastik', kutu('Metre', 'metre') + kutu('Somun', 'somun') + kutu('Rekor', 'rekor'), '<div class="at-alan dik kacak"><canvas aria-label="Kaçak Lastik oyun alanı"></canvas><div class="kl-guc" hidden><span></span><i><u></u></i></div><div class="at-perde alt"></div></div>' + (onlineMumkun() ? '<button type="button" class="kl-birlikte" data-online-kur="kacaklastik">Arkadaşlarınla yarış</button>' : ''), 'Sağa sola kaydır: şerit değiştir. Yukarı: zıpla. Aşağı: yan yat. Her metre 1, her somun 5 puan.');
  const alan = kok.querySelector('.at-alan'); const c = alan.querySelector('canvas'); const sahne = kacakSahne(c, yuz); const { g } = tuval(alan, W, H, !sahne); const yaz = (k, v) => { const e = kok.querySelector(`b[data-${k}]`); const y = sayi(v); if (e.textContent !== y) e.textContent = y; }; yaz('rekor', rekorAl('kacak'));
  if (sahne) { const o = gokyuzu(720, 1120, ufukOrani(W / H)); alan.style.backgroundImage = `url(${o.toDataURL('image/jpeg', 0.85)})`; }
  const giris = () => perde(kok, 'Lastik kaçtı!', 'Parmağını kaydır. Konilerin üstünden zıpla, bariyerin altından yan yat, arabalardan kaç.', [['basla', 'Kaç']]); giris();
  const sira = siraKur(kok, 'kacak', () => rekorAl('kacak'), (p) => { rekorYaz('kacak', p); yaz('rekor', rekorAl('kacak')); });
  const guc = kok.querySelector('.kl-guc'); let sonGuc = '';
  const dur = dongu(1 / 120, (dt) => {
    if (!basladi) return; const once = s.bitti; const yol = s.yol;
    kacakAdim(s, dt);
    kacakEfekti(s, yol);
    if (once || !s.bitti) return; const p = puani(s); const yeni = rekorYaz('kacak', p); if (yeni) { efekt('rekor'); gorsel('konfeti'); } yaz('rekor', rekorAl('kacak')); sira.bitti(p);
    const bu = s; bekleyen = setTimeout(() => { if (s === bu) perde(kok, yeni ? 'Yeni rekor!' : CARPTI[s.carpan], `${sayi(Math.floor(s.yol))} metre kaçtın, ${sayi(s.somun)} somun topladın. Puanın ${sayi(p)}.`, [['basla', 'Tekrar kaç']]); }, 850);
  }, () => {
    yaz('metre', Math.floor(s.yol)); yaz('somun', s.somun); const y = s.miknatis > 0 ? 'Mıknatıs' : s.kalkan ? 'Kalkan' : ''; if (y !== sonGuc) { sonGuc = y; guc.hidden = !y; guc.firstChild.textContent = y; } if (y) guc.querySelector('u').style.width = `${s.miknatis > 0 ? (s.miknatis / GUC.miknatis) * 100 : 100}%`;
    if (sahne) sahne.ciz(s, !basladi); else duzCiz(g, s, yuz);
  });
  const oyna = (h) => { if (basladi && !s.bitti && kacakHareket(s, h)) { if (h === 'zipla') efekt('zipla'); else efekt('kumas'); } };
  kaydirma(c, oyna);
  const basla = () => { clearTimeout(bekleyen); s = kacakKur(); basladi = true; perde(kok); };
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-is]')) basla(); });
  const tus = (e) => { const h = TUS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!h || e.target.closest?.('a,button,input')) return; e.preventDefault(); if (!e.repeat) oyna(h); }; document.addEventListener('keydown', tus);
  return () => { clearTimeout(bekleyen); dur(); sahne?.kapat(); sira.kapat(); document.removeEventListener('keydown', tus); };
}
