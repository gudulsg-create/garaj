// Garaj — insan sesinin tarayıcı bağlantısı: cümleyi sunucudan ister, Garaj'ın ses çıkışından çalar. Oyunlar ve Garaj Ligi aynı motoru kullanır.
import { bulut, onlineMumkun } from './bulut.js';
import { aktifUye } from './online.js';
import { coinVerisi } from './coin.js';
import { konusmaHatti, sesAcik, sesBaglami, sesCikisi } from './kasa-sesi.js';
import { insanMotoru } from './insan-sesi-mantik.js';

const UC = 'https://garaj-bildirim.gudul-sg.workers.dev/ses';
const hata = (kod) => Object.assign(new Error(kod), { kod });
async function getir(x) {
  const c = sesBaglami(); if (!c) throw hata('ses-yok'); const b = await bulut();
  for (let i = 0; i < 2; i++) {
    const r = await fetch(UC, { method: 'POST', headers: { Authorization: `Bearer ${i ? await b.yenile() : await b.token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ ...x, uid: b.uid }), signal: AbortSignal.timeout?.(25000) });
    if (r.ok) return c.decodeAudioData(await r.arrayBuffer()); if (r.status !== 401 || i) throw hata(r.status === 400 ? 'istek' : (await r.json().catch(() => null))?.error ?? 'ag'); // oturum süresi dolduysa bir kez yenilenir
  }
}
function cal(klip, bitti) {
  const c = sesBaglami(); konusmaHatti(); if (c.state !== 'running') c.resume().catch(() => {}); const k = c.createBufferSource(); k.buffer = klip; k.connect(sesCikisi()); k.onended = () => { k.disconnect(); bitti(); }; k.start();
  return { sure: klip.duration, dur: () => { k.onended = null; try { k.stop(); } catch { /* başlamadı */ } k.disconnect(); } };
}
let tek = null;
/** {motor, Soz}: speechSynthesis ve SpeechSynthesisUtterance yerine geçer. */
export const insanSesi = () => (tek ??= insanMotoru({ cihaz: window.speechSynthesis, Cihaz: window.SpeechSynthesisUtterance, hazir: () => onlineMumkun() && !!aktifUye() && !!sesBaglami(), getir, cal }));
export const konusmaSus = () => { if (tek) tek.motor.cancel(); };
/** Oyunlardaki tek cümlelik duyuru; öncekini keser. */
export function konus(metin) {
  if (!sesAcik()) return; try { const { motor, Soz } = insanSesi(); motor.cancel(); const u = new Soz(metin); u.voice = motor.getVoices().find((v) => v.insan === 'yusuf') ?? null; u.bekle = 4000; motor.speak(u); } catch { /* ses yok */ }
}
/** Ad yalnız Garaj üyesininse okunur: misafir adı ses servisine gönderilmez, ekranda zaten yazar. */
export const uyeAdiMi = (ad) => Object.values(coinVerisi().uyeler ?? {}).some((u) => u.ad === ad || u.gercekAd === ad);
