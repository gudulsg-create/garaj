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
import { gokyuzu, ufukOrani } from './kacak-uc.js';
import { CARPTI, CARPTI_YEDEK, olayYazisi, pufYazisi } from './kacak-yazi.js';
import { kosuKur } from '../kosu/giris.js';
import { ayarAl } from '../dovus/ekran.js';
import { aktifUye } from '../../platform/online.js';

const W = 360; const H = 560;

export function baslat(kok) {
  const yuz = kafa(); let s = kacakKur(); let basladi = false; let bekleyen = null;
  kok.innerHTML = cerceve('Kaçak Puf', kutu('Metre', 'metre') + kutu('Kapak', 'somun') + kutu('Rekor', 'rekor'), '<div class="at-alan dik kacak"><canvas aria-label="Kaçak Puf oyun alanı"></canvas><div class="ks-puf" hidden><span></span><i><u></u></i></div><div class="kl-guc" hidden><span></span><i><u></u></i></div><div class="at-perde alt"></div></div>' + (onlineMumkun() ? '<button type="button" class="kl-birlikte" data-online-kur="kacaklastik">Arkadaşlarınla yarış</button>' : ''), 'Sağa sola kaydır: şerit değiştir. Yukarı: zıpla, basılı tutarsan daha yükseğe. Aşağı: kay. Örtülü arabanın üstünden koşabilirsin. Her metre 1, her kapak 5, her puf 100 puan. 20 kapak turbo verir; turboda engeller uçar. Yandan sürtersen sendelersin; beş saniye içinde ikincisi düşürür.');
  const alan = kok.querySelector('.at-alan'); const c = alan.querySelector('canvas'); const uye = aktifUye(); const ayar = ayarAl(uye?.id); const sahne = kosuKur(alan, c, { yuz, ayar: ayar.yuz[uye?.id] }); let g = null; sahne.hazir.then(() => { if (!kapandi && sahne.duz()) g = tuval(alan, W, H).g; }); let kapandi = false; const gercek = () => alan.classList.contains('ks-yeni'); const yaz = (k, v) => { const e = kok.querySelector(`b[data-${k}]`); const y = sayi(v); if (e.textContent !== y) e.textContent = y; }; yaz('rekor', rekorAl('kacak'));
  sahne.hazir.then(() => { if (!kapandi && !gercek() && !sahne.duz()) alan.style.backgroundImage = `url(${gokyuzu(720, 1120, ufukOrani(W / H)).toDataURL('image/jpeg', 0.85)})`; });
  const giris = () => perde(kok, 'Puf kaçtı, yakala!', 'Parmağını kaydır. Kazanların üstünden zıpla, kilimin altından kay, tezgâhlardan kaç.', [['basla', 'Koş']]); giris();
  const sira = siraKur(kok, 'kacak', () => rekorAl('kacak'), (p) => { rekorYaz('kacak', p); yaz('rekor', rekorAl('kacak')); });
  const guc = kok.querySelector('.kl-guc'); const puf = kok.querySelector('.ks-puf'); let sonPuf = ''; let sonGuc = ''; let turboda = false;
  const dur = dongu(1 / 120, (dt) => {
    if (!basladi) return; const once = s.bitti; const yol = s.yol; const { bonus } = s;
    kacakAdim(s, dt);
    kacakEfekti(s, yol);
    const ol = s.bitti ? null : olayYazisi(s.pat, s.bonus - bonus); if (ol) ucanYazi(alan, ol[0], 0.5, 0.36, ol[1]);
    if (s.turbo > 0 && !turboda) ucanYazi(alan, 'TURBO!', 0.5, 0.3, 'baslik'); turboda = s.turbo > 0;
    if (once || !s.bitti) return; const p = puani(s); const yeni = rekorYaz('kacak', p); if (yeni) { efekt('rekor'); gorsel('konfeti'); } yaz('rekor', rekorAl('kacak')); sira.bitti(p);
    const bu = s; bekleyen = setTimeout(() => { if (s === bu) perde(kok, yeni ? 'Yeni rekor!' : (gercek() ? CARPTI : CARPTI_YEDEK)[s.carpan], `${sayi(Math.floor(s.yol))} metre koştun, ${sayi(s.somun)} kapak topladın${s.yakalanan ? `, ${sayi(s.yakalanan)} puf yakaladın` : ''}. Puanın ${sayi(p)}.`, [['basla', 'Tekrar koş']]); }, 850);
  }, () => {
    yaz('metre', Math.floor(s.yol)); yaz('somun', s.somun); const y = s.turbo > 0 ? 'Turbo' : s.miknatis > 0 ? 'Mıknatıs' : s.kalkan ? 'Kalkan' : ''; if (y !== sonGuc) { sonGuc = y; guc.hidden = !y; guc.firstChild.textContent = y; } if (y) guc.querySelector('u').style.width = `${s.turbo > 0 ? Math.min(100, (s.turbo / TURBO) * 100) : s.miknatis > 0 ? (s.miknatis / GUC.miknatis) * 100 : 100}%`;
    const pu = basladi && !s.bitti ? pufYazisi(s.ara) : null; if ((pu?.[0] ?? '') !== sonPuf) { sonPuf = pu?.[0] ?? ''; puf.hidden = !pu; if (pu) { puf.firstChild.textContent = pu[0]; puf.querySelector('u').style.width = `${pu[1]}%`; puf.classList.toggle('yakin', s.ara < 9); } }
    if (g) duzCiz(g, s, yuz); else sahne.ciz(s, !basladi, { renk: ayar.renk });
  });
  const oyna = (h) => { if (basladi && !s.bitti && kacakHareket(s, h)) { if (h === 'zipla') efekt('zipla'); else efekt('kumas'); } };
  // Tam ekranda oyun alanının üstündeki ve altındaki boşluk da kumandadır
  const sayfa = kok.querySelector('.at-sayfa');
  kaydirma(sayfa, oyna, (e) => e.target === c || (sayfa.classList.contains('at-tam') && !e.target.closest('button,a,.at-perde')), () => birak(s)); // erken bırakılan zıplayış alçak olur
  const basla = async () => { clearTimeout(bekleyen); if (!sahne.hazirMi()) { const d = kok.querySelector('[data-is]'); if (d) { d.disabled = true; d.textContent = 'Sokak hazırlanıyor'; } await sahne.hazir; if (kapandi) return; } s = kacakKur(); if (!gercek()) s.ara = null; basladi = true; perde(kok); };
  kok.addEventListener('click', (e) => { if (e.target.closest('[data-is]')) basla(); });
  const tus = (e) => { const h = TUS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!h || e.target.closest?.('a,button,input')) return; e.preventDefault(); if (!e.repeat) oyna(h); }; document.addEventListener('keydown', tus);
  const kalk = (e) => { if (TUS[e.key.length === 1 ? e.key.toLowerCase() : e.key] === 'zipla') birak(s); }; document.addEventListener('keyup', kalk);
  return () => { kapandi = true; document.removeEventListener('keyup', kalk); clearTimeout(bekleyen); dur(); sahne.kapat(); sira.kapat(); document.removeEventListener('keydown', tus); };
}
