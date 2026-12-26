// Garaj TV 3B — duvardaki televizyon ve akış: her kart garajın bir katıdır, kaydırınca kamera katlar arasında iner çıkar.
import { sekil } from '../uc/sekil.js';
import { yerlestir, uygula } from '../uc/matris.js';
import { gazozKapagi, DOSEME_MODEL } from '../uc/garaj-esya.js';
import { ESYALAR, bizimKanepe, plastikKoltuk, parkeZemin, DUVAR, YESIL, MOR } from '../uc/bizim-garaj.js';
import { SATRANC } from '../uc/taslar.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { sigdir } from '../parti/figur.js';
import { figur, huzme, konfeti, tabela, sigan, birim } from '../parti/sahne.js';
import { SIMGELER } from './simge-model.js';
import { simgeSigdir, parcalari } from './simge-uc.js';

const PI = Math.PI; const ACI = 0.5; const KAT = 8.6; const ASAGI = 0.37; // katın zemini ekranın altından bu oranda yukarıda durur
const ALTIN = 0xffc531; const KREM = '#fffaf0'; const KOYU = '#14161b';
const tekil = (f, r = 0xffffff, ry = 0.4, rx = 0.2) => ({ ry, rx, parca: () => ({ x: f() }), diz: () => ({ x: { m: yerlestir(0, 0, 0), r } }) });
const EK = { tavla: tekil(DOSEME_MODEL[4]), pisti: tekil(DOSEME_MODEL[3]), batak: tekil(DOSEME_MODEL[3]), kapak: tekil(gazozKapagi), satranc: tekil(SATRANC.n, 0xf4ead2), dama: tekil(SATRANC.p, 0xd8402f), penalti: SIMGELER.mac, kacak: SIMGELER.kacaklastik };
const model = (oyun) => EK[oyun] ?? SIMGELER[oyun] ?? SIMGELER.salon; const hazir = new Map();
/** Oyunun modelini p noktasına, yarı boyu b olacak biçimde koyar; kendi çevresinde salınır. */
function modelKoy(K, l, oyun, p, b, don) {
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
  esya(K, l, 'koliler', [0.35, 0, -2.3]); esya(K, l, 'vantilatorler', [-1.35, 0, -2.25], 0, 1, 0.6); esya(K, l, 'motor', [-2.7, 0, 1.2], PI / 2 + 0.25, 1.1, 0.6); const yesil = K.ag('tvyesil', () => plastikKoltuk(YESIL)); const mor = K.ag('tvmor', () => plastikKoltuk(MOR));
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
function kat(K, l, k, i, aktif, t) {
  const no = i % 3; const tekli = k.tur === 'rekor' || k.tur === 'eniyi' || k.tur === 'kupa'; const don = K.az ? 0 : Math.sin(K.t * 0.9 + i) * 0.5; oda(K, l, k.tur === 'lig' ? null : tekli ? { masa: [0.85, 0, -0.45], isitici: [-1.32, 0, 1.5], don: 0.35 } : k.kisi.length === 2 ? { masa: [0, 0, -0.5], isitici: [0, 0, 1.75] } : null);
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

const kasaAgi = () => {
  const s = sekil().kutu(0, 0, -0.1, 3.5, 2.24, 0.42, 0.16, 0x7a431f).kutu(0, 0, 0.1, 3.3, 2.04, 0.1, 0.1, 0x1b1e24).kutu(1.42, 0, 0.17, 0.3, 1.8, 0.05, 0.03, 0x2b2f38); for (const [y, r] of [[0.62, 0.11], [0.26, 0.11]]) s.ekle(sekil().torna([[r, 0], [r * 0.9, 0.09], [0, 0.1]], ALTIN, 20).bitir(), yerlestir(1.42, y, 0.19, PI / 2)); for (let i = 0; i < 5; i++) s.kutu(1.42, -0.16 - i * 0.13, 0.205, 0.2, 0.05, 0.02, 0.01, 0x8b919c);
  for (const x of [-1, 1]) s.cubuk([x * 0.08, 1.1, -0.1], [x * 0.75, 1.72, -0.2], 0.025, 0xcfd8df, 10).kure(x * 0.75, 1.72, -0.2, 0.06, 0.06, 0.06, 0xd8402f, 8, 12); return s.kutu(0, 1.12, -0.1, 0.4, 0.12, 0.26, 0.05, 0x3a3f47).bitir();
};
/** Ana sayfadaki televizyon. durum: {no: sıradaki kart, kart: {tur, oyun, ust, baslik, kisi} | null, yeni: yeni kart sayısı} */
export const TV_DUVAR = {
  kare(K, d) {
    const l = []; const k = d.kart; const t = K.gecen('no', d.no, true); const acik = K.az ? 1 : Math.min(1, t / 0.35); const dar = K.oran < 2; const X = dar ? -0.62 : -0.95; const Y = 1.86; oda(K, l);
    l.push({ a: K.ag('tvkasa', kasaAgi), m: yerlestir(X, Y, -0.9), p: 0.5 });
    const e = K.yazi('tvek', `${k?.ust}|${k?.baslik}|${d.yeni}`, 560, 368, (g, w, b) => {
      const r = g.createLinearGradient(0, 0, w, b); r.addColorStop(0, '#1f5f66'); r.addColorStop(1, '#10252c'); g.fillStyle = r; g.fillRect(0, 0, w, b); g.fillStyle = '#ffd23f'; sigan(g, k?.ust ?? 'Garaj TV', w / 2, 58, w - 50, 60, 42, { enAz: 22 }); g.fillStyle = '#fff'; sigan(g, k?.baslik ?? 'İlk maçla yayın başlar', w / 2, 190, w - 50, 190, 74, { enAz: 30 });
      g.fillStyle = '#ffffff2e'; g.beginPath(); g.roundRect(w / 2 - 120, b - 74, 240, 50, 25); g.fill(); g.fillStyle = '#fff'; sigan(g, d.yeni ? `${d.yeni} yeni` : 'İzle', w / 2, b - 49, 200, 44, 32);
    });
    const E = yerlestir(X - 0.17, Y, -0.735, 0, 0, 0, [1.36 * (0.2 + 0.8 * acik), 0.9 * Math.max(0.02, acik), 1]); l.push({ a: birim.levha(K), m: E, d: e, i: 0.85, g: false, p: 0.4 });
    if (acik < 1) l.push({ a: birim.levha(K), m: yerlestir(X - 0.17, Y, -0.72, 0, 0, 0, [1.36, 0.9, 1]), r: 0xeaf6ff, s: 0.5 * (1 - acik), i: 1, g: false });
    const kisi = k?.kisi?.[0]; const fx = dar ? 1.72 : 1.95; if (kisi) figur(K, l, { i: kisi.i, no: 'tvd', p: [fx, 0.5 + (1 - acik) * 0.4, 0.2], o: 0.98, foto: kisi.id, ad: kisi.ad, sapka: kisi.galip ? 'tac' : null, kol: t < 2.2 && !K.az ? 1 : 0, ikiKol: true, zip: t < 2.2 ? 0.5 : 0, ey: 0.14, ez: 0.6, eo: 1.2 }); if (kisi) l.push({ a: K.ag('tvkaide', kaide), m: yerlestir(fx, 0, 0.2, 0, 0, 0, [1.05, 0.5, 1]), r: ALTIN, p: 0.7, k: 0.4 });
    if (k) modelKoy(K, l, k.oyun, kisi ? [dar ? -1.95 : -2.75, 0.5, 0.75] : [fx, 1.2, 0.2], kisi ? 0.45 : 0.8, K.az ? 0 : Math.sin(K.t * 0.9) * 0.5);
    const uz = sigdir(dar ? 2.5 : 3, 1.72, ACI, K.oran) + 0.4; return { goz: [0, 2.7, uz], hedef: [0, 1.62, 0], aci: ACI, sal: 0.04, gun: [-0.45, 1, 0.8], gunR: [1.5, 1.36, 1.14], ust: [0.5, 0.51, 0.56], alt: [0.36, 0.28, 0.22], zemin: 0x24201e, golge: { m: [0, 1.4, 0], r: 4 }, l, dokun: [{ id: 'tv', p: [0, 1.6, 0], w: 9, h: 9 }] };
  },
};
