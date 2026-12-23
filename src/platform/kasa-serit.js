// Garaj — başlığın altındaki ince şerit: kasanın parası giriş yapan herkese görünür.
import { aktifUye } from './online.js';
import { coinDinle } from './coin.js';

export function kasaSeridi(yer) {
  coinDinle((d) => {
    const n = d.defter.kasaNet;
    const h = aktifUye() && d.hazir && !d.kasaHata ? `<span title="Kasa oyunlarında kaybedilen coinlerden ödenenler çıkınca kalan">Kasa <b class="${n < 0 ? 'eksi' : ''}">${n < 0 ? '−' : ''}${Math.abs(n).toLocaleString('tr-TR')}</b> coin</span>` : '';
    if (yer.dataset.son !== h) { yer.dataset.son = h; yer.innerHTML = h; }
  });
}
