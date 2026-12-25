import { sahta } from '../masa/satranc.js';
import { efekt } from './efekt.js';
import { gorsel } from './efekt-gorsel.js';

export function sonucEfekti(kazandi, beraber, coin) {
  if (beraber) efekt('beraber');
  else if (kazandi) { efekt('kazan'); gorsel('konfeti'); }
  else { efekt('kaybet'); gorsel('toz'); }
  if (coin) gorsel('coin');
}

export function tahtaEfekti(oyun, a, s, b) {
  try {
    if (!s.bitti && s.sira === b && a.sira !== b) efekt('sira');
    if (oyun === 'tavla') {
      const i = s.son.kim;
      if (s.p[1-i][25] > a.p[1-i][25]) { efekt('tokmak'); gorsel('kivilcim'); }
      if (s.p[i][0] > a.p[i][0]) { efekt('zil'); gorsel('yildiz'); }
      if (s.p[i].some((n,j) => j && j < 25 && n >= 2 && a.p[i][j] < 2)) efekt('tak');
      return;
    }
    if (s.t.filter(x => x === '.').length > a.t.filter(x => x === '.').length) {
      efekt('tokmak'); gorsel('kivilcim');
    }
    if (oyun === 'dama' && a.t[s.son[0]] !== s.t[s.son.at(-1)]) {
      efekt('zil'); gorsel('yildiz');
    }
    if (oyun === 'satranc' && sahta(s)) {
      if (s.bitti?.neden === 'mat') { efekt('patlama'); gorsel('yildiz'); }
      else { efekt('davul'); gorsel('sars'); }
    }
  } catch { /* Tahta çalışmaya devam eder. */ }
}

export function masaEfekti(oyun, a, s, kod, b) {
  try {
    if (!s.bitti && b >= 0 && s.sira === b && a.sira !== b) efekt('sira');
    const k = kod?.split('|')[0];
    if (oyun === 'yuzbir') {
      if (k === 'c' || k === 'y') efekt('kumas');
      if (s.yer.length > a.yer.length) { efekt('zil'); gorsel('yildiz'); }
      if (s.bitti?.neden === 'elbitti') { efekt('rekor'); gorsel('konfeti'); }
    }
    if (oyun === 'pisti' && k === 'o' && s.son?.pisti) {
      efekt('patlama'); gorsel('sars'); gorsel('yildiz'); gorsel('konfeti');
    }
    if (oyun === 'batak') {
      if (k === 'k') { efekt('zil'); gorsel('kivilcim'); }
      if (k === 'o' && s.son) {
        efekt('kumas'); gorsel('toz');
        if (s.gecmis.length > a.gecmis.length) {
          if (s.alinan[s.ihale.i] >= s.ihale.n) { efekt('dogru'); gorsel('yildiz'); }
          else { efekt('hata'); gorsel('sars'); }
        }
      }
    }
    if (oyun === 'antep') {
      if (k === 'g' || k === 'c') {
        efekt('adim'); gorsel('toz');
        if (s.olay.at(-1)?.t.includes('kira ödedi')) { efekt('para'); gorsel('coin'); }
      }
      if (k === 'al' || k === 'dv') { efekt('para'); gorsel('coin'); }
      if (Object.keys(s.yer).some(i => s.yer[i].k > (a.yer[i]?.k ?? 0))) { efekt('tokmak'); gorsel('kivilcim'); }
    }
    if (oyun === 'tombala') {
      if (s.odul[2] && !a.odul[2]) { efekt('rekor'); gorsel('konfeti'); }
      else if (s.odul.some((x,i) => x && !a.odul[i])) { efekt('zil'); gorsel('yildiz'); }
    }
    if (oyun === 'poker') {
      if (k === 'r') { efekt('para'); gorsel('coin'); }
      if (k === 'k') efekt('tak');
      if (k === 'f') efekt('kumas');
    }
    if (oyun === 'zar' && s.atis > a.atis) {
      if (s.gecmis.at(-1)?.kim.length > 1) efekt('beraber');
      else { efekt('zil'); gorsel('yildiz'); }
    }
    if (oyun === 'penalti' && !a.mod && s.mod === 'sirali') efekt('duduk');
  } catch { /* Eksik geçmişi atla. */ }
}

export function sudokuEfekti(s, cevap, k) {
  try {
    if (!cevap[k]) return;
    if (cevap[k] !== s.cozum[k]) { efekt('hata'); gorsel('sars'); return; }
    const tam = i => (s.bulmaca[i] || cevap[i]) === s.cozum[i];
    const satir = Math.floor(k/9)*9;
    const kutu = Math.floor(k/27)*27 + Math.floor(k%9/3)*3;
    const l = [0,1,2,3,4,5,6,7,8];
    if (s.cozum.every((_,i) => tam(i))) { efekt('rekor'); gorsel('konfeti'); }
    else if (l.every(i => tam(satir+i)) || l.every(i => tam(kutu+Math.floor(i/3)*9+i%3))) {
      efekt('zil'); gorsel('yildiz');
    } else efekt('tik');
  } catch { /* Girişi engelleme. */ }
}
