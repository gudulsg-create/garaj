// Garaj — masa oyununun simgesi: her listede aynı 3B resim; 3B yoksa düz çizim.
import { SIMGE } from '../masa/tahta.js';
import { K_SIMGE } from './kmasa-ekran.js';
import { simgeResmi } from './simge-uc.js';

const YEDEK = { ...SIMGE, ...K_SIMGE };
export const oyunSimge = (id, ek = '') => { const u = simgeResmi(id); return `<span class="sl-simge ${u ? 'uc' : ''} ${ek}" aria-hidden="true">${u ? `<img src="${u}" alt="">` : YEDEK[id] ?? ''}</span>`; };
