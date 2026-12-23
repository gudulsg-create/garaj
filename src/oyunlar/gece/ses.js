// Garaj — Gece Postası sesleri: hepsi tarayıcıda üretilir, dosya yoktur.
const AD = 'garaj-gece-ses';
export function sesKur() {
  let acik = true; try { acik = localStorage.getItem(AD) !== '0'; } catch { /* yok say */ } let a = null; let ana = null; let m1 = null; let m2 = null; let kisik = null; let suzgec = null;
  const baslat = () => {
    if (a) { a.resume?.().catch(() => {}); return; } const S = window.AudioContext ?? window.webkitAudioContext; if (!S) return; try { a = new S(); } catch { return; }
    ana = a.createGain(); ana.gain.value = acik ? 0.5 : 0; ana.connect(a.destination); kisik = a.createGain(); kisik.gain.value = 0; suzgec = a.createBiquadFilter(); suzgec.type = 'lowpass'; suzgec.frequency.value = 420; m1 = a.createOscillator(); m1.type = 'sawtooth'; m1.frequency.value = 52; m2 = a.createOscillator(); m2.type = 'triangle'; m2.frequency.value = 78; m1.connect(suzgec); m2.connect(suzgec); suzgec.connect(kisik); kisik.connect(ana); m1.start(); m2.start();
  };
  const nota = (f, bas, sure, guc, tip = 'triangle', son = f) => { const t = a.currentTime + bas; const o = a.createOscillator(); const g = a.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, son), t + sure); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(g); g.connect(ana); o.start(t); o.stop(t + sure + 0.02); };
  const hisir = (sure, guc, f) => { const n = Math.floor(a.sampleRate * sure); const b = a.createBuffer(1, n, a.sampleRate); const v = b.getChannelData(0); for (let i = 0; i < n; i++) v[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const k = a.createBufferSource(); k.buffer = b; const s = a.createBiquadFilter(); s.type = 'lowpass'; s.frequency.value = f; const g = a.createGain(); g.gain.value = guc; k.connect(s); s.connect(g); g.connect(ana); k.start(); };
  const CAL = {
    kos: () => hisir(0.5, 0.1, 500), kalk: () => nota(196, 0, 0.45, 0.12, 'sine', 392), koli: () => { nota(784, 0, 0.16, 0.16); nota(1175, 0.07, 0.24, 0.14); }, in: () => { hisir(0.22, 0.3, 1500); nota(294, 0.12, 0.3, 0.12); },
    kusursuz: () => { hisir(0.15, 0.16, 1200); [392, 494, 587, 784].forEach((f, i) => nota(f, 0.08 + i * 0.085, 0.42, 0.14)); }, kaza: () => { hisir(1.1, 0.75, 700); nota(150, 0, 0.8, 0.35, 'sawtooth', 32); },
  };
  return {
    baslat, acik: () => acik, cal: (k) => { if (a && acik) CAL[k]?.(); }, degistir() { acik = !acik; try { localStorage.setItem(AD, acik ? '1' : '0'); } catch { /* yok say */ } baslat(); if (ana) ana.gain.setTargetAtTime(acik ? 0.5 : 0, a.currentTime, 0.05); },
    motor(guc, v) { if (!a) return; const t = a.currentTime; kisik.gain.setTargetAtTime(guc * 0.11, t, 0.12); m1.frequency.setTargetAtTime(40 + guc * 26 + v * 0.35, t, 0.15); m2.frequency.setTargetAtTime((40 + guc * 26 + v * 0.35) * 1.51, t, 0.15); suzgec.frequency.setTargetAtTime(260 + guc * 420, t, 0.15); },
    kapat() { a?.close().catch(() => {}); a = null; },
  };
}
