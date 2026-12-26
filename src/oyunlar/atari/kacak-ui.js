import { kacakEfekti } from './kacak-efekt.js';
import { efekt } from '../../platform/efekt.js';
import { gorsel } from '../../platform/efekt-gorsel.js';
// Garaj — Kaçak Puf ekranı.
import { GUC, TURBO, kacakKur, kacakAdim, kacakHareket, puani, birak } from './kacak.js';
import { cerceve, kutu, perde, tuval, dongu, kafa, rekorAl, rekorYaz, sayi, ucanYazi } from './sahne.js';
import { siraKur } from './sira.js';
import { duzCiz } from './kacak-duz.js';
import { onlineMumkun } from '../../platform/bulut.js';
import { TUS, kaydirma } from './kacak-kumanda.js';
import { kacakSahne, gokyuzu, ufukOrani } from './kacak-uc.js';

const W = 360; const H = 560;
const CARPTI = { koni: 'Konilere takıldın', varil: 'Rulo halıya takıldın', bariyer: 'Bariyere kafa attın', kamyonet: 'Kamyonete bindirdin', minibus: 'Minibüse bindirdin', lastikler: 'Berjerlere gömüldün' };

export function baslat(kok) {
  const yuz = kafa(); let s = kacakKur(); let basladi = false; let bekleyen = null;
  kok.innerHTML = cerceve('Kaçak Puf', kutu('Metre', 'metre') + kutu('Kapak', 'somun') + kutu('Rekor', 'rekor'), '<div class="at-alan dik kacak"><canvas aria-label="Kaçak Puf oyun alanı"></canvas><div class="kl-guc" hidden><span></span><i><u></u></i></div><div class="at-perde alt"></div></div>' + (onlineMumkun() ? '<button type="button" class="kl-birlikte" data-online-kur="kacaklastik">Arkadaşlarınla yarış</button>' : ''), 'Sağa sola kaydır: şerit değiştir. Yukarı: zıpla, basılı tutarsan daha yükseğe. Aşağı: yan yat. Her metre 1, her kapak 5 puan. 20 kapak turbo verir; turboda engeller uçar.');
  const alan = kok.querySelector('.at-alan'); const c = alan.querySelector('canvas'); const sahne = kacakSahne(c, yuz); const { g } = tuval(alan, W, H, !sahne); const yaz = (k, v) => { const e = kok.querySelector(`b[data-${k}]`); const y = sayi(v); if (e.textContent !== y) e.textContent = y; }; yaz('rekor', rekorAl('kacak'));
  if (sahne) { const o = gokyuzu(720, 1120, ufukOrani(W / H)); alan.style.backgroundImage = `url(${o.toDataURL('image/jpeg', 0.85)})`; }
  const giris = () => perde(kok, 'Puf kaçtı!', 'Parmağını kaydır. Konilerin üstünden zıpla, bariyerin altından yan yat, arabalardan kaç.', [['basla', 'Kaç']]); giris();
  const sira = siraKur(kok, 'kacak', () => rekorAl('kacak'), (p) => { rekorYaz('kacak', p); yaz('rekor', rekorAl('kacak')); });
  const guc = kok.querySelector('.kl-guc'); let sonGuc = ''; let turboda = false;
  const dur = dongu(1 / 120, (dt) => {
    if (!basladi) return; const once = s.bitti; const yol = s.yol; const { bonus } = s;
    kacakAdim(s, dt);
    kacakEfekti(s, yol);
    if (s.bonus > bonus) { const ek = s.bonus - bonus; ucanYazi(alan, ek >= 15 ? `Uçtu! +${ek}` : `Kıl payı +${ek}`, 0.5, 0.44, ek > 3 ? 'guclu' : ''); }
    if (s.turbo > 0 && !turboda) ucanYazi(alan, 'TURBO!', 0.5, 0.3, 'baslik'); turboda = s.turbo > 0;
    if (once || !s.bitti) return; const p = puani(s); const yeni = rekorYaz('kacak', p); if (yeni) { efekt('rekor'); gorsel('konfeti'); } yaz('rekor', rekorAl('kacak')); sira.bitti(p);
    const bu = s; bekleyen = setTimeout(() => { if (s === bu) perde(kok, yeni ? 'Yeni rekor!' : CARPTI[s.carpan], `${sayi(Math.floor(s.yol))} metre kaçtın, ${sayi(s.somun)} kapak topladın. Puanın ${sayi(p)}.`, [['basla', 'Tekrar kaç']]); }, 850);
  }, () => {
    yaz('metre', Math.floor(s.yol)); yaz('somun', s.somun); const y = s.turbo > 0 ? 'Turbo' : s.miknatis > 0 ? 'Mıknatıs' : s.kalkan ? 'Kalkan' : ''; if (y !== sonGuc) { sonGuc = y; guc.hidden = !y; guc.firstChild.textContent = y; } if (y) guc.querySelector('u').style.width = `${s.turbo > 0 ? Math.min(100, (s.turbo / TURBO) * 100) : s.miknatis > 0 ? (s.miknatis / GUC.miknatis) * 100 : 100}%`;
    if (sahne) sahne.ciz(s, !basladi); else duzCiz(g, s, yuz);
  });
  const oyna = (h) => { if (basladi && !s.bitti && kacakHareket(s, h)) { if (h === 'zipla') efekt('zipla'); else efekt('kumas'); } };
  // Tam ekranda oyun alanının üstündeki ve altındaki boşluk da kumandadır
  const sayfa = kok.querySelector('.at-sayfa');
  kaydirma(sayfa, oyna, (e) => e.target === c || (sayfa.classList.contains('at-tam') && !e.target.closest('button,a,.at-perde')));
  for (const o of ['pointerup', 'pointercancel']) sayfa.addEventListener(o, () => birak(s)); // erken bırakılan zıplayış alçak olur
  const basla = () => { clearTimeout(bekleyen); s = kacakKur(); basladi = true; perde(kok); };
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-is]')) basla(); });
  const tus = (e) => { const h = TUS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!h || e.target.closest?.('a,button,input')) return; e.preventDefault(); if (!e.repeat) oyna(h); }; document.addEventListener('keydown', tus);
  const kalk = (e) => { if (TUS[e.key.length === 1 ? e.key.toLowerCase() : e.key] === 'zipla') birak(s); }; document.addEventListener('keyup', kalk);
  return () => { document.removeEventListener('keyup', kalk); clearTimeout(bekleyen); dur(); sahne?.kapat(); sira.kapat(); document.removeEventListener('keydown', tus); };
}
