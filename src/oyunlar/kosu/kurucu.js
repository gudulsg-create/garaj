// Kaçak Puf — sokak ağlarını kuran araç. Köşe düzeni motor.js ile aynıdır.
/** Doku dizisinin katmanları; sayı: bir döşemenin metre boyu (0: kendi dokusu olan eşya ya da çizim). */
export const KATMAN = { tas: 2.1, kaba: 2.3, yol: 2.2, ahsap: 1.5, kepenk: 2.1, duz: 1, kilim: 0, tabela: 0, yaprak: 0, cizgi: 0, kazan: 0, tencere: 0, vazo: 0, ibrik: 0, tava: 0, araba: 0, sandik: 0, puf: 0, tabure: 0, sandalye: 0, saksi: 0 };
const NO = Object.fromEntries(Object.keys(KATMAN).map((k, i) => [k, i]));
export const BAKIR = ['kazan', 'tencere', 'vazo', 'ibrik', 'tava'];
const rgb = (h) => [h >> 16 & 255, h >> 8 & 255, h & 255];
const eksi = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const birim = (a) => { const u = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / u, a[1] / u, a[2] / u]; };
/** Taşı, y'de döndür, ölçekle: [x, y, z, dönüş, ölçek] → nokta işlevi */
export const tasi = (x, y, z, a = 0, o = 1) => { const c = Math.cos(a); const s = Math.sin(a); const [ox, oy, oz] = Array.isArray(o) ? o : [o, o, o]; return { p: (v) => [x + (v[0] * ox * c + v[2] * oz * s), y + v[1] * oy, z + (v[2] * oz * c - v[0] * ox * s)], n: (v) => birim([(v[0] / ox) * c + (v[2] / oz) * s, v[1] / oy, (v[2] / oz) * c - (v[0] / ox) * s]) }; };

/** E: esyaCoz() çıktısı. */
export function kurucu(E) {
  const F = []; const I = []; let say = 0; let temel = null;
  const kose = (p, n, u, r, ao, k) => { F.push([p, n, u, r, ao, k]); return say++; };
  const uvAl = (p, n, b) => { const [x, y, z] = [Math.abs(n[0]), Math.abs(n[1]), Math.abs(n[2])]; return y > x && y > z ? [p[0] / b, p[2] / b] : x > z ? [(p[2] * -Math.sign(n[0])) / b, -p[1] / b] : [(p[0] * Math.sign(n[2])) / b, -p[1] / b]; };
  const m = {
    /** Dörtgen, saat yönünün tersine. o: {r: renk, ao: sayı ya da 4 sayı, uv: 4 çift, met, isi, sal, n: 4 normal} */
    dort(a, b, c, d, kat, o = {}) {
      const n = birim(capraz(eksi(b, a), eksi(d, a))); const r = rgb(o.r ?? 0xffffff); const k = [NO[kat], o.met ?? 0, o.isi ?? 0]; const bo = KATMAN[kat] || 1; const kay = o.kay ?? 0;
      const v = [a, b, c, d].map((p, i) => { const s = Array.isArray(o.sal) ? o.sal[i] : o.sal ?? 0; let u = o.uv ? o.uv[i] : uvAl(p, n, bo * (o.olc ?? 1)); if (kay) u = [u[0] + kay, u[1] + kay * 0.37]; return kose(p, o.n ? o.n[i] : n, u, r, Array.isArray(o.ao) ? o.ao[i] : o.ao ?? 1, [...k, s]); });
      I.push(v[0], v[1], v[2], v[0], v[2], v[3]); return m;
    },
    /** Kutu; o.yok: çizilmeyecek yüzler ('+x', '-y'…) */
    kutu(x0, y0, z0, x1, y1, z1, kat, o = {}) {
      const y = o.yok ?? ''; const ao = o.ao ?? 1; const al = o.aoAlt ?? ao; const q = { ...o };
      if (!y.includes('+x')) m.dort([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], kat, { ...q, ao: [al, al, ao, ao] }); if (!y.includes('-x')) m.dort([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], kat, { ...q, ao: [al, al, ao, ao] });
      if (!y.includes('+z')) m.dort([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], kat, { ...q, ao: [al, al, ao, ao] }); if (!y.includes('-z')) m.dort([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], kat, { ...q, ao: [al, al, ao, ao] });
      if (!y.includes('+y')) m.dort([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], kat, { ...q, ao }); if (!y.includes('-y')) m.dort([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], kat, { ...q, ao: al * 0.7 }); return m;
    },
    /** a'dan b'ye yuvarlak çubuk */
    boru(a, b, r, kat, o = {}, n = 6, r2 = r) {
      const d = birim(eksi(b, a)); const x = birim(capraz(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], d)); const y = capraz(d, x); const u = Math.hypot(...eksi(b, a)); const bo = KATMAN[kat] || 1; const c = (i) => { const t = (i / n) * Math.PI * 2; return x.map((v, e) => v * Math.cos(t) + y[e] * Math.sin(t)); };
      for (let i = 0; i < n; i++) { const [p, q] = [c(i), c(i + 1)]; const k = (f, w, e) => f.map((v, j) => v + w[j] * e); const cv = (Math.PI * 2 * r) / n / bo; m.dort(k(a, p, r), k(a, q, r), k(b, q, r2), k(b, p, r2), kat, { ...o, uv: [[i * cv, 0], [(i + 1) * cv, 0], [(i + 1) * cv, u / bo], [i * cv, u / bo]], n: [p, q, q, p] }); } return m;
    },
    /** Döner gövde: [[yarıçap, yükseklik], …] alttan üste; n dilim */
    torna(l, T, kat, o = {}, n = 10) {
      const no = l.map((p, i) => { const [a, b] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]]; return birim([b[1] - a[1], a[0] - b[0], 0]); });
      for (let j = 0; j < n; j++) { const [a, b] = [j, j + 1].map((q) => (q / n) * Math.PI * 2); for (let i = 0; i < l.length - 1; i++) { const p = (q, w) => T.p([l[q][0] * Math.cos(w), l[q][1], l[q][0] * Math.sin(w)]); const k = (q, w) => T.n([no[q][0] * Math.cos(w), no[q][1], no[q][0] * Math.sin(w)]); const ao = (q) => (o.ao ?? 1) * (0.6 + 0.4 * Math.min(1, (l[q][1] / l[l.length - 1][1]) * 2)); m.dort(p(i, b), p(i, a), p(i + 1, a), p(i + 1, b), kat, { ...o, ao: [ao(i), ao(i), ao(i + 1), ao(i + 1)], n: [k(i, b), k(i, a), k(i + 1, a), k(i + 1, b)] }); } } return m;
    },
    /** Hazır eşya: ad, yerleşim, {r, ao, met} */
    esya(ad, T, o = {}) {
      const e = E[ad]; const kat = ad.replace(/\d$/, ''); const r = rgb(o.r ?? (BAKIR.includes(kat) ? 0xffab78 : 0xffffff)); const k = [NO[kat], o.met ?? (BAKIR.includes(kat) ? 1 : 0), 0, 0]; const b = say; const ust = e.boy[1];
      for (let i = 0; i < e.k; i++) { const p = [e.p[i * 3], e.p[i * 3 + 1], e.p[i * 3 + 2]]; kose(T.p(p), T.n([e.nr[i * 3], e.nr[i * 3 + 1], e.nr[i * 3 + 2]]), [e.u[i * 2], e.u[i * 2 + 1]], r, (o.ao ?? 1) * (0.55 + 0.45 * Math.min(1, (p[1] / ust) * 2.5)), k); }
      for (const i of e.sira) I.push(b + i); return m;
    },
    /** 10 sayılı köşe düzenindeki (sekil.js) hazır modeli düz yüzeyle ekler */
    sekil(v, T, o = {}) { for (let i = 0; i < v.length; i += 10) { const c = v.slice(i + 6, i + 9); I.push(kose(T.p([v[i], v[i + 1], v[i + 2]]), T.n([v[i + 3], v[i + 4], v[i + 5]]), [v[i] * 0.7, v[i + 1] * 0.7], [c[0] * 255, c[1] * 255, c[2] * 255], 1, [NO.duz, o.met ?? 0, o.isi ?? 0, 0])); } return m; },
    /** Buraya kadarı uzakta da çizilir; sonrası yalnız yakında. */
    temelBitti() { temel = I.length; return m; },
    /** Başka bir kurucunun köşelerini y ekseninde döndürüp taşıyarak ekler. */
    kat(f, T) { const b = say; const [q, s] = f; for (const v of q) kose(T.p(v[0]), T.n(v[1]), v[2], v[3], v[4], v[5]); for (const i of s) I.push(b + i); return m; }, ham: () => [F, I],
    bitir() {
      const buf = new ArrayBuffer(say * 32); const f = new Float32Array(buf); const b = new Int8Array(buf); const u = new Uint8Array(buf); const say8 = (x) => Math.max(0, Math.min(255, Math.round(x)));
      F.forEach(([p, n, t, r, ao, k], i) => { const j = i * 8; f[j] = p[0]; f[j + 1] = p[1]; f[j + 2] = p[2]; const y = i * 32; for (let e = 0; e < 3; e++) { b[y + 12 + e] = Math.round(n[e] * 127); u[y + 24 + e] = say8(r[e]); } f[j + 4] = t[0]; f[j + 5] = t[1]; u[y + 27] = say8(ao * 255); u[y + 28] = k[0]; u[y + 29] = say8(k[1] * 255); u[y + 30] = say8(k[2] * 255); u[y + 31] = say8(k[3] * 255); });
      return { veri: f, sira: new Uint32Array(I), temel: temel ?? I.length };
    },
  };
  return m;
}
/** Eşya dosyası: [başlık boyu u32][başlık JSON][köşeler ve sıralar]. Köşe 20 bayt: yer f32×3, normal i8×4, doku u16×2 (0–2). */
export function esyaCoz(buf) {
  const d = new DataView(buf); const n = d.getUint32(0, true); const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); const o = 4 + n; const E = {};
  for (const [ad, a] of Object.entries(h)) { const e = { boy: a.boy, k: a.k, p: new Float32Array(a.k * 3), nr: new Float32Array(a.k * 3), u: new Float32Array(a.k * 2), sira: new Uint16Array(buf.slice(o + a.s, o + a.s + a.n * 2)) }; for (let i = 0; i < a.k; i++) { const y = o + a.v + i * 20; for (let j = 0; j < 3; j++) { e.p[i * 3 + j] = d.getFloat32(y + j * 4, true); e.nr[i * 3 + j] = d.getInt8(y + 12 + j) / 127; } e.u[i * 2] = d.getUint16(y + 16, true) / 32767; e.u[i * 2 + 1] = d.getUint16(y + 18, true) / 32767; } E[ad] = e; }
  return E;
}
