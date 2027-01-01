// Garaj — insan sesi (saf): tarayıcının konuşma motoruyla aynı arayüz; sözleri sunucudan gelen gerçekçi sesle okur, ses gelmezse telefonun kendi sesine döner.

/** Sunucudaki Türkçe sesler. `insan` alanı sunucuya giden ses adıdır. */
export const INSAN_SESLERI = [['Yusuf', 'yusuf'], ['Elif', 'elif']].map(([name, insan]) => ({ name, insan, lang: 'tr-TR', voiceURI: `garaj-${insan}`, localService: true }));
const DAR = (x, n) => Math.max(-n, Math.min(n, x));
/** Hız ve perde çarpanı → yüzde. Robot ses için yazılmış büyük farklar insan sesinde yumuşar; basamaklı olması aynı sesin yeniden kullanılmasını sağlar. */
export const insanTonu = (hiz, perde) => ({ h: DAR(Math.round((hiz - 1) * 16) * 5, 25) || 0, p: DAR(Math.round(Math.tanh((perde - 1) * 3) * 6) * 2, 12) || 0 });
const DINLENME = 10 * 60_000; const KLIP = 240;

/** cihaz/Cihaz: telefonun konuşma motoru. getir({m,s,h,p}) → klip; cal(klip, bitti) → {dur(), sure: saniye}. */
export function insanMotoru({ cihaz, Cihaz, hazir, getir, cal, simdi = () => Date.now(), sonra = (f, ms) => setTimeout(f, ms), birak = (x) => clearTimeout(x) }) {
  class Soz { constructor(text) { this.text = text; this.rate = 1; this.pitch = 1; this.voice = null; this.lang = 'tr-TR'; } }
  const klipler = new Map(); let kuyruk = []; let calan = null; let no = 0; let kapali = 0; let haberKapali = 0; let gec = 0; let onden = 0; const tut = new Set(); // tut: kimi tarayıcı okunan sözü bellekten atıp yarıda keser
  const acik = () => hazir() && simdi() >= kapali; const dinlen = (kod) => { if (kod === 'haber-hak') haberKapali = simdi() + 6 * DINLENME; else { kapali = simdi() + DINLENME; gec = 0; } };
  const sesAcikMi = (v) => acik() && (v.insan !== 'elif' || simdi() >= haberKapali);
  const klip = (u) => {
    const x = { m: u.text, s: u.voice.insan, ...insanTonu(u.rate, u.pitch) }; const k = `${x.s}|${x.h}|${x.p}|${x.m}`; const e = klipler.get(k); if (e) { klipler.delete(k); klipler.set(k, e); return e; }
    const y = Promise.resolve().then(() => getir(x)); klipler.set(k, y); y.catch(() => klipler.delete(k)); if (klipler.size > KLIP) klipler.delete(klipler.keys().next().value); return y;
  };
  const gecis = (k) => { if (k !== no) return; calan = null; isle(); };
  /** Sözü telefonun kendi sesi okur. */
  const cihazda = (u, k) => {
    if (!cihaz || !Cihaz) { u.onerror?.({ error: 'synthesis-unavailable' }); return gecis(k); }
    const c = new Cihaz(u.text); c.lang = 'tr-TR'; if (u.voice && !u.voice.insan) c.voice = u.voice; c.rate = u.rate; c.pitch = u.pitch; tut.add(c);
    c.onstart = (e) => { if (k === no) u.onstart?.(e); }; c.onboundary = (e) => { if (k === no) u.onboundary?.(e); };
    c.onend = (e) => { tut.delete(c); if (k !== no) return; u.onend?.(e); gecis(k); }; c.onerror = (e) => { tut.delete(c); if (k !== no) return; u.onerror?.(e); gecis(k); };
    try { cihaz.speak(c); } catch { c.onerror({ error: 'synthesis-failed' }); }
  };
  async function insan(u, k) {
    let sure = null; const geciken = new Promise((r) => { sure = sonra(() => r(null), u.bekle ?? 3000); });
    try {
      const v = await Promise.race([klip(u), geciken]); birak(sure); if (k !== no) return;
      if (!v) { if (!(u.bekle < 3000) && ++gec >= 3) dinlen(); u.onerror?.({ error: 'gec' }); return gecis(k); }
      gec = 0; let saat = null; const bas = simdi(); const c = cal(v, () => { birak(saat); if (k !== no) return; u.onend?.({}); gecis(k); }); calan.dur = () => { birak(saat); c.dur(); };
      const yer = () => { if (k !== no) return; u.onboundary?.({ charIndex: Math.min(u.text.length, Math.round((simdi() - bas) / 1000 / c.sure * u.text.length)) }); saat = sonra(yer, 1000); }; saat = sonra(yer, 1000); u.onstart?.({});
    } catch (e) { birak(sure); if (k !== no) return; if (e?.kod !== 'istek') dinlen(e?.kod); cihazda(u, k); } // hak bitti, servis kapalı ya da bağlantı yok
  }
  function isle() { if (calan || !kuyruk.length) return; const u = kuyruk.shift(); calan = { dur: null }; if (u.voice?.insan && sesAcikMi(u.voice)) insan(u, no); else cihazda(u, no); }
  const motor = {
    getVoices: () => [...INSAN_SESLERI.filter(sesAcikMi), ...(cihaz?.getVoices?.() ?? [])],
    speak(u) { kuyruk.push(u); isle(); },
    cancel() { no++; kuyruk = []; const c = calan; calan = null; c?.dur?.(); tut.clear(); try { cihaz?.cancel?.(); } catch { /* ses yok */ } },
    /** Az sonra okunacak sözleri önden indirir: [{text, voice, rate, pitch}]. Yeni liste eskisinin yerine geçer. */
    async hazirla(l) { const b = ++onden; for (const u of l) { if (b !== onden) return; if (!u.voice?.insan || !sesAcikMi(u.voice)) continue; try { await klip(u); } catch (e) { if (e?.kod !== 'istek') dinlen(e?.kod); return; } } },
    addEventListener: (...x) => cihaz?.addEventListener?.(...x),
  };
  return { motor, Soz };
}
