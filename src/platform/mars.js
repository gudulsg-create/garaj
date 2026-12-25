// Gecenin Kupası: Garaj'ın kendi marşı. İki vuruşluk satırlar: bas, tenor, alto, sonra ezginin notaları [perde (MIDI), vuruş].
// Fanfar (acilis), koronun girişi (soz), herkesin birlikte söylediği bölüm (nakarat), kapanış (bitis).
const acilis = [
  [36, 51, 55, [67, 1], [72, 1]],
  [36, 51, 55, [75, 1.5], [74, 0.5]],
  [44, 51, 60, [72, 1], [75, 1]],
  [38, 50, 58, [77, 2]],
];
const soz = [
  [36, 51, 60, [67, 1.5], [72, 0.5]],
  [39, 55, 60, [75, 1], [74, 1]],
  [44, 51, 60, [72, 1.5], [70, 0.5]],
  [41, 53, 60, [68, 1], [72, 1]],
  [43, 58, 63, [70, 1.5], [75, 0.5]],
  [38, 58, 65, [74, 1], [70, 1]],
  [41, 56, 65, [72, 1], [75, 1]],
  [38, 53, 58, [77, 2]],
];
const nakarat = [
  [39, 51, 58, [79, 1.5], [75, 0.5]],
  [43, 51, 58, [82, 2]],
  [44, 51, 60, [80, 1], [79, 1]],
  [41, 56, 60, [77, 1], [80, 1]],
  [46, 58, 62, [77, 1.5], [79, 0.5]],
  [38, 58, 62, [77, 1], [74, 1]],
  [36, 60, 67, [75, 2]],
  [43, 58, 67, [74, 1], [70, 1]],
  [44, 56, 63, [72, 1], [75, 1]],
  [37, 56, 61, [77, 1], [80, 1]],
];
const bitis = [
  [44, 51, 60, [80, 1], [75, 1]],
  [41, 56, 60, [77, 1], [80, 1]],
  [46, 53, 62, [79, 1.5], [77, 0.5]],
  [34, 53, 62, [82, 2]],
  [39, 51, 58, [79, 2]],
];

function beste(bolumler, vurus) {
  const partiler = { bas: [], tenor: [], alto: [], soprano: [], yay: [], bakir: [], bakir2: [], davul: [], trampet: [], can: [] };
  const satirlar = bolumler.flatMap(([ad, dizi]) => dizi.map((r) => [ad, r]));
  satirlar.forEach(([ad, [b, t, a, ...ezgi]], i) => {
    const son = i === satirlar.length - 1; const n = son ? 4 : 2; const tek = i % 2;
    const fanfar = ad === 'acilis'; const sakin = ad === 'soz'; const doruk = !fanfar && !sakin;
    const vurgu = son ? 1.15 : (sakin ? 0.8 : 1) * (tek ? 0.92 : 1);
    const notalar = son ? [[ezgi[0][0], n]] : ezgi;
    partiler.bas.push([b, n, vurgu]);
    partiler.tenor.push([fanfar ? null : t, n, sakin ? 0.7 : 0.9]);
    partiler.alto.push([fanfar ? null : a, n, sakin ? 0.72 : 0.92]);
    for (const [k, sn] of notalar) {
      partiler.soprano.push([fanfar ? null : k, sn, vurgu]);
      partiler.bakir.push([fanfar || doruk ? k - (fanfar ? 0 : 12) : null, sn, fanfar ? 1.1 : 0.95]);
      partiler.can.push([doruk ? Math.min(88, k + 12) : null, sn, son ? 1 : 0.6]);
    }
    partiler.bakir2.push([sakin ? null : a, n, fanfar ? 0.75 : 0.7]);
    if (son) partiler.yay.push([notalar[0][0] - 12, n, 1]);
    else for (const k of tek ? [a, t, a, t + 12] : [t, a, t + 12, a]) partiler.yay.push([k, 0.5, sakin ? 0.6 : 0.72]);
    // timpani: yürüyüş; bölüm sonlarında kabaran tremolo
    const timpani = b > 41 ? b - 12 : b; const kabar = !son && satirlar[i + 1][0] !== ad;
    if (kabar) for (let j = 0; j < 8; j++) partiler.davul.push([timpani, 0.25, 0.35 + j * 0.09]);
    else if (doruk && !son) partiler.davul.push([timpani, 1.5, vurgu], [timpani, 0.5, 0.6]);
    else partiler.davul.push([sakin && tek ? null : timpani, n, sakin ? 0.55 : 1.1]);
    if (son) partiler.trampet.push([60, n, 1.1]);
    else for (const [g, sn] of sakin ? [[0, 2]] : kabar ? Array.from({ length: 8 }, (_, j) => [0.3 + j * 0.09, 0.25]) : [[1, 0.5], [0.4, 0.25], [0.4, 0.25], [0.8, 0.5], [0.5, 0.5]]) partiler.trampet.push([g ? 60 : null, sn, g]);
  });
  const toplam = satirlar.length * 2 + 2;
  return { vurus, toplam, sure: toplam * vurus + 1.4, partiler };
}
export const MARS = {
  tam: beste([['acilis', acilis], ['soz', soz], ['nakarat', nakarat], ['bitis', bitis]], 0.55),
  mac: beste([['nakarat', nakarat.slice(0, 6)], ['bitis', bitis]], 0.54),
  giris: beste([['bitis', bitis.slice(-2)]], 0.45),
  zafer: beste([['nakarat', nakarat.slice(0, 2)], ['bitis', bitis]], 0.5),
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
  sinir.curve = Float32Array.from({ length: 2049 }, (_, i) => 0.92 * Math.tanh(1.25 * (i / 1024 - 1)));
  const baski = bagla(ctx.createDynamicsCompressor(), sinir);
  baski.threshold.value = -17;
  baski.ratio.value = 4;
  baski.knee.value = 10;
  baski.attack.value = 0.005;
  baski.release.value = 0.23;
  const salon = bagla(ctx.createConvolver(), kazanc(baski, 0.42));
  const tampon = (n, sn) => ctx.createBuffer(n, Math.ceil(ctx.sampleRate * sn), ctx.sampleRate);
  const yanki = tampon(2, 2.2);
  for (let k = 0; k < 2; k++) {
    const d = yanki.getChannelData(k);
    for (let i = 0; i < d.length; i++) {
      const t = i / ctx.sampleRate;
      d[i] = t < 0.025 ? 0 : (rast() * 2 - 1) * Math.exp(-3.15 * t);
    }
  }
  salon.buffer = yanki;
  const karisim = kazanc(baski, 0.78);
  karisim.connect(salon);
  const yay = suz(karisim, 'lowpass', 1850, 0.55);
  const koro = kazanc(karisim, 0.15);
  for (const [hz, q, guc] of [[780, 5, 1.6], [1180, 7, 1], [2650, 10, 0.36]]) {
    koro.connect(suz(kazanc(karisim, guc / 0.15), 'bandpass', hz, q));
  }
  const deri = tampon(1, 0.065);
  const d = deri.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (rast() * 2 - 1) * Math.exp(-80 * i / ctx.sampleRate);
  const tel = tampon(1, 0.12); const td = tel.getChannelData(0); for (let i = 0; i < td.length; i++) td[i] = (rast() * 2 - 1) * Math.exp(-34 * i / ctx.sampleRate);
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
    if (ad === 'trampet') { // telli davul: kısa hışırtı
      const liste = []; const g = kazanc(suz(karisim, 'highpass', 1400, 0.7, liste), 0, liste); const bit = an + 0.12;
      g.gain.setValueAtTime(0.11 * guc, an); g.gain.exponentialRampToValueAtTime(0.0001, bit);
      const o = ctx.createBufferSource(); o.buffer = tel; cal(o, g, an, bit, () => liste.forEach((x) => x.disconnect())); return;
    }
    if (ad === 'can') { // çan: tek sinüs, uzun sönüş
      const liste = []; const g = kazanc(karisim, 0, liste); const bit = Math.min(son, an + Math.min(1.1, sn + 0.5));
      g.gain.setValueAtTime(0, an); g.gain.linearRampToValueAtTime(0.03 * guc, an + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, bit);
      const o = ctx.createOscillator(); o.frequency.setValueAtTime(440 * 2 ** ((p - 69) / 12), an); cal(o, g, an, bit, () => liste.forEach((x) => x.disconnect())); return;
    }
    const davul = ad === 'davul';
    const bakir = ad === 'bakir' || ad === 'bakir2';
    const insan = !davul && !bakir && ad !== 'yay' && ad !== 'bas';
    const hz = 440 * 2 ** ((p - 69) / 12);
    const liste = [];
    const bit = an + (davul ? 0.76 : sn + (insan ? 0.16 : 0.065));
    let yol = insan ? koro : davul ? karisim : yay;
    if (bakir) {
      yol = suz(karisim, 'lowpass', hz, 0.8, liste);
      yol.frequency.setValueAtTime(hz, an);
      yol.frequency.exponentialRampToValueAtTime(hz * 4.6, an + 0.095);
      yol.frequency.linearRampToValueAtTime(hz * 2, bit);
    }
    const g = kazanc(yol, 0, liste);
    const atak = davul ? 0.006 : insan ? Math.min(0.17, sn * 0.34) : bakir ? 0.05 : 0.08;
    const ses = guc * (davul ? 0.42 : insan ? (ad === 'soprano' ? 0.085 : 0.065) : bakir ? 0.092 : 0.074);
    g.gain.setValueAtTime(0, an);
    g.gain.linearRampToValueAtTime(ses, an + atak);
    if (!davul) g.gain.linearRampToValueAtTime(ses * 0.74, an + sn * 0.88);
    g.gain.exponentialRampToValueAtTime(0.0001, bit);
    if (davul) {
      const tokmak = ctx.createBufferSource();
      tokmak.buffer = deri;
      cal(tokmak, kazanc(g, 0.29, liste), an, an + 0.065);
    }
    const kat = insan ? [-9, 0, 9] : davul ? [0] : [-5, 5];
    let kalan = kat.length;
    kat.forEach((akort, i) => {
      const o = ctx.createOscillator();
      o.type = davul ? 'sine' : bakir && i ? 'triangle' : 'sawtooth';
      o.frequency.setValueAtTime(hz * (davul ? 1.52 : 1), an);
      if (davul) o.frequency.exponentialRampToValueAtTime(hz, an + 0.12);
      o.detune.value = akort + (rast() - 0.5) * 3;
      if (insan) vibrato[i].connect(o.detune);
      cal(o, g, an + i * 0.004, bit, () => {
        if (insan) vibrato[i].disconnect(o.detune);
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
