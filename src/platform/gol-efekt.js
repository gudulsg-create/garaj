import { efekt } from './efekt.js';
import { gorsel, golKonfetiSil } from './efekt-gorsel.js';

let golKat, golZaman, golSars, golKonfeti, golSesler = [], golSonFlas = -Infinity;

export function golKarari(once, no, sonuc, gizli) {
  const gorulen = gizli ? once : Math.max(once ?? no, no);
  return { gorulen, goster: once != null && !gizli && no > once && sonuc === 'gol' };
}

export function golTemizle() {
  try {
    clearTimeout(golZaman);
    for (const dur of golSesler) dur?.();
    golSesler = [];
    golSars?.cancel();
    golSars = null;
    golKat?.remove();
    golKat = null;
    if (golKonfeti) golKonfetiSil();
    golKonfeti = false;
    document.removeEventListener('visibilitychange', golTemizle);
    window.removeEventListener('pagehide', golTemizle);
    window.removeEventListener('hashchange', golTemizle);
  } catch { /* Sayfa kapanmış olabilir. */ }
}

export function golSesi(benim, an) {
  golTemizle();
  try {
    if (document.hidden) return;
    // Sıralı vuruşta ses kaynağı varışta başlar, ilk 60 ms sonuç gizlidir.
    const ayar = an == null ? {} : { an, gecikme: .060 };
    golSesler = benim ? [efekt('tribun', ayar), efekt('zil', ayar)] : [efekt('ooo', ayar)];
    document.addEventListener('visibilitychange', golTemizle);
    window.addEventListener('pagehide', golTemizle);
    window.addEventListener('hashchange', golTemizle);
  } catch { /* Sessiz devam et. */ }
}

export function golGoster(e, no, son, gizli, { taraf = son?.gol ?? son?.i, skor = e.s.skor, sesHazir = false } = {}) {
  try {
    const karar = golKarari(e.yerel.golNo, no, son?.sonuc, gizli);
    e.yerel.golNo = karar.gorulen;
    if (!karar.goster) return;
    const vuran = son.o ?? taraf;
    const sol = e.b < 0 ? 0 : e.b;
    // Masa adı HTML için kaçırılmış, katmanda textContent kullanılıyor.
    const ad = e.ad(vuran).split(' ')[0].replace(/&(amp|lt|gt|quot|#39);/g,
      (_, kod) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[kod]);
    golEfekti({ benim: e.b < 0 || e.b === taraf, renk: taraf ? '#1b56a0' : '#c9281f',
      ad, skor: skor[sol] + ' – ' + skor[1 - sol], kendi: taraf !== vuran }, sesHazir);
  } catch { /* Maç devam eder. */ }
}

export function golEfekti({ benim, renk, ad, skor, kendi }, sesHazir = false) {
  try {
    if (!sesHazir) golSesi(benim);
    if (document.hidden) return;
    const sade = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const kat = golKat = document.createElement('div');
    kat.className = 'gl-kat' + (benim ? '' : ' gl-rakip') + (sade ? ' gl-sade' : '');
    kat.style.setProperty('--gl-renk', renk);
    kat.setAttribute('role', 'status');
    function ekle(ust, sinif, metin = '') {
      const el = document.createElement('div');
      el.className = 'gl-' + sinif;
      el.textContent = metin;
      ust.append(el);
      return el;
    }
    if (!sade) {
      ekle(kat, 'isik');
      ekle(kat, 'halka');
      if (benim && performance.now() - golSonFlas > 510) {
        golSonFlas = performance.now();
        ekle(kat, 'flas');
      }
    }
    const kutu = ekle(kat, 'kutu');
    const baslik = ekle(kutu, 'baslik');
    baslik.setAttribute('aria-label', 'GOL!');
    for (const harf of 'GOL!') ekle(baslik, 'harf', harf);
    if (kendi) ekle(kutu, 'kendi', 'KENDİ KALESİNE!');
    const bilgi = ekle(kutu, 'bilgi');
    ekle(bilgi, 'ad', ad);
    ekle(bilgi, 'skor', skor);
    document.body.append(kat);
    golZaman = setTimeout(golTemizle, sade ? 1200 : 1600);
    if (!sade && benim) {
      golKonfeti = gorsel('konfeti');
      golSars = (document.querySelector('.pk-tam') ?? document.querySelector('main'))?.animate(
        { transform: ['translate(0)', 'translate(-3px,2px)', 'translate(2px,-1px)', 'translate(0)'] }, 155);
    }
  } catch { /* Görsel desteklenmese de oyun sürer. */ }
}
