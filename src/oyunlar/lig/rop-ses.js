// Garaj Ligi — röportajda spikerin sorusu: Garaj'ın insan sesiyle okunur, dudaklar söze uyar. Ses kapalıysa yalnız dudaklar oynar.
import { haberSesi, haberTonu, okunur, cumleler } from './haber-ses.js';
import { HARF_SN } from './uc/spiker3.js';

const YER = 'garaj-rop-ses';
export function soruSesi({ motor = globalThis.speechSynthesis, Soz = globalThis.SpeechSynthesisUtterance, depo = globalThis.localStorage } = {}) {
  let acik = true; try { acik = depo.getItem(YER) !== '0'; } catch { /* gizli sekme */ } let no = 0; let soz = null; let soru = ''; let siradaki = ''; let yazi = ''; let bas = null; let yer = null; const tut = new Set(); // tut: kimi tarayıcı okunan sözü bellekten atıp yarıda keser
  const ses = () => haberSesi(motor.getVoices()); const var_ = () => { try { return !!motor && !!Soz && ses() !== null; } catch { return false; } };
  const sus = () => { no++; soz = null; yazi = ''; bas = yer = null; tut.clear(); try { motor?.cancel?.(); } catch { /* ses yok */ } };
  function oku(l, i, k, gec = 0) {
    if (k !== no || !l[i]) { if (k === no) { soz = null; yazi = ''; } return; } const u = new Soz(l[i]); const v = ses(); u.lang = 'tr-TR'; if (v) u.voice = v; u.bekle = 6000; [u.rate, u.pitch] = haberTonu(v, false); soz = u; u.basladi = false; yazi = l[i]; bas = yer = null; tut.add(u);
    const gecis = (f) => { tut.delete(u); if (k === no && soz === u) f(); }; u.onstart = () => { u.basladi = true; }; u.onboundary = (e) => { yer = e.charIndex; }; u.onend = () => gecis(() => oku(l, i + 1, k)); u.onerror = (e) => gecis(() => (e?.error === 'gec' && gec < 2 ? oku(l, i, k, gec + 1) : oku(l, i + 1, k)));
    try { motor.speak(u); } catch { soz = null; yazi = ''; }
  }
  const basla = () => {
    sus(); if (!soru) return; if (!acik || !var_()) { yazi = soru; return; } oku(cumleler(okunur(soru)), 0, no);
    const v = ses(); if (siradaki && v?.insan && motor.hazirla) { const [rate, pitch] = haberTonu(v, false); motor.hazirla(cumleler(okunur(siradaki)).map((text) => ({ text, voice: v, rate, pitch }))); }
  };
  return {
    var: var_, sesli: () => acik, /** Ekrandan çıkıldı. */ sus() { soru = siradaki = ''; sus(); },
    /** Yeni soru; sonraki: önden indirilecek soru. Aynı soru yeniden çizilirse söz baştan başlamaz. */
    sor(m, sonraki = '') { if (m === soru) return; soru = m; siradaki = sonraki; basla(); },
    degistir() { acik = !acik; try { depo.setItem(YER, acik ? '1' : '0'); } catch { /* gizli sekme */ } basla(); return acik; },
    /** Spikerin o anki sözü ve kaçıncı saniyesinde olduğu; susuyorsa metin boş. */
    soyle(t) { if (!yazi || (soz && !soz.basladi)) return { metin: '', hz: 0 }; if (yer !== null) { bas = t - yer * HARF_SN * 1000; yer = null; } bas ??= t; const hz = (t - bas) / 1000; const son = yazi.length * HARF_SN; if (hz > son + 0.3) { if (!soz) return { metin: '', hz: 0 }; return { metin: yazi, hz: son - 0.2 }; } return { metin: yazi, hz }; },
  };
}
