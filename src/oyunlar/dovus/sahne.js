// Garaj Dövüşü — 3B sahne: üç dövüş yeri, gerçekçi iki dövüşçü ve izleyen arkadaşlar, kamera, ışık, darbe izleri. Birim metre, dövüş çizgisi z = 0.
import { gercekMotor, dogruR } from './gercek.js';
import { ARKA, IZLEYEN, lambalar } from './yerler.js';
import { insanIskeleti } from './insan.js';
import { insanYukle, yerYukle } from './varlik.js';
import { sekil, levhaModeli } from '../../uc/sekil.js';
import { yerlestir, arasi, pencere, uygula } from '../../uc/matris.js';
import { bedenAgi, kemikler, yumrukModeli, botModeli, PARCA, YUZ_DK } from './beden.js';
import { hedefDurus, ayna, BAKIS, GARD } from './durus.js';
import { HAREKET } from './dovus.js';

const PI = Math.PI; const SARI = 0xffc56b;
const yildizNokta = (x, y, b, a = 0) => Array.from({ length: 10 }, (_, i) => { const q = a + PI / 2 + (i * PI) / 5; const u = i % 2 ? b * 0.42 : b; return [x + Math.cos(q) * u, y + Math.sin(q) * u]; });
const karoNokta = (x, y, b) => [[x, y - b * 1.35], [x + b, y], [x, y + b * 1.35], [x - b, y]];
/** Futbol topu, zar, iskambil, coin: özel güçlerin nesneleri. Yarıçap ya da kenar 1. */
function topModeli() { const s = sekil().kure(0, 0, 0, 1, 1, 1, 0xfaf8f2, 18, 26); const g = (1 + Math.sqrt(5)) / 2; const n = Math.hypot(1, g); for (const a of [-1, 1]) for (const b of [-g, g]) for (const p of [[0, a, b], [a, b, 0], [b, 0, a]]) s.kure(...p.map((q) => (q / n) * 0.8), 0.33, 0.33, 0.33, 0x17181c, 8, 10); return s.bitir(); }
function zarModeli() { const s = sekil().kutu(0, 0, 0, 1, 1, 1, 0.14, 0xfffdf7); const N = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] }; for (const [e, k, a] of [[2, 1, 6], [2, -1, 1], [0, 1, 5], [0, -1, 2], [1, 1, 4], [1, -1, 3]]) for (const [u, w] of N[a]) { const p = [0, 0, 0]; p[e] = k * 0.48; p[(e + 1) % 3] = u * 0.25; p[(e + 2) % 3] = w * 0.25; const b = [0.09, 0.09, 0.09]; b[e] = 0.045; s.kure(...p, ...b, 0x17181c, 6, 8); } return s.bitir(); }
function kartModeli() { const s = sekil().kutu(0, 0, 0, 0.7, 1, 0.03, 0.015, 0xfffdf7); for (const z of [0.018, -0.018]) { s.levha(karoNokta(0, 0, 0.17), z, 0.012, 0xe5352b); for (const k of [-1, 1]) s.levha(karoNokta(k * 0.25, -k * 0.37, 0.05), z, 0.012, 0xe5352b); } return s.bitir(); }
const coinModeli = () => sekil().ekle(sekil().silindir(0, -0.12, 0, 1, 0.24, 0xf4bd2a, 20, 0.05).bitir(), yerlestir(0, 0, 0, PI / 2)).levha(yildizNokta(0, 0, 0.6), 0.13, 0.04, 0xfff0b0).bitir();
function yazi(m, metin, renk) { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'); let d = null; const ciz = () => { g.clearRect(0, 0, 1024, 256); g.fillStyle = '#17110d'; g.beginPath(); g.roundRect(6, 6, 1012, 244, 34); g.fill(); g.strokeStyle = '#4a3524'; g.lineWidth = 8; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 178px Manrope,sans-serif'; g.shadowColor = renk; g.shadowBlur = 34; g.fillStyle = renk; g.fillText(metin, 512, 136, 960); g.shadowBlur = 0; g.fillStyle = '#ffe9c4'; g.globalAlpha = 0.28; g.fillText(metin, 512, 136, 960); g.globalAlpha = 1; d = m.doku(c, d); }; ciz();  return d; }
/** Darbe parıltısı: parlak öz ve ince ışınlar. */
function yildiz(m) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.translate(128, 128); const daire = (R, l) => { const r = g.createRadialGradient(0, 0, 0, 0, 0, R); l.forEach(([u, a]) => r.addColorStop(u, `rgba(255,255,255,${a})`)); g.fillStyle = r; g.fillRect(-128, -128, 256, 256); }; daire(126, [[0, 0.5], [0.25, 0.16], [1, 0]]); daire(40, [[0, 1], [0.45, 0.8], [1, 0]]); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const a = i * 2.4; const u = 58 + ((i * 53) % 66); const k = 1.2 + (i % 3); const r = g.createLinearGradient(0, 0, u, 0); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.rotate(a); g.fillStyle = r; g.beginPath(); g.moveTo(0, -k); g.lineTo(u, 0); g.lineTo(0, k); g.fill(); g.restore(); } return m.doku(c); }
/** Yumuşak toz bulutu */
function duman(m) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); let t = 7; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; for (let i = 0; i < 46; i++) { const a = r() * 6.3; const u = 34 * Math.sqrt(r()); const x = 64 + Math.cos(a) * u; const y = 64 + Math.sin(a) * u; const b = 10 + r() * 18; const q = g.createRadialGradient(x, y, 0, x, y, b); q.addColorStop(0, 'rgba(255,255,255,.13)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } return m.doku(c); }

const GUC_ISIK = { penalti: [0xff7934, 0.08, [2.7, 1.4, 0.7]], koz: [0xff4477, 0.13, [2.4, 0.98, 1.35]], kapis: [0xffd543, 0.1, [2.6, 2, 0.9]], duses: [0x6fefff, 0.06, [1.1, 2.1, 2.7]] };
const VURAN = { penalti: ['ayak', 1], kapis: ['el', 1], yumruk: ['el', 0], capraz: ['el', 1], tekme: ['ayak', 1], aparkat: ['el', 1], celme: ['ayak', 1], havayum: ['el', 1], havatek: ['ayak', 1], tut: ['el', 1], koz: ['el', 1], duses: ['ayak', 1] };
const BIR = yerlestir(0, 0, 0); const PAR = { kafa: 0.24, kol: 0.24, bacak: 0.1, forma: 0.12, sort: 0.1, corap: 0.1, ayak: 0.55, sac: 0.35, goz: 0.85, bilek: 0.3, el: 0.4 };

// Her yerin ışığı: ana ışığın yönü ve gücü, düştüğü alan, arkadan vuran ışık, pozlama.
const ISIK = {
  bulusma: { gun: [-0.5, 1, 0.8], gunR: [1.75, 1.46, 1.12], havuz: 4.6, dis: 0.18, ort: 0.5, arkaR: [1.5, 0.85, 0.42], poz: 0.95, tasma: 0.55, bulan: 1.7, zemin: 0x0d0a08, tabela: [0, 3.2, ARKA + 0.24] },
  avlu: { gun: [-0.6, 1, 0.7], gunR: [1.6, 1.46, 1.32], havuz: 4.4, dis: 0.12, ort: 0.8, arkaR: [1.6, 0.8, 0.35], poz: 1.15, tasma: 0.65, bulan: 2, zemin: 0x10182c, tabela: [0, 3.18, ARKA + 0.12] },
  kupa: { gun: [0.35, 1, 0.75], gunR: [2, 2, 2.25], havuz: 4, dis: 0.06, ort: 0.8, arkaR: [0.7, 0.95, 1.9], poz: 0.95, tasma: 0.7, bulan: 3, zemin: 0x05070f },
};
const ORT_YOK = [0.62, 0.52, 0.44, 0, 0, 0, 0.2, 0.18, 0.16, 0.06, 0.05, 0.05]; const YUZ_USTU = 0.092;
const MODEL = [{ ad: 'kapusonlu', ten: 0xc8917d, sac: 0x352018 }, { ad: 'gomlekli', ten: 0xe5a383, sac: 0x5b3a27 }];
// İzleyenlerin duruşu (durus.js dizilişi)
const OTUR = [0, 0.14, 0, 0, 0, 0.02, 0, 0, -0.42, 0.06, -0.62, -0.46, -0.05, -0.66, -1.42, 0.13, 1.4, -1.36, -0.17, 1.3]; const OTUR_SEVIN = [0, -0.08, 0, 0, 0, -0.1, 0, 0, -2.6, 0.35, -0.7, -2.7, -0.3, -0.6, -1.4, 0.15, 1.4, -1.36, -0.18, 1.3];
const AYAKTA = [0, 0.03, 0, 0, 0, 0.04, 0, 0, -0.35, 0.02, -1.85, -0.15, -0.16, -0.35, -0.04, 0.09, 0.06, 0.05, -0.1, 0.08]; const AYAKTA_SEVIN = [0, -0.08, 0, 0.1, 0, -0.12, 0, 0, -2.75, 0.3, -0.5, -2.6, -0.35, -0.8, -0.1, 0.11, 0.16, 0.02, -0.12, 0.14];

/** Sahneyi kurar; 3B yoksa null. gor: iki dövüşçünün görünümü { ten, sac, forma, pantolon, eldiven, yuz: tuval ya da null } */
export function sahneKur(tuval, gor) {
  const m = gercekMotor(tuval); if (!m) return null;
  try { return hazirla(m, tuval, gor); } catch (e) { m.kapat(); throw e; }
}
function hazirla(m, tuval, gor) {
  const P = m.govde(bedenAgi());
  const A = { yum: [m.ag(yumrukModeli(false)), m.ag(yumrukModeli(true))], bot: [m.ag(botModeli(false)), m.ag(botModeli(true))], futbol: m.ag(topModeli()), zar: m.ag(zarModeli()), kart: m.ag(kartModeli()), coin: m.ag(coinModeli()), pano: m.ag(levhaModeli()), top: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 6, 8).bitir()), sil: m.ag(sekil().torna([[0, 0], [1, 0], [1, 1], [0, 1]], 0xffffff, 8).bitir()) };
  const tabela = yazi(m, 'GARAJ', '#ff8a2a'); const isin = yildiz(m); const sis = duman(m); let kapali = false; let I = null; let yerD = null; const yerlerim = {};
  insanYukle().then((V) => { if (kapali || !V) return; const kisi = {}; for (const [ad, k] of Object.entries(V.kisi)) { const d = k.doku.map((r) => m.resim(r, true)); const n = k.ayrinti.map((r) => m.resim(r)); const q = k.maske.map((r) => m.resim(r)); kisi[ad] = m.insan(k).map((a, i) => ({ a, t: d[i], n: n[i], m: q[i], bas: i === 1 })); } I = { kisi, poz: insanIskeleti(V.eklem), goz: V.eklem.LEye[1], kalca: V.eklem.Pelvis }; }).catch(() => { I = null; });
  const yereGec = (ad) => { yer = ad; yerD = yerlerim[ad] ?? null; if (yerD) return; yerYukle(ad).then((y) => { if (kapali) return; Object.entries(y.yuzey).forEach(([k, r]) => m.malzeme(k, r)); yerlerim[ad] = { parca: y.parca.map((p) => ({ a: m.sirali(p.veri, p.sira, p.isik), m: BIR, mt: p.mt, p: p.p, k: p.k, pis: !!p.isik, arka: true, g: false })), lamba: lambalar(y.isil), ort: y.ort ?? null }; if (yer === ad) yerD = yerlerim[ad]; }).catch(() => { /* yer kurulamazsa koyu fonda dövüşülür */ }); }; const Y = [null, null]; const yuzler = [null, null];
  const tercih = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'); let az = false; let zaman = 0; let heyecan = 0; let yakinPlan = 0; let guc = null; let once = -1;
  let yer = 'bulusma'; const yuzle = (i) => { if (gor[i].yuz) { Y[i] = m.doku(gor[i].yuz, Y[i] ?? undefined); yuzler[i] = Y[i]; } else yuzler[i] = null; };
  const du = [0, 1].map(() => ({ p: [...GARD], on: BAKIS, x: 0, iz: [], son: null })); let par = []; let sars = 0; const kam = { x: 0, yak: 0 }; let kir = 0; let mermi = []; let kis = 0;
  const rast = () => { kir = (kir * 9301 + 49297) % 233280; return kir / 233280 - 0.5; }; const toz = (x, n) => { for (let i = 0; i < n; i++) par.push({ tur: 'toz', p: [x + rast() * 0.2, 0.08, rast() * 0.3], v: [rast() * 0.02, 0.008 + (rast() + 0.5) * 0.01, rast() * 0.02], ag: 0, t: 0, o: 20, b: 0.07 + (rast() + 0.5) * 0.08, r: 0xd8cbb4 }); };

  const sac = (tur, p, yon) => ({ tur, p, v: [yon * (0.01 + (rast() + 0.5) * 0.04), 0.03 + (rast() + 0.5) * 0.05, rast() * 0.04], ag: 0.0032, t: 0, o: 36, b: { zar: 0.13, coin: 0.07, kart: 0.26 }[tur], a: rast() * 6 });

  // Kural saati çizim hızından bağımsızdır. Aynı an tekrar gösterilince iz birikmez.
  function ilerle(s, yakin, ders) {
    az = !!tercih?.matches; const dt = once < 0 ? 1 : Math.min(60, Math.max(0, s.k - once)); once = s.k;
    zaman = az ? 0 : s.k / 60; heyecan = Math.max(0, heyecan - dt); yakinPlan = Math.max(0, yakinPlan - dt);
    guc = s.o.find((f) => f.d === 'vur' && GUC_ISIK[f.h])?.h;
    s.o.forEach((f, i) => {
      const d = du[i]; const x = f.x / 1000; const yuru = f.d === 'ileri' || f.d === 'geri';
      if (d.yon !== f.yon) { d.don = d.yon ? s.k : s.k - 9; d.ilk = d.on; d.yon = f.yon; }
      const u = az ? 1 : Math.min(1, Math.max(0, (s.k - d.don) / 8)); const k = u * u * (3 - 2 * u);
      d.on = d.ilk + (BAKIS * f.yon - d.ilk) * k;
      const [p] = hedefDurus(f, s, i, az, d.darbe); const h = f.yon < 0 ? ayna(p) : p;
      if (d.d !== f.d || d.h !== f.h) { d.ilkPoz = d.p; d.destek = d.son?.bilek; d.bas = s.k; d.d = f.d; d.h = f.h; d.iz = []; }
      const gecis = az || f.d === 'vur' && f.t >= HAREKET[f.h].bas || ['sersem', 'dus', 'blok', 'yat', 'yenik'].includes(f.d) ? 1 : Math.min(1, (s.k - d.bas + 1) / (f.d === 'vur' ? 3 : 5));
      d.p = h.map((v, j) => d.ilkPoz[j] + (v - d.ilkPoz[j]) * gecis);
      if (yuru && !az) d.s = (d.s ?? 0) + Math.abs(x - (d.eskiX ?? x));
      d.eskiX = x; const geri = f.d === 'geri';
      const adim = (yuru || f.d === 'dur' && s.faz === 'dovus') ? { x, s: !az && yuru ? d.s : 0, sabit: az || !yuru, geri, y: az ? 0 : yuru ? 0.017 * Math.sin(4 * PI * d.s / (geri ? 0.44 : 0.56)) : 0.009 * Math.sin(zaman * 4 + i * 2) } : null;
      const tekme = f.d === 'vur' && ['tekme', 'penalti', 'duses'].includes(f.h);
      const ayak = f.yon > 0 ? 0 : 1;
      const destek = tekme && d.destek ? { k: ayak, p: d.destek[ayak] } : null;
      const sek = !az && (f.d === 'yat' || f.d === 'yenik') ? 0.054 * Math.sin(PI * Math.min(1, f.t / 9)) : 0;
      d.vurgu = Math.max(0, (d.vurgu ?? 0) - dt); d.ins = I; d.x = x + d.p[0]; d.son = (I ? I.poz : kemikler)(d.p, d.x, d.on + d.p[4], f.y / 1000 + sek, 0, adim, destek);
      d.renk = GUC_ISIK[f.h]?.[0];
      const v = !az && !s.dur && dt && f.d === 'vur' && VURAN[f.h]; const H = v && HAREKET[f.h]; if (!dt) return;
      if (v && f.t > H.bas - 4 && f.t <= H.bas + H.ak + 1) d.iz.push(d.son[v[0]][f.yon < 0 ? 1 - v[1] : v[1]]); else if (!s.dur || az) d.iz.shift(); if (d.iz.length > 7) d.iz.shift();
    });
    if (!dt) return;
    s.o.forEach((f) => { if (!az && f.d === 'vur' && f.h === 'kapis' && s.dur === 0 && f.t > HAREKET.kapis.bas && f.t % 2) par.push(sac('coin', [f.x / 1000 - f.yon * 0.2, 0.5 + (rast() + 0.5), rast() * 0.4], -f.yon)); });
    s.o.forEach((f, i) => { const x = f.x / 1000; if (!az && s.flas > 0 && s.ozelci === i) for (let k = 0; k < 2; k++) { const a = rast() * 6.3; par.push({ tur: 'top', p: [x + Math.cos(a) * 0.6, 0.3 + (rast() + 0.5) * 1.5, Math.sin(a) * 0.4], v: [-Math.cos(a) * 0.025, 0.02, -Math.sin(a) * 0.015], ag: 0, t: 0, o: 20, b: 0.022, r: k ? SARI : GUC_ISIK[f.h]?.[0] ?? SARI }); } if (!az && f.d === 'vur' && s.dur === 0 && (f.h === 'kapis' || f.h === 'duses') && f.t > HAREKET[f.h].bas && f.t <= HAREKET[f.h].bas + HAREKET[f.h].ak) toz(x - f.yon * 0.25, 1); });
    if (!az && s.dur === 0) for (const q of s.mermi) { toz(q.x / 1000 - q.yon * 0.3, 1); if (q.t % 2) par.push({ tur: 'top', p: [q.x / 1000 - q.yon * 0.25, 0.05, rast() * 0.2], v: [-q.yon * 0.03, 0.03 + rast() * 0.03, rast() * 0.03], ag: 0.003, t: 0, o: 16, b: 0.02, r: 0xff8a2c }); } mermi = s.mermi; kis = az ? 0 : kis + ((s.flas > 0 ? 1 : 0) - kis) * (1 - 0.75 ** dt);
    par = az ? [] : par.slice(-48).filter((q) => {
      q.t += dt; q.p = q.p.map((x, j) => x + q.v[j] * dt); q.p[1] -= q.ag * dt * (dt - 1) / 2; q.v[1] -= q.ag * dt;
      if (q.p[1] < 0.02) { q.p[1] = 0.02; q.v = q.v.map((a) => a * 0.5); } return q.t < q.o;
    }); sars = az ? 0 : sars * 0.82 ** dt;
    const [a, b] = du; const hx = (a.x + b.x) / 2;
    kam.x += (hx - kam.x) * (1 - 0.79 ** dt); kam.ders = ders; kam.dt = (kam.dt ?? 0) + dt;
    const it = az ? 0 : yakinPlan / 28 + (guc ? GUC_ISIK[guc][1] : 0);
    kam.yak += (it - kam.yak) * (1 - 0.67 ** dt);
  }
  function olay(o, s) {
    if (tercih?.matches) return;
    if (o.ad === 'vurdu' || o.ad === 'savundu') {
      const d = du[1 - o.i]; d.darbe = { h: o.h, guc: o.hasar ?? HAREKET[o.h].hasar, hava: s.o[1 - o.i].y > 1 }; if (o.ad === 'vurdu') d.vurgu = 7;
      heyecan = 46; yakinPlan = o.son ? 28 : 6;
    }
    if (o.ad === 'carpisti') { sars = 0.05; par.push({ tur: 'isin', p: [o.x / 1000, 0.4, 0.3], v: [0, 0, 0], ag: 0, t: 0, o: 12, b: 0.7, r: 0xffffff, a: 0 }); toz(o.x / 1000, 12); }
    if (o.ad === 'vurdu' || o.ad === 'savundu') {
      const a = s.o[o.i]; const b = s.o[1 - o.i]; const yon = b.x > a.x ? 1 : -1; const p = [b.x / 1000 - yon * 0.16, o.y / 1000 + (o.h === 'yumruk' || o.h === 'capraz' ? 0.18 : 0), 0.34]; const sv = o.ad === 'savundu'; if (o.h === 'koz') for (let i = 0; i < 7; i++) par.push(sac('kart', [p[0], p[1] - 0.25, 0.45], i % 2 ? yon : -yon)); if (o.h === 'duses') par.push(sac('zar', [...p], yon), sac('zar', [...p], -yon)); const g = sv ? 0.5 : (HAREKET[o.h].cok ? 80 : HAREKET[o.h].hasar) / 60;
      par.push({ tur: 'isin', p, v: [0, 0, 0], ag: 0, t: 0, o: sv ? 8 : 11, b: sv ? 0.2 : 0.3 + g * 0.16, r: sv ? 0x9fd8ff : 0xffffff, a: rast() * 3 }); const adet = sv ? 6 : Math.round(8 + g * 8);
      for (let i = 0; i < adet; i++) par.push({ tur: 'top', p: [...p], v: [yon * (0.02 + (rast() + 0.5) * 0.06) * (sv ? -0.6 : 1), rast() * 0.09 + 0.02, rast() * 0.05], ag: 0.0035, t: 0, o: 16 + Math.round((rast() + 0.5) * 14), b: 0.012 + (rast() + 0.5) * 0.018, r: sv ? 0xbfe6ff : i % 3 ? GUC_ISIK[o.h]?.[0] ?? SARI : 0xffffff }); sars = Math.max(sars, sv ? 0.012 : 0.02 + g * 0.022 + (o.son ? 0.06 : 0));
    }
    if (o.ad === 'indi' || o.ad === 'yereDustu') { const x = s.o[o.i].x / 1000; const n = o.ad === 'indi' ? 6 : 16; for (let i = 0; i < n; i++) par.push({ tur: 'toz', p: [x + rast() * 0.5, 0.06, rast() * 0.5], v: [rast() * 0.05, 0.004 + (rast() + 0.5) * 0.008, rast() * 0.03], ag: 0, t: 0, o: 22 + Math.round((rast() + 0.5) * 12), b: 0.06 + (rast() + 0.5) * 0.08, r: 0xcdbfa8 }); if (o.ad !== 'indi') sars = Math.max(sars, 0.045); }
  }
  function ciz() {
    const w = tuval.clientWidth || 2; const h = tuval.clientHeight || 2; const oran = w / h; const nufus = du.flatMap((d) => d.son ? [d.son.bas, ...d.son.el, ...d.son.ayak, d.son.gogus] : []);
    const x = kam.x + Math.sin(zaman * 76) * sars; const ust = Math.max(1.9, ...nufus.map((p) => p[1] + 0.24));
    const en = Math.max(1.22, ...nufus.map((p) => (Math.abs(p[0] - x) + 0.21) * 1.13));
    const alan = oran > 1 ? 0.54 : 0.96; const alt = kam.ders ? 0.29 : oran > 1 ? 0.17 : 0.12;
    const boy = Math.max(ust / (1 - alt - Math.min(0.34, 101 / h)), 2 * en / (oran * alan));
    const gerekli = Math.max(boy, ((oran < 1 ? 2.8 : 3.25) - (az ? 0 : 0.55 * kam.yak)) / Math.min(1, oran)) * (1 + Math.max(0, 0.09 - kam.yak * 0.22));
    kam.gen = az || !kam.gen ? gerekli : Math.max(gerekli, kam.gen + (gerekli - kam.gen) * (1 - 0.77 ** (kam.dt || 0)));
    kam.dt = 0; const gen = kam.gen;
    const dip = -gen * alt; const goz = [x, 1.46 + Math.cos(zaman * 61) * sars, 7];
    const pv = pencere([x - gen * oran / 2, x + gen * oran / 2, dip, dip + gen], goz, 0.3, 40); const Q = ISIK[yer]; const kar = Q.ort * (1 - 0.68 * kis); const ORT = yerD?.ort; const l = yerD ? [...yerD.parca] : [];
    if (Q.tabela) l.push({ a: A.pano, m: yerlestir(...Q.tabela, 0, 0, 0, [0.85, 0.21, 1]), d: tabela, dm: 2, i: 1, g: false, arka: true });
    if (I && yerD) IZLEYEN[yer].forEach((q, i) => {
      const u = Math.max(0, Math.min(1, (46 - heyecan - (i % 4) * 3) / 40)); const tep = az || !heyecan ? 0 : Math.sin(PI * u) ** 1.4; const ne = zaman * (1.1 + (i % 3) * 0.17) + i * 1.9; const T = q.otur ? OTUR : AYAKTA; const p = T.map((v, j) => v + ((q.otur ? OTUR_SEVIN : AYAKTA_SEVIN)[j] - v) * tep); p[1] += 0.018 * Math.sin(ne); p[3] += 0.03 * Math.sin(ne * 0.6); p[6] += 0.12 * Math.sin(ne * 0.37); p[8] += 0.05 * Math.sin(ne * 0.8); p[11] += 0.05 * Math.sin(ne * 0.7 + 1);
      let s = I.poz(p, q.x, q.on, q.y ?? 0, q.z); if (q.otur) { const k = uygula(s.ke, I.kalca)[1]; s = I.poz(p, q.x, q.on, q.otur + 0.115 + 0.1 * tep - k, q.z); }
      for (const g of I.kisi[q.ad]) l.push({ a: g.a, m: BIR, ke: s.ke, g: false, arka: true, in: { t: g.t, bas: g.bas, ort: ORT?.[i + 1] } });
    });
    du.forEach((d, i) => {
      if (!d.son) return; const g = gor[i];
      if (d.ins) {
        const { ten, sac } = MODEL[i]; const y = !!yuzler[i]; const oran3 = (a, b, en, cok) => dogruR(a).map((x, e) => Math.max(en, Math.min(cok, x / dogruR(b)[e]))); const v = (d.vurgu ?? 0) / 7;
        for (const p of d.ins.kisi[MODEL[i].ad]) l.push({ a: p.a, m: BIR, ke: d.son.ke, in: { t: p.t, n: p.n, m: p.m, bas: p.bas, forma: dogruR(g.forma), ten: y ? oran3(g.ten, ten, 0.5, 1.35) : null, sac: y ? oran3(g.sac, sac, 0.25, 9) : null, yuz: y && p.bas ? yuzler[i] : null, yuzY: d.ins.goz + YUZ_USTU, koc: d.yon ?? (i ? -1 : 1), vurgu: [0.55 * v, 0.22 * v, 0.12 * v] } });
        return;
      }
      const renk = { kafa: g.ten, kol: g.ten, bacak: g.pantolon, forma: g.forma, sort: g.pantolon, corap: g.pantolon, ayak: 0xffffff, sac: g.sac, goz: 0xffffff, bilek: g.ten, el: g.eldiven }; for (const k of [0, 1]) l.push({ a: A.yum[k], m: d.son.ke.subarray((4 + k * 4) * 16, (5 + k * 4) * 16), p: 0.35 }, { a: A.bot[k], m: d.son.bot[k], p: 0.4 }); P.forEach((a, j) => { const ad = PARCA[j]; if (ad === 'el' || ad === 'ayak') return; const q = { a, m: BIR, ke: d.son.ke, r: renk[ad], p: PAR[ad] }; if (yuzler[i] && (ad === 'kafa' || ad === 'goz')) { q.d = yuzler[i]; q.dk = YUZ_DK; q.p = 0.12; } l.push(q); });
    });
    if (!az) du.forEach((d, i) => { for (let j = 1; j < d.iz.length; j++) { const k = j / d.iz.length; if (Math.hypot(...d.iz[j].map((x, e) => x - d.iz[j - 1][e])) > 0.01) l.push({ a: A.sil, m: arasi(d.iz[j - 1], d.iz[j], 0.02 + k * 0.05), r: d.renk ?? 0xfff2dc, i: 1, s: k * (d.renk ? 0.34 : 0.13), ek: true, g: false }); } });
    for (const q of mermi) { const x = q.x / 1000; l.push({ a: A.futbol, m: yerlestir(x, 0.42, 0, 0, 0.4, az ? 0 : -q.x / 260, 0.24), p: 0.5 }, { a: A.pano, m: yerlestir(x, 0.42, -0.25, 0, 0, az ? 0 : q.t * 0.2, [0.6, 0.6, 1]), d: isin, dm: 2, r: 0xffa040, s: 0.7, i: 1, ek: true, g: false }); }
    for (const q of par) { const u = q.t / q.o; if (q.tur === 'isin') { const b = q.b * (0.75 + 0.9 * Math.sqrt(u)); l.push({ a: A.pano, m: yerlestir(...q.p, 0, 0, q.a, [b, b, 1]), d: isin, dm: 2, r: q.r, s: (1 - u) ** 2, i: 1, ek: true, g: false }); } else if (['zar', 'coin', 'kart'].includes(q.tur)) l.push({ a: A[q.tur], m: yerlestir(...q.p, q.a + q.t * 0.21, q.t * 0.17, q.a, q.b * Math.min(1, 4 - 4 * u)), p: 0.5 }); else if (q.tur === 'toz') { const b = q.b * (2.2 + 3.4 * u); l.push({ a: A.pano, m: yerlestir(...q.p, 0, 0, q.p[0] * 9 + u, [b, b, 1]), d: sis, dm: 2, r: 0xa89c8c, s: 0.5 * (1 - u) ** 1.5, g: false }); } else l.push({ a: A.sil, m: arasi(q.p, q.p.map((x, e) => x - q.v[e] * 1.7 - 0.001), q.b * 0.42 * (1 - u * 0.7)), r: q.r, i: 1, s: 1 - u, ek: true, g: false }); }
    const ez = nufusYer(); const gr = guc ? Q.gunR.map((x, e) => x * (0.35 + 0.55 * GUC_ISIK[guc][2][e])) : Q.gunR;
    m.ciz({ gun: Q.gun, gunR: gr, havuz: [kam.x, 0.1, Q.havuz, Q.dis], lamba: yerD?.lamba ?? [], ort: ORT?.[0] ?? ORT_YOK, kis: kar, arkaR: Q.arkaR, poz: Q.poz, net: [0.75, 2.6], tasma: Q.tasma, bulan: Q.bulan, kar: 0.42, pv, goz, golge: { m: [kam.x, 0.9, 0], r: 3.2 }, zemin: Q.zemin, ez, l });
  }
  /** Ayak ve gövdenin yere düşürdüğü temas gölgesi */
  function nufusYer() { return du.flatMap((d) => (d.son ? [...d.son.ayak.map((p) => [p[0], p[1] + 0.03, p[2], 0.13]), [(d.son.gogus[0] + d.son.bilek[0][0]) / 2, Math.max(0.2, d.son.gogus[1] * 0.55), 0, 0.3]] : [])); }
  return { ilerle, olay, ciz, yuzle, arena: yereGec, hazir: () => !!(I && yerD), sifirla: () => { par = []; mermi = []; kis = sars = heyecan = yakinPlan = kam.gen = kam.dt = kam.yak = kam.x = 0; once = -1; du.forEach((d) => { d.iz = []; d.yon = d.eskiX = d.d = d.son = d.darbe = null; d.p = [...GARD]; d.s = 0; }); }, kapat: () => { kapali = true; m.kapat(); } };
}
