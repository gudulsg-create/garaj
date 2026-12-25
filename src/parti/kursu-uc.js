// Garaj 3B — sıralama kürsüsü: ilk üç kendi yüzüyle altın, gümüş ve bronz basamakta durur; garaj, ışık ve konfeti.
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { sigdir } from './figur.js';
import { figur, huzme, konfeti, tabela, sigan, birim } from './sahne.js';
import { mekan } from './mekan.js';

const ACI = 0.5; const EN = 1.42; const METAL = [0xffc531, 0xcfd8df, 0xc98246]; const YAZI = ['#6b4300', '#2b3138', '#4a2408']; const PUL = ['#ffc531', '#cfd8df', '#d9935a']; const BOY = [1.5, 1.05, 0.72]; const X = [0, -1.5, 1.5];
const basamak = (h) => () => sekil().kutu(0, h / 2 - 0.02, 0, EN, h, 1.3, 0.06, 0xffffff).kutu(0, h - 0.01, 0, EN + 0.12, 0.13, 1.42, 0.05, 0xffffff).kutu(0, 0.06, 0, EN + 0.12, 0.14, 1.42, 0.05, 0xffffff).bitir();
/** durum: {no: değişince yeniden kurulur, kisi: [{id, i: renk, ad, deger, sira}] (en çok üç, sıralı)} */
export const KURSU = {
  kare(K, d) {
    const l = []; const dokun = []; const n = d.kisi.length; const t = K.gecen('no', d.no, true); const isik = mekan(K, l, 'garaj', 1.1, 0, 2.3);
    d.kisi.forEach((p, yer) => {
      const renk = Math.min(3, p.sira) - 1; const h = BOY[renk]; const gel = K.az ? 1 : Math.min(1, Math.max(0, (t - (n - 1 - yer) * 0.38) / 0.5)); const u = 1 - (1 - gel) ** 3; const x = X[yer]; const y = h * u; const z = yer ? 0 : -0.12;
      l.push({ a: K.ag(`bas${renk}`, basamak(h)), m: yerlestir(x, (u - 1) * (h + 0.2), z), r: METAL[renk], p: 0.75, k: 0.45 });
      tabela(K, l, `kd${yer}`, `${p.sira}|${p.deger}|${renk}`, yerlestir(x, y - 0.4, z + 0.69), EN - 0.26, 0.56, { px: 210, cerceve: METAL[renk], kalin: 0.08, isi: 0.45 }, (g, w, b) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, b); g.fillStyle = PUL[renk]; g.beginPath(); g.arc(w * 0.16, b / 2, b * 0.36, 0, 7); g.fill(); g.fillStyle = YAZI[renk]; sigan(g, `${p.sira}`, w * 0.16, b / 2 + 2, b * 0.5, b, 58); g.fillStyle = '#14161b'; sigan(g, p.deger, w * 0.65, b / 2, w * 0.58, b - 12, 54, { enAz: 20 }); });
      const var_ = K.az ? 1 : Math.min(1, Math.max(0, (t - (n - 1 - yer) * 0.38 - 0.25) / 0.35)); if (var_ <= 0) return; const sevin = p.sira === 1 && t > 1.2;
      figur(K, l, { i: p.i, no: `k${yer}`, p: [x, y + 0.05 + (1 - var_) * 1.6, z - 0.12], o: 0.94 * Math.min(1, var_ * 1.4), foto: p.id, ad: p.ad, vurgu: p.id === d.ben, sapka: p.sira === 1 ? 'tac' : null, kol: K.y(`kk${yer}`, sevin ? 1 : 0, 6, 0), ikiKol: true, zip: sevin && t < 7 ? 0.7 : 0, ey: 0.16, ez: 0.62, eo: 1.3 });
      dokun.push({ id: p.id, p: [x, y + 0.6, z], w: 0.72, h: 1.1 }); if (p.sira === 1) huzme(K, l, [x, y + 0.06, z - 0.1], var_ * 0.9, 0xffe08a, 0.7);
    });
    for (const x of [-1, 1]) l.push({ a: birim.simit(K), m: yerlestir(x * 2.62, 0.05, 0.75, 0, 0, 0, 0.24), r: 0xffd23f, p: 0.8, k: 0.5 }, { a: K.ag('direk', () => sekil().cubuk([0, 0, 0], [0, 0.95, 0], 0.045, 0xd5dce2, 12).kure(0, 1, 0, 0.09, 0.09, 0.09, 0xffc531, 10, 14).bitir()), m: yerlestir(x * 2.62, 0, 0.75), p: 0.9, k: 0.7 });
    if (n) konfeti(K, l, t - 1.1, [0, 2.6, 0.6], 2.4, t < 9 ? 44 : 14);
    const uz = sigdir(2.42, 2.02, ACI, K.oran) + 0.65; return { ...isik, goz: [0, 2.6, uz], hedef: [0, 1.8, 0], aci: ACI, sal: 0.05, golge: { m: [0, 1.2, 0], r: 4 }, l, dokun };
  },
};
