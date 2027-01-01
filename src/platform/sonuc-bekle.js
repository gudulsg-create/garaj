// Garaj — son hamlenin hareketi ekranda bitmeden sonuç yazılmasın (ms).
import { vurusSuresi } from '../masa/bilardo.js';

export const sonucBekle = (oyun, s) => (oyun === 'bilardo' ? (s.son ? vurusSuresi(s.son, s.tur) + 300 : 300) : ['kapak', 'penalti'].includes(oyun) ? 3800 : 300);
