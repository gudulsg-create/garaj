// Garaj TV 3B — ana sayfadaki ayaklı eski televizyon: ekranın içi derin bir yayın sahnesidir, kanal değişince karıncalanır, dokununca kamera içine girer.
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { ESYALAR, plastikKoltuk, parkeZemin, DUVAR, YESIL, MOR } from '../uc/bizim-garaj.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { sigdir } from '../parti/figur.js';
import { figur, konfeti, sigan, kutucuk, karis, css, birim } from '../parti/sahne.js';
import { modelKoy } from './tv-uc.js';

const PI = Math.PI; const ACI = 0.5; const YAZI = 'Manrope, system-ui, sans-serif'; const ALTIN = 0xffc531; const AHSAP = 0x8a4f26; const KOYU = 0x1d2026;
/** Ekran boşluğu: kasanın ortasına göre x kayması, eni, boyu; dünya birimi. */
export const EKRAN = { x: -0.44, en: 3.46, boy: 2.42 };
const KASA = { en: 4.72, boy: 2.98, y: 2.12, z: -0.35 }; const BANT = 0.6; const SERIT = 0.27; const SAHNE = -EKRAN.boy / 2 + SERIT + BANT; // sahnenin zemini alt yazının üstünde başlar
const RENK = { rekor: [0x5b2f8f, 0x8b4fc4], eniyi: [0x23688c, 0x3a94bf], kupa: [0x173a86, 0x2c62c9], lig: [0x43188a, 0x6d33c2], liggun: [0x43188a, 0x6d33c2], esit: [0x4c5566, 0x6d7890], mac: [0xc4472a, 0xee7a3c], bos: [0x1f6d70, 0x34a09b] };

/** Köşesi yuvarlak dikdörtgenin çevresi, saat yönünün tersine. */
const cevre = (en, boy, r, x = 0, y = 0, n = 7) => { const l = []; for (const [k, sx, sy] of [[0, 1, 1], [1, -1, 1], [2, -1, -1], [3, 1, -1]]) for (let i = 0; i < n; i++) { const a = (k + i / (n - 1)) * PI / 2; l.push([x + sx * (en / 2 - r) + Math.cos(a) * r, y + sy * (boy / 2 - r) + Math.sin(a) * r]); } return l; };
/** Ekranın arkasından yayılan ışınlar, ekran boşluğuna göre kesilmiş. faz: 0–2, sırayla parlarlar. */
export function isinAgi(faz) {
  const s = sekil(); const W = EKRAN.en / 2 + 0.12; const H = EKRAN.boy / 2 + 0.12; const n = 24; const m = [0, 0.05]; const uc = (a) => { const c = Math.cos(a); const d = Math.sin(a); const t = Math.min(c ? ((c > 0 ? W : -W) - m[0]) / c : Infinity, d ? ((d > 0 ? H : -H) - m[1]) / d : Infinity); return [m[0] + c * t, m[1] + d * t]; };
  for (let i = faz; i < n; i += 3) { const a = (i / n) * PI * 2; const b = a + (PI * 2 / n) * 0.55; s.levha([m, uc(a), uc((a + b) / 2), uc(b)], 0, 0.01, 0xffffff); } return s.bitir();
}
/** Ön yüzü bombeli cam; dokusu düz levhanınki gibi oturur. */
const camAgi = () => sekil().yuzey(18, 14, (u, w) => { const x = u * 2 - 1; const y = w * 2 - 1; return [x, y, 0.1 * (1 - x * x) * (1 - y * y)]; }, 0xffffff).bitir();
const kasaAgi = () => {
  const { en, boy } = KASA; const s = sekil().halka(cevre(en, boy, 0.42), cevre(en - 0.3, boy - 0.3, 0.3), 0, 1.3, AHSAP).halka(cevre(en - 0.02, boy - 0.02, 0.42), cevre(en - 0.4, boy - 0.4, 0.26), 0.66, 0.06, 0xb06a35);
  s.halka(cevre(en - 0.28, boy - 0.28, 0.3), cevre(EKRAN.en, EKRAN.boy, 0.4, EKRAN.x), 0.6, 0.14, KOYU).halka(cevre(EKRAN.en + 0.1, EKRAN.boy + 0.1, 0.44, EKRAN.x), cevre(EKRAN.en - 0.02, EKRAN.boy - 0.02, 0.39, EKRAN.x), 0.68, 0.06, 0xd9b25a);
  s.kutu(0, 0, -0.62, en - 0.2, boy - 0.2, 0.08, 0.02, 0x15171c); for (const [x, y, w, h] of [[EKRAN.x, EKRAN.boy / 2 + 0.05, EKRAN.en, 0.06], [EKRAN.x - EKRAN.en / 2 - 0.05, 0, 0.06, EKRAN.boy], [EKRAN.x + EKRAN.en / 2 + 0.05, 0, 0.06, EKRAN.boy]]) s.kutu(x, y, 0, w, h, 1.2, 0, 0x15171c);
  for (let i = 0; i < 9; i++) s.kutu(1.82, -0.36 - i * 0.095, 0.69, 0.62, 0.045, 0.05, 0.015, 0x59606c); s.kutu(1.82, 1.02, 0.685, 0.64, 0.24, 0.03, 0.03, 0xd9b25a); return s.bitir();
};
const ayakAgi = () => { const s = sekil().kutu(0, 0.6, -0.35, 4.1, 0.1, 0.9, 0.03, 0x6b3a1c); for (const x of [-1, 1]) for (const z of [-0.72, 0.02]) s.cubuk([x * 1.6, 0.6, z], [x * 1.92, 0.07, z + (z < -0.3 ? -0.14 : 0.16)], 0.066, AHSAP, 10).kure(x * 1.92, 0.05, z + (z < -0.3 ? -0.14 : 0.16), 0.075, 0.05, 0.075, 0xd9b25a, 6, 10); return s.bitir(); };
const dugmeAgi = () => sekil().ekle(sekil().torna([[0.2, 0], [0.2, 0.05], [0.15, 0.07], [0.14, 0.15], [0.12, 0.17], [0, 0.17]], [0x3a3f49, 0x3a3f49, 0xe8c56b, 0xe8c56b, 0xf6dd94], 26).bitir(), yerlestir(0, 0, 0, PI / 2)).kutu(0, 0.075, 0.175, 0.03, 0.12, 0.02, 0.008, 0xc9372c).bitir();
const antenAgi = () => sekil().cubuk([0, 0, 0], [0, 1.02, 0], 0.017, 0xd5dbe1, 8).cubuk([0, 0, 0], [0, 0.5, 0], 0.026, 0xb4bcc5, 8).kure(0, 1.04, 0, 0.055, 0.055, 0.055, 0xd8402f, 8, 12).bitir();
/** Televizyonun üstündeki dantel: üstte örtü, önden sarkan üçgen ucu. */
const dantel = (K) => K.yazi('tvdantel', 'v1', 512, 256, (g, w, b) => {
  g.fillStyle = '#fffdf6'; g.strokeStyle = '#fffdf6'; g.beginPath(); g.moveTo(0, 0); const n = 12; for (let i = 0; i <= n; i++) { const u = i / n; const y = 30 + (b - 74) * (1 - Math.abs(u * 2 - 1)); g.lineTo(u * w, y); } g.lineTo(w, 0); g.closePath(); g.fill();
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const y = 30 + (b - 74) * (1 - Math.abs(u * 2 - 1)); g.beginPath(); g.arc(u * w, y, 23, 0, PI * 2); g.fill(); } g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const y = 30 + (b - 74) * (1 - Math.abs(u * 2 - 1)); g.beginPath(); g.arc(u * w, y, 9, 0, PI * 2); g.fill(); }
  for (let j = 0; j < 4; j++) for (let i = j; i < n - j; i++) { const x = ((i + 0.5) / n) * w; const y = 22 + j * 36; if (y > 6 + (b - 74) * (1 - Math.abs((x / w) * 2 - 1))) continue; for (let a = 0; a < 4; a++) { g.beginPath(); g.ellipse(x + Math.cos(a * PI / 2 + 0.78) * 8, y + Math.sin(a * PI / 2 + 0.78) * 8, 5.5, 3, a * PI / 2 + 0.78, 0, PI * 2); g.fill(); } }
});
/** Yayındaki kişilerin yeri; ekranın ortasına göre. → [{...kisi, x, y, z, o}] */
export function ekranYerleri(kisi, tekli) {
  const G = kisi.filter((p) => p.galip); const D = kisi.filter((p) => !p.galip); if (tekli) return (G.length ? G : D).slice(0, 1).map((p) => ({ ...p, x: -0.72, y: SAHNE - 0.06, z: 0.02, o: 0.92 }));
  if (kisi.length === 2) return kisi.map((p, i) => ({ ...p, x: i ? 1.06 : -1.06, y: SAHNE - (p.galip || !G.length ? 0.04 : 0.16), z: p.galip ? 0.06 : -0.1, o: p.galip ? 0.82 : 0.74 }));
  const l = (G.length ? G : D).slice(0, 4); const n = l.length; const ara = n > 1 ? Math.min(0.95, 2.3 / (n - 1)) : 0; return l.map((p, i) => ({ ...p, x: (i - (n - 1) / 2) * ara, y: SAHNE - 0.08, z: i % 2 ? -0.12 : 0.04, o: n > 3 ? 0.72 : 0.84 }));
}
/** Akan haber şeridi: yazı dokuda iki kez durur, pencere üstünde kayar. */
function serit(K, l, M, yazilar) {
  const EN = 3072; const pen = (EKRAN.en / SERIT) * 64; const d = K.yazi('tvserit', yazilar.join('|'), EN, 64, (g, w, b) => {
    g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, b); g.font = `800 38px ${YAZI}`; g.textBaseline = 'middle'; g.fillStyle = '#14161b'; let m = ''; for (const y of yazilar.length ? yazilar : ['Garaj TV yayında']) { const s = `${m}${y}     ●     `; if (m && g.measureText(s).width > w - pen) break; m = s; }
    const u = Math.min(w - pen, g.measureText(m).width); K.tvtur = u; for (let x = 24; x < w; x += u) g.fillText(m, x, b / 2 + 3);
  });
  const u = K.az ? 0 : ((K.t * 95) % (K.tvtur ?? 1000)) / EN; l.push({ a: birim.levha(K), m: carp4(M, yerlestir(EKRAN.x, -EKRAN.boy / 2 + SERIT / 2, 0.545, 0, 0, 0, [EKRAN.en / 2, SERIT / 2, 1])), d, dk: [u, 0, pen / EN, 1], i: 0.8, g: false, p: 0.1 });
}
function yayin(K, l, M, d, t) {
  const k = d.kart; const [a, b] = RENK[!k ? 'bos' : k.tur === 'mac' && k.esit ? 'esit' : k.tur] ?? RENK.mac; const koy = (x, y, z, o = 1, rx = 0) => carp4(M, yerlestir(EKRAN.x + x, y, z, rx, 0, 0, o)); const acik = K.az ? 1 : Math.min(1, t / 0.4); const E = 1 - (1 - acik) ** 3;
  l.push({ a: birim.levha(K), m: koy(0, 0, -0.5, [EKRAN.en / 2 + 0.14, EKRAN.boy / 2 + 0.14, 1]), r: a, i: 0.8, g: false, p: 0 }); for (const f of [0, 1, 2]) { const g = K.az ? 0.5 : 0.5 + 0.5 * Math.sin(K.t * 1.6 - f * 2.1); l.push({ a: K.ag(`tvisin${f}`, () => isinAgi(f)), m: koy(0, 0, -0.47), r: karis(a, b, 0.35 + 0.65 * g), i: 0.85, g: false, p: 0 }); }
  l.push({ a: K.ag('tvsahne', () => sekil().torna([[0, -0.2], [1.62, -0.2], [1.62, -0.02], [1.56, 0], [0, 0]], [0xffffff, 0xffffff, 0xffffff, 0xf2ead8], 44).bitir()), m: koy(0, SAHNE - 0.05, -0.05, [1, 1, 0.26]), r: karis(b, 0xffffff, 0.45), p: 0.6, i: 0.2, g: false });
  if (k) {
    const tekli = k.kisi.length === 1; const ikili = k.kisi.length === 2; const don = K.az ? 0.2 : Math.sin(K.t * 0.9) * 0.55; const buyuk = k.tur === 'lig'; const icine = []; const zipla = t < 5;
    for (const [i, p] of ekranYerleri(k.kisi, tekli).entries()) { const kazandi = p.galip && !k.esit; figur(K, icine, { i: p.i, no: `tvd${i}`, p: [EKRAN.x + p.x, p.y - (1 - E) * 0.9, p.z], o: p.o, foto: p.id, sapka: kazandi ? 'tac' : null, saskin: ikili && !p.galip && !k.esit, gri: ikili && !p.galip && !k.esit ? 0.35 : 0, kol: kazandi && zipla ? 1 : 0, ikiKol: true, zip: kazandi && zipla ? 0.35 : 0 }); }
    if (buyuk) modelKoy(K, icine, 'lig', [EKRAN.x, 0.36, 0], 0.74 * (0.6 + 0.4 * E), don * 0.6); else modelKoy(K, icine, k.tur === 'kupa' ? 'kupa' : k.oyun, [EKRAN.x + (tekli ? 0.82 : 0), tekli ? 0.2 : ikili ? 0.86 : 0.86, tekli ? 0 : -0.2], (tekli ? 0.56 : 0.26) * (0.5 + 0.5 * E), don);
    if (ikili) { const s = K.yazi('tvskor', k.levha.buyuk, 360, 190, (g, w, h) => { kutucuk(g, 6, 6, w - 12, h - 12, 34, '#14161be8'); g.fillStyle = '#fff'; sigan(g, k.levha.buyuk, w / 2, h / 2, w - 44, h - 24, 112, { enAz: 34 }); }); icine.push({ a: birim.levha(K), m: yerlestir(EKRAN.x, 0.22, 0.2, 0, 0, 0, [0.52 * E + 0.001, 0.275, 1]), d: s, dm: 2, i: 0.8, g: false, p: 0 }); }
    if (k.kisi.some((p) => p.galip) && !k.esit && t < 7) { const m = []; konfeti(K, m, t + 0.9, [0, 0.4, 0.1], 1.5, 22); for (const x of m) if (Math.abs(x.m[12]) < EKRAN.en / 2 - 0.1 && x.m[13] < EKRAN.boy / 2 && x.m[13] > SAHNE) { x.m = carp4(yerlestir(EKRAN.x, 0, 0), x.m); x.m[14] = Math.max(-0.4, Math.min(0.45, x.m[14])); icine.push(x); } }
    for (const x of icine) l.push({ ...x, m: carp4(M, x.m), g: false, i: Math.max(x.i ?? 0, 0.16) });
  }
  const bant = K.yazi('tvbant', `${k?.levha.ust}|${k?.baslik}|${a}`, 1040, 180, (g, w, h) => { g.fillStyle = '#14161b'; g.fillRect(0, 0, w, h); g.fillStyle = css(b); g.fillRect(0, 0, w, 10); g.fillStyle = '#ffd23f'; sigan(g, k?.levha.ust ?? 'Garaj TV', w / 2, 40, w - 60, 44, 38, { enAz: 22 }); g.fillStyle = '#fff'; sigan(g, k?.baslik ?? 'İlk maçla yayın başlar', w / 2, 118, w - 60, 104, 86, { enAz: 36 }); });
  l.push({ a: birim.levha(K), m: koy((1 - E) * -0.5, -EKRAN.boy / 2 + SERIT + BANT / 2, 0.54, [EKRAN.en / 2, BANT / 2, 1]), d: bant, i: 0.85, g: false, p: 0.1 }); serit(K, l, M, d.serit ?? []);
  if (k?.rozet) { const yeni = k.rozet === 'YENİ'; const r = K.yazi('tvrozet', k.rozet, 420, 84, (g, w, h) => { g.font = `800 46px ${YAZI}`; const e = Math.min(w - 4, g.measureText(k.rozet).width + (yeni ? 84 : 48)); kutucuk(g, 2, 6, e, h - 12, 22, yeni ? '#e0301e' : '#14161bcc'); g.fillStyle = '#fff'; if (yeni) { g.beginPath(); g.arc(36, h / 2, 12, 0, PI * 2); g.fill(); } g.textBaseline = 'middle'; g.fillText(k.rozet, yeni ? 60 : 26, h / 2 + 3, w - 50); }); l.push({ a: birim.levha(K), m: koy(-0.98, SAHNE + 0.04, 0.55, [0.6, 0.12, 1]), d: r, dm: 2, i: 0.85, g: false, p: 0 }); }
}
function cam(K, l, M, t) {
  const m = carp4(M, yerlestir(EKRAN.x, 0, 0.56, 0, 0, 0, [EKRAN.en / 2, EKRAN.boy / 2, 1])); const a = K.ag('tvcam', camAgi);
  if (!K.az && t < 0.55) { const no = Math.floor(K.t * 18) % 3; const d = K.yazi(`tvkar${no}`, 'v1', 128, 88, (g, w, h) => { const q = g.createImageData(w, h); for (let i = 0; i < q.data.length; i += 4) { const v = 40 + Math.random() * 215; q.data[i] = q.data[i + 1] = v; q.data[i + 2] = v * 1.06; q.data[i + 3] = 255; } g.putImageData(q, 0, 0); }); l.push({ a, m, d, s: t < 0.2 ? 0.96 : 0.96 * (1 - (t - 0.2) / 0.35), i: 0.9, g: false, p: 0 }); }
  const y = K.yazi('tvyansima', 'v2', 512, 360, (g, w, h) => { for (let i = 0; i < h; i += 4) { g.fillStyle = '#00000012'; g.fillRect(0, i, w, 2); } const r = g.createRadialGradient(w / 2, h / 2, h * 0.45, w / 2, h / 2, w * 0.62); r.addColorStop(0, '#0000'); r.addColorStop(1, '#0009'); g.fillStyle = r; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff14'; g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.84, 0); g.lineTo(w * 0.5, h); g.lineTo(w * 0.28, h); g.fill(); g.beginPath(); g.moveTo(w * 0.88, 0); g.lineTo(w * 0.93, 0); g.lineTo(w * 0.59, h); g.lineTo(w * 0.54, h); g.fill(); }); l.push({ a, m, d: y, dm: 2, i: 0.6, g: false, p: 0 });
}
/** durum: {no, sira, adet, yeni, serit: [yazı], gir: ekrana giriliyor, kart: {tur, oyun, esit, levha, kisi, baslik, rozet} | null} */
export const TV_DUVAR = {
  kare(K, d) {
    const l = []; const t = K.gecen('no', d.no, true); const genis = K.oran > 1.7; const M = yerlestir(0, KASA.y, KASA.z); const [a, b] = RENK[!d.kart ? 'bos' : d.kart.tur === 'mac' && d.kart.esit ? 'esit' : d.kart.tur] ?? RENK.mac;
    l.push({ a: K.ag('twduvar', () => sekil().kutu(0, 5, -2.1, 40, 12, 0.2, 0, DUVAR).kutu(0, 0.09, -1.98, 40, 0.18, 0.05, 0, 0xbdb49d).bitir()), m: yerlestir(0, 0, 0), p: 0.05 }, { a: K.ag('twparke', () => parkeZemin(15, 6.4)), m: yerlestir(0, 0, 1.1), p: 0.3 });
    const esya = (ad, p, ry = 0, o = 1, parlak = 0.3) => l.push({ a: K.ag(`tw:${ad}`, ESYALAR[ad]), m: yerlestir(...p, 0, ry, 0, o), p: parlak }); esya('koliler', [2.75, 0, -1.55], 0, 1.05); esya('vantilatorler', [-2.75, 0, -1.55], 0, 1.05, 0.6); if (genis) { esya('motor', [-4.7, 0, -0.1], 0.5, 1.15, 0.6); esya('masa', [4.55, 0, -0.1], -0.3, 1.1); esya('isitici', [3.3, 0, 0.7], -0.4, 1); }
    // önde televizyonu izleyen iki plastik koltuk, arkadan
    for (const [x, r, y] of [[-1, YESIL, 0.42], [1, MOR, -0.42]]) l.push({ a: K.ag(`tw${r}`, () => plastikKoltuk(r)), m: yerlestir(x * (genis ? 3.1 : 2.28), 0, 1.75, 0, PI + y, 0, 1.02), p: 0.4 });
    l.push({ a: birim.kure(K), m: yerlestir(0, 0.004, -0.3, 0, 0, 0, [2.5, 0.003, 1]), r: 0x000000, s: 0.34, g: false, p: 0 }, { a: birim.kure(K), m: yerlestir(EKRAN.x, 0.008, 1.05, 0, 0, 0, [1.9, 0.003, 0.95]), r: karis(b, 0xffffff, 0.25), s: 0.2 + (K.az ? 0 : 0.05 * Math.sin(K.t * 5) + 0.25 * Math.max(0, 1 - t / 0.6)), i: 1, g: false, p: 0 });
    l.push({ a: K.ag('twayak', ayakAgi), m: yerlestir(0, 0, 0), p: 0.5 }, { a: K.ag('twkasa', kasaAgi), m: M, p: 0.62, g: false }); const kanal = K.y('kanal', d.sira ?? 0, 9, d.sira ?? 0); const dugme = K.ag('twdugme', dugmeAgi); l.push({ a: dugme, m: carp4(M, yerlestir(1.82, 0.58, 0.67, 0, 0, -kanal * 0.9)), p: 0.7 }, { a: dugme, m: carp4(M, yerlestir(1.82, 0.06, 0.67, 0, 0, 0.7, 0.86)), p: 0.7 });
    const ad = K.yazi('twad', 'v1', 256, 88, (g, w, h) => { g.fillStyle = '#d9b25a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a0c'; sigan(g, 'GARAJ TV', w / 2, h / 2, w - 16, h, 50); }); l.push({ a: birim.levha(K), m: carp4(M, yerlestir(1.82, 1.02, 0.704, 0, 0, 0, [0.29, 0.1, 1])), d: ad, p: 0.4, i: 0.2, g: false });
    const n = Math.min(5, d.adet ?? 0); for (let i = 0; i < n; i++) { const yan = i === d.sira; l.push({ a: birim.kure(K), m: carp4(M, yerlestir(1.82 + (i - (n - 1) / 2) * 0.125, 0.325, 0.69, 0, 0, 0, yan ? 0.042 : 0.032)), r: yan ? 0xff5a3c : 0x5a4a44, i: yan ? 1 : 0.1, g: false, p: 0.4 }); }
    yayin(K, l, M, d, t); cam(K, l, M, t);
    const ust = KASA.y + KASA.boy / 2; const D = dantel(K); l.push({ a: birim.levha(K), m: yerlestir(-0.1, ust - 0.135, KASA.z + 0.706, 0.06, 0, 0, [0.92, 0.155, 1]), d: D, dm: 2, i: 0.35, g: false, p: 0 }, { a: birim.kutu(K), m: yerlestir(-0.1, ust + 0.012, KASA.z + 0.2, 0, 0, 0, [1.84, 0.024, 1]), r: 0xfffdf6, p: 0.1 });
    const titre = K.az ? 0 : Math.sin(K.t * 26) * 0.07 * Math.max(0, 1 - t / 0.9) + Math.sin(K.t * 1.1) * 0.012; l.push({ a: K.ag('twtaban', () => sekil().torna([[0, 0], [0.24, 0], [0.22, 0.08], [0.1, 0.16], [0, 0.17]], 0x2b2f38, 24).bitir()), m: yerlestir(0.35, ust + 0.02, KASA.z + 0.1), p: 0.6 }); for (const x of [-1, 1]) l.push({ a: K.ag('twanten', antenAgi), m: yerlestir(0.35 + x * 0.05, ust + 0.14, KASA.z + 0.1, 0, 0, -x * (0.72 + titre)), p: 0.8, k: 0.5 });
    l.push({ a: K.ag('tw:gazoz', ESYALAR.gazoz), m: yerlestir(-0.72, ust + 0.02, KASA.z + 0.2, 0, 0, 0, 1.15), p: 0.7 });
    for (let i = 0; i < 17; i++) { const u = i / 16; l.push({ a: birim.kure(K), m: yerlestir((u - 0.5) * 11, 4.75 - Math.sin(((u * 4) % 1) * PI) * 0.38, -1.7, 0, 0, 0, 0.085), r: [0xffd98a, 0xff9d7a, 0xa9e0c0][i % 3], i: 0.75 + (K.az ? 0 : 0.25 * Math.sin(K.t * 2 + i)), g: false }); }
    const uz = sigdir(genis ? 4.3 : 2.5, 2.2, ACI, K.oran) + 0.35; const kam = d.gir ? { goz: [EKRAN.x, KASA.y, 3.4], hedef: [EKRAN.x, KASA.y, 0] } : { goz: [0, 2.75, uz], hedef: [0, 2.14, 0] };
    return { ...kam, aci: ACI, sal: d.gir ? 0 : 0.055, gun: [-0.45, 1, 0.8], gunR: [1.42, 1.28, 1.08], ust: [0.48, 0.49, 0.54], alt: [0.35, 0.27, 0.22], zemin: 0x24201e, golge: { m: [0, 1.6, 0], r: 4.4 }, l, dokun: [{ id: 'tv', p: [0, 1.9, 0], w: 9, h: 9 }], a };
  },
};
