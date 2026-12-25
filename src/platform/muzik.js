// Kullanıcının seçtiği maç müziği YouTube'un kendi oynatıcısında çalar; kopyası sitede tutulmaz.
const YT = 'https://www.youtube-nocookie.com'; const YT_ID = 'xoASIGYIKGo';
export const MUZIK_SURE = 17500;
/** Gömme yalnız sitede çalışır; Claude sayfası dış çerçeveyi engeller. */
export const muzikVar = (ana = globalThis.location?.hostname ?? '') => /(^|\.)github\.io$|^127\.0\.0\.1$|^localhost$/.test(ana);
/** Oynatıcıdan gelen iletinin durumu: 1 çalıyor, 0 bitti, 2 durdu; başka iletide null. */
export function muzikDurumu(kaynak, veri) {
  if (kaynak !== YT) return null;
  try { const v = typeof veri === 'string' ? JSON.parse(veri) : veri; if (v.event === 'onStateChange') return v.info; return v.event === 'infoDelivery' ? v.info?.playerState ?? null : null; } catch { return null; }
}
/** Oynatıcıyı yer'e koyar. durum: 'caliyor' | 'bitti' | 'yok' (süresinde başlamadı). Kapatma işlevi döner. */
export function muzikCal(yer, durum = () => {}, bekle = 4500) {
  const f = document.createElement('iframe'); f.className = 'yt-muzik'; f.title = 'Maç müziği (YouTube)'; f.allow = 'autoplay; encrypted-media'; f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.src = `${YT}/embed/${YT_ID}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  let basladi = false; let kapandi = false;
  const dinle = (e) => { if (e.source !== f.contentWindow) return; const d = muzikDurumu(e.origin, e.data); if (d === 1 && !basladi) { basladi = true; clearTimeout(saat); durum('caliyor'); } else if (d === 0 && basladi) durum('bitti'); };
  const saat = setTimeout(() => { if (!basladi && !kapandi) durum('yok'); }, bekle);
  f.onload = () => { try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'garaj', channel: 'widget' }), YT); } catch { /* sayfa kapandı */ } };
  window.addEventListener('message', dinle); yer.append(f);
  return () => { if (kapandi) return; kapandi = true; clearTimeout(saat); window.removeEventListener('message', dinle); f.remove(); };
}
