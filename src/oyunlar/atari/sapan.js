// Garaj — Yastık Sapanı: yastık, basket topu ve puf fırlatıp eşyaların üstündeki kutuları devirirsin.
import { dunyaKur, cisimEkle, cisimSil, darbe, fizikAdim } from '../../uc/fizik.js';

export const W = 640;
export const H = 420;
export const YER = 380;
export const SAPAN = { x: 96, y: 290 };
export const CEKME = 90;
export const TOP_R = 15;
const G = 620; const GUC = 8.6;
const Y = 'yastik'; const B = 'basket'; const P = 'puf';

// Tür, orta x, tabanın yerden yüksekliği, en, boy.
const t = (x, a) => ['teneke', x, a, 26, 34];
const k = (x, a, w = 40, h = 40) => ['kasa', x, a, w, h];
const d = (x, a, w, h) => ['demir', x, a, w, h];
export const BOLUMLER = [
  { ad: 'Isınma', sira: [Y, Y, B], c: [d(430, 0, 146, 38), t(403, 38), t(450, 38)] },
  { ad: 'Sehpa', sira: [Y, B, Y], c: [d(400, 0, 106, 78), t(380, 78), t(420, 78), d(524, 0, 72, 62), t(524, 62)] },
  { ad: 'Kitap Kulesi', sira: [P, Y, B], c: [k(390, 0), k(390, 40), k(390, 80), t(390, 120), k(484, 0), t(484, 40)] },
  { ad: 'Raf Altı', sira: [Y, P, B, Y], c: [d(420, 0, 140, 18), k(370, 18, 20, 80), k(470, 18, 20, 80), k(420, 98, 130, 16), t(420, 18), t(400, 114), t(440, 114)] },
  { ad: 'Kanepenin Ardı', sira: [B, Y, P, Y], c: [d(330, 0, 28, 92), d(456, 0, 170, 28), k(408, 28, 38, 22), t(408, 50), k(492, 28), t(492, 68), k(450, 28, 22, 50)] },
  { ad: 'Basamaklar', sira: [Y, B, P, Y], c: [d(360, 0, 60, 40), d(430, 0, 60, 80), d(500, 0, 60, 160), t(360, 40), t(430, 80), t(500, 160)] },
  { ad: 'İkiz Kule', sira: [P, B, Y, Y, P], c: [k(350, 0), k(350, 40), t(350, 80), k(500, 0), k(500, 40), k(500, 80), t(500, 120), d(425, 0, 48, 18), t(425, 18), d(586, 0, 54, 174), t(586, 174)] },
  { ad: 'Parti Gecesi', sira: [Y, P, B, Y, P], c: [d(340, 0, 50, 50), k(340, 50), t(340, 90), d(460, 0, 130, 16), k(420, 16, 20, 90), k(500, 16, 20, 90), k(460, 106, 120, 16), t(460, 16), t(440, 122), t(485, 122), d(578, 0, 58, 196), t(578, 196)] },
  { ad: 'Domino Akşamı', sira: [Y, B, P], c: [d(450, 0, 300, 32), ...[320, 363, 406, 449].map((x) => k(x, 32, 16, 76)), t(494, 32), t(536, 32), t(575, 32), t(406, 108), d(340, 168, 70, 14), t(340, 182)] },
  { ad: 'Tahterevalli', sira: [B, P, Y], c: [d(446, 0, 32, 62), k(446, 62, 204, 16), t(385, 78), t(507, 78), k(446, 78), t(446, 118), d(584, 0, 52, 192), t(584, 192), d(304, 0, 40, 32), t(304, 32)] },
  { ad: 'Halı Boyunca', sira: [B, Y, P, B], c: [d(452, 0, 290, 18), d(400, 82, 180, 20), t(360, 18), t(460, 18), k(398, 102), t(398, 142), k(548, 18), k(548, 58), t(548, 98), d(548, 202, 78, 14), t(548, 216)] },
  { ad: 'Gece Köprüsü', sira: [P, B, Y, P], c: [d(436, 0, 228, 26), k(350, 26, 22, 104), k(522, 26, 22, 104), k(436, 130, 210, 18), t(392, 26), t(474, 26), t(360, 148), t(512, 148), k(436, 148), t(436, 188), d(590, 0, 50, 60), t(590, 60), d(298, 0, 40, 92), t(298, 92), d(580, 195, 80, 16), t(580, 211)] },
];

export function sapanKur(b) {
  const l = BOLUMLER[b]; const dunya = dunyaKur({ g: G, duvar: { alt: YER } });
  const cisim = l.c.map(([tur, x, a, w, h]) => cisimEkle(dunya, {
    sekil: 'kutu', tur, x, y: YER - a - h / 2, w, h, en: w, boy: h, can: 1,
    yogunluk: tur === 'demir' ? 0 : tur === 'teneke' ? 0.00065 : 0.0008, surtunme: 0.58, sekme: 0.09,
  }));
  return { bolum: b, dunya, sira: [...l.sira], atis: l.sira.length, top: null, durum: 'nisan', puan: 0, pat: [], cisim, bekle: 0, ses: 0 };
}

export function atisHizi(dx, dy) {
  const o = GUC * CEKME / Math.max(CEKME, Math.hypot(dx, dy)); return { vx: dx * o, vy: dy * o };
}
export function firlat(s, dx, dy) {
  if (s.durum !== 'nisan' || s.top || !s.atis) return false;
  const cins = s.sira.shift(); s.atis = s.sira.length; s.durum = 'ucus'; s.bekle = 0;
  const m = cins === P ? 4.6 : cins === B ? 2.2 : 1.55;
  s.top = cisimEkle(s.dunya, { sekil: 'daire', tur: 'top', cins, ...SAPAN, ...atisHizi(dx, dy), r: TOP_R,
    yogunluk: m / (Math.PI * TOP_R ** 2), sekme: cins === B ? 0.76 : 0.25, kullanildi: false, yas: 0, durgun: 0 });
  return true;
}

export function YILDIZ(s) { return Math.min(3, 1 + s.atis); }

// Sekiz fizik adımında bir örnek. Sekme ve devrilen hedefler de tahmine girer.
export function yolTahmin(s, dx, dy, n = 12) {
  if (s.durum !== 'nisan') return [];
  const kopya = structuredClone(s); const yol = [];
  if (!firlat(kopya, dx, dy)) return yol;
  const t = kopya.top;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 8 && kopya.top; j++) adim(kopya, 1 / 120);
    yol.push({ x: t.x, y: t.y });
    if (!kopya.top) break;
  }
  return yol;
}

// Tahmin bütün dünyayı kopyalar; nişan kıpırdamadıkça ya da son hesaptan 60 ms geçmedikçe eskisi kullanılır.
export function yolIzle(hesap = yolTahmin) {
  let son = null;
  return (s, dx, dy, an) => {
    const ayni = son && son.s === s && son.atis === s.atis;
    if (ayni && ((son.dx === dx && son.dy === dy) || an - son.an < 60)) return son.yol;
    son = { s, atis: s.atis, dx, dy, an, yol: hesap(s, dx, dy) }; return son.yol;
  };
}

function etki(s, c, tur, guc) { s.pat.push({ x: c.x, y: c.y, t: 0, tur, guc }); }
export function yetenek(s) {
  const t = s.top; if (!t || t.kullanildi || s.durum !== 'ucus') return false;
  t.kullanildi = true; etki(s, t, 'yetenek', 1);
  if (t.cins === B) darbe(t, -0.6 * t.vx * t.m, (850 - t.vy) * t.m);
  else if (t.cins === P) darbe(t, t.m * 440 * (Math.sign(t.vx) || 1), 0);
  else {
    t.r *= 1.8; t.va /= 1.8 ** 2; t.ia /= 1.8 ** 2;
    for (const c of s.cisim) if (c.im) {
      const dx = c.x - t.x; const dy = c.y - t.y; const l = Math.hypot(dx, dy) || 1;
      if (l < 105) {
        const j = 320 * (1 - l / 105) / l;
        darbe(c, j * dx, j * dy, c.x, c.y - c.h / 4);
      }
    }
  }
  return true;
}

function adim(s, dt) {
  for (const p of s.pat) p.t += dt;
  if (s.pat.length) s.pat = s.pat.filter((p) => p.t < 0.5 - 1e-9);
  s.ses -= dt; fizikAdim(s.dunya, dt);
  for (const p of s.dunya.temas) {
    const hiz = p.guc / p.mn;
    if (hiz > 110 && s.ses <= 0) { etki(s, p, 'carp', hiz); s.ses = 1 / 12; }
    for (const c of [p.a, p.b]) {
      if (c.tur === 'teneke' && (hiz > 145 || p.y >= YER - 1)) c.can = 0;
      if (c.tur === 'kasa' && hiz > 395) c.can = 0;
      if (c.tur === 'top' && p.y >= YER - 1) c.sonum = 1.15;
    }
  }
  for (let i = s.cisim.length - 1; i >= 0; i--) {
    const c = s.cisim[i]; if (!c.im) continue;
    if (c.tur === 'teneke' && c.sakin > 0.16 && Math.abs(Math.sin(c.aci)) > 0.8) c.can = 0;
    if (c.can && c.x < W + 40 && c.x > -40) continue;
    c.can = 0; etki(s, c, c.tur, 1); s.puan += c.tur === 'teneke' ? 100 : 10;
    cisimSil(s.dunya, c); s.cisim.splice(i, 1);
  }
  const t = s.top;
  if (t) {
    t.yas += dt; t.durgun = t.vx ** 2 + t.vy ** 2 < 25 ** 2 ? t.durgun + dt : 0;
    if (t.yas > 8 || t.durgun > 0.35 || t.x > W + 40 || t.x < -40) { cisimSil(s.dunya, t); s.top = null; }
  }
  if (s.durum !== 'ucus' || s.top) return;
  s.bekle += dt;
  if (s.bekle < 1.5 - 1e-9 && s.cisim.some((c) => c.im && c.sakin < 0.2)) return;
  if (!s.cisim.some((c) => c.tur === 'teneke')) { s.durum = 'kazandi'; s.puan += s.atis * 50; }
  else s.durum = s.atis ? 'nisan' : 'kaybetti';
}
export function sapanAdim(s, dt) {
  const n = Math.ceil(dt * 120); for (let i = 0; i < n; i++) adim(s, dt / n);
}
