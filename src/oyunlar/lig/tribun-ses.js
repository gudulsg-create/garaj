// Garaj Ligi — maçın tribün sesi: gerçek seyirci kayıtları (mac/ses-*.mp3, CC0). Uğultu hep sürer; atakta, golde ve destek alan tribünde yükselir. Spiker konuşurken kısılır.
const GUR = 2; // döngü kayıtlarının kazancı
const STAT = [0, 0.55, 0.78, 1, 1]; // stadın kat sayısına göre ses
const DONGU = ['ugultu', 'cosku', 'davul']; const TEK = ['gol', 'ooo', 'duduk'];

/** O anki üç döngünün seviyesi. b: sahnenin karesi, d: tribunDurumu, kat: 1–4. */
export function ortamSesi(b, d, kat) {
  const s = STAT[kat]; const k = b.tekrar ? 0.7 : 1; const atak = b.atak && !b.tekrar ? (b.ad?.t === 1 && !d.notr ? 0.08 : 0.38) : 0; const kor = b.kor ? 1 : 0;
  const davul = d.yemek || d.ates || d.cosku > 0.6 || b.kor?.davul ? 0.1 + d.cosku * 0.28 + kor * 0.2 : 0;
  return { ugultu: s * k * (0.35 + d.dolu * 0.35), cosku: s * k * (0.04 + d.cosku * 0.24 + atak + kor * 0.35), davul: s * k * davul };
}
/** Olayın sesi: {l: [{ad, g, uzak, t}], sus: ev tribününün suskun kaldığı saniye, patla: coşkunun sürdüğü saniye}. */
export function olaySesi(x, d) {
  const ev = x.t === 0 || d.notr;
  if (x.tur === 'gol' || x.tur === 'penalti') return ev ? { l: [{ ad: 'gol', g: 1 }], sus: 0, patla: 9 } : { l: [{ ad: 'gol', g: 0.22, uzak: true }], sus: 7, patla: 0 };
  if (x.tur === 'kurtaris' || x.tur === 'direk' || x.tur === 'kacti') return { l: [{ ad: 'ooo', g: ev ? 0.75 : 0.2, uzak: !ev }], sus: 0, patla: 0 };
  return { l: ['sari', 'ikinci', 'kirmizi', 'sakat'].includes(x.tur) ? [{ ad: 'duduk', g: 0.4 }] : [], sus: 0, patla: 0 };
}
/** Kaydın son F örneğini başına karıştırır; döngü ek yeri duyulmaz. */
export function dikissiz(v, F) {
  const n = v.length - F; const o = v.slice(0, n); for (let i = 0; i < F; i++) { const a = (i / F) * Math.PI / 2; const w = Math.sin(a) ** 2; o[i] = v[i] * w + v[n + i] * (1 - w); } return o;
}
const dosya = (ad) => fetch(`mac/ses-${ad}.mp3`).then((r) => { if (!r.ok) throw new Error(`ses-${ad}: ${r.status}`); return r.arrayBuffer(); });
/** ortam: () => {ctx, cikis} ya da null. */
export function tribunSesKur({ ortam, sesAcik = () => true, getir = dosya, depo = globalThis.localStorage } = {}) {
  let acik = true; try { acik = depo.getItem('garaj-tribun') !== '0'; } catch { /* gizli sekme */ }
  let P = null; let Pc = null; let C = null; let no = 0; let mac = null; // C: çalan maçın düğümleri; mac: süren maç
  const yukle = (c) => { if (Pc !== c) { Pc = c; P = Promise.all([...DONGU, ...TEK].map(async (ad) => { const b = await c.decodeAudioData(await getir(ad)); if (!DONGU.includes(ad)) return [ad, b]; const v = dikissiz(b.getChannelData(0), Math.round(b.sampleRate * 1.2)); const y = c.createBuffer(1, v.length, b.sampleRate); y.copyToChannel(v, 0); return [ad, y]; })).then(Object.fromEntries); P.catch(() => { Pc = null; }); } return P; };
  const kapat = () => { no++; if (!C) return; for (const k of C.kaynak) { try { k.stop(); } catch { /* başlamadı */ } k.disconnect(); } C.ana.disconnect(); C = null; };
  async function ac() {
    kapat(); if (!acik || !sesAcik() || !mac) return; const n = no; try {
      const o = ortam(); if (!o?.ctx) return; const c = o.ctx; if (c.state !== 'running') c.resume?.()?.catch?.(() => {}); const B = await yukle(c); if (n !== no) return;
      const ana = c.createGain(); ana.gain.value = 0; const sk = c.createDynamicsCompressor?.(); if (sk) { ana.connect(sk); sk.connect(o.cikis); } else ana.connect(o.cikis); /* üst üste binen sesler patlamaz */ C = { c, B, ana, g: {}, kaynak: new Set(), hedef: 0, sus: 0, patla: 0 };
      for (const ad of DONGU) { const g = c.createGain(); g.gain.value = 0; g.connect(ana); C.g[ad] = g; const k = c.createBufferSource(); k.buffer = B[ad]; k.loop = true; k.connect(g); k.start(); C.kaynak.add(k); }
    } catch { /* ses yok, maç sessiz sürer */ }
  }
  const cal = ({ ad, g, uzak, t = 0 }) => { const { c, B, ana, kaynak } = C; const k = c.createBufferSource(); k.buffer = B[ad]; const a = c.createGain(); a.gain.value = g * (ad === 'duduk' ? 1 : STAT[mac.kat]); let son = a; if (uzak) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; a.connect(f); son = f; } k.connect(a); son.connect(ana); k.onended = () => { kaynak.delete(k); k.disconnect(); son.disconnect(); }; kaynak.add(k); k.start(c.currentTime + t); };
  const seviye = (v, hiz = 0.25) => { if (C.hedef === v) return; C.hedef = v; C.ana.gain.setTargetAtTime(v, C.c.currentTime, hiz); };
  return {
    acik: () => acik, seviye: () => C?.hedef ?? 0,
    degistir() { acik = !acik; try { depo.setItem('garaj-tribun', acik ? '1' : '0'); } catch { /* gizli sekme */ } if (acik) ac(); else kapat(); return acik; },
    /** Dokunuşun içinde çağrılır: telefon sesi ancak böyle açar. */
    basla(d, kat) { mac = { d: d ?? { mot: 50, yemek: 0, bilet: 0, ates: 0, dolu: 0.8, cosku: 0.4 }, kat, acilis: true }; ac(); },
    kare(b, konusma) {
      if (!C || !mac || mac.durak) return; const t = C.c.currentTime; const { d, kat } = mac; if (mac.acilis && !b.acilis) { mac.acilis = false; cal({ ad: 'duduk', g: 0.45 }); }
      for (const x of b.yeni) { const o = olaySesi(x, d); o.l.forEach(cal); if (o.sus) { C.sus = t + o.sus; C.patla = 0; } if (o.patla) { C.patla = t + o.patla; C.sus = 0; } }
      const s = ortamSesi(b, d, kat); const sus = t < C.sus; const patla = t < C.patla; for (const ad of DONGU) { let v = s[ad]; if (sus) v *= ad === 'ugultu' ? 0.45 : 0.06; if (patla && ad === 'cosku') v = Math.max(v, STAT[kat] * 0.7); v = Math.round(Math.min(1, v) * 50) / 50; if (C.g[ad].son !== v) { C.g[ad].son = v; C.g[ad].gain.setTargetAtTime(v * GUR, t, sus ? 0.25 : 0.6); } }
      seviye(konusma ? (patla ? 0.6 : 0.42) : 0.9, konusma ? 0.12 : 0.5);
    },
    /** Durdur düğmesi: devam edene kadar fısıltıda kalır. */
    dur(v) { if (mac) { mac.durak = v; if (v) this.kis(0.15); } },
    /** Ekran kapanınca sessizliğe (0) iner; sonraki kare yeniden açar. */
    kis(v) { if (C && mac) seviye(v, 0.1); },
    /** Son düdük; tribün birkaç saniyede kendiliğinden söner. kazanan: 0 ev, 1 deplasman, -1 berabere */
    bitis(kazanan) { if (!C || !mac) return; for (const t of [0, 0.75, 1.5]) cal({ ad: 'duduk', g: 0.45, t }); cal(kazanan === 0 || mac.d.notr ? { ad: 'gol', g: 0.7, t: 1.6 } : { ad: 'ooo', g: 0.3, t: 1.6 }); mac = null; C.hedef = 0; C.ana.gain.setTargetAtTime(0, C.c.currentTime + 4, 0.8); const n = no; const z = setTimeout(() => { if (n === no) kapat(); }, 9000); z.unref?.(); },
    sus() { mac = null; kapat(); },
  };
}
