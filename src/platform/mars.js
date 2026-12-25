// Gece Tribünü. İki vuruşluk satırlar: bas, tenor, alto, soprano (MIDI).
// İkinci ezgi notası varsa noktalı ritimle son yarım vuruşa düşer.
const acilis = [
  [38,53,57,62], [41,53,57,64,65], [43,50,58,67], [45,52,61,69],
];
const cevap = [
  [46,50,62,65,67], [45,53,60,69], [43,50,58,70,69], [41,57,60,69],
  [40,55,60,67,65], [38,53,57,65], [40,55,58,64,62], [45,52,61,69],
];
const cagri = [
  [38,53,62,69,65], [36,52,64,72], [34,53,62,74,72], [41,57,60,69],
  [43,55,58,70,67], [46,50,62,65,67], [45,52,61,69], [43,52,61,76,73],
];
const bitis = [
  [41,57,62,74,69], [43,55,58,70,72], [45,52,61,76,73], [38,54,57,74],
];
function beste(dizi, gir, doruk, vurus = 0.6) {
  const partiler = { bas: [], tenor: [], alto: [], soprano: [], yay: [], bakir: [], davul: [] };
  dizi.forEach(([b, t, a, s, ek], i) => {
    const son = i === dizi.length - 1;
    const n = son ? 4 : 2;
    const kisa = ek ? 1.5 : n;
    const vurgu = son ? 1.12 : i % 2 ? 0.86 : 1;
    partiler.bas.push([b, n, vurgu]);
    partiler.tenor.push([i >= gir ? t : null, n, 0.79]);
    partiler.alto.push([i >= gir ? a : null, n, 0.85]);
    partiler.soprano.push([i >= gir ? s : null, kisa, vurgu]);
    if (ek) partiler.soprano.push([i >= gir ? ek : null, 0.5, 0.86]);
    if (son) partiler.yay.push([s - 12, n, 1]);
    else for (const p of i % 2 ? [a, t, s, a] : [t, a, s, a]) partiler.yay.push([p, 0.5, i < gir ? 0.85 : 0.54]);
    if (i < doruk) {
      partiler.bakir.push([null, n, 0]);
      partiler.davul.push([null, n, 0]);
    } else {
      partiler.bakir.push([s, kisa, vurgu]);
      if (ek) partiler.bakir.push([ek, 0.5, 0.78]);
      if (i === dizi.length - 2) {
        for (let j = 0; j < 8; j++) partiler.davul.push([33, 0.25, 0.32 + j * 0.08]);
      } else partiler.davul.push([b > 41 ? b - 12 : b, n, vurgu]);
    }
  });
  const toplam = dizi.length * 2 + 2;
  return { vurus, toplam, sure: toplam * vurus + 1.4, partiler };
}
export const MARS = {
  tam: beste([...acilis, ...cevap, ...cagri, ...bitis], 4, 12),
  mac: beste([...cagri.slice(0, 6), ...bitis], 0, 0),
  giris: beste(bitis.slice(-2), 1, 0, 0.48),
  zafer: beste([cagri[0], ...bitis], 0, 0),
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
    const bakir = ad === 'bakir';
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
