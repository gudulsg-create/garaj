// Sitede Hain Var — Ensar Sitesi'nin haritası (saf veri ve geometri). Birim ≈ 1,7 m; +x doğu, +z güney.
// Yerleşim gerçek haritaya göredir: site ve çevresi birbirine göre doğru yerde, uzaktaki parklar ve muhtarlık yürünebilsin diye yaklaştırıldı.
// Blok harfini değiştirmek için yalnız BLOKLAR'daki harfleri değiştir.

export const SINIR = { x0: -74, x1: 72, z0: -92, z1: 45 };
export const BOY = 0.55; // oyuncunun yarıçapı
/** a: doğudan güneye dönüş (radyan). cati: kiremit rengi. */
export const BLOKLAR = [
  { harf: 'A', x: -5.4, z: -27, a: 0.2, cati: 0x7c3b34 }, { harf: 'B', x: 23.4, z: -19.6, a: 0.3, cati: 0x8d8f96 },
  { harf: 'C', x: -14, z: -4.2, a: 0.24, cati: 0x7c3b34 }, { harf: 'D', x: 27, z: 4.6, a: 0.2, cati: 0xc9764a },
  { harf: 'E', x: -7.6, z: 26, a: 0.62, cati: 0xc9764a }, { harf: 'F', x: 18.6, z: 29, a: 0.08, cati: 0x7c3b34 },
  { harf: 'G', x: 55, z: -13.2, a: 0.2, cati: 0xb8673f }, { harf: 'H', x: 52, z: 11.4, a: 0.2, cati: 0x7c3b34 },
].map((b) => ({ ...b, w: 15, d: 12.5, h: 8.4 }));
/** Girilebilen yerler: dört duvar, kapı yönü (g: güney, k: kuzey, b: batı, d: doğu). */
export const ODALAR = [
  { id: 'garaj', ad: 'Garaj', x: 7, z: 2.6, w: 11, d: 9, kapi: 'g', kapiEn: 6 },
  { id: 'bakkal', ad: 'Arka Bakkal', x: 38.6, z: 21, w: 8.4, d: 7, kapi: 'g', kapiEn: 3.6 },
  { id: 'a101', ad: 'A101', x: 47.5, z: 35, w: 15, d: 9.6, kapi: 'k', kapiEn: 4.4 },
  { id: 'muhtar', ad: 'Muhtarlık', x: 22, z: -63, w: 12, d: 9, kapi: 'g', kapiEn: 3.8 },
  { id: 'zom', ad: 'Zom Döner', x: 49, z: -82, w: 13, d: 9, kapi: 'g', kapiEn: 4.6 },
].map((o) => ({ ...o, h: 3.2 }));
export const CAMI = { x: -52, z: -52, w: 13, d: 13, h: 5.5, minare: [-43.6, -57] };
export const KAMELYA = { x: -43, z: -12, r: 2.6 };
/** Ensar Parkı: üç yolun arasındaki üçgen. */
export const UCGEN = [[-62, -17], [-26, -34], [-31, 13]];
export const SELALE = { x: -14, z: -64, r: 15, kaya: { x: -14, z: -78.5, w: 17, d: 4.6 } };
export const CIKSORUT = { x: 53, z: -58, w: 34, d: 25 };
export const YOLLAR = [
  { l: [[-78, -25], [-60, -31], [-24, -46]], en: 8 }, { l: [[-24, -46], [74, -29.5]], en: 7 }, { l: [[-24, -46], [-8, -56], [10, -96]], en: 5 },
  { l: [[-66, -28], [-60, -12], [-24, 26], [-10, 45]], en: 7 }, { l: [[-10, 43], [30, 42], [74, 44]], en: 5.4 }, { l: [[36, -36.5], [33, -96]], en: 5 },
];
export const TOPLAN = { x: 7, z: 12, r: 3.4 }; // garajın önü: zil ve başlangıç yeri
export const MERKEZ = { x: 7, z: 9.6 };

const don = (o, x, z) => { const c = Math.cos(o.a ?? 0); const s = Math.sin(o.a ?? 0); return [o.x + x * c - z * s, o.z + x * s + z * c]; };
/** Nesnenin kendi eksenindeki (x, z) noktasının haritadaki yeri. */
export const yerel = don;
const icine = (o, x, z) => { const c = Math.cos(o.a ?? 0); const s = Math.sin(o.a ?? 0); const dx = x - o.x; const dz = z - o.z; return [dx * c + dz * s, -dx * s + dz * c]; };

/** Odanın duvar parçaları: kapı boşluğu bırakılır. */
export function duvarlar(o) {
  const k = 0.5; const l = []; const yatay = (z, ad) => { if (o.kapi === ad) { const p = (o.w - o.kapiEn) / 2; l.push({ x: o.x - o.w / 2 + p / 2, z, w: p, d: k }, { x: o.x + o.w / 2 - p / 2, z, w: p, d: k }); } else l.push({ x: o.x, z, w: o.w, d: k }); };
  const dikey = (x, ad) => { if (o.kapi === ad) { const p = (o.d - o.kapiEn) / 2; l.push({ x, z: o.z - o.d / 2 + p / 2, w: k, d: p }, { x, z: o.z + o.d / 2 - p / 2, w: k, d: p }); } else l.push({ x, z: o.z, w: k, d: o.d }); };
  yatay(o.z - o.d / 2 + k / 2, 'k'); yatay(o.z + o.d / 2 - k / 2, 'g'); dikey(o.x - o.w / 2 + k / 2, 'b'); dikey(o.x + o.w / 2 - k / 2, 'd'); return l.map((d) => ({ ...d, h: o.h, oda: o.id }));
}
/** Eşyalar: çarpışır ama görüşü kesmez. tur sahnede nasıl çizileceğini söyler. */
export const ESYALAR = [
  { tur: 'koltuk', x: 3.6, z: 0.4, w: 1.6, d: 4 }, { tur: 'araba', x: 10, z: 1.3, w: 2.2, d: 4.4, renk: 0xf4f6f8 }, { tur: 'dolap', x: 6.6, z: -1.1, w: 3, d: 0.8 },
  { tur: 'tezgah', x: 36.4, z: 19.6, w: 1, d: 3 }, { tur: 'raf', x: 40.6, z: 18.4, w: 3.2, d: 0.9 },
  { tur: 'raf', x: 43.6, z: 36.4, w: 0.9, d: 4.4 }, { tur: 'raf', x: 47, z: 36.4, w: 0.9, d: 4.4 }, { tur: 'raf', x: 50.4, z: 36.4, w: 0.9, d: 4.4 }, { tur: 'tezgah', x: 52.6, z: 32.8, w: 2.4, d: 1 },
  { tur: 'masa', x: 22, z: -65.4, w: 4, d: 1.3 }, { tur: 'dolap', x: 17.2, z: -66.4, w: 1.6, d: 0.9 },
  { tur: 'tezgah', x: 47.4, z: -84.2, w: 5, d: 1 }, { tur: 'doner', x: 51.4, z: -85, w: 1.6, d: 1.4 }, { tur: 'sofra', x: 45, z: -80.4, w: 1.3, d: 1.3 }, { tur: 'sofra', x: 53.2, z: -80.6, w: 1.3, d: 1.3 },
  { tur: 'kaydirak', x: 45, z: -62, w: 2.2, d: 5 }, { tur: 'salincak', x: 58, z: -64, w: 6, d: 1 }, { tur: 'pota', x: 67.4, z: -56, w: 0.8, d: 0.8 }, { tur: 'sadirvan', x: -41, z: -47, r: 1.7 },
  { tur: 'trafo', x: -26.5, z: 1.5, w: 2.4, d: 2 }, { tur: 'taksi', x: -17, z: 36.4, w: 3, d: 2.4 },
  ...[[-24, -16], [-24.6, -12.6], [6, -17.6], [9.4, -17], [12.8, -16.4], [-1, 12.4, 0.2], [40.4, -4], [40.4, -0.4], [40, 3.2], [32.4, 38], [6.6, 38.4], [66, 2], [66, 5.6], [36, 29.4]].map(([x, z], i) => ({ tur: 'araba', x, z, w: 4.2, d: 2.1, renk: [0xe4e4e0, 0x24272c, 0xa4a9ae, 0x7d231d, 0x27405f, 0xe4e4e0, 0x5d6166][i % 7] })),
];
/** Ağaçlar: gövdesi çarpar. */
export const AGACLAR = [
  [-54, -19], [-48, -21], [-40, -25], [-33, -28], [-31, -22], [-32, -14], [-34, -6], [-37, -1], [-33, 5], [-46, -5], [-51, -12], [-36, -18],
  [-1, -9, 1], [1, 20], [12, 18, 1], [14, -7], [16, -29], [38, -20], [40, -12], [66, -20], [44, -23], [62, 22], [66, 14], [60, 30], [34, 9, 1], [-22, 10], [-20, 16], [4, 34], [28.4, 40, 1], [10, -31], [34, -28], [-19, -24], [-21, -36, 1],
  [-26, -58], [-29, -66], [-26, -75], [-1, -62], [-2, -74], [-22, -82], [58, -78], [40, -88], [62, -86], [20, -87], [-12, -88], [-40, -80], [-56, -84], [2, -54, 1], [-7, -80], [-21, -52, 1],
  [38.6, -50], [38, -60], [39, -69], [46, -71], [54, -71], [62, -70], [68, -66], [69, -48], [60, -47, 1], [44, -46.4, 1],
  [13, -58], [13, -72], [22, -76], [29, -70], [-66, -44], [-64, -58], [-60, -66], [-46, -66], [-36, -58], [-70, -8], [-66, 6], [-56, 16], [-48, 28], [-40, 38], [-60, 34], [-68, 24], [-28, 40],
].map(([x, z, kucuk]) => ({ x, z, r: 0.5, o: kucuk ? 0.75 : 1 }));

const yuksek = [...BLOKLAR, { ...CAMI }, ...ODALAR.flatMap(duvarlar), { ...SELALE.kaya, h: 5 }];
/** Görüşü kesen engeller */
export const PERDELER = yuksek;
export const KATI = [...yuksek, ...ESYALAR, { x: CAMI.minare[0], z: CAMI.minare[1], r: 1.2 }, ...AGACLAR];

/** Daireyi engellerden dışarı iter, haritada tutar. → [x, z] */
export function it(x, z, r = BOY) {
  for (let t = 0; t < 2; t++) for (const k of KATI) {
    if (k.r !== undefined) { const dx = x - k.x; const dz = z - k.z; const u = Math.hypot(dx, dz); const g = k.r + r; if (u < g) { const v = u || 1e-3; x = k.x + (dx / v) * g; z = k.z + (dz / v) * g; } continue; }
    if (Math.abs(x - k.x) + Math.abs(z - k.z) > k.w + k.d + r * 2) continue; const [u, v] = icine(k, x, z); const W = k.w / 2; const D = k.d / 2; const cx = Math.max(-W, Math.min(W, u)); const cz = Math.max(-D, Math.min(D, v)); const dx = u - cx; const dz = v - cz; const m = Math.hypot(dx, dz);
    if (m >= r) continue; let p; if (m > 1e-6) p = [cx + (dx / m) * r, cz + (dz / m) * r]; else { const l = [[W - u, [W + r, v]], [W + u, [-W - r, v]], [D - v, [u, D + r]], [D + v, [u, -D - r]]].sort((a, b) => a[0] - b[0]); [, p] = l[0]; } [x, z] = don(k, ...p);
  }
  return [Math.max(SINIR.x0 + r, Math.min(SINIR.x1 - r, x)), Math.max(SINIR.z0 + r, Math.min(SINIR.z1 - r, z))];
}
/** Adım atar; hızlı karede duvardan geçmesin diye bölünür. */
export function yuru(x, z, dx, dz, r = BOY) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.4)); for (let i = 0; i < n; i++) [x, z] = it(x + dx / n, z + dz / n, r); return [x, z]; }
export const bosMu = (x, z, r = BOY) => { const [a, b] = it(x, z, r); return Math.hypot(a - x, b - z) < 0.02; };

/** Doğru parçası dikdörtgenden geçiyor mu? */
export function keser(k, x0, z0, x1, z1, pay = 0) {
  const [a, b] = icine(k, x0, z0); const [c, d] = icine(k, x1, z1); let t0 = 0; let t1 = 1;
  for (const [p, q, y] of [[a, c - a, k.w / 2 + pay], [b, d - b, k.d / 2 + pay]]) { if (Math.abs(q) < 1e-9) { if (Math.abs(p) > y) return false; continue; } let u = (-y - p) / q; let v = (y - p) / q; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false; }
  return true;
}
export const gorur = (x0, z0, x1, z1) => !PERDELER.some((k) => keser(k, x0, z0, x1, z1, -0.05));

// ---------- Yer adları ----------
const kutu = (o, pay = 3) => (x, z) => { const [u, v] = icine(o, x, z); return Math.abs(u) < o.w / 2 + pay && Math.abs(v) < o.d / 2 + pay; };
const ucgende = (x, z) => { const s = UCGEN.map(([a, b], i) => { const [c, d] = UCGEN[(i + 1) % 3]; return (c - a) * (z - b) - (d - b) * (x - a); }); return s.every((v) => v > 0) || s.every((v) => v < 0); };
const BOLGE = [...ODALAR.map((o) => [o.ad, kutu(o, 1.5)]), ['Cami', kutu(CAMI, 7)], ['Şelale Park', (x, z) => Math.hypot(x - SELALE.x, z - SELALE.z) < SELALE.r + 2], ['Çıksorut', kutu(CIKSORUT, 0)], ['Üçgen Park', ucgende], ...BLOKLAR.map((b) => [`${b.harf} Blok`, kutu(b, 5)])];
export const yerAdi = (x, z) => BOLGE.find(([, f]) => f(x, z))?.[0] ?? (z < -36 ? 'Yukarı yol' : z > 36 ? 'Aşağı yol' : x < -20 ? 'Durak yolu' : 'Site içi');
/** Küçük haritadaki yazılar */
export const ETIKETLER = [...BLOKLAR.map((b) => [b.harf, b.x, b.z, 1]), ['Garaj', 7, 2.6], ['Bakkal', 38.6, 21], ['A101', 47.5, 35], ['Muhtarlık', 22, -63], ['Zom Döner', 49, -82], ['Cami', -52, -52], ['Şelale Park', -14, -64], ['Çıksorut', 53, -58], ['Üçgen Park', -40, -13]];

// ---------- Görev, bodrum ve arıza noktaları ----------
const kapi = (h) => { const b = BLOKLAR.find((x) => x.harf === h); return don(b, 0, b.d / 2 + 1.1); };
const arka = (h) => { const b = BLOKLAR.find((x) => x.harf === h); return don(b, -4, -b.d / 2 - 1.2); };
const N = (id, tur, ad, yer, [x, z]) => ({ id, tur, ad, yer, x, z });
export const GOREVLER = [
  N('lastik', 'lastik', 'Lastiği şişir', 'Garaj', [10, 5]), N('cay', 'cay', 'Çayı demle', 'Garaj', [6.6, 0.4]), N('liste', 'liste', 'Listedekileri al', 'Arka Bakkal', [38.4, 20]), N('kasa', 'kasa', 'Para üstünü ver', 'A101', [50.4, 33]), N('raf', 'raf', 'Rafı diz', 'A101', [45.3, 37.4]),
  N('ayakkabi', 'esle', 'Ayakkabıları eşleştir', 'Cami', [-47, -43.8]), N('vana', 'vana', 'Şelalenin suyunu ayarla', 'Şelale Park', [-9, -74.4]), N('cicek', 'cicek', 'Çiçekleri sula', 'Üçgen Park', [-39, -16]), N('muhur', 'muhur', 'Evrakı mühürle', 'Muhtarlık', [22, -63.8]), N('doner', 'doner', 'Döner kes', 'Zom Döner', [51.4, -83]), N('salincak', 'salincak', 'Salıncağı salla', 'Çıksorut', [58, -62]), N('pota', 'pota', 'Üç basket at', 'Çıksorut', [64, -56]),
  N('zilA', 'zil', 'Zilleri sırayla çal', 'A Blok', kapi('A')), N('sigortaB', 'sigorta', 'Sigortaları kaldır', 'B Blok', kapi('B')), N('copC', 'cop', 'Çöpü ayır', 'C Blok', kapi('C')), N('zilD', 'zil', 'Zilleri sırayla çal', 'D Blok', kapi('D')), N('sigortaE', 'sigorta', 'Sigortaları kaldır', 'E Blok', kapi('E')), N('plaka', 'plaka', 'Plakayı yaz', 'F Blok', kapi('F')), N('copG', 'cop', 'Çöpü ayır', 'G Blok', kapi('G')), N('postaH', 'posta', 'Postayı dağıt', 'H Blok', kapi('H')),
];
export const gorevBul = (id) => GOREVLER.find((g) => g.id === id);
/** Bodrum kapıları ve rögarlar: aynı gruptakiler birbirine bağlıdır. */
export const GECITLER = [['A', 'C', 'E'], ['B', 'D', 'F'], ['G', 'H']].flatMap((l, g) => l.map((h) => { const [x, z] = arka(h); return { id: `b${h}`, grup: g, ad: `${h} Blok bodrumu`, x, z }; })).concat([['rselale', 'Şelale Park rögarı', -20, -57], ['rcik', 'Çıksorut rögarı', 47, -52], ['rucgen', 'Üçgen Park rögarı', -49, -16]].map(([id, ad, x, z]) => ({ id, grup: 3, ad, x, z })));
export const gecitBul = (id) => GECITLER.find((g) => g.id === id);
export const ARIZA = { elektrik: [{ id: 'trafo', ad: 'Trafo', x: -26.5, z: 3.6 }], su: [{ id: 'vana1', ad: 'Şelale vanası', x: -4, z: -68 }, { id: 'vana2', ad: 'F Blok vanası', x: 29.6, z: 33 }] };

// ---------- Botlar için yol bulma ----------
const G = SINIR.x1 - SINIR.x0; const Y = SINIR.z1 - SINIR.z0; let izgara = null;
const izgaraKur = () => { izgara = new Uint8Array(G * Y); for (let j = 0; j < Y; j++) for (let i = 0; i < G; i++) izgara[j * G + i] = bosMu(SINIR.x0 + i + 0.5, SINIR.z0 + j + 0.5, 0.7) ? 1 : 0; };
const hucre = (x, z) => { izgara ?? izgaraKur(); const i = Math.max(0, Math.min(G - 1, Math.floor(x - SINIR.x0))); const j = Math.max(0, Math.min(Y - 1, Math.floor(z - SINIR.z0))); for (let r = 0; r < 6; r++) { let en = -1; let u = 1e9; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const p = i + a; const q = j + b; if (p < 0 || q < 0 || p >= G || q >= Y || !izgara[q * G + p]) continue; const d = Math.hypot(SINIR.x0 + p + 0.5 - x, SINIR.z0 + q + 0.5 - z); if (d < u) { u = d; en = q * G + p; } } if (en >= 0) return en; } return j * G + i; };
/** A*: [x, z] noktaları; yol yoksa boş liste. */
export function yolBul(x0, z0, x1, z1) {
  const b = hucre(x0, z0); const s = hucre(x1, z1); const g = new Float32Array(G * Y).fill(Infinity); const on = new Int32Array(G * Y).fill(-1); const kap = new Uint8Array(G * Y); const yig = []; const si = s % G; const sj = (s / G) | 0; const h = (n) => { const a = Math.abs((n % G) - si); const c = Math.abs(((n / G) | 0) - sj); return Math.max(a, c) + 0.414 * Math.min(a, c); };
  const koy = (n, f) => { let i = yig.push([f, n]) - 1; while (i) { const p = (i - 1) >> 1; if (yig[p][0] <= yig[i][0]) break; [yig[p], yig[i]] = [yig[i], yig[p]]; i = p; } };
  const al = () => { const t = yig[0]; const e = yig.pop(); if (yig.length) { yig[0] = e; let i = 0; for (;;) { let k = i; for (const c of [i * 2 + 1, i * 2 + 2]) if (c < yig.length && yig[c][0] < yig[k][0]) k = c; if (k === i) break; [yig[k], yig[i]] = [yig[i], yig[k]]; i = k; } } return t[1]; };
  g[b] = 0; koy(b, h(b)); while (yig.length) {
    const n = al(); if (n === s) break; if (kap[n]) continue; kap[n] = 1; const i = n % G; const j = (n / G) | 0;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { if (!p && !q) continue; const a = i + p; const c = j + q; if (a < 0 || c < 0 || a >= G || c >= Y) continue; const m = c * G + a; if (!izgara[m] || (p && q && (!izgara[j * G + a] || !izgara[c * G + i]))) continue; const d = g[n] + (p && q ? 1.414 : 1); if (d < g[m]) { g[m] = d; on[m] = n; koy(m, d + h(m)); } }
  }
  if (s !== b && on[s] < 0) return []; const l = []; for (let n = s; n >= 0; n = on[n]) l.push([SINIR.x0 + (n % G) + 0.5, SINIR.z0 + ((n / G) | 0) + 0.5]); l.reverse(); return l.filter((p, i) => { const a = l[i - 1]; const c = l[i + 1]; return !a || !c || c[0] - p[0] !== p[0] - a[0] || c[1] - p[1] !== p[1] - a[1]; });
}
