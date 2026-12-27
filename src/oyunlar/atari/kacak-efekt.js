import { efekt } from '../../platform/efekt.js';
import { gorsel } from '../../platform/efekt-gorsel.js';
import { ENGEL } from './kacak.js';

// Aynı fizik adımında geçen engeller tek ses verir.
export function kacakEfekti(s, yol) {
  try {
    for (const p of s.pat) {
      if (p.t !== 0) continue;
      if (p.tur === 'carp') { efekt('patlama'); gorsel('sars'); gorsel('toz'); }
      else if (p.tur === 'somun') { efekt('metal'); gorsel('kivilcim'); }
      else if (p.tur === 'toz') {
        if (s.vy > 0) efekt('zipla');
        else efekt('adim');
      } else if (p.tur === 'kil') efekt('gecis');
      else if (p.tur === 'bin') efekt('top');
      else if (p.tur === 'tokez') { efekt('kumas'); efekt('adim'); gorsel('sars'); }
      else if (p.tur === 'yaka') { efekt('kazan'); gorsel('konfeti'); }
      else { efekt('zil'); gorsel('yildiz'); }
    }
    if (!s.bitti && !s.dustu && s.engel.some(e => {
      const son = e.d + ENGEL[e.t].b + .3;
      return son > yol && son <= s.yol;
    })) efekt('gecis');
  } catch { /* Yarış sürsün. */ }
}
