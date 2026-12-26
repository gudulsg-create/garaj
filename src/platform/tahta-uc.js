// Garaj — satranç, dama ve tavlanın 3B tahtası. Durum tutmaz; masa.js her çizimde guncelle() çağırır, dokunulan kare geri verilir.
import { motorKur } from '../uc/motor.js';
import { sekil, levhaModeli, diskModeli } from '../uc/sekil.js';
import { sehpaAgi, cayBardagi } from '../uc/garaj-esya.js';
import { yerlestir, ters4, yereVur } from '../uc/matris.js';
import { carp4, perspektif, bakis } from '../oyunlar/gece/motor.js';
import { MASA_ISIK, yaziDokusu } from '../uc/ortak.js';
import { uyanik, hareketli } from '../uc/sahne.js';
import { SATRANC, SATRANC_BOY, pul, tac, zar, ZAR_DONUS } from '../uc/taslar.js';

const YATAY = -Math.PI / 2; const FILDISI = 0xfbeed2; const SIYAH = 0x2e2a28; const ISIK = MASA_ISIK;
function ortak(ad, oran) { // tuval, motor, ışınla dokunma
  const el = document.createElement('canvas'); el.className = 'ms-uc'; el.style.aspectRatio = String(oran); el.setAttribute('role', 'img'); el.setAttribute('aria-label', ad); const m = motorKur(el); if (!m) return null; let ters = null;
  return { el, m, bak: (pv) => { ters = ters4(pv); }, isin: (e, y) => { const r = el.getBoundingClientRect(); return ters && yereVur(ters, ((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2, y); } };
}
const bakisi = (goz, hedef, aci, oran) => carp4(perspektif(aci, oran, 0.5, 60), bakis(goz, hedef));

function kareSahne(dama, sec) {
  const oran = 1.1; const t = ortak(dama ? 'Dama tahtası' : 'Satranç tahtası', oran); if (!t) return null; const { m, el } = t; const A = { sehpa: m.ag(sehpaAgi(15, 13)), cay: m.ag(cayBardagi()), levha: m.ag(levhaModeli()), disk: m.ag(diskModeli(0.02)), halka: m.ag(sekil().simit(0, 0, 0, 0.42, 0.045, 0xffffff).bitir()) };
  const s = sekil().kutu(0, -0.25, 0, 8.9, 0.44, 8.9, 0.12, 0x5a2f16).kutu(0, -0.03, 0, 8.16, 0.05, 8.16, 0.01, 0xe0b45c); for (let i = 0; i < 64; i++) s.kutu((i & 7) - 3.5, -0.02, (i >> 3) - 3.5, dama ? 0.96 : 1, 0.04, dama ? 0.96 : 1, dama ? 0.02 : 0, dama ? ((i >> 3) + i) % 2 ? 0xe9cd97 : 0xefd7a6 : ((i >> 3) + i) % 2 ? 0xa0602f : 0xf0d9ae); A.tahta = m.ag(s.bitir());
  if (dama) { A.pul = m.ag(pul()); A.tac = m.ag(tac()); } else for (const k of Object.keys(SATRANC)) A[k] = m.ag(SATRANC[k]());
  const yazi = yaziDokusu(m, [...'abcdefgh12345678'], { en: 64, renk: '#f5d9a0', punto: 46 }); const goz = [0, 17.7, 9.4]; const pv = bakisi(goz, [0, 0, dama ? 0.05 : -0.22], 0.462, oran); t.bak(pv); const h = hareketli({ zip: dama ? 0.5 : 0.7 }); let d = null; let odak = null;
  const yer = (i) => { const j = d.ters ? 63 - i : i; return [(j & 7) - 3.5, 0, (j >> 3) - 3.5]; };
  const u = uyanik(el, (n) => {
    if (!d) return; const l = [{ a: A.sehpa, m: yerlestir(0, -0.47, 0), p: 0.35 }, { a: A.cay, m: yerlestir(-5.5, -0.47, -4.4, 0, 0.6, 0, 2.1), p: 0.7 }, { a: A.cay, m: yerlestir(5.5, -0.47, -4.4, 0, -0.5, 0, 2.1), p: 0.7 }, { a: A.tahta, m: yerlestir(0, 0, 0), p: 0.5 }]; const kare = (i, r, g, y = 0.004) => { const [x, , z] = yer(i); l.push({ a: A.levha, m: yerlestir(x, y, z, YATAY, 0, 0, 0.5), r, s: g, i: 0.35, p: 0 }); };
    for (const i of d.son ?? []) kare(i, 0x6fae4a, 0.5); if (d.sah >= 0) kare(d.sah, 0xff2f22, 0.75, 0.006); if (d.secili != null) kare(d.secili, 0xffd23f, 0.85, 0.008); if (dama && d.secili == null) for (const i of d.oynar) kare(i, 0xffd23f, 0.42, 0.007);
    for (const i of d.hedef) { const [x, , z] = yer(i); if (d.t[i] === '.') l.push({ a: A.disk, m: yerlestir(x, 0.012, z, YATAY, 0, 0, 0.19), r: 0x2c7d3a, s: 0.9, i: 0.5 }); else l.push({ a: A.halka, m: yerlestir(x, 0.05, z, YATAY, 0, 0, 1.05), r: 0xff3226, i: 0.6, g: false }); }
    if (odak != null) { const [x, , z] = yer(odak); l.push({ a: A.halka, m: yerlestir(x, 0.04, z, YATAY, 0, 0, 1.15), r: 0x3aa0ff, i: 0.8, g: false }); }
    for (let i = 0; i < 8; i++) { const a = d.ters ? 7 - i : i; l.push({ a: A.levha, m: yerlestir(i - 3.5, -0.024, 4.25, YATAY, 0, 0, 0.17), d: yazi.doku, dk: yazi.bolge(a), dm: 2, i: 0.6 }, { a: A.levha, m: yerlestir(-4.25, -0.024, i - 3.5, YATAY, 0, 0, 0.17), d: yazi.doku, dk: yazi.bolge(8 + (d.ters ? i : 7 - i)), dm: 2, i: 0.6 }); }
    for (const e of h.anlik(n)) {
      const beyaz = dama ? e.k.toLowerCase() === 'o' : e.k < 'a'; const kalk = e.sec ? 0.22 : 0; const [x, y, z] = e.p; const r = beyaz ? FILDISI : SIYAH; const ek = { r, p: beyaz ? 0.6 : 0.85 };
      if (dama) { const q = yerlestir(x, y + kalk, z, 0, 0, 0, e.o); l.push({ a: A.pul, m: q, ...ek }); if (e.k < 'a') l.push({ a: A.pul, m: carp4(q, yerlestir(0, 0.16, 0)), ...ek }, { a: A.tac, m: carp4(q, yerlestir(0, 0.32, 0)), p: 0.8, k: 0.4 }); } else l.push({ a: A[e.k.toLowerCase()], m: yerlestir(x, y + kalk, z, 0, (beyaz !== !!d.ters ? 1 : -1) * (e.k.toLowerCase() === 'n' ? 0.75 : 0) + (beyaz !== !!d.ters ? 0 : Math.PI), 0, [1.08 * e.o, 0.94 * e.o, 1.08 * e.o]), ...ek });
    }
    m.ciz({ ...ISIK, pv, goz, golge: { m: [0, 0, 0], r: 6.6 }, zemin: 0x5a3527, l });
  });
  el.addEventListener('click', (e) => {
    if (!d) return; const kareAl = (y) => { const p = t.isin(e, y); if (!p) return null; const x = Math.floor(p[0] + 4); const z = Math.floor(p[2] + 4); if (x < 0 || x > 7 || z < 0 || z > 7) return null; const j = z * 8 + x; return { i: d.ters ? 63 - j : j, ic: Math.hypot(p[0] + 3.5 - x, p[2] + 3.5 - z) < 0.36 }; };
    const yerde = kareAl(0); if (yerde && !d.hedef.has(yerde.i)) for (let y = 1.3; y > 0; y -= 0.1) { const k = kareAl(y); const tas = k?.ic && d.t[k.i]; if (!tas || tas === '.') continue; const boy = dama ? (tas < 'a' ? 0.45 : 0.17) : SATRANC_BOY[tas.toLowerCase()] * 0.94; if (y <= boy && (d.oynar.has(k.i) || d.hedef.has(k.i))) { sec(k.i); return; } } if (yerde) sec(yerde.i);
  });
  return { el, odak: (i) => { odak = i; u.uyan(); }, guncelle: (y) => { d = y; h.guncelle([...y.t].flatMap((k, i) => (k === '.' ? [] : [{ t: k, k, p: yer(i), sec: y.secili === i }]))); u.uyan(900); }, kapat: () => { u.kapat(); m.kapat(); } };
}

const G = 408; const Y = 360; const O = 1 / 28; const W = 28; const X0 = 6; const BAR = 26; const TX = X0 + 12 * W + BAR + 6; const BX = X0 + 6 * W; // 2B tahtayla aynı ölçüler
const xAl = (h) => { const k = h <= 12 ? 12 - h : h - 13; return X0 + k * W + (k >= 6 ? BAR : 0) + W / 2; }; const dunya = (x, y) => [(x - G / 2) * O, (y - Y / 2) * O];
function tavlaSahne(sec) {
  const oran = 1.22; const t = ortak('Tavla tahtası', oran); if (!t) return null; const { m, el } = t; const s = sekil(); const AH = 0x7a431f; const [gx, gz] = [G * O, Y * O];
  s.kutu(0, -0.3, 0, gx + 0.9, 0.5, gz + 0.9, 0.1, 0x4f2912); for (const z of [-1, 1]) s.kutu(0, 0.05, z * (gz / 2 + 0.2), gx + 0.9, 0.55, 0.42, 0.1, AH); for (const x of [-1, 1]) s.kutu(x * (gx / 2 + 0.2), 0.05, 0, 0.42, 0.55, gz + 0.9, 0.1, AH);
  const [bx] = dunya(BX + BAR / 2, 0); const [tx] = dunya(TX + 13, 0); s.kutu(bx, 0.02, 0, BAR * O - 0.1, 0.3, gz, 0.06, AH).kutu(dunya(TX - 3, 0)[0], 0.05, 0, 0.12, 0.4, gz, 0.04, AH).kutu(0, -0.04, 0, gx, 0.06, gz, 0, 0x235c4a).kutu(tx, -0.01, 0, 1, 0.04, gz, 0, 0x4f2912); for (const z of [-3, 3]) s.kutu(bx, 0.18, z, 0.5, 0.03, 0.8, 0.01, 0xd9a93f);
  const ucgen = (h) => { const x = xAl(h); const ust = h > 12; const [a, z1] = dunya(x - W / 2 + 1.5, ust ? 4 : Y - 4); const [b] = dunya(x + W / 2 - 1.5, 0); const [c, z2] = dunya(x, ust ? 150 : Y - 150); return ust ? [[a, -z1], [c, -z2], [b, -z1]] : [[a, -z1], [b, -z1], [c, -z2]]; }; const ucAg = (h, r) => sekil().ekle(sekil().levha(ucgen(h), 0, 0.02, r).bitir(), yerlestir(0, 0, 0, YATAY)).bitir();
  for (let h = 1; h <= 24; h++) s.ekle(ucAg(h, h % 2 ? 0xe9cf98 : 0xb5532c), yerlestir(0, 0, 0)); const beyazUc = Array.from({ length: 25 }, (_, h) => (h ? m.ag(ucAg(h, 0xffffff)) : null));
  const A = { sehpa: m.ag(sehpaAgi(21, 18)), tahta: m.ag(s.bitir()), pul: m.ag(pul()), halka: m.ag(sekil().simit(0, 0, 0, 0.45, 0.05, 0xffffff).bitir()), zar: m.ag(zar()), solukZar: m.ag(zar(0x8d8779, 0x4a463e)), levha: m.ag(levhaModeli()), kutu: m.ag(sekil().kutu(0, 0, 0, 1, 1, 1, 0.05, 0xffffff).bitir()) };
  const sayilar = yaziDokusu(m, Array.from({ length: 10 }, (_, i) => String(i + 6)).flatMap((x) => [x, x]), { en: 64, renk: (i) => (i % 2 ? '#fbeed2' : '#2e2a28'), punto: 48 }); const goz = [0, 31.5, 12.7]; const pv = bakisi(goz, [0, 0, 0], 0.408, oran); t.bak(pv); const h = hareketli({ zip: 1 }); let d = null; let odak = null; let zarAni = 0; let zarSon = null;
  const pulYeri = (hane, i, ust) => { const kat = Math.floor(i / 5); const [x, z] = dunya(xAl(hane), ust ? 18 + (i % 5) * 25 + kat * 8 : Y - 18 - (i % 5) * 25 - kat * 8); return [x, 0.01 + kat * 0.18, z]; };
  const kirik = (i, benim) => { const [x, z] = dunya(BX + BAR / 2, Y / 2 + (benim ? 1 : -1) * (48 + (i % 4) * 26)); return [x, 0.18 + Math.floor(i / 4) * 0.18, z]; }; const toplanan = (i, benim) => { const [x, z] = dunya(TX + 13, benim ? Y - 12 - i * 9.6 : 12 + i * 9.6); return [x, 0.05, z]; };
  const u = uyanik(el, (n) => {
    if (!d) return; const l = [{ a: A.sehpa, m: yerlestir(0, -0.55, 0), p: 0.35 }, { a: A.tahta, m: yerlestir(0, 0, 0), p: 0.45 }]; const uc = (x, r, g) => l.push({ a: beyazUc[x], m: yerlestir(0, 0.012, 0), r, s: g, i: 0.4, p: 0 });
    for (const x of d.son) uc(x, 0x6fae4a, 0.5); for (const x of d.hedef) if (x > 0) uc(x, 0xffd23f, 0.8); if (d.hedef.has(0)) { const [x, z] = dunya(TX + 13, Y * 0.75); l.push({ a: A.kutu, m: yerlestir(x, 0.05, z, 0, 0, 0, [0.95, 0.12, Y * O * 0.48]), r: 0xffd23f, s: 0.7, i: 0.4 }); }
    const ustu = (x) => (x === 25 ? kirik(d.ben[25] - 1, true) : d.ben[x] ? pulYeri(x, d.ben[x] - 1, x > 12) : pulYeri(x, 0, x > 12)); const halka = (x, r) => { const [a, b, c] = ustu(x); l.push({ a: A.halka, m: yerlestir(a, b + 0.17, c, YATAY), r, i: 0.7, g: false }); };
    if (d.secili != null) halka(d.secili, 0xff3226); else for (const x of d.oynar) if (x) halka(x, 0xffd23f); if (odak) halka(odak, 0x3aa0ff);
    for (const e of h.anlik(n)) { const [x, y, z] = e.p; l.push({ a: A.pul, m: yerlestir(x, y, z, e.yan ? Math.PI / 2 : 0, 0, 0, [1.06 * e.o, 1.1 * e.o, 1.06 * e.o]), r: e.k ? FILDISI : SIYAH, p: e.k ? 0.55 : 0.85 }); }
    for (const [liste, ters] of [[d.ben, 0], [d.rakip, 1]]) for (let x = 1; x <= 24; x++) if (liste[x] > 5) { const hane = ters ? 25 - x : x; const [a, b, c] = pulYeri(hane, liste[x] - 1, hane > 12); l.push({ a: A.levha, m: yerlestir(a, b + 0.182, c, YATAY, 0, 0, 0.21), d: sayilar.doku, dk: sayilar.bolge((liste[x] - 6) * 2 + ((ters ? !d.altBeyaz : d.altBeyaz) ? 0 : 1)), dm: 2, i: 0.7 }); }
    const zx = d.zarSagda ? X0 + 9 * W + BAR : X0 + 3 * W; const at = Math.min(1, (n - zarAni) / 620); const kay = 1 - (1 - at) ** 3; d.zarlar.forEach((q, i) => { const [x, z] = dunya(zx + (i - (d.zarlar.length - 1) / 2) * 36, Y / 2); const [rx, ry, rz] = ZAR_DONUS[q.n]; const k = 1 - kay; l.push({ a: q.soluk ? A.solukZar : A.zar, m: yerlestir(x + k * 4, 0.42 + Math.abs(Math.sin(at * 9)) * k * 2.4, z + k * (3 + i), rx + k * 11, ry + k * 3, rz + k * 9, 0.82), p: 0.6 }); });
    m.ciz({ ...ISIK, pv, goz, golge: { m: [0, 0, 0], r: 9.8 }, zemin: 0x5a3527, l });
  });
  el.addEventListener('click', (e) => {
    const p = d && t.isin(e, 0.12); if (!p) return; const x = p[0] / O + G / 2; const y = p[2] / O + Y / 2; if (y < -8 || y > Y + 8) return; if (x >= TX - 4) { sec(0); return; } if (x >= BX && x < BX + BAR) { sec(25); return; } const k = Math.floor((x - X0 - (x > BX ? BAR : 0)) / W); if (k < 0 || k > 11) return; sec(y < Y / 2 ? 13 + k : 12 - k);
  });
  return {
    el, odak: (i) => { odak = i > 0 ? i : null; u.uyan(); },
    guncelle(y) { d = y; const l = []; for (const [q, benim] of [[y.ben, true], [y.rakip, false]]) { const k = benim === y.altBeyaz; const t2 = k ? 'b' : 's'; for (let a = 1; a <= 24; a++) for (let i = 0; i < q[a]; i++) { const hane = benim ? a : 25 - a; l.push({ t: t2, k, p: pulYeri(hane, i, hane > 12) }); } for (let i = 0; i < q[25]; i++) l.push({ t: t2, k, p: kirik(i, benim) }); for (let i = 0; i < q[0]; i++) { const [a, b, c] = toplanan(i, benim); l.push({ t: t2, k, yan: true, p: [a, b + 0.42, c] }); } }
      h.guncelle(l); if (y.zarlar.length && y.zarNo !== zarSon) { zarAni = zarSon === null ? -1e4 : performance.now(); zarSon = y.zarNo; } u.uyan(1100); },
    kapat: () => { u.kapat(); m.kapat(); },
  };
}
/** oyun: satranc | dama | tavla; sec(kare ya da hane). 3B yoksa null. */
export const tahtaSahnesi = (oyun, sec) => (oyun === 'tavla' ? tavlaSahne(sec) : kareSahne(oyun === 'dama', sec));
