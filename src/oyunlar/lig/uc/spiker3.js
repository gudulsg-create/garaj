// Garaj Ligi 3B — gerçekçi haber spikeri (saf hesap): model dosyasını çözer, gerçek insandan kaydedilmiş hareketleri karıştırır, konuşurken ağzı harfleri izler.
// Model ve hareketler: Microsoft Rocketbox (MIT lisansı, spiker/LISANS.txt); hayalî bir karakterdir. Dosyayı üreten: araclar/spiker-model/cevir.py.

/** Dosya düzeni cevir.py'de yazılı. → {kose, parca, kemik, ust, eklem, veri, sira, mimik: {ad: {i, d}}, hareket: {ad: {n, q}}} */
export function spikerCoz(buf) {
  const n = new DataView(buf).getUint32(0, true); const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); const b = [4 + n]; for (const x of h.boy) b.push(b.at(-1) + x);
  const mimik = {}; const G = new DataView(buf); for (const [ad, [yer, say]] of Object.entries(h.mimik)) { const i = new Uint16Array(say); const d = new Float32Array(say * 3); for (let k = 0; k < say; k++) { const p = b[2] + yer + k * 8; i[k] = G.getUint16(p, true); for (let e = 0; e < 3; e++) d[k * 3 + e] = G.getInt16(p + 2 + e * 2, true) / 1e5; } mimik[ad] = { i, d }; }
  const en = 3 + 4 * h.kemik.length; const hareket = {}; for (const [ad, [yer, say]] of Object.entries(h.hareket)) hareket[ad] = { n: say, q: new Int16Array(buf.slice(b[3] + yer, b[3] + yer + say * en * 2)) };
  return { kose: h.kose, parca: h.parca, kemik: h.kemik, ust: h.ust, eklem: h.eklem, veri: new Uint8Array(buf.slice(b[0], b[1])), sira: new Uint16Array(buf.slice(b[1], b[1] + h.sira * 2)), mimik, hareket };
}

/** Bir harfin süresi (saniye); sayfa süresiyle aynı hızdır. */
export const HARF_SN = 0.062;
const SES = { a: ['AA', 0.85], e: ['EE', 0.8], ı: ['II', 0.55], i: ['II', 0.75], o: ['OO', 0.85], ö: ['OO', 0.8], u: ['UU', 0.9], ü: ['UU', 0.9], b: ['PP', 1], p: ['PP', 1], m: ['PP', 1], f: ['FF', 0.9], v: ['FF', 0.8], d: ['DD', 0.7], t: ['DD', 0.7], n: ['NN', 0.7], l: ['NN', 0.7], r: ['RR', 0.6], s: ['SS', 0.7], z: ['SS', 0.7], ş: ['CH', 0.8], ç: ['CH', 0.8], c: ['CH', 0.8], j: ['CH', 0.8], k: ['KK', 0.6], g: ['KK', 0.6], ğ: ['AA', 0.25], y: ['II', 0.45], h: ['AA', 0.35], â: ['AA', 0.8], î: ['II', 0.75], w: ['UU', 0.7], x: ['KK', 0.6], q: ['KK', 0.6] };
for (const c of '0123456789') SES[c] = ['EE', 0.5];
/** Metnin t. saniyesinde ağız: {ağız biçimi: 0–1}. Komşu sesler birbirine akar. */
export function agiz(metin, t) {
  const y = t / HARF_SN; const o = {}; const i0 = Math.floor(y - 0.5); for (let i = i0 - 1; i <= i0 + 2; i++) { const s = SES[metin[i]?.toLocaleLowerCase('tr')]; if (!s) continue; const u = Math.abs(y - (i + 0.5)) / 1.35; if (u >= 1) continue; const g = 0.5 + 0.5 * Math.cos(u * Math.PI); o[s[0]] = Math.min(1, (o[s[0]] ?? 0) + s[1] * g * 0.8); } return o;
}

const carp = (o, a, b) => { const [x, y, z, w] = a; const [p, q, r, s] = b; o[0] = w * p + x * s + y * r - z * q; o[1] = w * q - x * r + y * s + z * p; o[2] = w * r + x * q - y * p + z * s; o[3] = w * s - x * p - y * q - z * r; return o; };
const don = ([x, y, z, w], v) => { const a = 2 * (y * v[2] - z * v[1]); const b = 2 * (z * v[0] - x * v[2]); const c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
const eksen = (i, a) => { const q = [0, 0, 0, Math.cos(a / 2)]; q[i] = Math.sin(a / 2); return q; }; const yum = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); }; const kis = (x, a, b) => Math.max(a, Math.min(b, x));
const FPS = 15; const GECIS = 0.9; // hareketler birbirine bu sürede akar

/** Spikeri kurar. susarken: konuşmadığında sırayla yaptığı hareketler. → {kare(t, dt, {konus: söylenen metin, hz: metnin kaçıncı saniyesi, goz: kameranın yeri}) → köşe baytları} */
export function spikerKur3(V, susarken = ['sakin']) {
  const N = V.kemik.length; const EN = 3 + 4 * N; const K = V.kose; const cik = new Uint8Array(V.veri); const C16 = new Int16Array(cik.buffer); const C8 = new Int8Array(cik.buffer); const g16 = new Int16Array(V.veri.buffer, 0, K * 12); const g8 = new Int8Array(V.veri.buffer);
  const kb = new Uint8Array(K * 4); const ka = new Float32Array(K * 4); const P0 = new Float32Array(K * 3); const N0 = new Float32Array(K * 3); const P = new Float32Array(K * 3);
  for (let i = 0; i < K; i++) for (let e = 0; e < 4; e++) { kb[i * 4 + e] = V.veri[i * 24 + 16 + e]; ka[i * 4 + e] = V.veri[i * 24 + 20 + e] / 255; if (e < 3) { P0[i * 3 + e] = g16[i * 12 + e] / 1e4; N0[i * 3 + e] = g8[i * 24 + 8 + e] / 127; } cik[i * 24 + 16 + e] = 0; cik[i * 24 + 20 + e] = e ? 0 : 255; } // beden burada bükülür, ekran kartına hazır gider
  const no = Object.fromEntries(V.kemik.map((k, i) => [k, i])); const fark = V.eklem.map((p, i) => (V.ust[i] < 0 ? p : p.map((v, e) => v - V.eklem[V.ust[i]][e]))); const M = new Float32Array(N * 12); const Q = Array.from({ length: N }, () => [0, 0, 0, 1]); const Y = Array.from({ length: N }, () => [0, 0, 0]);
  let simdi = { ad: 'sakin', t: 1.2 }; let once = null; let gec = 1; let sirada = 0; let kirp = 2; let ag = {}; let gul = 0.3; let duy = 0; let bakX = 0; let bakY = 0;
  /** Bir hareketin o anki duruşu, a ağırlığıyla hedefe eklenir. */
  const ekle = (h, H, a) => { const f = kis(h.t * FPS, 0, H.n - 1.001); const i = Math.floor(f); const w = f - i; for (const [k, p] of [[i, (1 - w) * a], [i + 1, w * a]]) { const o = k * EN; for (let j = 0; j < 3; j++) T[j] += (H.q[o + j] / 1e4) * p; for (let b = 0; b < N; b++) { const s = o + 3 + b * 4; const d = 3 + b * 4; let c = 0; for (let e = 0; e < 4; e++) c += T[d + e] * H.q[s + e]; const y = c < 0 ? -p / 32767 : p / 32767; for (let e = 0; e < 4; e++) T[d + e] += H.q[s + e] * y; } } }; const T = new Float64Array(EN);
  /** Sevinçte hareketler canlıdır; üzüntüde eller iner, yalnız arada bir anlatır. */
  const sec = (konusuyor, duygu) => (!konusuyor ? susarken[sirada++ % susarken.length] : duygu < 0 ? ['anlat', 'sakin'][sirada++ % 2] : duygu > 0 ? ['vurgu', 'anlat'][sirada++ % 2] : ['anlat', 'vurgu'][sirada++ % 2]);
  function kare(t, dt, { konus = '', hz = 0, goz = null, duygu = 0 }) {
    const konusuyor = !!konus && hz < konus.length * HARF_SN; duy += (duygu - duy) * (dt ? 1 - Math.exp(-dt * 2.4) : 1); const sev = Math.max(0, duy); const uz_ = Math.max(0, -duy); const hizi = dt * (1 + sev * 0.12 - uz_ * 0.3); simdi.t += hizi; if (once) once.t += hizi; gec = Math.min(1, gec + dt / GECIS); const bitti = simdi.t > V.hareket[simdi.ad].n / FPS - GECIS - 0.2;
    if (gec >= 1 && (bitti || (konusuyor && duygu >= 0 && simdi.ad === 'sakin'))) { once = simdi; simdi = { ad: sec(konusuyor, duygu), t: 0.6 }; gec = 0; }
    T.fill(0); const a = yum(gec); if (once && a < 1) ekle(once, V.hareket[once.ad], 1 - a); ekle(simdi, V.hareket[simdi.ad], a);
    // başı çoğunlukla kamerada kalır: kayıttaki savrulma azaltılır, kalanını gözler tamamlar
    const oz = [no.Neck, no.Head]; let G = [0, 0, 0, 1]; for (let b = 0; b < N; b++) { const d = 3 + b * 4; let q = [T[d], T[d + 1], T[d + 2], T[d + 3]]; const u = Math.hypot(...q) || 1; q = q.map((x) => x / u); const p = V.ust[b]; if (b === no.Spine1) q = carp([], q, eksen(0, Math.sin(t * 1.55) * 0.008)); // nefes
      carp(Q[b], p < 0 ? [0, 0, 0, 1] : Q[p], q); const f = p < 0 ? [T[0], T[1], T[2]] : don(Q[p], fark[b]); for (let e = 0; e < 3; e++) Y[b][e] = p < 0 ? f[e] : Y[p][e] + f[e];
      if (goz && oz.includes(b)) { const y = don(Q[b], [0, 0, 1]); const h = goz.map((v, e) => v - Y[b][e] - (e === 1 ? 0.1 : 0)); const sapY = kis(Math.atan2(h[0], h[2]) - Math.atan2(y[0], y[2]), -0.9, 0.9); const uz = Math.hypot(h[0], h[2]); const sapX = kis(Math.atan2(y[1], Math.hypot(y[0], y[2])) - Math.atan2(h[1], uz), -0.5, 0.5); const k = b === no.Neck ? 0.4 : 0.72; const duz = carp([], eksen(1, sapY * k), Q[b]); const yan = don([0, Math.sin(Math.atan2(y[0], y[2]) / 2), 0, Math.cos(Math.atan2(y[0], y[2]) / 2)], [1, 0, 0]); const eg = sapX * k + (b === no.Head ? uz_ * 0.13 - sev * (0.03 + Math.sin(t * 2.3) * 0.02) : 0); const s2 = Math.sin(eg / 2); carp(G, [yan[0] * s2, 0, yan[2] * s2, Math.cos(eg / 2)], duz); Q[b] = G; G = [0, 0, 0, 1]; if (b === no.Head) { bakX = sapY * (1 - k); bakY = sapX * (1 - k) - uz_ * 0.1; } } }
    for (let b = 0; b < N; b++) { const [x, y, z, w] = Q[b]; const o = b * 12; M[o] = 1 - 2 * (y * y + z * z); M[o + 1] = 2 * (x * y + z * w); M[o + 2] = 2 * (x * z - y * w); M[o + 3] = 2 * (x * y - z * w); M[o + 4] = 1 - 2 * (x * x + z * z); M[o + 5] = 2 * (y * z + x * w); M[o + 6] = 2 * (x * z + y * w); M[o + 7] = 2 * (y * z - x * w); M[o + 8] = 1 - 2 * (x * x + y * y); const e = don(Q[b], V.eklem[b]); for (let j = 0; j < 3; j++) M[o + 9 + j] = Y[b][j] - e[j]; }
    // yüz: ağız, göz kırpma, bakış, gülümseme
    kirp -= dt; if (kirp < -0.17) kirp = 1.8 + ((Math.sin(t * 91.7) + 1) / 2) * 3.2; const y = konusuyor ? agiz(konus, hz) : {}; const yak = dt ? 1 - Math.exp(-dt * 32) : 1; for (const k of new Set([...Object.keys(ag), ...Object.keys(y)])) { ag[k] = (ag[k] ?? 0) + ((y[k] ?? 0) - (ag[k] ?? 0)) * yak; if (ag[k] < 0.004) delete ag[k]; }
    gul += ((konusuyor ? 0.22 + sev * 0.5 - uz_ * 0.62 : 0.62 + sev * 0.38 - uz_ * 1.1) - gul) * (dt ? 1 - Math.exp(-dt * 3) : 1); const kas = konusuyor ? Math.max(0, Math.sin(t * 1.3) * Math.sin(t * 0.47)) * 0.6 : 0.1; const yuz = { ...ag, gul, yanak: Math.max(0, gul) * 0.5 + sev * 0.2, kirp: Math.max(kirp < 0 ? Math.sin((-kirp / 0.17) * Math.PI) : 0, uz_ * 0.16, sev * 0.1), kasIc: Math.min(1, kas * (1 - uz_ * 0.5) + uz_ * 0.85 + sev * 0.2), kasDis: kas * (1 - uz_) + sev * 0.35, sol: Math.max(0, bakX) * 1.6, sag: Math.max(0, -bakX) * 1.6, asagi: Math.max(0, bakY) * 1.6, yukari: Math.max(0, -bakY) * 1.6 };
    P.set(P0); for (const [ad, gu] of Object.entries(yuz)) { const m = V.mimik[ad]; if (!m || Math.abs(gu) < 0.004) continue; const s = Math.max(-0.5, Math.min(1, gu)); // eksi gülümseme: dudak uçları iner
      for (let k = 0; k < m.i.length; k++) { const o = m.i[k] * 3; P[o] += m.d[k * 3] * s; P[o + 1] += m.d[k * 3 + 1] * s; P[o + 2] += m.d[k * 3 + 2] * s; } }
    for (let i = 0; i < K; i++) { const o = i * 3; const px = P[o]; const py = P[o + 1]; const pz = P[o + 2]; const nx = N0[o]; const ny = N0[o + 1]; const nz = N0[o + 2]; let X = 0; let Yy = 0; let Z = 0; let A = 0; let B = 0; let D = 0; for (let e = 0; e < 4; e++) { const w = ka[i * 4 + e]; if (!w) break; const m = kb[i * 4 + e] * 12; X += (M[m] * px + M[m + 3] * py + M[m + 6] * pz + M[m + 9]) * w; Yy += (M[m + 1] * px + M[m + 4] * py + M[m + 7] * pz + M[m + 10]) * w; Z += (M[m + 2] * px + M[m + 5] * py + M[m + 8] * pz + M[m + 11]) * w; A += (M[m] * nx + M[m + 3] * ny + M[m + 6] * nz) * w; B += (M[m + 1] * nx + M[m + 4] * ny + M[m + 7] * nz) * w; D += (M[m + 2] * nx + M[m + 5] * ny + M[m + 8] * nz) * w; }
      const c = i * 12; C16[c] = X * 1e4; C16[c + 1] = Yy * 1e4; C16[c + 2] = Z * 1e4; const d = i * 24 + 8; C8[d] = A * 127; C8[d + 1] = B * 127; C8[d + 2] = D * 127; }
    return cik;
  }
  return { kare, sifirla() { ag = {}; duy = 0; kirp = 2; simdi = { ad: 'sakin', t: 1.2 }; once = null; gec = 1; } };
}
