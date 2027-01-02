// Garaj TV 3B — akış: her kart garajın bir katıdır, kaydırınca kamera katlar arasında iner çıkar.
import { sekil } from '../uc/sekil.js';
import { yerlestir, uygula } from '../uc/matris.js';
import { gazozKapagi, DOSEME_MODEL } from '../uc/garaj-esya.js';
import { ESYALAR, bizimKanepe, plastikKoltuk, parkeZemin, DUVAR, YESIL, MOR, pervaneler } from '../uc/bizim-garaj.js';
import { SATRANC } from '../uc/taslar.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { sigdir } from '../parti/figur.js';
import { figur, huzme, konfeti, tabela, sigan, birim } from '../parti/sahne.js';
import { SIMGELER } from './simge-model.js';
import { numarali } from './oyun-simge.js';
import { simgeSigdir, parcalari } from './simge-uc.js';
import { gunKati } from './gun-uc.js';

const PI = Math.PI; const ACI = 0.5; const KAT = 8.6; const ASAGI = 0.37; // katın zemini ekranın altından bu oranda yukarıda durur
const ALTIN = 0xffc531; const KREM = '#fffaf0'; const KOYU = '#14161b';
const tekil = (f, r = 0xffffff, ry = 0.4, rx = 0.2) => ({ ry, rx, parca: () => ({ x: f() }), diz: () => ({ x: { m: yerlestir(0, 0, 0), r } }) });
const EK = { tavla: tekil(DOSEME_MODEL[4]), pisti: tekil(DOSEME_MODEL[3]), batak: tekil(DOSEME_MODEL[3]), kapak: tekil(gazozKapagi), bilardo: tekil(() => numarali('8', 0x1b1c21)), satranc: tekil(SATRANC.n, 0xf4ead2), dama: tekil(SATRANC.p, 0xd8402f), penalti: SIMGELER.mac, kacak: SIMGELER.kacaklastik };
/** Haber kartlarının modelleri: çimde zıplayan top ve Garaj Haber mikrofonu. */
const mikrofon = () => ({
  govde: sekil().torna([[0, -1.25], [0.13, -1.22], [0.15, -1.1], [0.19, 0.1], [0.24, 0.22], [0, 0.22]], 0x14181f, 32).simit(0, 0.24, 0, 0.27, 0.045, 0xcfd6e2).bitir(),
  bas: sekil().kure(0, 0.62, 0, 0.42, 0.46, 0.42, 0x2b313c, 26, 34).bitir(), halka: sekil().ekle(sekil().kutu(0, 0, 0, 0.62, 0.42, 0.62, 0.07, 0x0b46e0).bitir(), yerlestir(0, -0.18, 0)).bitir(), serit: sekil().kutu(0, -0.18, 0, 0.64, 0.1, 0.64, 0.02, 0xffffff).bitir(),
});
EK.antrenman = SIMGELER.mac; EK.gencler = { ...SIMGELER.mac, parca: () => ({ ...SIMGELER.mac.parca(), ok: sekil().torna([[0, -0.8], [0.2, -0.8], [0.2, 0.1], [0.5, 0.1], [0, 0.85]], 0x2fd06a, 24).bitir() }), diz: (t) => ({ ...SIMGELER.mac.diz(t), ok: yerlestir(1.15, 0.55 + Math.sin(t * 2) * 0.1, 0) }) }; EK.roportaj = { rx: 0.12, ry: 0.35, parca: mikrofon, k: { govde: 0.5, halka: 0.1 }, diz: (t) => { const m = yerlestir(0, 0, 0, 0, 0, -0.28 + Math.sin(t * 1.3) * 0.05); return { govde: m, bas: m, halka: m, serit: m }; } };
const model = (oyun) => EK[oyun] ?? SIMGELER[oyun] ?? SIMGELER.salon; const hazir = new Map();
/** Oyunun modelini p noktasına, yarı boyu b olacak biçimde koyar; kendi çevresinde salınır. */
export function modelKoy(K, l, oyun, p, b, don) {
  const N = model(oyun); let h = hazir.get(N); if (!h) { const v = N.parca(); h = { v, no: hazir.size, ...simgeSigdir(N, v) }; hazir.set(N, h); }
  const k = h.o * b; const ry = (N.ry ?? 0) + don; const yerel = uygula(yerlestir(0, 0, 0, 0, -(N.ry ?? 0)), h.orta); const M = carp4(carp4(yerlestir(...p, N.rx ?? 0), yerlestir(0, 0, 0, 0, ry, 0, k)), yerlestir(-yerel[0], -yerel[1], -yerel[2]));
  for (const { k: ad, m, ...x } of parcalari(N, K.az ? 0 : K.t)) l.push({ a: K.ag(`tvm${h.no}:${ad}`, () => h.v[ad]), p: 0.62, k: N.k?.[ad] ?? 0, ...x, m: carp4(M, m) });
}
const duvarAgi = () => {
  const s = sekil().kutu(0, KAT / 2, -2.75, 26, KAT, 0.3, 0, DUVAR).kutu(0, 0.07, -2.58, 26, 0.14, 0.04, 0, 0xbdb49d);
  s.kutu(0, -0.2, 2.93, 26, 0.4, 0.1, 0.03, 0x33302e).kutu(0, -0.05, 2.99, 26, 0.07, 0.05, 0.02, 0xffd98a); for (const x of [-1, 1]) s.kutu(x * 8.3, KAT / 2, 0.1, 9, KAT, 5.6, 0, DUVAR); return s.bitir();
};
const esya = (K, l, ad, p, ry = 0, o = 1, parlak = 0.3) => l.push({ a: K.ag(`tv:${ad}`, ESYALAR[ad]), m: yerlestir(...p, 0, ry, 0, o), p: parlak });
/** Bir kat: grubun gerçek garajı. orta: masa ve ısıtıcının yeri, yoksa null. */
function oda(K, l, orta = null) {
  l.push({ a: K.ag('tvduvar', duvarAgi), m: yerlestir(0, 0, 0), p: 0.05, g: false }, { a: K.ag('tvparke', () => parkeZemin(7.8, 5.6)), m: yerlestir(0, 0, 0.1), p: 0.25 }, { a: K.ag('tvkanepe', () => bizimKanepe(3)), m: yerlestir(0, 0, -1.5), p: 0.12 });
  esya(K, l, 'koliler', [0.35, 0, -2.3]); pervaneler(K, l, yerlestir(-1.35, 0, -2.2)); esya(K, l, 'motor', [-2.7, 0, 1.2], PI / 2 + 0.25, 1.1, 0.6); const yesil = K.ag('tvyesil', () => plastikKoltuk(YESIL)); const mor = K.ag('tvmor', () => plastikKoltuk(MOR));
  l.push({ a: yesil, m: yerlestir(-2.15, 0, -0.75, 0, 0.75), p: 0.35 }, { a: mor, m: yerlestir(2.2, 0, -1, 0, -0.7), p: 0.35 }, { a: yesil, m: yerlestir(2.55, 0, 0.35, 0, -1.1), p: 0.35 });
  if (orta) { esya(K, l, 'masa', orta.masa, 0.3, 1.05); esya(K, l, 'isitici', orta.isitici, orta.don ?? 0, 0.95); l.push({ a: birim.kure(K), m: yerlestir(orta.isitici[0], 0.02, orta.isitici[2] + 0.42, 0, 0, 0, [0.5, 0.01, 0.34]), r: 0xff8a3c, s: 0.22, i: 1, g: false }); }
  for (let i = 0; i < 15; i++) { const u = i / 14; l.push({ a: birim.kure(K), m: yerlestir((u - 0.5) * 7.4, 5.5 - Math.sin(((u * 4) % 1) * PI) * 0.4, -2.2, 0, 0, 0, 0.085), r: [0xffd98a, 0xff9d7a, 0xa9e0c0][i % 3], i: 0.75 + (K.az ? 0 : 0.25 * Math.sin(K.t * 2 + i)), g: false }); }
}
const kaide = () => sekil().kutu(0, 0.5, 0, 1, 1, 1, 0.05, 0xffffff).bitir();
const levha = (K, l, slot, d, y, en = 3, boy = 1.12) => tabela(K, l, slot, `${d.ust}|${d.buyuk}`, yerlestir(0, y, -1.95, 0.02), en, boy, { px: 170, cerceve: 0x472816, kalin: 0.14, isi: 0.5 }, (g, w, b) => { g.fillStyle = KREM; g.fillRect(0, 0, w, b); g.fillStyle = '#b5482f'; g.fillRect(0, 0, w, b * 0.3); g.fillStyle = '#fff'; sigan(g, d.ust, w / 2, b * 0.155, w - 24, b * 0.26, 38, { enAz: 18 }); g.fillStyle = KOYU; sigan(g, d.buyuk, w / 2, b * 0.655, w - 30, b * 0.62, 104, { enAz: 24 }); });
/** Karttaki herkesin yeri: galipler önde kaidede, ötekiler arkada. → [{...kisi, x, y, z, o, galip, renk}] */
export function tvYerleri(kisi, tur) {
  const G = kisi.filter((x) => x.galip); const D = kisi.filter((x) => !x.galip); const sira = (l, y, z, o, en) => { const n = Math.min(l.length, 4); const ara = n > 1 ? Math.min(en, (n > 3 ? 2.55 : 3) / (n - 1)) : 0; return l.slice(0, 4).map((p, i) => ({ ...p, x: (i - (n - 1) / 2) * ara, y, z, o: n > 3 ? o * 0.7 : o })); };
  if (kisi.length === 2 && tur === 'mac') return kisi.map((p, i) => ({ ...p, x: i ? 0.88 : -0.88, y: p.galip ? 0.62 : G.length ? 0.22 : 0.4, z: 0.55, o: 1 }));
  if (!D.length) return sira(G, 0.6, 0.55, 1, 1.25); if (!G.length) return sira(D, 0.3, 0.5, 0.95, 1.15); return [...sira(D, 0.75, -0.55, 0.78, 1.05), ...sira(G, 0.4, 0.95, 0.98, 1.25)];
}
const huni = () => sekil().kutu(0, 0.03, 0, 0.5, 0.06, 0.5, 0.05, 0xff7a1f).torna([[0.19, 0.05], [0.12, 0.3], [0.105, 0.35], [0.03, 0.62], [0, 0.63]], [0xff7a1f, 0xff7a1f, 0xffffff, 0xff7a1f, 0xff7a1f], 28).bitir();
/** Haber katı: antrenmanda numaralı üç kaidede üç top ve huniler, röportajda ışık altında dev mikrofon. */
function haberKati(K, l, k, no, aktif, don) {
  levha(K, l, `tvl${no}`, k.levha, 3.98, 3.5); if (k.oyun !== 'antrenman') { l.push({ a: K.ag('tvkaide', kaide), m: yerlestir(0, 0, 0.4, 0, 0, 0, [1.5, 0.3, 1.2]), r: 0x0b46e0, p: 0.7, k: 0.3 }); modelKoy(K, l, k.oyun, [0, 1.72, 0.5], 1.34, don * 0.6); if (aktif) huzme(K, l, [0, 0.32, 0.5], 0.75, 0xcfe4ff, 1.1); return; }
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 1.22; const z = i === 1 ? 0.75 : 0.35; const y = i === 1 ? 0.95 : 0.7; l.push({ a: K.ag('tvkaide', kaide), m: yerlestir(x, 0, z, 0, 0, 0, [1.05, y, 0.9]), r: i === 1 ? ALTIN : 0x0b46e0, p: 0.7, k: 0.35 }); modelKoy(K, l, 'mac', [x, y + 0.56, z], 0.56, don + i);
    const d = K.yazi(`tvant${i}`, 'v1', 256, 128, (g, w, b) => { g.fillStyle = i === 1 ? KOYU : '#fff'; sigan(g, `${i + 1}.`, w / 2, b / 2, w - 20, b, 104); }); l.push({ a: birim.levha(K), m: yerlestir(x, y * 0.52, z + 0.452, 0, 0, 0, [0.36, 0.18, 1]), d, dm: 2, i: 0.5, g: false, p: 0 }); if (aktif) huzme(K, l, [x, y, z], 0.45, 0xffe08a, 0.5);
  }
  for (const [x, z] of [[-1.5, 1.5], [-0.5, 1.75], [0.5, 1.75], [1.5, 1.5]]) l.push({ a: K.ag('tvhuni', huni), m: yerlestir(x, 0, z, 0, 0.3, 0, 0.72), p: 0.35 });
}
function kat(K, l, k, i, aktif, t) {
  const no = i % 3; const tekli = k.tur === 'rekor' || k.tur === 'eniyi' || k.tur === 'kupa'; const don = K.az ? 0 : Math.sin(K.t * 0.9 + i) * 0.5; oda(K, l, ['lig', 'gun', 'haber'].includes(k.tur) ? null : tekli ? { masa: [0.85, 0, -0.45], isitici: [-1.32, 0, 1.5], don: 0.35 } : k.kisi.length === 2 ? { masa: [0, 0, -0.5], isitici: [0, 0, 1.75] } : null);
  if (k.tur === 'gun') { gunKati(K, l, k, no, aktif, t); return; }
  if (k.tur === 'haber') { haberKati(K, l, k, no, aktif, don); return; }
  if (k.tur === 'lig') { modelKoy(K, l, 'lig', [0, 1.75, 0.4], 1.42, don * 0.7); levha(K, l, `tvl${no}`, k.levha, 3.98, 3.3); if (aktif) huzme(K, l, [0, 0.05, 0.4], 0.6, 0xffe08a, 1.3); return; }
  levha(K, l, `tvl${no}`, k.levha, 3.72); modelKoy(K, l, k.tur === 'kupa' ? 'kupa' : k.oyun, tekli ? [1.16, 1.0, 0.95] : [0, 4.82, -1.7], tekli ? 0.56 : 0.44, don);
  const gel = aktif && !K.az ? Math.min(1, t / 0.5) : 1; const zipla = aktif && t < 9;
  for (const [j, p] of tvYerleri(k.kisi, k.tur).entries()) {
    const x = p.x - (tekli ? 0.42 : 0); const kazandi = p.galip && !k.esit; l.push({ a: K.ag('tvkaide', kaide), m: yerlestir(x, 0, p.z, 0, 0, 0, [1.05 * p.o, p.y, 1]), r: kazandi ? ALTIN : 0xcfd8df, p: 0.7, k: 0.4 });
    figur(K, l, { i: p.i, no: `tv${no}:${j}`, p: [x, p.y + (1 - gel) ** 2 * 0.7, p.z], o: p.o * (0.75 + 0.25 * gel), foto: p.id, ad: p.ad, vurgu: p.ben, sapka: kazandi ? 'tac' : null, saskin: !p.galip && !k.esit && k.tur === 'mac', kol: kazandi && zipla ? 1 : 0, ikiKol: true, zip: kazandi && zipla ? 0.7 : 0, ey: 0.14, ez: 0.6, eo: p.o < 0.75 ? 0.84 : 1.22 });
    if (kazandi && aktif) huzme(K, l, [x, p.y + 0.03, p.z], 0.7 * gel, 0xffe08a, 0.55);
  }
  if (aktif && k.kisi.some((p) => p.galip) && !k.esit) konfeti(K, l, t - 0.35, [0, 2.4, 0.7], 1.9, t < 7 ? 40 : 10);
}
const kaydir = (m, dy) => { const y = new Float32Array(m); y[13] += dy; return y; };
/** durum: {p: kaydırma yeri (kart, kesirli), kart: [{tur, oyun, esit, levha: {ust, buyuk}, kisi: [{id, i, ad, galip, ben}]}], patla: {no, emoji} | null} */
export const TV_AKIS = {
  kare(K, d) {
    const l = []; const n = d.kart.length; const p = Math.min(n - 1, Math.max(0, d.p)); const a = Math.floor(p); const aktif = Math.round(p); const t = K.gecen('tvakt', aktif, true); const yarim = p - a;
    for (let i = a; i <= a + 2; i++) {
      const dy = (p - i) * KAT; const m = []; const gorunur = d.kart[i] && (i === a ? yarim < 0.97 : i === a + 1 && yarim > 0.02); if (gorunur) kat(K, m, d.kart[i], i, i === aktif, t); else oda(K, m); for (const x of m) l.push({ ...x, m: kaydir(x.m, dy) });
    }
    const pt = d.patla ? K.gecen('tvpat', d.patla.no) : 9; if (d.patla && pt < 1.8 && !K.az) { const e = d.patla.emoji; const D = K.yazi(`tve:${e}`, e, 96, 96, (g, w) => { g.font = '72px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, w / 2, w / 2 + 4); }); for (let i = 0; i < 14; i++) { const u = pt * (0.75 + ((i * 37) % 11) / 22) - i * 0.03; if (u < 0 || u > 1.3) continue; const s = 0.3 * Math.min(1, u * 6) * Math.max(0, 1 - Math.max(0, u - 0.9) / 0.4); l.push({ a: birim.levha(K), m: yerlestir(1.5 - (((i * 53) % 17) / 17) * 3 + Math.sin(u * 7 + i) * 0.18, 0.1 + u * 4.4, 2.4, 0, 0, Math.sin(u * 6 + i) * 0.4, s), d: D, dm: 2, i: 0.9, g: false, p: 0 }); } }
    const uz = Math.max(KAT / (2 * Math.tan(ACI / 2)), sigdir(1.72, 1, ACI, K.oran)); const y = (0.5 - ASAGI) * 2 * Math.tan(ACI / 2) * uz;
    return { goz: [0, y + 1.7, uz], hedef: [0, y, 0], aci: ACI, sal: 0.03, gun: [-0.45, 1, 0.8], gunR: [1.55, 1.42, 1.2], ust: [0.52, 0.53, 0.58], alt: [0.36, 0.29, 0.24], zemin: 0x24201e, golge: { m: [0, 1.6, 0], r: 4.6 }, l, dokun: [] };
  },
};
