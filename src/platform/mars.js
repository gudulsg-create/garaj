// Garaj marşı, Re majör. Her satır iki vuruş; perdeler MIDI numarası.
// Zadok'taki gibi kırık akorlar üstünde ağır ağır değişen armoni.
// Kontrbas, ardından yaylıların aşağıdan yukarıya dört perdesi.
const acilis = [
  [38, 57, 62, 66, 69],
  [38, 54, 57, 62, 66],
  [42, 57, 62, 66, 69],
  [43, 55, 59, 62, 71],
  [40, 55, 59, 64, 67],
  [45, 55, 61, 64, 69],
  [42, 57, 62, 66, 74],
  [47, 59, 62, 66, 71],
  [43, 59, 62, 67, 74],
  [40, 59, 64, 67, 76],
  [45, 57, 62, 66, 74],
  [45, 57, 61, 67, 76],
];
// Koro: bas, tenor, alto, ardından soprano için [perde, vuruş].
const seslenis = [
  [38, 57, 66, [74, 2]],
  [47, 55, 67, [74, 2]],
  [43, 59, 64, [76, 2]],
  [45, 57, 64, [73, 2]],
];
const nakarat = [
  [38, 57, 62, [78, 1.5], [74, 0.5]],
  [43, 55, 62, [83, 2]],
  [47, 54, 62, [81, 1], [78, 0.5], [76, 0.5]],
  [42, 57, 62, [74, 2]],
  [43, 59, 62, [79, 1.5], [76, 0.5]],
  [40, 55, 64, [83, 1], [81, 0.5], [79, 0.5]],
  [45, 55, 61, [76, 2]],
  [38, 57, 62, [78, 2]],
];
const bitis = [
  [43, 55, 62, [83, 1.5], [79, 0.5]],
  [45, 55, 61, [81, 1], [76, 1]],
  [38, 57, 66, [74, 2]],
];

function beste(giris, koro, vurus, parlak = false) {
  const partiler = { bas: [], tenor: [], alto: [], soprano: [], yay: [], bakir: [], bakir2: [], davul: [], kontrbas: [] };
  const { bas, tenor, alto, soprano, yay, bakir, bakir2, davul, kontrbas } = partiler;
  function tremolo(p) {
    for (let j = 0; j < 8; j++) davul.push([p, 0.25, 0.18 + j * 0.095]);
  }
  giris.forEach(([b, t, a, u, v], i) => {
    const x = (i + 1) / giris.length;
    const guc = 0.18 + 0.82 * x ** 2;
    for (const parti of [bas, tenor, alto, soprano, bakir]) parti.push([null, 2, 0]);
    kontrbas.push([b, 2, guc]);
    bakir2.push([x > 0.65 ? t : null, 2, guc * 0.5]);
    const kirik = i % 2 ? [t, u, a, v, u, a, u, v] : [t, a, u, v, a, u, v, u];
    kirik.forEach((p, j) => yay.push([p, 0.25, guc * (j % 4 ? 0.78 : 1)]));
    if (x === 1) tremolo(45);
    else davul.push([x > 0.7 ? b : null, 2, guc * 0.45]);
  });
  koro.forEach(([b, t, a, ...ezgi], i) => {
    const son = i === koro.length - 1;
    const n = son ? 4 : 2;
    const vurgu = son || !i ? 1.15 : i % 2 ? 0.92 : 1;
    bas.push([b < 43 ? b + 12 : b, n, vurgu]);
    kontrbas.push([b, n, vurgu]);
    tenor.push([t, n, vurgu]);
    alto.push([a, n, vurgu]);
    bakir2.push([t, n, vurgu * (parlak ? 0.94 : 0.7)]);
    for (const [p, sn] of ezgi) {
      soprano.push([p, son ? n : sn, vurgu]);
      bakir.push([p - 12, son ? n : sn, vurgu * (parlak ? 1 : 0.8)]);
    }
    if (son) yay.push([ezgi[0][0], n, 0.88]);
    else for (const p of [t, a, t + 12, a]) yay.push([p, 0.5, 0.65 * vurgu]);
    if (i === koro.length - 2) tremolo(45);
    else if (son || i % 2) davul.push([b, n, vurgu]);
    else davul.push([b, 1.5, vurgu], [b, 0.5, 0.48]);
  });
  const toplam = (giris.length + koro.length) * 2 + 2;
  return { vurus, toplam, sure: toplam * vurus + 1.4, partiler };
}
export const MARS = {
  tam: beste(acilis, [...seslenis, ...nakarat, ...bitis], 0.55),
  mac: beste(acilis.slice(-2), [seslenis[0], seslenis[3], ...nakarat], 0.5),
  giris: beste([], [seslenis[0], ...bitis.slice(-2)], 0.43, true),
  zafer: beste([], nakarat, 0.47, true),
};

export function marsKur(ctx, hedef, { bas = ctx.currentTime, bicim = 'tam' } = {}) {
  const { sure, vurus, partiler } = MARS[bicim];
  let tohum = 713;
  const rast = () => ((tohum = Math.imul(tohum, 1664525) + 1013904223 >>> 0) / 4294967296);
  const kaynaklar = new Set();
  const ortak = [];
  const son = bas + sure;
  let durdu = false;
  function bagla(dugum, yol, liste = ortak) {
    liste.push(dugum);
    dugum.connect(yol);
    return dugum;
  }
  function kazanc(yol, deger, liste) {
    const g = bagla(ctx.createGain(), yol, liste);
    g.gain.value = deger;
    return g;
  }
  function suz(yol, tip, hz, q, liste) {
    const f = bagla(ctx.createBiquadFilter(), yol, liste);
    f.type = tip;
    f.frequency.value = hz;
    f.Q.value = q;
    return f;
  }
  function cal(o, yol, an, bit, temizle) {
    kaynaklar.add(o);
    o.connect(yol);
    o.onended = () => {
      o.disconnect();
      kaynaklar.delete(o);
      temizle?.();
      if (!kaynaklar.size) ortak.forEach((x) => x.disconnect());
    };
    o.start(an);
    o.stop(bit);
  }
  const cikis = kazanc(hedef, 1);
  cikis.gain.setValueAtTime(1, son - 1);
  cikis.gain.linearRampToValueAtTime(0, son);
  const sinir = bagla(ctx.createWaveShaper(), cikis);
  sinir.curve = Float32Array.from({ length: 2049 }, (_, i) => 0.89 * Math.tanh(1.65 * (i / 1024 - 1)));
  const baski = bagla(ctx.createDynamicsCompressor(), sinir);
  baski.threshold.value = -17;
  baski.ratio.value = 4;
  baski.knee.value = 10;
  baski.attack.value = 0.005;
  baski.release.value = 0.23;
  const salon = bagla(ctx.createConvolver(), kazanc(baski, 0.52));
  const tampon = (n, sn) => ctx.createBuffer(n, Math.ceil(ctx.sampleRate * sn), ctx.sampleRate);
  const yanki = tampon(2, 2.2);
  for (let k = 0; k < 2; k++) {
    const d = yanki.getChannelData(k);
    for (let i = 0; i < d.length; i++) {
      const t = i / ctx.sampleRate;
      d[i] = t < 0.025 ? 0 : (rast() * 2 - 1) * Math.exp(-2.85 * t);
    }
  }
  salon.buffer = yanki;
  const karisim = kazanc(baski, 0.78);
  karisim.connect(salon);
  const yay = suz(karisim, 'lowpass', 2450, -3);
  const pes = suz(karisim, 'lowpass', 580, -3);
  // Alt seslerde yuvarlak bir "o", üst seslerde açık bir "a".
  // Temel sesi koru, sesli harfin üç rezonansını paralel ekle.
  function sesli(formantlar) {
    const giris = kazanc(kazanc(karisim, 0.19), 1);
    for (const [hz, q, guc] of formantlar) {
      giris.connect(suz(kazanc(karisim, guc), 'bandpass', hz, q));
    }
    return giris;
  }
  const alt = sesli([[510, 4, 1.65], [900, 6, 1.05], [2460, 9, 0.32]]);
  const ust = sesli([[810, 4, 1.45], [1260, 6, 0.98], [2850, 8, 0.38]]);
  const deri = tampon(1, 0.09);
  const d = deri.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (rast() * 2 - 1) * Math.exp(-55 * i / ctx.sampleRate);
  const tokmak = suz(karisim, 'lowpass', 1700, -2);
  function titresim(hz) {
    const o = ctx.createOscillator();
    o.frequency.value = hz;
    const g = ctx.createGain();
    ortak.push(g);
    g.gain.value = 8;
    cal(o, g, bas, son);
    return g;
  }
  const vibrato = [titresim(4.65), titresim(5.13), titresim(5.42)];
  function nota(ad, p, an, sn, guc) {
    const davul = ad === 'davul';
    const bakir = ad === 'bakir' || ad === 'bakir2';
    const insan = ['bas', 'tenor', 'alto', 'soprano'].includes(ad);
    const hz = 440 * 2 ** ((p - 69) / 12);
    const liste = [];
    const bit = an + (davul ? Math.min(0.86, sn + 0.32) : sn + (insan ? 0.18 : 0.09));
    let yol = ad === 'kontrbas' ? pes : davul ? karisim : yay;
    if (insan) yol = ad === 'bas' || ad === 'tenor' ? alt : ust;
    if (bakir) {
      yol = suz(karisim, 'lowpass', hz, -2, liste);
      yol.frequency.setValueAtTime(hz * 1.6, an);
      yol.frequency.exponentialRampToValueAtTime(Math.min(2350, hz * 6), an + 0.085);
      yol.frequency.linearRampToValueAtTime(hz * 2.4, bit);
    }
    const g = kazanc(yol, 0, liste);
    const atak = davul ? 0.006 : insan ? Math.min(0.115, sn * 0.33) : bakir ? 0.045 : Math.min(0.09, sn * 0.45);
    const ses = guc * (davul ? 0.32 : insan ? (ad === 'soprano' ? 0.107 : 0.084) : bakir ? 0.074 : 0.097);
    g.gain.setValueAtTime(0, an);
    g.gain.linearRampToValueAtTime(ses, an + atak);
    if (!davul) {
      g.gain.linearRampToValueAtTime(ses * (bakir ? 0.64 : 0.86), an + sn * 0.88);
      g.gain.linearRampToValueAtTime(ses * 0.42, an + sn);
    }
    g.gain.exponentialRampToValueAtTime(0.0001, bit);
    if (davul) {
      const vurus = ctx.createBufferSource();
      vurus.buffer = deri;
      cal(vurus, kazanc(tokmak, guc * 0.18, liste), an, an + 0.09);
    }
    const kat = insan ? [-7, 7] : davul || ad === 'kontrbas' ? [0] : [-4, 4];
    let kalan = kat.length;
    kat.forEach((akort, i) => {
      const o = ctx.createOscillator();
      o.type = davul ? 'sine' : bakir && i ? 'triangle' : 'sawtooth';
      o.frequency.setValueAtTime(hz * (davul ? 1.32 : 1), an);
      if (davul) o.frequency.exponentialRampToValueAtTime(hz, an + 0.085);
      o.detune.value = akort + (rast() - 0.5) * 3;
      const dalga = vibrato[(p + i) % vibrato.length];
      if (insan) dalga.connect(o.detune);
      cal(o, g, an + i * (insan ? 0.013 : 0.004), bit, () => {
        if (insan) dalga.disconnect(o.detune);
        if (!--kalan) liste.forEach((x) => x.disconnect());
      });
    });
  }
  for (const [ad, notalar] of Object.entries(partiler)) {
    let t = 0;
    for (const [p, n, guc] of notalar) {
      if (p !== null) nota(ad, p, bas + t * vurus, n * vurus, guc);
      t += n;
    }
  }
  return { sure, durdur() {
    if (durdu) return;
    durdu = true;
    const t = ctx.currentTime;
    cikis.gain.cancelScheduledValues(t);
    cikis.gain.setValueAtTime(cikis.gain.value, t);
    cikis.gain.linearRampToValueAtTime(0, t + 0.12);
    for (const o of kaynaklar) o.stop(Math.min(son, t + 0.13));
  } };
}
